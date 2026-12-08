'use strict';

// Coordinates are in the 1264 × 848 source photograph. Four projected
// corners keep the material attached to the oblique crease at any width.
(() => {
  const section = document.querySelector('.bpo-desk');
  if (!section || !CSS.supports('transform', 'matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)')) return;
  const stage = section.querySelector('.folder-stage');
  const caption = section.querySelector('.folder-caption');
  const status = caption.querySelector('.folder-caption-text');
  const close = caption.querySelector('.folder-close');
  const options = [...section.querySelectorAll('.folder-option')];
  const titles = options.map(option => option.querySelector('.folder-topic-name').textContent);
  const rig = document.createElement('div');
  rig.className = 'folder-rig';
  rig.setAttribute('aria-hidden', 'true');
  const sheets = [];
  const buttons = [];
  const lifts = [0, 0, 0];
  let open = 0;
  let selected = -1;
  let frame = 0;
  let lastPaint = 0;
  let ready = false;
  let restoringFocus = false;

  function layer(className) {
    const element = document.createElement('div');
    element.className = className;
    rig.append(element);
    return element;
  }
  layer('folder-body');
  ['back','mid','front'].forEach((depth, index) => {
    const sheet = layer('folder-plane folder-paper');
    const print = document.createElement('span');
    print.textContent = titles[index];
    sheet.append(print);
    sheets.push(sheet);
    layer('folder-body divider-' + depth);
  });
  const cover = layer('folder-plane folder-cover');

  // Homography from a 600 × 480 rectangle to a quadrilateral. Unlike
  // rotating the entire image, both ends of the hinge stay registered.
  function project(element, tl, tr, br, bl) {
    const dx1 = tr[0] - br[0], dx2 = bl[0] - br[0];
    const dy1 = tr[1] - br[1], dy2 = bl[1] - br[1];
    const dx = tl[0] - tr[0] + br[0] - bl[0];
    const dy = tl[1] - tr[1] + br[1] - bl[1];
    const determinant = dx1 * dy2 - dx2 * dy1;
    const g = (dx * dy2 - dx2 * dy) / determinant;
    const h = (dx1 * dy - dx * dy1) / determinant;
    const matrix = [
      (tr[0] * (1+g) - tl[0])/600, (tr[1] * (1+g) - tl[1])/600, 0, g/600,
      (bl[0] * (1+h) - tl[0])/480, (bl[1] * (1+h) - tl[1])/480, 0, h/480,
      0, 0, 1, 0, tl[0], tl[1], 0, 1,
    ];
    element.style.transform = 'matrix3d(' + matrix.join(',') + ')';
  }

  function draw() {
    sheets.forEach((sheet, index) => {
      const lift = lifts[index];
      const x = [324, 372, 430][index] + 16 * open - 27 * lift;
      const y = [210, 251, 301][index] + 48 * open - [211,238,266][index] * lift;
      const bend = Math.sin(lift * Math.PI);
      project(sheet, [x + 18*bend, y + 14*bend], [x + 510 + 9*lift + 34*bend, y - 80 - 18*lift + 48*bend],
        [844 + 33 * index,572 + 6 * index], [323 + 9 * index,700 + 14 * index]);
      sheet.firstElementChild.style.opacity = String(Math.max(0, (lift - .16)/.84));
    });
    project(cover, [442 + 61*open, 388 + 94*open], [1077 + 59*open, 266 + 53*open],
      [937,622], [346,783]);
  }
  function resize() {
    const scale = stage.clientWidth/1010;
    rig.style.transform = 'matrix(' + [scale,0,0,scale,-185*scale,88*scale].join(',') + ')';
  }
  function motionEnabled() { return document.documentElement.classList.contains('motion-on'); }
  function paint(time) {
    const elapsed = lastPaint ? Math.max(0, time-lastPaint) : 16;
    lastPaint = time;
    const animated = motionEnabled() && !document.hidden;
    const ease = animated ? 1 - Math.exp(-elapsed/112) : 1;
    const targetOpen = selected < 0 ? 0 : 1;
    open += (targetOpen-open)*(animated ? 1 - Math.exp(-elapsed/82) : 1);
    let remaining = Math.abs(open-targetOpen);
    for (let i=0; i<lifts.length; i++) {
      const target = i===selected ? 1 : 0;
      lifts[i] += (target-lifts[i])*ease;
      remaining = Math.max(remaining, Math.abs(target-lifts[i]));
    }
    if (remaining < .001) {
      open = targetOpen;
      lifts.forEach((_, i) => { lifts[i] = i===selected ? 1 : 0; });
      frame = 0;
      lastPaint = 0;
    } else {
      frame = requestAnimationFrame(paint);
    }
    draw();
  }
  function update() {
    if (!ready) return;
    if (!motionEnabled() || document.hidden) {
      cancelAnimationFrame(frame);
      paint(performance.now());
    } else if (!frame) {
      lastPaint = performance.now();
      frame = requestAnimationFrame(paint);
    }
  }
  function select(index) {
    if (selected === index) return;
    selected = index;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i===index)));
    close.disabled = index<0;
    status.textContent = index<0 ? 'Selecione um assunto para abrir a pasta.' : 'Folha ' + (index+1) + ' de 3 · ' + titles[index];
    if (index >= 0) section.dispatchEvent(new CustomEvent('bpo:topic', {detail: {index, title: titles[index]}}));
    update();
  }
  function closeFolder() {
    const previous = selected;
    if (previous < 0) return;
    select(-1);
    restoringFocus = true;
    buttons[previous].focus({preventScroll:true});
    restoringFocus = false;
  }
  async function enhance() {
    // Keep the photograph and readable list when any material fails to load.
    const files = ['sanfona.webp','capa.webp','papel.webp'];
    try {
      await Promise.all(files.map(file => {
        const image = new Image();
        image.src = 'assets/imagens/bpo/' + file;
        return image.decode();
      }));
    } catch { return; }
    stage.append(rig);
    resize();
    draw();
    stage.querySelector('.folder-poster').hidden = true;
    options.forEach((option,index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = option.className;
      button.setAttribute('aria-pressed','false');
      button.append(...option.childNodes);
      option.replaceWith(button);
      buttons.push(button);
      button.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse' || event.pointerType === 'pen') select(index);
      });
      button.addEventListener('focus', () => { if (!restoringFocus) select(index); });
      button.addEventListener('click', () => select(index));
    });
    status.textContent = 'Selecione um assunto para abrir a pasta.';
    close.addEventListener('click', closeFolder);
    section.addEventListener('keydown', event => {
      if (event.key === 'Escape' && selected >= 0 && !event.target.closest('.bpo-action')) {
        event.preventDefault();
        closeFolder();
      }
    });
    ready = true;
    // The main page owns motion preferences, including its utility-bar toggle.
    new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',update);
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
    else window.addEventListener('resize',resize);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      enhance();
    }, {rootMargin:'320px'});
    observer.observe(section);
  } else { enhance(); }
})();
