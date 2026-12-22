/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* ESLint flat config - browser frontend, Node backend, no build step. */
const js = require('@eslint/js');

const browserGlobals = {
    window: 'readonly',
    document: 'readonly',
    navigator: 'readonly',
    localStorage: 'readonly',
    indexedDB: 'readonly',
    IDBKeyRange: 'readonly',
    crypto: 'readonly',
    fetch: 'readonly',
    AbortController: 'readonly',
    Blob: 'readonly',
    URL: 'readonly',
    FileReader: 'readonly',
    FormData: 'readonly',
    TextEncoder: 'readonly',
    TextDecoder: 'readonly',
    structuredClone: 'readonly',
    btoa: 'readonly',
    atob: 'readonly',
    DOMParser: 'readonly',
    Event: 'readonly',
    CustomEvent: 'readonly',
    CSS: 'readonly',
    Prism: 'readonly',
    setTimeout: 'readonly',
    clearTimeout: 'readonly',
    setInterval: 'readonly',
    clearInterval: 'readonly',
    requestAnimationFrame: 'readonly',
    cancelAnimationFrame: 'readonly',
    console: 'readonly',
    location: 'readonly',
    confirm: 'readonly',
    alert: 'readonly',
    Image: 'readonly',
    URLSearchParams: 'readonly',
    performance: 'readonly',
    PerformanceObserver: 'readonly',
    MutationObserver: 'readonly',
    ResizeObserver: 'readonly',
    IntersectionObserver: 'readonly',
    WebSocket: 'readonly',
    self: 'readonly',
    caches: 'readonly'
};

const nodeGlobals = {
    require: 'readonly',
    module: 'readonly',
    exports: 'readonly',
    process: 'readonly',
    __dirname: 'readonly',
    __filename: 'readonly',
    Buffer: 'readonly',
    URL: 'readonly',
    fetch: 'readonly',
    console: 'readonly',
    setTimeout: 'readonly',
    clearTimeout: 'readonly',
    setInterval: 'readonly',
    clearInterval: 'readonly',
    AbortController: 'readonly',
    TextDecoder: 'readonly',
    WebSocket: 'readonly',
    performance: 'readonly'
};

module.exports = [
    {
        ignores: [
            'node_modules/**',
            'backend/node_modules/**',
            'Frontend/vendor/**',
            'skills/**',
            'snapshot/**',
            'shell/**'
        ]
    },
    js.configs.recommended,
    {
        // Unused catch parameters are a deliberate style (silent fallbacks).
        rules: {
            'no-unused-vars': ['error', { caughtErrors: 'none' }]
        }
    },
    {
        files: ['Frontend/**/*.js'],
        languageOptions: {
            ecmaVersion: 2023,
            sourceType: 'script',
            globals: browserGlobals
        }
    },
    {
        files: ['backend/**/*.js'],
        languageOptions: {
            ecmaVersion: 2023,
            sourceType: 'script',
            globals: nodeGlobals
        }
    },
    {
        files: ['*.js', 'js/**/*.js'],
        languageOptions: {
            ecmaVersion: 2023,
            sourceType: 'script',
            globals: { ...browserGlobals, ...nodeGlobals }
        }
    },
    {
        files: ['worker/**/*.js'],
        languageOptions: {
            ecmaVersion: 2023,
            sourceType: 'module',
            globals: { ...nodeGlobals, Request: 'readonly', Response: 'readonly' }
        }
    },
    {
        files: ['e2e/**/*.js'],
        languageOptions: {
            ecmaVersion: 2023,
            sourceType: 'script',
            // indexedDB is used inside page.evaluate callbacks.
            globals: { ...nodeGlobals, indexedDB: 'readonly' }
        }
    },
    {
        files: ['scripts/**/*.mjs'],
        languageOptions: {
            ecmaVersion: 2023,
            sourceType: 'module',
            globals: nodeGlobals
        }
    }
];
