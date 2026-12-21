# Security Policy - Manav A.I.

## Supported versions

The latest `main` is supported. Please report issues against the current version.

## Reporting a vulnerability

**Do not open a public issue for a security problem.** Email
[contact@manavportfolio.in](mailto:contact@manavportfolio.in) with:

- a description of the issue and its impact,
- steps to reproduce (or a proof of concept),
- the version/commit you tested.

You will get an acknowledgement, and a fix or a mitigation plan will be
published before details are disclosed.

## Security model

Manav A.I. is a **local-first** app with no accounts and no cloud backend:

- The Express server has **no authentication**. It binds to `127.0.0.1` by
  default and must not be exposed to the internet. Set `HOST=0.0.0.0` only
  behind an authenticating reverse proxy or on a trusted network.
- CORS only grants the app itself and the Live Server origins
  (`CORS_ORIGINS`).
- Conversations are stored in the browser's `IndexedDB` in **plain text**
  (falling back to `localStorage` if IndexedDB is unavailable) unless you enable
  the optional passphrase encryption in Settings. That uses AES-GCM with a
  PBKDF2-derived key kept only in memory; the passphrase is never stored, so a
  forgotten passphrase means the data cannot be recovered. Clear history from
  Settings when needed.
- Model output is treated as **untrusted text**. Markdown is escaped before
  rendering, and a Content-Security-Policy header restricts scripts, frames
  and connections.
- Ollama is a separate local service; its own security and model behavior are
  outside this repository's scope.

## Known limitations

- No user accounts or access control for LAN deployments.
- Browser storage (`IndexedDB` / `localStorage`) is encrypted at rest only when
  the optional passphrase encryption is enabled.
- Model weights are downloaded by the user through Ollama and keep their own
  licenses.
