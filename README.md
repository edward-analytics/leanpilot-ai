# LeanPilot AI — Gemini edition

AI-assisted continuous-improvement prototype for small businesses. This edition uses the Google Gemini API rather than the OpenAI API.

## Run locally

1. Install Node.js 20 or later.
2. Open a terminal in this project folder and run `npm install`.
3. Copy `.env.example` to a new file named `.env`.
4. Open `.env` and replace `paste_your_private_key_here` with your Gemini API key. Keep this file private; never put the key in browser code, screenshots, public repositories, or chat messages.
5. Run `npm start`.
6. Open `http://localhost:3000` in your browser.

## What is connected

The browser sends a process problem to `/api/analyze`. The Express server calls Google's Gemini API and requests a structured JSON improvement plan. The API key stays on the server and is never sent to the browser.

The default model is `gemini-2.5-flash`. You can change it with the `GEMINI_MODEL` environment variable if Google changes model availability for your account.

## Free-tier and privacy notes

- Gemini API access and free-tier quotas depend on Google's current eligibility, model availability, region, and rate limits. A free tier is not unlimited; check Google AI Studio's usage information before relying on it.
- Do not enable paid billing unless you deliberately choose to. Monitor usage in Google AI Studio.
- Avoid entering customer names, private employee information, financial account data, or other confidential information. Review Google's current API data-use terms before using real business data.

## Before public deployment

- Set `GEMINI_API_KEY` as a private secret environment variable on your hosting provider. Do not upload `.env` or expose the key in frontend JavaScript.
- Deploy this Node app to a host that supports server-side Node.js.
- Test on desktop and mobile with sample cases; verify the model's suggestions with real process data.
- Add a privacy notice and explain how submitted business data is handled.

This is a prototype and decision-support tool, not a certified engineering, safety, legal, or financial system. AI suggestions may be inaccurate and should be checked before implementation.
