/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/**
 * Cloudflare Worker entry for Manav A.I.
 *
 * Static files come from the Frontend/ assets binding. API traffic is
 * proxied to API_ORIGIN, which must point at a reachable copy of the
 * Express backend (for example a Cloudflare Tunnel to your machine).
 * Without API_ORIGIN the UI loads but the local model is unavailable.
 */
export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (!url.pathname.startsWith('/api/')) {
            return env.ASSETS.fetch(request);
        }

        if (!env.API_ORIGIN) {
            return Response.json(
                { error: 'No API backend is configured for this deployment. Set API_ORIGIN to a reachable Manav A.I. server.' },
                { status: 503 }
            );
        }

        const target = new URL(url.pathname + url.search, env.API_ORIGIN);
        return fetch(new Request(target, request));
    }
};
