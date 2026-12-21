/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
const port = process.env.PORT || 3000;
// Bind to loopback by default: the app has no authentication and must not be
// reachable from the LAN unless the owner explicitly opts in with HOST=0.0.0.0.
const host = process.env.HOST || "127.0.0.1";

// Ollama Configuration
const OLLAMA_BASE_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || "llama3.1:latest";
const OLLAMA_TIMEOUT_MS = Number(process.env.OLLAMA_TIMEOUT_MS) || 120000;
const OLLAMA_STATUS_TIMEOUT_MS = Number(process.env.OLLAMA_STATUS_TIMEOUT_MS) || 5000;
const OLLAMA_PULL_TIMEOUT_MS = Number(process.env.OLLAMA_PULL_TIMEOUT_MS) || 600000;
// Context window passed to Ollama. Keep it modest for local hardware; raise it
// only when the machine has the memory for longer conversations.
const OLLAMA_NUM_CTX = Number(process.env.OLLAMA_NUM_CTX) || 4096;

// Only local development origins may call the API. Requests without an Origin
// header (curl, same-origin navigation) are allowed; every browser origin must
// be listed here or it gets no CORS grant.
const CORS_ORIGINS = (
    process.env.CORS_ORIGINS ||
    `http://localhost:${port},http://127.0.0.1:${port},http://localhost:5500,http://127.0.0.1:5500`
)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const RATE_LIMIT_WINDOW_MS = 60000;
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX) || 120;

// Load Predefined FAQ / Answers
let predefinedFAQ = [];
const faqPath = path.join(__dirname, "faq.json");
try {
    if (fs.existsSync(faqPath)) {
        predefinedFAQ = JSON.parse(fs.readFileSync(faqPath, "utf-8"));
    }
} catch (err) {
    console.warn("Could not load faq.json:", err.message);
}

// Middleware
app.use(
    cors({
        origin(origin, callback) {
            if (!origin || CORS_ORIGINS.includes(origin)) return callback(null, true);
            return callback(null, false);
        }
    })
);
// 12mb leaves room for up to 4 downscaled base64 images plus text.
app.use(bodyParser.json({ limit: "12mb" }));

// Simple in-memory rate limit for the API (per client IP).
const rateHits = new Map();
app.use("/api", (req, res, next) => {
    const key = req.ip || req.socket.remoteAddress || "local";
    const now = Date.now();
    let entry = rateHits.get(key);
    if (!entry || now > entry.reset) {
        entry = { count: 0, reset: now + RATE_LIMIT_WINDOW_MS };
        rateHits.set(key, entry);
    }
    entry.count += 1;
    res.setHeader("X-RateLimit-Limit", RATE_LIMIT_MAX);
    res.setHeader("X-RateLimit-Remaining", Math.max(0, RATE_LIMIT_MAX - entry.count));

    if (rateHits.size > 5000) {
        for (const [k, v] of rateHits) {
            if (now > v.reset) rateHits.delete(k);
        }
    }

    if (entry.count > RATE_LIMIT_MAX) {
        res.setHeader("Retry-After", Math.ceil((entry.reset - now) / 1000));
        return res.status(429).json({ error: "Too many requests. Please slow down." });
    }
    next();
});

// Security headers. Fonts are self-hosted, so the app needs no external asset.
app.use((req, res, next) => {
    res.setHeader("Content-Security-Policy", [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "font-src 'self'",
        "img-src 'self' data:",
        "connect-src 'self'",
        "worker-src 'self'",
        "manifest-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'"
    ].join("; "));
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Frame-Options", "DENY");
    next();
});

// Serve frontend static assets directly from frontend directory
const frontendPath = fs.existsSync(path.join(__dirname, "../frontend"))
    ? path.join(__dirname, "../frontend")
    : path.join(__dirname, "../Frontend");
app.use(express.static(frontendPath));
app.use("/assets", express.static(path.join(frontendPath, "assets")));

// Root route serves index.html
app.get("/", (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});

// =========================================================================
// Ollama Helper: fetch with a hard timeout so a hung Ollama cannot pile up
// requests from the 2.5s frontend heartbeat.
// =========================================================================
async function fetchOllama(pathname, options = {}, timeoutMs = OLLAMA_TIMEOUT_MS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(`${OLLAMA_BASE_URL}${pathname}`, {
            ...options,
            signal: controller.signal
        });
    } finally {
        clearTimeout(timer);
    }
}

