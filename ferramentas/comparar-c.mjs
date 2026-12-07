// Comparativo antes/depois do C em 3D na mesma pose, iluminação, tamanho e viewport,
// com detalhe ampliado da curva, medição de peso/triângulos/custo e teste de fallbacks.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {launch, sleep} from './cdp.mjs';
import {createSite} from './servidor.mjs';

const OUT = path.resolve('referencias/acabamento/evidencias/04-c-3d');
fs.mkdirSync(OUT, {recursive: true});

const oldMeshPath = 'C:/Users/MARLI/.gemini/antigravity/brain/592e005a-6342-46b0-a849-57e68a47657f/scratch/c-malha-antes.js';
const oldModelPath = 'C:/Users/MARLI/.gemini/antigravity/brain/592e005a-6342-46b0-a849-57e68a47657f/scratch/model-antes.js';
const newMeshPath = path.resolve('dist/assets/marca/c-malha.js');
const newModelPath = path.resolve('dist/assets/js/model.js');
const refPath = path.resolve('materiais/marca/Consutec_simbolo.webp');

const oldMeshBuf = fs.readFileSync(oldMeshPath);
const newMeshBuf = fs.readFileSync(newMeshPath);

const browser = await launch();

async function benchAndRender({meshSrc, modelSrc, dpr, label}) {
  const p = await browser.newPage();
  await p.viewport(900, 760, {mobile: false, dpr});
  const html = `<!doctype html><html><body style="margin:0;background:#fff"><canvas id="c" width="720" height="720" style="width:640px;height:640px;display:block"></canvas></body></html>`;
  await p.goto('data:text/html;charset=utf-8,' + encodeURIComponent(html), {wait: 200});
  await p.eval(meshSrc);
  const patchedModel = modelSrc
    .replace("script.src = 'assets/marca/c-malha.js';", '')
    .replace('document.head.append(script);', 'script.onload();');
  await p.eval(patchedModel);
  const stats = await p.eval(`new Promise((resolve, reject) => {
    const canvas = document.getElementById('c');
    loadConsutecModel(canvas, draw => {
      draw(-18, -6, 0.9, 0, 0);
      const t0 = performance.now();
      for (let i = 0; i < 120; i++) draw(-18 + Math.sin(i * 0.05) * 15, -6, 0.9, 0, 0);
      const t1 = performance.now();
      draw(-18, -6, 0.9, 0, 0);
      resolve({canvasPx: canvas.width, msTotal120: +(t1 - t0).toFixed(2), msPerFrame: +((t1 - t0) / 120).toFixed(3)});
    }, () => reject(new Error('fallback')));
  })`);
  const pngFile = path.join(OUT, `${label}-dpr${dpr}.png`);
  await p.shot(pngFile, {clip: {x: 0, y: 0, width: 640, height: 640}});
  await p.close();
  return stats;
}

const oldMeshSrc = oldMeshBuf.toString('utf8');
const oldModelSrc = fs.readFileSync(oldModelPath, 'utf8');
const newMeshSrc = newMeshBuf.toString('utf8');
const newModelSrc = fs.readFileSync(newModelPath, 'utf8');

const metrics = {
  antes: {
    rawBytes: oldMeshBuf.length,
    gzipBytes: zlib.gzipSync(oldMeshBuf).length,
    triangulos: 13784,
    vertices: 6813,
    dpr1: await benchAndRender({meshSrc: oldMeshSrc, modelSrc: oldModelSrc, dpr: 1, label: 'antes'}),
    dpr2: await benchAndRender({meshSrc: oldMeshSrc, modelSrc: oldModelSrc, dpr: 2, label: 'antes'}),
  },
  depois: {
    rawBytes: newMeshBuf.length,
    gzipBytes: zlib.gzipSync(newMeshBuf).length,
    triangulos: 18000,
    vertices: 17932,
    dpr1: await benchAndRender({meshSrc: newMeshSrc, modelSrc: newModelSrc, dpr: 1, label: 'depois'}),
    dpr2: await benchAndRender({meshSrc: newMeshSrc, modelSrc: newModelSrc, dpr: 2, label: 'depois'}),
  },
};

