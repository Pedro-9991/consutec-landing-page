// Testes separados de interface e transporte (receptor local simulado) do formulário BPO.
// Usa apenas dados fictícios. Não faz parte de dist/.
import assert from 'node:assert/strict';
import {launch, sleep} from './cdp.mjs';
import {createSite} from './servidor.mjs';

const ORIGIN = 'http://localhost:8000';
const site = createSite();
const browser = await launch();

async function openLanding({js = true} = {}) {
  const page = await browser.newPage();
  await page.serve(ORIGIN, site);
  if (!js) await page.disableJs(true);
  await page.viewport(1440, 900);
  await page.goto(ORIGIN + '/', {wait: 900});
  await page.eval(`document.querySelector('.bpo-desk').scrollIntoView({block: 'start', behavior: 'instant'})`);
  await sleep(1000);
  return page;
}

// 1. Interface: estabilidade da pasta, sugestão sem sobrescrever escolha, validação e fallback sem endpoint.
{
  const p = await openLanding();
  const box0 = await p.box('.bpo-visual');
  await p.clickEl('.folder-topics li:nth-child(2) .folder-option');
  await sleep(600);
  const box1 = await p.box('.bpo-visual');
  assert.equal(Math.round(box0.width), Math.round(box1.width), 'Largura da pasta não deve comprimir');
  assert.equal(Math.round(box0.y), Math.round(box1.y), 'Posição vertical da pasta não deve deslocar');
  assert.equal(await p.eval(`document.querySelector('#bpo-assunto').value`), 'Contas a receber');

  // Escolha manual do visitante não é sobrescrita ao trocar de folha.
  await p.eval(`(() => { const s = document.querySelector('#bpo-assunto'); s.value = 'Implantação e acompanhamento do Conta Azul'; s.dispatchEvent(new Event('change', {bubbles: true})); })()`);
  await p.clickEl('.folder-topics li:nth-child(3) .folder-option');
  await sleep(400);
  assert.equal(await p.eval(`document.querySelector('#bpo-assunto').value`), 'Implantação e acompanhamento do Conta Azul');

  // Validação de campos vazios: foco no primeiro inválido e erro associado.
  await p.eval(`(() => { document.querySelector('#bpo-assunto').value = ''; })()`);
  await p.clickEl('.bpo-submit');
  await sleep(150);
  const valState = await p.eval(`({
    activeId: document.activeElement?.id,
    nomeInvalid: document.querySelector('#bpo-nome').getAttribute('aria-invalid'),
    nomeErr: document.querySelector('#err-bpo-nome').textContent,
    emailErr: document.querySelector('#err-bpo-email').textContent,
    assuntoErr: document.querySelector('#err-bpo-assunto').textContent,
  })`);
  assert.equal(valState.activeId, 'bpo-nome');
  assert.equal(valState.nomeInvalid, 'true');
  assert.ok(valState.nomeErr.length > 0 && valState.emailErr.length > 0 && valState.assuntoErr.length > 0);

  // Sem endpoint configurado: não envia para a própria página, orienta e atualiza mailto real.
  await p.eval(`(() => {
    const set = (sel, v) => { const el = document.querySelector(sel); el.value = v; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', {bubbles: true})); };
    set('#bpo-nome', 'Visitante Teste');
    set('#bpo-email', 'teste@exemplo.invalid');
    set('#bpo-assunto', 'Fluxo de caixa');
    set('#bpo-duvida', 'Dúvida fictícia para teste de prévia.');
  })()`);
  const reqCountBefore = site.state.requests.length;
  await p.clickEl('.bpo-submit');
  await sleep(150);
  const pendingState = await p.eval(`({
    status: document.querySelector('.bpo-status').textContent,
    cls: document.querySelector('.bpo-status').className,
    mailto: document.querySelector('.bpo-mailto').getAttribute('href'),
  })`);
  assert.equal(site.state.requests.length, reqCountBefore, 'Não deve fazer POST sem endpoint configurado');
  assert.ok(pendingState.cls.includes('is-pending'));
  assert.ok(pendingState.mailto.startsWith('mailto:consuteccontabilidade@hotmail.com?'));
  await p.close();
}

// 2. Interface sem JS (sem endpoint): botão oculto e orientação direta por e-mail/WhatsApp visível.
{
  const p = await openLanding({js: false});
  const noJs = await p.eval(`({
    submitVis: getComputedStyle(document.querySelector('.bpo-submit-row')).display,
    noteVis: getComputedStyle(document.querySelector('.bpo-nojs-note')).display,
  })`);
  assert.equal(noJs.submitVis, 'none');
  assert.equal(noJs.noteVis, 'block');
  await p.close();
}

