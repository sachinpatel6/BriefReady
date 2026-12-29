import express from 'express';
import cors from 'cors';
import { ApiError, analyzeRequestWithGemini } from './gemini.js';
import { verifyAndCleanAnalysis } from './verifyQuotes.js';

const MAX_REQUEST_LENGTH = 10000;

const app = express();

// Allow requests from the React dev server during local development.
const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
app.use(
  cors({
    origin: allowedOrigin,
  })
);

// Parse JSON request bodies and reject payloads larger than 100 KB.
app.use(express.json({ limit: '100kb' }));

// Simple health check route to verify the server is alive.
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'BriefReady server is running',
  });
});

// Main endpoint: validates request, analyzes via Gemini, verifies quotes on server.
app.post('/api/analyze', async (req, res, next) => {
  try {
    const rawRequest = req.body?.request;

    if (typeof rawRequest !== 'string') {
      return res.status(400).json({
        error: 'Please provide your project request as text in the "request" field.',
      });
    }

    const trimmedRequest = rawRequest.trim();

    if (trimmedRequest.length === 0) {
      return res.status(400).json({
        error: 'Please paste a client project request before analyzing.',
      });
    }

    if (trimmedRequest.length > MAX_REQUEST_LENGTH) {
      return res.status(400).json({
        error: `Request is too long (${trimmedRequest.length} characters). Please keep it under ${MAX_REQUEST_LENGTH} characters.`,
      });
    }

    const { data, model, retried } = await analyzeRequestWithGemini(trimmedRequest);
    const cleaned = verifyAndCleanAnalysis(data, trimmedRequest);

    return res.status(200).json({
      originalRequest: trimmedRequest,
      model,
      retried,
      ...cleaned,
    });
  } catch (err) {
    return next(err);
  }
});

// Handle unknown API routes with a clean JSON 404 response.
app.use('/api', (req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler (handles ApiError, malformed JSON, oversized bodies, unexpected errors).
app.use((err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.status).json({
      error: err.message,
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Invalid JSON in request body.',
    });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      error: 'Request body is too large. Please shorten your text.',
    });
  }

  console.error('Server error:', err.message);
  return res.status(500).json({
    error: 'Something went wrong on the server. Please try again.',
  });
});

export default app;
