// Controle mínimo do Chrome pelo DevTools Protocol, sem dependências (Node 22+ com WebSocket global).
// Uso: const browser = await launch(); const page = await browser.newPage(); ...; await browser.close();
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function launch({headless = true, extraArgs = []} = {}) {
  const exe = CANDIDATES.find(p => fs.existsSync(p));
  if (!exe) throw new Error('Chrome não encontrado; defina CHROME_PATH');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'consutec-cdp-'));
  const args = [
    // --no-sandbox: o isolamento interno do Chrome não abre dentro de alguns ambientes de agente/CI.
    `--user-data-dir=${profile}`, '--remote-debugging-pipe', '--no-sandbox', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--hide-scrollbars', '--mute-audio', '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
    '--allow-file-access-from-files', ...(headless ? ['--headless=new'] : []), ...extraArgs, 'about:blank',
  ];
  // Canal por pipe (fd 3 = comandos, fd 4 = respostas, mensagens terminadas em \0). Evita abrir
  // uma porta local de depuração, o que alguns ambientes isolados bloqueiam.
  const proc = spawn(exe, args, {stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe']});
  const toChrome = proc.stdio[3];
  const fromChrome = proc.stdio[4];
  let buffer = '';
  const ws = {
    send: text => toChrome.write(text + '\0'),
    close: () => { try { toChrome.end(); } catch {} },
    onmessage: null,
  };
  fromChrome.setEncoding('utf8');
  fromChrome.on('data', chunk => {
    buffer += chunk;
    let end;
    while ((end = buffer.indexOf('\0')) >= 0) {
      const text = buffer.slice(0, end);
      buffer = buffer.slice(end + 1);
      ws.onmessage?.({data: text});
    }
  });
  let id = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.onmessage = ({data}) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) {
      const {resolve, reject} = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else for (const l of listeners) l(msg);
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, {resolve, reject});
    ws.send(JSON.stringify({id: n, method, params, sessionId}));
  });
  const browser = {
    send,
    async newPage() {
      const {targetId} = await send('Target.createTarget', {url: 'about:blank'});
      const {sessionId} = await send('Target.attachToTarget', {targetId, flatten: true});
      return makePage({send: (m, p) => send(m, p, sessionId), sessionId, listeners, targetId, browserSend: send});
    },
    async close() {
      try { await Promise.race([send('Browser.close'), sleep(1500)]); } catch {}
      ws.close();
      await sleep(400);
      try { proc.kill(); } catch {}
      try { fs.rmSync(profile, {recursive: true, force: true}); } catch {}
    },
  };
  return browser;
}

