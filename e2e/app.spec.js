/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* E2E: real browser, real Express server, mocked model traffic where needed. */
const { test, expect } = require('@playwright/test');

// 1x1 transparent PNG.
const TINY_PNG = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
);

const SSE = (events) => events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join('');

test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#history-list > li').first()).toBeVisible({ timeout: 20000 });
    // Let the status heartbeat settle so sending is not blocked.
    await expect(page.locator('#ollamaStatusText')).not.toHaveText('Connecting...', { timeout: 15000 });
});

test('loads example conversations and highlights code', async ({ page }) => {
    const items = page.locator('#history-list > li');
    expect(await items.count()).toBeGreaterThan(0);

    await page.locator('#history-list li', { hasText: 'Write a debounce function' }).first().click();
    await expect(page.locator('#chatTitle')).toHaveText('Write a debounce function');
    await expect(page.locator('.code-block-container .token').first()).toBeVisible();
});

test('streams a mocked model reply into the conversation', async ({ page }) => {
    await page.route('**/api/chat', (route) => route.fulfill({
        status: 200,
        contentType: 'text/event-stream',
        body: SSE([{ token: 'Hello ' }, { token: 'from the mock.' }, { done: true }])
    }));

    await page.fill('#chat-input', 'Say hi');
    await page.click('#send-button');

    await expect(page.locator('.bot-bubble').last()).toContainText('Hello from the mock.');
});

test('attaches an image and sends it with the message', async ({ page }) => {
    let payload = null;
    await page.route('**/api/chat', (route) => {
        payload = route.request().postDataJSON();
        return route.fulfill({
            status: 200,
            contentType: 'text/event-stream',
            body: SSE([{ token: 'I see it.' }, { done: true }])
        });
    });

    await page.setInputFiles('#imageInput', { name: 'tiny.png', mimeType: 'image/png', buffer: TINY_PNG });
    await expect(page.locator('.attachment-chip img')).toBeVisible();

    await page.fill('#chat-input', 'Describe the attached image');
    await page.click('#send-button');

    await expect(page.locator('.user-bubble .message-image-gallery img')).toBeVisible();
    expect(payload.images).toHaveLength(1);
    expect(payload.images[0]).toMatch(/^data:image\/jpeg;base64,/);
});

test('runs a local tool round and notes the tool in the reply', async ({ page }) => {
    let calls = 0;
    await page.route('**/api/chat', (route) => {
        calls++;
        if (calls === 1) {
            return route.fulfill({
                status: 200,
                contentType: 'text/event-stream',
                body: SSE([{
                    tool_calls: [{ function: { name: 'calculate', arguments: { expression: '12*7' } } }]
                }, { done: true }])
            });
        }
        return route.fulfill({
            status: 200,
            contentType: 'text/event-stream',
            body: SSE([{ token: 'The answer is 84.' }, { done: true }])
        });
    });

    await page.fill('#chat-input', 'What is 12 times 7?');
    await page.click('#send-button');

    await expect(page.locator('.bot-bubble').last()).toContainText('The answer is 84.');
    await expect(page.locator('.bot-bubble').last()).toContainText('tools used: calculate');
    expect(calls).toBe(2);
});

test('adds a document and includes relevant context in the prompt', async ({ page }) => {
    let payload = null;
    await page.route('**/api/chat', (route) => {
        payload = route.request().postDataJSON();
        return route.fulfill({
            status: 200,
            contentType: 'text/event-stream',
            body: SSE([{ token: 'The launch code is BLUE-FALCON.' }, { done: true }])
        });
    });

    await page.click('#openSettingsBtn');
    await page.setInputFiles('#documentsInput', {
        name: 'launch-notes.md',
        mimeType: 'text/markdown',
        buffer: Buffer.from('Project notes.\n\nThe launch code is BLUE-FALCON. Share it only with the release team.\n\nOther unrelated details follow.')
    });
    await expect(page.locator('#documentList .document-item')).toHaveCount(1);
    await page.click('#cancelSettingsBtn');

    await page.fill('#chat-input', 'What is the launch code?');
    await page.click('#send-button');

    await expect(page.locator('.bot-bubble').last()).toContainText('BLUE-FALCON');
    expect(payload.message).toContain('Relevant context from the documents');
    expect(payload.message).toContain('BLUE-FALCON');
});

test('encrypts storage and requires the passphrase after reload', async ({ page }) => {
    await page.click('#openSettingsBtn');
    await page.fill('#encryptionPassphrase', 'correct horse battery');
    await page.fill('#encryptionPassphraseConfirm', 'correct horse battery');
    await page.click('#enableEncryptionBtn');
    await expect(page.locator('#encryptionStatus')).toContainText('Encryption is on');
    await page.click('#cancelSettingsBtn');

    // Wait until the stored value is really ciphertext.
    await expect.poll(() => page.evaluate(async () => {
        const raw = await new Promise((resolve) => {
            const req = indexedDB.open('manav_ai_db');
            req.onsuccess = () => {
                const db = req.result;
                const get = db.transaction('kv', 'readonly').objectStore('kv').get('manav_ai_conversations');
                get.onsuccess = () => { resolve(get.result ? get.result.value : ''); db.close(); };
                get.onerror = () => { resolve(''); db.close(); };
            };
            req.onerror = () => resolve('');
        });
        return String(raw).slice(0, 8);
    })).toBe('{"__enc"');

    await page.reload();
    await expect(page.locator('#unlockDialog')).toBeVisible();

    await page.fill('#unlockPassphrase', 'wrong passphrase');
    await page.click('#unlockBtn');
    await expect(page.locator('#unlockError')).toContainText('did not unlock');

    await page.fill('#unlockPassphrase', 'correct horse battery');
    await page.click('#unlockBtn');
    await expect(page.locator('#unlockDialog')).toBeHidden();
    await expect(page.locator('#history-list > li').first()).toBeVisible();
});
