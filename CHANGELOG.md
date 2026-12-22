# Changelog - Manav A.I.

## Unreleased

### Added
- Syntax highlighting in code blocks with a self-hosted Prism.js 1.30.0 (MIT), including a custom token palette.
- Side-by-side model comparison: one prompt streamed against two models in a dedicated dialog (also in the command palette).
- Image attachments for vision models: downscaled in the browser, sent to Ollama, shown in the conversation and persisted with the message.
- Local tool calling for tool-capable models: `get_time`, `calculate` (safe recursive-descent evaluator, CSP-safe) and `search_conversations`, with a follow-up model round over the tool results.
- Documents (RAG): add text/code files in Settings; chunks are stored locally and the most relevant passages are included with each question. Uses embeddings when an embedding model is installed, keyword scoring otherwise.
- Optional passphrase encryption at rest (AES-GCM, PBKDF2-derived key kept in memory, unlock dialog on load, enable/disable in Settings).
- Loading skeletons for slow storage loads in the sidebar and chat area.
- ESLint flat config and `npm run lint`.
- Playwright E2E suite (`npm run test:e2e`) covering code highlighting, mocked streaming, image payloads, tool rounds, document retrieval and encryption; wired into CI.
- Cloudflare Workers deployment: `wrangler.jsonc`, `worker/index.js` (serves the frontend assets and proxies `/api/*` to `API_ORIGIN`) and `DEPLOYMENT.md` covering the UI-only and tunneled-backend modes.

### Changed
- Self-hosted Outfit and Inter fonts (SIL OFL 1.1) instead of Google Fonts; the app now makes no external font requests, and the CSP only allows same-origin fonts.
- Conversation history, drafts and settings now persist in IndexedDB instead of `localStorage`, removing the ~5 MB storage ceiling. Existing `localStorage` data is migrated automatically on first load, and `localStorage` remains the fallback when IndexedDB is unavailable.
- The chat API accepts validated base64 images and tool definitions (with a 12 MB JSON body limit) and a sanitized explicit message array for tool follow-ups.

### Fixed
- Duplicate `crypto` global and unused variables caught by the new lint pass.
- A temporal-dead-zone bug in the skeleton timer that would have broken app init.

## 1.0.0 - 2026-12-22

### Added
- Streaming chat replies (SSE) with a Stop button, Escape-to-stop and a 120 s timeout; partial answers are kept.
- Live model-pull progress.
- Regenerate the last reply; conversation search; per-conversation JSON export; draft-free import/export of all conversations.
- 18 example conversations covering development and design topics, reloadable from Settings.
- Prism welcome backdrop and a subtle LightTunnel conversation backdrop (React Bits-derived, licensed and attributed).
- Branded welcome preloader with a "Design by manavportfolio.in" credit.
- PWA support: web manifest, installable app icons and an offline app-shell service worker.
- Dockerfile and Docker Compose with a local Ollama service.
- Express API smoke tests (`node --test`) and a GitHub Actions verification workflow.
- `LICENSES.md`, `THIRD-PARTY-LICENSES.md`, `LICENSES/`, `SECURITY.md`, `CONTRIBUTING.md`.

### Changed
- Hardened the Express backend: loopback binding by default, CORS allowlist, Ollama request timeouts, input validation, JSON API errors, `num_ctx` configuration.
- Secured assistant-message rendering (HTML is escaped before Markdown is applied) and added a Content-Security-Policy.
- Accessibility: AA contrast tokens, 44 px touch targets, visible focus rings, reduced-motion support, `inert` off-canvas sidebar, corrected history semantics.
- Mobile header no longer clips the model/status controls.
- Sidebar redesigned (wider, accent edge, primary New Chat action, counted history); brand is a text wordmark; light theme removed (dark-only).
- Corrected the Manav A.I. case study and project cards to match the real implementation and removed unsupported metrics and features.
- Root license is PolyForm Noncommercial 1.0.0; proprietary and CC texts are preserved in `LICENSES/`.

### Fixed
- Verified XSS in assistant messages.
- Unhandled `localStorage` quota errors.
- Reply race when switching conversations during generation.
- IME Enter handling.
- Misclassified Ollama connection errors.
- Critically vulnerable transitive npm dependency; committed dependency lockfile.