// =========================================================================
// Predefined FAQ Matcher
// Checks if the user's message matches any trigger in faq.json
// =========================================================================
function findPredefinedAnswer(message) {
    if (!message || !predefinedFAQ.length) return null;
    const cleanMsg = message.toLowerCase().trim().replace(/[?!.,;:]/g, "");

    for (const item of predefinedFAQ) {
        if (!item.triggers || !item.answer) continue;
        for (const trigger of item.triggers) {
            const cleanTrigger = trigger.toLowerCase().trim();
            // Match exact trigger or contained phrase
            if (cleanMsg === cleanTrigger || cleanMsg.includes(cleanTrigger)) {
                return item.answer;
            }
        }
    }
    return null;
}

// =========================================================================
// Ollama Helper: Call the Ollama REST API
// =========================================================================
async function ollamaChat(model, messages, options = {}, tools = []) {
    const body = {
        model: model,
        messages: messages,
        stream: false,
        ...(tools.length ? { tools } : {}),
        options: {
            temperature: options.temperature ?? 0.7,
            num_predict: options.maxTokens ?? 2048,
            ...(options.topP !== undefined ? { top_p: options.topP } : {}),
            ...(options.numCtx ? { num_ctx: options.numCtx } : {})
        }
    };

    const response = await fetchOllama("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ollama error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return {
        text: data.message?.content || "",
        toolCalls: Array.isArray(data.message?.tool_calls) ? data.message.tool_calls : []
    };
}

// =========================================================================
// Ollama Helper: build the message array sent to the model
// =========================================================================
function buildSystemPrompt(activeModel) {
    return `You are Manav A.I., an intelligent, friendly, and highly capable AI assistant engineered by Manav Tyagi.
Important facts about your identity:
- You are running 100% LOCALLY on this device via Ollama (active model: ${activeModel}).
- You are completely private and offline-capable. No user data, messages, or files ever leave this computer.
- You provide clear, well-structured, modern, and insightful answers.
- When generating code, always use clean markdown code blocks with the language identifier specified (e.g., \`\`\`javascript, \`\`\`python).
- Always identify yourself as Manav A.I., developed by Manav Tyagi.`;
}

// Explicit message arrays (tool follow-ups) are sanitized, never trusted:
// the server owns the system prompt and only known fields pass through.
const CHAT_ROLES = new Set(["user", "assistant", "tool"]);
function sanitizeChatMessages(raw) {
    const cleaned = [];
    raw.slice(-200).forEach(item => {
        if (!item || typeof item !== "object") return;
        if (!CHAT_ROLES.has(item.role)) return;
        const message = {
            role: item.role,
            content: typeof item.content === "string" ? item.content.slice(0, 20000) : ""
        };
        if (Array.isArray(item.tool_calls) && item.tool_calls.length) {
            message.tool_calls = item.tool_calls.slice(0, 10);
        }
        if (typeof item.tool_name === "string") {
            message.tool_name = item.tool_name.slice(0, 200);
        }
        cleaned.push(message);
    });
    return cleaned;
}

function buildOllamaMessages(history, userMessage, activeModel, images = []) {
    const messages = [{ role: "system", content: buildSystemPrompt(activeModel) }];

    if (Array.isArray(history) && history.length > 0) {
        history.slice(-200).forEach(item => {
            if (!item) return;
            // Tool results from a previous round in this turn.
            if (item.role === "tool" && typeof item.text === "string") {
                messages.push({ role: "tool", content: item.text.slice(0, 20000) });
                return;
            }
            if (item.text && (item.role === "user" || item.role === "model" || item.role === "assistant")) {
                const message = {
                    role: item.role === "model" ? "assistant" : item.role,
                    content: String(item.text).slice(0, 20000)
                };
                if (Array.isArray(item.tool_calls) && item.tool_calls.length) {
                    message.tool_calls = item.tool_calls;
                }
                messages.push(message);
            }
        });
    }

    const userMsg = { role: "user", content: userMessage };
    if (images.length) userMsg.images = images;
    messages.push(userMsg);
    return messages;
}

