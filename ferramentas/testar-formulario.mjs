// Usa somente o receptor simulado e dados de exemplo.
import assert from 'node:assert/strict';
import {launch, sleep} from './cdp.mjs';
import {createSite} from './servidor.mjs';

const origin = 'http://localhost:8000';
const route = '/consutec-landing-page/consulta.html';
const receiver = '/__receptor-simulado';
const site = createSite();
const browser = await launch();

async function open({endpoint = '', js = true, width = 1440} = {}) {
  const p = await browser.newPage();
  await p.serve(origin, {handle(req) {
    const reply = site.handle(req);
    if (endpoint && req.url === route) {
      reply.body = reply.body.toString().replace('data-endpoint=""', 'action="' + endpoint + '"');
    }
    return reply;
  }});
  await p.viewport(width, 900, {mobile: width < 700});
  if (!js) await p.disableJs(true);
  await p.goto(origin + route);
  assert.equal(await p.eval('document.documentElement.scrollWidth - innerWidth'), 0);
  return p;
}

async function fill(p) {
  await p.clickEl('#consulta-assunto');
  await p.key('ArrowDown');
  await p.key('Enter');
  for (const [id, value] of Object.entries({duvida: 'Como abrir uma empresa?', nome: 'Pessoa Teste', email: 'teste@example.invalid', empresa: 'Empresa de Exemplo'})) {
    await p.clickEl('#consulta-' + id);
    await p.type(value);
  }
}

try {
  const p = await open({width: 375});
  await p.clickEl('.consulta-submit');
  assert.equal(await p.eval('document.activeElement.id'), 'consulta-assunto');
  assert.equal(await p.eval("document.querySelectorAll('[aria-invalid=true]').length"), 4);
  await fill(p);
  assert.match(await p.eval("document.querySelector('#consulta-dica').textContent"), /abrir uma empresa/);
  await p.clickEl('.consulta-submit');
  assert.equal(await p.eval("document.querySelector('.consulta-success').hidden"), true);
  assert.match(await p.eval("decodeURIComponent(document.querySelector('.consulta-mailto').href)"), /Empresa de Exemplo/);
  assert.equal(site.state.records.length, 0);
  await p.close();

  const offline = await open({js: false, width: 320});
  assert.equal(await offline.eval("document.querySelector('.consulta-nojs').checkVisibility()"), true);
  assert.equal(await offline.eval("document.querySelector('.consulta-submit').checkVisibility()"), false);
  await offline.close();

  const native = await open({js: false, endpoint: receiver});
  await fill(native);
  await native.clickEl('.consulta-submit');
  await sleep(350);
  assert.equal(site.state.records.at(-1).json, false);
  assert.equal(site.state.records.at(-1).fields.assunto, 'Abertura e regularização');
  await native.close();

  for (const mode of ['rejeita', 'limite', 'rede', 'lento']) {
    site.state.mode = mode;
    const test = await open({endpoint: mode === 'rede' ? 'https://teste.invalid/envio' : receiver});
    await fill(test);
    const before = site.state.records.length;
    await test.clickEl('.consulta-submit');
    if (mode === 'lento') {
      assert.equal(await test.eval("document.querySelector('.consulta-submit').disabled"), true);
      await test.eval("document.querySelector('form').requestSubmit()");
      await sleep(1800);
      assert.equal(site.state.records.length, before + 1);
      assert.equal(await test.eval("document.activeElement === document.querySelector('.consulta-success h2')"), true);
      await test.clickEl('.consulta-return');
      await sleep(350);
      assert.equal(await test.eval('location.pathname + location.hash'), '/consutec-landing-page/index.html#duvidas');
    } else {
      await sleep(350);
      assert.equal(await test.eval("document.querySelector('.consulta-success').hidden"), true);
      assert.equal(await test.eval("document.querySelector('#consulta-duvida').value"), 'Como abrir uma empresa?');
      assert.equal(await test.eval("document.querySelector('.consulta-status').classList.contains('is-error')"), true);
    }
    await test.close();
  }
} finally {
  await browser.close();
}
console.log('Consulta geral validada com e sem JavaScript, e-mail e transporte simulado.');
