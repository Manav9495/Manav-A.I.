/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
// Smoke tests for the Express API. No network or Ollama instance is required:
// OLLAMA_URL points at a closed port so the offline paths are exercised.
process.env.OLLAMA_URL = "http://127.0.0.1:59999";
process.env.NODE_ENV = "test";

const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../server.js");

let server;
let base;

test.before(async () => {
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    base = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => new Promise((resolve) => server.close(resolve)));

test("GET /api/status reports Ollama disconnected when unreachable", async () => {
    const res = await fetch(`${base}/api/status`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.appName, "Manav A.I.");
    assert.equal(data.ollamaConnected, false);
    assert.deepEqual(data.availableModels, []);
});

test("POST /api/chat answers a predefined FAQ without Ollama", async () => {
    const res = await fetch(`${base}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "who are you" })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.isPredefined, true);
    assert.match(data.response, /Manav A\.I\./);
});

test("POST /api/chat rejects an empty message", async () => {
    const res = await fetch(`${base}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
    });
    assert.equal(res.status, 400);
});

test("POST /api/chat rejects invalid history and oversized messages", async () => {
    const badHistory = await fetch(`${base}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "hi", history: "not-an-array" })
    });
    assert.equal(badHistory.status, 400);

    const tooLong = await fetch(`${base}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "x".repeat(32001) })
    });
    assert.equal(tooLong.status, 400);
});

test("POST /api/chat validates image attachments", async () => {
    const post = (images) => fetch(`${base}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "describe this", images })
    });

    assert.equal((await post("not-an-array")).status, 400);
    assert.equal((await post(["aGVsbG8=", "aGVsbG8=", "aGVsbG8=", "aGVsbG8=", "aGVsbG8="])).status, 400);
    assert.equal((await post([123])).status, 400);
    assert.equal((await post(["x".repeat(2000001)])).status, 400);
});

test("POST /api/chat validates tools and explicit message arrays", async () => {
    const post = (body) => fetch(`${base}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });

    assert.equal((await post({ message: "hi", tools: "not-an-array" })).status, 400);
    assert.equal((await post({ message: "hi", tools: Array(21).fill({ type: "function" }) })).status, 400);
    assert.equal((await post({ messages: "not-an-array" })).status, 400);

    // An explicit message array is accepted and reaches the (unreachable) model.
    const withMessages = await post({ messages: [{ role: "user", content: "hi" }] });
    assert.notEqual(withMessages.status, 400);
});

test("POST /api/chat explains an unreachable Ollama instead of a generic error", async () => {
    const res = await fetch(`${base}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "hello there", model: "llama3.1:latest" })
    });
    assert.equal(res.status, 500);
    const data = await res.json();
    assert.match(data.error, /Cannot connect to Ollama/);
});

test("POST /api/embed validates input", async () => {
    const post = (body) => fetch(`${base}/api/embed`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });

    assert.equal((await post({})).status, 400);
    assert.equal((await post({ text: "" })).status, 400);
    assert.equal((await post({ text: Array(33).fill("x") })).status, 400);
    assert.equal((await post({ text: ["x".repeat(32001)] })).status, 400);
    assert.equal((await post({ text: "hi", model: 123 })).status, 400);
    // Valid input reaches the (unreachable) Ollama and reports it honestly.
    assert.equal((await post({ text: "hi" })).status, 503);
});

test("POST /api/models/pull requires a model name", async () => {
    const res = await fetch(`${base}/api/models/pull`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
    });
    assert.equal(res.status, 400);
});

test("CORS only grants the configured local origins", async () => {
    const allowed = await fetch(`${base}/api/status`, {
        headers: { Origin: "http://localhost:3000" }
    });
    assert.equal(allowed.headers.get("access-control-allow-origin"), "http://localhost:3000");

    const blocked = await fetch(`${base}/api/status`, {
        headers: { Origin: "http://evil.example" }
    });
    assert.equal(blocked.headers.get("access-control-allow-origin"), null);
});

test("POST /api/chat streams an SSE error when Ollama is unreachable", async () => {
    const res = await fetch(`${base}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "hello there", model: "llama3.1:latest", stream: true })
    });
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") || "", /text\/event-stream/);
    const text = await res.text();
    assert.match(text, /^data: /m);
    assert.match(text, /"error"/);
});

test("POST /api/models/show and /api/models/delete require a model name", async () => {
    for (const route of ["/api/models/show", "/api/models/delete"]) {
        const res = await fetch(`${base}${route}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({})
        });
        assert.equal(res.status, 400, route);
    }
});

test("API responses include rate-limit headers", async () => {
    const res = await fetch(`${base}/api/status`);
    assert.equal(res.status, 200);
    assert.ok(res.headers.get("x-ratelimit-limit"));
    assert.ok(res.headers.get("x-ratelimit-remaining"));
});

test("unknown API routes return JSON 404", async () => {
    const res = await fetch(`${base}/api/does-not-exist`);
    assert.equal(res.status, 404);
    const data = await res.json();
    assert.match(data.error, /not found/i);
});