// =========================================================================
// Ollama Helper: stream a chat completion to the browser as SSE
// =========================================================================
async function streamOllamaChat(req, res, model, messages, chatOptions = {}, tools = []) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), OLLAMA_TIMEOUT_MS);
    // Abort only when the client actually disconnects (res "close" also fires
    // after a normal finish, so check writableEnded first).
    const onClose = () => { if (!res.writableEnded) controller.abort(); };
    res.on("close", onClose);

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    if (typeof res.flushHeaders === "function") res.flushHeaders();

    const canWrite = () => !res.writableEnded && !res.destroyed;
    const send = (obj) => { if (canWrite()) res.write(`data: ${JSON.stringify(obj)}\n\n`); };

    try {
        const ollamaRes = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model,
                messages,
                stream: true,
                ...(tools.length ? { tools } : {}),
                options: {
                    temperature: chatOptions.temperature ?? 0.7,
                    num_predict: 2048,
                    ...(chatOptions.topP !== undefined ? { top_p: chatOptions.topP } : {}),
                    num_ctx: chatOptions.numCtx || OLLAMA_NUM_CTX
                }
            }),
            signal: controller.signal
        });

        if (!ollamaRes.ok) {
            const errText = await ollamaRes.text();
            throw new Error(`Ollama error (${ollamaRes.status}): ${errText}`);
        }

        const reader = ollamaRes.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let full = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";
            for (const line of lines) {
                const raw = line.trim();
                if (!raw) continue;
                let evt;
                try { evt = JSON.parse(raw); } catch (e) { continue; }
                if (evt.error) throw new Error(String(evt.error));
                const token = evt.message?.content;
                if (token) {
                    full += token;
                    send({ token });
                }
                const toolCalls = evt.message?.tool_calls;
                if (Array.isArray(toolCalls) && toolCalls.length) {
                    send({ tool_calls: toolCalls });
                }
                if (evt.done) send({ done: true, model });
            }
        }
        send({ done: true, model, response: full });
    } catch (err) {
        const aborted = err.name === "AbortError";
        const message = aborted
            ? `Ollama did not respond within ${Math.round(OLLAMA_TIMEOUT_MS / 1000)}s. It may be loading a large model.`
            : err.message;
        send({ error: message });
    } finally {
        clearTimeout(timer);
        res.off("close", onClose);
        if (canWrite()) res.end();
    }
}

// =========================================================================
// API: Server status & health check
// =========================================================================
app.get("/api/status", async (req, res) => {
    try {
        const tagsRes = await fetchOllama("/api/tags", {}, OLLAMA_STATUS_TIMEOUT_MS);
        if (!tagsRes.ok) throw new Error("Ollama not reachable");

        const tagsData = await tagsRes.json();
        const models = (tagsData.models || []).map(m => ({
            name: m.name,
            size: m.size,
            modified: m.modified_at,
            capabilities: Array.isArray(m.capabilities) ? m.capabilities : []
        }));

        res.json({
            status: "ok",
            appName: "Manav A.I.",
            ollamaConnected: true,
            defaultModel: DEFAULT_MODEL,
            availableModels: models,
            hasFaq: predefinedFAQ.length > 0
        });
    } catch (err) {
        res.json({
            status: "ok",
            appName: "Manav A.I.",
            ollamaConnected: false,
            defaultModel: DEFAULT_MODEL,
            availableModels: [],
            error: `Cannot connect to Ollama at ${OLLAMA_BASE_URL}. Is Ollama running? Start it with: ollama serve`
        });
    }
});

// =========================================================================
// API: Pull a new model from Ollama library (streams progress when asked)
// =========================================================================
async function streamOllamaPull(req, res, model) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), OLLAMA_PULL_TIMEOUT_MS);
    // Abort only when the client actually disconnects (res "close" also fires
    // after a normal finish, so check writableEnded first).
    const onClose = () => { if (!res.writableEnded) controller.abort(); };
    res.on("close", onClose);

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    if (typeof res.flushHeaders === "function") res.flushHeaders();

    const canWrite = () => !res.writableEnded && !res.destroyed;
    const send = (obj) => { if (canWrite()) res.write(`data: ${JSON.stringify(obj)}\n\n`); };

    try {
        const pullRes = await fetch(`${OLLAMA_BASE_URL}/api/pull`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: model, stream: true }),
            signal: controller.signal
        });
        if (!pullRes.ok) throw new Error(await pullRes.text());

        const reader = pullRes.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";
            for (const line of lines) {
                const raw = line.trim();
                if (!raw) continue;
                let evt;
                try { evt = JSON.parse(raw); } catch (e) { continue; }
                if (evt.error) throw new Error(String(evt.error));
                const percent = evt.total ? Math.round((evt.completed / evt.total) * 100) : null;
                send({ status: evt.status || "pulling", completed: evt.completed, total: evt.total, percent });
            }
        }
        send({ done: true, status: "success" });
    } catch (err) {
        const aborted = err.name === "AbortError";
        send({ error: aborted ? "Timed out while pulling the model." : err.message });
    } finally {
        clearTimeout(timer);
        res.off("close", onClose);
        if (canWrite()) res.end();
    }
}

