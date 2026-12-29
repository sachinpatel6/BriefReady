const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };
const TBC = 'To be confirmed';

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

// Verify every quote against the original request on the server side.
// If a "confirmed" item has a quote not found in the request, downgrade it to "unclear".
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
        reason: 'Quote could not be verified verbatim in the request; moved from Confirmed to Unclear.',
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
    if (normalizedTerm && !seenTerms.has(normalizedTerm) && isQuoteInRequest(entry.term, originalRequest)) {
      seenTerms.add(normalizedTerm);
      verifiedVagueTerms.push({
        term: entry.term.trim(),
        whyVague: entry.whyVague.trim(),
      });
    }
  }

  // Keep checklist items ONLY if their sourceQuote exists verbatim in the request
  // and was not downgraded from Confirmed.
  const verifiedChecklist = [];
  let removedChecklistItems = 0;
  for (const entry of analysis.deliverablesChecklist) {
    const normQuote = normalizeText(entry.sourceQuote);
    const quoteFound = isQuoteInRequest(entry.sourceQuote, originalRequest);
    if (quoteFound && !unverifiedNormalizedQuotes.has(normQuote)) {
      verifiedChecklist.push({
        item: entry.item.trim(),
        sourceQuote: entry.sourceQuote.trim(),
        quoteVerified: true,
      });
    } else {
      removedChecklistItems += 1;
    }
  }

  const cleanString = (value) => (value && value.trim().length > 0 ? value.trim() : TBC);
  const cleanStringArray = (arr) => {
    const cleaned = arr.map((s) => s.trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : [TBC];
  };

  return {
    confirmed: verifiedConfirmed,
    unclear: updatedUnclear,
    missing: analysis.missing.map((entry) => ({
      item: entry.item.trim(),
      impact: entry.impact.trim(),
    })),
    vagueTerms: verifiedVagueTerms,
    brief: {
      overview: cleanString(analysis.brief.overview),
      features: cleanStringArray(analysis.brief.features),
      deliverables: cleanStringArray(analysis.brief.deliverables),
      constraints: cleanString(analysis.brief.constraints),
      dates: cleanString(analysis.brief.dates),
      responsibilities: cleanString(analysis.brief.responsibilities),
    },
    deliverablesChecklist: verifiedChecklist,
    questions: sortQuestionsByPriority(
      analysis.questions.map((entry) => ({
        priority: entry.priority,
        question: entry.question.trim(),
        reason: entry.reason.trim(),
      }))
    ),
    verification: {
      confirmedKept: verifiedConfirmed.length,
      downgradedToUnclear,
      removedChecklistItems,
      vagueTermsKept: verifiedVagueTerms.length,
    },
  };
}
