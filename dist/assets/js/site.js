'use strict';

const menuButton = document.querySelector('.nav-toggle');
const mainNav = document.querySelector('#mainnav');
function setMenu(open) {
  mainNav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () => setMenu(!mainNav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!event.target.closest('.bar') || event.target.closest('#mainnav a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mainNav.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
window.matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));
document.documentElement.classList.add('js');

// All articles are readable by anchor without JavaScript.
const tablist = document.querySelector('.tabs');
const tabs = Array.from(tablist.querySelectorAll('a'));
tablist.setAttribute('role', 'tablist');
for (const tab of tabs) {
  tab.setAttribute('role', 'tab');
  const panel = document.querySelector(tab.hash);
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
}
function selectTopic(active) {
  for (const tab of tabs) {
    const selected = tab === active;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.querySelector(tab.hash).hidden = !selected;
  }
}
function matchTopic() {
  const match = tabs.find(tab => tab.hash === location.hash);
  if (match) selectTopic(match);
}
selectTopic(tabs[0]);
matchTopic();
window.addEventListener('hashchange', matchTopic);
function activateTopic(tab) {
  selectTopic(tab);
  // replaceState can be restricted on file URLs in some offline readers.
  try { history.replaceState(null, '', tab.hash); } catch { /* Browsing without deep links remains available. */ }
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    activateTopic(tab);
  });
  tab.addEventListener('keydown', event => {
    const next = {ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1};
    if (event.key === ' ') { event.preventDefault(); activateTopic(tab); return; }
    if (!(event.key in next)) return;
    event.preventDefault();
    const target = tabs[next[event.key]];
    activateTopic(target);
    target.focus();
  });
});

const mapButton = document.querySelector('#map-button');
const mapArea = document.querySelector('#map-area');
mapButton.hidden = false;
mapButton.addEventListener('click', () => {
  const open = !mapArea.firstElementChild;
  mapArea.replaceChildren();
  if (open) {
    const map = document.createElement('iframe');
    map.title = 'Localização do escritório da Consutec em Praia Grande';
    map.referrerPolicy = 'no-referrer-when-downgrade';
    map.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(mapArea.dataset.address) + '&output=embed';
    mapArea.append(map);
  }
  mapButton.textContent = open ? 'Fechar mapa' : 'Carregar mapa do Google';
  mapButton.setAttribute('aria-expanded', String(open));
});


const stage = document.querySelector('.model-stage');
const canvas = stage.querySelector('canvas');
const poster = stage.querySelector('img');
const controls = document.querySelector('.model-controls');
const angle = controls.querySelector('input');
const toggleMotion = controls.querySelector('button');
const degrees = controls.querySelector('output');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let automatic = !preference.matches;
let visible = false;
let requested = false;
let drawModel;
let pending = 0;
let lastTime = 0;
let phase = 0;
let hoverX = 0;
let hoverY = 0;
let hovering = false;
let yaw = -18;
let pitch = -7;
let scale = 1;

function schedule() {
  if (visible && !document.hidden && !pending) pending = requestAnimationFrame(paint);
}
function paint(time) {
  pending = 0;
  if (!visible || document.hidden) return;
  const delta = Math.min(60, time - (lastTime || time));
  lastTime = time;
  if (automatic) phase += delta / 1800;
  const targetYaw = Number(angle.value) + (automatic ? 21 * Math.sin(phase) + hoverX * 29 : 0);
  const targetPitch = -7 + (automatic ? 4 * Math.sin(phase * .67) - hoverY * 13 : 0);
  const targetScale = automatic && hovering ? .89 : 1;
  const ease = automatic ? 1 - Math.exp(-Math.max(8,delta)/125) : 1;
  yaw += (targetYaw - yaw) * ease;
  pitch += (targetPitch - pitch) * ease;
  scale += (targetScale - scale) * ease;
  if (drawModel) {
    drawModel(yaw,pitch,scale);
    canvas.style.visibility = 'visible';
    poster.style.visibility = 'hidden';
  } else {
    poster.style.transform = 'perspective(650px) rotateY(' + (yaw+18) + 'deg) rotateX(' + (pitch+7) + 'deg) scale(' + scale + ')';
  }
  if (automatic) schedule();
}
function requestModel() {
  if (requested || typeof loadConsutecModel !== 'function') return;
  requested = true;
  loadConsutecModel(canvas, renderer => {
    drawModel = renderer;
    schedule();
  }, () => {
    drawModel = null;
    canvas.style.visibility = 'hidden';
    poster.style.visibility = '';
    schedule();
  });
}
function setMotion(enabled) {
  automatic = enabled;
  document.documentElement.classList.toggle('motion-on',enabled);
  toggleMotion.textContent = enabled ? 'Pausar efeitos' : 'Ativar efeitos';
  if (enabled && visible && !navigator.connection?.saveData) requestModel();
  schedule();
}
controls.hidden = false;
toggleMotion.addEventListener('click', () => {
  if (automatic) {
    angle.value = Math.round(yaw);
    degrees.textContent = angle.value + '°';
    angle.setAttribute('aria-valuetext',angle.value + ' graus');
  } else {
    phase = 0;
  }
  setMotion(!automatic);
});
preference.addEventListener('change', () => setMotion(!preference.matches));
setMotion(automatic);

angle.addEventListener('input', () => {
  setMotion(false);
  requestModel();
  degrees.textContent = angle.value + '°';
  angle.setAttribute('aria-valuetext',angle.value + ' graus');
  schedule();
});
stage.addEventListener('pointermove', event => {
  if (!automatic || event.pointerType === 'touch') return;
  const box = stage.getBoundingClientRect();
  hoverX = (event.clientX - box.left) / box.width * 2 - 1;
  hoverY = (event.clientY - box.top) / box.height * 2 - 1;
  hovering = true;
});
stage.addEventListener('pointerleave', () => { hoverX = hoverY = 0; hovering = false; });
function setVisible(value) {
  visible = value;
  lastTime = 0;
  if (visible && automatic && !navigator.connection?.saveData) requestModel();
  schedule();
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting)).observe(stage);
} else {
  setVisible(true);
}
document.addEventListener('visibilitychange', () => { lastTime = 0; schedule(); });
window.addEventListener('resize',schedule);

// Conteúdo visível por padrão, inclusive sem JS. Somente blocos abaixo
// da janela aguardam a primeira entrada. O foco sempre revela o bloco.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (isIntersecting) {
        target.classList.remove('await-entry');
        observer.unobserve(target);
      }
    }
  }, {rootMargin:'0px 0px -3% 0px'});
  const blocks = '.facts-grid > div, .section-head, .service, .bpo-grid > div, .about > div, .news .tabs, .faq > div, .contact h2, .channels, .foot';
  document.querySelectorAll(blocks).forEach(block => {
    block.classList.add('reveal-block');
    if (block.getBoundingClientRect().top > innerHeight) {
      block.classList.add('await-entry');
      observer.observe(block);
    }
  });
}
