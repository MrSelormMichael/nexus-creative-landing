// Build C — Aurora Coverflow (soft, pastel, playful-minimal)
export const meta = {
  key: 'c',
  pageClass: 'page--c',
  title: 'Nexus Creative Agency — Aurora Coverflow',
  description: 'Ideas That Move Brands. A soft, pastel concept for Nexus Creative Agency with a 3D coverflow hero, drifting aurora and playful glass details.',
  css: ['page-c.css'],
  script: 'page-c.js'
};

export function render({ c, h }) {
  const services = c.services.items;
  const n = c.coverflow.length;
  const coverCards = c.coverflow.map((item, i) => {
    let offset = i;
    if (offset > n / 2) offset -= n;
    const active = i === 0;
    return `
            <button class="cover-card${active ? ' is-active' : ''}" type="button" data-cover-card data-index="${i}" data-offset="${offset}" data-detail="${item.detail}" aria-haspopup="dialog"${active ? ' aria-current="true" data-cursor="View"' : ''}>
              <span class="cover-card__inner">
                ${h.pic(item.image, item.alt, { hero: true, loading: 'eager', fetchpriority: i === 0 ? 'high' : undefined })}
                <span class="cover-card__chip glass-chip">
                  <span class="cover-card__title">${item.title}</span>
                  <span class="cover-card__cat">${item.category}</span>
                </span>
              </span>
            </button>`;
  }).join('');

  const dots = c.coverflow.map((item, i) => `<button class="coverflow__dot" type="button" data-cover-dot="${i}" aria-label="Show ${item.title}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('');

  const floatIcons = [
    ['camera', 'hero-c__float--1'], ['lens', 'hero-c__float--2'], ['clapperboard', 'hero-c__float--3'],
    ['pen-tool', 'hero-c__float--4'], ['play', 'hero-c__float--5'], ['megaphone', 'hero-c__float--6']
  ].map(([name, cls]) => `<span class="hero-c__float ${cls}" aria-hidden="true">${h.icon(name, { loading: 'eager', className: 'hero-c__float-img' })}</span>`).join('');

  const valueChips = c.about.values.map((value, i) => `
            <button class="value-chip glass-card" type="button" data-value-chip aria-expanded="false">
              <span class="value-chip__head">
                <span class="value-chip__num">0${i + 1}</span>
                <span class="value-chip__name">${value.name}</span>
                <span class="value-chip__plus" aria-hidden="true">${h.UI_ICONS.plus}</span>
              </span>
              <span class="value-chip__body"><span class="value-chip__body-inner"><span class="value-chip__desc">${value.desc}</span></span></span>
            </button>`).join('');

  const serviceCards = services.map((service) => `
          <article class="service-card-c glass-card">
            <div class="service-card-c__top">
              <span class="service-card-c__index">${service.number} / 07</span>
              ${h.icon(service.icon, { className: 'service-card-c__icon' })}
            </div>
            <h3>${service.title}</h3>
            <div class="service-card-c__copy">
              ${service.desc.map((p) => `<p>${p}</p>`).join('')}
            </div>
            <ul class="service-card-c__list">
              ${service.bullets.map((bullet) => `<li>${bullet}</li>`).join('')}
            </ul>
          </article>`).join('');

  const workCategories = { deedew: 'food', abby: 'food portrait', 'clean-energy': 'corporate', nilee: 'corporate' };
  const workCards = c.work.projects.map((project, i) => `
          <button class="work-card-c work-card-c--${i + 1}" type="button" data-detail="project:${project.id}" data-categories="${workCategories[project.id]}" data-cursor="View" aria-haspopup="dialog" aria-label="View ${project.title}" data-reveal="clip">
            <span class="work-card-c__media media">${h.pic(project.image, project.alt, { loading: 'lazy' })}</span>
            <span class="work-card-c__caption glass-panel">
              <span class="work-card-c__cat">${project.category}</span>
              <span class="work-card-c__title">${project.title}</span>
            </span>
            <span class="sr-only">${project.desc}</span>
          </button>`).join('');

  const clientRibbonItems = (copy) => c.clients.items.map((item) => `<li class="clients-c__item"${copy ? ' aria-hidden="true"' : ''}>${h.clientLogo(item, 'dark', { decorative: true })}</li>`).join('');

  const processCards = c.process.steps.map((step, i) => `
          <li class="process-c__card glass-card" data-process-card data-reveal="up" style="--i:${i}; --reveal-delay:${i * 60}ms">
            <span class="process-c__card-num" aria-hidden="true">${step.number}</span>
            <h3>${step.name}</h3>
            <p>${step.desc}</p>
          </li>`).join('');
  const processNodes = c.process.steps.map((step, i) => `<span class="process-c__node glass-chip" data-process-node aria-hidden="true" style="--i:${i}">${step.number}</span>`).join('');

  const whyCards = c.why.points.map((point, i) => `
            <article class="why-c__card glass-card" data-reveal="up" style="--i:${i}; --reveal-delay:${i * 60}ms">
              <span class="why-c__num" aria-hidden="true">0${i + 1}</span>
              <span class="why-c__check" aria-hidden="true">${h.uiIcon('check')}</span>
              <p>${point}</p>
            </article>`).join('');

  return `<div class="aurora" data-aurora aria-hidden="true"></div>
  <a class="skip-link" href="#main">Skip to content</a>
  <div data-site class="site-c">
    ${h.nav()}
    ${h.mobileMenu()}

    <main id="main" tabindex="-1">
      <section class="hero-c" id="top" aria-labelledby="hero-c-title">
        ${floatIcons}
        <div class="container hero-c__inner">
          <div class="hero-c__head">
            <p class="eyebrow" data-reveal="up">01. Home</p>
            <h1 class="hero-c__title" id="hero-c-title" data-reveal="lines">
              ${h.lines(['We create ideas', 'that move <em>brands.</em>'])}
            </h1>
            <p class="hero-c__support" data-reveal="up">${c.hero.support}</p>
            <div class="hero-c__actions">
              ${h.btn(c.hero.ctaExplore, '#services', { style: 'solid' })}
              ${h.btn(c.hero.ctaWork, '#work', { style: 'ghost' })}
            </div>
            <p class="hero-c__sheet" data-reveal="up">${c.brand.disciplinePipe}</p>
          </div>

          <div class="coverflow is-ready" data-coverflow data-cursor="Drag" tabindex="0" role="group" aria-roledescription="carousel" aria-label="Selected projects and services">
            <div class="coverflow__stage">${coverCards}
            </div>
            <div class="coverflow__dock glass-panel" role="group" aria-label="Coverflow controls">
              <button class="glass-icon coverflow__control" type="button" data-cover-prev aria-label="Previous card"><span aria-hidden="true">${h.UI_ICONS['arrow-left']}</span></button>
              <div class="coverflow__dots">${dots}</div>
              <button class="glass-icon coverflow__control coverflow__pause" type="button" data-cover-pause aria-label="Pause coverflow" aria-pressed="false"><span class="coverflow__pause-icon" aria-hidden="true">${h.UI_ICONS.pause}</span><span class="coverflow__play-icon" aria-hidden="true">${h.UI_ICONS.play}</span></button>
              <button class="glass-icon coverflow__control" type="button" data-cover-next aria-label="Next card"><span aria-hidden="true">${h.UI_ICONS['arrow-right']}</span></button>
            </div>
            <p class="sr-only" data-cover-status aria-live="polite">Showing Deedew Foods Gh</p>
          </div>
        </div>
      </section>

      <section class="intro-c section" id="intro" aria-labelledby="intro-c-title">
        <div class="container">
          <p class="eyebrow" data-reveal="up">Introduction</p>
          <h2 class="intro-c__statement" id="intro-c-title" data-reveal="lines">
            ${h.lines(['Creativity that <em>connects.</em>', 'Strategy that <em>moves.</em>'])}
          </h2>
          <ul class="stickers-c" aria-label="Our disciplines" data-reveal="up">
            ${c.brand.disciplines.map((d, i) => `<li class="sticker-c glass-chip" style="--i:${i}">${d}</li>`).join('')}
          </ul>
          <div class="intro-c__copy">
            <div class="intro-c__col" data-reveal-group>
              ${c.hero.homeParas.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
            <div class="intro-c__col" data-reveal-group>
              ${c.intro.paras.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="about-c section" id="about" data-section="about" aria-labelledby="about-c-title">
        <div class="container">
          <div class="about-c__head">
            <div>
              <p class="eyebrow" data-reveal="up">02. About Us</p>
              <h2 class="about-c__title" id="about-c-title" data-reveal="lines">
                ${h.lines(['Where creativity', 'meets <em>purpose.</em>'])}
              </h2>
            </div>
            <div class="about-c__story" data-reveal-group>
              ${c.about.story.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>

          <div class="about-c__cards">
            <article class="about-c__card about-c__card--mission glass-card" data-reveal="up">
              <span class="about-c__card-label">Our Mission</span>
              <p>${c.about.mission.text}</p>
            </article>
            <article class="about-c__card about-c__card--vision glass-card" data-reveal="up" style="--reveal-delay:120ms">
              <span class="about-c__card-label">Our Vision</span>
              <p>${c.about.vision.text}</p>
            </article>
          </div>

          <div class="about-c__values-head">
            <p class="eyebrow" data-reveal="up">${c.about.valuesLabel}</p>
            <span class="about-c__hint">Hover or tap a value to open it</span>
          </div>
          <div class="values-c">${valueChips}
          </div>
        </div>
      </section>

      <section class="services-c section" id="services" data-section="services" aria-labelledby="services-c-title">
        <div class="container services-c__head">
          <div>
            <p class="eyebrow" data-reveal="up">03. What We Do</p>
            <h2 class="services-c__title" id="services-c-title" data-reveal="lines">
              ${h.lines(['Everything your brand', 'needs to <em>connect</em>', 'and grow.'])}
            </h2>
          </div>
          <p class="body-copy services-c__intro" data-reveal="up">${c.services.intro}</p>
        </div>
        <div class="services-c__pin" data-services-c>
          <div class="services-c__sticky">
            <div class="services-c__track" data-services-track>${serviceCards}
            </div>
            <span class="services-c__hint" aria-hidden="true">Scroll to explore</span>
          </div>
        </div>
        <div class="container services-c__foot" data-reveal="up">${h.btn(c.services.cta, '#contact', { style: 'solid' })}</div>
      </section>

      <section class="work-c section" id="work" data-section="work" aria-labelledby="work-c-title">
        <div class="container">
          <div class="work-c__head">
            <div>
              <p class="eyebrow" data-reveal="up">04. Our Work</p>
              <h2 class="work-c__title" id="work-c-title" data-reveal="lines">
                ${h.lines(['Creative work.', 'Real stories.', 'Meaningful <em>connections.</em>'])}
              </h2>
            </div>
            <div class="work-c__intro" data-reveal-group>
              ${c.work.paras.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <div class="work-c__toolbar">
            <div class="filters-c" role="group" aria-label="Filter projects">
              <button class="filter-chip is-active" type="button" data-filter="all" aria-pressed="true">All</button>
              <button class="filter-chip" type="button" data-filter="food" aria-pressed="false">Food</button>
              <button class="filter-chip" type="button" data-filter="portrait" aria-pressed="false">Portrait</button>
              <button class="filter-chip" type="button" data-filter="corporate" aria-pressed="false">Corporate</button>
            </div>
            <p class="eyebrow eyebrow--plain work-c__label">${c.labels.selected}</p>
          </div>
          <div class="work-c__masonry" data-work-c>${workCards}
          </div>
          <div class="work-c__note">
            <div class="work-c__note-title" data-reveal="up"><span aria-hidden="true">✳</span><h3>${c.work.noteTitle}</h3></div>
            <div class="work-c__note-copy" data-reveal-group>
              ${c.work.noteParas.map((p) => `<p class="body-copy">${p}</p>`).join('')}
              <div>${h.btn(c.work.cta, '#work', { style: 'ghost' })}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="clients-c section" aria-labelledby="clients-c-title">
        <div class="container">
          <div class="clients-c__head">
            <div>
              <p class="eyebrow" data-reveal="up">${c.labels.clients}</p>
              <h2 class="clients-c__title" id="clients-c-title" data-reveal="lines">
                ${h.lines(['Trusted to capture,', 'create, and <em>communicate.</em>'])}
              </h2>
            </div>
            <div class="clients-c__intro" data-reveal-group>
              ${c.clients.intro.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <div class="clients-c__strip glass-panel" data-clients-c>
            <div class="clients-c__ribbon">
              <ul class="clients-c__set">${clientRibbonItems(false)}</ul>
              <ul class="clients-c__set" aria-hidden="true">${clientRibbonItems(true)}</ul>
            </div>
          </div>
          <ul class="sr-only">${c.clients.names.map((name) => `<li>${name}</li>`).join('')}</ul>
        </div>
      </section>

      <section class="process-c section" id="process" data-section="process" aria-labelledby="process-c-title">
        <div class="container">
          <div class="process-c__head">
            <div>
              <p class="eyebrow" data-reveal="up">${c.labels.process}</p>
              <h2 class="process-c__title" id="process-c-title" data-reveal="lines">
                ${h.lines(['From idea', 'to <em>impact.</em>'])}
              </h2>
            </div>
            <div class="process-c__intro" data-reveal-group>
              ${c.process.intro.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <div class="process-c__stage" data-process-c>
            <svg class="process-c__path" viewBox="0 0 400 1200" preserveAspectRatio="none" aria-hidden="true">
              <path data-process-path d="M200 108 C320 180 80 260 200 336 S80 480 200 564 S80 710 200 792 S80 930 200 1020 S260 1120 200 1180" pathLength="1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>
            </svg>
            <div class="process-c__nodes">${processNodes}
            </div>
            <ol class="process-c__cards">${processCards}
            </ol>
          </div>
        </div>
      </section>

      <section class="why-c section" id="why" aria-labelledby="why-c-title">
        <div class="container">
          <div class="why-c__head">
            <p class="eyebrow" data-reveal="up">${c.labels.why}</p>
            <h2 class="why-c__title" id="why-c-title" data-reveal="lines">
              ${h.lines(['One creative partner.', 'A world of <em>possibilities.</em>'])}
            </h2>
            <div class="why-c__intro" data-reveal-group>
              ${c.why.intro.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <div class="why-c__stack">${whyCards}
          </div>
          <p class="why-c__closing" data-reveal="up">${c.why.closing}</p>
        </div>
      </section>

      <section class="contact-c section" id="contact" data-section="contact" aria-labelledby="contact-c-title">
        <div class="container">
          <div class="contact-c__card" data-contact-card>
            <span class="contact-c__orb contact-c__orb--one" aria-hidden="true"></span>
            <span class="contact-c__orb contact-c__orb--two" aria-hidden="true"></span>
            <span class="confetti-c" data-confetti aria-hidden="true"></span>
            <div class="contact-c__intro">
              <p class="eyebrow" data-reveal="up">${c.labels.contact}</p>
              <h2 class="contact-c__title" id="contact-c-title" data-reveal="lines">
                ${h.lines(['Your next big idea', 'starts <em>here.</em>'])}
              </h2>
              <div class="contact-c__copy" data-reveal-group>
                ${c.contact.paras.map((p) => `<p class="body-copy">${p}</p>`).join('')}
              </div>
              <p class="contact-c__lead" data-reveal="up">${c.contact.lead}</p>
              <a class="contact-c__email" href="mailto:${c.brand.email}" data-reveal="up">${c.brand.email}</a>
              <div class="contact-c__meta" data-reveal="up">
                <span>${c.brand.location}</span>
                <div class="socials">${h.socials()}</div>
              </div>
            </div>
            <div class="contact-c__form glass-panel" data-reveal="up">
              ${h.contactForm('c')}
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="footer-c">
      <div class="container">
        <div class="footer-c__top">
          <div class="footer-c__brand">
            ${h.brand({ className: 'brand brand--footer-c' })}
            <p class="footer-c__tagline">${c.brand.tagline}</p>
          </div>
          <div class="footer-c__links">
            <a href="mailto:${c.brand.email}">${c.brand.email}</a>
            <span>${c.brand.location}</span>
          </div>
        </div>
        <div class="footer-c__bottom">
          <p>${c.brand.disciplinePeriod}</p>
          <p>${c.brand.copyright}</p>
        </div>
      </div>
    </footer>
  </div>`;
}
