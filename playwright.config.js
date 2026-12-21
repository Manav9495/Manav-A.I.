/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* Playwright config: real browser E2E against the local Express app.
   Locally, PLAYWRIGHT_CHANNEL=chrome reuses the installed Chrome; CI installs
   Playwright's own chromium instead. */
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './e2e',
    timeout: 60000,
    fullyParallel: false,
    workers: 1,
    reporter: 'list',
    use: {
        baseURL: 'http://127.0.0.1:3000',
        headless: true,
        ...(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {})
    },
    webServer: {
        command: 'node backend/server.js',
        url: 'http://127.0.0.1:3000/api/status',
        reuseExistingServer: !process.env.CI,
        timeout: 30000
    }
});
