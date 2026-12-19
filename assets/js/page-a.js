/* ==========================================================================
   Build A — Accordion Gallery behaviours
   - 5-panel image accordion with hover intent, autoplay, pause control and
     accessible keyboard/touch support
   - word-by-word intro statement reveal
   - sticky service-card scale-back
   - scroll-drawn process timeline
   ========================================================================== */
(function () {
  'use strict';

  Nexus.ready(function () {
    initAccordionA();
    initIntroWordsA();
    initServicesA();
    initProcessA();
  });

  /* ------------------------------------------------------------------------
     Hero accordion
     ------------------------------------------------------------------------ */
  function initAccordionA() {
    const root = document.querySelector('[data-accordion-a]');
    if (!root) return;
    const row = root.querySelector('[data-accordion-row]');
    const panels = Array.from(root.querySelectorAll('[data-acc-panel]'));
    const button = root.querySelector('[data-accordion-pause]');
    const status = root.querySelector('[data-accordion-status]');
    const reduce = Nexus.reduceMotion;
    const INTERVAL = 3500;
    const HOVER_INTENT = 80;
    const RESUME_DELAY = 1200;

    let active = 0;
    let elapsed = 0;
    let lastTick = performance.now();
    let manualPaused = reduce;
    let hoverPause = false;
    let focusWithin = false;
    let windowBlurred = false;
    let hoverIntentTimer = 0;
    let resumeTimer = 0;

    const progressBars = panels.map((panel) => panel.querySelector('.acc-panel__progress span'));

    function updatePauseButton() {
      if (!button) return;
      button.setAttribute('aria-pressed', manualPaused ? 'true' : 'false');
      button.setAttribute('aria-label', manualPaused ? 'Resume discipline showcase' : 'Pause discipline showcase');
    }

    function setActive(index) {
      if (index === active) return;
      active = index;
      elapsed = 0;
      panels.forEach((panel, i) => {
        const isActive = i === active;
        panel.classList.toggle('is-open', isActive);
        const toggle = panel.querySelector('.acc-panel__toggle');
        const explore = panel.querySelector('.acc-panel__explore');
        if (toggle) toggle.setAttribute('aria-expanded', isActive ? 'true' : 'false');
        if (explore) {
          if (isActive) {
            explore.removeAttribute('tabindex');
            explore.removeAttribute('aria-hidden');
          } else {
            explore.setAttribute('tabindex', '-1');
            explore.setAttribute('aria-hidden', 'true');
          }
        }
        if (progressBars[i]) progressBars[i].style.transform = isActive ? 'scaleX(0)' : 'scaleX(0)';
      });
      if (status) {
        const panel = panels[active];
        const title = panel ? panel.querySelector('.acc-panel__title') : null;
        status.textContent = `Showing ${title ? title.textContent : ''}`;
      }
    }

    panels.forEach((panel, i) => {
      const toggle = panel.querySelector('.acc-panel__toggle');
      if (toggle) {
        toggle.addEventListener('click', () => {
          if (active !== i) setActive(i);
          elapsed = 0;
        });
        toggle.addEventListener('focus', () => {
          if (active !== i) setActive(i);
        });
      }
      if (panel.querySelector('.acc-panel__explore')) {
        // keep the active panel's Explore link visible for assistive tech
        if (i !== active) {
          panel.querySelector('.acc-panel__explore').setAttribute('tabindex', '-1');
          panel.querySelector('.acc-panel__explore').setAttribute('aria-hidden', 'true');
        }
      }
    });

    function scheduleHoverOpen(index) {
      clearTimeout(hoverIntentTimer);
      if (reduce) {
        // Reduced-motion users still get a user-initiated switch, without autoplay.
        if (active !== index) setActive(index);
        return;
      }
      hoverIntentTimer = window.setTimeout(() => {
        if (active !== index) setActive(index);
      }, HOVER_INTENT);
    }

    if (row) {
      row.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(resumeTimer);
        hoverPause = true;
      });
      row.addEventListener('pointerleave', (event) => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(hoverIntentTimer);
        clearTimeout(resumeTimer);
        resumeTimer = window.setTimeout(() => {
          hoverPause = false;
        }, RESUME_DELAY);
      });
      panels.forEach((panel, i) => {
        panel.addEventListener('pointerenter', (event) => {
          if (event.pointerType !== 'mouse') return;
          clearTimeout(resumeTimer);
          hoverPause = true;
          scheduleHoverOpen(i);
        });
        panel.addEventListener('pointerleave', (event) => {
          if (event.pointerType !== 'mouse') return;
          clearTimeout(hoverIntentTimer);
        });
      });
    }

    root.addEventListener('focusin', (event) => {
      focusWithin = true;
      const toggle = event.target.closest('.acc-panel__toggle');
      if (toggle) {
        const panel = toggle.closest('[data-acc-panel]');
        if (panel) {
          const index = Number(panel.dataset.index);
          if (!Number.isNaN(index) && index !== active) setActive(index);
        }
      }
    });
    root.addEventListener('focusout', (event) => {
      if (!root.contains(event.relatedTarget)) focusWithin = false;
    });
    // Arrow keys move between the discipline panels when a panel control has
    // focus. The accordion autoplays, so this gives keyboard users the same
    // manual control that pointer users get.
    root.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (!event.target.closest('.acc-panel__toggle')) return;
      let direction = 0;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') direction = 1;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') direction = -1;
      if (!direction) return;
      event.preventDefault();
      const next = (active + direction + panels.length) % panels.length;
      setActive(next);
      const nextToggle = panels[next] && panels[next].querySelector('.acc-panel__toggle');
      if (nextToggle) nextToggle.focus({ preventScroll: true });
    });
    window.addEventListener('blur', () => { windowBlurred = true; });
    window.addEventListener('focus', () => { windowBlurred = false; });
    document.addEventListener('visibilitychange', () => { lastTick = performance.now(); });

    if (button) {
      button.addEventListener('click', () => {
        manualPaused = !manualPaused;
        updatePauseButton();
      });
    }
    updatePauseButton();
    if (status) status.textContent = 'Showing Photography';

    function tick(now) {
      const dt = Math.min(60, Math.max(0, now - lastTick));
      lastTick = now;
      const canRun = !manualPaused && !hoverPause && !focusWithin && !windowBlurred && !document.hidden;
      if (canRun) {
        elapsed += dt;
        if (elapsed >= INTERVAL) {
          elapsed -= INTERVAL;
          const next = (active + 1) % panels.length;
          setActive(next);
        }
        const p = Math.min(1, elapsed / INTERVAL);
        if (progressBars[active]) progressBars[active].style.transform = `scaleX(${p.toFixed(4)})`;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     Intro statement — words colour as the statement enters
     ------------------------------------------------------------------------ */
  function initIntroWordsA() {
    const statement = document.querySelector('[data-word-reveal]');
    if (!statement) return;
    const words = Array.from(statement.querySelectorAll('.w'));
    if (!words.length) return;
    if (Nexus.reduceMotion) {
      words.forEach((word) => word.classList.add('is-lit'));
      return;
    }
    Nexus.onScroll(({ vh }) => {
      const rect = statement.getBoundingClientRect();
      const start = vh * 0.84;
      const end = vh * 0.22;
      const total = rect.height + start - end;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / total));
      const lit = Math.round(progress * words.length);
      words.forEach((word, i) => word.classList.toggle('is-lit', i < lit));
    });
  }

  /* ------------------------------------------------------------------------
     Services — earlier cards scale back as the next sticky card arrives
     ------------------------------------------------------------------------ */
  function initServicesA() {
    const stack = document.querySelector('[data-service-stack]');
    if (!stack) return;
    const cards = Array.from(stack.querySelectorAll('[data-service-card]'));
    if (!cards.length) return;
    const desktop = window.matchMedia('(min-width: 981px)');

    function apply() {
      if (!desktop.matches || Nexus.reduceMotion) {
        cards.forEach((card) => { card.style.transform = ''; });
        return;
      }
      cards.forEach((card, i) => {
        if (i === cards.length - 1) {
          card.style.transform = 'scale(1)';
          return;
        }
        const next = cards[i + 1];
        const rect = card.getBoundingClientRect();
        const nextRect = next.getBoundingClientRect();
        const distance = nextRect.top - rect.top;
        const p = Math.min(1, Math.max(0, 1 - distance / (window.innerHeight * 0.78)));
        const scale = 1 - p * 0.045;
        const shift = -p * 7;
        card.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      });
    }

    Nexus.onScroll(apply);
    desktop.addEventListener('change', apply);
    window.addEventListener('resize', apply, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Process — the horizontal / vertical line draws with scroll
     ------------------------------------------------------------------------ */
  function initProcessA() {
    const timeline = document.querySelector('[data-process-a]');
    if (!timeline) return;
    const steps = Array.from(timeline.querySelectorAll('[data-process-step]'));
    const thresholds = steps.map((_, i) => (i + 0.55) / steps.length);

    function apply({ vh }) {
      if (Nexus.reduceMotion) {
        timeline.style.setProperty('--process-progress', '1');
        steps.forEach((step) => step.classList.add('is-lit'));
        return;
      }
      const rect = timeline.getBoundingClientRect();
      const start = vh * 0.86;
      const end = vh * 0.2;
      const total = rect.height + start - end;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / total));
      timeline.style.setProperty('--process-progress', progress.toFixed(4));
      steps.forEach((step, i) => step.classList.toggle('is-lit', progress >= thresholds[i]));
    }

    Nexus.onScroll(apply);
  }
})();
