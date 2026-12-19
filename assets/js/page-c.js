/* ==========================================================================
   Build C — Aurora Coverflow behaviours
   - 3D coverflow (autoplay, drag, swipe, wheel, arrows, dots, pause)
   - values chips (hover on desktop, tap anywhere)
   - pinned horizontal services rail with aurora colour shifts
   - masonry filters with FLIP layout transitions
   - curved process path draw + node lighting
   - confetti on successful form handoff
   ========================================================================== */
(function () {
  'use strict';

  Nexus.ready(function () {
    initParallaxC();
    initCoverflowC();
    initValuesC();
    initServicesC();
    initWorkC();
    initProcessC();
    initConfettiC();
  });

  /* ------------------------------------------------------------------------
     Aurora + floating icon parallax
     ------------------------------------------------------------------------ */
  function initParallaxC() {
    const aurora = document.querySelector('[data-aurora]');
    const hero = document.querySelector('.hero-c');
    if (!aurora && !hero) return;
    if (Nexus.reduceMotion || !window.matchMedia('(hover: hover)').matches) return;
    let targetX = 0, targetY = 0, curX = 0, curY = 0, raf = 0;
    function loop() {
      raf = 0;
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;
      if (aurora) {
        aurora.style.setProperty('--ax', `${(-curX * 30).toFixed(1)}px`);
        aurora.style.setProperty('--ay', `${(-curY * 24).toFixed(1)}px`);
      }
      if (hero) {
        hero.style.setProperty('--px', curX.toFixed(3));
        hero.style.setProperty('--py', curY.toFixed(3));
      }
      if (Math.abs(targetX - curX) > 0.002 || Math.abs(targetY - curY) > 0.002) {
        raf = requestAnimationFrame(loop);
      }
    }
    window.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      targetX = (event.clientX / window.innerWidth) * 2 - 1;
      targetY = (event.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Coverflow
     ------------------------------------------------------------------------ */
  function initCoverflowC() {
    const root = document.querySelector('[data-coverflow]');
    if (!root) return;
    const stage = root.querySelector('.coverflow__stage');
    const cards = Array.from(root.querySelectorAll('[data-cover-card]'));
    const dots = Array.from(root.querySelectorAll('[data-cover-dot]'));
    const pauseBtn = root.querySelector('[data-cover-pause]');
    const prevBtn = root.querySelector('[data-cover-prev]');
    const nextBtn = root.querySelector('[data-cover-next]');
    const status = root.querySelector('[data-cover-status]');
    if (!cards.length) return;

    const n = cards.length;
    const INTERVAL = 4000;
    const reduce = Nexus.reduceMotion;
    let current = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    let manualPaused = reduce;
    let hoverPause = false;
    let focusPause = false;
    let dragPause = false;
    let suppressClick = false;
    let wheelLock = 0;
    const titles = cards.map((card) => (card.querySelector('.cover-card__title') || {}).textContent || '');
    const cardsByIndex = new Map(cards.map((card, i) => [i, card]));

    function titleOf(index) {
      const card = cardsByIndex.get(index);
      const el = card ? card.querySelector('.cover-card__title') : null;
      return el ? el.textContent : titles[index] || '';
    }

    function setAria(card, index) {
      const active = index === current;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-label', active ? `View ${titleOf(index)} details` : `Bring ${titleOf(index)} to the centre`);
      if (active) {
        card.setAttribute('aria-current', 'true');
        card.setAttribute('data-cursor', 'View');
      } else {
        card.removeAttribute('aria-current');
        card.removeAttribute('data-cursor');
      }
    }

    function apply(animateWrap) {
      cards.forEach((card, i) => {
        let off = i - current;
        if (off > n / 2) off -= n;
        if (off < -n / 2) off += n;
        const old = Number(card.dataset.offset);
        const wrap = animateWrap && old !== off && Math.abs(old - off) > 3;
        if (wrap) {
          card.style.transition = 'none';
          card.dataset.offset = String(off);
          void card.offsetWidth;
          requestAnimationFrame(() => { card.style.transition = ''; });
        } else {
          card.dataset.offset = String(off);
        }
        card.dataset.current = off === 0 ? 'true' : 'false';
        setAria(card, i);
      });
      dots.forEach((dot, i) => {
        if (i === current) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (status) status.textContent = `Showing ${titleOf(current)}`;
    }

    function goTo(index) {
      const next = ((index % n) + n) % n;
      if (next === current) return;
      current = next;
      elapsed = 0;
      lastTime = performance.now();
      apply(true);
      resetTilt();
    }

    function next() { goTo(current + 1); }
    function previous() { goTo(current - 1); }

    function updatePauseButton() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute('aria-pressed', manualPaused ? 'true' : 'false');
      pauseBtn.setAttribute('aria-label', manualPaused ? 'Play coverflow' : 'Pause coverflow');
    }

    if (prevBtn) prevBtn.addEventListener('click', previous);
    if (nextBtn) nextBtn.addEventListener('click', next);
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        manualPaused = !manualPaused;
        if (!manualPaused) focusPause = false;
        lastTime = performance.now();
        updatePauseButton();
      });
    }
    dots.forEach((dot) => {
      dot.addEventListener('click', () => goTo(Number(dot.dataset.coverDot)));
    });

    // Card interactions: side cards centre, active card opens the shared detail dialog.
    cards.forEach((card) => {
      card.addEventListener('click', (event) => {
        if (suppressClick) return;
        const index = Number(card.dataset.index);
        if (index !== current) {
          event.preventDefault();
          event.stopPropagation();
          goTo(index);
        }
      });
    });

    // Drag / swipe
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let dragX = 0;
    let moved = false;
    root.addEventListener('dragstart', (event) => event.preventDefault());
    root.addEventListener('pointerdown', (event) => {
      if (event.target.closest('.coverflow__dock')) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      dragX = 0;
      moved = false;
      dragPause = true;
    });
    // Pointer capture is intentionally avoided here; capturing on the root
    // would retarget clicks away from the card buttons.
    window.addEventListener('pointermove', (event) => {
      if (pointerId === null || event.pointerId !== pointerId) return;
      dragX = event.clientX - startX;
      const dy = event.clientY - startY;
      if (!moved && Math.abs(dragX) > 7 && Math.abs(dragX) > Math.abs(dy)) {
        moved = true;
        root.classList.add('is-dragging');
      }
      if (moved) {
        root.style.setProperty('--drag-x', `${Math.max(-150, Math.min(150, dragX * 0.32)).toFixed(1)}px`);
      }
    });
    const endDrag = (event) => {
      if (pointerId === null) return;
      if (event && event.pointerId !== undefined && event.pointerId !== pointerId) return;
      const wasMoved = moved;
      const finalDx = dragX;
      pointerId = null;
      moved = false;
      dragX = 0;
      root.classList.remove('is-dragging');
      root.style.setProperty('--drag-x', '0px');
      dragPause = false;
      if (wasMoved) {
        suppressClick = true;
        if (Math.abs(finalDx) >= 40) {
          if (finalDx < 0) next();
          else previous();
        }
        setTimeout(() => { suppressClick = false; }, 360);
      }
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // Capture-phase click suppression after a drag.
    root.addEventListener('click', (event) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);

    // Hover tilt on the active card (max 6 degrees)
    function resetTilt() {
      const active = cardsByIndex.get(current);
      const inner = active ? active.querySelector('.cover-card__inner') : null;
      if (inner) {
        inner.style.setProperty('--rx', '0deg');
        inner.style.setProperty('--ry', '0deg');
      }
    }
    root.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || reduce || root.classList.contains('is-dragging')) return;
      const active = cardsByIndex.get(current);
      if (!active || event.target.closest('.cover-card') !== active) { resetTilt(); return; }
      const rect = active.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)));
      const ny = Math.max(-1, Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)));
      const inner = active.querySelector('.cover-card__inner');
      inner.style.setProperty('--ry', `${(nx * 6).toFixed(2)}deg`);
      inner.style.setProperty('--rx', `${(-ny * 6).toFixed(2)}deg`);
    });
    root.addEventListener('pointerleave', resetTilt);

    // Hover / focus / visibility pause rules
    root.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') hoverPause = true;
    });
    root.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse') { hoverPause = false; resetTilt(); }
    });
    root.addEventListener('focusin', () => {
      let visible = true;
      try { visible = document.activeElement.matches(':focus-visible'); } catch (e) {}
      if (visible) focusPause = true;
    });
    root.addEventListener('focusout', (event) => {
      if (!root.contains(event.relatedTarget)) focusPause = false;
    });
    document.addEventListener('visibilitychange', () => { lastTime = performance.now(); });

    // Keyboard arrows / Home / End
    root.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); previous(); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); next(); }
      else if (event.key === 'Home') { event.preventDefault(); goTo(0); }
      else if (event.key === 'End') { event.preventDefault(); goTo(n - 1); }
    });

    // Horizontal wheel / Shift+wheel
    root.addEventListener('wheel', (event) => {
      if (event.target.closest('.coverflow__dock')) return;
      const now = performance.now();
      if (now < wheelLock) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY) * 1.05 && Math.abs(event.deltaX) > 8;
      const shiftWheel = event.shiftKey && Math.abs(event.deltaY) > 8;
      if (!horizontal && !shiftWheel) return;
      event.preventDefault();
      wheelLock = now + 620;
      if ((horizontal ? event.deltaX : event.deltaY) > 0) next();
      else previous();
    }, { passive: false });

    // Autoplay + progress
    function paused() {
      return manualPaused || hoverPause || focusPause || dragPause || document.hidden;
    }
    function frame(now) {
      const dt = Math.min(90, Math.max(0, now - lastTime));
      lastTime = now;
      if (!paused()) {
        elapsed += dt;
        if (elapsed >= INTERVAL) {
          elapsed = 0;
          next();
        }
      }
      requestAnimationFrame(frame);
    }

    // Initial state
    cards.forEach((card, i) => {
      card.dataset.index = String(i);
      setAria(card, i);
    });
    apply(false);
    updatePauseButton();
    if (reduce) {
      manualPaused = true;
      updatePauseButton();
    }
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------------
     Values chips
     ------------------------------------------------------------------------ */
  function initValuesC() {
    const chips = Array.from(document.querySelectorAll('[data-value-chip]'));
    if (!chips.length) return;
    const pinned = new Set();
    const hovered = new Set();

    function refresh(chip) {
      const open = pinned.has(chip) || hovered.has(chip);
      chip.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        if (pinned.has(chip)) pinned.delete(chip);
        else pinned.add(chip);
        refresh(chip);
      });
      chip.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        hovered.add(chip);
        refresh(chip);
      });
      chip.addEventListener('pointerleave', (event) => {
        if (event.pointerType !== 'mouse') return;
        hovered.delete(chip);
        refresh(chip);
      });
      refresh(chip);
    });
  }

  /* ------------------------------------------------------------------------
     Services — pinned horizontal rail + aurora shifts
     ------------------------------------------------------------------------ */
  function initServicesC() {
    const pin = document.querySelector('[data-services-c]');
    if (!pin) return;
    const track = pin.querySelector('[data-services-track]');
    const cards = Array.from(pin.querySelectorAll('.service-card-c'));
    const aurora = document.querySelector('[data-aurora]');
    if (!track || !cards.length) return;
    const desktop = window.matchMedia('(min-width: 981px)');
    const defaultColors = ['#FFD3B8', '#D9CCFF', '#BFE3FF'];
    const palettes = [
      ['#FFD3B8', '#D9CCFF', '#BFE3FF'],
      ['#D9CCFF', '#BFE3FF', '#CFF5E4'],
      ['#CFF5E4', '#FFD3B8', '#D9CCFF'],
      ['#BFE3FF', '#CFF5E4', '#FFD3B8'],
      ['#FFD3B8', '#F5C9E0', '#D9CCFF'],
      ['#D9CCFF', '#FFE1BC', '#CFF5E4'],
      ['#CFF5E4', '#D9CCFF', '#FFD3B8']
    ];
    let extra = 0;
    let activeIndex = -1;

    function setAurora(colors) {
      if (!aurora) return;
      aurora.style.setProperty('--a1', colors[0]);
      aurora.style.setProperty('--a2', colors[1]);
      aurora.style.setProperty('--a3', colors[2]);
    }
    function defaultAurora() {
      activeIndex = -1;
      setAurora(defaultColors);
    }

    function layout() {
      const shouldPin = desktop.matches && !Nexus.reduceMotion;
      if (!shouldPin) {
        pin.classList.remove('is-pinned');
        pin.style.removeProperty('--services-pin-h');
        track.style.transform = '';
        defaultAurora();
        return;
      }
      pin.classList.add('is-pinned');
      const newExtra = Math.max(0, track.scrollWidth - window.innerWidth);
      extra = newExtra;
      pin.style.setProperty('--services-pin-h', `${Math.round(window.innerHeight + newExtra)}px`);
      update();
    }

    function update() {
      if (!pin.classList.contains('is-pinned') || Nexus.reduceMotion) return;
      const rect = pin.getBoundingClientRect();
      const total = Math.max(1, pin.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / total));
      track.style.transform = `translate3d(${(-extra * p).toFixed(2)}px, 0, 0)`;
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
        if (activeIndex !== -1) defaultAurora();
        return;
      }
      const index = Math.min(cards.length - 1, Math.floor(p * cards.length));
      cards.forEach((card, i) => card.classList.toggle('is-current', i === index));
      if (index !== activeIndex) {
        activeIndex = index;
        setAurora(palettes[index] || defaultColors);
      }
    }

    Nexus.onScroll(update);
    desktop.addEventListener('change', layout);
    window.addEventListener('resize', layout, { passive: true });
    layout();
  }

  /* ------------------------------------------------------------------------
     Work — filters with FLIP layout transitions
     ------------------------------------------------------------------------ */
  function initWorkC() {
    const buttons = Array.from(document.querySelectorAll('[data-filter]'));
    const cards = Array.from(document.querySelectorAll('.work-card-c'));
    if (!buttons.length || !cards.length) return;
    let currentFilter = 'all';

    function applyFilter(filter) {
      if (filter === currentFilter) return;
      currentFilter = filter;
      const before = new Map();
      cards.forEach((card) => {
        if (!card.hidden) before.set(card, card.getBoundingClientRect());
      });
      cards.forEach((card) => {
        const cats = (card.dataset.categories || '').split(/\s+/);
        const matches = filter === 'all' || cats.includes(filter);
        card.hidden = !matches;
      });
      buttons.forEach((button) => {
        const active = button.dataset.filter === filter;
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
        button.classList.toggle('is-active', active);
      });
      if (Nexus.reduceMotion) return;
      cards.forEach((card) => {
        if (card.hidden) return;
        const after = card.getBoundingClientRect();
        const first = before.get(card);
        if (first) {
          const dx = first.left - after.left;
          const dy = first.top - after.top;
          if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
            card.animate(
              [{ transform: `translate3d(${dx}px, ${dy}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
              { duration: 680, easing: 'cubic-bezier(.16, 1, .3, 1)' }
            );
          }
        } else {
          card.animate(
            [{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'scale(1)' }],
            { duration: 520, easing: 'cubic-bezier(.16, 1, .3, 1)' }
          );
        }
      });
    }

    buttons.forEach((button) => {
      button.addEventListener('click', () => applyFilter(button.dataset.filter));
    });
  }

  /* ------------------------------------------------------------------------
     Process — scroll-drawn curved path + glowing nodes
     ------------------------------------------------------------------------ */
  function initProcessC() {
    const stage = document.querySelector('[data-process-c]');
    if (!stage) return;
    const path = stage.querySelector('[data-process-path]');
    const nodes = Array.from(stage.querySelectorAll('[data-process-node]'));
    if (path) {
      path.style.strokeDasharray = '1';
      path.style.strokeDashoffset = '1';
    }
    const thresholds = [0.09, 0.28, 0.47, 0.66, 0.85];

    function apply({ vh }) {
      if (Nexus.reduceMotion) {
        if (path) path.style.strokeDashoffset = '0';
        nodes.forEach((node) => node.classList.add('is-lit'));
        return;
      }
      if (window.matchMedia('(max-width: 820px)').matches) {
        if (path) path.style.strokeDashoffset = '0';
        nodes.forEach((node) => node.classList.add('is-lit'));
        return;
      }
      const rect = stage.getBoundingClientRect();
      const start = vh * 0.82;
      const end = vh * 0.22;
      const total = rect.height + start - end;
      const p = Math.min(1, Math.max(0, (start - rect.top) / total));
      if (path) path.style.strokeDashoffset = (1 - p).toFixed(4);
      nodes.forEach((node, i) => node.classList.toggle('is-lit', p >= thresholds[i]));
    }

    Nexus.onScroll(apply);
  }

  /* ------------------------------------------------------------------------
     Confetti on successful form handoff
     ------------------------------------------------------------------------ */
  function initConfettiC() {
    document.addEventListener('nexus:form-success', (event) => {
      if (Nexus.reduceMotion) return;
      const form = event.detail && event.detail.form;
      if (!form) return;
      const card = form.closest('[data-contact-card]');
      const container = card ? card.querySelector('[data-confetti]') : null;
      if (!card || !container) return;
      const mark = form.querySelector('.success-mark');
      const cardRect = card.getBoundingClientRect();
      const originEl = mark || form;
      const originRect = originEl.getBoundingClientRect();
      const ox = originRect.left + originRect.width / 2 - cardRect.left;
      const oy = originRect.top + originRect.height / 2 - cardRect.top;
      const colors = ['#6C4DFF', '#FFD3B8', '#D9CCFF', '#BFE3FF', '#CFF5E4', '#FFFFFF', '#FFB38F'];
      const pieces = 38;
      for (let i = 0; i < pieces; i++) {
        const piece = document.createElement('span');
        piece.style.left = `${ox}px`;
        piece.style.top = `${oy}px`;
        piece.style.width = `${5 + Math.random() * 6}px`;
        piece.style.height = `${7 + Math.random() * 9}px`;
        piece.style.background = colors[i % colors.length];
        piece.style.borderRadius = Math.random() > 0.7 ? '50%' : '2px';
        container.appendChild(piece);
        const angle = (Math.PI * 2 * i) / pieces + Math.random() * 0.5;
        const distance = 90 + Math.random() * 260;
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance - 80 - Math.random() * 100;
        const rotation = (Math.random() - 0.5) * 620;
        const duration = 950 + Math.random() * 650;
        piece.animate(
          [
            { transform: 'translate3d(0, 0, 0) rotate(0deg)', opacity: 0 },
            { transform: 'translate3d(0, 0, 0) rotate(0deg)', opacity: 1, offset: 0.08 },
            { transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rotation.toFixed(0)}deg)`, opacity: 0 }
          ],
          { duration, delay: Math.random() * 100, easing: 'cubic-bezier(.16, .84, .44, 1)', fill: 'forwards' }
        );
        setTimeout(() => piece.remove(), duration + 220);
      }
    });
  }
})();
