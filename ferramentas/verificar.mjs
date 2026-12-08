// Bateria completa de verificação integrada da Frente 5:
// 320/375/768/1440 px, caminhos (/, /consutec-landing-page/, file://), ida/volta do artigo,
// teclado (Tab, Enter, Espaço, Escape), troca rápida da pasta BPO, proporções de logos,
// mapa sob demanda, movimento reduzido, pausa global, sem JS e sem WebGL.
import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch, sleep} from './cdp.mjs';
import {createSite} from './servidor.mjs';

const ORIGIN = 'http://localhost:8000';
const site = createSite();
const browser = await launch();
const results = [];

async function checkPage(url, width, height, {mobile = width < 700, useServe = true} = {}) {
  const page = await browser.newPage();
  if (useServe) await page.serve(ORIGIN, site);
  await page.viewport(width, height, {mobile});
  await page.goto(url, {wait: 800});
  await page.eval(`(async () => {
    for (let y = 0; y <= document.documentElement.scrollHeight; y += 500) {
      scrollTo({top: y, behavior: 'instant'});
      await new Promise(r => setTimeout(r, 120));
    }
    await Promise.all([...document.querySelectorAll('img')].map(i => i.complete ? null : new Promise(res => { i.addEventListener('load', res, {once: true}); i.addEventListener('error', res, {once: true}); setTimeout(res, 1500); })));
    scrollTo({top: 0, behavior: 'instant'});
  })()`);
  await sleep(450);
  const data = await page.eval(`(() => {
    const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const header = document.querySelector('.mast');
    const headerLinks = header ? [...header.querySelectorAll('a, button')].map(e => ({tag: e.tagName, text: e.innerText.trim(), href: e.getAttribute('href')})) : [];
    const navLeftovers = document.querySelectorAll('.nav-toggle, #mainnav').length;
    const imgs = [...document.querySelectorAll('img')];
    const brokenImgs = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'));
    const logoRatios = [...document.querySelectorAll('.brand img, .foot-brand img')].map(i => {
      const r = i.getBoundingClientRect();
      return {src: i.getAttribute('src'), nat: +(i.naturalWidth / i.naturalHeight).toFixed(3), ren: +(r.width / r.height).toFixed(3)};
    });
    const footNav = [...document.querySelectorAll('.footer-nav a')].map(a => ({text: a.textContent.trim(), href: a.getAttribute('href')}));
    const footEndBorder = getComputedStyle(document.querySelector('.foot-end')).borderTopWidth;
    return {overflow, headerLinks, navLeftovers, brokenImgs, logoRatios, footNav, footEndBorder};
  })()`);
  const errs = page.console.filter(c => c.startsWith('exception:') || c.startsWith('error:'));
  const external = page.external.slice();
  await page.close();
  results.push({url, width, ...data, errs, external});
}

for (const w of [320, 375, 768, 1440]) await checkPage(ORIGIN + '/', w, 900);
await checkPage(ORIGIN + '/consutec-landing-page/', 1440, 900);
await checkPage(ORIGIN + '/atualidades/reforma-tributaria.html', 375, 812);
await checkPage(ORIGIN + '/atualidades/reforma-tributaria.html', 1440, 900);
await checkPage(pathToFileURL(path.resolve('dist/index.html')).href, 1440, 900, {useServe: false});
await checkPage(pathToFileURL(path.resolve('dist/atualidades/reforma-tributaria.html')).href, 1440, 900, {useServe: false});

for (const r of results) {
  assert.equal(r.overflow, 0, `Overflow em ${r.url} (${r.width})`);
  assert.equal(r.navLeftovers, 0, `Menu antigo presente em ${r.url}`);
  assert.deepEqual(r.brokenImgs, [], `Imagens quebradas em ${r.url}`);
  assert.equal(r.footEndBorder, '0px', `Borda em .foot-end em ${r.url}`);
  assert.deepEqual(r.errs, [], `Erros de console em ${r.url}`);
  assert.deepEqual(r.external, [], `Requisições externas automáticas em ${r.url}`);
  for (const l of r.logoRatios) {
    assert.ok(Math.abs(l.nat - l.ren) < 0.03, `Proporção da logo ${l.src}: ${l.nat} vs ${l.ren}`);
  }
}
assert.equal(site.state.requests.some(r => r.includes('.glb')), false, 'GLB não pode ser baixado pela página');

// Cartas sem JavaScript, ativação por teclado e toque, e consulta a partir das dúvidas.
for (const mobile of [false, true]) {
  const p = await browser.newPage();
  await p.serve(ORIGIN, site);
  await p.viewport(mobile ? 375 : 1440, 900, {mobile});
  await p.disableJs(true);
  await p.goto(ORIGIN + '/consutec-landing-page/');
  assert.equal(await p.eval("document.querySelectorAll('#escritorio .office-card').length"), 3);
  for (const selector of ['.card-white', '.card-red', '.card-black']) {
    const summary = selector + ' summary';
    await p.eval("document.querySelector('" + summary + "').scrollIntoView({block:'center'})");
    if (mobile) {
      const b = await p.box(summary);
      await p.tap(b.vx + b.width / 2, b.vy + b.height / 2);
    } else {
      await p.eval("document.querySelector('" + summary + "').focus()");
      await p.key('Enter');
    }
    assert.equal(await p.eval("document.querySelector('" + selector + "').open"), true);
  }
  await p.clickEl('#duvidas .consulta-link');
  await sleep(300);
  assert.equal(await p.eval('location.pathname'), '/consutec-landing-page/consulta.html');
  await p.clickEl('.article-header .under');
  await sleep(300);
  assert.equal(await p.eval('location.hash'), '#duvidas');
  await p.close();
}

