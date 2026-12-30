const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };
const TBC = 'To be confirmed';

const UNCERTAIN_ITEM_PATTERN =
  /\b(maybe|probably|possibly|might|not sure|if possible|optional|unclear|contradict\w*|conflicting|either|tbd|tbc|could be|depends|still open|asap|next week|next month)\b/i;

const VAGUE_DATE_PATTERN =
  /\b(asap|soon|next week|next month|flexible|around|approx\w*|roughly|tbd|tbc|maybe|not sure|ideally|depends|still open|contradict\w*|conflicting)\b/i;

const TECH_OR_HOSTING_PATTERN =
  /\b(tech\s*stack|technology\s*stack|framework|programming\s*language|database|cms|hosting|web\s*host|domain|server|deployment|deploy|cloud|vercel|netlify|aws|wordpress|shopify|react|next\.?js|vue|angular|node\.?js|php|laravel|django)\b/i;

const REQUIRED_SCOPE_CHECKS = [
  {
    label: 'Definition of done / acceptance criteria',
    pattern:
      /\b(definition of done|acceptance criteria|sign[- ]?off|done when|success criteria|ready to launch|completion criteria)\b/i,
    impact:
      'Without clear acceptance criteria, it is hard to agree when the project is complete and ready for handover.',
    question:
      'What does "done" look like for this project (acceptance criteria and sign-off steps)?',
    reason: 'Confirms when the work is considered complete and ready for final delivery.',
    priority: 'High',
  },
  {
    label: 'Required pages or screens',
    pattern:
      /\b(pages?|screens?|views?|landing page|homepage|home page|one[- ]page|single[- ]page|multi[- ]page)\b/i,
    impact:
      'The list and count of pages or screens directly affects scope, design effort, and estimate.',
    question: 'Which exact pages or screens need to be included in this project?',
    reason: 'Defines the scope and layout count needed before estimating work.',
    priority: 'High',
  },
  {
    label: 'User workflow / key user journey',
    pattern:
      /\b(workflow|user flow|user journey|step[- ]by[- ]step|how users?|customer flow|end[- ]to[- ]end)\b/i,
    impact:
      'Without knowing the step-by-step user flow, key interactions or states can be missed during build.',
    question:
      'Can you walk through the main user workflow from start to finish (for example, landing to action to confirmation)?',
    reason: 'Clarifies how users move through the product and what happens at each step.',
    priority: 'High',
  },
];

// Filler words ignored when comparing an item against an unclear item's summary.
// Domain words (ordering, separate, page, logo, photo, contact, form, next, week, etc.) are kept.
const FILLER_WORDS = new Set([
  'about', 'also', 'build', 'client', 'confirmed', 'conflicting', 'contradictory', 'could',
  'create', 'deliverable', 'deliverables', 'detail', 'details', 'feature', 'features', 'from',
  'have', 'include', 'into', 'item', 'just', 'layout', 'like', 'make', 'maybe', 'module',
  'more', 'need', 'needs', 'option', 'possible', 'project', 'really', 'section', 'should',
  'site', 'some', 'structure', 'tentative', 'that', 'their', 'there', 'these', 'this',
  'timeline', 'unclear', 'user', 'users', 'very', 'want', 'wants', 'website', 'will', 'with',
  'work', 'would', 'your',
]);

