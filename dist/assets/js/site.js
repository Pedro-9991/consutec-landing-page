'use strict';

const root = document.documentElement;
root.classList.add('js');

// Preferência de movimento: sistema operacional + pausa manual discreta na barra superior.
const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.querySelector('.motion-toggle');
const motionListeners = [];
let userPaused = false;
try { userPaused = sessionStorage.getItem('consutec-pausa') === '1'; } catch { /* Sem armazenamento, a pausa vale só para esta página. */ }
function motionAllowed() { return !reduceQuery.matches && !userPaused; }
function applyMotion() {
  const allowed = motionAllowed();
  root.classList.toggle('motion-on', allowed);
  if (motionToggle) {
    motionToggle.hidden = reduceQuery.matches;
    motionToggle.classList.toggle('is-paused', userPaused);
    motionToggle.querySelector('.motion-label').textContent = userPaused ? 'Retomar animações' : 'Pausar animações';
  }
  for (const listener of motionListeners) listener(allowed);
}
motionToggle?.addEventListener('click', () => {
  userPaused = !userPaused;
  try { sessionStorage.setItem('consutec-pausa', userPaused ? '1' : '0'); } catch { /* idem */ }
  applyMotion();
});
reduceQuery.addEventListener('change', applyMotion);

// Animações decorativas só rodam enquanto o elemento está na tela.
function watchInView(element, callback, options) {
  if (!('IntersectionObserver' in window)) { callback(true); return; }
  new IntersectionObserver(([entry]) => {
    element.classList.toggle('in-view', entry.isIntersecting);
    callback(entry.isIntersecting);
  }, options).observe(element);
}

// Cabeçalho fixo: a altura real alimenta --header-h, que o CSS usa em scroll-padding-top
// para que as âncoras parem abaixo dele. O painel do menu é absoluto e não muda essa altura.
const mast = document.querySelector('.mast');
const syncHeaderHeight = () => root.style.setProperty('--header-h', mast.getBoundingClientRect().height + 'px');
syncHeaderHeight();
if ('ResizeObserver' in window) new ResizeObserver(syncHeaderHeight).observe(mast);
else addEventListener('resize', syncHeaderHeight);

// Menu móvel: abre pelo botão; fecha com Escape (foco volta ao botão), ao escolher um
// link, ao clicar fora, ao levar o foco para fora do cabeçalho ou ao voltar ao desktop.
const menuButton = document.querySelector('.nav-toggle');
const mainNav = document.querySelector('#mainnav');
const isOpen = () => mainNav.classList.contains('open');
function setMenu(open) {
  mainNav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () => setMenu(!isOpen()));
document.addEventListener('click', event => {
  if (isOpen() && (!event.target.closest('.mast') || event.target.closest('#mainnav a'))) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && isOpen()) {
    setMenu(false);
    menuButton.focus();
  }
});
mast.addEventListener('focusout', event => {
  if (isOpen() && event.relatedTarget && !mast.contains(event.relatedTarget)) setMenu(false);
});
window.matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));

// Atualidades: os dois painéis continuam disponíveis por âncora sem JavaScript.
const tablist = document.querySelector('.tabs');
if (tablist) {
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
  const selectTopic = active => {
    for (const tab of tabs) {
      const selected = tab === active;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.querySelector(tab.hash).hidden = !selected;
    }
  };
  const matchTopic = () => {
    const match = tabs.find(tab => tab.hash === location.hash);
    if (match) selectTopic(match);
  };
  selectTopic(tabs[0]);
  matchTopic();
  window.addEventListener('hashchange', matchTopic);
  const activateTopic = tab => {
    selectTopic(tab);
    try { history.replaceState(null, '', tab.hash); } catch { /* file:// em alguns leitores */ }
  };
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
}

// Mapa do Google somente por escolha do visitante.
const mapButton = document.querySelector('#map-button');
const mapArea = document.querySelector('#map-area');
if (mapButton && mapArea) {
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
}

