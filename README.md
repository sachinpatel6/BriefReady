# BriefReady

BriefReady turns a vague client project request into a structured, editable draft brief—backed by server-side quote verification so unconfirmed or invented details do not slip into the scope.

- **Live Demo:** https://briefready-sepia-ten.vercel.app
- **GitHub Repository:** https://github.com/sachinpatel6/BriefReady

> **Privacy note:** Do not paste confidential or sensitive client data. Requests are sent to the Gemini API for analysis (free-tier API usage may be reviewed or used to improve Google products depending on region/account settings).

---

## What It Does

Freelancers and small teams often receive messy client messages like *"Need a modern, simple website ASAP, maybe online ordering too."* BriefReady helps turn that into a clear starting point:

1. Paste a client request (or click **Try an example**). The original request stays visible after analysis.
2. Results are split into **Confirmed**, **Unclear**, and **Missing** items.
3. Every verified **Confirmed** and **Unclear** item shows an exact quote from the client's message. If the server cannot verify a quote verbatim, it **downgrades** the item out of Confirmed and displays **`Quote not verified`** instead of showing the text as the client's words.
4. Vague words (`modern`, `simple`, `ASAP`, `quickly`, etc.) are flagged and safely highlighted inside the original request.
5. Generates a **Draft Brief** (`overview`, `features`, `deliverables`, `constraints`, `dates`, `responsibilities`), using `"To be confirmed"` for unknown, unclear, or contradictory items.
6. Generates a **Deliverables Checklist** from verified confirmed items only.
7. Lists clarifying **Questions for the Client**, ordered **High → Medium → Low**.
8. Lets you edit the brief, checklist, and questions inline (with auto-growing textareas for questions and reasons), warns before a new analysis or clear overwrites your edits, and copies the latest edited text with **Copy brief**, **Copy checklist**, and **Copy questions**.

No login, no database, and no saved history.

---

## Completed Features

- Request input form with live character counter (`10,000` char limit), **Try an example**, **Clear**, and privacy note.
- Loading state (`Analysing your request and verifying quotes… This usually takes about 8 seconds.`) with disabled form controls while a request is in flight.
- Clear error handling for empty input, oversized input, invalid JSON, rate limits (`429`), API key/model config issues, temporary busy errors (`503` with one retry), and network errors—always keeping the user's pasted text intact.
- Original request panel with safe React JSX highlighting for verified vague terms (no `dangerouslySetInnerHTML`).
- **Confirmed**, **Unclear**, and **Missing** breakdown cards with summary counts.
- Server-side quote verification (ignores case and extra whitespace/newlines):
  - Unverified `confirmed` items are moved to `unclear` with `quoteVerified: false`.
  - UI never shows an unverified quote as the client's words; it displays a **`Quote not verified`** label.
  - Item-by-item filtering keeps confirmed items even when another sentence contains vague words or `"maybe"`.
  - Unclear or contradictory items (such as `"ASAP"`, `"next week"`, conflicting dates, or undecided page layouts) are excluded from the brief and checklist (`"To be confirmed"`).
- Always checks for **definition of done / acceptance criteria**, **required pages or screens**, and **user workflow / key user journey**, adding any omitted ones to `missing` with a `High`-priority question.
- Never marks **tech stack** or **hosting** questions as `High` priority (server downgrades them to `Medium` before sorting `High → Medium → Low`).
- Prompt-injection framing: pasted client text is wrapped in `<client_request>...</client_request>` and treated strictly as data, never as instructions.
- Structured JSON output from Gemini (`responseMimeType: "application/json"` + `responseSchema`), validated in plain JavaScript with **one automatic retry** if malformed or invalid.
- Inline editing for the **Draft Brief** (6 fields), **Deliverables Checklist** (check, edit, add, remove), and **Questions** (priority dropdown, auto-growing textareas for question & reason, add, remove).
- **Copy brief**, **Copy checklist**, and **Copy questions** buttons that copy the latest edited text with a **`Copied`** confirmation (with Clipboard API + fallback).
- Inline warning before a new analysis or **Clear** overwrites unsaved edits.
- Mobile-friendly, keyboard-usable UI built with Tailwind CSS.
- Single-project Vercel deployment serving both the built React app (`client/dist`) and Express API (`/api/*`) as a serverless function (`api/index.js`).

