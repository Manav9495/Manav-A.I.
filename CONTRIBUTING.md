# Contributing - Manav A.I.

Thanks for looking. This is a personal, source-available project; contributions
are handled through [contact@manavportfolio.in](mailto:contact@manavportfolio.in).

## Setup

```bash
# Ollama must be running locally (ollama serve)
cd backend
npm ci
cd ..
npm start          # http://localhost:3000
```

Node.js 18+ is required (the backend uses the built-in `fetch`).

## Before you open a change

- Run `cd backend && npm test` and `node --check Frontend/app.js`.
- Run `python3 scripts/verify-ownership.py` - do not remove owner markers.
- Keep the Ollama architecture intact: the backend proxies Ollama's REST API,
  and the browser never talks to it directly.
- No frameworks or build step in the frontend. Plain HTML, CSS and JavaScript.
- Match the existing visual system (dark-only, coral accent, Outfit/Inter).

## Licensing of contributions

By contributing you agree that your work may be distributed under this
project's licenses: PolyForm Noncommercial 1.0.0 for code, CC BY-NC 4.0 for
documentation and prompts, and the ManavPortfolio Proprietary License for
UI/UX material. See [`LICENSES.md`](LICENSES.md).

Do not import third-party code, assets, fonts or skills without their license
and attribution (MDB-IP-001 in [`AGENTS.md`](AGENTS.md)).

## Skills

Skills under `skills/` are synced from the central
[MP-Design-Rull-Book](https://github.com/Manav9495/MP-Design-Rull-Book). Edit
them in the book, not here.
