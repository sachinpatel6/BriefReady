# BriefReady: Round 2 submission

Solo participant: Sachin (team sp23022006)

- Live: https://briefready-sepia-ten.vercel.app
- Code: https://github.com/sachinpatel6/BriefReady

## Completed features

1. Paste a request, or load an example
2. Confirmed, Unclear and Missing results
3. Client's own words shown for Confirmed and Unclear points, checked by the server
4. Vague words highlighted
5. Draft brief and deliverables checklist
6. Questions for the client, ordered High, Medium, Low
7. Editing and copy buttons, with a warning before edits are overwritten
8. Clear messages for empty input, long input, rate limits and API errors

## Technology and implementation

React, Vite, Tailwind CSS, Node, Express, Gemini API and Vercel.

Gemini returns JSON in a fixed shape. The server validates it, checks each quote against the request, keeps unclear items out of the brief, and adds questions about completion criteria, pages and user workflow when the request doesn't cover them.

## Changes from the original plan

- Clarity Score and Client Reply Update moved to Round 3, so the main flow could be finished first
- Risk Detector and client message generator dropped to keep the product focused

## Three improvements for Round 3

1. Clarity Score: a score calculated in code that shows what is making the request unclear
2. Client Reply Update: paste the client's answers and update the existing brief
3. Hinglish support: handle requests written in mixed Hindi and English

## Testing

Server tests for the quote check and brief cleanup, live Gemini tests (including a prompt injection attempt), and manual testing of the live app. No formal user testing yet.

## Known limitations

Plain text only, nothing is saved, some checks are keyword based, mostly tested in English, and free-tier rate limits apply.

## AI use

Antigravity wrote most of the code from my prompts and drafted the docs. Claude helped with planning, prompts, review and editing. Gemini runs inside the app.