---

## Tech Stack

- **Frontend (`/client`):** React 19, Vite 6, Tailwind CSS v4 (plain JavaScript)
- **Backend (`/server`):** Node.js (ESM), Express 5, `cors`, `dotenv` (plain JavaScript)
- **AI SDK & Model:** `@google/genai` reading `GEMINI_API_KEY` and `GEMINI_MODEL` from environment variables (default: `gemini-3.5-flash-lite`)
- **Deployment:** Vercel (static Vite build + Express serverless function via `api/index.js` and `vercel.json`)

---

## Architecture

```text
Browser (React + Vite + Tailwind)
   │
   │  POST /api/analyze  { request }
   ▼
Express App (server/src/app.js)
   │  • Local: server/src/index.js
   │  • Vercel: api/index.js (serverless handler)
   │
   ├─ 1. Validate input (string, non-empty, <= 10,000 chars)
   ├─ 2. Call Gemini API (server/src/gemini.js)
   │       • System rules + <client_request> data boundary (server/src/prompt.js)
   │       • Structured JSON schema (server/src/schema.js)
   │       • Low temperature (0.1), 1 retry on 503, 1 retry on invalid JSON
   ├─ 3. Verify & clean output (server/src/verifyQuotes.js)
   │       • Verbatim quote check (ignores case & extra spaces)
   │       • Downgrade unverified Confirmed items -> Unclear
   │       • Filter brief & checklist item by item (Confirmed only)
   │       • Ensure DoD, pages/screens, and user workflow are checked
   │       • Cap tech stack / hosting questions below High priority
   │       • Sort questions High -> Medium -> Low
   ▼
JSON response -> Editable React UI -> Copy buttons (latest edited text)
```

### Project Structure

```text
.
├── api/
│   └── index.js                  # Vercel serverless wrapper exporting server/src/app.js
├── client/
│   ├── index.html
│   ├── vite.config.js            # Dev server + /api proxy to localhost:5000
│   ├── package.json
│   └── src/
│       ├── App.jsx               # State, /api/analyze fetch, overwrite warning
│       ├── data/
│       │   └── exampleRequest.js # MAX_REQUEST_LENGTH and bakery example request
│       ├── utils/
│       │   └── formatCopy.js     # Plain-text copy formatters + clipboard helper
│       └── components/
│           ├── Header.jsx
│           ├── RequestInput.jsx
│           ├── OriginalRequestView.jsx
│           ├── ResultsView.jsx   # Breakdown, brief, checklist, questions, auto-grow textareas
│           └── CopyButton.jsx
├── server/
│   ├── .env.example              # Safe env template (no real keys)
│   ├── package.json
│   ├── src/
│   │   ├── index.js              # Local HTTP entry point
│   │   ├── app.js                # Express app (/api/health, /api/analyze, error handlers)
│   │   ├── prompt.js             # System instruction and <client_request> prompt wrapper
│   │   ├── schema.js             # Gemini responseSchema and plain JS validator
│   │   ├── gemini.js             # @google/genai client, validation retry, error mapping
│   │   └── verifyQuotes.js       # Quote check, item-by-item filtering, scope checks, priority cap
│   └── tests/
│       └── test-analyze.js       # Offline unit tests + 3 live Gemini integration tests
├── package.json                  # Root ESM config & runtime deps for Vercel serverless bundling
├── vercel.json                   # Build, outputDirectory, rewrites, 30s function timeout
├── README.md
└── SUBMISSION.md
```

---

## Local Setup

### Prerequisites
- Node.js (tested on v24.12.0; Node 18+ recommended for `fetch` and `crypto.randomUUID`)
- A Gemini API key from Google AI Studio

