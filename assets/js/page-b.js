/* ==========================================================================
   Build B — Cinematic Slider behaviours
   Full-screen autoplay slider, drag/swipe/wheel + arrows, preview dock,
   draggable Values rail, pinned Work case studies, pinned Process timeline.
   ========================================================================== */
(function () {
  'use strict';

  Nexus.ready(function () {
    initCinematicSlider();
    initValuesB();
    initWorkB();
    initProcessB();
  });

  /* ------------------------------------------------------------------------
     Hero slider
     ------------------------------------------------------------------------ */
  function initCinematicSlider() {
    const hero = document.querySelector('.hero-b');
    if (!hero) return;
    const stage = hero.querySelector('[data-b-hero]');
    const slides = Array.from(hero.querySelectorAll('[data-b-slide]'));
    const thumbs = Array.from(hero.querySelectorAll('[data-dock-thumb]'));
    const label = hero.querySelector('[data-b-label]');
    const counter = hero.querySelector('[data-b-count]');
    const status = hero.querySelector('[data-b-status]');
    const pauseBtn = hero.querySelector('[data-b-pause]');
    const prevBtn = hero.querySelector('[data-b-prev]');
    const nextBtn = hero.querySelector('[data-b-next]');
    const dock = hero.querySelector('[data-b-dock]');
    const dockWrap = hero.querySelector('[data-b-dockwrap]');
    const preview = hero.querySelector('[data-b-preview]');
    const previewImg = hero.querySelector('[data-b-preview-img]');
    const previewLabel = hero.querySelector('[data-b-preview-label]');
    const previewCat = hero.querySelector('[data-b-preview-cat]');
    if (!slides.length) return;

    const INTERVAL = 6000;
    const reduce = Nexus.reduceMotion;
    let current = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    let manualPaused = reduce;
    let hoverPause = false;
    let focusPause = false;
    let blurPause = false;
    let dragPause = false;
    let leaveTimer = 0;
    let wheelLock = 0;

    const thumbsBars = thumbs.map((thumb) => thumb.querySelector('.dock__thumb-bar span'));
    function pad(n) { return String(n + 1).padStart(2, '0'); }
    function paused() { return manualPaused || hoverPause || focusPause || blurPause || dragPause || document.hidden; }

    function updatePauseButton() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute('aria-pressed', manualPaused ? 'true' : 'false');
      pauseBtn.setAttribute('aria-label', manualPaused ? 'Play slideshow' : 'Pause slideshow');
    }

    function setProgress(value) {
      if (thumbsBars[current]) thumbsBars[current].style.setProperty('--thumb-progress', value.toFixed(4));
      thumbsBars.forEach((bar, i) => {
        if (i !== current && bar) bar.style.setProperty('--thumb-progress', '0');
      });
    }

    function showPreview(index) {
      if (!preview || !slides[index]) return;
      const slide = slides[index];
      const img = document.createElement('img');
      img.src = `assets/img/${slide.dataset.image}.jpg`;
      img.alt = '';
      img.width = 68; img.height = 48;
      if (previewImg) previewImg.replaceChildren(img);
      if (previewLabel) previewLabel.textContent = slide.dataset.label || '';
      if (previewCat) previewCat.textContent = slide.dataset.category || '';
      preview.classList.add('is-visible');
    }
    function hidePreview() { if (preview) preview.classList.remove('is-visible'); }

    function updateLabel() {
      const nextLabel = slides[current].dataset.label || '';
      if (!label) return;
      label.textContent = nextLabel;
      if (!reduce && label.animate) {
        label.animate(
          [{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
          { duration: 540, easing: 'cubic-bezier(.16, 1, .3, 1)' }
        );
      }
      if (status) status.textContent = `Slide ${current + 1} of ${slides.length}: ${nextLabel}`;
    }

    function goTo(index, options) {
      const opts = options || {};
      const next = ((index % slides.length) + slides.length) % slides.length;
      if (next === current && !opts.force) return;
      const prev = current;
      current = next;
      elapsed = 0;
      lastTime = performance.now();
      slides.forEach((slide, i) => {
        if (i === current) {
          slide.classList.add('is-active');
          slide.classList.remove('is-leaving');
        } else if (i === prev) {
          slide.classList.remove('is-active');
          slide.classList.add('is-leaving');
        } else {
          slide.classList.remove('is-active', 'is-leaving');
        }
      });
      clearTimeout(leaveTimer);
      leaveTimer = window.setTimeout(() => {
        slides.forEach((slide) => {
          if (!slide.classList.contains('is-active')) slide.classList.remove('is-leaving');
        });
      }, 1300);
      thumbs.forEach((thumb, i) => {
        const active = i === current;
        thumb.classList.toggle('is-active', active);
        if (active) thumb.setAttribute('aria-current', 'true');
        else thumb.removeAttribute('aria-current');
      });
      if (counter) counter.textContent = pad(current);
      setProgress(0);
      updateLabel();
    }

    function next() { goTo(current + 1); }
    function previous() { goTo(current - 1); }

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
    thumbs.forEach((thumb, i) => {
      thumb.addEventListener('click', () => goTo(i));
      const show = () => showPreview(i);
      thumb.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') show(); });
      thumb.addEventListener('pointerleave', hidePreview);
      thumb.addEventListener('focus', show);
      thumb.addEventListener('blur', (event) => {
        if (!thumb.parentElement.contains(event.relatedTarget)) hidePreview();
      });
    });

    // Pause while the pointer is over the dock.
    if (dockWrap) {
      dockWrap.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') hoverPause = true; });
      dockWrap.addEventListener('pointerleave', (event) => {
        if (event.pointerType !== 'mouse') return;
        hoverPause = false;
        hidePreview();
      });
    }
    // Pause for keyboard focus (not for ordinary mouse clicks on controls).
    hero.addEventListener('focusin', () => {
      let visible = true;
      try { visible = document.activeElement.matches(':focus-visible'); } catch (e) {}
      if (visible) focusPause = true;
    });
    hero.addEventListener('focusout', (event) => {
      if (!hero.contains(event.relatedTarget)) focusPause = false;
    });
    window.addEventListener('blur', () => { blurPause = true; });
    window.addEventListener('focus', () => { blurPause = false; lastTime = performance.now(); });
    document.addEventListener('visibilitychange', () => { lastTime = performance.now(); });

    // Keyboard arrows while focus is inside the slider.
    hero.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
      event.preventDefault();
      if (event.key === 'ArrowLeft') previous();
      else next();
    });

    // Pointer drag / swipe on the cinematic stage.
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let dragX = 0;
    let moved = false;
    slides.forEach((slide) => {
      slide.querySelectorAll('img').forEach((img) => { img.draggable = false; });
    });
    if (stage) {
      stage.addEventListener('dragstart', (event) => event.preventDefault());
      stage.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        if (event.target.closest('a, button')) return;
        pointerId = event.pointerId;
        startX = event.clientX;
        startY = event.clientY;
        dragX = 0;
        moved = false;
        dragPause = true;
        stage.classList.add('is-dragging');
        try { stage.setPointerCapture(pointerId); } catch (e) {}
      });
      stage.addEventListener('pointermove', (event) => {
        if (!stage.classList.contains('is-dragging') || event.pointerId !== pointerId) return;
        dragX = event.clientX - startX;
        const dy = event.clientY - startY;
        if (Math.abs(dragX) > 7) moved = true;
        if (Math.abs(dragX) > Math.abs(dy) || moved) {
          stage.style.setProperty('--drag-x', `${Math.max(-170, Math.min(170, dragX * 0.34)).toFixed(1)}px`);
        }
      });
      const endDrag = (event) => {
        if (!stage.classList.contains('is-dragging')) return;
        if (event && event.pointerId !== undefined && event.pointerId !== pointerId) return;
        stage.classList.remove('is-dragging');
        stage.style.setProperty('--drag-x', '0px');
        dragPause = false;
        pointerId = null;
        if (Math.abs(dragX) >= 52) {
          if (dragX < 0) next();
          else previous();
        }
        dragX = 0;
        try { stage.releasePointerCapture(event.pointerId); } catch (e) {}
      };
      stage.addEventListener('pointerup', endDrag);
      stage.addEventListener('pointercancel', endDrag);
      stage.addEventListener('lostpointercapture', endDrag);
    }

    // Throttled horizontal wheel / Shift+wheel. Vertical wheel remains page scroll.
    hero.addEventListener('wheel', (event) => {
      if (event.target.closest('.hero-b__dock-wrap')) return;
      const now = performance.now();
      if (now < wheelLock) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY) * 1.05 && Math.abs(event.deltaX) > 8;
      const shiftWheel = event.shiftKey && Math.abs(event.deltaY) > 8;
      if (!horizontal && !shiftWheel) return;
      event.preventDefault();
      wheelLock = now + 650;
      if ((horizontal ? event.deltaX : event.deltaY) > 0) next();
      else previous();
    }, { passive: false });

    // Autoplay + progress loop.
    function frame(now) {
      const dt = Math.min(90, Math.max(0, now - lastTime));
      lastTime = now;
      if (!paused()) {
        elapsed += dt;
        if (elapsed >= INTERVAL) {
          elapsed = 0;
          next();
        } else {
          setProgress(Math.min(1, elapsed / INTERVAL));
        }
      }
      requestAnimationFrame(frame);
    }
    updatePauseButton();
    setProgress(0);
    requestAnimationFrame(frame);

    // If the page starts on a reduced-motion preference, make sure the first
    // explicit play interaction starts a fresh timer.
    if (reduce) {
      manualPaused = true;
      updatePauseButton();
    }
  }

  /* ------------------------------------------------------------------------
     Values — horizontal drag rail
     ------------------------------------------------------------------------ */
  function initValuesB() {
    const rail = document.querySelector('[data-values-b]');
    if (!rail) return;
    let pointerId = null;
    let startX = 0;
    let startScroll = 0;
    let active = false;
    rail.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      active = true;
      pointerId = event.pointerId;
      startX = event.clientX;
      startScroll = rail.scrollLeft;
      rail.classList.add('is-dragging');
      try { rail.setPointerCapture(pointerId); } catch (e) {}
    });
    rail.addEventListener('pointermove', (event) => {
      if (!active || event.pointerId !== pointerId) return;
      const dx = event.clientX - startX;
      if (Math.abs(dx) > 3) event.preventDefault();
      rail.scrollLeft = startScroll - dx;
    });
    const stop = (event) => {
      if (!active) return;
      active = false;
      rail.classList.remove('is-dragging');
      if (event && event.pointerId !== undefined) {
        try { rail.releasePointerCapture(event.pointerId); } catch (e) {}
      }
      pointerId = null;
    };
    rail.addEventListener('pointerup', stop);
    rail.addEventListener('pointercancel', stop);
    rail.addEventListener('lostpointercapture', stop);
    rail.addEventListener('keydown', (event) => {
      const card = rail.querySelector('.value-card-b');
      const step = card ? card.getBoundingClientRect().width + 14 : 360;
      if (event.key === 'ArrowRight') { event.preventDefault(); rail.scrollBy({ left: step, behavior: Nexus.reduceMotion ? 'auto' : 'smooth' }); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); rail.scrollBy({ left: -step, behavior: Nexus.reduceMotion ? 'auto' : 'smooth' }); }
      else if (event.key === 'Home') { event.preventDefault(); rail.scrollTo({ left: 0, behavior: 'auto' }); }
      else if (event.key === 'End') { event.preventDefault(); rail.scrollTo({ left: rail.scrollWidth, behavior: 'auto' }); }
    });
  }

  /* ------------------------------------------------------------------------
     Work — pinned full-width case-study scroll
     ------------------------------------------------------------------------ */
  function initWorkB() {
    const pin = document.querySelector('[data-work-b]');
    if (!pin) return;
    const cases = Array.from(pin.querySelectorAll('[data-case-b]'));
    const progress = pin.querySelector('.work-b__progress span');
    const desktop = window.matchMedia('(min-width: 900px)');
    if (!cases.length) return;

    // Case-study images stay lazy, but begin fetching shortly before the
    // pinned section arrives so the first wipe is not empty on a slow link.
    const caseImages = Array.from(pin.querySelectorAll('.case-b__media img'));
    let caseImagesRequested = false;
    function requestCaseImages() {
      if (caseImagesRequested) return;
      caseImagesRequested = true;
      caseImages.forEach((img) => { img.loading = 'eager'; });
    }
    if ('IntersectionObserver' in window) {
      const preloadObserver = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          requestCaseImages();
          preloadObserver.disconnect();
        }
      }, { rootMargin: '120% 0px' });
      preloadObserver.observe(pin);
    }

    function clearClasses() {
      cases.forEach((item) => {
        item.classList.remove('is-active', 'is-past', 'is-future');
        item.style.removeProperty('--case-shift');
      });
    }

    function setPinned(shouldPin) {
      pin.classList.toggle('is-pinned', shouldPin);
      if (!shouldPin) clearClasses();
      else update();
    }

    function update() {
      if (!pin.classList.contains('is-pinned')) return;
      const rect = pin.getBoundingClientRect();
      const total = Math.max(1, pin.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / total));
      const index = Math.min(cases.length - 1, Math.floor(p * cases.length));
      cases.forEach((item, i) => {
        item.classList.toggle('is-active', i === index);
        item.classList.toggle('is-past', i < index);
        item.classList.toggle('is-future', i > index);
        if (i !== index) item.style.removeProperty('--case-shift');
      });
      const activeCase = cases[index];
      if (activeCase) {
        const local = p * cases.length - index;
        activeCase.style.setProperty('--case-shift', `${((0.5 - Math.min(1, Math.max(0, local))) * 42).toFixed(2)}px`);
      }
      if (progress) progress.style.transform = `scaleX(${p.toFixed(4)})`;
    }

    function applyMode() {
      const shouldPin = desktop.matches && !Nexus.reduceMotion;
      setPinned(shouldPin);
      if (shouldPin) update();
    }

    Nexus.onScroll(update);
    desktop.addEventListener('change', applyMode);
    applyMode();
  }

  /* ------------------------------------------------------------------------
     Process — pinned vertical timeline
     ------------------------------------------------------------------------ */
  function initProcessB() {
    const pin = document.querySelector('[data-process-b]');
    if (!pin) return;
    const panels = Array.from(pin.querySelectorAll('[data-b-panel]'));
    const rails = Array.from(pin.querySelectorAll('[data-b-rail]'));
    const ghost = pin.querySelector('[data-b-ghost]');
    const desktop = window.matchMedia('(min-width: 920px)');
    if (!panels.length) return;

    function setActive(index) {
      panels.forEach((panel, i) => panel.classList.toggle('is-active', i === index));
      rails.forEach((rail, i) => rail.classList.toggle('is-active', i === index));
      if (ghost && panels[index]) {
        const num = panels[index].querySelector('.process-b__panel-num');
        ghost.textContent = num ? num.textContent : String(index + 1).padStart(2, '0');
      }
    }

    function clearClasses() {
      panels.forEach((panel) => panel.classList.remove('is-active'));
      rails.forEach((rail) => rail.classList.remove('is-active'));
    }

    function update() {
      if (!pin.classList.contains('is-pinned')) return;
      const rect = pin.getBoundingClientRect();
      const total = Math.max(1, pin.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / total));
      const index = Math.min(panels.length - 1, Math.floor(p * panels.length));
      setActive(index);
      pin.style.setProperty('--rail-progress', p.toFixed(4));
    }

    let lastMode = null;
    function applyMode() {
      const shouldPin = desktop.matches && !Nexus.reduceMotion && window.innerWidth >= 920;
      if (lastMode === shouldPin) { if (shouldPin) update(); return; }
      lastMode = shouldPin;
      pin.classList.toggle('is-pinned', shouldPin);
      if (shouldPin) {
        setActive(0);
        pin.style.setProperty('--rail-progress', '0');
        update();
      } else {
        clearClasses();
      }
    }

    Nexus.onScroll(update);
    desktop.addEventListener('change', applyMode);
    window.addEventListener('resize', applyMode, { passive: true });
    applyMode();
  }
})();
