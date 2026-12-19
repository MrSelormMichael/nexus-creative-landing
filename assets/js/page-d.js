/* ==========================================================================
   Build D — Editorial Reel behaviours
   - twin vertical photo reels with hover/tap pause and scroll speed boost
   - rotating discipline ticker
   - typographic services accordion with cursor-lagging image preview
   - work-row parallax
   - sticky giant-numeral process stepper
   - client tiles that flip to cobalt
   ========================================================================== */
(function () {
  'use strict';

  Nexus.ready(function () {
    initEditorialReel();
    initTickerD();
    initServicesD();
    initWorkD();
    initProcessD();
    initClientsD();
  });

  /* ------------------------------------------------------------------------
     Hero vertical reels
     ------------------------------------------------------------------------ */
  function initEditorialReel() {
    const hero = document.querySelector('.hero-d');
    if (!hero) return;
    const cols = Array.from(hero.querySelectorAll('[data-reel-col]'));
    const items = Array.from(hero.querySelectorAll('[data-reel-item]'));
    const reduce = Nexus.reduceMotion;
    if (reduce) {
      hero.classList.add('is-entered');
      return;
    }
    // Slide columns in from opposite sides once the loader hands over.
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-entered')));

    const state = cols.map((col, i) => {
      const track = col.querySelector('[data-reel-track]');
      const set = col.querySelector('.reel-set');
      return {
        col, track, set, index: i, dir: i === 0 ? -1 : 1, speed: i === 0 ? 25 : 21,
        setHeight: 0, offset: 0, hoverCount: 0, tapped: 0, visible: true
      };
    });

    function measure() {
      state.forEach((s) => {
        s.setHeight = s.set ? s.set.offsetHeight : 0;
        if (!s.setHeight) return;
        // Up starts at 0; down starts one full loop below so the second copy is seamless.
        if (s.dir > 0) s.offset = -s.setHeight;
        else s.offset = 0;
        s.track.style.transform = `translate3d(0, ${s.offset.toFixed(1)}px, 0)`;
      });
    }
    measure();
    window.addEventListener('resize', measure, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure).catch(() => {});

    let boost = 0;
    let last = performance.now();
    let raf = 0;

    window.addEventListener('scroll', () => {
      if (hero.getBoundingClientRect().bottom > 0 && hero.getBoundingClientRect().top < window.innerHeight) {
        boost = Math.min(2.4, boost + 0.32);
      }
    }, { passive: true });

    // Pause individual columns while images are hovered (mouse) or tapped (touch).
    items.forEach((item) => {
      const col = item.closest('[data-reel-col]');
      const idx = col ? Number(col.dataset.reelCol) : 0;
      const s = state[idx];
      if (!s) return;
      item.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        s.hoverCount += 1;
      });
      item.addEventListener('pointerleave', (event) => {
        if (event.pointerType !== 'mouse') return;
        s.hoverCount = Math.max(0, s.hoverCount - 1);
      });
      item.addEventListener('click', (event) => {
        if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
        const wasTapped = item.classList.toggle('is-tapped');
        s.tapped += wasTapped ? 1 : -1;
        s.tapped = Math.max(0, s.tapped);
      });
    });

    // Only animate while the hero is on screen.
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const idx = cols.indexOf(entry.target);
          if (idx >= 0) state[idx].visible = entry.isIntersecting;
        });
      }, { rootMargin: '10% 0px 10% 0px' });
      cols.forEach((col) => io.observe(col));
    }

    function frame(now) {
      raf = 0;
      const dt = Math.min(60, Math.max(0, now - last));
      last = now;
      boost *= 0.94;
      if (!document.hidden) {
        state.forEach((s) => {
          if (!s.setHeight || !s.visible) return;
          if (!hero.classList.contains('is-entered')) return;
          const paused = s.hoverCount > 0 || s.tapped > 0 || dragPaused;
          if (paused) return;
          const speed = s.speed * (1 + boost);
          s.offset += s.dir * speed * (dt / 1000);
          if (s.dir > 0) {
            if (s.offset >= 0) s.offset -= s.setHeight;
          } else {
            if (s.offset <= -s.setHeight) s.offset += s.setHeight;
          }
          s.track.style.transform = `translate3d(0, ${s.offset.toFixed(2)}px, 0)`;
        });
      }
      raf = requestAnimationFrame(frame);
    }

    let dragPaused = false;
    // A touch swipe over the hero scrolls the page; we only pause the reels while a tap is active.
    document.addEventListener('visibilitychange', () => { last = performance.now(); });
    raf = requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------------
     Hero discipline ticker
     ------------------------------------------------------------------------ */
  function initTickerD() {
    const track = document.querySelector('[data-d-ticker]');
    if (!track) return;
    const words = Array.from(track.children);
    if (Nexus.reduceMotion) return;
    let index = 0;
    const step = 1.5; // em; matches CSS
    const tick = () => {
      if (document.hidden) return;
      index += 1;
      track.style.transform = `translateY(-${(index * step).toFixed(2)}em)`;
      if (index >= words.length - 1) {
        window.setTimeout(() => {
          track.style.transition = 'none';
          track.style.transform = 'translateY(0em)';
          index = 0;
          void track.offsetHeight;
          requestAnimationFrame(() => { track.style.transition = ''; });
        }, 600);
      }
    };
    window.setInterval(tick, 2500);
  }

  /* ------------------------------------------------------------------------
     Services typographic accordion + floating preview
     ------------------------------------------------------------------------ */
  function initServicesD() {
    const rows = Array.from(document.querySelectorAll('[data-service-row]'));
    if (!rows.length) return;
    const preview = document.querySelector('[data-service-preview]');
    const previewImg = preview ? preview.querySelector('[data-service-preview-img]') : null;
    const previewLabel = preview ? preview.querySelector('[data-service-preview-label]') : null;
    let previewVisible = false;
    let targetX = 0, targetY = 0, posX = 0, posY = 0, raf = 0;

    function setPreview(x, y, base, title) {
      if (!preview) return;
      if (previewImg && previewImg.getAttribute('src') !== `assets/img/${base}.jpg`) previewImg.src = `assets/img/${base}.jpg`;
      if (previewLabel) previewLabel.textContent = title;
      targetX = x;
      targetY = y;
      if (!previewVisible) {
        posX = x;
        posY = y;
        applyPreview();
      }
      previewVisible = true;
      preview.classList.add('is-visible');
      if (!raf) raf = requestAnimationFrame(movePreview);
    }
    function applyPreview() {
      if (!preview) return;
      const x = Math.max(128, Math.min(window.innerWidth - 128, posX));
      const y = Math.max(150, Math.min(window.innerHeight - 150, posY));
      preview.style.setProperty('--p-x', `${x.toFixed(1)}px`);
      preview.style.setProperty('--p-y', `${y.toFixed(1)}px`);
    }
    function hidePreview() {
      previewVisible = false;
      if (preview) preview.classList.remove('is-visible');
    }
    function movePreview() {
      raf = 0;
      posX += (targetX - posX) * 0.12;
      posY += (targetY - posY) * 0.12;
      applyPreview();
      if (previewVisible && (Math.abs(targetX - posX) > 0.25 || Math.abs(targetY - posY) > 0.25)) {
        raf = requestAnimationFrame(movePreview);
      }
    }

    rows.forEach((row) => {
      const toggle = row.querySelector('[data-service-toggle]');
      if (!toggle) return;
      toggle.addEventListener('click', () => {
        const isOpen = row.classList.contains('is-open');
        rows.forEach((other) => {
          other.classList.remove('is-open');
          const otherToggle = other.querySelector('[data-service-toggle]');
          if (otherToggle) otherToggle.setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          row.classList.add('is-open');
          toggle.setAttribute('aria-expanded', 'true');
        }
      });

      if (!preview) return;
      const base = toggle.dataset.preview || '';
      const title = toggle.dataset.title || '';
      toggle.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        setPreview(event.clientX + 96, event.clientY, base, title);
      });
      toggle.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse' || !previewVisible) return;
        targetX = Math.max(128, Math.min(window.innerWidth - 128, event.clientX + 96));
        targetY = Math.max(150, Math.min(window.innerHeight - 150, event.clientY));
        if (!raf) raf = requestAnimationFrame(movePreview);
      });
      toggle.addEventListener('pointerleave', (event) => {
        if (event.pointerType !== 'mouse') return;
        hidePreview();
      });
      toggle.addEventListener('focus', () => {
        let visible = true;
        try { visible = toggle.matches(':focus-visible'); } catch (e) {}
        if (!visible) return;
        const rect = toggle.getBoundingClientRect();
        setPreview(rect.right - 40, rect.top + rect.height / 2, base, title);
      });
      toggle.addEventListener('blur', hidePreview);
    });
    document.addEventListener('scroll', () => {
      if (previewVisible) hidePreview();
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Work rows — subtle parallax
     ------------------------------------------------------------------------ */
  function initWorkD() {
    const images = Array.from(document.querySelectorAll('.work-row-d__media img'));
    if (!images.length || Nexus.reduceMotion) return;
    function apply({ vh }) {
      images.forEach((img) => {
        const media = img.closest('.work-row-d__media');
        if (!media) return;
        const rect = media.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) {
          img.style.setProperty('--py', '0px');
          return;
        }
        const center = rect.top + rect.height / 2;
        const ratio = (center - vh / 2) / vh;
        const shift = Math.max(-22, Math.min(22, -ratio * 42));
        img.style.setProperty('--py', `${shift.toFixed(2)}px`);
      });
    }
    Nexus.onScroll(apply);
  }

  /* ------------------------------------------------------------------------
     Process — giant numeral stepper
     ------------------------------------------------------------------------ */
  function initProcessD() {
    const pin = document.querySelector('[data-process-d]');
    if (!pin) return;
    const panels = Array.from(pin.querySelectorAll('[data-d-panel]'));
    const rails = Array.from(pin.querySelectorAll('[data-d-rail]'));
    const ghost = pin.querySelector('[data-d-ghost]');
    const desktop = window.matchMedia('(min-width: 900px)');
    if (!panels.length) return;

    function setActive(index) {
      panels.forEach((panel, i) => panel.classList.toggle('is-active', i === index));
      rails.forEach((rail, i) => rail.classList.toggle('is-active', i === index));
      if (ghost && panels[index]) {
        const num = panels[index].querySelector('.process-d__panel-num');
        ghost.textContent = num ? num.textContent : String(index + 1).padStart(2, '0');
      }
    }
    function update() {
      if (!pin.classList.contains('is-pinned')) return;
      const rect = pin.getBoundingClientRect();
      const total = Math.max(1, pin.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / total));
      const index = Math.min(panels.length - 1, Math.floor(p * panels.length));
      setActive(index);
    }
    let mode = null;
    function applyMode() {
      const shouldPin = desktop.matches && !Nexus.reduceMotion;
      if (mode === shouldPin) { if (shouldPin) update(); return; }
      mode = shouldPin;
      pin.classList.toggle('is-pinned', shouldPin);
      if (shouldPin) { setActive(0); update(); }
      else {
        panels.forEach((panel) => panel.classList.remove('is-active'));
        rails.forEach((rail) => rail.classList.remove('is-active'));
      }
    }
    Nexus.onScroll(update);
    desktop.addEventListener('change', applyMode);
    window.addEventListener('resize', applyMode, { passive: true });
    applyMode();
  }

  /* ------------------------------------------------------------------------
     Client tiles — tap/keyboard equivalent for the cobalt hover
     ------------------------------------------------------------------------ */
  function initClientsD() {
    const tiles = Array.from(document.querySelectorAll('[data-client-tile]'));
    if (!tiles.length) return;
    tiles.forEach((tile) => {
      tile.addEventListener('click', () => tile.classList.toggle('is-flipped'));
      tile.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          tile.classList.toggle('is-flipped');
        }
      });
    });
  }
})();
