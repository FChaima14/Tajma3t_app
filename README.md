# Tajmaât: hackathon MVP

An AI guide to Algerian administration and law (French and Arabic). A citizen app (phone) and a lawyer desk (web) share one case.

## Run it

```bash
npm install
cp .env.example .env      # optional: add an AI key and model name
npm run dev               # web on http://localhost:5173, API on :3001
```

Without a key, the app runs on scripted demo answers. With a key, the assistant, the brief and the letter come from the AI, and the scripted answers are the fallback when the AI fails or is slow.

For the demo on one laptop: `npm run build` then `npm start`, and open http://localhost:3001. The citizen and the lawyer can then also be on two devices on the same Wi-Fi (open the laptop's IP address on port 3001), because the case is stored on the server.

## Who owns what

| Folder | Owner | What is in it |
| --- | --- | --- |
| `src/` | App (you) | Screens: `Citizen.jsx` (8 phone screens), `Desk.jsx` (lawyer), `App.jsx` (state, flow), `i18n.js` (all text FR/AR), `data.js` (fictional lawyers, questions), `scripted.js` (fallback answers), `styles.css` |
| `server/` | AI (friend) | `ai.js` (router, answer, brief, letter prompts), `llm.js` (Anthropic or OpenAI), `index.js` (API + case store), `corpus/*.json` (official texts) |

## API

| Route | In | Out |
| --- | --- | --- |
| `GET /api/health` | | `{ ok, ai }` |
| `POST /api/ask` | `{ message, lang }` | `{ type: procedure, law, refusal, no_source, tag, summary, steps[], documents[], confidence, sources[{title, ref, date, url}], next: fill_form, questions or null }` |
| `POST /api/brief` | `{ answers, lang }` | `{ facts[], parties, wants, articles, open_questions[] }` |
| `POST /api/letter` | `{ caseData, lang }` | `{ text }` |
| `GET/POST /api/cases`, `PATCH /api/cases/:id` | case object | case object |

## Before the demo

- Replace every chunk in `server/corpus/` with the exact official text, its date and the exact Journal officiel link. The current texts are summaries marked `"verified": false`.
- All people, the ID card and the lawyer profiles are fictional. Keep them that way on stage.
- The PDF download is simulated. The ID-card reading (`/api/extract-id`) is not built yet: it is the last thing to add, only if everything else works.
