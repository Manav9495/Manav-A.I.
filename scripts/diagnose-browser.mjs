import { spawn } from 'child_process';
import fs from 'fs';

async function main() {
  const chromeProc = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
    '--headless=new',
    '--remote-debugging-port=9333',
    '--disable-gpu-sandbox',
    '--no-sandbox',
    '--window-size=1440,900',
    '--user-data-dir=/tmp/chrome-test-profile-4'
  ]);

  let wsUrl = null;
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 200));
    try {
      const res = await fetch('http://127.0.0.1:9333/json/version');
      const data = await res.json();
      wsUrl = data.webSocketDebuggerUrl;
      if (wsUrl) break;
    } catch {
      // Endpoint not ready yet; retry below.
    }
  }

  if (!wsUrl) {
    console.error('Could not connect to Chrome DevTools endpoint');
    chromeProc.kill();
    return;
  }

  const ws = new WebSocket(wsUrl);
  await new Promise(resolve => ws.onopen = resolve);

  let msgId = 1;
  const callbacks = new Map();
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && callbacks.has(msg.id)) {
      callbacks.get(msg.id)(msg.result);
      callbacks.delete(msg.id);
    }
  };

  function send(method, params = {}) {
    const id = msgId++;
    return new Promise(resolve => {
      callbacks.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });

  function sendSession(method, params = {}) {
    const id = msgId++;
    return new Promise(resolve => {
      callbacks.set(id, resolve);
      ws.send(JSON.stringify({ id, sessionId, method, params }));
    });
  }

  await sendSession('Runtime.enable');
  await sendSession('Page.enable');
  await sendSession('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  async function testPage(url, shotPath) {
    console.log(`\n================ Testing: ${url} ================`);
    await sendSession('Page.navigate', { url });
    await new Promise(r => setTimeout(r, 2500));

    const evalResult = await sendSession('Runtime.evaluate', {
      expression: `
        (() => {
          const bg = document.getElementById('cs-lightfall-bg');
          const content = document.querySelector('.cs-content');
          const heroWrap = document.querySelector('.cs-showcase-wrap') || document.querySelector('.cs-glass-card');

          const getInfo = (el) => {
            if (!el) return null;
            const cs = window.getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            return {
              zIndex: cs.zIndex,
              position: cs.position,
              opacity: cs.opacity,
              width: rect.width,
              height: rect.height,
              top: rect.top,
              left: rect.left
            };
          };

          return {
            bg: getInfo(bg),
            content: getInfo(content),
            heroWrap: getInfo(heroWrap)
          };
        })()
      `,
      returnByValue: true
    });

    console.log('Diagnostics:', JSON.stringify(evalResult.result.value, null, 2));

    const shot = await sendSession('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(shotPath, Buffer.from(shot.data, 'base64'));
    console.log(`Screenshot saved to: ${shotPath}`);
  }

  await testPage('http://localhost:5500/case-study/ayushi-elevators.html', '/tmp/ayushi-verified.png');
  await testPage('http://localhost:5500/case-study/ui-foundations.html', '/tmp/ui-foundations-verified.png');
  await testPage('http://localhost:5500/index.html', '/tmp/index-verified.png');

  ws.close();
  chromeProc.kill();
  process.exit(0);
}

main().catch(console.error);
