// Shared HTML fragment builders for the four concept pages.
// Usage: const h = createHelpers(content, manifest)

export function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const NAV_LINKS = [
  ['About', '#about'],
  ['Services', '#services'],
  ['Work', '#work'],
  ['Process', '#process'],
  ['Contact', '#contact'],
];

const UI_ICONS = {
  'arrow-right': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  'arrow-left': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  'arrow-up-right': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>',
  'chevron-down': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.3v13.4L19 12z" fill="currentColor" stroke="none"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke-width="2.4"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M7.5 3v4M16.5 3v4M3.5 10h17"/></svg>',
};

export function createHelpers(content, manifest) {
  const sizeMap = {};
  (manifest || []).forEach((item) => { sizeMap[item.name] = item.size; });
  const base = 'assets/img';

  const pic = (imageBase, alt, opts = {}) => {
    const dims = sizeMap[imageBase] || [1600, 1200];
    const loading = opts.loading || 'lazy';
    const attrs = [
      `width="${dims[0]}"`, `height="${dims[1]}"`,
      `loading="${loading}"`, 'decoding="async"',
    ];
    if (opts.fetchpriority) attrs.push(`fetchpriority="${opts.fetchpriority}"`);
    if (opts.hero) attrs.push('data-hero-preload', `data-hero-base="${imageBase}"`);
    if (opts.sizes) attrs.push(`sizes="${esc(opts.sizes)}"`);
    if (opts.imgClass) attrs.push(`class="${esc(opts.imgClass)}"`);
    if (opts.style) attrs.push(`style="${esc(opts.style)}"`);
    const picClass = opts.pictureClass ? ` class="${esc(opts.pictureClass)}"` : '';
    return `<picture${picClass}><source srcset="${base}/${imageBase}.webp" type="image/webp"><img src="${base}/${imageBase}.jpg" alt="${esc(alt || '')}" ${attrs.join(' ')}></picture>`;
  };

  const clientLogo = (item, variant, opts = {}) => {
    const alt = opts.decorative ? '' : item.name;
    return `<img class="client-logo${opts.className ? ` ${opts.className}` : ''}" src="${base}/clients/${item.slug}-${variant}.png" alt="${esc(alt)}" width="900" height="240" loading="lazy" decoding="async"${opts.decorative ? ' aria-hidden="true"' : ''}>`;
  };

  const icon = (name, opts = {}) => {
    const loading = opts.loading || 'lazy';
    return `<img class="${opts.className || 'service-icon'}" src="${base}/icons/${name}.png" alt="" width="256" height="256" loading="${loading}" decoding="async" aria-hidden="true">`;
  };

  const uiIcon = (name, className = '') => {
    const cls = className ? ` class="${esc(className)}"` : '';
    return `<span${cls}>${UI_ICONS[name] || ''}</span>`;
  };

  const brandMark = (className = 'brand__mark') => `<svg class="${className}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M16 48V16l32 32V16"/><path d="M32 32L16 16M32 32l16 16" stroke-width="1.15" opacity=".38"/>
      </g>
      <g fill="currentColor"><circle cx="16" cy="48" r="4.1"/><circle cx="16" cy="16" r="4.1"/><circle cx="48" cy="48" r="4.1"/><circle cx="48" cy="16" r="4.1"/></g>
      <circle class="brand__accent" cx="32" cy="32" r="3.6"/>
    </svg>`;

  const brand = (opts = {}) => `<a class="brand${opts.className ? ` ${opts.className}` : ''}" href="${opts.href || '#top'}" aria-label="Nexus Creative Agency — home">
      ${brandMark(opts.markClass)}
      <span class="brand__type"><span class="brand__name">NEXUS</span><span class="brand__sub">CREATIVE AGENCY</span></span>
    </a>`;

  const btn = (label, href, opts = {}) => {
    const classes = ['btn', opts.style ? `btn--${opts.style}` : 'btn--solid'];
    if (opts.size) classes.push(`btn--${opts.size}`);
    if (opts.className) classes.push(opts.className);
    if (opts.magnetic !== false) classes.push('magnetic');
    const attrs = [`class="${classes.join(' ')}"`];
    if (href) attrs.push(`href="${href}"`);
    if (opts.type) attrs.push(`type="${opts.type}"`);
    if (opts.data) {
      Object.entries(opts.data).forEach(([k, v]) => attrs.push(`data-${k}="${esc(v)}"`));
    }
    if (opts.ariaLabel) attrs.push(`aria-label="${esc(opts.ariaLabel)}"`);
    if (opts.ariaHasPopup) attrs.push(`aria-haspopup="${esc(opts.ariaHasPopup)}"`);
    if (opts.id) attrs.push(`id="${esc(opts.id)}"`);
    const arrow = opts.arrow === false ? '' : `<span class="btn__arrow" aria-hidden="true">${UI_ICONS[opts.arrow || 'arrow-right']}</span>`;
    return `<a ${attrs.join(' ')}><span class="btn__label">${label}</span>${arrow}</a>`;
  };

  const nav = () => `<header class="nav-wrap" data-nav>
    <nav class="nav" aria-label="Primary">
      ${brand()}
      <div class="nav__links">
        ${NAV_LINKS.map(([label, href]) => `<a class="nav__link" href="${href}">${label}</a>`).join('\n        ')}
      </div>
      <div class="nav__actions">
        ${btn('Let’s Work Together', '#contact', { style: 'solid', size: 'small', className: 'nav__cta' })}
        <button class="nav__burger" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu">
          <span class="nav__burger-lines" aria-hidden="true"></span>
        </button>
      </div>
    </nav>
  </header>`;

  const mobileMenu = () => `<div class="mobile-menu" id="mobile-menu" data-mobile-menu hidden>
    <div class="container mobile-menu__inner">
      <nav class="mobile-menu__links" aria-label="Mobile navigation">
        ${NAV_LINKS.map(([label, href], i) => `<a class="mobile-menu__link" href="${href}" style="--i:${i}"><span>${label}</span><small>0${i + 2}</small></a>`).join('\n        ')}
      </nav>
      <div class="mobile-menu__footer">
        ${btn('Let’s Work Together', '#contact', { style: 'solid', className: 'btn--menu-cta' })}
        <div class="mobile-menu__contact">
          <a href="mailto:${content.brand.email}">${content.brand.email}</a>
          <span>${content.brand.location}</span>
        </div>
      </div>
    </div>
  </div>`;

  const lines = (arr) => arr.map((line) => `<span class="line"><span class="line__in">${line}</span></span>`).join('');

  const contactForm = (prefix) => {
    const chips = content.services.items.map((service, i) => `<label class="choice-chip"><input type="checkbox" name="services" value="${esc(service.title)}" id="${prefix}-service-${i + 1}"><span>${esc(service.title)}</span></label>`).join('\n              ');
    const arrow = UI_ICONS['arrow-right'];
    return `<form class="contact-form" id="${prefix}-contact-form" data-contact-form novalidate>
      <div class="contact-form__fields" data-form-fields>
        <div class="form-row">
          <div class="field">
            <label class="field__label" for="${prefix}-name">Name</label>
            <input class="field__control" id="${prefix}-name" name="name" type="text" autocomplete="name" placeholder="Your name" required aria-describedby="${prefix}-name-error">
            <span class="field__error" id="${prefix}-name-error"></span>
          </div>
          <div class="field">
            <label class="field__label" for="${prefix}-email">Email</label>
            <input class="field__control" id="${prefix}-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="you@company.com" required aria-describedby="${prefix}-email-error">
            <span class="field__error" id="${prefix}-email-error"></span>
          </div>
        </div>
        <fieldset class="field">
          <legend class="field__label">Service interest</legend>
          <div class="chips">
              ${chips}
          </div>
        </fieldset>
        <div class="field">
          <label class="field__label" for="${prefix}-message">Message</label>
          <textarea class="field__control" id="${prefix}-message" name="message" rows="4" placeholder="Tell us about your business, your goals, and the ideas you’d like to bring to life." required aria-describedby="${prefix}-message-error"></textarea>
          <span class="field__error" id="${prefix}-message-error"></span>
        </div>
        <div class="contact-form__actions">
          <button class="btn btn--solid magnetic" type="submit"><span class="btn__label">Start a Project</span><span class="btn__arrow" aria-hidden="true">${arrow}</span></button>
        </div>
        <p class="form-status" data-form-status role="status" aria-live="polite"></p>
      </div>
      <div class="contact-form__success" data-form-success tabindex="-1" role="status" aria-live="polite" hidden>
        <span class="success-mark">${UI_ICONS.check}</span>
        <div class="success-copy">
          <h3><span data-success-title>Message ready</span>, <span data-success-name>there</span>.</h3>
          <p data-success-note>Your message is ready. Open your email app to send it to ${content.brand.email}.</p>
        </div>
        <a class="btn btn--solid" href="mailto:${content.brand.email}" data-success-mailto><span class="btn__label">Open email draft</span><span class="btn__arrow" aria-hidden="true">${UI_ICONS['arrow-up-right']}</span></a>
        <button class="btn btn--ghost" type="button" data-form-reset><span class="btn__label">Send another message</span></button>
      </div>
    </form>`;
  };

  const socials = (variant = 'light') => {
    const cls = `social-link social-link--${variant}`;
    return `<a class="${cls}" href="${content.brand.instagramUrl}" target="_blank" rel="noopener noreferrer">Instagram <span>${content.brand.instagramHandle}</span></a>
      <a class="${cls}" href="${content.brand.tiktokUrl}" target="_blank" rel="noopener noreferrer">TikTok <span>${content.brand.tiktokHandle}</span></a>`;
  };

  return { pic, clientLogo, icon, uiIcon, brandMark, brand, btn, nav, mobileMenu, lines, contactForm, socials, base, sizeMap, UI_ICONS };
}
