/* ==========================================================================
   Nexus Creative Agency — shared interaction layer
   Navigation, smooth anchor scrolling, reveals, magnetic buttons, card
   spotlights, custom cursor, forms, detail overlay and the review switcher.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const config = window.NEXUS_CONFIG || {};
  const content = window.NEXUS_CONTENT || {};
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let appReady = false;
  const readyQueue = [];
  const scrollHandlers = [];
  let scrollTicking = false;

  const Nexus = {
    reduceMotion: reduceQuery.matches,
    prefersReducedMotion() { return reduceQuery.matches; },
    ready(fn) {
      if (typeof fn !== 'function') return;
      if (appReady) fn();
      else readyQueue.push(fn);
    },
    onScroll(fn) {
      if (typeof fn !== 'function') return;
      scrollHandlers.push(fn);
      fn({ y: window.scrollY, vh: window.innerHeight });
    },
    clamp(value, min, max) { return Math.min(max, Math.max(min, value)); },
    lerp(a, b, t) { return a + (b - a) * t; },
    scrollToId
  };
  window.Nexus = Nexus;

  function runScrollHandlers() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      const info = { y: window.scrollY, vh: window.innerHeight };
      scrollHandlers.forEach((fn) => {
        try { fn(info); } catch (err) { console.error(err); }
      });
    });
  }
  window.addEventListener('scroll', runScrollHandlers, { passive: true });
  window.addEventListener('resize', runScrollHandlers, { passive: true });

  /* ========================================================================
     Navigation
     ======================================================================== */
  function initNav() {
    const navWrap = document.querySelector('.nav-wrap');
    const nav = document.querySelector('.nav');
    const burger = document.querySelector('.nav__burger');
    const menu = document.querySelector('.mobile-menu');
    const links = Array.from(document.querySelectorAll('.nav__link'));
    const sections = Array.from(document.querySelectorAll('[data-section]'));
    if (!navWrap) return;

    let menuOpen = false;
    let lastY = window.scrollY;
    let lastFocused = null;
    let closeTimer = 0;
    let openTimer = 0;
    const inertTargets = () => [document.querySelector('main'), document.querySelector('footer'), document.querySelector('.switcher'), document.querySelector('.skip-link')].filter(Boolean);

    function setActive(id) {
      links.forEach((link) => {
        const href = link.getAttribute('href') || '';
        const isActive = href === `#${id}`;
        link.classList.toggle('is-active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    function updateActive() {
      const reference = window.innerHeight * 0.42;
      let current = null;
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= reference) current = section;
      });
      if (current && current.id) setActive(current.id);
      else if (window.scrollY < 48) setActive('');
    }

    function onNavScroll() {
      const y = window.scrollY;
      if (!menuOpen) {
        if (y > lastY + 6 && y > 180) navWrap.classList.add('is-hidden');
        else if (y < lastY - 4) navWrap.classList.remove('is-hidden');
        if (y <= 40) navWrap.classList.remove('is-hidden');
      }
      lastY = y;
      updateActive();
    }
    window.addEventListener('scroll', onNavScroll, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    updateActive();

    function focusableInMenu() {
      if (!menu) return [];
      const scope = [navWrap, menu].filter(Boolean);
      const nodes = [];
      scope.forEach((node) => {
        node.querySelectorAll('a[href], button:not([disabled])').forEach((el) => {
          const style = window.getComputedStyle(el);
          if (style.display !== 'none' && style.visibility !== 'hidden' && el.offsetParent !== null) nodes.push(el);
        });
      });
      return nodes;
    }

    function openMenu() {
      if (!menu || !burger || menuOpen) return;
      menuOpen = true;
      lastFocused = document.activeElement;
      clearTimeout(closeTimer);
      menu.hidden = false;
      navWrap.classList.add('is-menu-open');
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Close menu');
      root.classList.add('is-locked');
      inertTargets().forEach((el) => { el.setAttribute('inert', ''); });
      requestAnimationFrame(() => {
        menu.classList.add('is-open');
        updateActive();
      });
      openTimer = setTimeout(() => {
        const items = menu.querySelectorAll('a[href], button:not([disabled])');
        if (items.length) items[0].focus({ preventScroll: true });
      }, 110);
    }

    function closeMenu(options) {
      if (!menu || !burger || !menuOpen) return;
      const opts = options || {};
      menuOpen = false;
      clearTimeout(openTimer);
      menu.classList.remove('is-open');
      navWrap.classList.remove('is-menu-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Open menu');
      root.classList.remove('is-locked');
      inertTargets().forEach((el) => { el.removeAttribute('inert'); });
      if (opts.instant) {
        menu.hidden = true;
      } else {
        closeTimer = setTimeout(() => { if (!menuOpen) menu.hidden = true; }, 480);
      }
      if (opts.restoreFocus !== false) {
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus({ preventScroll: true });
        else burger.focus({ preventScroll: true });
      }
    }

    if (burger && menu) {
      burger.addEventListener('click', () => {
        if (menuOpen) closeMenu();
        else openMenu();
      });
      menu.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (link) closeMenu({ instant: true, restoreFocus: false });
      });
      function trapMenuTab(event) {
        if (event.key !== 'Tab') return;
        const nodes = focusableInMenu();
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      menu.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') { event.preventDefault(); closeMenu(); return; }
        trapMenuTab(event);
      });
      // The open menu keeps the nav bar (brand + close button) in the focus
      // cycle, so Tab/Shift+Tab must wrap there too. Activating the brand must
      // dismiss the overlay before its #top anchor runs.
      navWrap.addEventListener('click', (event) => {
        if (!menuOpen) return;
        if (event.target.closest('a[href]')) closeMenu({ instant: true, restoreFocus: false });
      });
      navWrap.addEventListener('keydown', (event) => {
        if (!menuOpen) return;
        if (event.key === 'Escape') { event.preventDefault(); closeMenu(); return; }
        trapMenuTab(event);
      });
      window.addEventListener('resize', () => {
        if (menuOpen && window.innerWidth > 1040) closeMenu({ instant: true });
      }, { passive: true });
    }
  }

  /* ========================================================================
     Smooth anchor scrolling
     ======================================================================== */
  function offsetTopFor(target) {
    const style = window.getComputedStyle(root);
    const navH = parseFloat(style.getPropertyValue('--nav-h')) || 74;
    const navTop = parseFloat(style.getPropertyValue('--nav-top')) || 16;
    if (!target) return 0;
    const rect = target.getBoundingClientRect();
    return rect.top + window.scrollY - navH - navTop - 18;
  }

  function scrollToId(id, smooth) {
    const target = document.getElementById(id);
    if (!target) return;
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: smooth && !reduceQuery.matches ? 'smooth' : 'auto' });
      return;
    }
    const top = Math.max(0, offsetTopFor(target));
    window.scrollTo({ top, behavior: smooth && !reduceQuery.matches ? 'smooth' : 'auto' });
  }

  function initAnchors() {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href]');
      if (!link) return;
      if (link.target && link.target !== '_self') return;
      if (link.hasAttribute('download')) return;
      if (link.classList.contains('skip-link')) return;
      const raw = link.getAttribute('href') || '';
      if (!raw.startsWith('#') || raw.length < 2) return;
      if (link.closest('dialog')) return;
      const id = decodeURIComponent(raw.slice(1));
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      const stateId = (id === 'top' || id === 'main') ? '' : `#${id}`;
      try { history.replaceState(null, '', stateId || (location.pathname + location.search)); } catch (e) {}
      scrollToId(id, true);
    });

    // If the visitor lands with a hash, jump there once the loader hands over.
    if (location.hash.length > 1) {
      setTimeout(() => {
        const id = decodeURIComponent(location.hash.slice(1));
        if (document.getElementById(id)) scrollToId(id, false);
      }, 160);
    }
  }

  /* ========================================================================
     Reveals
     ======================================================================== */
  function initReveals() {
    const items = Array.from(document.querySelectorAll('[data-reveal], [data-reveal-group]'));
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-inview'));
      return;
    }
    // A clipped element has an empty intersection rectangle of its own, so
    // observe its parent instead — otherwise the clip would deadlock the reveal.
    const watchTargets = new Map();
    items.forEach((el) => {
      if (el.classList.contains('is-inview')) return;
      let watch = el;
      if (el.dataset.reveal === 'clip' && el.parentElement) watch = el.parentElement;
      if (!watchTargets.has(watch)) watchTargets.set(watch, []);
      watchTargets.get(watch).push(el);
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const targets = watchTargets.get(entry.target) || [];
        targets.forEach((target) => target.classList.add('is-inview'));
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    watchTargets.forEach((targets, watch) => io.observe(watch));
  }

  /* ========================================================================
     Magnetic buttons and card spotlight
     ======================================================================== */
  function initMagnetic() {
    if (!finePointer.matches || reduceQuery.matches) return;
    document.querySelectorAll('.magnetic').forEach((el) => {
      let raf = 0;
      let tx = 0, ty = 0;
      function apply() {
        raf = 0;
        el.style.setProperty('--mag-x', `${tx.toFixed(2)}px`);
        el.style.setProperty('--mag-y', `${ty.toFixed(2)}px`);
      }
      el.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        const rect = el.getBoundingClientRect();
        const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2 || 1);
        const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2 || 1);
        tx = Math.max(-1, Math.min(1, relX)) * Math.min(8, rect.width * 0.06);
        ty = Math.max(-1, Math.min(1, relY)) * Math.min(6, rect.height * 0.16);
        if (!raf) raf = requestAnimationFrame(apply);
      });
      el.addEventListener('pointerleave', () => {
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      el.addEventListener('blur', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(apply); });
    });
  }

  function initSpotlights() {
    if (!finePointer.matches) return;
    document.querySelectorAll('.card-spotlight').forEach((el) => {
      el.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
        el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
      });
    });
  }

  /* ========================================================================
     Custom cursor
     ======================================================================== */
  function initCursor() {
    if (!finePointer.matches || reduceQuery.matches) return;
    if (document.querySelector('.cursor')) return;
    const cursor = document.createElement('div');
    cursor.className = 'cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<span class="cursor__dot"></span><span class="cursor__ring"><span class="cursor__label"></span></span>';
    document.body.appendChild(cursor);
    root.classList.add('has-cursor');
    const dot = cursor.querySelector('.cursor__dot');
    const ring = cursor.querySelector('.cursor__ring');
    const label = cursor.querySelector('.cursor__label');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX, ringY = mouseY;
    let visible = false;
    let rafId = 0;

    function frame() {
      rafId = 0;
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      if (Math.abs(mouseX - ringX) > 0.2 || Math.abs(mouseY - ringY) > 0.2) rafId = requestAnimationFrame(frame);
    }

    function showLabel(target) {
      const labelTarget = target && target.closest ? target.closest('[data-cursor]') : null;
      if (labelTarget) {
        const text = labelTarget.getAttribute('data-cursor') || '';
        label.textContent = text;
        cursor.classList.add('is-label');
        cursor.classList.toggle('is-drag', text.toLowerCase() === 'drag');
        cursor.classList.remove('is-link');
      } else {
        cursor.classList.remove('is-label', 'is-drag');
        label.textContent = '';
        cursor.classList.toggle('is-link', !!(target && target.closest && target.closest('a, button, [role="button"], .clickable, summary')));
      }
    }

    document.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!visible) {
        visible = true;
        ringX = mouseX; ringY = mouseY;
        cursor.classList.add('is-visible');
      }
      if (!rafId) rafId = requestAnimationFrame(frame);
    }, { passive: true });

    document.addEventListener('pointerover', (event) => {
      if (event.pointerType === 'touch') return;
      showLabel(event.target);
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      visible = false;
      cursor.classList.remove('is-visible');
    });
    window.addEventListener('blur', () => {
      visible = false;
      cursor.classList.remove('is-visible');
    });
    document.addEventListener('scroll', () => {
      cursor.classList.remove('is-visible');
    }, { passive: true, capture: true });
  }

  /* ========================================================================
     Contact form
     ======================================================================== */
  function initForms() {
    const forms = Array.from(document.querySelectorAll('.contact-form'));
    if (!forms.length) return;
    const messages = {
      name: 'Please tell us your name.',
      email: 'Enter a valid email address so we can reply.',
      message: 'Tell us a little more about your project (at least 10 characters).'
    };

    function validate(control, showEmpty) {
      const field = control.closest('.field');
      const errorEl = field ? field.querySelector('.field__error') : null;
      if (!field) return true;
      const value = (control.value || '').trim();
      let message = '';
      if (control.name === 'name') {
        if (!value) message = messages.name;
        else if (value.length < 2) message = messages.name;
      } else if (control.name === 'email') {
        if (!value) message = messages.email;
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value)) message = messages.email;
      } else if (control.name === 'message') {
        if (!value) message = messages.message;
        else if (value.length < 10) message = messages.message;
      }
      if (!showEmpty && !value) message = '';
      field.classList.toggle('is-invalid', !!message);
      control.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (errorEl) errorEl.textContent = message;
      return !message;
    }

    forms.forEach((form) => {
      const fieldsWrap = form.querySelector('[data-form-fields]');
      const success = form.querySelector('[data-form-success]');
      const statusEl = form.querySelector('[data-form-status]');
      const controls = Array.from(form.querySelectorAll('input:required, textarea:required'));
      if (!fieldsWrap || !success) return;
      const submit = form.querySelector('[type="submit"]');
      const originalSubmit = submit ? submit.innerHTML : '';
      let submitting = false;

      controls.forEach((control) => {
        control.addEventListener('blur', () => validate(control, false));
        control.addEventListener('input', () => {
          if (form.dataset.submitted === 'true') validate(control, true);
          else if (control.closest('.field')?.classList.contains('is-invalid')) validate(control, false);
        });
      });

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (submitting) return;
        form.dataset.submitted = 'true';
        let firstInvalid = null;
        controls.forEach((control) => {
          const ok = validate(control, true);
          if (!ok && !firstInvalid) firstInvalid = control;
        });
        if (firstInvalid) {
          if (statusEl) statusEl.textContent = '';
          firstInvalid.focus({ preventScroll: false });
          return;
        }
        submitting = true;
        if (statusEl) statusEl.textContent = '';
        if (submit) {
          submit.disabled = true;
          submit.setAttribute('aria-busy', 'true');
          const label = submit.querySelector('.btn__label');
          if (label) label.textContent = 'Sending…';
        }
        const data = new FormData(form);
        const rawName = String(data.get('name') || '').trim();
        const email = String(data.get('email') || '').trim();
        const message = String(data.get('message') || '').trim();
        const services = data.getAll('services').map(String);
        const endpoint = (config.formEndpoint || '').trim();
        let delivered = false;
        try {
          if (endpoint) {
            const response = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            delivered = true;
          } else {
            await new Promise((resolve) => setTimeout(resolve, 520));
          }
        } catch (err) {
          console.error('Contact form submission failed', err);
          if (statusEl) statusEl.textContent = 'Something went wrong. Please email us directly at hello@nexuscreative.africa.';
          if (submit) {
            submit.disabled = false;
            submit.removeAttribute('aria-busy');
            submit.innerHTML = originalSubmit;
          }
          submitting = false;
          return;
        }

        const firstName = rawName.split(/\s+/)[0] || 'there';
        const titleSpan = success.querySelector('[data-success-title]');
        const nameSpan = success.querySelector('[data-success-name]');
        const note = success.querySelector('[data-success-note]');
        const mailto = success.querySelector('[data-success-mailto]');
        if (titleSpan) titleSpan.textContent = delivered ? 'Thank you' : 'Message ready';
        if (nameSpan) nameSpan.textContent = firstName;
        if (note) {
          note.textContent = delivered
            ? 'Your message is on its way. We’ll be in touch shortly.'
            : 'Your message is ready. Open your email app to send it to hello@nexuscreative.africa.';
        }
        if (mailto) {
          if (delivered) {
            mailto.hidden = true;
          } else {
            mailto.hidden = false;
            const subject = `Project enquiry — ${services.length ? services.join(', ') : 'New project'}`;
            const body = `Name: ${rawName}\nEmail: ${email}\nService interest: ${services.length ? services.join(', ') : 'Not specified'}\n\n${message}`;
            mailto.setAttribute('href', `mailto:${content.brand ? content.brand.email : 'hello@nexuscreative.africa'}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
          }
        }
        fieldsWrap.hidden = true;
        success.hidden = false;
        form.dataset.state = 'success';
        if (submit) {
          submit.disabled = false;
          submit.removeAttribute('aria-busy');
          submit.innerHTML = originalSubmit;
        }
        submitting = false;
        const target = success.querySelector('[tabindex="-1"]') || success;
        if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
        form.dispatchEvent(new CustomEvent('nexus:form-success', { bubbles: true, detail: { form, delivered, firstName, services } }));
      });

      const reset = form.querySelector('[data-form-reset]');
      if (reset) {
        reset.addEventListener('click', () => {
          form.reset();
          form.dataset.submitted = 'false';
          form.dataset.state = '';
          controls.forEach((control) => {
            const field = control.closest('.field');
            if (field) field.classList.remove('is-invalid');
            control.setAttribute('aria-invalid', 'false');
            const err = field && field.querySelector('.field__error');
            if (err) err.textContent = '';
          });
          success.hidden = true;
          fieldsWrap.hidden = false;
          if (statusEl) statusEl.textContent = '';
          const first = controls[0];
          if (first) first.focus({ preventScroll: false });
        });
      }
    });
  }

  /* ========================================================================
     Detail overlay (projects + services)
     ======================================================================== */
  let detailDialog = null;
  let detailReturnFocus = null;
  let detailTrigger = null;

  function ensureDetailDialog() {
    if (detailDialog) return detailDialog;
    const dialog = document.createElement('dialog');
    dialog.className = 'detail-dialog';
    dialog.id = 'detail-dialog';
    dialog.setAttribute('aria-labelledby', 'detail-dialog-title');
    dialog.innerHTML = `
      <div class="detail-dialog__layout">
        <div class="detail-dialog__media">
          <picture><source type="image/webp"><img alt="" width="1600" height="1200"></picture>
          <img class="detail-dialog__icon" alt="" width="96" height="96" hidden>
        </div>
        <div class="detail-dialog__body">
          <button class="glass-icon detail-dialog__close" type="button" aria-label="Close details" data-detail-close>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
          <p class="eyebrow detail-dialog__eyebrow"></p>
          <h2 class="detail-dialog__title" id="detail-dialog-title"></h2>
          <div class="detail-dialog__text"></div>
          <ul class="detail-dialog__bullets"></ul>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog || event.target.closest('[data-detail-close]')) {
        closeDetail();
      }
    });
    dialog.addEventListener('close', () => {
      root.classList.remove('dialog-open');
      if (detailReturnFocus && document.contains(detailReturnFocus)) detailReturnFocus.focus({ preventScroll: true });
      detailReturnFocus = null;
      detailTrigger = null;
    });
    detailDialog = dialog;
    return dialog;
  }

  function fillDetail(spec) {
    const dialog = ensureDetailDialog();
    const [type, id] = String(spec).split(':');
    let item = null;
    if (type === 'project') {
      item = ((content.work && content.work.projects) || []).find((p) => p.id === id);
    } else if (type === 'service') {
      item = ((content.services && content.services.items) || []).find((s) => s.id === id);
    }
    if (!item) return null;

    const media = dialog.querySelector('.detail-dialog__media');
    const picture = media.querySelector('picture');
    const source = picture.querySelector('source');
    const img = picture.querySelector('img');
    const icon = media.querySelector('.detail-dialog__icon');
    const eyebrow = dialog.querySelector('.detail-dialog__eyebrow');
    const title = dialog.querySelector('.detail-dialog__title');
    const text = dialog.querySelector('.detail-dialog__text');
    const bullets = dialog.querySelector('.detail-dialog__bullets');

    source.srcset = `assets/img/${item.image}.webp`;
    img.src = `assets/img/${item.image}.jpg`;
    img.alt = item.alt || item.title;
    img.width = 1600; img.height = 1200;
    if (type === 'service' && item.icon) {
      icon.hidden = false;
      icon.src = `assets/img/icons/${item.icon}.png`;
      icon.alt = '';
    } else {
      icon.hidden = true;
      icon.removeAttribute('src');
    }
    eyebrow.textContent = type === 'project' ? item.category : `Service ${item.number} / 07`;
    title.textContent = item.title;
    text.replaceChildren();
    const paragraphs = Array.isArray(item.desc) ? item.desc : [item.desc];
    paragraphs.forEach((paragraph) => {
      if (!paragraph) return;
      const p = document.createElement('p');
      p.textContent = paragraph;
      text.appendChild(p);
    });
    bullets.replaceChildren();
    const list = Array.isArray(item.bullets) ? item.bullets : [];
    list.forEach((bullet) => {
      const li = document.createElement('li');
      li.textContent = bullet;
      bullets.appendChild(li);
    });
    bullets.hidden = !list.length;
    dialog.dataset.detailType = type;
    return dialog;
  }

  function openDetail(spec, trigger) {
    const dialog = fillDetail(spec);
    if (!dialog) return;
    if (dialog.open) dialog.close();
    detailReturnFocus = trigger || document.activeElement;
    detailTrigger = trigger || null;
    try {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    } catch (err) {
      dialog.setAttribute('open', '');
    }
    root.classList.add('dialog-open');
    const close = dialog.querySelector('[data-detail-close]');
    if (close) close.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('nexus:detail-open', { detail: { spec, type: spec.split(':')[0], id: spec.split(':')[1], trigger, dialog } }));
  }

  function closeDetail() {
    if (!detailDialog) return;
    if (detailDialog.open && typeof detailDialog.close === 'function') detailDialog.close();
    else {
      detailDialog.removeAttribute('open');
      root.classList.remove('dialog-open');
    }
  }

  function initDetail() {
    ensureDetailDialog();
    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-detail]');
      if (!trigger || trigger.closest('dialog')) return;
      event.preventDefault();
      openDetail(trigger.getAttribute('data-detail'), trigger);
    });
    Nexus.openDetail = openDetail;
    Nexus.closeDetail = closeDetail;
  }

  /* ========================================================================
     Review-phase concept switcher (single flag in config.js)
     ======================================================================== */
  function initSwitcher() {
    if (!config.showConceptSwitcher) return;
    if (!config.builds || !root.dataset.build || !config.builds[root.dataset.build]) return;
    if (document.querySelector('.switcher')) return;
    const params = new URLSearchParams(location.search);
    const keepLoader = params.get('loader');
    const nav = document.createElement('nav');
    nav.className = 'switcher';
    nav.setAttribute('aria-label', 'Switch concept');
    const label = document.createElement('span');
    label.className = 'switcher__label';
    label.textContent = 'Switch concept';
    nav.appendChild(label);
    Object.keys(config.builds).forEach((key) => {
      const build = config.builds[key];
      const a = document.createElement('a');
      a.href = build.file + (keepLoader ? `?loader=${encodeURIComponent(keepLoader)}` : '');
      a.textContent = build.letter;
      a.title = `${build.letter} — ${build.name}`;
      a.setAttribute('aria-label', `${build.letter} — ${build.name}`);
      if (key === root.dataset.build) a.setAttribute('aria-current', 'page');
      nav.appendChild(a);
    });
    const all = document.createElement('a');
    all.className = 'switcher__all';
    all.href = config.selectorFile || 'concept-selector.html';
    all.textContent = 'All';
    all.setAttribute('aria-label', 'Open the concept selector');
    nav.appendChild(all);
    document.body.appendChild(nav);
    requestAnimationFrame(() => nav.classList.add('is-ready'));
    let lastY = window.scrollY;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y > lastY + 8 && y > 170) nav.classList.add('is-hidden');
      else if (y < lastY - 8 || y <= 50) nav.classList.remove('is-hidden');
      lastY = y;
    }, { passive: true });
  }

  /* ========================================================================
     Ready / initialise
     ======================================================================== */
  function initialize(detail) {
    if (appReady) return;
    try { initReveals(); } catch (err) { console.error(err); }
    try { initNav(); } catch (err) { console.error(err); }
    try { initAnchors(); } catch (err) { console.error(err); }
    try { initMagnetic(); } catch (err) { console.error(err); }
    try { initSpotlights(); } catch (err) { console.error(err); }
    try { initCursor(); } catch (err) { console.error(err); }
    try { initForms(); } catch (err) { console.error(err); }
    try { initDetail(); } catch (err) { console.error(err); }
    try { initSwitcher(); } catch (err) { console.error(err); }
    appReady = true;
    runScrollHandlers();
    const queued = readyQueue.splice(0);
    queued.forEach((fn) => { try { fn(); } catch (err) { console.error(err); } });
    document.dispatchEvent(new CustomEvent('nexus:shared-ready', { detail }));
  }

  document.addEventListener('nexus:loader-done', (event) => initialize(event.detail));
  if (root.dataset.nexusLoaderDone === '1') initialize({ skipped: true });
})();
