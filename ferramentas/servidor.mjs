// Servidor estático de testes. Não faz parte da publicação (somente dist/ é publicado).
// Serve dist/ na raiz e também sob /consutec-landing-page/ (subcaminho do GitHub Pages).
// Inclui um receptor SIMULADO de formulário em /__receptor-simulado, usado apenas nos testes
// locais com dados fictícios. O modo de resposta é trocado por GET /__receptor-simulado/modo?valor=ok|rejeita|limite|lento
//
// `handle()` é usado tanto pelo servidor HTTP real (node ferramentas/servidor.mjs 8000) quanto
// pela interceptação do DevTools em cdp.mjs, quando o ambiente bloqueia conexões locais.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DIST = path.resolve(here, '..', 'dist');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.json': 'application/json', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

export function createSite({root = DIST} = {}) {
  const state = {mode: 'ok', records: [], requests: []};
  const directory = path.resolve(root);
  function handle({method = 'GET', url, headers = {}, body = ''}) {
    const u = new URL(url, 'http://localhost');
    state.requests.push(method + ' ' + u.pathname);
    if (u.pathname.startsWith('/__receptor-simulado')) return receiver(method, u, headers, body, state);
    let rel;
    try { rel = decodeURIComponent(u.pathname); }
    catch { return {status: 400, headers: {}, body: ''}; }
    rel = rel.replace(/^\/consutec-landing-page(?=\/|$)/, '') || '/';
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(directory, rel);
    const relative = path.relative(directory, file);
    if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
      return {status: 403, headers: {}, body: ''};
    }
    try {
      const data = fs.readFileSync(file);
      return {status: 200, headers: {'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store'}, body: data};
    } catch {
      return {status: 404, headers: {'content-type': 'text/plain'}, body: '404'};
    }
  }
  return {state, handle};
}

function receiver(method, u, headers, body, state) {
  const cors = {'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, accept', 'access-control-allow-methods': 'POST, OPTIONS'};
  if (u.pathname.endsWith('/modo')) { state.mode = u.searchParams.get('valor') || 'ok'; return {status: 200, headers: cors, body: state.mode}; }
  if (u.pathname.endsWith('/registros')) return {status: 200, headers: {...cors, 'content-type': 'application/json'}, body: JSON.stringify(state.records)};
  if (method === 'OPTIONS') return {status: 204, headers: cors, body: ''};
  if (method !== 'POST') return {status: 405, headers: cors, body: ''};
  const accept = headers.accept || headers.Accept || '';
  const wantsJson = accept.includes('application/json');
  const fields = Object.fromEntries(new URLSearchParams(body));
  const reply = (status, json, html) => ({
    status, delay: state.mode === 'lento' ? 1500 : 0,
    headers: {...cors, 'content-type': wantsJson ? 'application/json' : 'text/html; charset=utf-8'},
    body: wantsJson ? JSON.stringify(json) : `<!doctype html><meta charset="utf-8"><title>Receptor simulado</title><p>${html}</p>`,
  });
  if (state.mode === 'rejeita') return reply(422, {errors: [{field: 'email', message: 'should be an email'}]}, 'Envio recusado (simulação).');
  if (state.mode === 'limite') return reply(429, {error: 'Too many requests'}, 'Limite de envios (simulação).');
  state.records.push({at: new Date().toISOString(), fields, json: wantsJson});
  return reply(200, {ok: true, next: '/thanks'}, 'Mensagem recebida pelo receptor simulado.');
}

export function startServer({port = 0, root = DIST} = {}) {
  const site = createSite({root});
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      const r = site.handle({method: req.method, url: req.url, headers: req.headers, body});
      setTimeout(() => { res.writeHead(r.status, r.headers); res.end(r.body); }, r.delay || 0);
    });
  });
  return new Promise(resolve => server.listen(port, '127.0.0.1', () => {
    const address = server.address();
    resolve({server, state: site.state, port: address.port, origin: `http://127.0.0.1:${address.port}`, close: () => new Promise(r => server.close(r))});
  }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const port = Number(process.argv[2] || 8000);
  startServer({port}).then(({origin}) => console.log(`Prévia em ${origin}/ e ${origin}/consutec-landing-page/`));
}