app.post("/api/models/pull", async (req, res) => {
    const { model, stream } = req.body || {};
    if (!model || typeof model !== "string" || !model.trim()) {
        return res.status(400).json({ error: "Model name is required." });
    }
    if (model.length > 200) {
        return res.status(400).json({ error: "Model name is too long." });
    }

    if (stream === true) {
        return streamOllamaPull(req, res, model.trim());
    }

    try {
        const pullRes = await fetchOllama("/api/pull", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: model.trim(), stream: false })
        }, OLLAMA_PULL_TIMEOUT_MS);

        if (!pullRes.ok) {
            const errText = await pullRes.text();
            throw new Error(errText);
        }

        const pullData = await pullRes.json();
        res.json({ success: true, status: pullData.status || "success" });
    } catch (err) {
        const timedOut = err.name === "AbortError";
        res.status(500).json({
            error: timedOut
                ? `Timed out while pulling model '${model}'. Check your connection and try again.`
                : `Failed to pull model '${model}': ${err.message}`
        });
    }
});

// =========================================================================
// API: Embeddings proxy (document search / RAG)
// =========================================================================
app.post("/api/embed", async (req, res) => {
    const { text, model: clientModel } = req.body || {};
    const inputs = Array.isArray(text) ? text : (typeof text === "string" ? [text] : null);

    if (!inputs || inputs.length === 0) {
        return res.status(400).json({ error: "Text is required." });
    }
    if (inputs.length > 32) {
        return res.status(400).json({ error: "At most 32 texts per request." });
    }
    if (inputs.some(item => typeof item !== "string" || !item.trim())) {
        return res.status(400).json({ error: "Each text must be a non-empty string." });
    }
    if (inputs.some(item => item.length > 32000)) {
        return res.status(400).json({ error: "Each text is too long (max 32,000 characters)." });
    }
    if (clientModel !== undefined && (typeof clientModel !== "string" || clientModel.length > 200)) {
        return res.status(400).json({ error: "Model must be a short string." });
    }

    const embedModel = (clientModel && clientModel.trim()) || DEFAULT_MODEL;

    try {
        const ollamaRes = await fetchOllama("/api/embed", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model: embedModel, input: inputs })
        });

        if (!ollamaRes.ok) {
            const errText = await ollamaRes.text();
            return res.status(502).json({ error: `Ollama error (${ollamaRes.status}): ${errText.slice(0, 300)}` });
        }

        const data = await ollamaRes.json();
        res.json({ model: embedModel, embeddings: Array.isArray(data.embeddings) ? data.embeddings : [] });
    } catch (err) {
        const aborted = err.name === "AbortError";
        res.status(503).json({
            error: aborted
                ? `Ollama did not respond within ${Math.round(OLLAMA_TIMEOUT_MS / 1000)}s.`
                : `Cannot connect to Ollama at ${OLLAMA_BASE_URL}. Start it with: ollama serve`
        });
    }
});

