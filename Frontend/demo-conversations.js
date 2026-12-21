/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/**
 * Example conversations used to demonstrate Manav A.I. across different
 * kinds of requests. They are seeded only when there is no saved history,
 * and can be reloaded from Settings > Conversation Data.
 */
(function () {
    const md = (...lines) => lines.join('\n');
    const iso = (daysAgo, minutes = 0) =>
        new Date(Date.now() - daysAgo * 86400000 - minutes * 60000).toISOString();

    window.MANAV_DEMO_CONVERSATIONS = [
        {
            id: 'demo_how_built',
            title: 'How Manav A.I. was built',
            createdAt: iso(6),
            messages: [
                {
                    role: 'user',
                    text: 'How did you build this app? What is the architecture?',
                    timestamp: iso(6, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'Manav A.I. is a small full-stack app with three layers:',
                        '',
                        '- **Frontend** - vanilla HTML/CSS/JS, no framework and no build step. `app.js` owns the state (conversations, selected model, connection status) and renders the messages.',
                        '- **Backend** - Node.js + Express. It serves the UI and exposes `/api/status`, `/api/chat`, `/api/models/pull` and the static root.',
                        '- **Model layer** - Ollama on `localhost:11434`. The backend proxies `/api/chat`, so the browser never talks to Ollama directly.',
                        '',
                        'A few design decisions:',
                        '',
                        '1. **Local-first** - conversations live in IndexedDB on this device; nothing is persisted server-side.',
                        '2. **Streaming** - `/api/chat` forwards Ollama\'s token stream as SSE, so replies appear as they are generated.',
                        '3. **Honest state** - a 2.5 s heartbeat checks both the server and Ollama, and the UI shows green/amber/red instead of failing silently.',
                        '4. **Model management** - the model list comes from `/api/tags`, and pulls stream progress from `/api/pull`.',
                        '',
                        'A small FAQ layer answers a few common questions in-process before any model call.'
                    ),
                    timestamp: iso(6, 2)
                }
            ]
        },
        {
            id: 'demo_debounce',
            title: 'Write a debounce function',
            createdAt: iso(5),
            messages: [
                {
                    role: 'user',
                    text: 'Write a reusable debounce function in JavaScript and explain when to use it.',
                    timestamp: iso(5, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'Here is a small, reusable debounce:',
                        '',
                        '```javascript',
                        'function debounce(fn, wait = 300) {',
                        '  let timer;',
                        '  return function (...args) {',
                        '    clearTimeout(timer);',
                        '    timer = setTimeout(() => fn.apply(this, args), wait);',
                        '  };',
                        '}',
                        '',
                        '// usage',
                        'const onSearch = debounce((query) => console.log(query), 400);',
                        '```',
                        '',
                        '**When to use it:** search inputs, resize handlers, autosave - anything that fires faster than you need to react.',
                        '',
                        '**When not to:** work that must run for every event (analytics, keystrokes in a game loop), or when the first call must run immediately - add a `leading` option for that.'
                    ),
                    timestamp: iso(5, 2)
                }
            ]
        },
        {
            id: 'demo_rag',
            title: 'RAG vs fine-tuning',
            createdAt: iso(4),
            messages: [
                {
                    role: 'user',
                    text: 'Explain RAG vs fine-tuning. When should I use each?',
                    timestamp: iso(4, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'Short version: **RAG changes what the model can see; fine-tuning changes how the model behaves.**',
                        '',
                        '**RAG (retrieval-augmented generation)**',
                        '- At answer time, search a knowledge base and put the best passages in the prompt.',
                        '- Best for facts that change often, private documents and citations.',
                        '- The model itself is unchanged.',
                        '',
                        '**Fine-tuning**',
                        '- Train the model further on examples of the behavior you want.',
                        '- Best for tone, formats or a narrow task - not for fresh facts.',
                        '- Needs a dataset and compute; updating knowledge means retraining.',
                        '',
                        '**Rule of thumb:** RAG for "knows about my data", fine-tuning for "does this task in my style". Many products use both.'
                    ),
                    timestamp: iso(4, 2)
                }
            ]
        },
        {
            id: 'demo_debug',
            title: 'Debug an Express 500',
            createdAt: iso(3),
            messages: [
                {
                    role: 'user',
                    text: 'My Express route returns 500 after deploying. It works locally. Where do I look?',
                    timestamp: iso(3, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'Work from the outside in, and reproduce with the production environment:',
                        '',
                        '1. **Read the actual error** - check the server logs, not just the browser. A 500 usually hides a stack trace there.',
                        '2. **Compare environments** - Node version, env vars and case-sensitive paths. `require("./routes/Chat")` works on macOS and fails on Linux.',
                        '3. **Check the request body** - an empty JSON body can throw. Guard it:',
                        '',
                        '```javascript',
                        'app.use(express.json());',
                        'app.post("/api/chat", (req, res) => {',
                        '  const { message } = req.body || {};',
                        '  if (typeof message !== "string" || !message.trim()) {',
                        '    return res.status(400).json({ error: "message is required" });',
                        '  }',
                        '  // ...',
                        '});',
                        '```',
                        '',
                        '4. **Check the outbound fetch** - an unreachable upstream usually surfaces as `fetch failed`, with the real code in `error.cause.code` (e.g. `ECONNREFUSED`). Log the cause, not just the message.',
                        '5. **Return JSON errors** - add an error handler so the client gets a message instead of an HTML page.',
                        '',
                        'If you paste the stack trace, I can narrow it down.'
                    ),
                    timestamp: iso(3, 2)
                }
            ]
        },
        {
            id: 'demo_email',
            title: 'Draft an interview follow-up',
            createdAt: iso(2),
            messages: [
                {
                    role: 'user',
                    text: 'Draft a polite, confident follow-up email after a job interview.',
                    timestamp: iso(2, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'Here is a short, confident follow-up:',
                        '',
                        '**Subject:** Following up on the [Role] interview',
                        '',
                        'Hi [Name],',
                        '',
                        'Thank you again for the conversation on [day]. I enjoyed digging into [specific topic] - it made the team\'s approach to [problem] much clearer.',
                        '',
                        'I have been thinking about [question from the interview] and put together a short note on how I would approach it: [one line or link].',
                        '',
                        'I am very interested in the role and happy to share more detail if helpful. Is there anything else you need from me?',
                        '',
                        'Best,',
                        'Manav',
                        '',
                        '**Why it works:** one specific reference (not "thanks for your time"), one new contribution, one clear next step. I can make it warmer or shorter if you like.'
                    ),
                    timestamp: iso(2, 2)
                }
            ]
        },
        {
            id: 'demo_sql',
            title: 'Top customers SQL query',
            createdAt: iso(1),
            messages: [
                {
                    role: 'user',
                    text: 'Write a SQL query that lists the top 5 customers by revenue from orders and customers tables.',
                    timestamp: iso(1, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'Assuming `customers(id, name)` and `orders(id, customer_id, total)`:',
                        '',
                        '```sql',
                        'SELECT c.id, c.name, SUM(o.total) AS revenue',
                        'FROM customers c',
                        'JOIN orders o ON o.customer_id = c.id',
                        'GROUP BY c.id, c.name',
                        'ORDER BY revenue DESC',
                        'LIMIT 5;',
                        '```',
                        '',
                        'Notes:',
                        '- `JOIN` (not `LEFT JOIN`) intentionally drops customers with no orders; use `LEFT JOIN` if you want them at 0.',
                        '- `SUM` returns `NULL` for no rows - wrap it in `COALESCE(SUM(o.total), 0)` when using `LEFT JOIN`.',
                        '- Add an index on `orders(customer_id)` for larger tables.'
                    ),
                    timestamp: iso(1, 2)
                }
            ]
        },
        {
            id: 'demo_pricing',
            title: 'Design a pricing section',
            createdAt: iso(0),
            messages: [
                {
                    role: 'user',
                    text: 'I am designing a pricing section for a SaaS landing page. Give me a structure and what to avoid.',
                    timestamp: iso(0, 3)
                },
                {
                    role: 'model',
                    text: md(
                        '**Structure that works**',
                        '',
                        '1. **One headline + billing toggle** - "Simple pricing" with monthly/annual, and the saving stated plainly ("2 months free").',
                        '2. **Three tiers, one recommended** - a free/starter, a main tier, and an upper tier. Only one gets the "Most popular" treatment.',
                        '3. **Price is the loudest number** - plan name small, price large, one short line of who it is for, then the CTA.',
                        '4. **Short feature list per tier** - 4 to 6 lines, same order across tiers, with a full comparison table below.',
                        '5. **FAQ + a human fallback** - billing questions and "talk to us" under the cards.',
                        '',
                        '**Hierarchy tips**',
                        '- Keep the CTA identical in style across tiers; the recommended tier gets the accent, not a bigger button.',
                        '- Put the differentiator first in each feature list, not "Everything in Starter, plus...".',
                        '- On mobile, stack cards with the recommended one first; never hide the price.',
                        '',
                        '**What to avoid**',
                        '- 5+ tiers, fake countdowns or crossed-out prices that were never charged.',
                        '- "Contact us" on every tier - it hides the price and adds friction.',
                        '- A toggle that does not clearly say whether the price is monthly or annual.',
                        '- Marking three tiers "popular".',
                        '- Conveying the recommended plan by color alone (add a label for screen readers).',
                        '',
                        'If you share your current copy or a screenshot description, I can critique the exact hierarchy.'
                    ),
                    timestamp: iso(0, 2)
                }
            ]
        },
        {
            id: 'demo_contrast',
            title: 'Check a color palette for contrast',
            createdAt: iso(0),
            messages: [
                {
                    role: 'user',
                    text: 'My app uses #ff5757 text on #050505, and #a0a0a0 on #0f0f10. Is that accessible?',
                    timestamp: iso(0, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'Using WCAG contrast ratios:',
                        '',
                        '- **#ff5757 on #050505 = 6.55:1** - passes AA for normal text (4.5:1) and AAA for large text.',
                        '- **#a0a0a0 on #0f0f10 = 7.33:1** - passes AA and AAA for normal text.',
                        '',
                        'So both of those pairs are fine. Two things to watch:',
                        '',
                        '1. **White text on #ff5757 is only 3.11:1** - that fails AA for normal-size body text. It is acceptable for large bold text or as a non-text UI accent (3:1), but not for a chat bubble. Darken the red surface or use dark text on it.',
                        '2. **Muted greys drift below AA**: #686868 on #050505 is 3.66:1. If you use a grey for captions or placeholders, keep it at #8a8a8a or lighter on dark surfaces.',
                        '',
                        'Also check the same pair in the opposite direction (light surface, dark text) - contrast is symmetric, but the surrounding surface often changes between themes.'
                    ),
                    timestamp: iso(0, 2)
                }
            ]
        },
        {
            id: 'demo_tokens',
            title: 'Design tokens for a chat UI',
            createdAt: iso(0),
            messages: [
                {
                    role: 'user',
                    text: 'Help me define design tokens for a chat interface.',
                    timestamp: iso(0, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'Start with a small semantic set - name tokens by role, not by color:',
                        '',
                        '```css',
                        ':root {',
                        '  /* surfaces */',
                        '  --surface-base: #050505;',
                        '  --surface-raised: #0f0f10;',
                        '  --surface-hover: #1c1c22;',
                        '',
                        '  /* text roles */',
                        '  --text-primary: #ffffff;',
                        '  --text-secondary: #a0a0a0;',
                        '  --text-muted: #8a8a8a;',
                        '',
                        '  /* signal */',
                        '  --accent: #ff5757;',
                        '  --success: #10b981;',
                        '  --warning: #f59e0b;',
                        '',
                        '  /* shape + rhythm */',
                        '  --radius-sm: 8px;',
                        '  --radius-md: 14px;',
                        '  --radius-lg: 18px;',
                        '  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;',
                        '}',
                        '```',
                        '',
                        'Then layer component tokens on top: `--bubble-user-bg`, `--bubble-bot-bg`, `--composer-bg`, `--code-bg`. A component should reference component tokens, never raw hex values.',
                        '',
                        'Two rules that keep it maintainable:',
                        '1. **No literal colors outside the token block** - if a value appears twice, it becomes a token.',
                        '2. **Every token has a text pair that passes 4.5:1** on its surface; test the pairs, not just the palette.'
                    ),
                    timestamp: iso(0, 2)
                }
            ]
        },
        {
            id: 'demo_express',
            title: 'Build an Express endpoint',
            createdAt: iso(0),
            messages: [
                {
                    role: 'user',
                    text: 'Build a small Express endpoint that accepts a message and returns a JSON reply, with validation.',
                    timestamp: iso(0, 3)
                },
                {
                    role: 'model',
                    text: md(
                        '```javascript',
                        'const express = require("express");',
                        'const app = express();',
                        'app.use(express.json({ limit: "1mb" }));',
                        '',
                        'app.post("/api/echo", (req, res) => {',
                        '  const { message } = req.body || {};',
                        '  if (typeof message !== "string" || !message.trim()) {',
                        '    return res.status(400).json({ error: "message is required" });',
                        '  }',
                        '  res.json({ reply: message.trim() });',
                        '});',
                        '',
                        '// JSON 404 for unknown API routes',
                        'app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));',
                        '',
                        '// Final error handler',
                        'app.use((err, req, res, next) => {',
                        '  console.error(err);',
                        '  res.status(500).json({ error: "Internal server error" });',
                        '});',
                        '',
                        'app.listen(3000, "127.0.0.1", () => console.log("http://127.0.0.1:3000"));',
                        '```',
                        '',
                        '**Why each piece matters:**',
                        '- `express.json()` with a limit keeps a huge body from exhausting memory.',
                        '- Validate `typeof` and trim before using the value; never trust `req.body`.',
                        '- Return JSON for both errors and unknown routes so the client never receives an HTML error page.',
                        '- Bind to `127.0.0.1` unless you have authentication in front.'
                    ),
                    timestamp: iso(0, 2)
                }
            ]
        },
        {
            id: 'demo_onboarding',
            title: 'Improve onboarding copy',
            createdAt: iso(0),
            messages: [
                {
                    role: 'user',
                    text: 'Rewrite this onboarding copy to be clearer: "Welcome to our app! Get started by exploring the dashboard where you can do many things."',
                    timestamp: iso(0, 3)
                },
                {
                    role: 'model',
                    text: md(
                        '**Rewrite**',
                        '',
                        '> Your workspace is ready. Start with one of these: import your data, create your first project, or invite a teammate. Everything else lives in the sidebar.',
                        '',
                        '**Why it is better**',
                        '- It names the next action instead of "exploring".',
                        '- "many things" becomes three concrete choices.',
                        '- It tells people where the rest lives, so they do not feel lost after the first step.',
                        '',
                        'If you want a shorter version: "Your workspace is ready. Pick a first step: import data · new project · invite a teammate."'
                    ),
                    timestamp: iso(0, 2)
                }
            ]
        },
        {
            id: 'demo_prism_vs_tunnel',
            title: 'Prism or LightTunnel for a hero?',
            createdAt: iso(0),
            messages: [
                {
                    role: 'user',
                    text: 'I have two React Bits backdrops available, Prism and LightTunnel. Which should I use for a product hero?',
                    timestamp: iso(0, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'They have different jobs, so pick by how much attention the background should take:',
                        '',
                        '- **Prism** - a slow red/wine WebGL2 light with a glass-stage clip reveal, a gradient fallback, pointer tilt and reduced-motion behaviour. It breathes rather than moves. Best when the hero carries a headline, a form or a product screenshot and the backdrop should stay atmospheric.',
                        '- **LightTunnel** - a swirling fibre-optic tunnel with comet pulses, cursor steering and a click surge. It is high-motion and wants to be the moment. Best for an intro/launch frame or a showcase hero with very little text.',
                        '',
                        '**Decision rule:**',
                        '1. Hero has a form or a dense screenshot -> Prism (or a static gradient).',
                        '2. Hero is a short statement with one CTA -> LightTunnel in a framed stage.',
                        '3. Long page with lots of text -> Prism, and keep it below the content.',
                        '',
                        'Both need the same guardrails: mount once, put the canvas behind content with `aria-hidden="true"`, provide a gradient fallback when WebGL2 is unavailable, and respect `prefers-reduced-motion`. Never stack two WebGL backdrops on one page.',
                        '',
                        'Licensing: React Bits components are MIT + Commons Clause 1.0 - keep the upstream notice when you copy or adapt them.'
                    ),
                    timestamp: iso(0, 2)
                }
            ]
        },
        {
            id: 'demo_light_tunnel',
            title: 'Wire LightTunnel into a hero',
            createdAt: iso(0),
            messages: [
                {
                    role: 'user',
                    text: 'Show me how to integrate the LightTunnel skill into a hero section without hurting performance.',
                    timestamp: iso(0, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'The skill installs the React Bits component with:',
                        '',
                        '```bash',
                        'npx shadcn@latest add @react-bits/LightTunnel-JS-CSS',
                        '```',
                        '',
                        'Then keep the canvas strictly behind the content:',
                        '',
                        '```html',
                        '<section class="hero">',
                        '  <div class="hero-backdrop" id="hero-backdrop" aria-hidden="true"></div>',
                        '  <div class="hero-content">...</div>',
                        '</section>',
                        '```',
                        '',
                        '```css',
                        '.hero { position: relative; isolation: isolate; overflow: clip; }',
                        '.hero-backdrop { position: absolute; inset: 0; z-index: -1; }',
                        '.hero-content { position: relative; }',
                        '```',
                        '',
                        '**Performance guardrails**',
                        '1. Initialise lazily with `IntersectionObserver`, not on page load.',
                        '2. Pause when the tab is hidden (`visibilitychange`) and on `pagehide`.',
                        '3. Cap the device pixel ratio at 1.5-2; do not render at 3x on a phone.',
                        '4. Respect reduced motion - show a static gradient instead.',
                        '5. Tear it down on route change so you never mount twice.',
                        '6. Keep text off the brightest part of the tunnel; test contrast over the live canvas.',
                        '',
                        'The exact props and init signature live in the skill\'s `references/light-tunnel.js`; read that rather than guessing option names.'
                    ),
                    timestamp: iso(0, 2)
                }
            ]
        },
        {
            id: 'demo_unslop',
            title: 'Polish an AI-looking dashboard',
            createdAt: iso(0),
            messages: [
                {
                    role: 'user',
                    text: 'My dashboard looks AI-generated. How should I polish it?',
                    timestamp: iso(0, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'Work in the Unslop order - it is ordered because each pass changes how the next one reads:',
                        '',
                        '1. **Spacing** - put everything on a 4px grid. Same thing, same size: equal row heights, equal card padding. Space inside a group smaller than between groups.',
                        '2. **Color** - one tinted neutral ramp, three text roles (primary, secondary, muted), one accent used rarely. Remove hue gradients, glows and colored shadows from the chrome.',
                        '3. **Icons** - one set, one size (16 or 18), one stroke. No emoji as icons. Icon boxes align so labels line up.',
                        '4. **Copy** - say what the product does for whom. No "supercharge", "seamless" or "unlock". No exclamation marks in UI text. Labels short.',
                        '5. **Type** - a few sizes from a scale, two weights. Hierarchy from size and color, not from 800-weight headings. Sentence case everywhere.',
                        '6. **Layout** - keep sections and order; fix proportions. App screens fill the viewport with a 240-280px sidebar, never a narrow centered column.',
                        '7. **Details** - nested radii add up, one primary button style, counts as quiet muted text instead of glowing pills.',
                        '8. **Visuals** - keep one real moment (a chart, a rendered object, a product preview). Delete decorative blobs, orbs and floating cubes.',
                        '9. **Motion** - remove looping pulses and shimmer; keep feedback only (hover color, press scale, menu fade). Name the properties you transition.',
                        '',
                        'Before any of that, write five lines: product, character, world, moments, signature. If the result would fit any other product, push the direction harder.'
                    ),
                    timestamp: iso(0, 2)
                }
            ]
        },
        {
            id: 'demo_message_layout',
            title: 'Design a chat message layout',
            createdAt: iso(0),
            messages: [
                {
                    role: 'user',
                    text: 'Design a message layout for a chat app that renders code well.',
                    timestamp: iso(0, 3)
                },
                {
                    role: 'model',
                    text: md(
                        '**Bubbles**',
                        '- User: right-aligned, max-width 70-80%, solid accent, short text only.',
                        '- Assistant: left-aligned with a 28-32px avatar, max-width 80%, neutral surface with a hairline border.',
                        '- Keep the same vertical rhythm between rows (16-24px); do not let code blocks collapse the gap.',
                        '',
                        '**Code inside a bubble**',
                        '- Give it its own block: header with the language label and a copy button, body with horizontal scroll.',
                        '- Monospace 13-14px, line-height 1.5, no wrapping - preserve indentation.',
                        '- Escape the code before rendering it. Never interpolate model output into HTML.',
                        '- Keep the bubble padding off the code block edges so the code can use the full width.',
                        '',
                        '**Metadata**',
                        '- Timestamps and token counts are quiet, muted and secondary - not pills.',
                        '- Put actions (copy, retry) below the bubble, not inside the text.',
                        '',
                        '**Mobile**',
                        '- Bubbles go to ~90% width; avatar can drop; code stays scrollable rather than shrinking the font.',
                        '',
                        '**Accessibility**',
                        '- The thread is `aria-live="polite"`, but only announce completed messages, not every token.',
                        '- Copy buttons need accessible names; code needs a visible focus ring and a contrast-checked palette.'
                    ),
                    timestamp: iso(0, 2)
                }
            ]
        },
        {
            id: 'demo_loading_state',
            title: 'Design a loading state for chat',
            createdAt: iso(0),
            messages: [
                {
                    role: 'user',
                    text: 'Design a loading state for a local chat app that sometimes takes 10+ seconds.',
                    timestamp: iso(0, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'Match the feedback to the wait:',
                        '',
                        '- **Under ~300ms** - show nothing. A flash of a spinner is worse than a pause.',
                        '- **300ms to 2s** - a typing indicator inside the assistant bubble, plus a Stop action.',
                        '- **Over 2s** - add a real status line: "loading llama3.1", "thinking", "generating". People tolerate a wait they understand.',
                        '- **Streaming** - the best progress indicator is the answer itself. Render tokens as they arrive and keep Stop visible.',
                        '',
                        '**Never** cover the whole app with a blocking spinner, and never fake progress percentages.',
                        '',
                        '**Skeleton vs loader** - use a skeleton for the history list or settings, not for the reply. The reply is unknown, so a typing state is honest.',
                        '',
                        '**Handoff** - the loader should become the content, not disappear into a different layout. Keep the bubble in place as text arrives.',
                        '',
                        '**Accessibility** - `role="status"` with `aria-live="polite"` for the status text; do not move focus; give Stop a keyboard path (Escape works well); respect reduced motion with static dots.',
                        '',
                        'For a local model, the first token is the slow part (model load), then generation is fast. Saying which model is loading is more useful than a generic spinner.'
                    ),
                    timestamp: iso(0, 2)
                }
            ]
        },
        {
            id: 'demo_preship',
            title: 'Pre-ship engineering checklist',
            createdAt: iso(0),
            messages: [
                {
                    role: 'user',
                    text: 'Give me a pre-ship checklist for a small full-stack app.',
                    timestamp: iso(0, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'The Gravitas invariants, turned into concrete checks:',
                        '',
                        '**Before you edit**',
                        '- Read the target file, its callers and its tests. Do not act on assumed state.',
                        '- Declare the scope: the exact files you expect to change.',
                        '',
                        '**While building**',
                        '- No byte-identical retry after a failure - diagnose what changed first.',
                        '- If the scope grows, stop and re-plan rather than routing around it.',
                        '',
                        '**Before you say "done"**',
                        '- Evidence from *after* the last change: `node --check`, `npm test`, a real request to every endpoint.',
                        '- Run the UI at 1440, 768 and 390; check keyboard focus, contrast and reduced motion.',
                        '- `npm audit` and `git diff --check`.',
                        '- Every acceptance criterion has a validator - "it looks fine" is not one.',
                        '',
                        '**Report honestly**',
                        '- Say what you could not verify (no Ollama running, no device, no production env).',
                        '- Include the command output, not a summary you hope is true.',
                        '- Note the rollback path (revert the commit, restore the lockfile).'
                    ),
                    timestamp: iso(0, 2)
                }
            ]
        },
        {
            id: 'demo_license',
            title: 'Pick a license for a new app',
            createdAt: iso(0),
            messages: [
                {
                    role: 'user',
                    text: 'I am starting a personal AI chat app. Which license should I use?',
                    timestamp: iso(0, 3)
                },
                {
                    role: 'model',
                    text: md(
                        'For a personal web app, split rights by content type rather than picking one license for everything:',
                        '',
                        '- **Software code** -> PolyForm Noncommercial 1.0.0. People may run, copy and modify it noncommercially; commercial use needs your permission.',
                        '- **Documentation, prompts and skill instructions** -> CC BY-NC 4.0 (attribution, noncommercial).',
                        '- **UI/UX designs, screens, branding and creative direction** -> ManavPortfolio Proprietary License.',
                        '- **Original illustrations** -> CC BY-NC-ND 4.0.',
                        '- **Third-party skills, fonts and libraries** -> their original licenses; never relicense them.',
                        '',
                        'Files to ship: `LICENSE` (the primary license text), `LICENSES.md` (the content-type map), `NOTICE.md` (design assets + credits), `THIRD-PARTY-NOTICES.md` and `THIRD-PARTY-LICENSES.md`.',
                        '',
                        'Use this ownership line everywhere:',
                        '',
                        '`Copyright (c) 2026 Manav Tyagi · manavportfolio.in · contact@manavportfolio.in`',
                        '',
                        'Do not put MIT on your own work, and do not put an open license on client work - if someone paid for it, they own it.'
                    ),
                    timestamp: iso(0, 2)
                }
            ]
        }
    ];
})();
