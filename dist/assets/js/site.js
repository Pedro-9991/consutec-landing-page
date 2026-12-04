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


// A arte estática é suficiente para ler a página. As vistas extras só são
// baixadas quando o visitante move o controle, inclusive pelo teclado.
const controls = document.querySelector('.model-controls');
const angle = controls.querySelector('input');
const angleLabel = controls.querySelector('output');
const frame = document.querySelector('.model-frame');
const poster = document.querySelector('.sculpture img');
let atlas;
function showAngle() {
  const degrees = Number(angle.value);
  const index = (degrees - Number(angle.min)) / Number(angle.step);
  angleLabel.textContent = degrees + '°';
  angle.setAttribute('aria-valuetext', degrees + ' graus');
  if (!atlas.complete || !atlas.naturalWidth) return;
  frame.style.backgroundPosition = ((index % 4) * 100 / 3) + '% ' + (Math.floor(index / 4) * 50) + '%';
  frame.hidden = false;
  poster.style.visibility = 'hidden';
}
controls.hidden = false;
angle.addEventListener('input', () => {
  if (!atlas) {
    atlas = new Image();
    atlas.onload = () => {
      frame.style.backgroundImage = 'url("' + atlas.src + '")';
      showAngle();
    };
    atlas.onerror = () => {
      controls.hidden = true;
      poster.style.visibility = '';
      frame.hidden = true;
    };
    atlas.src = 'assets/marca/c-angulos.webp';
  }
  showAngle();
});

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('entered');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('.section-head, .service, .profiles, .faq-list, .bpo-list > div').forEach(element => observer.observe(element));
}
