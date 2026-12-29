import { Type } from '@google/genai';

// Structured JSON schema passed to Gemini so it returns predictable JSON.
export const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    confirmed: {
      type: Type.ARRAY,
      description: 'Facts explicitly stated in the client request. Must include an exact quote.',
      items: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING, description: 'Short summary of the confirmed detail.' },
          quote: { type: Type.STRING, description: 'Exact verbatim quote copied from the client request.' },
        },
        required: ['item', 'quote'],
      },
    },
    unclear: {
      type: Type.ARRAY,
      description: 'Details mentioned vaguely, conditionally, or ambiguously. Must include an exact quote.',
      items: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING, description: 'What is unclear or needs clarification.' },
          quote: { type: Type.STRING, description: 'Exact verbatim quote copied from the client request.' },
          reason: { type: Type.STRING, description: 'Why this detail is unclear.' },
        },
        required: ['item', 'quote', 'reason'],
      },
    },
    missing: {
      type: Type.ARRAY,
      description: 'Important project details not mentioned at all in the request (e.g., deadline, budget, hosting, content owner).',
      items: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING, description: 'What information is missing.' },
          impact: { type: Type.STRING, description: 'Why this missing detail matters before starting work.' },
        },
        required: ['item', 'impact'],
      },
    },
    vagueTerms: {
      type: Type.ARRAY,
      description: 'Subjective or vague words copied directly from the request (e.g., modern, simple, fast, ASAP, nice, affordable).',
      items: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING, description: 'Exact vague word or short phrase from the request.' },
          whyVague: { type: Type.STRING, description: 'Why this term needs concrete definition.' },
        },
        required: ['term', 'whyVague'],
      },
    },
    brief: {
      type: Type.OBJECT,
      description: 'Draft project brief built ONLY from the request. Use "To be confirmed" for unknown details.',
      properties: {
        overview: { type: Type.STRING },
        features: { type: Type.ARRAY, items: { type: Type.STRING } },
        deliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
        constraints: { type: Type.STRING },
        dates: { type: Type.STRING },
        responsibilities: { type: Type.STRING },
      },
      required: ['overview', 'features', 'deliverables', 'constraints', 'dates', 'responsibilities'],
    },
    deliverablesChecklist: {
      type: Type.ARRAY,
      description: 'Actionable checklist items derived ONLY from confirmed details.',
      items: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING, description: 'Concrete deliverable based strictly on confirmed scope.' },
          sourceQuote: { type: Type.STRING, description: 'Exact verbatim quote from the request proving this deliverable is confirmed.' },
        },
        required: ['item', 'sourceQuote'],
      },
    },
    questions: {
      type: Type.ARRAY,
      description: 'Clarifying questions for the client, ordered High, then Medium, then Low.',
      items: {
        type: Type.OBJECT,
        properties: {
          priority: {
            type: Type.STRING,
            enum: ['High', 'Medium', 'Low'],
            description: 'Priority level: High, Medium, or Low.',
          },
          question: { type: Type.STRING, description: 'Direct, polite question to ask the client.' },
          reason: { type: Type.STRING, description: 'Short reason why the answer is needed.' },
        },
        required: ['priority', 'question', 'reason'],
      },
    },
  },
  required: [
    'confirmed',
    'unclear',
    'missing',
    'vagueTerms',
    'brief',
    'deliverablesChecklist',
    'questions',
  ],
};

const VALID_PRIORITIES = new Set(['High', 'Medium', 'Low']);

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

// Plain JS validator to double-check Gemini's JSON before trusting it.
export function validateAnalysisResult(data) {
  const errors = [];

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { valid: false, errors: ['Response must be a JSON object.'] };
  }

  // confirmed
  if (!Array.isArray(data.confirmed)) {
    errors.push('confirmed must be an array.');
  } else {
    data.confirmed.forEach((entry, i) => {
      if (!entry || !isNonEmptyString(entry.item) || !isNonEmptyString(entry.quote)) {
        errors.push(`confirmed[${i}] must have non-empty "item" and "quote" strings.`);
      }
    });
  }

  // unclear
  if (!Array.isArray(data.unclear)) {
    errors.push('unclear must be an array.');
  } else {
    data.unclear.forEach((entry, i) => {
      if (
        !entry ||
        !isNonEmptyString(entry.item) ||
        !isNonEmptyString(entry.quote) ||
        !isNonEmptyString(entry.reason)
      ) {
        errors.push(`unclear[${i}] must have non-empty "item", "quote", and "reason" strings.`);
      }
    });
  }

  // missing
  if (!Array.isArray(data.missing)) {
    errors.push('missing must be an array.');
  } else {
    data.missing.forEach((entry, i) => {
      if (!entry || !isNonEmptyString(entry.item) || !isNonEmptyString(entry.impact)) {
        errors.push(`missing[${i}] must have non-empty "item" and "impact" strings.`);
      }
    });
  }

  // vagueTerms
  if (!Array.isArray(data.vagueTerms)) {
    errors.push('vagueTerms must be an array.');
  } else {
    data.vagueTerms.forEach((entry, i) => {
      if (!entry || !isNonEmptyString(entry.term) || !isNonEmptyString(entry.whyVague)) {
        errors.push(`vagueTerms[${i}] must have non-empty "term" and "whyVague" strings.`);
      }
    });
  }

  // brief
  if (!data.brief || typeof data.brief !== 'object' || Array.isArray(data.brief)) {
    errors.push('brief must be an object.');
  } else {
    for (const field of ['overview', 'constraints', 'dates', 'responsibilities']) {
      if (typeof data.brief[field] !== 'string') {
        errors.push(`brief.${field} must be a string.`);
      }
    }
    for (const field of ['features', 'deliverables']) {
      if (
        !Array.isArray(data.brief[field]) ||
        !data.brief[field].every((entry) => typeof entry === 'string')
      ) {
        errors.push(`brief.${field} must be an array of strings.`);
      }
    }
  }

  // deliverablesChecklist
  if (!Array.isArray(data.deliverablesChecklist)) {
    errors.push('deliverablesChecklist must be an array.');
  } else {
    data.deliverablesChecklist.forEach((entry, i) => {
      if (!entry || !isNonEmptyString(entry.item) || !isNonEmptyString(entry.sourceQuote)) {
        errors.push(`deliverablesChecklist[${i}] must have non-empty "item" and "sourceQuote" strings.`);
      }
    });
  }

  // questions
  if (!Array.isArray(data.questions)) {
    errors.push('questions must be an array.');
  } else {
    data.questions.forEach((entry, i) => {
      if (
        !entry ||
        !VALID_PRIORITIES.has(entry.priority) ||
        !isNonEmptyString(entry.question) ||
        !isNonEmptyString(entry.reason)
      ) {
        errors.push(
          `questions[${i}] must have priority ("High"|"Medium"|"Low") and non-empty "question" and "reason".`
        );
      }
    });
  }

  return { valid: errors.length === 0, errors };
}