async function makePage({send, sessionId, listeners, targetId, browserSend}) {
  // eslint-disable-next-line no-use-before-define
  const events = [];
  const waiters = [];
  const console_ = [];
  const requests = [];
  listeners.add(msg => {
    if (msg.sessionId !== sessionId) return;
    events.push(msg);
    if (msg.method === 'Runtime.consoleAPICalled') console_.push(msg.params.type + ': ' + msg.params.args.map(a => a.value ?? a.description).join(' '));
    if (msg.method === 'Runtime.exceptionThrown') console_.push('exception: ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
    if (msg.method === 'Network.requestWillBeSent') requests.push({id: msg.params.requestId, url: msg.params.request.url, method: msg.params.request.method});
    if (msg.method === 'Network.responseReceived') { const r = requests.find(x => x.id === msg.params.requestId); if (r) r.status = msg.params.response.status; }
    if (msg.method === 'Network.loadingFinished') { const r = requests.find(x => x.id === msg.params.requestId); if (r) r.bytes = msg.params.encodedDataLength; }
    if (msg.method === 'Network.loadingFailed') { const r = requests.find(x => x.id === msg.params.requestId); if (r) r.failed = msg.params.errorText; }
    for (const w of [...waiters]) if (w.method === msg.method) { waiters.splice(waiters.indexOf(w), 1); w.resolve(msg.params); }
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  const waitFor = (method, timeout = 15000) => new Promise((resolve, reject) => {
    const w = {method, resolve};
    waiters.push(w);
    setTimeout(() => { if (waiters.includes(w)) { waiters.splice(waiters.indexOf(w), 1); reject(new Error('timeout ' + method)); } }, timeout);
  });
  let currentDpr = 1;
  const page = {
    send, console: console_, requests,
    async viewport(width, height, {mobile = width < 700, dpr = 1, touch = mobile} = {}) {
      currentDpr = dpr;
      await send('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: dpr, mobile});
      await send('Emulation.setTouchEmulationEnabled', touch ? {enabled: true, maxTouchPoints: 5} : {enabled: false});
    },
    async media(features) { await send('Emulation.setEmulatedMedia', {features: Object.entries(features).map(([name, value]) => ({name, value}))}); },
    async disableJs(disabled = true) { await send('Emulation.setScriptExecutionDisabled', {value: disabled}); },
    async addInit(source) { await send('Page.addScriptToEvaluateOnNewDocument', {source}); },
    // Atende as requisições de `origin` com site.handle() (servidor.mjs) pelo domínio Fetch do
    // DevTools: o navegador faz HTTP normal (caminhos relativos, subcaminho, POST), mas sem socket.
    // Requisições externas (wa.me, Google, Instagram) são abortadas e registradas.
    async serve(origin, site, {blockExternal = true} = {}) {
      await send('Fetch.enable', {patterns: [{urlPattern: '*', requestStage: 'Request'}]});
      listeners.add(async msg => {
        if (msg.sessionId !== sessionId || msg.method !== 'Fetch.requestPaused') return;
        const {requestId, request} = msg.params;
        try {
          if (request.url.startsWith(origin)) {
            let body = request.postData || '';
            if (!body && request.postDataEntries) body = request.postDataEntries.map(e => Buffer.from(e.bytes || '', 'base64').toString()).join('');
            const r = site.handle({method: request.method, url: request.url.slice(origin.length) || '/', headers: request.headers, body});
            if (r.delay) await sleep(r.delay);
            await send('Fetch.fulfillRequest', {
              requestId, responseCode: r.status,
              responseHeaders: Object.entries(r.headers).map(([name, value]) => ({name, value: String(value)})),
              body: Buffer.from(r.body).toString('base64'),
            });
          } else if (request.url.startsWith('data:') || request.url.startsWith('file:') || !blockExternal) {
            await send('Fetch.continueRequest', {requestId});
          } else {
            page.external.push(request.url);
            await send('Fetch.failRequest', {requestId, errorReason: 'BlockedByClient'});
          }
        } catch (e) { console.error('serve', e.message); }
      });
    },
    external: [],
    async goto(url, {wait = 600} = {}) {
      const loaded = waitFor('Page.loadEventFired', 20000).catch(() => {});
      await send('Page.navigate', {url});
      await loaded;
      await sleep(wait);
    },
    async eval(expression) {
      const src = typeof expression === 'function' ? `(${expression})()` : expression;
      const r = await send('Runtime.evaluate', {expression: src, awaitPromise: true, returnByValue: true, userGesture: true});
      if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    },
    async shot(file, {full = false, clip, format, quality} = {}) {
      format ||= file.endsWith('.png') ? 'png' : file.endsWith('.jpg') ? 'jpeg' : 'webp';
      const params = {format, captureBeyondViewport: Boolean(full || clip)};
      if (format !== 'png') params.quality = quality ?? 82;
      if (full) {
        const {cssContentSize} = await send('Page.getLayoutMetrics');
        const h = Math.min(cssContentSize.height, 16000);
        const scale = format === 'webp' && h * currentDpr > 16000 ? Math.min(1, 16000 / (h * currentDpr)) : 1;
        params.clip = {x: 0, y: 0, width: cssContentSize.width, height: h, scale};
      }
      if (clip) params.clip = {scale: 1, ...clip};
      const {data} = await send('Page.captureScreenshot', params);
      fs.mkdirSync(path.dirname(file), {recursive: true});
      fs.writeFileSync(file, Buffer.from(data, 'base64'));
      return file;
    },
    async box(selector) {
      return page.eval(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; const r = e.getBoundingClientRect(); return {x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height, vx: r.left, vy: r.top}; })()`);
    },
    async shotEl(file, selector, pad = 0) {
      const target = await page.box(selector);
      if (target) await page.eval(`scrollTo({top: ${Math.max(0, Math.round(target.y - 120))}, behavior: 'instant'})`);
      await sleep(850);
      const b = await page.box(selector);
      return page.shot(file, {clip: {x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: b.width + pad * 2, height: b.height + pad * 2}});
    },
    async mouse(type, x, y, extra = {}) { await send('Input.dispatchMouseEvent', {type, x, y, button: 'left', clickCount: type === 'mouseMoved' ? 0 : 1, ...extra}); },
    async click(x, y) { await page.mouse('mouseMoved', x, y); await page.mouse('mousePressed', x, y); await page.mouse('mouseReleased', x, y); },
    async clickEl(selector) {
      await page.eval(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block: 'center', behavior: 'instant'})`);
      await sleep(120);
      const b = await page.box(selector);
      await page.click(b.vx + b.width / 2, b.vy + b.height / 2);
    },
    async hoverEl(selector) {
      const b = await page.box(selector);
      await page.mouse('mouseMoved', b.vx + b.width / 2, b.vy + b.height / 2);
    },
    async tap(x, y) {
      await send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
      await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    },
    async key(key, {code, text, modifiers = 0} = {}) {
      const keyCodes = {Tab: 9, Enter: 13, Escape: 27, ' ': 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Home: 36, End: 35};
      const k = {key, code: code || (key === ' ' ? 'Space' : key), windowsVirtualKeyCode: keyCodes[key] || key.toUpperCase().charCodeAt(0), modifiers};
      await send('Input.dispatchKeyEvent', {type: 'keyDown', ...k, text: text ?? (key === 'Enter' ? '\r' : key.length === 1 ? key : undefined)});
      await send('Input.dispatchKeyEvent', {type: 'keyUp', ...k});
    },
    async type(text) { for (const ch of text) await send('Input.insertText', {text: ch}); },
    async close() { await browserSend('Target.closeTarget', {targetId}); },
  };
  return page;
}

export {sleep};