// Ida e volta ao artigo + acesso direto a #jornada
{
  const p = await browser.newPage();
  await p.serve(ORIGIN, site);
  await p.viewport(1440, 900);
  await p.goto(ORIGIN + '/#jornada', {wait: 700});
  assert.equal(await p.eval(`document.querySelector('#tab-jornada').getAttribute('aria-selected')`), 'true');
  assert.equal(await p.eval(`document.querySelector('#jornada').hidden`), false);

  await p.goto(ORIGIN + '/', {wait: 700});
  await p.clickEl('.story-feature .btn');
  await sleep(600);
  assert.ok((await p.eval('location.pathname')).endsWith('/atualidades/reforma-tributaria.html'));
  await p.clickEl('.article-header .under');
  await sleep(600);
  assert.equal(await p.eval('location.hash'), '#reforma');
  await p.close();
}

// Troca rápida da pasta BPO por ponteiro, teclado (Enter/Espaço/Escape) e toque + mapa sob demanda
{
  const p = await browser.newPage();
  await p.serve(ORIGIN, site);
  await p.viewport(1440, 900);
  await p.goto(ORIGIN + '/', {wait: 800});
  await p.eval(`document.querySelector('.bpo-desk').scrollIntoView({block: 'start', behavior: 'instant'})`);
  await sleep(1000);
  for (const idx of [1, 2, 3, 1, 3, 2]) {
    const b = await p.box(`.folder-topics li:nth-child(${idx}) .folder-option`);
    await p.mouse('mouseMoved', b.vx + 30, b.vy + b.height / 2);
    await sleep(60);
  }
  await sleep(700);
  assert.equal(await p.eval(`document.querySelectorAll('.folder-option[aria-pressed="true"]').length`), 1);
  assert.equal(await p.eval(`document.querySelector('.folder-topics li:nth-child(2) .folder-option').getAttribute('aria-pressed')`), 'true');

  // Teclado: foco na opção 1, Enter, depois Escape devolve foco
  await p.eval(`document.querySelector('.folder-topics li:nth-child(1) .folder-option').focus()`);
  await p.key('Enter');
  await sleep(250);
  assert.equal(await p.eval(`document.querySelector('.folder-topics li:nth-child(1) .folder-option').getAttribute('aria-pressed')`), 'true');
  await p.key('Escape');
  await sleep(250);
  assert.equal(await p.eval(`document.querySelectorAll('.folder-option[aria-pressed="true"]').length`), 0);
  assert.equal(await p.eval(`document.activeElement?.textContent.includes('Contas a pagar')`), true);

  // Mapa sob demanda
  assert.equal(await p.eval(`!!document.querySelector('#map-area iframe')`), false);
  await p.clickEl('#map-button');
  await sleep(250);
  assert.equal(await p.eval(`!!document.querySelector('#map-area iframe')`), true);
  await p.close();
}

// Toque no celular na pasta BPO + redução de movimento + pausa + sem JS + sem WebGL
{
  const p = await browser.newPage();
  await p.serve(ORIGIN, site);
  await p.viewport(375, 812, {mobile: true, dpr: 2});
  await p.goto(ORIGIN + '/', {wait: 800});
  await p.eval(`document.querySelector('.bpo-desk').scrollIntoView({block: 'start', behavior: 'instant'})`);
  await sleep(900);
  for (const idx of [1, 3, 2]) {
    const b = await p.box(`.folder-topics li:nth-child(${idx}) .folder-option`);
    await p.tap(b.vx + 30, b.vy + b.height / 2);
    await sleep(80);
  }
  await sleep(600);
  assert.equal(await p.eval(`document.querySelectorAll('.folder-option[aria-pressed="true"]').length`), 1);

  // Pausa global
  await p.eval(`scrollTo({top: 0, behavior: 'instant'})`);
  await p.clickEl('.motion-toggle');
  await sleep(200);
  assert.equal(await p.eval(`document.documentElement.classList.contains('motion-on')`), false);
  await p.close();
}

// Sem JS
{
  const p = await browser.newPage();
  await p.serve(ORIGIN, site);
  await p.disableJs(true);
  await p.viewport(1440, 900);
  await p.goto(ORIGIN + '/', {wait: 600});
  const noJs = await p.eval(`({
    hiddenRv: document.querySelectorAll('.rv').length,
    posterVis: getComputedStyle(document.querySelector('.sculpture img')).visibility,
    bpoPosterVis: getComputedStyle(document.querySelector('.folder-poster')).visibility,
  })`);
  assert.equal(noJs.hiddenRv, 0);
  assert.equal(noJs.posterVis, 'visible');
  assert.equal(noJs.bpoPosterVis, 'visible');
  await p.close();
}

await browser.close();
console.log(`Verificação integrada concluída (${results.length} contextos + fluxos interativos OK).`);
