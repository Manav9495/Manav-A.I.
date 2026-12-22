/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/**
 * Manav A.I. — Ollama-Powered Client Controller
 * Runs entirely locally via Ollama. No API keys needed.
 * Compliant with modern-web-guidance for IME-safe enter-to-submit,
 * dark-mode color-scheme, and field-sizing: content.
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const sendButton = document.getElementById('send-button');
    const editingBanner = document.getElementById('editingBanner');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const commandPalette = document.getElementById('commandPalette');
    const commandInput = document.getElementById('commandInput');
    const commandList = document.getElementById('commandList');
    const promptLibraryBtn = document.getElementById('promptLibraryBtn');
    const promptDialog = document.getElementById('promptDialog');
    const promptSearch = document.getElementById('promptSearch');
    const promptList = document.getElementById('promptList');
    const attachBtn = document.getElementById('attachBtn');
    const fileInput = document.getElementById('fileInput');
    const attachImageBtn = document.getElementById('attachImageBtn');
    const imageInput = document.getElementById('imageInput');
    const composerAttachments = document.getElementById('composerAttachments');
    const messagesViewport = document.getElementById('messagesViewport');
    const welcomePrism = document.getElementById('welcomePrism');
    const chatTunnelHost = document.getElementById('chatTunnel');
    const chatThread = document.getElementById('chatThread');
    const welcomeContainer = document.getElementById('welcomeContainer');
    const historyList = document.getElementById('history-list');
    const emptyHistoryNotice = document.getElementById('emptyHistoryNotice');
    const historyCount = document.getElementById('historyCount');
    const historySectionTitle = document.getElementById('historySectionTitle');
    const archiveToggleBtn = document.getElementById('archiveToggleBtn');
    const historySearch = document.getElementById('historySearch');
    const newChatBtn = document.getElementById('newChatBtn');
    const chatTitle = document.getElementById('chatTitle');
    const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
    const closeSidebarBtn = document.getElementById('closeSidebarBtn');
    const sidebar = document.getElementById('sidebar');
    const sidebarBackdrop = document.getElementById('sidebarBackdrop');

    // Ollama status elements
    const ollamaStatusBtn = document.getElementById('ollamaStatusBtn');
    const ollamaStatusDot = document.getElementById('ollamaStatusDot');
    const ollamaStatusText = document.getElementById('ollamaStatusText');

    // Model selector in header
    const modelSelect = document.getElementById('modelSelect');

    // Settings Dialog Elements
    const settingsDialog = document.getElementById('settingsDialog');
    const openSettingsBtn = document.getElementById('openSettingsBtn');
    const closeSettingsDialogBtn = document.getElementById('closeSettingsDialogBtn');
    const cancelSettingsBtn = document.getElementById('cancelSettingsBtn');
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');
    const settingsModelSelect = document.getElementById('settingsModelSelect');
    const pullModelInput = document.getElementById('pullModelInput');
    const pullModelBtn = document.getElementById('pullModelBtn');
    const pullModelStatus = document.getElementById('pullModelStatus');
    const clearAllHistoryBtn = document.getElementById('clearAllHistoryBtn');
    const exportConversationsBtn = document.getElementById('exportConversationsBtn');
    const importConversationsBtn = document.getElementById('importConversationsBtn');
    const importConversationsInput = document.getElementById('importConversationsInput');
    const conversationDataStatus = document.getElementById('conversationDataStatus');
    const exportCurrentBtn = document.getElementById('exportCurrentBtn');
    const storageUsage = document.getElementById('storageUsage');
    const modelDetailsBtn = document.getElementById('modelDetailsBtn');
    const deleteModelBtn = document.getElementById('deleteModelBtn');
    const modelDetailsStatus = document.getElementById('modelDetailsStatus');
    const cancelPullBtn = document.getElementById('cancelPullBtn');
    const temperatureInput = document.getElementById('temperatureInput');
    const topPInput = document.getElementById('topPInput');
    const numCtxInput = document.getElementById('numCtxInput');
    const reloadDemosBtn = document.getElementById('reloadDemosBtn');
    const unlockDialog = document.getElementById('unlockDialog');
    const unlockForm = document.getElementById('unlockForm');
    const unlockPassphrase = document.getElementById('unlockPassphrase');
    const unlockError = document.getElementById('unlockError');
    const unlockClearBtn = document.getElementById('unlockClearBtn');
    const encryptionStatus = document.getElementById('encryptionStatus');
    const encryptionPassphrase = document.getElementById('encryptionPassphrase');
    const encryptionPassphraseConfirm = document.getElementById('encryptionPassphraseConfirm');
    const enableEncryptionBtn = document.getElementById('enableEncryptionBtn');
    const disableEncryptionBtn = document.getElementById('disableEncryptionBtn');
    const documentsStatus = document.getElementById('documentsStatus');
    const addDocumentsBtn = document.getElementById('addDocumentsBtn');
    const clearDocumentsBtn = document.getElementById('clearDocumentsBtn');
    const documentsInput = document.getElementById('documentsInput');
    const documentList = document.getElementById('documentList');
    const compareBtn = document.getElementById('compareBtn');
    const compareDialog = document.getElementById('compareDialog');
    const closeCompareBtn = document.getElementById('closeCompareBtn');
    const comparePrompt = document.getElementById('comparePrompt');
    const compareModelA = document.getElementById('compareModelA');
    const compareModelB = document.getElementById('compareModelB');
    const compareRunBtn = document.getElementById('compareRunBtn');
    const compareStopBtn = document.getElementById('compareStopBtn');
    const compareStatus = document.getElementById('compareStatus');
    const comparePaneHeaderA = document.getElementById('comparePaneHeaderA');
    const comparePaneHeaderB = document.getElementById('comparePaneHeaderB');
    const compareResultA = document.getElementById('compareResultA');
    const compareResultB = document.getElementById('compareResultB');

    // --- State ---
    // Same-origin when served by the backend (or a Worker proxy); Live Server
    // and file:// previews fall back to the local Express port.
    const API_BASE = (window.location.protocol === 'file:' || window.location.port === '5500' || window.location.port === '5501')
        ? 'http://localhost:3000'
        : '';
    const DEMO_PREFIX = 'demo_';

    // =========================================================================
    // Storage layer — IndexedDB (async) with a localStorage fallback.
    // Conversations outgrow localStorage's quota, so data lives in IndexedDB.
    // On first run, existing manav_ai_* localStorage keys are migrated over
    // (copied, then the legacy keys removed). Values are stored as strings,
    // so the fallback path is identical. Operations resolve (never reject)
    // so callers can fire-and-forget; failures are logged.
    // =========================================================================
    const STORAGE_DB_NAME = 'manav_ai_db';
    const STORAGE_DB_VERSION = 1;
    const STORAGE_STORE = 'kv';
    const STORAGE_PREFIX = 'manav_ai_';
    let storageDb = null;
    let storageDbPromise = null;
    let storageReadyPromise = null;
    let storageQueue = Promise.resolve();
    let samplingCache = { temperature: 0.7, topP: 0.9, numCtx: 4096 };

    // Optional encryption at rest: AES-GCM with a key derived from the user's
    // passphrase (PBKDF2). The key lives in memory for this tab only; the
    // plaintext passphrase is never stored. The meta record is the only
    // plaintext record and just holds the salt + a verification blob.
    const ENCRYPTION_META_KEY = 'manav_ai_encryption';
    const PBKDF2_ITERATIONS = 310000;
    let encryptionKey = null;

    function idbRequest(request) {
        return new Promise((resolve, reject) => {
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    function openStorageDb() {
        if (storageDbPromise) return storageDbPromise;
        storageDbPromise = new Promise((resolve) => {
            if (!window.indexedDB) { resolve(null); return; }
            let request;
            try {
                request = indexedDB.open(STORAGE_DB_NAME, STORAGE_DB_VERSION);
            } catch (e) {
                console.warn('IndexedDB unavailable, falling back to localStorage:', e);
                resolve(null);
                return;
            }
            request.onupgradeneeded = () => {
                const db = request.result;
                if (!db.objectStoreNames.contains(STORAGE_STORE)) {
                    db.createObjectStore(STORAGE_STORE, { keyPath: 'key' });
                }
            };
            request.onsuccess = () => {
                storageDb = request.result;
                storageDb.onversionchange = () => { storageDb = null; storageDbPromise = null; storageReadyPromise = null; };
                resolve(storageDb);
            };
            request.onerror = () => {
                console.warn('IndexedDB open failed, falling back to localStorage:', request.error);
                resolve(null);
            };
            request.onblocked = () => {
                console.warn('IndexedDB open blocked, falling back to localStorage for this session.');
                resolve(null);
            };
        });
        return storageDbPromise;
    }

    function storageStore(mode) {
        return storageDb.transaction(STORAGE_STORE, mode).objectStore(STORAGE_STORE);
    }

    // Runs after unlock (if any), so migrated values get encrypted too.
    async function migrateLegacyLocalStorage() {
        let legacyKeys = [];
        try {
            legacyKeys = Object.keys(localStorage).filter((key) => key.startsWith(STORAGE_PREFIX));
        } catch (e) {
            return;
        }
        for (const key of legacyKeys) {
            if (key === ENCRYPTION_META_KEY) continue;
            try {
                const existing = await storageGetRaw(key);
                if (!existing) {
                    await storageSet(key, localStorage.getItem(key));
                }
                localStorage.removeItem(key);
            } catch (e) {
                console.warn(`Could not migrate "${key}" to IndexedDB; keeping the localStorage copy:`, e);
            }
        }
    }

    function ensureStorage() {
        if (!storageReadyPromise) {
            storageReadyPromise = openStorageDb();
        }
        return storageReadyPromise;
    }

    function bytesToBase64(bytes) {
        let binary = '';
        const chunkSize = 0x8000;
        for (let i = 0; i < bytes.length; i += chunkSize) {
            binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
        }
        return btoa(binary);
    }

    function base64ToBytes(value) {
        const binary = atob(value);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return bytes;
    }

    async function deriveEncryptionKey(passphrase, salt) {
        const baseKey = await crypto.subtle.importKey(
            'raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']
        );
        return crypto.subtle.deriveKey(
            { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
            baseKey,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt', 'decrypt']
        );
    }

    async function encryptWithKey(plainText, key) {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const cipher = await crypto.subtle.encrypt(
            { name: 'AES-GCM', iv }, key, new TextEncoder().encode(plainText)
        );
        return JSON.stringify({ __enc: 1, iv: bytesToBase64(iv), data: bytesToBase64(new Uint8Array(cipher)) });
    }

    async function decryptWithKey(payload, key) {
        const envelope = JSON.parse(payload);
        if (!envelope || envelope.__enc !== 1) return payload;
        const plain = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: base64ToBytes(envelope.iv) }, key, base64ToBytes(envelope.data)
        );
        return new TextDecoder().decode(plain);
    }

    async function encryptValue(value) {
        return encryptionKey ? encryptWithKey(value, encryptionKey) : value;
    }

    async function decryptValue(value) {
        if (!encryptionKey || typeof value !== 'string') return value;
        let envelope = null;
        try {
            envelope = JSON.parse(value);
        } catch (e) {
            return value; // Plain text, not an encrypted envelope.
        }
        if (!envelope || envelope.__enc !== 1) return value;
        try {
            return await decryptWithKey(value, encryptionKey);
        } catch (e) {
            console.error('Could not decrypt a stored value; it is left untouched on disk.', e);
            return null;
        }
    }

    async function storageGetRaw(key) {
        try {
            const db = await ensureStorage();
            if (db && storageDb) {
                const record = await idbRequest(storageStore('readonly').get(key));
                if (record) return record.value;
            }
        } catch (e) {
            console.warn(`IndexedDB read failed for "${key}", trying localStorage:`, e);
        }
        try {
            return localStorage.getItem(key);
        } catch (e) {
            return null;
        }
    }

    async function storageSetRaw(key, value) {
        const stringValue = String(value);
        try {
            const db = await ensureStorage();
            if (db && storageDb) {
                await idbRequest(storageStore('readwrite').put({ key, value: stringValue }));
                return true;
            }
        } catch (e) {
            console.warn(`IndexedDB write failed for "${key}", trying localStorage:`, e);
        }
        try {
            localStorage.setItem(key, stringValue);
            return true;
        } catch (e) {
            console.error(`Could not save "${key}":`, e);
            return false;
        }
    }

    async function storageGet(key) {
        return decryptValue(await storageGetRaw(key));
    }

    async function storageSet(key, value) {
        return storageSetRaw(key, await encryptValue(String(value)));
    }

    async function storageRemove(key) {
        try {
            const db = await ensureStorage();
            if (db && storageDb) {
                await idbRequest(storageStore('readwrite').delete(key));
            }
        } catch (e) {
            console.warn(`IndexedDB delete failed for "${key}":`, e);
        }
        try {
            localStorage.removeItem(key);
        } catch (e) {
            // localStorage unavailable; the IndexedDB delete above still ran.
        }
        return true;
    }

    async function storageKeys(prefix) {
        try {
            const db = await ensureStorage();
            if (db && storageDb) {
                const keys = await idbRequest(storageStore('readonly').getAllKeys());
                return keys.filter((key) => typeof key === 'string' && key.startsWith(prefix));
            }
        } catch (e) {
            console.warn('IndexedDB key listing failed, trying localStorage:', e);
        }
        try {
            return Object.keys(localStorage).filter((key) => key.startsWith(prefix));
        } catch (e) {
            return [];
        }
    }

    async function readEncryptionMeta() {
        const raw = await storageGetRaw(ENCRYPTION_META_KEY);
        if (!raw) return null;
        try {
            const meta = JSON.parse(raw);
            return meta && meta.enabled && meta.salt && meta.check ? meta : null;
        } catch (e) {
            return null;
        }
    }

    async function unlockEncryptedStorage(passphrase, meta) {
        const key = await deriveEncryptionKey(passphrase, base64ToBytes(meta.salt));
        // AES-GCM authentication fails on a wrong passphrase, so this throws.
        const check = await decryptWithKey(meta.check, key);
        if (check !== 'manav-ai-ok') throw new Error('Wrong passphrase');
        encryptionKey = key;
    }

    async function enableEncryption(passphrase) {
        await storageQueue;
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const key = await deriveEncryptionKey(passphrase, salt);
        const check = await encryptWithKey('manav-ai-ok', key);
        // Read everything in plaintext first (no key set yet), then re-write.
        const keys = (await storageKeys(STORAGE_PREFIX)).filter((key) => key !== ENCRYPTION_META_KEY);
        const values = [];
        for (const storageKey of keys) values.push([storageKey, await storageGet(storageKey)]);
        encryptionKey = key;
        await storageSetRaw(ENCRYPTION_META_KEY, JSON.stringify({
            enabled: true,
            salt: bytesToBase64(salt),
            check
        }));
        for (const [storageKey, value] of values) {
            if (value !== null) await storageSet(storageKey, value);
        }
    }

    async function disableEncryption() {
        await storageQueue;
        const keys = (await storageKeys(STORAGE_PREFIX)).filter((key) => key !== ENCRYPTION_META_KEY);
        const values = [];
        for (const storageKey of keys) values.push([storageKey, await storageGet(storageKey)]);
        encryptionKey = null;
        for (const [storageKey, value] of values) {
            if (value !== null) await storageSet(storageKey, value);
        }
        await storageRemove(ENCRYPTION_META_KEY);
    }

    // Shown before the app loads when the stored data is encrypted.
    function promptUnlock(meta) {
        return new Promise((resolve) => {
            if (!unlockDialog || !unlockForm) { resolve(false); return; }
            const unlockBtn = document.getElementById('unlockBtn');
            const preventCancel = (event) => event.preventDefault();

            unlockError.textContent = '';
            unlockPassphrase.value = '';
            unlockDialog.addEventListener('cancel', preventCancel);
            unlockDialog.showModal();
            unlockPassphrase.focus();

            const cleanup = () => {
                unlockForm.removeEventListener('submit', onSubmit);
                unlockClearBtn.removeEventListener('click', onClear);
                unlockDialog.removeEventListener('cancel', preventCancel);
            };

            const onSubmit = async (event) => {
                event.preventDefault();
                const passphrase = unlockPassphrase.value;
                if (!passphrase) {
                    unlockError.textContent = 'Enter your passphrase.';
                    return;
                }
                unlockBtn.disabled = true;
                try {
                    await unlockEncryptedStorage(passphrase, meta);
                    cleanup();
                    unlockDialog.close();
                    resolve(true);
                } catch (e) {
                    unlockError.textContent = 'That passphrase did not unlock your data. Try again.';
                } finally {
                    unlockBtn.disabled = false;
                }
            };

            const onClear = async () => {
                if (!confirm('Delete all encrypted conversations and settings? This cannot be undone.')) return;
                const keys = await storageKeys(STORAGE_PREFIX);
                for (const key of keys) await storageRemove(key);
                cleanup();
                unlockDialog.close();
                resolve(true); // Continue as a fresh, unencrypted app.
            };

            unlockForm.addEventListener('submit', onSubmit);
            unlockClearBtn.addEventListener('click', onClear);
        });
    }

    function parseSamplingOptions(raw) {
        try {
            const saved = JSON.parse(raw || '{}');
            return {
                temperature: Number(saved.temperature ?? 0.7),
                topP: Number(saved.topP ?? 0.9),
                numCtx: Number(saved.numCtx ?? 4096)
            };
        } catch (e) {
            return { temperature: 0.7, topP: 0.9, numCtx: 4096 };
        }
    }

    let conversations = [];
    let historyQuery = '';
    let showArchived = false;
    let activeConversationId = null;
    let isGenerating = false;
    let availableModels = [];
    let selectedModel = 'llama3.1:latest'; // Restored from storage during init.
    let ollamaConnected = false;
    let serverOnline = false;
    let wasOffline = false;
    let heartbeatTimer = null;
    let chatAbortController = null;
    let chatTimedOut = false;
    let lastModelSignature = '';
    let chatTunnelConfigured = false;
    let chatTunnelLoading = false;
    let draftSaveTimer = null;
    let editingMessageIndex = null;
    let commandItems = [];
    let commandIndex = 0;
    let pullAbortController = null;
    let compareControllers = [];
    let compareRunning = false;
    let pendingImages = [];
    const MAX_IMAGE_COUNT = 4;
    const MAX_IMAGE_DIMENSION = 1024;
    // Local documents for retrieval-augmented answers (stored in IndexedDB).
    let documents = [];
    const RAG_MAX_CHUNKS = 3;
    const RAG_MAX_CONTEXT_CHARS = 4000;
    // Loading skeletons appear only when storage is slow enough to notice.
    const SKELETON_DELAY_MS = 150;

    // Alert Banner Elements
    const connectionAlertBanner = document.getElementById('connectionAlertBanner');
    const connectionAlertText = document.getElementById('connectionAlertText');

    // --- Initialization ---
    // Storage loads first (async IndexedDB + migration), so the selected
    // model and sampling options are correct before the first status check.
    initApp();

    async function initApp() {
        const skeletonTimer = setTimeout(showLoadingSkeletons, SKELETON_DELAY_MS);
        await loadStoredData();
        clearTimeout(skeletonTimer);
        checkOllamaStatus();
        // Heartbeat: Check connection every 2.5 seconds in real time
        heartbeatTimer = setInterval(checkOllamaStatus, 2500);
        initFallbackTextareaAutoGrow();
        setupEventListeners();
        syncSidebarState();
    }

    // Welcome preloader: short, branded, never blocks the app.
    const welcomePreloader = document.getElementById('appPreloader');
    if (welcomePreloader) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        setTimeout(() => {
            welcomePreloader.classList.add('preloader-done');
            setTimeout(() => welcomePreloader.remove(), 600);
        }, reduceMotion ? 250 : 1800);
    }

    // Pause the heartbeat while the tab is hidden; resume immediately on return.
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            clearInterval(heartbeatTimer);
            heartbeatTimer = null;
        } else if (!heartbeatTimer) {
            checkOllamaStatus();
            heartbeatTimer = setInterval(checkOllamaStatus, 2500);
        }
    });

    // PWA: cache the app shell for offline use (never API traffic).
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('Service worker registration failed:', err));
        });
    }

    // Keep the off-canvas state in sync when the viewport crosses the breakpoint.
    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(syncSidebarState, 120);
    });

    // =========================================================================
    // Fallback for field-sizing: content (Modern Web Guidance)
    // =========================================================================
    function initFallbackTextareaAutoGrow() {
        if (!window.CSS || !CSS.supports('field-sizing', 'content')) {
            const resizeTextarea = () => {
                chatInput.style.height = 'auto';
                chatInput.style.height = Math.min(chatInput.scrollHeight, 180) + 'px';
            };
            chatInput.addEventListener('input', resizeTextarea);
        }
    }

    // =========================================================================
    // Sidebar (off-canvas on mobile, collapsible on desktop)
    // =========================================================================
    function syncSidebarState() {
        const isMobile = window.innerWidth <= 768;
        const hidden = isMobile ? !sidebar.classList.contains('open') : sidebar.classList.contains('collapsed');
        sidebar.inert = hidden;
        if (toggleSidebarBtn) toggleSidebarBtn.setAttribute('aria-expanded', String(!hidden));
    }

    function closeSidebar() {
        sidebar.classList.remove('open');
        syncSidebarState();
    }

    function startEditing(index, text) {
        editingMessageIndex = index;
        editingBanner.hidden = false;
        chatInput.value = text;
        chatInput.focus();
        if (!window.CSS || !CSS.supports('field-sizing', 'content')) {
            chatInput.style.height = 'auto';
            chatInput.style.height = Math.min(chatInput.scrollHeight, 180) + 'px';
        }
    }

    function cancelEditing(clearInput = true) {
        editingMessageIndex = null;
        if (editingBanner) editingBanner.hidden = true;
        if (clearInput) {
            chatInput.value = '';
            if (!window.CSS || !CSS.supports('field-sizing', 'content')) {
                chatInput.style.height = 'auto';
            }
        }
    }

    // =========================================================================
    // Alert Banner Helpers
    // =========================================================================
    function showAlertBanner(htmlMessage, type = 'offline') {
        if (!connectionAlertBanner || !connectionAlertText) return;
        connectionAlertBanner.className = `connection-alert-banner ${type}`;
        connectionAlertText.innerHTML = htmlMessage;
        connectionAlertBanner.style.display = 'flex';
    }

    function hideAlertBanner() {
        if (!connectionAlertBanner) return;
        if (!connectionAlertBanner.classList.contains('reconnected')) {
            connectionAlertBanner.style.display = 'none';
        }
    }

    function showReconnectedBanner() {
        if (!connectionAlertBanner || !connectionAlertText) return;
        connectionAlertBanner.className = 'connection-alert-banner reconnected';
        connectionAlertText.innerHTML = '✅ Backend Server Reconnected!';
        connectionAlertBanner.style.display = 'flex';
        setTimeout(() => {
            connectionAlertBanner.style.display = 'none';
        }, 3000);
    }

    // =========================================================================
    // Ollama Status & Real-Time Connection Monitoring
    // =========================================================================
    async function checkOllamaStatus() {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);

        try {
            const res = await fetch(`${API_BASE}/api/status`, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (!res.ok) throw new Error('Server returned ' + res.status);
            const data = await res.json();

            serverOnline = true;
            ollamaConnected = Boolean(data.ollamaConnected);
            availableModels = data.availableModels || [];

            const badgeDot = document.querySelector('.badge-dot');

            if (ollamaConnected) {
                // Online & Ollama Connected: GREEN
                ollamaStatusDot.className = 'key-dot connected';
                ollamaStatusText.textContent = 'Ollama Online';
                if (badgeDot) badgeDot.className = 'badge-dot';

                if (wasOffline) {
                    showReconnectedBanner();
                    wasOffline = false;
                } else {
                    hideAlertBanner();
                }

                populateModelDropdowns();
            } else {
                // Server running, but Ollama stopped: YELLOW
                ollamaStatusDot.className = 'key-dot warning';
                ollamaStatusText.textContent = 'Ollama Stopped';
                if (badgeDot) badgeDot.className = 'badge-dot warning';

                showAlertBanner('⚠️ Ollama is not running on your machine. Start it with <code>ollama serve</code> in your terminal.', 'warning');
            }

            ollamaStatusBtn.setAttribute('aria-label', 'Ollama connection status: ' + ollamaStatusText.textContent);

        } catch (e) {
            clearTimeout(timeoutId);
            serverOnline = false;
            wasOffline = true;

            // Server is killed or down: RED with pulse
            ollamaStatusDot.className = 'key-dot offline';
            ollamaStatusText.textContent = 'Server Offline';
            ollamaStatusBtn.setAttribute('aria-label', 'Ollama connection status: Server Offline');
            const badgeDot = document.querySelector('.badge-dot');
            if (badgeDot) badgeDot.className = 'badge-dot offline';

            showAlertBanner('🔌 Backend Server is Offline — Start it by running <code>npm start</code> in your terminal.', 'offline');
        }
    }

    // Embedding-only models can't chat; hide them when Ollama reports capabilities.
    function getChatModels() {
        return availableModels.filter(m =>
            !Array.isArray(m.capabilities) || m.capabilities.length === 0 || m.capabilities.includes('completion')
        );
    }

    function populateModelDropdowns() {
        const chatModels = getChatModels();

        // If the saved model isn't available, fall back to the first chat model.
        if (chatModels.length > 0 && !chatModels.some(m => m.name === selectedModel)) {
            selectedModel = chatModels[0].name;
            storageSet('manav_ai_selected_model', selectedModel);
        }

        // Only rebuild the DOM when the actual model list changes, never on
        // every 2.5s heartbeat (that would close an open dropdown).
        const signature = chatModels.map(m => m.name).join('|') || 'EMPTY';
        if (signature !== lastModelSignature) {
            lastModelSignature = signature;
            modelSelect.innerHTML = '';
            settingsModelSelect.innerHTML = '';

            if (chatModels.length === 0) {
                const opt = document.createElement('option');
                opt.value = '';
                opt.textContent = 'No models installed';
                modelSelect.appendChild(opt);
                settingsModelSelect.appendChild(opt.cloneNode(true));
            } else {
                chatModels.forEach(m => {
                    const opt = document.createElement('option');
                    opt.value = m.name;
                    const badges = (m.capabilities || []).filter(c => c === 'vision' || c === 'tools');
                    opt.textContent = m.name + (badges.length ? ` · ${badges.join(' + ')}` : '');
                    modelSelect.appendChild(opt);
                    settingsModelSelect.appendChild(opt.cloneNode(true));
                });
            }
        }

        if (chatModels.length > 0) {
            modelSelect.value = selectedModel;
            // Don't overwrite a choice the user is making inside the open dialog.
            if (!settingsDialog.open) settingsModelSelect.value = selectedModel;
        }

    }

    // =========================================================================
    // Conversation & History Persistence
    // =========================================================================
    // Fresh copies with unique ids, so reloading examples never duplicates them.
    function cloneDemoConversations() {
        const source = Array.isArray(window.MANAV_DEMO_CONVERSATIONS) ? window.MANAV_DEMO_CONVERSATIONS : [];
        const stamp = Date.now();
        return source.map((conv, index) => ({
            ...conv,
            id: `${DEMO_PREFIX}${stamp}_${index}`,
            createdAt: new Date().toISOString(),
            messages: conv.messages.map(m => ({ ...m, timestamp: new Date().toISOString() }))
        }));
    }

    async function loadStoredData() {
        await ensureStorage();

        // Encrypted storage must be unlocked before anything is read.
        const encryptionMeta = await readEncryptionMeta();
        if (encryptionMeta) {
            const unlocked = await promptUnlock(encryptionMeta);
            if (!unlocked) return;
        }
        await migrateLegacyLocalStorage();

        // Preferences are restored into memory; writes go back via storageSet.
        selectedModel = (await storageGet('manav_ai_selected_model')) || 'llama3.1:latest';
        samplingCache = parseSamplingOptions(await storageGet('manav_ai_sampling'));
        try {
            documents = JSON.parse(await storageGet('manav_ai_documents') || '[]');
            if (!Array.isArray(documents)) documents = [];
        } catch (e) {
            documents = [];
        }

        try {
            const savedConversations = await storageGet('manav_ai_conversations');
            conversations = savedConversations ? JSON.parse(savedConversations) : [];
            if (!Array.isArray(conversations)) conversations = [];
        } catch (e) {
            console.error('Error parsing stored conversations:', e);
            conversations = [];
        }

        // Seed the examples on first run, or when the only saved chat is an
        // empty shell. "Clear all" sets a flag so they do not come back until
        // the user asks for them again.
        const demosDismissed = (await storageGet('manav_ai_demos_dismissed')) === '1';
        const onlyEmptyShell = conversations.length === 1 &&
            Array.isArray(conversations[0].messages) && conversations[0].messages.length === 0;
        if (!demosDismissed && (conversations.length === 0 || onlyEmptyShell)) {
            const demos = cloneDemoConversations();
            if (demos.length) {
                conversations = demos;
                saveConversations();
            }
        }

        const lastActiveId = await storageGet('manav_ai_active_conversation_id');
        if (lastActiveId && conversations.some(c => c.id === lastActiveId)) {
            setActiveConversation(lastActiveId);
        } else if (conversations.length > 0) {
            setActiveConversation(conversations[0].id);
        } else {
            createNewConversation(false);
        }

        renderHistorySidebar();
    }

    function saveConversations() {
        // Snapshot now, write in order: callers stay synchronous while the
        // async writes queue behind each other, so the last call wins.
        const snapshot = JSON.stringify(conversations);
        const activeSnapshot = activeConversationId;
        storageQueue = storageQueue.then(async () => {
            const conversationsSaved = await storageSet('manav_ai_conversations', snapshot);
            const activeSaved = activeSnapshot
                ? await storageSet('manav_ai_active_conversation_id', activeSnapshot)
                : true;
            if (!conversationsSaved || !activeSaved) {
                showAlertBanner('💾 Storage is full or unavailable. Delete old conversations from Settings to keep saving.', 'warning');
                return false;
            }
            return true;
        });
        return storageQueue;
    }

    function createNewConversation(focusInput = true) {
        const newId = 'conv_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
        const newConv = {
            id: newId,
            title: 'New Conversation',
            createdAt: new Date().toISOString(),
            messages: []
        };

        conversations.unshift(newConv);
        saveConversations();
        setActiveConversation(newId);
        renderHistorySidebar();

        if (focusInput) chatInput.focus();
    }

    function setActiveConversation(id) {
        cancelEditing(false);
        activeConversationId = id;
        saveConversations();
        renderHistorySidebar();
        renderActiveChat();

        // Restore the per-conversation draft.
        if (chatInput) {
            storageGet('manav_ai_draft_' + id).then((draft) => {
                if (activeConversationId !== id) return;
                chatInput.value = draft || '';
                if (!window.CSS || !CSS.supports('field-sizing', 'content')) {
                    chatInput.style.height = 'auto';
                    chatInput.style.height = Math.min(chatInput.scrollHeight, 180) + 'px';
                }
            });
        }
    }

    function deleteConversation(id, event) {
        if (event) event.stopPropagation();
        conversations = conversations.filter(c => c.id !== id);
        saveConversations();

        if (activeConversationId === id) {
            if (conversations.length > 0) {
                setActiveConversation(conversations[0].id);
            } else {
                createNewConversation(false);
            }
        } else {
            renderHistorySidebar();
        }
    }

    // Loading skeletons: only shown when storage is slow enough to notice,
    // so a fast load never flashes placeholder rows.
    function showLoadingSkeletons() {
        if (historyList) {
            historyList.setAttribute('aria-busy', 'true');
            historyList.innerHTML = '';
            for (let i = 0; i < 6; i++) {
                const li = document.createElement('li');
                li.className = 'history-skeleton';
                li.setAttribute('aria-hidden', 'true');
                li.innerHTML = '<span class="skeleton-icon"></span><span class="skeleton-line"></span>';
                historyList.appendChild(li);
            }
        }
        if (welcomeContainer) welcomeContainer.style.display = 'none';
        if (welcomePrism) welcomePrism.classList.add('prism-hidden');
        if (chatThread && !chatThread.children.length) {
            chatThread.innerHTML = `
                <div class="message-row bot-row skeleton-row" aria-hidden="true">
                    <div class="message-avatar bot-avatar skeleton-avatar"></div>
                    <div class="bubble-container">
                        <div class="message-bubble bot-bubble skeleton-bubble">
                            <span class="skeleton-line w-80"></span>
                            <span class="skeleton-line w-60"></span>
                            <span class="skeleton-line w-40"></span>
                        </div>
                    </div>
                </div>
                <div class="message-row user-row skeleton-row" aria-hidden="true">
                    <div class="bubble-container">
                        <div class="message-bubble user-bubble skeleton-bubble">
                            <span class="skeleton-line w-60"></span>
                            <span class="skeleton-line w-30"></span>
                        </div>
                    </div>
                </div>`;
        }
    }

    function renderHistorySidebar() {
        if (historyList) historyList.setAttribute('aria-busy', 'false');
        const query = historyQuery.trim().toLowerCase();
        const inView = conversations.filter(c => (showArchived ? c.archived : !c.archived));
        const visible = query
            ? inView.filter(c =>
                (c.title || '').toLowerCase().includes(query) ||
                (c.messages || []).some(m => (m.text || '').toLowerCase().includes(query)))
            : inView;
        if (historySectionTitle) historySectionTitle.textContent = showArchived ? 'Archived' : 'Recent Conversations';
        if (archiveToggleBtn) archiveToggleBtn.setAttribute('aria-pressed', String(showArchived));

        const sorted = [...visible].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));

        historyList.innerHTML = '';
        if (historyCount) historyCount.textContent = String(visible.length);

        if (visible.length === 0) {
            emptyHistoryNotice.style.display = 'block';
            const label = emptyHistoryNotice.querySelector('span');
            if (label) label.textContent = query ? 'No matching conversations' : (showArchived ? 'Nothing archived' : 'No saved chats yet');
            return;
        }

        emptyHistoryNotice.style.display = 'none';

        sorted.forEach(conv => {
            const li = document.createElement('li');
            li.className = `history-item ${conv.id === activeConversationId ? 'active' : ''}`;

            const openBtn = document.createElement('button');
            openBtn.type = 'button';
            openBtn.className = 'history-open-btn';
            openBtn.title = conv.title || 'Untitled Chat';

            const iconSpan = document.createElement('span');
            iconSpan.className = 'history-item-icon';
            iconSpan.setAttribute('aria-hidden', 'true');
            iconSpan.title = conv.pinned ? 'Pinned' : '';
            iconSpan.innerHTML = conv.pinned
                ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 17v5"/><path d="M9 10.8V4h6v6.8l3 3.2H6l3-3.2Z"/></svg>`
                : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;

            const titleSpan = document.createElement('span');
            titleSpan.className = 'history-title-wrap';
            titleSpan.textContent = conv.title || 'Untitled Chat';

            openBtn.appendChild(iconSpan);
            openBtn.appendChild(titleSpan);

            openBtn.addEventListener('click', () => {
                setActiveConversation(conv.id);
                if (window.innerWidth <= 768) closeSidebar();
            });

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'history-delete-btn';
            delBtn.setAttribute('aria-label', `Delete ${conv.title || 'conversation'}`);
            delBtn.title = 'Delete chat';
            delBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;
            delBtn.addEventListener('click', (e) => deleteConversation(conv.id, e));

            const renameBtn = document.createElement('button');
            renameBtn.type = 'button';
            renameBtn.className = 'history-delete-btn history-rename-btn';
            renameBtn.setAttribute('aria-label', `Rename ${conv.title || 'conversation'}`);
            renameBtn.title = 'Rename chat';
            renameBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
            renameBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const newTitle = window.prompt('Rename conversation', conv.title || '');
                if (newTitle === null) return;
                const trimmed = newTitle.trim();
                if (!trimmed) return;
                conv.title = trimmed.slice(0, 80);
                saveConversations();
                renderHistorySidebar();
                if (conv.id === activeConversationId) chatTitle.textContent = conv.title;
            });

            li.appendChild(openBtn);
            li.appendChild(renameBtn);
            li.appendChild(delBtn);
            historyList.appendChild(li);
        });
    }

    function getActiveConversation() {
        return conversations.find(c => c.id === activeConversationId);
    }

    // =========================================================================
    // Chat Rendering
    // =========================================================================
    // Welcome and conversation share one viewport: Prism backs the welcome,
    // LightTunnel backs an open conversation. Both pause when hidden.
    function ensureChatTunnel() {
        if (!chatTunnelHost) return;

        // Load the renderer only when a conversation first needs it.
        if (!window.LightTunnel) {
            if (chatTunnelLoading) return;
            chatTunnelLoading = true;
            const script = document.createElement('script');
            script.src = './vendor/light-tunnel.js';
            script.onload = () => {
                chatTunnelLoading = false;
                ensureChatTunnel();
            };
            script.onerror = () => { chatTunnelLoading = false; };
            document.body.appendChild(script);
            return;
        }

        if (chatTunnelConfigured || !chatTunnelHost.__lightTunnel) return;
        chatTunnelHost.__lightTunnel.setOptions({
            cableColor: '#ff5757',
            pulseColor: '#ffb3b3',
            tunnelColor: '#2a0507',
            tunnelOpacity: 0.32,
            speed: 0.04,
            pulseSpeed: 1.2,
            pulseDensity: 0.3,
            cableCount: 48,
            thickness: 0.28,
            glow: 1.0,
            brightness: 1.0,
            opacity: 0.8,
            mouseInteraction: false,
            clickSurge: false,
            intro: false,
            dpr: Math.min(window.devicePixelRatio || 1, 1.25)
        });
        chatTunnelConfigured = true;
    }

    function setWelcomeVisible(visible) {
        welcomeContainer.style.display = visible ? 'flex' : 'none';
        if (welcomePrism) welcomePrism.classList.toggle('prism-hidden', !visible);
        if (chatTunnelHost) {
            chatTunnelHost.classList.toggle('tunnel-hidden', visible);
            if (!visible) ensureChatTunnel();
        }
    }

    function renderActiveChat() {
        const conv = getActiveConversation();
        chatThread.innerHTML = '';

        if (!conv || conv.messages.length === 0) {
            setWelcomeVisible(true);
            chatTitle.textContent = 'New Conversation';
            return;
        }

        setWelcomeVisible(false);
        chatTitle.textContent = conv.title || 'Conversation';

        conv.messages.forEach(msg => {
            appendMessageToDOM(msg.text, msg.role, false, msg.images || []);
        });

        // Edit action on the most recent user message.
        let lastUserIndex = -1;
        for (let i = conv.messages.length - 1; i >= 0; i--) {
            if (conv.messages[i].role === 'user') {
                lastUserIndex = i;
                break;
            }
        }
        if (lastUserIndex !== -1) {
            const userRows = chatThread.querySelectorAll('.user-row');
            const lastUserRow = userRows[userRows.length - 1];
            const container = lastUserRow && lastUserRow.querySelector('.bubble-container');
            if (container) {
                const actions = document.createElement('div');
                actions.className = 'message-actions user-actions';
                const editBtn = document.createElement('button');
                editBtn.type = 'button';
                editBtn.className = 'btn-msg-action';
                editBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg><span>Edit</span>`;
                editBtn.addEventListener('click', () => startEditing(lastUserIndex, conv.messages[lastUserIndex].text));
                actions.appendChild(editBtn);
                container.appendChild(actions);
            }
        }

        const lastMsg = conv.messages[conv.messages.length - 1];
        if (lastMsg && lastMsg.role === 'model') {
            const botRows = chatThread.querySelectorAll('.bot-row');
            const lastRow = botRows[botRows.length - 1];
            const actions = lastRow && lastRow.querySelector('.message-actions');
            if (actions) addRegenerateButton(actions);
        }

        scrollToBottom();
    }

    function appendMessageToDOM(text, role, animate = true, images = []) {
        const isUser = role === 'user';
        const row = document.createElement('div');
        row.className = `message-row ${isUser ? 'user-row' : 'bot-row'}`;
        if (!animate) row.style.animation = 'none';

        if (!isUser) {
            const avatar = document.createElement('div');
            avatar.className = 'message-avatar bot-avatar';
            avatar.innerHTML = `<img src="./assets/bot-icon-256.png" alt="Manav A.I.">`;
            row.appendChild(avatar);
        }

        const bubbleContainer = document.createElement('div');
        bubbleContainer.className = 'bubble-container';

        const bubble = document.createElement('div');
        bubble.className = `message-bubble ${isUser ? 'user-bubble' : 'bot-bubble'}`;

        if (isUser) {
            if (images.length) {
                const gallery = document.createElement('div');
                gallery.className = 'message-image-gallery';
                images.forEach((src, index) => {
                    const img = document.createElement('img');
                    img.src = src;
                    img.alt = `Attached image ${index + 1}`;
                    gallery.appendChild(img);
                });
                bubble.appendChild(gallery);
            }
            if (text) bubble.appendChild(document.createTextNode(text));
        } else {
            bubble.innerHTML = renderMarkdown(text);
            attachCodeBlockCopyEvents(bubble);
        }
        bubbleContainer.appendChild(bubble);

        if (!isUser) {
            const actions = document.createElement('div');
            actions.className = 'message-actions';

            const copyBtn = document.createElement('button');
            copyBtn.type = 'button';
            copyBtn.className = 'btn-msg-action';
            copyBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>Copy</span>`;
            copyBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(text).then(() => {
                    copyBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg><span style="color:#10b981">Copied!</span>`;
                    setTimeout(() => {
                        copyBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>Copy</span>`;
                    }, 2000);
                }).catch(() => {
                    copyBtn.querySelector('span').textContent = 'Copy failed';
                });
            });

            actions.appendChild(copyBtn);
            bubbleContainer.appendChild(actions);
        }

        row.appendChild(bubbleContainer);
        chatThread.appendChild(row);
        scrollToBottom();
        return row;
    }

    function showTypingIndicator() {
        const row = document.createElement('div');
        row.className = 'message-row bot-row typing-row';
        row.id = 'typingIndicatorRow';

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar bot-avatar';
        avatar.innerHTML = `<img src="./assets/bot-icon-256.png" alt="Manav A.I.">`;

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble bot-bubble typing-bubble';
        bubble.innerHTML = `
            <span class="visually-hidden">Manav A.I. is typing</span>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        `;

        const stopBtn = document.createElement('button');
        stopBtn.type = 'button';
        stopBtn.className = 'stop-gen-btn';
        stopBtn.textContent = 'Stop';
        stopBtn.addEventListener('click', () => {
            if (chatAbortController) chatAbortController.abort();
        });
        bubble.appendChild(stopBtn);

        row.appendChild(avatar);
        row.appendChild(bubble);
        chatThread.appendChild(row);
        scrollToBottom();
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById('typingIndicatorRow');
        if (indicator) indicator.remove();
    }

    function scrollToBottom() {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        messagesViewport.scrollTo({
            top: messagesViewport.scrollHeight,
            behavior: reduceMotion ? 'auto' : 'smooth'
        });
    }

    // =========================================================================
    // Markdown & Code Highlighting Parser
    // =========================================================================
    function escapeHtml(string) {
        const div = document.createElement('div');
        div.textContent = string;
        return div.innerHTML;
    }

    // Fenced code is tokenized by the self-hosted Prism.js when a grammar is
    // available; otherwise it falls back to fully escaped plain text.
    const PRISM_LANGUAGE_ALIASES = {
        js: 'javascript', mjs: 'javascript', jsx: 'jsx', ts: 'typescript', tsx: 'typescript',
        html: 'markup', xml: 'markup', svg: 'markup', htm: 'markup',
        sh: 'bash', shell: 'bash', zsh: 'bash', py: 'python', md: 'markdown'
    };

    function highlightCode(code, lang) {
        const language = PRISM_LANGUAGE_ALIASES[String(lang || '').toLowerCase()] || String(lang || '').toLowerCase();
        const grammar = window.Prism && Prism.languages && Prism.languages[language];
        if (!grammar) return escapeHtml(code);
        try {
            return Prism.highlight(code, grammar, language);
        } catch (e) {
            return escapeHtml(code);
        }
    }

    function renderMarkdown(rawText) {
        if (!rawText) return '';
        const source = String(rawText);

        const codeBlocks = [];
        const inlineCodes = [];
        const orderedLists = [];

        // 1. Extract fenced code blocks before anything else.
        let parsed = source.replace(/```([a-zA-Z0-9_\-#+]*)\n([\s\S]*?)```/g, (match, lang, code) => {
            const index = codeBlocks.length;
            codeBlocks.push({ lang: (lang || 'code').toLowerCase(), code: code.replace(/\n$/, '') });
            return `\n\n\u0000CODE${index}\u0000\n\n`;
        });

        // 2. Extract inline code so bold/italic cannot corrupt it.
        parsed = parsed.replace(/`([^`\n]+)`/g, (match, code) => {
            const index = inlineCodes.length;
            inlineCodes.push(code);
            return `\u0000IC${index}\u0000`;
        });

        // 3. Escape ALL remaining HTML before adding any markup of our own.
        //    This is the security boundary: model output is text, never HTML.
        parsed = escapeHtml(parsed);

        // 4. Apply the small, trusted markdown subset.
        parsed = parsed.replace(/^### (.*$)/gim, '<h3>$1</h3>');
        parsed = parsed.replace(/^## (.*$)/gim, '<h2>$1</h2>');
        parsed = parsed.replace(/^# (.*$)/gim, '<h1>$1</h1>');
        parsed = parsed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        parsed = parsed.replace(/\*(.*?)\*/g, '<em>$1</em>');
        parsed = parsed.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)"'<>]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
        parsed = parsed.replace(/(?:^\s*\d+\.\s+.*(?:\n|$))+/gim, (block) => {
            const index = orderedLists.length;
            const items = block.trim().split('\n')
                .map(line => `<li>${line.replace(/^\s*\d+\.\s+/, '')}</li>`)
                .join('');
            orderedLists.push(`<ol>${items}</ol>`);
            return `\n\n\u0000OL${index}\u0000\n\n`;
        });
        parsed = parsed.replace(/^\s*[-*]\s+(.*)$/gim, '<li>$1</li>');
        parsed = parsed.replace(/(<li>.*<\/li>)/gms, '<ul>$1</ul>');
        parsed = parsed.replace(/<\/ul>\s*<ul>/g, '');

        const paragraphs = parsed.split(/\n{2,}/);
        parsed = paragraphs
            .map(p => {
                p = p.trim();
                if (!p) return '';
                if (p.startsWith('<h') || p.startsWith('<ul>') || p.startsWith('\u0000CODE') || p.startsWith('\u0000OL')) return p;
                return `<p>${p.replace(/\n/g, '<br>')}</p>`;
            })
            .join('');

        // 5. Restore lists first (their HTML may contain inline-code
        //    placeholders), then inline code, then fenced code blocks.
        orderedLists.forEach((html, index) => {
            parsed = parsed.replace(`\u0000OL${index}\u0000`, html);
        });

        inlineCodes.forEach((code, index) => {
            parsed = parsed.replace(`\u0000IC${index}\u0000`, `<code class="inline-code">${escapeHtml(code)}</code>`);
        });

        codeBlocks.forEach((item, index) => {
            const highlightedCode = highlightCode(item.code, item.lang);
            const blockHtml = `
                <div class="code-block-container">
                    <div class="code-block-header">
                        <span>${escapeHtml(item.lang)}</span>
                        <button type="button" class="copy-code-btn" data-code="${encodeURIComponent(item.code)}">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                            <span>Copy code</span>
                        </button>
                    </div>
                    <pre><code class="language-${escapeHtml(item.lang)}">${highlightedCode}</code></pre>
                </div>
            `;
            parsed = parsed.replace(`\u0000CODE${index}\u0000`, blockHtml);
        });

        return parsed;
    }

    function attachCodeBlockCopyEvents(container) {
        const copyBtns = container.querySelectorAll('.copy-code-btn');
        copyBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const rawCode = decodeURIComponent(btn.getAttribute('data-code'));
                navigator.clipboard.writeText(rawCode).then(() => {
                    const originalHtml = btn.innerHTML;
                    btn.innerHTML = `<span style="color:#10b981">✓ Copied</span>`;
                    setTimeout(() => { btn.innerHTML = originalHtml; }, 2000);
                }).catch(() => {
                    btn.innerHTML = `<span style="color: var(--accent)">Copy failed</span>`;
                });
            });
        });
    }

    // =========================================================================
    // Command palette
    // =========================================================================
    function showToast(message) {
        const host = document.getElementById('toastHost');
        if (!host) return;
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        host.appendChild(toast);
        setTimeout(() => {
            toast.style.transition = 'opacity 0.25s';
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 260);
        }, 2200);
    }

    function getCommands() {
        const active = getActiveConversation();
        return [
            { id: 'new', label: 'New chat', hint: '⌘K', keywords: 'create conversation', run: () => createNewConversation(true) },
            { id: 'search', label: 'Search conversations', hint: '/', keywords: 'find filter history', run: () => { if (window.innerWidth <= 768 && !sidebar.classList.contains('open')) toggleSidebarBtn.click(); historySearch.focus(); } },
            { id: 'prompts', label: 'Open prompt library', keywords: 'template insert', run: () => openPromptLibrary() },
            { id: 'pin', label: active && active.pinned ? 'Unpin current conversation' : 'Pin current conversation', hint: 'P', keywords: 'pin unpin favourite', run: () => { if (!active) return; active.pinned = !active.pinned; saveConversations(); renderHistorySidebar(); showToast(active.pinned ? 'Pinned conversation' : 'Unpinned conversation'); } },
            { id: 'archive', label: active && active.archived ? 'Unarchive current conversation' : 'Archive current conversation', keywords: 'archive hide restore', run: () => { if (!active) return; active.archived = !active.archived; saveConversations(); renderHistorySidebar(); showToast(active.archived ? 'Archived conversation' : 'Unarchived conversation'); } },
            { id: 'compare', label: 'Compare two models', keywords: 'side by side versus', run: () => openCompareDialog() },
            { id: 'regen', label: 'Regenerate last reply', hint: 'R', keywords: 'retry answer', run: () => regenerateLastReply() },
            { id: 'export-current', label: 'Export current conversation', keywords: 'download json backup', run: () => exportCurrentBtn.click() },
            { id: 'export-all', label: 'Export all conversations', keywords: 'download json backup', run: () => exportConversationsBtn.click() },
            { id: 'examples', label: 'Reload example conversations', keywords: 'demo sample', run: () => reloadDemosBtn.click() },
            { id: 'settings', label: 'Open settings', hint: ',', keywords: 'models parameters', run: () => openSettingsBtn.click() },
            { id: 'sidebar', label: 'Toggle sidebar', hint: '⌘⇧O', keywords: 'history navigation', run: () => toggleSidebarBtn.click() }
        ];
    }

    function renderCommands() {
        const query = commandInput.value.trim().toLowerCase();
        commandItems = getCommands().filter(c => !query || (c.label + ' ' + (c.keywords || '')).toLowerCase().includes(query));
        commandIndex = Math.min(commandIndex, Math.max(0, commandItems.length - 1));
        commandList.innerHTML = '';

        if (!commandItems.length) {
            const empty = document.createElement('li');
            empty.className = 'command-empty';
            empty.textContent = 'No matching commands';
            commandList.appendChild(empty);
            return;
        }

        commandItems.forEach((cmd, index) => {
            const li = document.createElement('li');
            li.className = 'command-item';
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', String(index === commandIndex));
            li.innerHTML = `<span>${cmd.label}</span>${cmd.hint ? `<span class="command-hint">${cmd.hint}</span>` : ''}`;
            li.addEventListener('mouseenter', () => { commandIndex = index; updateCommandSelection(); });
            li.addEventListener('click', () => runCommand(index));
            commandList.appendChild(li);
        });
    }

    function updateCommandSelection() {
        [...commandList.querySelectorAll('.command-item')].forEach((el, i) => {
            el.setAttribute('aria-selected', String(i === commandIndex));
        });
    }

    function runCommand(index) {
        const cmd = commandItems[index];
        if (!cmd) return;
        closeCommandPalette();
        cmd.run();
    }

    function openCommandPalette() {
        commandInput.value = '';
        commandIndex = 0;
        renderCommands();
        commandPalette.showModal();
        commandInput.focus();
    }

    function closeCommandPalette() {
        if (commandPalette.open) commandPalette.close();
    }

    // =========================================================================
    // Prompt library
    // =========================================================================
    const PROMPT_LIBRARY = [
        { title: 'Critique this UI', text: 'Critique this UI. Focus on hierarchy, spacing, color, typography and accessibility. Give concrete fixes with values:\n\n' },
        { title: 'Write a component', text: 'Write a clean, accessible component for this. Include HTML, CSS and JavaScript, and explain the key decisions:\n\n' },
        { title: 'Debug this error', text: 'Help me debug this error. Explain the likely cause, how to confirm it, and the smallest safe fix:\n\n' },
        { title: 'Explain this code', text: 'Explain this code step by step, then suggest simplifications:\n\n' },
        { title: 'Write tests', text: 'Write focused unit tests for this code, covering edge cases and failure paths:\n\n' },
        { title: 'Improve accessibility', text: 'Review this for accessibility: contrast, keyboard navigation, focus order, labels and reduced motion. List issues and fixes:\n\n' },
        { title: 'Design tokens', text: 'Propose a small design-token set for this interface (surfaces, text roles, accent, radius, spacing). Name tokens by role:\n\n' },
        { title: 'Summarize', text: 'Summarize this into the key points, decisions and open questions:\n\n' }
    ];

    function renderPrompts() {
        const query = promptSearch.value.trim().toLowerCase();
        const items = PROMPT_LIBRARY.filter(item => !query || (item.title + ' ' + item.text).toLowerCase().includes(query));
        promptList.innerHTML = '';
        if (!items.length) {
            const empty = document.createElement('li');
            empty.className = 'command-empty';
            empty.textContent = 'No matching prompts';
            promptList.appendChild(empty);
            return;
        }
        items.forEach(item => {
            const li = document.createElement('li');
            li.className = 'command-item';
            li.setAttribute('role', 'option');
            li.textContent = item.title;
            li.addEventListener('click', () => insertPrompt(item.text));
            promptList.appendChild(li);
        });
    }

    function openPromptLibrary() {
        promptSearch.value = '';
        renderPrompts();
        promptDialog.showModal();
        promptSearch.focus();
    }

    function insertPrompt(text) {
        chatInput.value = chatInput.value ? chatInput.value + '\n\n' + text : text;
        chatInput.focus();
        chatInput.dispatchEvent(new Event('input'));
        if (!window.CSS || !CSS.supports('field-sizing', 'content')) {
            chatInput.style.height = 'auto';
            chatInput.style.height = Math.min(chatInput.scrollHeight, 180) + 'px';
        }
        promptDialog.close();
    }

    // =========================================================================
    // Message Dispatching & Ollama Integration
    // =========================================================================
    // Keep requests inside a practical context budget: most recent turns
    // first, ~16k characters of history (roughly 4k tokens).
    const MAX_HISTORY_CHARS = 16000;

    function buildHistoryPayload(messages) {
        const payload = [];
        let chars = 0;
        for (let i = messages.length - 1; i >= 0; i--) {
            const m = messages[i];
            if (!m || !m.text) continue;
            const text = String(m.text).slice(0, MAX_HISTORY_CHARS);
            if (payload.length > 0 && chars + text.length > MAX_HISTORY_CHARS) break;
            payload.unshift({ role: m.role, text });
            chars += text.length;
        }
        return payload;
    }

    async function readSse(response, onEvent) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const parts = buffer.split('\n\n');
            buffer = parts.pop() || '';

            for (const part of parts) {
                const payload = part
                    .split('\n')
                    .filter(line => line.startsWith('data:'))
                    .map(line => line.slice(5).trimStart())
                    .join('\n');
                if (!payload || payload === '[DONE]') continue;
                let evt;
                try { evt = JSON.parse(payload); } catch (e) { continue; }
                await onEvent(evt);
            }
        }
    }

    // =========================================================================
    // Side-by-side model comparison
    // =========================================================================
    function openCompareDialog() {
        const chatModels = getChatModels().map(m => m.name);
        const choices = chatModels.length ? chatModels : [selectedModel];
        [compareModelA, compareModelB].forEach((select) => {
            select.innerHTML = '';
            choices.forEach((name) => {
                const opt = document.createElement('option');
                opt.value = name;
                opt.textContent = name;
                select.appendChild(opt);
            });
        });
        compareModelA.value = choices.includes(selectedModel) ? selectedModel : choices[0];
        compareModelB.value = choices.find(name => name !== compareModelA.value) || choices[0];
        compareStatus.textContent = '';
        compareDialog.showModal();
    }

    async function streamCompare(model, prompt, paneBody) {
        const controller = new AbortController();
        compareControllers.push(controller);
        paneBody.innerHTML = '<p class="compare-waiting">Waiting for the model...</p>';
        let text = '';
        let queued = false;

        const renderPane = () => {
            paneBody.innerHTML = renderMarkdown(text || '_(empty response)_') + '<span class="stream-cursor" aria-hidden="true"></span>';
            attachCodeBlockCopyEvents(paneBody);
            paneBody.scrollTop = paneBody.scrollHeight;
        };

        try {
            const response = await fetch(`${API_BASE}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: prompt,
                    history: [],
                    model,
                    stream: true,
                    options: loadSamplingOptions()
                }),
                signal: controller.signal
            });

            const contentType = response.headers.get('content-type') || '';
            if (!response.ok || !contentType.includes('text/event-stream')) {
                const rawBody = await response.text();
                let data = {};
                try {
                    data = rawBody ? JSON.parse(rawBody) : {};
                } catch (e) {
                    data = { error: rawBody ? rawBody.slice(0, 200) : 'Server returned an invalid response.' };
                }
                text = response.ok
                    ? (data.response || '_(The model returned an empty response.)_')
                    : `⚠️ **Error:** ${data.error || 'Server returned an error.'}`;
                paneBody.innerHTML = renderMarkdown(text);
                attachCodeBlockCopyEvents(paneBody);
                return;
            }

            await readSse(response, (evt) => {
                if (evt.error) {
                    text += `\n\n⚠️ **Error:** ${evt.error}`;
                    return;
                }
                if (evt.token) {
                    text += evt.token;
                    if (!queued) {
                        queued = true;
                        requestAnimationFrame(() => {
                            queued = false;
                            renderPane();
                        });
                    }
                }
            });
            renderPane();
        } catch (err) {
            if (err.name === 'AbortError') {
                text += '\n\n_(stopped)_';
                renderPane();
            } else {
                paneBody.innerHTML = renderMarkdown(`⚠️ **Error:** ${err.message}`);
            }
        }
    }

    async function runComparison() {
        if (compareRunning) return;
        const prompt = comparePrompt.value.trim();
        if (!prompt) {
            compareStatus.textContent = 'Write a prompt first.';
            comparePrompt.focus();
            return;
        }
        const models = [compareModelA.value, compareModelB.value];
        if (!models[0] || !models[1]) {
            compareStatus.textContent = 'Pick a model for each side.';
            return;
        }

        compareRunning = true;
        compareRunBtn.disabled = true;
        compareStopBtn.disabled = false;
        compareControllers = [];
        comparePaneHeaderA.textContent = models[0];
        comparePaneHeaderB.textContent = models[1];
        compareStatus.textContent = `Comparing ${models[0]} and ${models[1]}...`;

        await Promise.allSettled([
            streamCompare(models[0], prompt, compareResultA),
            streamCompare(models[1], prompt, compareResultB)
        ]);

        compareRunning = false;
        compareRunBtn.disabled = false;
        compareStopBtn.disabled = true;
        compareStatus.textContent = 'Comparison finished.';
    }

    function stopComparison() {
        compareControllers.forEach(controller => controller.abort());
        compareControllers = [];
    }

    // =========================================================================
    // Local tools (function calling)
    // =========================================================================
    // A tiny recursive-descent evaluator: no eval / new Function, so it works
    // under the app's Content-Security-Policy.
    function evaluateArithmetic(input) {
        const source = String(input || '');
        if (source.length > 200) throw new Error('Expression is too long.');
        const tokens = source.match(/\d+(?:\.\d+)?|[()+\-*/%]/g) || [];
        if (!tokens.length) throw new Error('Empty expression.');
        let pos = 0;
        const peek = () => tokens[pos];
        const parseExpression = () => {
            let value = parseTerm();
            while (peek() === '+' || peek() === '-') {
                const op = tokens[pos++];
                const right = parseTerm();
                value = op === '+' ? value + right : value - right;
            }
            return value;
        };
        const parseTerm = () => {
            let value = parseFactor();
            while (peek() === '*' || peek() === '/' || peek() === '%') {
                const op = tokens[pos++];
                const right = parseFactor();
                value = op === '*' ? value * right : op === '/' ? value / right : value % right;
            }
            return value;
        };
        const parseFactor = () => {
            if (peek() === '-') { pos++; return -parseFactor(); }
            if (peek() === '(') {
                pos++;
                const value = parseExpression();
                if (peek() === ')') pos++;
                return value;
            }
            const number = Number(tokens[pos++]);
            if (!Number.isFinite(number)) throw new Error('Invalid expression.');
            return number;
        };
        const result = parseExpression();
        if (pos !== tokens.length) throw new Error('Invalid expression.');
        if (!Number.isFinite(result)) throw new Error('Result is not a finite number.');
        return result;
    }

    const LOCAL_TOOLS = {
        get_time: {
            definition: {
                type: 'function',
                function: {
                    name: 'get_time',
                    description: 'Get the current local date and time.',
                    parameters: { type: 'object', properties: {}, required: [] }
                }
            },
            run: () => new Date().toString()
        },
        calculate: {
            definition: {
                type: 'function',
                function: {
                    name: 'calculate',
                    description: 'Evaluate a basic arithmetic expression (+ - * / % and parentheses).',
                    parameters: {
                        type: 'object',
                        properties: {
                            expression: { type: 'string', description: 'The expression, e.g. (12 + 5) * 3' }
                        },
                        required: ['expression']
                    }
                }
            },
            run: ({ expression }) => String(evaluateArithmetic(expression))
        },
        search_conversations: {
            definition: {
                type: 'function',
                function: {
                    name: 'search_conversations',
                    description: 'Search the saved conversations on this device for a word or phrase.',
                    parameters: {
                        type: 'object',
                        properties: {
                            query: { type: 'string', description: 'Text to search for' }
                        },
                        required: ['query']
                    }
                }
            },
            run: ({ query }) => {
                const needle = String(query || '').toLowerCase();
                if (!needle) return 'No search query given.';
                const matches = conversations
                    .filter(c => (c.title || '').toLowerCase().includes(needle) ||
                        (c.messages || []).some(m => (m.text || '').toLowerCase().includes(needle)))
                    .slice(0, 5);
                if (!matches.length) return 'No matching conversations.';
                return matches.map(c => {
                    const hit = (c.messages || []).find(m => (m.text || '').toLowerCase().includes(needle));
                    return `${c.title}${hit ? ': ' + String(hit.text).slice(0, 120) : ''}`;
                }).join('\n');
            }
        }
    };

    function getToolDefinitions() {
        return Object.values(LOCAL_TOOLS).map(tool => tool.definition);
    }

    async function executeToolCall(call) {
        const fn = (call && call.function) || call || {};
        const name = String(fn.name || '');
        let args = fn.arguments;
        if (typeof args === 'string') {
            try {
                args = JSON.parse(args);
            } catch (e) {
                args = {};
            }
        }
        const tool = LOCAL_TOOLS[name];
        if (!tool) return { name: name || 'unknown', result: 'Unknown tool.' };
        try {
            return { name, result: String(await tool.run(args || {})) };
        } catch (e) {
            return { name, result: 'Error: ' + e.message };
        }
    }

    function renderToolChips(results) {
        return results.map(r =>
            `<div class="tool-chip"><span class="tool-chip-name">${escapeHtml(r.name)}</span><span class="tool-chip-result">${escapeHtml(r.result.slice(0, 160))}</span></div>`
        ).join('');
    }

    // =========================================================================
    // Documents (RAG): chunk, store, retrieve
    // =========================================================================
    const SEARCH_STOPWORDS = new Set(['the', 'and', 'for', 'are', 'was', 'were', 'with', 'that', 'this', 'from', 'what', 'how', 'why', 'when', 'where', 'which', 'who', 'does', 'did', 'can', 'could', 'should', 'would', 'you', 'your', 'about', 'into', 'than', 'then', 'them', 'they', 'there', 'their', 'have', 'has', 'had', 'not', 'but', 'all', 'any', 'our', 'out', 'use', 'using', 'get', 'got', 'its', 'it\'s', 'is', 'of', 'to', 'in', 'on', 'at', 'by', 'as', 'an', 'or', 'if', 'be', 'do', 'so', 'we', 'me', 'my']);

    function chunkText(text, size = 800, overlap = 100) {
        const clean = String(text || '').replace(/\r\n/g, '\n').trim();
        const chunks = [];
        let start = 0;
        while (start < clean.length) {
            let end = Math.min(clean.length, start + size);
            if (end < clean.length) {
                const breakAt = Math.max(
                    clean.lastIndexOf('\n\n', end),
                    clean.lastIndexOf('. ', end),
                    clean.lastIndexOf('\n', end)
                );
                if (breakAt > start + size / 2) end = breakAt + 1;
            }
            const piece = clean.slice(start, end).trim();
            if (piece) chunks.push(piece);
            if (end >= clean.length) break;
            start = Math.max(end - overlap, start + 1);
        }
        return chunks;
    }

    function tokenizeForSearch(text) {
        return (String(text || '').toLowerCase().match(/[a-z0-9_]+/g) || [])
            .filter(term => term.length > 2 && !SEARCH_STOPWORDS.has(term));
    }

    function cosineSimilarity(a, b) {
        let dot = 0;
        let normA = 0;
        let normB = 0;
        for (let i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }
        if (!normA || !normB) return 0;
        return dot / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    function getEmbeddingModel() {
        const model = availableModels.find(m => Array.isArray(m.capabilities) && m.capabilities.includes('embedding'));
        return model ? model.name : null;
    }

    async function embedTexts(texts, embeddingModel) {
        try {
            const res = await fetch(`${API_BASE}/api/embed`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: texts, model: embeddingModel })
            });
            if (!res.ok) return null;
            const data = await res.json();
            return Array.isArray(data.embeddings) && data.embeddings.length === texts.length ? data.embeddings : null;
        } catch (e) {
            return null;
        }
    }

    async function saveDocuments() {
        return storageSet('manav_ai_documents', JSON.stringify(documents));
    }

    function renderDocumentList() {
        if (!documentList) return;
        documentList.innerHTML = '';
        documents.forEach(doc => {
            const li = document.createElement('li');
            li.className = 'document-item';

            const name = document.createElement('span');
            name.className = 'document-name';
            name.textContent = `${doc.name} · ${(doc.chunks || []).length} chunk(s)`;

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'history-delete-btn';
            removeBtn.setAttribute('aria-label', `Delete ${doc.name}`);
            removeBtn.textContent = '×';
            removeBtn.addEventListener('click', async () => {
                documents = documents.filter(item => item.id !== doc.id);
                await saveDocuments();
                renderDocumentList();
            });

            li.appendChild(name);
            li.appendChild(removeBtn);
            documentList.appendChild(li);
        });
        if (documentsStatus) {
            documentsStatus.textContent = documents.length
                ? `${documents.length} document(s) stored. Relevant passages are included with your questions.`
                : 'Add text or code files; relevant passages are included with your questions.';
        }
    }

    async function addDocumentsFromFiles(files) {
        const embeddingModel = getEmbeddingModel();
        let added = 0;

        for (const file of files) {
            const text = await file.text();
            if (!text.trim()) continue;
            const chunks = chunkText(text).map(piece => ({ text: piece, embedding: null }));
            if (!chunks.length) continue;

            if (embeddingModel) {
                const embeddings = await embedTexts(chunks.map(chunk => chunk.text), embeddingModel);
                if (embeddings) chunks.forEach((chunk, index) => { chunk.embedding = embeddings[index] || null; });
            }

            documents.unshift({
                id: 'doc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
                name: file.name,
                addedAt: new Date().toISOString(),
                chunks
            });
            added++;
        }

        if (added) {
            await saveDocuments();
            renderDocumentList();
        }
        if (documentsStatus) {
            documentsStatus.textContent = added
                ? `${added} document(s) added${embeddingModel ? ' with embeddings' : ' (keyword search - no embedding model installed)'}.`
                : 'No readable text files were added.';
        }
    }

    // Returns a context block of the most relevant document passages, or ''.
    async function buildRagContext(query) {
        const chunks = [];
        documents.forEach(doc => (doc.chunks || []).forEach(chunk => {
            if (chunk && chunk.text) chunks.push({ text: chunk.text, embedding: chunk.embedding, docName: doc.name });
        }));
        if (!chunks.length) return '';

        const embeddingModel = getEmbeddingModel();
        let queryEmbedding = null;
        if (embeddingModel && chunks.some(chunk => Array.isArray(chunk.embedding) && chunk.embedding.length)) {
            const embeddings = await embedTexts([query], embeddingModel);
            queryEmbedding = embeddings && embeddings[0] ? embeddings[0] : null;
        }

        const queryTerms = tokenizeForSearch(query);
        const scored = chunks.map(chunk => {
            let score = 0;
            if (queryEmbedding && Array.isArray(chunk.embedding) && chunk.embedding.length === queryEmbedding.length) {
                score = cosineSimilarity(queryEmbedding, chunk.embedding);
            } else if (queryTerms.length) {
                const text = chunk.text.toLowerCase();
                const hits = queryTerms.reduce((sum, term) => {
                    let count = 0;
                    let index = text.indexOf(term);
                    while (index !== -1 && count < 5) { count++; index = text.indexOf(term, index + term.length); }
                    return sum + count;
                }, 0);
                score = hits / Math.sqrt(Math.max(1, chunk.text.length / 200));
            }
            return { chunk, score };
        }).sort((a, b) => b.score - a.score);

        const best = scored[0];
        if (!best || best.score <= (queryEmbedding ? 0.2 : 0)) return '';

        const top = scored
            .filter(item => item.score > 0 && item.score >= best.score * 0.4)
            .slice(0, RAG_MAX_CHUNKS);

        let context = 'Relevant context from the documents on this device:';
        top.forEach(({ chunk }) => {
            context += `\n\n[${chunk.docName}]\n${chunk.text.slice(0, 1200)}`;
        });
        return context.length > RAG_MAX_CONTEXT_CHARS
            ? context.slice(0, RAG_MAX_CONTEXT_CHARS) + '\n...'
            : context;
    }

    // Slash commands expand into a fuller prompt before it reaches the model.
    const SLASH_COMMANDS = {
        '/explain': 'Explain this clearly and concisely, with a short example: ',
        '/code': 'Write clean, production-ready code for this, with a brief explanation: ',
        '/review': 'Review this for bugs, edge cases, accessibility and security: ',
        '/summarize': 'Summarize the key points in a short list: '
    };

    function loadSamplingOptions() {
        // Loaded into memory during init; kept synchronous for the send path.
        return { ...samplingCache };
    }

    function clampNumber(value, min, max, fallback) {
        const n = Number(value);
        if (!Number.isFinite(n)) return fallback;
        return Math.min(max, Math.max(min, n));
    }

    function expandSlashCommand(text) {
        const match = text.match(/^(\/\w+)\s+([\s\S]*)$/);
        if (!match) return text;
        const prefix = SLASH_COMMANDS[match[1].toLowerCase()];
        return prefix ? prefix + match[2] : text;
    }

    function addRegenerateButton(actions) {
        if (!actions || actions.querySelector('.regenerate-btn')) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-msg-action regenerate-btn';
        btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg><span>Regenerate</span>`;
        btn.addEventListener('click', regenerateLastReply);
        actions.appendChild(btn);
    }

    function regenerateLastReply() {
        if (isGenerating) return;
        cancelEditing(true);
        const conv = getActiveConversation();
        if (!conv) return;
        let lastUserIndex = -1;
        for (let i = conv.messages.length - 1; i >= 0; i--) {
            if (conv.messages[i].role === 'user') {
                lastUserIndex = i;
                break;
            }
        }
        if (lastUserIndex === -1) return;
        const lastUserText = conv.messages[lastUserIndex].text;
        conv.messages = conv.messages.slice(0, lastUserIndex + 1);
        saveConversations();
        renderActiveChat();
        handleSendMessage(lastUserText, { skipUserRecord: true });
    }

    async function handleSendMessage(messageText, options = {}) {
        if (!messageText || isGenerating) return;

        // Block if server is offline
        if (!serverOnline) {
            appendMessageToDOM('⚠️ **Cannot send message:** The backend server is currently offline. Please run `npm start` in your terminal to reconnect.', 'model', true);
            showAlertBanner('🔌 Backend Server is Offline — Start it by running <code>npm start</code> in your terminal.', 'offline');
            return;
        }

        // Edit-and-resend: drop the edited message and everything after it.
        if (editingMessageIndex !== null) {
            const editingConv = getActiveConversation();
            if (editingConv && editingMessageIndex <= editingConv.messages.length) {
                editingConv.messages = editingConv.messages.slice(0, editingMessageIndex);
                saveConversations();
            }
            cancelEditing(false);
        }

        let conv = getActiveConversation();
        if (!conv) {
            createNewConversation(false);
            conv = getActiveConversation();
        }
        if (!conv) return;
        const convId = conv.id;

        setWelcomeVisible(false);

        const imagesToSend = options.skipUserRecord ? [] : pendingImages.map(image => image.dataUrl);

        if (!options.skipUserRecord) {
            // Auto-title from first prompt
            if (conv.messages.length === 0) {
                const trimmedTitle = messageText.length > 30 ? messageText.substring(0, 30) + '...' : messageText;
                conv.title = trimmedTitle;
                chatTitle.textContent = trimmedTitle;
                renderHistorySidebar();
            }

            // Record User Message (with attached images, if any)
            const userMsgObj = {
                role: 'user',
                text: messageText,
                timestamp: new Date().toISOString(),
                ...(imagesToSend.length ? { images: imagesToSend } : {})
            };
            conv.messages.push(userMsgObj);
            saveConversations();
            appendMessageToDOM(messageText, 'user', true, imagesToSend);
            if (imagesToSend.length) {
                pendingImages = [];
                renderAttachmentPreviews();
            }
        }

        // Reset input
        chatInput.value = '';
        storageRemove('manav_ai_draft_' + convId);
        if (!window.CSS || !CSS.supports('field-sizing', 'content')) {
            chatInput.style.height = 'auto';
        }
        setGeneratingState(true);
        showTypingIndicator();

        chatTimedOut = false;
        chatAbortController = new AbortController();
        const chatTimeoutId = setTimeout(() => {
            chatTimedOut = true;
            if (chatAbortController) chatAbortController.abort();
        }, 120000);

        let streamedText = '';
        let streamBubble = null;
        let stopBtn = null;
        let renderQueued = false;
        let toolChipsHtml = '';
        let usedToolNames = [];
        const receivedToolCalls = [];

        const renderStream = () => {
            const row = document.getElementById('typingIndicatorRow');
            if (!row) return;
            if (!streamBubble) {
                streamBubble = row.querySelector('.message-bubble');
                if (!streamBubble) return;
                stopBtn = streamBubble.querySelector('.stop-gen-btn');
                streamBubble.classList.remove('typing-bubble');
            }
            streamBubble.innerHTML = toolChipsHtml + renderMarkdown(streamedText) + '<span class="stream-cursor" aria-hidden="true"></span>';
            if (stopBtn) streamBubble.appendChild(stopBtn);
            scrollToBottom();
        };

        const consumeStream = async (streamResponse) => {
            let streamError = null;
            await readSse(streamResponse, (evt) => {
                if (evt.error) {
                    streamError = evt.error;
                    return;
                }
                if (Array.isArray(evt.tool_calls)) receivedToolCalls.push(...evt.tool_calls);
                if (evt.token) {
                    streamedText += evt.token;
                    if (!renderQueued) {
                        renderQueued = true;
                        requestAnimationFrame(() => {
                            renderQueued = false;
                            renderStream();
                        });
                    }
                }
            });
            return streamError;
        };

        const saveBotMessage = (text) => {
            const targetConv = conversations.find(c => c.id === convId);
            if (targetConv) {
                targetConv.messages.push({ role: 'model', text, timestamp: new Date().toISOString() });
                saveConversations();
            }
            if (activeConversationId === convId) {
                const row = appendMessageToDOM(text, 'model', false);
                const actions = row.querySelector('.message-actions');
                if (actions) addRegenerateButton(actions);
            }
        };

        try {
            const historyPayload = buildHistoryPayload(conv.messages.slice(0, -1));
            const modelInfo = availableModels.find(m => m.name === selectedModel);
            const supportsTools = Array.isArray(modelInfo?.capabilities) && modelInfo.capabilities.includes('tools');

            // Retrieve relevant document passages and prepend them as context.
            const ragContext = await buildRagContext(messageText);
            const promptForModel = ragContext ? `${ragContext}\n\n${expandSlashCommand(messageText)}` : expandSlashCommand(messageText);

            const response = await fetch(`${API_BASE}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: promptForModel,
                    history: historyPayload,
                    model: selectedModel,
                    stream: true,
                    options: loadSamplingOptions(),
                    ...(imagesToSend.length ? { images: imagesToSend } : {}),
                    ...(supportsTools ? { tools: getToolDefinitions() } : {})
                }),
                signal: chatAbortController.signal
            });

            const contentType = response.headers.get('content-type') || '';

            // JSON path: FAQ answers, validation errors, or a pre-stream failure.
            if (!response.ok || !contentType.includes('text/event-stream')) {
                const rawBody = await response.text();
                let data = {};
                try {
                    data = rawBody ? JSON.parse(rawBody) : {};
                } catch (parseError) {
                    data = { error: rawBody ? rawBody.slice(0, 200) : 'Server returned an invalid response.' };
                }
                removeTypingIndicator();
                if (!response.ok) {
                    if (activeConversationId === convId) {
                        appendMessageToDOM(`⚠️ **Error:** ${data.error || 'Server returned an error.'}`, 'model', true);
                    }
                    return;
                }
                saveBotMessage(data.response || '_(The model returned an empty response.)_');
                return;
            }

            // SSE path: render tokens as they arrive.
            const streamError = await consumeStream(response);
            if (streamError) {
                removeTypingIndicator();
                if (activeConversationId === convId) {
                    appendMessageToDOM(`⚠️ **Error:** ${streamError}`, 'model', true);
                }
                return;
            }

            // One tool round: run the requested tools locally, then let the
            // model finish its answer with the results in context.
            if (receivedToolCalls.length) {
                const toolResults = [];
                for (const call of receivedToolCalls.slice(0, 4)) {
                    toolResults.push(await executeToolCall(call));
                }
                usedToolNames = toolResults.map(r => r.name);
                toolChipsHtml = renderToolChips(toolResults);
                renderStream();

                const toolMessages = [
                    ...historyPayload.map(m => ({ role: m.role === 'model' ? 'assistant' : m.role, content: m.text })),
                    { role: 'user', content: messageText },
                    { role: 'assistant', content: '', tool_calls: receivedToolCalls.slice(0, 4) },
                    ...toolResults.map(r => ({ role: 'tool', content: r.result, tool_name: r.name }))
                ];

                const followUp = await fetch(`${API_BASE}/api/chat`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        messages: toolMessages,
                        model: selectedModel,
                        stream: true,
                        options: loadSamplingOptions()
                    }),
                    signal: chatAbortController.signal
                });

                const followUpType = followUp.headers.get('content-type') || '';
                if (!followUp.ok || !followUpType.includes('text/event-stream')) {
                    const rawBody = await followUp.text();
                    let data = {};
                    try {
                        data = rawBody ? JSON.parse(rawBody) : {};
                    } catch (e) {
                        data = { error: rawBody ? rawBody.slice(0, 200) : 'Invalid response.' };
                    }
                    streamedText += `\n\n⚠️ **Error:** ${data.error || 'Tool follow-up failed.'}`;
                } else {
                    const followUpError = await consumeStream(followUp);
                    if (followUpError) streamedText += `\n\n⚠️ **Error:** ${followUpError}`;
                }
                renderStream();
            }

            removeTypingIndicator();
            const toolFooter = usedToolNames.length ? `\n\n_(tools used: ${usedToolNames.join(', ')})_` : '';
            saveBotMessage((streamedText || '_(The model returned an empty response.)_') + toolFooter);

        } catch (err) {
            removeTypingIndicator();
            if (err.name === 'AbortError') {
                if (streamedText) {
                    saveBotMessage(streamedText + (chatTimedOut ? '\n\n_(timed out)_' : '\n\n_(stopped)_'));
                } else if (activeConversationId === convId) {
                    appendMessageToDOM(
                        chatTimedOut
                            ? '⏱️ **Generation timed out** after 120 seconds. Try a smaller model or a shorter prompt.'
                            : '⏹️ **Generation stopped.**',
                        'model', true
                    );
                }
                return;
            }
            console.error('Fetch error:', err);
            serverOnline = false;
            wasOffline = true;
            ollamaStatusDot.className = 'key-dot offline';
            ollamaStatusText.textContent = 'Server Offline';
            ollamaStatusBtn.setAttribute('aria-label', 'Ollama connection status: Server Offline');
            const badgeDot = document.querySelector('.badge-dot');
            if (badgeDot) badgeDot.className = 'badge-dot offline';
            showAlertBanner('🔌 Backend Server is Offline — Start it by running <code>npm start</code> in your terminal.', 'offline');
            if (activeConversationId === convId) {
                appendMessageToDOM('⚠️ **Connection Lost:** The backend server stopped responding. Please start it with `npm start` in your terminal.', 'model', true);
            }
        } finally {
            clearTimeout(chatTimeoutId);
            chatAbortController = null;
            setGeneratingState(false);
            chatInput.focus();
        }
    }

    function setGeneratingState(generating) {
        isGenerating = generating;
        sendButton.disabled = generating;
        chatInput.disabled = generating;
    }

    // =========================================================================
    // Model Pull (Download New Models)
    // =========================================================================
    async function pullModel(modelName) {
        pullModelBtn.disabled = true;
        cancelPullBtn.disabled = false;
        pullAbortController = new AbortController();
        pullModelStatus.textContent = `⏳ Pulling "${modelName}"...`;
        pullModelStatus.style.color = 'var(--accent)';

        try {
            const res = await fetch(`${API_BASE}/api/models/pull`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ model: modelName, stream: true }),
                signal: pullAbortController.signal
            });

            const contentType = res.headers.get('content-type') || '';
            if (!res.ok || !contentType.includes('text/event-stream')) {
                let data = {};
                try { data = await res.json(); } catch (e) { /* non-JSON error body */ }
                throw new Error(data.error || 'Failed to pull model.');
            }

            let pullError = null;
            await readSse(res, (evt) => {
                if (evt.error) {
                    pullError = evt.error;
                    return;
                }
                if (evt.status) {
                    const pct = evt.percent !== null && evt.percent !== undefined ? ` ${evt.percent}%` : '';
                    pullModelStatus.textContent = `⏳ ${evt.status}${pct}`;
                }
            });

            if (pullError) throw new Error(pullError);

            pullModelStatus.textContent = `✅ "${modelName}" pulled successfully!`;
            pullModelStatus.style.color = 'var(--success)';
            showToast(`Model ready: ${modelName}`);
            pullModelInput.value = '';
            await checkOllamaStatus();
            populateModelDropdowns();
        } catch (err) {
            if (err.name === 'AbortError') {
                pullModelStatus.textContent = '⏹️ Pull cancelled.';
                pullModelStatus.style.color = 'var(--text-muted)';
            } else {
                pullModelStatus.textContent = `❌ ${err.message}`;
                pullModelStatus.style.color = 'var(--accent)';
            }
        } finally {
            pullAbortController = null;
            cancelPullBtn.disabled = true;
            pullModelBtn.disabled = false;
        }
    }

    // =========================================================================
    // Image attachments (vision models)
    // =========================================================================
    function renderAttachmentPreviews() {
        if (!composerAttachments) return;
        composerAttachments.innerHTML = '';
        composerAttachments.hidden = pendingImages.length === 0;
        pendingImages.forEach((image, index) => {
            const chip = document.createElement('div');
            chip.className = 'attachment-chip';

            const preview = document.createElement('img');
            preview.src = image.dataUrl;
            preview.alt = image.name;

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'attachment-remove';
            removeBtn.setAttribute('aria-label', `Remove ${image.name}`);
            removeBtn.textContent = '×';
            removeBtn.addEventListener('click', () => {
                pendingImages.splice(index, 1);
                renderAttachmentPreviews();
            });

            chip.appendChild(preview);
            chip.appendChild(removeBtn);
            composerAttachments.appendChild(chip);
        });
    }

    // Downscale to a sane size before storing/sending: keeps context and
    // encrypted storage small without visibly hurting screenshots.
    function downscaleImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(reader.error || new Error('Could not read the file.'));
            reader.onload = () => {
                const image = new Image();
                image.onerror = () => reject(new Error('Could not decode the image.'));
                image.onload = () => {
                    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(image.width, image.height));
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(image.width * scale));
                    canvas.height = Math.max(1, Math.round(image.height * scale));
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL('image/jpeg', 0.85));
                };
                image.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }

    async function handleImageFiles(fileList) {
        const files = [...(fileList || [])].filter(file => file.type.startsWith('image/'));
        for (const file of files) {
            if (pendingImages.length >= MAX_IMAGE_COUNT) {
                showToast(`Up to ${MAX_IMAGE_COUNT} images per message`);
                break;
            }
            try {
                pendingImages.push({ name: file.name || 'image', dataUrl: await downscaleImage(file) });
            } catch (e) {
                showToast(`Could not read ${file.name || 'the image'}`);
            }
        }
        renderAttachmentPreviews();

        if (pendingImages.length) {
            const model = availableModels.find(m => m.name === selectedModel);
            const caps = (model && model.capabilities) || [];
            if (Array.isArray(caps) && caps.length && !caps.includes('vision')) {
                showToast(`${selectedModel} may not accept images - pick a vision model`);
            }
        }
    }

    // =========================================================================
    // Event Listeners & IME-Safe Submit
    // =========================================================================
    function setupEventListeners() {
        // Form submit
        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = chatInput.value.trim();
            if (text) handleSendMessage(text);
        });

        // Draft autosave (per conversation)
        chatInput.addEventListener('input', () => {
            clearTimeout(draftSaveTimer);
            draftSaveTimer = setTimeout(() => {
                if (!activeConversationId) return;
                const key = 'manav_ai_draft_' + activeConversationId;
                if (chatInput.value) storageSet(key, chatInput.value);
                else storageRemove(key);
            }, 250);
        });

        archiveToggleBtn.addEventListener('click', () => {
            showArchived = !showArchived;
            renderHistorySidebar();
        });

        // Sidebar search
        historySearch.addEventListener('input', () => {
            historyQuery = historySearch.value;
            renderHistorySidebar();
        });

        // IME-safe enter-to-submit (Modern Web Guidance)
        chatInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                // Never intercept Enter while an IME composition is active.
                if (event.isComposing || event.keyCode === 229) return;
                event.preventDefault();
                chatForm.requestSubmit();
            }
        });

        // Suggestion card clicks
        document.querySelectorAll('.suggestion-card').forEach(btn => {
            btn.addEventListener('click', () => {
                const prompt = btn.getAttribute('data-prompt');
                if (prompt) {
                    chatInput.value = prompt;
                    handleSendMessage(prompt);
                }
            });
        });

        // New Chat & Keyboard Shortcut (Cmd+K / Ctrl+K)
        newChatBtn.addEventListener('click', () => {
            createNewConversation(true);
            if (window.innerWidth <= 768) closeSidebar();
        });

        document.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                createNewConversation(true);
                if (window.innerWidth <= 768) closeSidebar();
            }
            if ((e.metaKey || e.ctrlKey) && e.key === '/') {
                e.preventDefault();
                chatInput.focus();
            }
            if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
                e.preventDefault();
                toggleSidebarBtn.click();
            }
            if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'p') {
                e.preventDefault();
                openCommandPalette();
            }
        });

        commandInput.addEventListener('input', () => { commandIndex = 0; renderCommands(); });
        commandInput.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                commandIndex = Math.min(commandIndex + 1, commandItems.length - 1);
                updateCommandSelection();
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                commandIndex = Math.max(commandIndex - 1, 0);
                updateCommandSelection();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                runCommand(commandIndex);
            }
        });
        commandPalette.addEventListener('click', (e) => {
            if (e.target === commandPalette) closeCommandPalette();
        });

        // Prompt library + text-file attachments
        promptLibraryBtn.addEventListener('click', openPromptLibrary);
        promptSearch.addEventListener('input', renderPrompts);
        promptDialog.addEventListener('click', (e) => {
            if (e.target === promptDialog) promptDialog.close();
        });

        attachBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', async () => {
            const files = [...(fileInput.files || [])];
            fileInput.value = '';
            if (!files.length) return;

            const MAX_FILE_CHARS = 8000;
            const MAX_TOTAL_CHARS = 24000;
            let total = 0;
            const parts = [];

            for (const file of files) {
                if (total >= MAX_TOTAL_CHARS) break;
                const raw = await file.text();
                const remaining = Math.min(MAX_FILE_CHARS, MAX_TOTAL_CHARS - total);
                const text = raw.slice(0, remaining);
                total += text.length;
                parts.push(`File: ${file.name}${raw.length > text.length ? ' (truncated)' : ''}\n---\n${text}\n---`);
            }

            showToast(`${files.length} file(s) attached`);
            const block = parts.join('\n\n');
            chatInput.value = chatInput.value ? chatInput.value + '\n\n' + block : block;
            chatInput.focus();
            chatInput.dispatchEvent(new Event('input'));
            if (!window.CSS || !CSS.supports('field-sizing', 'content')) {
                chatInput.style.height = 'auto';
                chatInput.style.height = Math.min(chatInput.scrollHeight, 180) + 'px';
            }
        });

        // Documents for retrieval-augmented answers
        addDocumentsBtn.addEventListener('click', () => documentsInput.click());
        documentsInput.addEventListener('change', async () => {
            const files = [...(documentsInput.files || [])];
            documentsInput.value = '';
            if (files.length) await addDocumentsFromFiles(files);
        });
        clearDocumentsBtn.addEventListener('click', async () => {
            if (!documents.length) return;
            if (!confirm('Delete all stored documents?')) return;
            documents = [];
            await saveDocuments();
            renderDocumentList();
        });

        // Image attachments for vision models
        attachImageBtn.addEventListener('click', () => imageInput.click());
        imageInput.addEventListener('change', async () => {
            const files = [...(imageInput.files || [])];
            imageInput.value = '';
            await handleImageFiles(files);
        });

        // Escape: stop generation, then close the mobile sidebar.
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape' || settingsDialog.open) return;
            if (editingMessageIndex !== null) {
                e.preventDefault();
                cancelEditing();
                return;
            }
            if (isGenerating && chatAbortController) {
                e.preventDefault();
                chatAbortController.abort();
                return;
            }
            if (window.innerWidth <= 768 && sidebar.classList.contains('open')) {
                closeSidebar();
            }
        });

        // Side-by-side model comparison
        compareBtn.addEventListener('click', openCompareDialog);
        closeCompareBtn.addEventListener('click', () => {
            stopComparison();
            compareDialog.close();
        });
        compareRunBtn.addEventListener('click', runComparison);
        compareStopBtn.addEventListener('click', stopComparison);
        compareDialog.addEventListener('close', stopComparison);
        comparePrompt.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                runComparison();
            }
        });

        // Header model selector — live switch
        modelSelect.addEventListener('change', () => {
            selectedModel = modelSelect.value;
            storageSet('manav_ai_selected_model', selectedModel);
            if (settingsModelSelect) settingsModelSelect.value = selectedModel;
        });

        // Sidebar Toggle
        toggleSidebarBtn.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.toggle('open');
            } else {
                sidebar.classList.toggle('collapsed');
            }
            syncSidebarState();
        });

        closeSidebarBtn.addEventListener('click', closeSidebar);
        sidebarBackdrop.addEventListener('click', closeSidebar);
        cancelEditBtn.addEventListener('click', () => cancelEditing());

        // Ollama status pill -> open settings
        ollamaStatusBtn.addEventListener('click', openSettings);
        openSettingsBtn.addEventListener('click', openSettings);

        // Settings Dialog
        function updateEncryptionUi() {
            if (!encryptionStatus) return;
            const enabled = Boolean(encryptionKey);
            encryptionStatus.textContent = enabled
                ? 'Encryption is on. Conversations are encrypted at rest with your passphrase.'
                : 'Encryption is off. Conversations are stored as plain text in this browser.';
            if (enableEncryptionBtn) enableEncryptionBtn.disabled = enabled;
            if (disableEncryptionBtn) disableEncryptionBtn.hidden = !enabled;
            if (encryptionPassphrase) encryptionPassphrase.disabled = enabled;
            if (encryptionPassphraseConfirm) encryptionPassphraseConfirm.disabled = enabled;
        }

        function openSettings() {
            if (settingsModelSelect) settingsModelSelect.value = selectedModel;
            updateEncryptionUi();
            renderDocumentList();
            const sampling = loadSamplingOptions();
            if (temperatureInput) temperatureInput.value = sampling.temperature;
            if (topPInput) topPInput.value = sampling.topP;
            if (numCtxInput) numCtxInput.value = sampling.numCtx;
            pullModelStatus.innerHTML = 'Browse models at <a href="https://ollama.com/library" target="_blank" rel="noopener noreferrer">ollama.com/library &rarr;</a>';
            pullModelStatus.style.color = '';
            if (storageUsage) {
                const bytes = new Blob([JSON.stringify(conversations)]).size;
                storageUsage.textContent = `Storage used: ${(bytes / 1024).toFixed(1)} KB across ${conversations.length} conversation(s) in browser storage.`;
            }
            settingsDialog.showModal();
        }

        function closeSettings() {
            settingsDialog.close();
        }

        closeSettingsDialogBtn.addEventListener('click', closeSettings);
        cancelSettingsBtn.addEventListener('click', closeSettings);

        // Model details / delete / cancel pull
        modelDetailsBtn.addEventListener('click', async () => {
            const model = settingsModelSelect.value;
            if (!model) return;
            modelDetailsStatus.textContent = 'Reading model details...';
            try {
                const res = await fetch(`${API_BASE}/api/models/show`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ model })
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Failed to read details.');
                modelDetailsStatus.textContent =
                    `${data.model} · ${data.family || 'unknown family'} · ${data.parameterSize || 'unknown size'} · ${data.quantization || 'unknown quantization'} · ${(data.capabilities || []).join(', ') || 'no capability info'}`;
            } catch (err) {
                modelDetailsStatus.textContent = `❌ ${err.message}`;
            }
        });

        deleteModelBtn.addEventListener('click', async () => {
            const model = settingsModelSelect.value;
            if (!model) return;
            if (!confirm(`Delete "${model}" from this machine? You can pull it again later.`)) return;
            modelDetailsStatus.textContent = `Deleting ${model}...`;
            try {
                const res = await fetch(`${API_BASE}/api/models/delete`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ model })
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Failed to delete model.');
                modelDetailsStatus.textContent = `Deleted ${model}.`;
                await checkOllamaStatus();
            } catch (err) {
                modelDetailsStatus.textContent = `❌ ${err.message}`;
            }
        });

        cancelPullBtn.addEventListener('click', () => {
            if (pullAbortController) pullAbortController.abort();
        });

        // Pull Model
        pullModelBtn.addEventListener('click', () => {
            const modelName = pullModelInput.value.trim();
            if (modelName) pullModel(modelName);
        });

        pullModelInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const modelName = pullModelInput.value.trim();
                if (modelName) pullModel(modelName);
            }
        });

        // Save Settings
        saveSettingsBtn.addEventListener('click', () => {
            // Model
            if (settingsModelSelect) {
                selectedModel = settingsModelSelect.value;
                storageSet('manav_ai_selected_model', selectedModel);
                modelSelect.value = selectedModel;
            }

            const sampling = {
                temperature: clampNumber(temperatureInput.value, 0, 2, 0.7),
                topP: clampNumber(topPInput.value, 0, 1, 0.9),
                numCtx: Math.round(clampNumber(numCtxInput.value, 512, 131072, 4096))
            };
            samplingCache = sampling;
            storageSet('manav_ai_sampling', JSON.stringify(sampling));

            closeSettings();
        });

        // Encryption
        enableEncryptionBtn.addEventListener('click', async () => {
            const passphrase = encryptionPassphrase.value;
            if (passphrase.length < 8) {
                encryptionStatus.textContent = 'Use a passphrase of at least 8 characters.';
                return;
            }
            if (passphrase !== encryptionPassphraseConfirm.value) {
                encryptionStatus.textContent = 'The passphrases do not match.';
                return;
            }
            enableEncryptionBtn.disabled = true;
            try {
                await enableEncryption(passphrase);
                encryptionPassphrase.value = '';
                encryptionPassphraseConfirm.value = '';
                updateEncryptionUi();
                encryptionStatus.textContent = 'Encryption is on. Keep your passphrase safe - it cannot be recovered.';
                showToast('Encryption enabled');
            } catch (e) {
                encryptionStatus.textContent = 'Could not enable encryption: ' + e.message;
            } finally {
                enableEncryptionBtn.disabled = false;
            }
        });

        disableEncryptionBtn.addEventListener('click', async () => {
            if (!confirm('Turn off encryption? Stored conversations will be written back as plain text.')) return;
            await disableEncryption();
            updateEncryptionUi();
            showToast('Encryption disabled');
        });

        // Export / Import conversation data
        reloadDemosBtn.addEventListener('click', () => {
            storageRemove('manav_ai_demos_dismissed');
            conversations = conversations.filter(c => !String(c.id).startsWith(DEMO_PREFIX));
            conversations = cloneDemoConversations().concat(conversations);
            saveConversations();
            if (conversations.length > 0) setActiveConversation(conversations[0].id);
            renderHistorySidebar();
            conversationDataStatus.textContent = 'Example conversations reloaded.';
            closeSettings();
        });

        function downloadJson(data, filename) {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        }

        exportConversationsBtn.addEventListener('click', () => {
            downloadJson(conversations, `manav-ai-conversations-${new Date().toISOString().slice(0, 10)}.json`);
            conversationDataStatus.textContent = `Exported ${conversations.length} conversation(s).`;
        });

        exportCurrentBtn.addEventListener('click', () => {
            const conv = getActiveConversation();
            if (!conv) {
                conversationDataStatus.textContent = 'Open a conversation first.';
                return;
            }
            const slug = (conv.title || 'conversation').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'conversation';
            downloadJson([conv], `manav-ai-${slug}.json`);
            conversationDataStatus.textContent = `Exported "${conv.title || 'conversation'}".`;
        });

        importConversationsBtn.addEventListener('click', () => importConversationsInput.click());

        importConversationsInput.addEventListener('change', async () => {
            const file = importConversationsInput.files && importConversationsInput.files[0];
            if (!file) return;
            try {
                const parsed = JSON.parse(await file.text());
                if (!Array.isArray(parsed)) throw new Error('Expected an array of conversations.');
                const existing = new Set(conversations.map(c => c.id));
                let added = 0;
                parsed.forEach(item => {
                    if (!item || typeof item !== 'object' || !item.id || !Array.isArray(item.messages) || existing.has(item.id)) return;
                    conversations.unshift(item);
                    existing.add(item.id);
                    added++;
                });
                saveConversations();
                renderHistorySidebar();
                conversationDataStatus.textContent = added
                    ? `Imported ${added} conversation(s).`
                    : 'No new conversations found in that file.';
            } catch (err) {
                conversationDataStatus.textContent = `Import failed: ${err.message}`;
            } finally {
                importConversationsInput.value = '';
            }
        });

        // Clear All History
        clearAllHistoryBtn.addEventListener('click', async () => {
            if (confirm('Are you sure you want to delete all saved conversations? This cannot be undone.')) {
                conversations = [];
                await storageQueue;
                await storageRemove('manav_ai_conversations');
                await storageRemove('manav_ai_active_conversation_id');
                const draftKeys = await storageKeys('manav_ai_draft_');
                for (const key of draftKeys) await storageRemove(key);
                await storageSet('manav_ai_demos_dismissed', '1');
                createNewConversation(false);
                closeSettings();
            }
        });
    }
});