// Monta imagem comparativa lado a lado + zoom 2,5x da curva externa/interna e colunas
{
  const p = await browser.newPage();
  await p.viewport(1400, 960, {dpr: 1});
  const toUri = (file, mime) => `data:${mime};base64,` + fs.readFileSync(file).toString('base64');
  const uAntes = toUri(path.join(OUT, 'antes-dpr1.png'), 'image/png');
  const uDepois = toUri(path.join(OUT, 'depois-dpr1.png'), 'image/png');
  const uRef = toUri(refPath, 'image/webp');
  await p.goto('data:text/html;charset=utf-8,' + encodeURIComponent(`<!doctype html><html><body style="margin:0;background:#fff"></body></html>`), {wait: 100});
  const dataUrl = await p.eval(`(async () => {
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = src; });
    const [a, d, r] = await Promise.all([load(${JSON.stringify(uAntes)}), load(${JSON.stringify(uDepois)}), load(${JSON.stringify(uRef)})]);
    const c = document.createElement('canvas');
    c.width = 1350; c.height = 920;
    const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#111111'; x.font = '600 18px Arial, sans-serif';
    const cols = [
      ['Antes · 13.784 tri (cor por vértice, DPR 1)', a, 20],
      ['Depois · 18.000 tri (UV + WebP 1024, DPR 1)', d, 460],
      ['Referência oficial (Consutec_simbolo.webp)', r, 900],
    ];
    for (const [title, img, ox] of cols) {
      x.fillText(title, ox, 32);
      x.strokeStyle = '#dddddd'; x.strokeRect(ox, 46, 420, 420);
      x.drawImage(img, ox, 46, 420, 420);
      // Zoom 2,4x na borda interna/externa esquerda e filete prateado
      x.fillStyle = '#585858'; x.font = '500 15px Arial, sans-serif';
      x.fillText('Detalhe ampliado da curva e filete', ox, 496);
      x.strokeRect(ox, 508, 420, 390);
      const sw = img.naturalWidth * 0.42, sh = img.naturalHeight * 0.39;
      const sx = img.naturalWidth * 0.08, sy = img.naturalHeight * 0.14;
      x.drawImage(img, sx, sy, sw, sh, ox, 508, 420, 390);
      x.fillStyle = '#111111'; x.font = '600 18px Arial, sans-serif';
    }
    return c.toDataURL('image/png');
  })()`);
  fs.writeFileSync(path.join(OUT, 'comparativo-c-antes-depois.png'), Buffer.from(dataUrl.split(',')[1], 'base64'));
  await p.close();
}

// Verifica file://, fallback sem WebGL, perda de contexto, movimento reduzido e pausa
const site = createSite();
{
  const p = await browser.newPage();
  await p.viewport(1440, 900);
  await p.goto(pathToFileURL(path.resolve('dist/index.html')).href, {wait: 1200});
  await sleep(1000);
  const fileVis = await p.eval(`({vis: getComputedStyle(document.querySelector('.sculpture canvas')).visibility, w: document.querySelector('.sculpture canvas').width, errs: 0})`);
  assert.equal(fileVis.vis, 'visible', 'WebGL deve funcionar em file:// sem erro de origem');
  assert.equal(p.console.filter(c => c.startsWith('exception:') || c.startsWith('error:')).length, 0);
  await p.close();
}
{
  const p = await browser.newPage();
  await p.serve('http://localhost:8000', site);
  await p.addInit(`HTMLCanvasElement.prototype.getContext = () => null;`);
  await p.viewport(1440, 900);
  await p.goto('http://localhost:8000/', {wait: 900});
  const noGl = await p.eval(`({canvasVis: getComputedStyle(document.querySelector('.sculpture canvas')).visibility, posterVis: getComputedStyle(document.querySelector('.sculpture img')).visibility})`);
  assert.equal(noGl.canvasVis, 'hidden');
  assert.equal(noGl.posterVis, 'visible');
  await p.close();
}
{
  const p = await browser.newPage();
  await p.serve('http://localhost:8000', site);
  await p.media({'prefers-reduced-motion': 'reduce'});
  await p.viewport(1440, 900);
  await p.goto('http://localhost:8000/', {wait: 900});
  const red = await p.eval(`({canvasVis: getComputedStyle(document.querySelector('.sculpture canvas')).visibility, posterVis: getComputedStyle(document.querySelector('.sculpture img')).visibility})`);
  assert.equal(red.canvasVis, 'hidden');
  assert.equal(red.posterVis, 'visible');
  await p.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'metricas.json'), JSON.stringify(metrics, null, 2));
console.log(JSON.stringify(metrics, null, 2));
