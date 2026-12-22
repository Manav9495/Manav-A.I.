<!-- MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. -->
# Manav A.I. — Private & Local Conversational Assistant


> **Owned by [Manav Portfolio](https://manavportfolio.in)** — published under the
> manavportfolio.in domain. Personal project by Manav Tyagi. Educational and
> inspirational viewing is welcome; any other use requires prior written
> permission — contact [contact@manavportfolio.in](mailto:contact@manavportfolio.in) first.

**Manav A.I.** is a local-first conversational assistant engineered by **Manav Tyagi**. It runs on your machine using [Ollama](https://ollama.com) and open-source large language models (such as `llama3.1:latest`), served by a small Node.js/Express backend.

No cloud subscriptions, no API keys, and no analytics or tracking. Inference and conversation history stay on your hardware. The web UI requests Google Fonts from a CDN (unless you self-host them), and downloading a model contacts the Ollama library - see [Privacy & Security](#-privacy--security).

> **Property of [manavportfolio.in](https://manavportfolio.in)** · Created by Manav Tyagi.

> **Skills:** managed from the central book `MP-Design-Rull-Book` — the source of truth for every skill. Don't edit `skills/` here; update the book and run `node scripts/sync-skills.mjs --apply`.

---

## ✨ Core Features

- 🔒 **Local Inference:** Powered by Ollama. Prompts and model responses stay on your machine.
- ⚡ **Streaming Replies + Stop:** Tokens render as they arrive over SSE; a Stop button (or Escape) ends generation and keeps the partial answer.
- ⚡ **Instant FAQ Answers (`faq.json`):** Common questions are matched in-process (exact or contained trigger phrases) before any model call.
- 🦙 **Live Model Selector:** Switch between locally installed Ollama models (`llama3.1:latest`, `llama3.2`, `mistral`, `gemma2`, etc.) from the header dropdown without restarting.
- 📥 **In-App Model Puller:** Download new models from the Ollama library inside the Settings dialog, with live pull progress.
- 💓 **Connection Guard:** A 2.5 s heartbeat checks the backend and Ollama. The UI shows a green/amber/red status, a slide-down banner when something is down, and a reconnect notice when it returns.
- 🧠 **Multi-Turn Memory:** Conversation history is sent with each turn, trimmed to a ~16k-character budget to stay inside the model context.
- 💾 **Conversation Tools:** Rename, pin, edit-and-resend, per-chat or full JSON export, and import.
- ⌘ **Command Palette:** `⌘⇧P` for new chat, search, pin, regenerate, export and settings; drafts are saved per conversation.
- 🎛️ **Model Controls:** Temperature, top-p and context in Settings, plus model details, model deletion and cancelable pulls.
- 📱 **Installable PWA** with an offline app shell, and a Docker Compose option with a local Ollama service.
- 💻 **Code Blocks:** Fenced code is syntax-highlighted (self-hosted Prism.js) with a language label and a one-click **Copy code** button.
- 🖼️ **Image Input:** Attach images for vision models; they are downscaled before sending.
- 🛠️ **Local Tool Calling:** Models that support tools can call local helpers (time, arithmetic, conversation search) and continue with the results.
- 📊 **Compare Models:** Run the same prompt against two models side by side and watch both answers stream.
- 📄 **Documents (RAG):** Add text/code files in Settings; the most relevant passages are retrieved and included with your questions (embeddings when an embedding model is installed, keyword search otherwise).
- 🔐 **Optional Encryption:** Encrypt conversations and settings at rest with a passphrase (AES-GCM, PBKDF2-derived key kept in memory).
- 🗂️ **IndexedDB Storage:** Conversations live in IndexedDB (migrated from `localStorage` automatically), with `localStorage` as a fallback.
- 🎨 **Responsive UI:** Dark theme, self-hosted fonts, loading skeletons, auto-growing composer, and IME-safe Enter-to-send (`Shift + Enter` for a new line).

---

## 🚀 Quick Start Guide

**Requirements:** [Ollama](https://ollama.com/download) running locally, and **Node.js 18+** (the backend uses the built-in `fetch`).

### 1. Install & Run Ollama
Download and install Ollama from [ollama.com/download](https://ollama.com/download).

Download the recommended model:
```bash
ollama pull llama3.1:latest
```

### 2. Install Project Dependencies
From the project root:
```bash
cd backend
npm ci        # uses the committed package-lock.json
cd ..
```

### 3. Launch Manav A.I.
From the project root:
```bash
npm start
```

### 4. Open in Your Browser
Navigate to:
```text
http://localhost:3000
```

---

## 📁 Project Structure

This repository holds both the **Manav A.I. app** (`Frontend/` + `backend/`) and the **Manav portfolio pages/case studies** that document it.

```text
.
├── package.json                 # Root scripts (npm start, npm run dev)
├── backend/                     # Server & AI layer
│   ├── package.json             # Express, cors, dotenv, body-parser
│   ├── package-lock.json        # Committed dependency lock
│   ├── .env.example             # Environment variables template
│   ├── faq.json                 # Instant predefined answers
│   ├── server.js                # Express API, Ollama proxy, static serving
│   └── test/                    # node:test API smoke tests (npm test)
│
├── Frontend/                    # Chat UI served at http://localhost:3000
│   ├── index.html               # App interface
│   ├── style.css                # Tokens, responsive layout, animations
│   ├── app.js                   # Client controller: heartbeat, models, chat
│   └── assets/                  # Bot icon
│
├── case-study/                 # Manav A.I. case study + other case studies
├── css/, js/                    # Shared Manav portfolio styles/scripts
├── skills/                      # Skills synced from the central Rule Book
├── scripts/                     # Ownership verifier, SEO audit, browser check
├── index.html, projects.html, certificates.html   # Portfolio pages
├── LICENSE, LICENSES.md, NOTICE.md               # Licensing registry
├── THIRD-PARTY-NOTICES.md, THIRD-PARTY-LICENSES.md
├── RULE-BOOK.md, AGENTS.md      # Central Rule Book references
└── README.md
```

---

## 📚 Customizing Predefined Answers (`faq.json`)

You can add instant answers for common questions in `backend/faq.json`:

```json
[
  {
    "id": "pricing",
    "triggers": ["how much does this cost", "is this free", "pricing"],
    "answer": "Manav A.I. is free to run, 100% locally on your hardware."
  }
]
```

When a user's prompt matches any trigger in `triggers`, Manav A.I. responds instantly without waiting for the local model. All other prompts seamlessly fall back to the local Llama model.

---

## 🛠 Configuration

Create a `backend/.env` file to customize settings (see [`backend/.env.example`](backend/.env.example)):

```env
# Bind address - loopback by default, set 0.0.0.0 only with a trusted network
HOST=127.0.0.1
PORT=3000

# Ollama endpoint
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1:latest
OLLAMA_NUM_CTX=4096

# Request timeouts (ms)
OLLAMA_TIMEOUT_MS=120000
OLLAMA_STATUS_TIMEOUT_MS=5000
OLLAMA_PULL_TIMEOUT_MS=600000

# Browser origins allowed to call the API (comma-separated)
# CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

---

## 🔌 API Reference

The Express backend (`backend/server.js`) exposes:

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/` | Serves the frontend (`Frontend/index.html`) |
| `GET` | `/api/status` | Ollama health check; returns installed models and capabilities (always `200`; `ollamaConnected` tells the truth) |
| `POST` | `/api/models/pull` | Downloads a model from the Ollama library; streams progress as SSE when the body has `stream: true` |
| `POST` | `/api/models/show` | Returns a model's family, parameter size, quantization and capabilities |
| `POST` | `/api/models/delete` | Deletes a locally installed model |
| `POST` | `/api/chat` | Proxies a chat turn (with history, images and tool definitions) to Ollama; streams tokens as SSE when the body has `stream: true` |
| `POST` | `/api/embed` | Proxies embedding requests to Ollama for document search (RAG) |

JSON bodies are limited to 12 MB (room for image attachments). CORS only grants the app itself and the Live Server origins (`CORS_ORIGINS`); requests without an `Origin` header (curl, same-origin) are allowed. Validation errors return `400`, Ollama failures return `500` with a user-readable `error`, and unknown API routes return a JSON `404`.

## 🚢 Deployment

This is a local-first app and is meant to run on your own machine:

1. Install Ollama and at least one model on the host.
2. `cd backend && npm install`
3. `npm start` from the project root (or `node backend/server.js`).
4. Open `http://localhost:3000`.

It can also be hosted on any Node-capable host, but the Ollama instance must be reachable from that host (set `OLLAMA_URL` accordingly). The app has **no authentication** and binds to `127.0.0.1` by default. Only set `HOST=0.0.0.0` behind a trusted network and an authenticating reverse proxy.

### ☁️ Cloudflare Workers

The UI can also be deployed to Cloudflare Workers (`wrangler.jsonc`, `worker/index.js`): the Worker serves `Frontend/` and proxies `/api/*` to `API_ORIGIN`. Without a reachable backend it runs as a UI-only demo; with a tunnel to your local Express server it keeps full functionality. See [DEPLOYMENT.md](DEPLOYMENT.md) for both modes and the security caveats.

## 🐳 Docker

```bash
docker compose up --build
docker compose exec ollama ollama pull llama3.1:latest
# open http://localhost:3000
```

The container sets `HOST=0.0.0.0` so it is reachable from the host; that exposure is scoped to the Docker network mapping.

## 🔐 Privacy & Security

- **Stays local:** prompts, replies and conversation history. History is stored in the browser's `IndexedDB`, optionally encrypted with a passphrase you set in Settings (AES-GCM; the passphrase is never stored and the key stays in memory), and can be cleared from Settings. Existing `localStorage` history is migrated automatically on first load.
- **Leaves the machine:** model downloads you start from the Ollama library, and the portfolio link only when you click it. Fonts are self-hosted, so the UI makes no Google Fonts request.
- **No analytics, cookies or telemetry** are bundled.
- The backend has **no authentication**: keep it on `127.0.0.1` and never expose it to the internet.
- Each chat turn sends the recent conversation history to your local Ollama model; delete conversations from Settings at any time.

---

## 🧪 Tests

```bash
cd backend
npm test        # node:test API smoke tests, no Ollama needed

cd ..
npm run lint    # ESLint over the frontend, backend, e2e and tooling
npm run test:e2e  # Playwright browser tests (local Chrome with PLAYWRIGHT_CHANNEL=chrome)
```

A GitHub Actions workflow (`.github/workflows/verify.yml`) runs the tests, lint, E2E suite, syntax checks and the ownership verifier.

---

## Skills

Project skill copies live in [`skills/`](skills/). The central
[`MP-Design-Rull-Book`](https://github.com/Manav9495/MP-Design-Rull-Book) is the
source of truth: update a skill in the book, then sync it here with
`node scripts/sync-skills.mjs --apply` (run from the book). Do not hand-edit the
managed copies. See [`RULE-BOOK.md`](RULE-BOOK.md).

## 👨‍💻 Author & License
- **Created by:** Manav Tyagi
- **Property of:** [manavportfolio.in](https://manavportfolio.in)
- **License:** Mixed - PolyForm Noncommercial 1.0.0 for code, CC BY-NC 4.0 for docs/prompts, ManavPortfolio Proprietary for UI/UX assets (see [LICENSES.md](LICENSES.md)).

---

**Property of [manavportfolio.in](https://manavportfolio.in)**

## Licences

This repository is **mixed-license and source-available** - it is not open source.
The root [`LICENSE`](LICENSE) is **PolyForm Noncommercial 1.0.0** for the software; other Manav
Portfolio licences apply only to the content types described below, and
third-party material always keeps its original licence. The complete mapping is in
[`LICENSES.md`](LICENSES.md).

| Licence | How it applies to this project | Details |
| --- | --- | --- |
| PolyForm Noncommercial | The Express backend, frontend JavaScript, and HTML/CSS rendering code may be run, copied and modified for noncommercial purposes. Commercial use requires prior written permission. | [licensing-polyform](https://manavportfolio.in/licensing-polyform.html) |
| ManavPortfolio Proprietary | UI/UX screens, flows, branding and creative direction are Manav Portfolio property. Educational and inspirational viewing is welcome; copying, redistribution or commercial reuse requires prior written permission. | [licensing-proprietary](https://manavportfolio.in/licensing-proprietary.html) |
| CC BY-NC 4.0 | Applies to Manav Tyagi's original documentation, skill instructions and prompt collections; imported third-party skills keep their own licences (see THIRD-PARTY-NOTICES.md). | [licensing-cc-by-nc](https://manavportfolio.in/licensing-cc-by-nc.html) |
| CC BY-NC-ND 4.0 | Applies to eligible original illustrations and visual works. | [licensing-cc-by-nc-nd](https://manavportfolio.in/licensing-cc-by-nc-nd.html) |

- Imported skills, libraries, fonts, icons and images keep their upstream licences
  and attribution - see [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
- Skills are synced from the central
  [Manav Design Rule Book](https://github.com/Manav9495/MP-Design-Rull-Book);
  see [`RULE-BOOK.md`](RULE-BOOK.md).

For licensing or collaboration enquiries, write to
[contact@manavportfolio.in](mailto:contact@manavportfolio.in).

Copyright (c) 2026 Manav Tyagi · [manavportfolio.in](https://manavportfolio.in) · contact@manavportfolio.in