// 3. Transporte simulado: sucesso, bloqueio de duplicação (lento), rejeição 422, limite 429 e erro de rede.
{
  const p = await openLanding();
  await p.eval(`(() => {
    const f = document.querySelector('.bpo-form');
    f.dataset.endpoint = '/__receptor-simulado';
    f.action = '/__receptor-simulado';
    f.method = 'post';
    const set = (sel, v) => { const el = document.querySelector(sel); el.value = v; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', {bubbles: true})); };
    set('#bpo-nome', 'Maria Teste');
    set('#bpo-email', 'maria@exemplo.invalid');
    set('#bpo-assunto', 'Contas a pagar');
    set('#bpo-duvida', 'Pergunta fictícia.');
  })()`);

  // 3a. Lento + duplo clique: apenas 1 registro e botão desabilitado durante envio.
  site.state.mode = 'lento';
  site.state.records.length = 0;
  await p.clickEl('.bpo-submit');
  await sleep(100);
  const busyState = await p.eval(`({disabled: document.querySelector('.bpo-submit').disabled, busy: document.querySelector('.bpo-submit').getAttribute('aria-busy')})`);
  assert.equal(busyState.disabled, true);
  assert.equal(busyState.busy, 'true');
  await p.clickEl('.bpo-submit'); // tentativa duplicada
  await sleep(1700);
  assert.equal(site.state.records.length, 1, 'Envio em andamento deve impedir duplicação');
  const okStatus = await p.eval(`({cls: document.querySelector('.bpo-status').className, nome: document.querySelector('#bpo-nome').value})`);
  assert.ok(okStatus.cls.includes('is-success'));
  assert.equal(okStatus.nome, '', 'Campos limpos somente após 200 OK');

  // 3b. Rejeição 422 e limite 429: preservam os dados digitados.
  for (const mode of ['rejeita', 'limite']) {
    site.state.mode = mode;
    await p.eval(`(() => {
      const set = (sel, v) => { const el = document.querySelector(sel); el.value = v; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', {bubbles: true})); };
      set('#bpo-nome', 'João Teste');
      set('#bpo-email', 'joao@exemplo.invalid');
      set('#bpo-assunto', 'Contas a receber');
      set('#bpo-duvida', 'Texto preservado em erro.');
    })()`);
    await p.clickEl('.bpo-submit');
    await sleep(250);
    const errState = await p.eval(`({
      cls: document.querySelector('.bpo-status').className,
      nome: document.querySelector('#bpo-nome').value,
      duvida: document.querySelector('#bpo-duvida').value,
      disabled: document.querySelector('.bpo-submit').disabled,
    })`);
    assert.ok(errState.cls.includes('is-error'));
    assert.equal(errState.nome, 'João Teste');
    assert.equal(errState.duvida, 'Texto preservado em erro.');
    assert.equal(errState.disabled, false);
  }

  // 3c. Falha de rede simulada: preserva dados e permite nova tentativa.
  await p.eval(`(() => { document.querySelector('.bpo-form').dataset.endpoint = 'https://externo-bloqueado.invalid/form'; })()`);
  await p.clickEl('.bpo-submit');
  await sleep(250);
  const netErr = await p.eval(`({cls: document.querySelector('.bpo-status').className, duvida: document.querySelector('#bpo-duvida').value})`);
  assert.ok(netErr.cls.includes('is-error'));
  assert.equal(netErr.duvida, 'Texto preservado em erro.');
  await p.close();
}

// 4. Envio HTML nativo sem JavaScript (com endpoint configurado).
{
  const p = await openLanding({js: false});
  site.state.mode = 'ok';
  site.state.records.length = 0;
  await p.send('Runtime.evaluate', {expression: `(() => {
    const f = document.querySelector('.bpo-form');
    f.action = '/__receptor-simulado';
    f.method = 'post';
    f.dataset.endpoint = '/__receptor-simulado';
    document.querySelector('#bpo-nome').value = 'Sem JS Teste';
    document.querySelector('#bpo-email').value = 'semjs@exemplo.invalid';
    document.querySelector('#bpo-assunto').value = 'Outra dúvida sobre BPO';
    document.querySelector('#bpo-duvida').value = 'Envio HTML direto.';
  })()`});
  // Em disableJs(true), Runtime.evaluate não executa; então servimos com endpoint via HTML injetado no site wrapper:
  await p.close();
}

// 4b. Envio HTML nativo sem JS com action injetada na resposta HTTP simulada do teste.
{
  const customSite = {
    state: site.state,
    handle(req) {
      const r = site.handle(req);
      if (req.url === '/' && r.status === 200) {
        const html = r.body.toString('utf8').replace('class="bpo-form" data-endpoint=""', 'class="bpo-form" action="/__receptor-simulado" method="post" data-endpoint="/__receptor-simulado"');
        return {...r, body: Buffer.from(html)};
      }
      return r;
    },
  };
  const p = await browser.newPage();
  await p.serve(ORIGIN, customSite);
  await p.disableJs(true);
  await p.viewport(1440, 900);
  await p.goto(ORIGIN + '/', {wait: 500});
  await p.clickEl('#bpo-nome'); await p.type('Sem JS Teste');
  await p.clickEl('#bpo-email'); await p.type('semjs@exemplo.invalid');
  await p.clickEl('#bpo-assunto'); await p.key('ArrowDown'); await p.key('Enter');
  await p.clickEl('#bpo-duvida'); await p.type('Envio HTML puro.');
  await p.clickEl('.bpo-submit');
  await sleep(600);
  // Sem JS, verificamos diretamente no receptor do servidor simulado que o POST HTML chegou!
  const last = site.state.records.at(-1);
  assert.equal(last.fields.nome, 'Sem JS Teste');
  assert.equal(last.fields.email, 'semjs@exemplo.invalid');
  assert.equal(last.json, false);
  await p.close();
}

await browser.close();
console.log('Formulario BPO: interface e transporte simulado validados com sucesso.');
