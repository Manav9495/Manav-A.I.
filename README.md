<!-- MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. -->
# Manav A.I. — Private & Local Conversational Assistant

**Manav A.I.** is a modern, ChatGPT-style conversational assistant engineered by **Manav Tyagi**. Designed from the ground up to run **100% locally** on your machine using [Ollama](https://ollama.com) and open-source large language models (such as `llama3.1:latest`). 

No cloud subscriptions, no API keys, and zero external network tracking — all processing, reasoning, and conversations stay private on your hardware.

> **Property of [manavportfolio.in](https://manavportfolio.in)** · Created by Manav Tyagi.

> **Skills:** managed from the central book `Manav-Design-Rull-Book` — the source of truth for every skill. Don't edit `skills/` here; update the book and run `node scripts/sync-skills.mjs --apply`.

---

## ✨ Core Features

- 🔒 **100% Private & Local Execution:** Powered by Ollama. Your prompts, code, and documents never leave your machine.
- ⚡ **Predefined Q&A Knowledge Base (`faq.json`):** Matches common questions with zero latency and 100% precision before querying the local LLM.
- 🦙 **Live Model Selector:** Switch between locally downloaded models (`llama3.1:latest`, `llama3.2`, `mistral`, `gemma2`, etc.) directly from the header dropdown without restarting.
- 📥 **In-App Model Puller:** Download new models from the Ollama library directly inside the web UI Settings dialog.
- 💓 **Real-Time Heartbeat & Connection Guard:** Live health-check polls the backend every 2.5 seconds. If the server goes offline, the UI alerts you with a pulsing red status dot and a slide-down banner, then automatically reconnects when the server returns.
- 🧠 **Multi-Turn Conversational Memory:** Preserves message history across turns for natural multi-step conversations.
- 💻 **Syntax-Highlighted Code Blocks:** Formats code snippets with language badges and one-click **"Copy code"** buttons.
- 🎨 **Modern Responsive UI:** Features light/dark theme toggling, auto-expanding message composer, and IME-safe submit (`Enter` to send, `Shift + Enter` for new lines).

---

## 🚀 Quick Start Guide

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
npm install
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

```text
.
├── package.json              # Root project scripts (npm start, npm run dev)
├── .gitignore                # Git exclusions (node_modules, .env, OS files)
├── LICENSE                   # MIT License
├── README.md                 # Project documentation
│
├── backend/                  # Server & AI Layer
│   ├── package.json          # Express, cors, dotenv, body-parser
│   ├── .env.example          # Environment variables template
│   ├── faq.json              # Instant predefined answers / Knowledge Base
│   └── server.js             # Express API server with Ollama proxy & static file serving
│
└── Frontend/                 # Clean Client-Side Web Application
    ├── index.html            # Main application interface
    ├── style.css             # Modern CSS tokens, responsive layout, animations
    ├── app.js                # Client controller: heartbeat, model selection, chat logic
    └── assets/
        └── bot-icon.png      # Manav A.I. avatar
```

---

## 📚 Customizing Predefined Answers (`faq.json`)

You can add instant answers for common questions in `backend/faq.json`:

```json
[
  {
    "id": "pricing",
    "triggers": ["how much does this cost", "is this free", "pricing"],
    "answer": "Manav A.I. is 100% free and open-source, running locally on your hardware."
  }
]
```

When a user's prompt matches any trigger in `triggers`, Manav A.I. responds instantly without waiting for the local model. All other prompts seamlessly fall back to the local Llama model.

---

## 🛠 Configuration

Create a `backend/.env` file to customize settings:

```env
# Ollama endpoint (default: http://localhost:11434)
OLLAMA_URL=http://localhost:11434

# Default Model (default: llama3.1:latest)
OLLAMA_MODEL=llama3.1:latest

# Server Port (default: 3000)
PORT=3000
```

---

## 🔌 API Reference

The Express backend (`backend/server.js`) exposes:

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/` | Serves the frontend (`Frontend/index.html`) |
| `GET` | `/api/status` | Ollama health check; returns reachable models |
| `POST` | `/api/models/pull` | Downloads a model from the Ollama library |
| `POST` | `/api/chat` | Proxies a chat turn (with history) to Ollama |

`body-parser` accepts JSON payloads up to 5 MB, and CORS is open so the frontend can be served from anywhere during development.

## 🚢 Deployment

This is a local-first app and is meant to run on your own machine:

1. Install Ollama and at least one model on the host.
2. `cd backend && npm install`
3. `npm start` from the project root (or `node backend/server.js`).
4. Open `http://localhost:3000`.

It can also be hosted on any Node-capable host, but the Ollama instance must be reachable from that host (set `OLLAMA_URL` accordingly). Do not expose it publicly without adding authentication.

---

## Skills

Project skills live in [`skills/`](skills/) at the root of this project. Add new
skills and updates there first; they are later synced into the main rule book,
[`Manav-Design-Rull-Book`](https://github.com/Manav9495/Manav-Design-Rull-Book).

## 👨‍💻 Author & License
- **Created by:** Manav Tyagi
- **Property of:** [manavportfolio.in](https://manavportfolio.in)
- **License:** MIT License

---

**Property of [manavportfolio.in](https://manavportfolio.in)**

## Licences

This repository is governed by the licence in the root [`LICENSE`](LICENSE) file
(PolyForm Noncommercial). The other licence texts are kept in the [`licences/`](licences)
directory for reference and apply only to the asset types listed for them — they do
not all govern the same files at the same time.

| Licence | Applies to | Text file |
| --- | --- | --- |
| ManavPortfolio Proprietary | UI/UX case studies · Product design concepts · Design systems | [licences/LICENSE-ManavPortfolio-Proprietary.txt](licences/LICENSE-ManavPortfolio-Proprietary.txt) |
| PolyForm Noncommercial | Personal websites · React applications | [licences/LICENSE-PolyForm-Noncommercial-1.0.0.txt](licences/LICENSE-PolyForm-Noncommercial-1.0.0.txt) |
| CC BY-NC 4.0 | AI Agent Skills · Prompt collections | [licences/LICENSE-CC-BY-NC-4.0.txt](licences/LICENSE-CC-BY-NC-4.0.txt) |
| CC BY-NC-ND 4.0 | Original illustrations | [licences/LICENSE-CC-BY-NC-ND-4.0.txt](licences/LICENSE-CC-BY-NC-ND-4.0.txt) |

For licensing or collaboration enquiries, write to
[contact@manavportfolio.in](mailto:contact@manavportfolio.in).
