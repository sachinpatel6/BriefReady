import { GoogleGenAI } from '@google/genai';
import { ANALYSIS_RESPONSE_SCHEMA, validateAnalysisResult } from './schema.js';
import { SYSTEM_INSTRUCTION, buildUserPrompt } from './prompt.js';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

// Helper error with an HTTP status code so app.js can return clear messages.
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new ApiError(
      500,
      'Server is missing GEMINI_API_KEY. Copy server/.env.example to server/.env and add your key.'
    );
  }
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  return { ai: new GoogleGenAI({ apiKey }), model };
}

function mapGeminiError(err) {
  const status = err?.status || err?.statusCode || err?.code;
  const msg = String(err?.message || '').toLowerCase();

  if (status === 429 || msg.includes('rate limit') || msg.includes('quota') || msg.includes('resource_exhausted')) {
    return new ApiError(
      429,
      'Rate limit reached on the Gemini API free tier. Please wait a minute and try again.'
    );
  }

  if (status === 401 || status === 403 || msg.includes('api key') || msg.includes('permission_denied')) {
    return new ApiError(
      500,
      'Gemini API rejected the server API key. Please check GEMINI_API_KEY in server/.env.'
    );
  }

  if (status === 404 || msg.includes('not found')) {
    return new ApiError(
      500,
      'Configured Gemini model was not found. Check GEMINI_MODEL in server/.env.'
    );
  }

  if (status === 503 || msg.includes('overloaded') || msg.includes('unavailable')) {
    return new ApiError(
      503,
      'Gemini API is temporarily busy. Please try again in a few seconds.'
    );
  }

  if (msg.includes('fetch failed') || msg.includes('network') || msg.includes('enotfound')) {
    return new ApiError(
      502,
      'Could not reach the Gemini API. Check your internet connection and try again.'
    );
  }

  return new ApiError(502, 'Failed to analyze the request with Gemini. Please try again.');
}

async function callGeminiOnce(ai, model, prompt) {
  const maxAttempts = 2;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: ANALYSIS_RESPONSE_SCHEMA,
          temperature: 0.1,
        },
      });
      return response.text || '';
    } catch (err) {
      const mapped = mapGeminiError(err);
      // Retry once after a short wait if Gemini is temporarily busy (503).
      if (mapped.status === 503 && attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }
      throw mapped;
    }
  }
}

function parseAndValidate(rawText) {
  if (!rawText || !rawText.trim()) {
    return { valid: false, errors: ['Gemini returned an empty response.'] };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, errors: ['Gemini returned malformed JSON.'] };
  }

  const check = validateAnalysisResult(parsed);
  if (!check.valid) {
    return { valid: false, errors: check.errors };
  }

  return { valid: true, data: parsed };
}

// Calls Gemini with structured JSON output, validates it, and retries once if malformed.
export async function analyzeRequestWithGemini(requestText) {
  const { ai, model } = getGeminiClient();
  const basePrompt = buildUserPrompt(requestText);

  // Attempt 1
  const firstText = await callGeminiOnce(ai, model, basePrompt);
  const firstCheck = parseAndValidate(firstText);
  if (firstCheck.valid) {
    return { data: firstCheck.data, model, retried: false };
  }

  // Attempt 2 (retry once with validation feedback)
  const retryPrompt = `${basePrompt}\n\nYour previous JSON response failed validation: ${firstCheck.errors.join(' ')}\nPlease fix every issue and return only valid JSON matching the schema.`;
  const secondText = await callGeminiOnce(ai, model, retryPrompt);
  const secondCheck = parseAndValidate(secondText);
  if (secondCheck.valid) {
    return { data: secondCheck.data, model, retried: true };
  }

  throw new ApiError(
    502,
    'The AI returned an invalid format twice. Please try analyzing your request again.'
  );
}
