// Capturas padronizadas da landing e do artigo, para comparar etapas.
// Uso: node ferramentas/capturas.mjs referencias/acabamento/evidencias/00-base
// O HTTP é atendido pelo DevTools (ver cdp.mjs › serve); os arquivos vêm de dist/.
import path from 'node:path';
import fs from 'node:fs';
import {launch, sleep} from './cdp.mjs';
import {createSite} from './servidor.mjs';

const out = path.resolve(process.argv[2] || 'capturas');
const only = process.argv[3]; // opcional: "desktop" ou "celular"
const ORIGIN = 'http://localhost:8000';
const VIEWS = [
  {name: 'desktop', width: 1440, height: 900, dpr: 1, mobile: false},
  {name: 'celular', width: 375, height: 812, dpr: 2, mobile: true},
].filter(v => !only || v.name === only);

export async function waitCanvas(page, timeout = 12000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await page.eval(`getComputedStyle(document.querySelector('.sculpture canvas')).visibility === 'visible'`)) return true;
    await sleep(250);
  }
  return false;
}
// Percorre a página para disparar as entradas por rolagem antes de uma captura completa.
export async function scrollThrough(page) {
  const h = await page.eval('document.documentElement.scrollHeight');
  const vh = await page.eval('innerHeight');
  for (let y = 0; y < h; y += Math.round(vh * .6)) {
    await page.eval(`scrollTo({top: ${y}, behavior: 'instant'})`);
    await sleep(140);
  }
  await sleep(900);
  await page.eval(`scrollTo({top: 0, behavior: 'instant'})`);
  await sleep(300);
}

const site = createSite();
const browser = await launch();
const report = {};
fs.mkdirSync(out, {recursive: true});
for (const v of VIEWS) {
  const page = await browser.newPage();
  await page.serve(ORIGIN, site);
  await page.viewport(v.width, v.height, {mobile: v.mobile, dpr: v.dpr});
  await page.goto(ORIGIN + '/', {wait: 800});
  const canvas = await waitCanvas(page);
  await sleep(600);
  const f = name => path.join(out, `${v.name}-${name}.png`);
  await page.shot(f('abertura'));
  await page.shotEl(f('cabecalho'), '.mast');
  await page.eval(`scrollTo({top: 0, behavior: 'instant'})`);
  await sleep(200);
  await page.shotEl(f('botoes'), '.hero-actions', 16);
  await page.shotEl(f('cartas'), '.office-deck', 8);
  // BPO: as três folhas, por ponteiro no desktop e toque no celular.
  await page.eval(`document.querySelector('.bpo-desk').scrollIntoView({block: 'start', behavior: 'instant'})`);
  await sleep(1200);
  for (let i = 0; i < 3; i++) {
    const sel = `.folder-topics li:nth-child(${i + 1}) .folder-option`;
    const b = await page.box(sel);
    if (v.mobile) await page.tap(b.vx + 30, b.vy + b.height / 2);
    else await page.mouse('mouseMoved', b.vx + 40, b.vy + b.height / 2);
    await sleep(900);
    await page.shotEl(f(`bpo-folha-${i + 1}`), '.bpo-desk');
  }
  await page.shotEl(f('consulta'), '.consulta-link', 16);
  await scrollThrough(page);
  await page.shotEl(f('contato'), '.contact');
  await page.shotEl(f('rodape'), '.site-footer');
  await page.shot(path.join(out, `${v.name}-pagina.webp`), {full: true, quality: 70});
  report[v.name] = {canvas, console: page.console.slice(), external: page.external.slice()};
  // Artigo: topo e rodapé.
  await page.goto(ORIGIN + '/atualidades/reforma-tributaria.html', {wait: 800});
  await page.shot(f('artigo-topo'));
  await page.shotEl(f('artigo-rodape'), '.article-foot, footer');
  await scrollThrough(page);
  await page.shot(path.join(out, `${v.name}-artigo.webp`), {full: true, quality: 70});
  await page.close();
}
await browser.close();
fs.writeFileSync(path.join(out, 'relatorio.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
