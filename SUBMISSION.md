# BriefReady — Hackathon Submission

- **Live Demo:** https://briefready-sepia-ten.vercel.app
- **GitHub Repository:** https://github.com/sachinpatel6/BriefReady
- **Team:** Solo submission

---

## Problem & Solution

Freelancers and small dev teams frequently start projects from vague messages (*"I need a modern, simple website ASAP, maybe online ordering too"*). Guessing missing details leads to scope creep and misunderstandings.

**BriefReady** takes a pasted client request and turns it into an editable, quote-checked draft brief. Instead of blindly trusting LLM output, the server verifies every quote verbatim against the original request so unverified or tentative claims do not sneak into confirmed deliverables.

---

## Completed Features

1. **Original Request Stays Visible:** Paste any request up to `10,000` characters or click **Try an example**. The original text remains visible above the results with verified vague terms safely highlighted in amber.
2. **Confirmed / Unclear / Missing Split:** Separates clear facts, ambiguous/tentative items, and missing project details with summary counts.
3. **Server-Verified Exact Quotes:**
   - Every confirmed and unclear item expects a verbatim quote from the request.
   - Server ignores case and extra whitespace when checking quotes.
   - If a quote cannot be found verbatim, a `confirmed` item is downgraded to `unclear` (`quoteVerified: false`).
   - In the UI, any item with `quoteVerified: false` never displays its quote as the client's words—it shows a **`Quote not verified`** label.
4. **Vague Word Flagging:** Flags subjective or ambiguous words (e.g., `modern`, `simple`, `ASAP`, `quickly`) that actually exist in the request, with explanations and inline highlighting.
5. **Draft Brief (`To be confirmed` by default):** Covers `overview`, `features`, `deliverables`, `constraints`, `dates`, and `responsibilities`. Filtered **item by item** so a vague word or `"maybe"` in one sentence does not wipe out unrelated confirmed items (like a contact form or client-provided logo/photos).
6. **Confirmed-Only Deliverables Checklist:** Built strictly from verified confirmed items—unclear or contradictory items (e.g., `"ASAP"`, `"next week"`, conflicting dates/page options) are excluded.
7. **Prioritized Client Questions (`High → Medium → Low`):**
   - Always checks **definition of done / acceptance criteria**, **required pages or screens**, and **user workflow / key user journey**, adding any omitted items to `missing` with a `High`-priority question.
   - Tech stack and hosting questions are capped below `High` priority (automatically downgraded to `Medium`).
8. **Inline Editing:** Edit all 6 brief fields, check/edit/add/remove checklist items, and edit/add/remove/re-prioritize questions. Question and reason inputs use auto-growing textareas so long text is never cut off.
9. **Copy Latest Edited Text:** **Copy brief**, **Copy checklist**, and **Copy questions** copy the current edited state (questions auto-sorted `High → Medium → Low`) with a **`Copied`** confirmation.
10. **Safety & Error Handling:**
    - Privacy note advises users not to paste confidential data.
    - Client text is wrapped in `<client_request>` tags and treated strictly as data to resist prompt injection.
    - Handles empty input, >`10,000` characters, malformed JSON, rate limits (`429`), API key/model errors, busy API (`503` retry), and network errors while keeping the user's text intact.
    - Disables **Analyse** during loading (with an ~8-second status message) and warns before a new analysis or **Clear** overwrites unsaved edits.

---

## Technology & Implementation

- **Frontend:** React 19, Vite 6, Tailwind CSS v4 (plain JavaScript, `/client`).
- **Backend:** Node.js (ESM), Express 5, `cors`, `dotenv` (plain JavaScript, `/server`).
- **AI Integration:** `@google/genai` SDK using `GEMINI_API_KEY` and `GEMINI_MODEL` from server environment variables (`gemini-3.5-flash-lite` default). Never exposed to client code or committed to git.
- **Structured Output & Validation:**
  - `server/src/schema.js` passes a Gemini `responseSchema` with `responseMimeType: "application/json"`, then validates the returned JSON in plain JavaScript.
  - `server/src/gemini.js` uses `temperature: 0.1`, retries once on transient `503` errors, and retries once with validation feedback if the JSON is malformed or fails schema checks.
- **Deterministic Post-Processing (`server/src/verifyQuotes.js`):**
  - Verifies every quote verbatim (case/whitespace-insensitive).
  - Filters brief fields and checklist items individually against verified confirmed items and unclear item summaries.
  - Enforces required scope checks (definition of done, pages/screens, user workflow) and downgrades `High`-priority tech/hosting questions to `Medium`.
- **Single-Project Deployment:** `api/index.js` reuses `server/src/app.js` as a Vercel serverless function (`maxDuration: 30`), while `vercel.json` builds and serves `client/dist` and rewrites `/api/*` to the function.
- **Verification Performed:**
  - Offline unit tests (`server/tests/test-analyze.js --unit-only`) covering quote matching, unverified quote downgrade, fake checklist removal, bakery & gym item-by-item filtering, required scope checks, tech/hosting priority cap, and schema validation.
  - 3 live Gemini integration tests (`npm --prefix server test`) covering the exact bakery example, a gym example with contradictory timelines/page options, and a prompt-injection attempt.
  - Production frontend build checks (`npm --prefix client run build`) and local `api/index.js` route verification (`/api/health`, `/api/analyze` validation, 404).
  - *(No external user-testing claims or fabricated metrics are reported.)*

---

## Changes from the Original Plan

- **Moved to Round 3:**
  - **Clarity Score**
  - **Client Reply Update**
- **Dropped:**
  - **Risk Detector**
  - **Client message generator**

Why: Prioritized getting the core pipeline (request → structured analysis → server-side quote verification → editable brief/checklist/questions → copy → single Vercel deploy) solid and easy to explain end to end as a solo participant.

---

## AI Assistance Used

- **Antigravity:** Assisted with phased scaffolding, implementing client/server code, configuring Vercel serverless deployment, tightening and refining item-by-item quote/scope verification, running tests and builds, and writing documentation.
- **Claude:** Used for scoping, planning, and review feedback throughout the build.
- **Gemini API (`@google/genai`):** Runtime model powering `POST /api/analyze` to convert pasted client requests into structured JSON before server-side verification.

---

## Known Limitations

- No accounts, login, database, or saved history (everything lives in browser memory for the current session).
- Plain text input only (max `10,000` characters); no file uploads or email/chat integrations.
- Keyword/regex heuristics are used alongside quote matching for secondary checks (unclear-item matching, vague dates, missing DoD/pages/workflow), so unusual phrasing may still need human editing.
- Response speed and availability depend on the Gemini API free tier (`429` rate limits / occasional `503` responses).
- Primarily tuned for English requests today; Hinglish is planned for Round 3.
- Clipboard copy only (no PDF/DOCX export or shareable brief links).
- Automated tests cover server logic and live Gemini calls; frontend UI interaction was verified manually rather than with browser E2E automation.

---

## Round 3 Improvements (Planned)

1. **Explainable Clarity Score:** Deterministic score showing exactly what helped or hurt request clarity (confirmed vs. unclear/missing items, vague terms, and presence of dates, pages/screens, workflow, and definition of done).
2. **Client Reply Update:** Paste a client's follow-up answers to update an existing brief, checklist, and open questions incrementally instead of re-running from scratch.
3. **Hinglish Request Support:** Support client requests written in Hinglish (Hindi + English in Roman script) across prompting, vague-term detection, quote checking, and brief generation.