// Normalize text so quote checking ignores capitalization and extra whitespace/newlines.
export function normalizeText(text) {
  if (typeof text !== 'string') return '';
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

// Returns true only when the normalized quote actually appears inside the request.
export function isQuoteInRequest(quote, originalRequest) {
  const normalizedQuote = normalizeText(quote);
  const normalizedRequest = normalizeText(originalRequest);
  if (!normalizedQuote || !normalizedRequest) return false;
  return normalizedRequest.includes(normalizedQuote);
}

// Always keep questions strictly ordered High -> Medium -> Low.
export function sortQuestionsByPriority(questions) {
  return [...questions].sort((a, b) => {
    const rankA = PRIORITY_RANK[a.priority] ?? 99;
    const rankB = PRIORITY_RANK[b.priority] ?? 99;
    return rankA - rankB;
  });
}

function singularize(word) {
  if (word.length > 4 && word.endsWith('s') && !word.endsWith('ss')) {
    return word.slice(0, -1);
  }
  return word;
}

function getKeywords(text) {
  return normalizeText(text)
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(' ')
    .filter((word) => word.length >= 3 && !FILLER_WORDS.has(word))
    .map(singularize);
}

// Checks whether an item itself is hedged, vague, or contradictory.
function isItemUnclearOrContradictory(text) {
  if (!text) return false;
  if (UNCERTAIN_ITEM_PATTERN.test(text)) return true;
  if (/\b(vs\.?|contradict\w*|conflict\w*)\b/i.test(text)) return true;
  if (/\bor\b/i.test(text) && /\d/.test(text)) return true;
  return false;
}

// Compares candidate text ONLY against each unclear item's summary (`entry.item`),
// never against its full quote — so a vague word elsewhere in a sentence does not poison
// unrelated confirmed items.
function matchesUnclearItem(candidateText, unclearEntries) {
  const candidateNorm = normalizeText(candidateText);
  const candidateWords = getKeywords(candidateText);
  if (candidateWords.length === 0) return false;

  return unclearEntries.some((entry) => {
    const unclearNorm = normalizeText(entry.item);
    if (unclearNorm.length >= 5 && candidateNorm.includes(unclearNorm)) {
      return true;
    }

    const unclearWords = new Set(getKeywords(entry.item));
    if (unclearWords.size === 0) return false;

    const shared = candidateWords.filter((word) => unclearWords.has(word));
    if (shared.length >= 2) return true;
    if (candidateWords.length === 1 && unclearWords.size === 1 && shared.length === 1) {
      return true;
    }
    return false;
  });
}

function quoteMatchesConfirmed(quote, confirmedEntries) {
  const norm = normalizeText(quote);
  if (!norm) return false;
  return confirmedEntries.some((entry) => {
    const entryNorm = normalizeText(entry.quote);
    if (!entryNorm) return false;
    return entryNorm === norm || entryNorm.includes(norm) || norm.includes(entryNorm);
  });
}

function quoteEqualsAny(quote, entries) {
  const norm = normalizeText(quote);
  if (!norm) return false;
  return entries.some((entry) => normalizeText(entry.quote) === norm);
}

// Filter a text field sentence by sentence so one unclear sentence doesn't erase confirmed sentences.
function cleanBriefTextField(rawValue, confirmedEntries, unclearEntries, { isDate = false } = {}) {
  if (confirmedEntries.length === 0) return TBC;
  const value = typeof rawValue === 'string' ? rawValue.trim() : '';
  if (!value || value.toLowerCase() === TBC.toLowerCase()) return TBC;

  const sentences = value
    .split(/(?<=[.!?])\s+|\s*;\s*|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const kept = sentences.filter((sentence) => {
    if (sentence.toLowerCase() === TBC.toLowerCase()) return false;
    if (isItemUnclearOrContradictory(sentence)) return false;
    if (isDate && (VAGUE_DATE_PATTERN.test(sentence) || (/\bor\b/i.test(sentence) && /\d/.test(sentence)))) {
      return false;
    }
    if (matchesUnclearItem(sentence, unclearEntries)) return false;
    return true;
  });

  return kept.length > 0 ? kept.join(' ') : TBC;
}

// Filter list fields item by item — never wipe the whole array because one item is unclear.
function cleanBriefListField(rawList, confirmedEntries, unclearEntries) {
  if (confirmedEntries.length === 0) return [TBC];

  const kept = rawList
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item) => item.toLowerCase() !== TBC.toLowerCase())
    .filter((item) => !isItemUnclearOrContradictory(item))
    .filter((item) => !matchesUnclearItem(item, unclearEntries));

  return kept.length > 0 ? kept : [TBC];
}

function normalizeQuestionPriority(entry) {
  if (entry.priority === 'High' && TECH_OR_HOSTING_PATTERN.test(entry.question)) {
    return 'Medium';
  }
  return entry.priority;
}

function ensureRequiredScopeChecks(originalRequest, missing, questions) {
  const updatedMissing = [...missing];
  const updatedQuestions = [...questions];

  for (const check of REQUIRED_SCOPE_CHECKS) {
    if (check.pattern.test(originalRequest)) {
      continue;
    }

    const alreadyInMissing = updatedMissing.some((entry) =>
      check.pattern.test(`${entry.item} ${entry.impact}`)
    );
    if (!alreadyInMissing) {
      updatedMissing.push({
        item: check.label,
        impact: check.impact,
      });
    }

    const alreadyInQuestions = updatedQuestions.some((entry) =>
      check.pattern.test(`${entry.question} ${entry.reason}`)
    );
    if (!alreadyInQuestions) {
      updatedQuestions.push({
        priority: check.priority,
        question: check.question,
        reason: check.reason,
      });
    }
  }

  return { missing: updatedMissing, questions: updatedQuestions };
}

