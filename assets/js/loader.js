/* ==========================================================================
   Nexus Creative Agency — loader orchestration
   Loader 1: counter + contact-sheet image reveal
   Loader 2: glass aperture iris
   ?loader=1 / ?loader=2 / ?loader=0 selects the experience per URL.
   The loader is skipped after the first visit in a browser session; add
   ?replay=1 (review only) to force it. Loaders never run on the selector page.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const cfg = window.NEXUS_CONFIG || {};
  const build = root.dataset.build;
  const defaultLoader = root.dataset.loaderDefault;
  if (!build || !defaultLoader) return;

  const params = new URLSearchParams(location.search);
  const requested = params.get('loader');
  const choice = (requested === '0' || requested === '1' || requested === '2') ? requested : defaultLoader;
  const replay = params.get('replay') === '1';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sessionKey = cfg.loaderSessionKey || 'nexus-loader-seen-v1';
  let seen = false;
  try { seen = sessionStorage.getItem(sessionKey) === '1'; } catch (e) { /* storage can be blocked */ }
  const shouldRun = choice !== '0' && (replay || !seen);

  root.dataset.loaderChoice = choice;
  window.NexusLoader = { choice, shouldRun, reduce };

  let finished = false;
  let handedOff = false;
  let cleaned = false;
  let loader = null;
  let site = null;
  let failSafe = null;
  let rafId = 0;
  let cyclesId = 0;
  let slotId = 0;
  let heroImageUrl = '';
  let cleanupTimer = 0;

  function dispatchDone(detail) {
    if (root.dataset.nexusLoaderDone === '1') return;
    root.dataset.nexusLoaderDone = '1';
    document.dispatchEvent(new CustomEvent('nexus:loader-done', { detail: detail || { loader: choice, skipped: false } }));
  }

  function lockForHandoff() {
    root.classList.remove('is-loading');
    root.classList.add('is-locked');
    if (site) site.inert = false;
  }

  function finishHandoff() {
    if (handedOff) return;
    handedOff = true;
    lockForHandoff();
    dispatchDone({ loader: choice, skipped: false });
  }

  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    clearTimeout(failSafe);
    clearTimeout(cleanupTimer);
    cancelAnimationFrame(rafId);
    clearInterval(cyclesId);
    clearInterval(slotId);
    if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
    root.classList.remove('is-loading', 'is-locked');
    if (site) site.inert = false;
    if (document.body) document.body.removeAttribute('aria-busy');
    dispatchDone({ loader: choice, skipped: false });
  }

  function skipNow() {
    root.classList.remove('is-loading');
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => dispatchDone({ loader: choice, skipped: true }), { once: true });
    } else {
      dispatchDone({ loader: choice, skipped: true });
    }
  }

  if (!shouldRun) {
    skipNow();
    return;
  }

  // A failsafe guarantees the page can never be left locked by a scripting error.
  failSafe = setTimeout(() => { if (!cleaned) cleanup(); }, 7000);

  function start() {
    try {
      if (!window.NEXUS_CONTENT) { cleanup(); return; }
      site = document.querySelector('[data-site]');
      if (site) site.inert = true;
      document.body.setAttribute('aria-busy', 'true');
      try { sessionStorage.setItem(sessionKey, '1'); } catch (e) {}
      if (choice === '1') startCounterLoader();
      else startIrisLoader();
    } catch (err) {
      console.error('Nexus loader failed, continuing without it.', err);
      cleanup();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }

  /* ------------------------------------------------------------------------
     Shared progress engine
     ------------------------------------------------------------------------ */
  function preloadHero() {
    const config = window.NEXUS_CONTENT;
    const loaderHero = (config.loaderHero && config.loaderHero[build]) || null;
    const heroBases = loaderHero ? [loaderHero.base] : [];
    const nodes = Array.from(document.querySelectorAll('[data-hero-preload]'));
    const seenBases = new Set();
    nodes.forEach((node) => {
      const base = node.dataset.heroBase;
      if (base && !seenBases.has(base)) {
        seenBases.add(base);
        heroBases.push(base);
      }
    });
    if (heroBases.length && loaderHero) heroImageUrl = `assets/img/${loaderHero.base}.jpg`;
    const tasks = heroBases.map((base) => new Promise((resolve) => {
      const img = new Image();
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      img.onload = img.onerror = finish;
      img.src = `assets/img/${base}${supportsWebp() ? '.webp' : '.jpg'}`;
      setTimeout(finish, 4200);
    }));
    // Fonts count as one real dependency alongside the hero photography.
    tasks.push(new Promise((resolve) => {
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(finish).catch(finish);
      } else finish();
      setTimeout(finish, 4200);
    }));
    return { tasks, heroBases };
  }

  let webpSupport = null;
  function supportsWebp() {
    if (webpSupport !== null) return webpSupport;
    try {
      const canvas = document.createElement('canvas');
      webpSupport = canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    } catch (e) { webpSupport = false; }
    return webpSupport;
  }

  // Uneven ease: quick, held, quick, held, then a gentle landing.
  const PACE = [[0, 0], [0.08, 0.05], [0.14, 0.12], [0.21, 0.17], [0.29, 0.3], [0.36, 0.36], [0.45, 0.49], [0.52, 0.55], [0.6, 0.67], [0.68, 0.73], [0.77, 0.83], [0.84, 0.88], [0.92, 0.95], [1, 1]];
  function paced(t) {
    for (let i = 1; i < PACE.length; i++) {
      if (t <= PACE[i][0]) {
        const [t0, p0] = PACE[i - 1];
        const [t1, p1] = PACE[i];
        const k = (t - t0) / (t1 - t0);
        return p0 + (p1 - p0) * k;
      }
    }
    return 1;
  }

  function runProgress({ frames, total, update, done, minDuration, maxDuration }) {
    const started = performance.now();
    let loaded = 0;
    tasksLoaded(frames, () => { loaded += 1; });
    const tick = () => {
      const elapsed = performance.now() - started;
      const localLoaded = getLoaded(frames);
      const totalCount = total();
      const t = Math.min(1, elapsed / minDuration);
      let pct = Math.min(paced(t), localLoaded / totalCount);
      if (elapsed >= maxDuration) pct = 1;
      update(Math.round(pct * 100), pct);
      if ((elapsed >= minDuration && localLoaded >= totalCount) || elapsed >= maxDuration) {
        update(100, 1);
        setTimeout(() => { if (!finished) { finished = true; done(); } }, reduce ? 40 : 180);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  // Small helper layer so both loaders can feed the same engine.
  const frameStore = new WeakMap();
  function trackFrames(tasks) {
    const state = { loaded: 0, total: tasks.length };
    state.tasks = tasks;
    state.promise = Promise.all(tasks.map((task) => Promise.resolve(task).then(() => { state.loaded += 1; })));
    return state;
  }
  function tasksLoaded(state, cb) { state.callback = cb; }
  function getLoaded(state) { return state.loaded; }

  /* ------------------------------------------------------------------------
     Loader 1 — counter and image reveal
     ------------------------------------------------------------------------ */
  function startCounterLoader() {
    const C = window.NEXUS_CONTENT;
    const theme = root.dataset.loader1Theme || 'dark';
    const base = 'assets/img';
    const logo = `assets/img/logos/nexus-logo-${(theme === 'dark') ? 'light' : 'dark'}.svg`;
    const loaderBases = (C.loaderImages || []).slice(0, 8);
    const heroBase = C.loaderHero && C.loaderHero[build] ? C.loaderHero[build].base : (loaderBases[0] || '');
    heroImageUrl = `${base}/${heroBase}.jpg`;

    loader = document.createElement('div');
    loader.className = 'loader loader--counter';
    loader.dataset.loaderTheme = theme;
    loader.setAttribute('role', 'progressbar');
    loader.setAttribute('aria-label', 'Loading Nexus Creative Agency');
    loader.setAttribute('aria-valuemin', '0');
    loader.setAttribute('aria-valuemax', '100');
    loader.setAttribute('aria-valuenow', '0');
    loader.innerHTML = `
      <div class="loader__grain" aria-hidden="true"></div>
      <div class="loader1__top">
        <span class="loader__brand"><img src="${logo}" alt="Nexus Creative Agency" width="430" height="96"></span>
        <div class="loader1__meta"><span>Accra, Ghana</span><span class="loader1__loading">Loading</span></div>
      </div>
      <div class="loader1__frame-wrap" aria-hidden="true">
        <figure class="loader1__frame">
          <img class="loader1__frame-img" src="${loaderBases.length ? `${base}/${loaderBases[0]}.jpg` : heroImageUrl}" alt="">
        </figure>
      </div>
      <div class="loader1__bottom">
        <div class="loader1__counter-wrap" aria-hidden="true">
          <div class="loader1__counter"></div>
          <span class="loader1__percent">%</span>
        </div>
        <div class="loader1__tagline">Ideas That Move Brands.
          <span class="loader1__caption">${(C.brand && C.brand.disciplines ? C.brand.disciplines.join(' · ') : '')}</span>
        </div>
      </div>
    `;
    document.body.appendChild(loader);

    const frame = loader.querySelector('.loader1__frame');
    const frameImg = loader.querySelector('.loader1__frame-img');
    const counterEl = loader.querySelector('.loader1__counter');
    const slotCounter = new SlotCounter(counterEl, 3, reduce);
    slotCounter.set(0, true);

    // Contact-sheet images are small JPEGs so they appear instantly.
    loaderBases.forEach((b) => { const im = new Image(); im.src = `${base}/${b}.jpg`; });

    // Real preloading: all hero images (de-duplicated) + the web fonts.
    const heroBases = new Set();
    Array.from(document.querySelectorAll('[data-hero-preload]')).forEach((node) => {
      if (node.dataset.heroBase) heroBases.add(node.dataset.heroBase);
    });
    const imageTasks = Array.from(heroBases).map((b) => new Promise((resolve) => {
      const im = new Image();
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      im.onload = im.onerror = finish;
      im.src = `${base}/${b}${supportsWebp() ? '.webp' : '.jpg'}`;
      setTimeout(finish, 4200);
    }));
    const fontTask = new Promise((resolve) => {
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(finish).catch(finish);
      else finish();
      setTimeout(finish, 4200);
    });
    const tasks = [...imageTasks, fontTask];
    const state = { loaded: 0, total: tasks.length };
    tasks.forEach((task) => Promise.resolve(task).then(() => { state.loaded += 1; }));

    let currentCycle = 0;
    let showHero = reduce;
    let elapsed = 0;
    let lastProgress = 0;
    const minDuration = reduce ? 380 : 2200;
    const maxDuration = reduce ? 1900 : 4000;

    if (reduce) {
      frameImg.src = heroImageUrl;
    } else {
      const swap = (src) => {
        frameImg.src = src;
        if (frameImg.animate) {
          frameImg.animate(
            [{ transform: 'scale(1.085)', opacity: .86 }, { transform: 'scale(1)', opacity: 1 }],
            { duration: 330, easing: 'cubic-bezier(.16, 1, .3, 1)' }
          );
        }
      };
      cyclesId = window.setInterval(() => {
        if (finished || showHero || document.hidden) return;
        if (lastProgress >= 88) {
          showHero = true;
          swap(heroImageUrl);
          return;
        }
        currentCycle = (currentCycle + 1) % Math.max(loaderBases.length, 1);
        swap(`${base}/${loaderBases[currentCycle] || heroBase}.jpg`);
      }, 315);
    }

    const started = performance.now();
    const update = (pct) => {
      lastProgress = pct;
      slotCounter.set(pct);
      loader.setAttribute('aria-valuenow', String(pct));
    };

    const tick = () => {
      const now = performance.now();
      elapsed = now - started;
      const t = Math.min(1, elapsed / minDuration);
      const pct = Math.min(paced(t), state.loaded / state.total);
      const displayPct = elapsed >= maxDuration ? 100 : Math.round(pct * 100);
      update(displayPct);
      if ((elapsed >= minDuration && state.loaded >= state.total) || elapsed >= maxDuration) {
        update(100);
        slotCounter.flush(100);
        showHero = true;
        if (frameImg.getAttribute('src') !== heroImageUrl) frameImg.src = heroImageUrl;
        setTimeout(beginCounterHandoff, reduce ? 20 : 200);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    function beginCounterHandoff() {
      if (finished) return;
      finished = true;
      clearInterval(cyclesId);
      clearInterval(slotId);
      if (reduce) {
        finishHandoff();
        loader.classList.add('is-leaving');
        cleanupTimer = setTimeout(cleanup, 380);
        return;
      }
      const waitForImage = () => new Promise((resolve) => {
        if (frameImg.complete) return resolve();
        let done = false;
        const finish = () => { if (!done) { done = true; resolve(); } };
        frameImg.addEventListener('load', finish, { once: true });
        frameImg.addEventListener('error', finish, { once: true });
        setTimeout(finish, 450);
      });
      waitForImage().then(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))).then(() => {
        const rect = frame.getBoundingClientRect();
        const scale = Math.max(window.innerWidth / Math.max(rect.width, 1), window.innerHeight / Math.max(rect.height, 1)) + 0.012;
        loader.style.setProperty('--handoff-scale', scale.toFixed(4));
        loader.classList.add('is-handoff');
        finishHandoff();
        cleanupTimer = setTimeout(() => {
          loader.classList.add('is-leaving');
          cleanupTimer = setTimeout(cleanup, 420);
        }, 1080);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Loader 2 — aperture iris
     ------------------------------------------------------------------------ */
  function startIrisLoader() {
    const C = window.NEXUS_CONTENT;
    const theme = root.dataset.loader2Theme || 'dark';
    const logo = `assets/img/logos/nexus-logo-${(theme === 'dark') ? 'light' : 'dark'}.svg`;
    const words = ['Photography', 'Videography', 'Design', 'Branding', 'Advertising'];
    const RING_R = 150;
    const RING_C = 2 * Math.PI * RING_R;

    loader = document.createElement('div');
    loader.className = 'loader loader--iris';
    loader.dataset.loaderTheme = theme;
    loader.setAttribute('role', 'progressbar');
    loader.setAttribute('aria-label', 'Loading Nexus Creative Agency');
    loader.setAttribute('aria-valuemin', '0');
    loader.setAttribute('aria-valuemax', '100');
    loader.setAttribute('aria-valuenow', '0');
    loader.innerHTML = `
      <div class="loader2__surface" aria-hidden="true">
        <span class="loader2__orb loader2__orb--a"></span>
        <span class="loader2__orb loader2__orb--b"></span>
        <div class="loader__grain"></div>
      </div>
      <div class="loader2__content">
        <div class="loader2__top">
          <span class="loader__brand"><img src="${logo}" alt="Nexus Creative Agency" width="430" height="96"></span>
          <span class="loader2__meta">Accra, Ghana</span>
        </div>
        <div class="loader2__center">
          <div class="loader2__lens">
            <svg class="loader2__ring" viewBox="0 0 320 320" aria-hidden="true">
              <circle class="ring-track" cx="160" cy="160" r="${RING_R}"></circle>
              <circle class="ring-progress" cx="160" cy="160" r="${RING_R}" stroke-dasharray="${RING_C.toFixed(2)}" stroke-dashoffset="${RING_C.toFixed(2)}"></circle>
            </svg>
            <svg class="loader2__iris" viewBox="0 0 240 240" data-theme="${theme}" aria-hidden="true">
              <defs>
                <linearGradient id="irisBladeGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#3C4558"/><stop offset=".5" stop-color="#1C2332"/><stop offset="1" stop-color="#070A11"/>
                </linearGradient>
                <radialGradient id="irisCoreGrad" cx=".5" cy=".5" r=".5">
                  <stop offset="0" stop-color="#FFD37A"/><stop offset=".5" stop-color="#FF8A2A"/><stop offset="1" stop-color="#0B101A"/>
                </radialGradient>
              </defs>
              <circle class="iris-well" cx="120" cy="120" r="108"></circle>
              <g class="iris-blades"></g>
              <circle class="iris-core" cx="120" cy="120" r="8" fill="url(#irisCoreGrad)" opacity="0"></circle>
            </svg>
            <span class="loader2__iris-glow" aria-hidden="true"></span>
          </div>
          <div class="loader2__slot" aria-hidden="true"><span class="loader2__word">${words[0]}</span></div>
          <p class="loader2__tagline">Ideas That Move Brands.</p>
        </div>
        <div class="loader2__bottom">
          <span class="loader2__status">Loading</span>
          <span class="loader2__percent" aria-hidden="true">0%</span>
        </div>
      </div>
    `;
    document.body.appendChild(loader);

    const ringProgress = loader.querySelector('.ring-progress');
    const percentEl = loader.querySelector('.loader2__percent');
    const tagline = loader.querySelector('.loader2__tagline');
    const bladesGroup = loader.querySelector('.iris-blades');
    const irisCore = loader.querySelector('.iris-core');
    const slot = loader.querySelector('.loader2__slot');
    const surface = loader.querySelector('.loader2__surface');
    let currentWord = loader.querySelector('.loader2__word');
    let bladeR = 2;
    let bladeRBase = 2;

    // Build six blades that close the lens at r=2 and open a hexagon at r=100.
    function bladePath(index, r, R) {
      const cx = 120, cy = 120;
      const a0 = (index * 60 - 30) * Math.PI / 180;
      const a1 = (index * 60 + 30) * Math.PI / 180;
      const rr = Math.min(r, R - 2);
      const p = (rad, ang) => `${(cx + rad * Math.cos(ang)).toFixed(2)} ${(cy + rad * Math.sin(ang)).toFixed(2)}`;
      return `M${p(rr, a0)} L${p(rr, a1)} L${p(R, a1)} A${R} ${R} 0 0 0 ${p(R, a0)} Z`;
    }
    function buildBlades(r) {
      const R = 107;
      bladesGroup.innerHTML = '';
      for (let i = 0; i < 6; i++) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('class', 'iris-blade');
        path.setAttribute('d', bladePath(i, r, R));
        bladesGroup.appendChild(path);
      }
    }
    function setIris(r, rotation) {
      bladeR = r;
      const R = 107;
      for (let i = 0; i < 6; i++) bladesGroup.children[i].setAttribute('d', bladePath(i, Math.min(r, R - 2), R));
      bladesGroup.style.transform = `rotate(${rotation}deg)`;
      bladesGroup.style.transformOrigin = '120px 120px';
      irisCore.setAttribute('opacity', String(Math.min(1, Math.max(0, (r - 28) / 70))));
    }
    buildBlades(2);
    setIris(2, 0);

    let pct = 0;
    let taglineShown = false;
    let wordIndex = 0;
    let wordsStarted = false;
    function setWord(next, animate) {
      if (!animate || reduce) {
        currentWord.textContent = next;
        return;
      }
      const incoming = document.createElement('span');
      incoming.className = 'loader2__word';
      incoming.textContent = next;
      incoming.style.opacity = '0';
      incoming.style.transform = 'translateY(110%)';
      slot.appendChild(incoming);
      const out = currentWord.animate(
        [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-110%)', opacity: 0 }],
        { duration: 380, easing: 'cubic-bezier(.22,.61,.36,1)' }
      );
      out.onfinish = () => { if (currentWord && currentWord !== incoming) currentWord.remove(); };
      incoming.animate(
        [{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
        { duration: 430, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }
      );
      currentWord = incoming;
    }
    if (!reduce) {
      slotId = window.setInterval(() => {
        if (finished || document.hidden) return;
        wordIndex = (wordIndex + 1) % words.length;
        setWord(words[wordIndex], true);
      }, 600);
    }

    // Real preloading again.
    const heroBases = new Set();
    Array.from(document.querySelectorAll('[data-hero-preload]')).forEach((node) => {
      if (node.dataset.heroBase) heroBases.add(node.dataset.heroBase);
    });
    const imageTasks = Array.from(heroBases).map((b) => new Promise((resolve) => {
      const im = new Image();
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      im.onload = im.onerror = finish;
      im.src = `assets/img/${b}${supportsWebp() ? '.webp' : '.jpg'}`;
      setTimeout(finish, 4200);
    }));
    const fontTask = new Promise((resolve) => {
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(finish).catch(finish);
      else finish();
      setTimeout(finish, 4200);
    });
    const tasks = [...imageTasks, fontTask];
    const state = { loaded: 0, total: tasks.length };
    tasks.forEach((task) => Promise.resolve(task).then(() => { state.loaded += 1; }));

    const minDuration = reduce ? 380 : 2200;
    const maxDuration = reduce ? 1900 : 4000;
    const started = performance.now();
    const update = (value, ratio) => {
      pct = value;
      ringProgress.style.strokeDashoffset = String(RING_C * (1 - Math.min(1, ratio)));
      percentEl.textContent = `${value}%`;
      loader.setAttribute('aria-valuenow', String(value));
      if (!taglineShown && value >= 70) { taglineShown = true; tagline.classList.add('is-visible'); }
      // The blades stay closed while loading; they only open on hand-off.
      if (value >= 100) {
        if (!wordsStarted) wordsStarted = true;
      }
    };
    const tick = () => {
      const now = performance.now();
      const elapsed = now - started;
      const t = Math.min(1, elapsed / minDuration);
      const progress = Math.min(paced(t), state.loaded / state.total);
      const display = elapsed >= maxDuration ? 100 : Math.round(progress * 100);
      update(display, elapsed >= maxDuration ? 1 : progress);
      if ((elapsed >= minDuration && state.loaded >= state.total) || elapsed >= maxDuration) {
        update(100, 1);
        setTimeout(beginIrisHandoff, reduce ? 20 : 220);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    function beginIrisHandoff() {
      if (finished) return;
      finished = true;
      clearInterval(slotId);
      if (reduce) {
        finishHandoff();
        loader.classList.add('is-leaving');
        cleanupTimer = setTimeout(cleanup, 360);
        return;
      }
      loader.classList.add('is-handoff');
      finishHandoff();
      const start = performance.now();
      const endRadius = Math.hypot(window.innerWidth, window.innerHeight) * 0.68;
      const duration = 1320;
      const animateOpen = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 4);
        surface.style.setProperty('--iris', `${(eased * endRadius).toFixed(1)}px`);
        setIris(2 + eased * 100, eased * 46);
        if (t < 1) {
          requestAnimationFrame(animateOpen);
        } else {
          loader.classList.add('is-leaving');
          cleanupTimer = setTimeout(cleanup, 320);
        }
      };
      requestAnimationFrame(animateOpen);
    }
  }

  /* ------------------------------------------------------------------------
     Slot counter (tabular digits, each digit rolls like a slot reel)
     ------------------------------------------------------------------------ */
  class SlotCounter {
    constructor(el, digits, reduce) {
      this.el = el;
      this.digits = digits;
      this.reduce = reduce;
      this.cells = [];
      for (let i = 0; i < digits; i++) {
        const cell = document.createElement('span');
        cell.className = 'slot';
        const digit = document.createElement('span');
        digit.className = 'slot__digit';
        digit.textContent = '0';
        cell.appendChild(digit);
        cell._value = 0;
        cell._desired = 0;
        cell._anim = null;
        el.appendChild(cell);
        this.cells.push(cell);
      }
      this.value = 0;
    }
    set(value, immediate) {
      const padded = String(Math.max(0, Math.min(100, value))).padStart(this.digits, '0').slice(-this.digits);
      for (let i = 0; i < this.digits; i++) {
        const cell = this.cells[i];
        const d = Number(padded[i]);
        if (d === cell._desired) continue;
        cell._desired = d;
        if (immediate || this.reduce) {
          if (cell._anim) { try { cell._anim.cancel(); } catch (e) {} cell._anim = null; }
          cell.replaceChildren(Object.assign(document.createElement('span'), { className: 'slot__digit', textContent: String(d) }));
          cell._value = d;
        } else if (!cell._anim) {
          this.roll(cell, cell._value, d);
        }
      }
    }
    roll(cell, from, to) {
      if (from === to) {
        cell.replaceChildren(Object.assign(document.createElement('span'), { className: 'slot__digit', textContent: String(to) }));
        cell._value = to;
        return;
      }
      const track = document.createElement('span');
      track.className = 'slot__track';
      const a = document.createElement('span'); a.className = 'slot__digit'; a.textContent = String(from);
      const b = document.createElement('span'); b.className = 'slot__digit'; b.textContent = String(to);
      track.append(a, b);
      cell.replaceChildren(track);
      const anim = track.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-50%)' }],
        { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
      cell._anim = anim;
      anim.onfinish = () => {
        cell._anim = null;
        cell._value = to;
        cell.replaceChildren(Object.assign(document.createElement('span'), { className: 'slot__digit', textContent: String(to) }));
        if (cell._desired !== to) this.roll(cell, to, cell._desired);
      };
      anim.oncancel = () => { cell._anim = null; };
    }
    flush(value) {
      if (this.value === value) return;
      this.value = value;
      this.set(value, true);
    }
  }
})();