// =========================================================================
// API: Chat endpoint - Predefined answer lookup + Ollama AI generation
// =========================================================================
app.post("/api/chat", async (req, res) => {
    const { message, messages, history, model: clientModel, stream, options: clientOptions, images, tools } = req.body || {};

    if (messages !== undefined && !Array.isArray(messages)) {
        return res.status(400).json({ error: "Messages must be an array." });
    }
    const hasMessages = Array.isArray(messages) && messages.length > 0;
    if (!hasMessages && (!message || typeof message !== "string" || !message.trim())) {
        return res.status(400).json({ error: "A message is required." });
    }
    if (typeof message === "string" && message.length > 32000) {
        return res.status(400).json({ error: "Message is too long (max 32,000 characters)." });
    }
    if (history !== undefined && !Array.isArray(history)) {
        return res.status(400).json({ error: "History must be an array." });
    }
    if (clientModel !== undefined && typeof clientModel !== "string") {
        return res.status(400).json({ error: "Model must be a string." });
    }
    if (typeof clientModel === "string" && clientModel.length > 200) {
        return res.status(400).json({ error: "Model name is too long." });
    }

    // Optional images for vision models: base64 strings (data URLs accepted).
    let imagePayload = [];
    if (images !== undefined) {
        if (!Array.isArray(images)) {
            return res.status(400).json({ error: "Images must be an array." });
        }
        if (images.length > 4) {
            return res.status(400).json({ error: "At most 4 images per message." });
        }
        for (const image of images) {
            if (typeof image !== "string" || !image) {
                return res.status(400).json({ error: "Each image must be a base64 string." });
            }
            if (image.length > 2000000) {
                return res.status(400).json({ error: "Each image is too large (max ~1.5 MB)." });
            }
        }
        // Ollama expects raw base64, not a data: URL prefix.
        imagePayload = images.map((image) => {
            const comma = image.indexOf(",");
            return image.startsWith("data:") && comma !== -1 ? image.slice(comma + 1) : image;
        });
    }

    // Optional tool definitions (Ollama/OpenAI function-calling format).
    let toolsPayload = [];
    if (tools !== undefined) {
        if (!Array.isArray(tools)) {
            return res.status(400).json({ error: "Tools must be an array." });
        }
        if (tools.length > 20) {
            return res.status(400).json({ error: "At most 20 tools." });
        }
        if (JSON.stringify(tools).length > 100000) {
            return res.status(400).json({ error: "Tool definitions are too large." });
        }
        toolsPayload = tools;
    }

    const chatOptions = {};
    if (clientOptions !== undefined) {
        if (typeof clientOptions !== "object" || clientOptions === null) {
            return res.status(400).json({ error: "Options must be an object." });
        }
        const { temperature, topP, numCtx } = clientOptions;
        if (temperature !== undefined) {
            const value = Number(temperature);
            if (!Number.isFinite(value) || value < 0 || value > 2) return res.status(400).json({ error: "Temperature must be between 0 and 2." });
            chatOptions.temperature = value;
        }
        if (topP !== undefined) {
            const value = Number(topP);
            if (!Number.isFinite(value) || value < 0 || value > 1) return res.status(400).json({ error: "Top P must be between 0 and 1." });
            chatOptions.topP = value;
        }
        if (numCtx !== undefined) {
            const value = Number(numCtx);
            if (!Number.isInteger(value) || value < 512 || value > 131072) return res.status(400).json({ error: "Context must be an integer between 512 and 131072." });
            chatOptions.numCtx = value;
        }
    }

    const trimmedMsg = typeof message === "string" ? message.trim() : "";

    // 1. Check for predefined instant answer first
    const predefinedReply = trimmedMsg ? findPredefinedAnswer(trimmedMsg) : null;
    if (predefinedReply) {
        return res.json({
            response: predefinedReply,
            model: "Predefined Knowledge Base",
            isPredefined: true
        });
    }

    // 2. Fall back to local Ollama AI model
    const activeModel = (clientModel && clientModel.trim()) || DEFAULT_MODEL;

    const ollamaMessages = hasMessages
        ? [{ role: "system", content: buildSystemPrompt(activeModel) }, ...sanitizeChatMessages(messages)]
        : buildOllamaMessages(history, trimmedMsg, activeModel, imagePayload);

    // 2a. Stream tokens to the browser when the client asks for it.
    if (stream === true) {
        return streamOllamaChat(req, res, activeModel, ollamaMessages, chatOptions, toolsPayload);
    }

    try {
        const { text, toolCalls } = await ollamaChat(activeModel, ollamaMessages, chatOptions, toolsPayload);

        res.json({
            response: text,
            model: activeModel,
            isPredefined: false,
            ...(toolCalls.length ? { tool_calls: toolCalls } : {})
        });
    } catch (error) {
        console.error("Ollama API Error:", error);

        let userFriendlyError = "Sorry, there was an error processing your request. Please try again.";
        const errMsg = error.message || "";
        const errCode = error.cause?.code || error.code || "";

        if (error.name === "AbortError") {
            userFriendlyError = `Ollama did not respond within ${Math.round(OLLAMA_TIMEOUT_MS / 1000)}s. It may be loading a large model. Try again or pick a smaller model.`;
        } else if (errCode === "ECONNREFUSED" || errCode === "ENOTFOUND" || errMsg.includes("ECONNREFUSED") || errMsg.includes("fetch failed")) {
            userFriendlyError = `Cannot connect to Ollama at ${OLLAMA_BASE_URL}. Please start Ollama with: ollama serve`;
        } else if (errMsg.includes("not found") || errMsg.includes("does not exist")) {
            userFriendlyError = `Model '${activeModel}' is not installed. Download it first with: ollama pull ${activeModel}`;
        } else if (errMsg.includes("out of memory")) {
            userFriendlyError = `Not enough system memory for '${activeModel}'. Try a smaller model like 'llama3.2' or 'gemma2:2b'.`;
        }

        res.status(500).json({
            error: userFriendlyError,
            details: process.env.NODE_ENV === "development" ? errMsg : undefined
        });
    }
});