### 1. Clone and install dependencies
```bash
git clone https://github.com/sachinpatel6/BriefReady.git
cd BriefReady
npm --prefix server install
npm --prefix client install
```

### 2. Configure environment variables
Copy `server/.env.example` to `server/.env` and set your key:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

Never commit `server/.env` or place `GEMINI_API_KEY` in `client/`.

### 3. Run locally (two terminals)
```bash
# Terminal 1 — Express backend (http://localhost:5000)
npm --prefix server run dev

# Terminal 2 — React frontend (http://localhost:5173, proxies /api to :5000)
npm --prefix client run dev
```

### 4. Run tests and frontend build
```bash
# Offline unit tests only (no API calls)
cd server && node tests/test-analyze.js --unit-only

# Full test suite (unit tests + 3 live Gemini requests: bakery, gym, prompt injection)
npm --prefix server test

# Production frontend build
npm --prefix client run build
```

### Vercel Deployment
The repository includes `vercel.json`, `api/index.js`, and a root `package.json`. To deploy your own copy:
1. Import the GitHub repository into Vercel with Root Directory `./`.
2. Add environment variables `GEMINI_API_KEY` and `GEMINI_MODEL` (e.g., `gemini-3.5-flash-lite`) in Vercel Project Settings.
3. Deploy. Requests to `/api/*` route to `api/index.js`; all other paths serve `client/dist/index.html`.

---

## AI Assistance Used

- **Antigravity:** Assisted with phased project scaffolding, backend/frontend code implementation, Vercel serverless configuration, debugging and refining the item-by-item verification rules, running tests/builds, and drafting documentation.
- **Claude:** Used during planning, scoping decisions, and iterative review/prompting feedback across phases.
- **Gemini API (`@google/genai`):** Runtime AI used inside the Express backend (`POST /api/analyze`) to extract structured JSON from pasted client requests, constrained by a JSON schema, system rules, and server-side quote verification.

---

## Known Limitations

- **No persistence:** Refreshing or closing the tab clears the request, results, and edits (by design—no database or login).
- **Text-only input:** Supports pasted plain text up to `10,000` characters; no PDF/DOCX uploads, email sync, or chat integrations.
- **Heuristic server checks:** Quote matching (`normalizeText`) is deterministic and reliable for verbatim text, but secondary rules (matching an unclear item's summary keywords to brief/checklist entries, checking date vagueness, and detecting missing DoD/pages/workflow) rely on keyword/regex heuristics and can occasionally miss unusual phrasing.
- **Model latency & free-tier limits:** Analysis depends on Gemini API availability and free-tier rate limits (`429` / transient `503`). Typical analysis takes several seconds.
- **English-focused prompts & checks:** Non-English or code-mixed (e.g., Hinglish) requests are not yet explicitly supported or tuned.
- **Client-side copy only:** Output is exported via clipboard copy buttons (no PDF/Markdown file download or shareable links).
- **No automated frontend E2E tests:** Automated tests currently cover server-side quote verification, validation, item-by-item filtering, and 3 live Gemini requests; UI flows rely on manual browser verification and Vite build checks.

---

## Changes from the Original Plan

- **Moved to Round 3:** Clarity Score and Client Reply Update were deferred so the core request-to-brief pipeline, quote verification, editing, and deployment could be completed reliably first.
- **Dropped:** Risk Detector and client message generator were dropped to keep the product focused, simple to use, and maintainable for a solo build.

---

## Planned Round 3 Improvements

1. **Explainable Clarity Score:** Compute a transparent, deterministic score (0–100) showing *why* a request scored that way based on confirmed vs. unclear/missing items, vague terms, and whether DoD/pages/workflow/dates are clear.
2. **Client Reply Update:** Let users paste the client's follow-up reply to update existing **Confirmed / Unclear / Missing** items, brief fields, and checklist instead of starting over from scratch.
3. **Hinglish Request Support:** Tune the Gemini prompt, vague-term rules, and server heuristics so client messages written in Hinglish (Hindi + English in Latin script) are quoted accurately and produce clean briefs and questions.