// Verify every quote against the original request on the server side,
// filter brief & checklist item by item from confirmed items only,
// ensure required missing scope checks, and keep tech/hosting questions below High priority.
export function verifyAndCleanAnalysis(analysis, originalRequest) {
  const verifiedConfirmed = [];
  const updatedUnclear = [];
  const unverifiedNormalizedQuotes = new Set();

  let downgradedToUnclear = 0;

  for (const entry of analysis.confirmed) {
    const quoteFound = isQuoteInRequest(entry.quote, originalRequest);
    if (quoteFound) {
      verifiedConfirmed.push({
        item: entry.item.trim(),
        quote: entry.quote.trim(),
        quoteVerified: true,
      });
    } else {
      downgradedToUnclear += 1;
      unverifiedNormalizedQuotes.add(normalizeText(entry.quote));
      updatedUnclear.push({
        item: entry.item.trim(),
        quote: entry.quote.trim(),
        reason:
          'Quote could not be verified verbatim in the request; moved from Confirmed to Unclear.',
        quoteVerified: false,
      });
    }
  }

  for (const entry of analysis.unclear) {
    const quoteFound = isQuoteInRequest(entry.quote, originalRequest);
    updatedUnclear.push({
      item: entry.item.trim(),
      quote: entry.quote.trim(),
      reason: quoteFound
        ? entry.reason.trim()
        : `${entry.reason.trim()} (Note: quote could not be verified verbatim in the request.)`,
      quoteVerified: quoteFound,
    });
  }

  // Keep only vague terms that actually appear in the original request.
  const seenTerms = new Set();
  const verifiedVagueTerms = [];
  for (const entry of analysis.vagueTerms) {
    const normalizedTerm = normalizeText(entry.term);
    if (
      normalizedTerm &&
      !seenTerms.has(normalizedTerm) &&
      isQuoteInRequest(entry.term, originalRequest)
    ) {
      seenTerms.add(normalizedTerm);
      verifiedVagueTerms.push({
        term: entry.term.trim(),
        whyVague: entry.whyVague.trim(),
      });
    }
  }

  // Keep each checklist item if its sourceQuote is verified and backed by a Confirmed item,
  // is not literally the same quote as an Unclear item, and is not itself unclear/contradictory.
  const verifiedChecklist = [];
  let removedChecklistItems = 0;
  for (const entry of analysis.deliverablesChecklist) {
    const normQuote = normalizeText(entry.sourceQuote);
    const quoteFound = isQuoteInRequest(entry.sourceQuote, originalRequest);
    const backedByConfirmed = quoteMatchesConfirmed(entry.sourceQuote, verifiedConfirmed);
    const exactUnclearQuote = quoteEqualsAny(entry.sourceQuote, updatedUnclear);
    const isItemUnclear =
      isItemUnclearOrContradictory(entry.item) || matchesUnclearItem(entry.item, updatedUnclear);

    if (
      quoteFound &&
      !unverifiedNormalizedQuotes.has(normQuote) &&
      backedByConfirmed &&
      !exactUnclearQuote &&
      !isItemUnclear
    ) {
      verifiedChecklist.push({
        item: entry.item.trim(),
        sourceQuote: entry.sourceQuote.trim(),
        quoteVerified: true,
      });
    } else {
      removedChecklistItems += 1;
    }
  }

  const brief = {
    overview: cleanBriefTextField(analysis.brief.overview, verifiedConfirmed, updatedUnclear),
    features: cleanBriefListField(analysis.brief.features, verifiedConfirmed, updatedUnclear),
    deliverables: cleanBriefListField(
      analysis.brief.deliverables,
      verifiedConfirmed,
      updatedUnclear
    ),
    constraints: cleanBriefTextField(
      analysis.brief.constraints,
      verifiedConfirmed,
      updatedUnclear
    ),
    dates: cleanBriefTextField(analysis.brief.dates, verifiedConfirmed, updatedUnclear, {
      isDate: true,
    }),
    responsibilities: cleanBriefTextField(
      analysis.brief.responsibilities,
      verifiedConfirmed,
      updatedUnclear
    ),
  };

  const baseMissing = analysis.missing.map((entry) => ({
    item: entry.item.trim(),
    impact: entry.impact.trim(),
  }));

  const baseQuestions = analysis.questions.map((entry) => ({
    priority: normalizeQuestionPriority(entry),
    question: entry.question.trim(),
    reason: entry.reason.trim(),
  }));

  const { missing, questions } = ensureRequiredScopeChecks(
    originalRequest,
    baseMissing,
    baseQuestions
  );

  return {
    confirmed: verifiedConfirmed,
    unclear: updatedUnclear,
    missing,
    vagueTerms: verifiedVagueTerms,
    brief,
    deliverablesChecklist: verifiedChecklist,
    questions: sortQuestionsByPriority(questions),
    verification: {
      confirmedKept: verifiedConfirmed.length,
      downgradedToUnclear,
      removedChecklistItems,
      vagueTermsKept: verifiedVagueTerms.length,
    },
  };
}
