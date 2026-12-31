# BriefReady

Paste a client's vague project request and get a draft brief you can edit.

- Live: https://briefready-sepia-ten.vercel.app
- Code: https://github.com/sachinpatel6/BriefReady

## Why

Client messages like "need a modern website ASAP, maybe online ordering too" leave a lot open. If you guess, you find out late that the client meant something else. BriefReady shows what was actually said, what is vague, and what still needs asking.

## What it does

- Sorts the request into Confirmed, Unclear and Missing
- Shows the client's own words next to Confirmed and Unclear points
- Highlights vague words like "modern" or "ASAP"
- Drafts a brief and a deliverables checklist, with "To be confirmed" for open items
- Lists questions for the client by priority
- Lets you edit everything and copy it

There is no login and no database. Refreshing the page clears your work.

## How the quote check works

The AI can get things wrong, so the server searches for every quote in the original request (ignoring case and extra spaces). If a quote isn't there, the point is not shown as Confirmed.

This proves the words exist. It does not prove the AI read them correctly, so read the draft before sending it to anyone.

## Built with

React, Vite and Tailwind CSS on the front, Node and Express on the back, Gemini API for analysis, hosted on Vercel.

```
Browser -> /api/analyze -> Express -> Gemini -> quote check and cleanup -> Browser
```

Main files:

- `server/src/prompt.js`: rules given to Gemini
- `server/src/schema.js`: the JSON shape and its validation
- `server/src/verifyQuotes.js`: quote check and brief cleanup
- `client/src/App.jsx`: app state and API call
- `api/index.js`: Vercel entry point

## Run it locally

You need Node 18 or newer and a Gemini API key.

```bash
git clone https://github.com/sachinpatel6/BriefReady.git
cd BriefReady
npm --prefix server install
npm --prefix client install
```

Copy `server/.env.example` to `server/.env` and add your key. Then use two terminals:

```bash
npm --prefix server run dev
npm --prefix client run dev
```

Open http://localhost:5173.

Tests: `npm --prefix server test` (this makes live Gemini calls).

## Privacy

Your text is sent to the Gemini API. On the free tier Google may review it or use it to improve its products, so don't paste confidential details.

## Limitations

- Plain text only, up to 10,000 characters
- Some checks rely on keywords and can miss unusual phrasing
- Mostly tested in English
- Free-tier rate limits can make a request fail; try again after a minute
- The interface has no automated tests

## AI use

Antigravity wrote most of the code from step-by-step prompts, and drafted the docs. I used Claude for planning, prompts, review and editing these docs. Gemini does the analysis inside the app. I ran the app, tested it with my own requests and asked for fixes.