// Símbolo 3D: oscila sozinho como uma peça sobre a mesa de luz. O ponteiro, apenas
// dentro do palco, faz a peça recuar e inclinar; ao sair, a oscilação retoma sem salto.
const stage = document.querySelector('.hero-stage');
if (stage) {
  const canvas = stage.querySelector('canvas');
  const poster = stage.querySelector('img');
  const sculpture = stage.querySelector('.sculpture');
  const PERIOD = 10000;
  const AMPLITUDE = 15;
  const BASE_YAW = -4;
  const BASE_PITCH = -6;
  const ZOOM = .9;
  const POSTER_YAW = -18;
  let phase = Math.asin((POSTER_YAW - BASE_YAW) / AMPLITUDE);
  let pose = [POSTER_YAW, BASE_PITCH, ZOOM, 0, 0];
  let hoverMix = 0;
  let tiltX = 0;
  let tiltY = 0;
  const pointer = {x: 0, y: 0, inside: false};
  let draw = null;
  let requested = false;
  let visible = false;
  let pending = 0;
  let last = 0;

  const running = () => draw && visible && !document.hidden && motionAllowed();
  const schedule = () => { if (!pending && running()) pending = requestAnimationFrame(frame); };
  const render = () => {
    if (!draw) return;
    draw(...pose);
    canvas.style.visibility = 'visible';
    poster.style.visibility = 'hidden';
  };

  function frame(time) {
    pending = 0;
    if (!running()) { last = 0; return; }
    const dt = Math.min(64, time - (last || time));
    last = time;
    phase += dt / PERIOD * Math.PI * 2;
    const ease = 1 - Math.exp(-dt / 280);
    const follow = 1 - Math.exp(-dt / 170);
    hoverMix += ((pointer.inside ? 1 : 0) - hoverMix) * ease;
    tiltX += ((pointer.inside ? pointer.x : 0) - tiltX) * follow;
    tiltY += ((pointer.inside ? pointer.y : 0) - tiltY) * follow;
    const sway = Math.sin(phase);
    pose = [
      BASE_YAW + AMPLITUDE * sway * (1 - .55 * hoverMix) + 15 * tiltX,
      BASE_PITCH + 1.6 * Math.sin(phase * .5) + 9 * tiltY,
      ZOOM * (1 - .055 * hoverMix),
      tiltX,
      tiltY,
    ];
    stage.style.setProperty('--sway', (sway * (1 - .55 * hoverMix) + tiltX * .6).toFixed(3));
    render();
    schedule();
  }

  function requestModel() {
    if (requested || typeof loadConsutecModel !== 'function' || navigator.connection?.saveData) return;
    requested = true;
    loadConsutecModel(canvas, renderer => {
      draw = renderer;
      render();
      schedule();
    }, () => {
      draw = null;
      canvas.style.visibility = 'hidden';
      poster.style.visibility = '';
    });
  }

  sculpture.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const box = sculpture.getBoundingClientRect();
    pointer.x = Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width * 2 - 1));
    pointer.y = Math.max(-1, Math.min(1, (event.clientY - box.top) / box.height * 2 - 1));
    pointer.inside = true;
  });
  const leave = () => { pointer.inside = false; };
  sculpture.addEventListener('pointerleave', leave);
  sculpture.addEventListener('pointercancel', leave);

  watchInView(stage, isVisible => {
    visible = isVisible;
    last = 0;
    if (visible && motionAllowed()) requestModel();
    schedule();
  });
  motionListeners.push(allowed => {
    last = 0;
    if (allowed && visible) requestModel();
    schedule();
  });
  document.addEventListener('visibilitychange', () => { last = 0; schedule(); });
  window.addEventListener('resize', () => { if (!running()) render(); });
}

applyMotion();

// Revelação por rolagem: títulos, subtítulos e grupos curtos de texto sobem, perdem o blur e
// ganham opacidade uma única vez. O conteúdo é visível por padrão (sem JS, sem IntersectionObserver,
// movimento reduzido ou pausa geral). Só recebem a classe .rv os itens que começam abaixo da
// primeira tela, então o texto inicial aparece de imediato. Foco e âncoras revelam sem espera.
// Para incluir um item novo, acrescente o seletor abaixo ou o atributo data-reveal.
if ('IntersectionObserver' in window) {
  const SELECTORS = [
    'main > section:not(.hero) .kicker', 'main > section:not(.hero) h2', '.section-head > p', 'h3',
    '.service', '.bpo p:not(.kicker)', '.bpo .btn', '.bpo-feature', '.about h2 + p', '.director',
    '.profiles', '.news .tabs', '.faq-list details', '.reviews-grid li', '.contact-buttons', '.channels li', '.address',
    'footer .foot', '[data-reveal]',
  ].join(',');
  const STEP = 70;          // ms entre vizinhos que entram juntos
  const MAX_STEPS = 3;      // no máximo 210 ms de espera
  const SETTLE = 800;       // duração da transição + folga, em ms
  const found = [...document.querySelectorAll(SELECTORS)].filter(el => !el.closest('.hero, .story'));
  // Um grupo revela como um bloco só: ignora itens contidos em outro item.
  const items = found.filter(el => !found.some(other => other !== el && other.contains(el)));

  const reveal = (el, delay) => {
    if (!el.classList.contains('rv')) return;
    observer.unobserve(el);
    el.style.setProperty('--rv-delay', delay + 'ms');
    el.classList.add('is-in');
    setTimeout(() => {
      el.classList.remove('rv', 'is-in');
      el.style.removeProperty('--rv-delay');
    }, delay + SETTLE);
  };
  const observer = new IntersectionObserver(entries => {
    entries
      .filter(entry => entry.isIntersecting)
      .map(entry => entry.target)
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      .forEach((el, index) => reveal(el, Math.min(index, MAX_STEPS) * STEP));
  }, {rootMargin: '0px 0px -4% 0px'});

  for (const el of items) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add('rv');
    observer.observe(el);
  }
  // Tabulação rápida: o item que recebe o foco aparece sem esperar a rolagem.
  document.addEventListener('focusin', event => {
    for (let el = event.target.closest('.rv'); el; el = el.parentElement?.closest('.rv')) reveal(el, 0);
  });
}