// =========================================================================
// API: Model details + delete
// =========================================================================
app.post("/api/models/show", async (req, res) => {
    const { model } = req.body || {};
    if (!model || typeof model !== "string") {
        return res.status(400).json({ error: "Model name is required." });
    }
    try {
        const showRes = await fetchOllama("/api/show", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: model })
        }, OLLAMA_STATUS_TIMEOUT_MS);
        if (!showRes.ok) throw new Error(await showRes.text());
        const data = await showRes.json();
        res.json({
            model,
            family: data.details?.family || "",
            parameterSize: data.details?.parameter_size || "",
            quantization: data.details?.quantization_level || "",
            capabilities: Array.isArray(data.capabilities) ? data.capabilities : []
        });
    } catch (err) {
        res.status(500).json({ error: `Could not read model details: ${err.message}` });
    }
});

app.post("/api/models/delete", async (req, res) => {
    const { model } = req.body || {};
    if (!model || typeof model !== "string") {
        return res.status(400).json({ error: "Model name is required." });
    }
    try {
        const delRes = await fetchOllama("/api/delete", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: model })
        }, OLLAMA_STATUS_TIMEOUT_MS);
        if (!delRes.ok) throw new Error(await delRes.text());
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: `Could not delete model: ${err.message}` });
    }
});

// =========================================================================
// API 404 + error handling (JSON, never an HTML error page)
// =========================================================================
app.use("/api", (req, res) => {
    res.status(404).json({ error: "API route not found." });
});

app.use((err, req, res, next) => {
    console.error("Server error:", err);
    if (res.headersSent) return next(err);
    const status = err.status || err.statusCode || 500;
    res.status(status).json({
        error: process.env.NODE_ENV === "development" ? err.message : "Internal server error."
    });
});

// Fail fast on invalid configuration.
function validateConfig() {
    const errors = [];
    if (!/^https?:\/\//i.test(OLLAMA_BASE_URL)) errors.push("OLLAMA_URL must start with http:// or https://");
    const portNum = Number(port);
    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) errors.push("PORT must be an integer between 1 and 65535");
    if (!Number.isFinite(OLLAMA_TIMEOUT_MS) || OLLAMA_TIMEOUT_MS <= 0) errors.push("OLLAMA_TIMEOUT_MS must be a positive number");
    if (!Number.isFinite(RATE_LIMIT_MAX) || RATE_LIMIT_MAX <= 0) errors.push("RATE_LIMIT_MAX must be a positive number");
    if (errors.length) {
        console.error("Invalid configuration:\n- " + errors.join("\n- "));
        process.exit(1);
    }
}

// Start the server
if (require.main === module) {
    validateConfig();
    app.listen(port, host, () => {
        console.log(`===============================================`);
        console.log(`🧠 Manav A.I. — Local AI Assistant Server`);
        console.log(`🚀 Running at: http://${host}:${port}`);
        console.log(`🦙 Ollama URL: ${OLLAMA_BASE_URL}`);
        console.log(`📦 Default Model: ${DEFAULT_MODEL}`);
        console.log(`📚 Predefined Q&A Loaded: ${predefinedFAQ.length} topics`);
        console.log(`🔒 CORS origins: ${CORS_ORIGINS.join(", ")}`);
        console.log(`===============================================`);
    });
}

module.exports = app;
