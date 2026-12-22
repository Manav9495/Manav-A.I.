# Deployment - Manav A.I.

## Cloudflare Workers

The Worker at `worker/index.js` serves the `Frontend/` folder as static assets
and proxies `/api/*` to `API_ORIGIN`. Configuration lives in `wrangler.jsonc`
(validated with `npx wrangler deploy --dry-run`).

```bash
npx wrangler login
npm run dev:cf     # local Worker on http://localhost:8787
npm run deploy:cf  # deploy to Cloudflare
```

### The model backend is local

Manav A.I. talks to Ollama on your machine. A deployed Worker has no model of
its own, so there are two honest modes:

**1. UI-only deployment (default, `API_ORIGIN` empty)**

The interface, example conversations, documents, encryption and saved history
work in each visitor's browser, but chat requests return
`503 No API backend is configured`. Useful for demos and design review.

**2. Full functionality through a tunnel**

Keep the Express backend running locally and expose it with a tunnel:

```bash
npm start                                                        # Express on :3000
cloudflared tunnel --url http://localhost:3000                    # prints a public URL
npx wrangler deploy --var API_ORIGIN:https://<your-tunnel>.trycloudflare.com
```

SSE streaming, tool calls and image input pass through the Worker unchanged.

> **Security warning:** the Express backend has no authentication. Anyone who
> can reach the tunnel URL (or your deployed Worker) can use your local models.
> Put Cloudflare Access in front of the deployment, or leave `API_ORIGIN`
> empty, unless you intend to share your machine's models.

### Configuration

| Field | Purpose |
|---|---|
| `assets.directory` | `./Frontend` - the UI shipped with the Worker |
| `assets.run_worker_first` | `/api/*` goes to the Worker, everything else to assets |
| `API_ORIGIN` | Base URL of a reachable Manav A.I. backend, or empty |

### Troubleshooting a parse error

`There was a problem parsing the Wrangler configuration file` means Wrangler
could not read `wrangler.jsonc`/`wrangler.toml` as syntax. Common causes are a
trailing comma or comment in a `.json` file (use `.jsonc` for comments), a bad
`$schema`, or an unknown top-level key. Run `npx wrangler deploy --dry-run` to
get the detailed error with the line it failed on.
