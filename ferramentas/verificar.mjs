// Verificações automatizadas de layout, navegação, contraste e caminhos relativos.
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch} from './cdp.mjs';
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
  await page.eval(`(async () => { for (let y = 0; y <= document.documentElement.scrollHeight; y += 600) { scrollTo({top: y, behavior: 'instant'}); await new Promise(r => setTimeout(r, 80)); } scrollTo({top: 0, behavior: 'instant'}); })()`);
  await page.eval(`new Promise(r => setTimeout(r, 400))`);
  const data = await page.eval(`(() => {
    const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const header = document.querySelector('.mast');
    const headerLinks = header ? [...header.querySelectorAll('a, button')].map(e => ({tag: e.tagName, text: e.innerText.trim(), href: e.getAttribute('href')})) : [];
    const navLeftovers = document.querySelectorAll('.nav-toggle, #mainnav').length;
    const footerImgs = [...document.querySelectorAll('.site-footer img')].map(i => ({src: i.getAttribute('src'), complete: i.complete, w: i.naturalWidth, h: i.naturalHeight, cw: i.getBoundingClientRect().width}));
    const footNav = [...document.querySelectorAll('.footer-nav a')].map(a => ({text: a.textContent.trim(), href: a.getAttribute('href')}));
    const footEndBorder = getComputedStyle(document.querySelector('.foot-end')).borderTopWidth;
    const brokenImgs = [...document.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'));
    const facts = [...document.querySelectorAll('.hero-facts li')].map(li => ({text: li.innerText.trim(), bg: getComputedStyle(li).backgroundColor, color: getComputedStyle(li).color}));
    const under = document.querySelector('.under');
    const underStyle = under ? {font: getComputedStyle(under).fontFamily, weight: getComputedStyle(under).fontWeight} : null;
    const insta = document.querySelector('.insta-btn');
    const instaStyle = insta ? {bg: getComputedStyle(insta).backgroundColor, border: getComputedStyle(insta).borderColor} : null;
    return {overflow, headerLinks, navLeftovers, footerImgs, footNav, footEndBorder, brokenImgs, facts, underStyle, instaStyle};
  })()`);
  const errs = page.console.filter(c => c.startsWith('exception:') || c.startsWith('error:'));
  await page.close();
  results.push({url, width, ...data, errs});
}

for (const w of [320, 375, 768, 1440]) {
  await checkPage(ORIGIN + '/', w, 900);
}
await checkPage(ORIGIN + '/consutec-landing-page/', 1440, 900);
await checkPage(ORIGIN + '/atualidades/reforma-tributaria.html', 375, 812);
await checkPage(ORIGIN + '/atualidades/reforma-tributaria.html', 1440, 900);
await checkPage(pathToFileURL(path.resolve('dist/index.html')).href, 1440, 900, {useServe: false});
await checkPage(pathToFileURL(path.resolve('dist/atualidades/reforma-tributaria.html')).href, 1440, 900, {useServe: false});

await browser.close();
console.log(JSON.stringify(results, null, 2));
const failed = results.filter(r => r.overflow > 0 || r.navLeftovers > 0 || r.brokenImgs.length > 0 || r.errs.length > 0 || r.footEndBorder !== '0px');
if (failed.length) { console.error('FALHAS:', failed); process.exit(1); }
