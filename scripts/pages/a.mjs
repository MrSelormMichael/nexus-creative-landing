// Build A — Accordion Gallery (minimal light with glass)
export const meta = {
  key: 'a',
  pageClass: 'page--a',
  title: 'Nexus Creative Agency — Accordion Gallery',
  description: 'We create ideas that move brands. Explore Nexus Creative Agency’s photography, videography, graphic design, branding and advertising work in Accra, Ghana.',
  css: ['page-a.css'],
  script: 'page-a.js'
};

export function render({ c, h }) {
  const services = c.services.items;
  const revealPanels = [
    { id: 'photography', title: 'Photography', index: '01', image: 'hero/accordion-photography', alt: 'A close-up of a camera lens lit with warm reflections', desc: services[0].desc[0], project: 'Deedew Foods Gh' },
    { id: 'videography', title: 'Videography', index: '02', image: 'hero/accordion-videography', alt: 'A cinema camera and clapperboard set up on a table', desc: services[1].desc[0], project: 'Ghana Clean Energy Procurement Workshop' },
    { id: 'design', title: 'Graphic Design', index: '03', image: 'hero/accordion-design', alt: 'Designers reviewing printed colour swatches and layouts', desc: services[2].desc[0], project: 'Mefss Juice' },
    { id: 'branding', title: 'Branding', index: '04', image: 'hero/accordion-branding', alt: 'A green juice bottle styled as a product brand shot', desc: services[2].desc[1], project: 'Café Kwae' },
    { id: 'advertising', title: 'Advertising', index: '05', image: 'hero/accordion-advertising', alt: 'A blank billboard above a city street', desc: services[4].desc[0], project: 'Nilee Consult' }
  ];

  const serviceAlts = {
    photography: 'A woman in traditional Ghanaian dress, photographed in warm portrait light',
    videography: 'A cinema camera and clapperboard on a production table',
    'design-branding': 'Designers reviewing printed colour swatches and brand layouts',
    'web-design': 'A laptop showing a colourful website design on a wooden desk',
    advertising: 'A blank billboard on a city street',
    'content-social': 'A blue-lit content creation setup with a phone and camera',
    'studio-production': 'A studio softbox light glowing in a photography studio'
  };

  const panels = revealPanels.map((panel, i) => `
          <article class="acc-panel${i === 0 ? ' is-open' : ''}" data-acc-panel data-index="${i}">
            <button class="acc-panel__toggle" type="button" aria-label="Show ${panel.title} panel" aria-expanded="${i === 0 ? 'true' : 'false'}" aria-controls="acc-content-${i}"></button>
            <span class="acc-panel__media media">${h.pic(panel.image, panel.alt, { hero: true, loading: 'eager', fetchpriority: i === 0 ? 'high' : undefined })}</span>
            <span class="acc-panel__scrim" aria-hidden="true"></span>
            <span class="acc-panel__index" aria-hidden="true">${panel.index}</span>
            <span class="acc-panel__vertical" aria-hidden="true">${panel.title}</span>
            <div class="acc-panel__content" id="acc-content-${i}">
              <span class="acc-panel__title">${panel.title}</span>
              <span class="acc-panel__desc">${panel.desc}</span>
              <span class="acc-panel__project glass-chip">${panel.project}</span>
            </div>
            <a class="acc-panel__explore glass-chip" href="#services"${i === 0 ? '' : ' tabindex="-1" aria-hidden="true"'}>Explore <span class="acc-panel__explore-icon" aria-hidden="true">${h.UI_ICONS['arrow-right']}</span></a>
            <span class="acc-panel__progress" aria-hidden="true"><span></span></span>
          </article>`).join('');

  const statementWords = [
    ['Creativity', false], ['that', false], ['connects.', true], ['Strategy', false], ['that', false], ['moves.', true]
  ].map(([word, em]) => `<span class="w">${em ? `<em>${word}</em>` : word}</span>`).join(' ');

  const values = c.about.values.map((value, i) => `
            <li class="values-a__row">
              <span class="values-a__num" aria-hidden="true">0${i + 1}</span>
              <span class="values-a__name">${value.name}</span>
              <p class="values-a__desc">${value.desc}</p>
            </li>`).join('');

  const serviceCards = services.map((service, i) => `
        <div class="service-slot" data-service-slot>
          <article class="service-card-a" data-service-card style="--i:${i}">
            <div class="service-card-a__media media">${h.pic(service.image, serviceAlts[service.id] || service.title, { loading: 'lazy' })}</div>
            <div class="service-card-a__veil" aria-hidden="true"></div>
            <div class="service-card-a__glass glass-card" data-reveal="up">
              <div class="service-card-a__top">
                <span class="service-card-a__index">${service.number} / 07</span>
                ${h.icon(service.icon)}
              </div>
              <h3 class="service-card-a__title">${service.title}</h3>
              <div class="service-card-a__copy">
                ${service.desc.map((p) => `<p>${p}</p>`).join('')}
              </div>
              <ul class="service-card-a__list">
                ${service.bullets.map((bullet) => `<li>${bullet}</li>`).join('')}
              </ul>
            </div>
          </article>
        </div>`).join('');

  const workCards = c.work.projects.map((project, i) => `
          <button class="work-card-a work-card-a--${i + 1}" type="button" data-detail="project:${project.id}" data-cursor="View" aria-haspopup="dialog" aria-label="View ${project.title} project" data-reveal="clip">
            <span class="work-card-a__media media">${h.pic(project.image, project.alt, { loading: 'lazy' })}</span>
            <span class="work-card-a__shade" aria-hidden="true"></span>
            <span class="work-card-a__top">
              <span class="work-card-a__num" aria-hidden="true">0${i + 1}</span>
              <span class="work-card-a__tag glass-chip">${project.category}</span>
            </span>
            <span class="work-card-a__title">${project.title}</span>
            <span class="work-card-a__overlay glass-panel">
              <span class="work-card-a__overline">${project.category}</span>
              <span class="work-card-a__ov-title">${project.title}</span>
              <span class="work-card-a__desc">${project.desc}</span>
              <span class="work-card-a__view">View project <span aria-hidden="true">${h.UI_ICONS['arrow-up-right']}</span></span>
            </span>
          </button>`).join('');

  const clientRow = (items, reverse) => {
    const copies = [0, 1].map(() => items.map((item) => `<li class="clients-a__item">${h.clientLogo(item, 'light', { decorative: true })}</li>`).join('')).join('');
    return `<div class="clients-a__row${reverse ? ' clients-a__row--reverse' : ''}" data-clients-row><ul class="clients-a__track">${copies}</ul></div>`;
  };

  const steps = c.process.steps.map((step, i) => `
            <li class="process-a__step" data-process-step>
              <span class="process-a__node" aria-hidden="true">${step.number}</span>
              <div class="process-a__step-copy">
                <span class="process-a__step-index">Step ${step.number}</span>
                <h3>${step.name}</h3>
                <p>${step.desc}</p>
              </div>
            </li>`).join('');

  const proof = c.why.points.map((point, i) => `
              <li class="why-a__pill glass-chip">${h.uiIcon('check', 'why-a__check')}<span>${point}</span></li>`).join('');

  return `<a class="skip-link" href="#main">Skip to content</a>
  <div data-site>
    ${h.nav()}
    ${h.mobileMenu()}

    <main id="main" tabindex="-1">
      <section class="hero-a" id="top" aria-labelledby="hero-a-title">
        <div class="hero-a__backdrop" aria-hidden="true">
          <span class="hero-a__orb hero-a__orb--one"></span>
          <span class="hero-a__orb hero-a__orb--two"></span>
          <span class="hero-a__stripes"></span>
        </div>
        <div class="container hero-a__inner">
          <div class="hero-a__copy">
            <div class="hero-a__headline">
              <p class="eyebrow" data-reveal="up">01. Home</p>
              <h1 class="display hero-a__title" id="hero-a-title" data-reveal="lines">
                ${h.lines(['We create ideas', 'that move <em>brands.</em>'])}
              </h1>
            </div>
            <div class="hero-a__aside">
              <p class="hero-a__support" data-reveal="up">${c.hero.support}</p>
              <p class="hero-a__strip" data-reveal="up">${c.brand.disciplinePipe}</p>
              <div class="hero-a__actions">
                ${h.btn(c.hero.ctaExplore, '#services', { style: 'solid' })}
                ${h.btn(c.hero.ctaWork, '#work', { style: 'ghost' })}
              </div>
            </div>
          </div>

          <div class="accordion-a" data-accordion-a role="group" aria-roledescription="carousel" aria-label="Our disciplines">
            <div class="accordion-a__row" data-accordion-row>${panels}
            </div>
            <button class="accordion-a__pause glass-icon" type="button" data-accordion-pause aria-label="Pause discipline showcase" aria-pressed="false">
              <span class="pause-icon pause-icon--pause" aria-hidden="true">${h.UI_ICONS.pause}</span>
              <span class="pause-icon pause-icon--play" aria-hidden="true">${h.UI_ICONS.play}</span>
            </button>
            <p class="sr-only" data-accordion-status aria-live="polite">Showing Photography</p>
          </div>
        </div>
      </section>

      <div class="marquee-a" aria-hidden="true">
        <div class="marquee-a__track">
          ${[0, 1].map(() => c.brand.disciplines.map((d) => `<span class="marquee-a__item">${d}</span><span class="marquee-a__star">✳</span>`).join('')).join('')}
        </div>
      </div>

      <section class="intro-a section" id="intro" aria-labelledby="intro-a-title">
        <div class="container">
          <p class="eyebrow" data-reveal="up">Introduction</p>
          <h2 class="intro-a__statement" id="intro-a-title" data-word-reveal>
            ${statementWords}
          </h2>
          <div class="intro-a__copy">
            <div class="intro-a__col" data-reveal-group>
              ${c.hero.homeParas.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
            <div class="intro-a__col" data-reveal-group>
              ${c.intro.paras.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="about-a section" id="about" data-section="about" aria-labelledby="about-a-title">
        <span class="about-a__glow" aria-hidden="true"></span>
        <div class="container">
          <div class="about-a__grid">
            <div class="about-a__head">
              <p class="eyebrow" data-reveal="up">02. About Us</p>
              <h2 class="about-a__title" id="about-a-title" data-reveal="lines">
                ${h.lines(['Where creativity', 'meets <em>purpose.</em>'])}
              </h2>
              <p class="about-a__place"><span class="about-a__place-dot" aria-hidden="true"></span>Accra, Ghana</p>
            </div>
            <div class="about-a__body">
              <div class="about-a__story" data-reveal-group>
                ${c.about.story.map((p) => `<p class="body-copy">${p}</p>`).join('')}
              </div>
              <div class="about-a__cards">
                <article class="about-a__card glass-card" data-reveal="up">
                  <span class="about-a__card-label">Our Mission</span>
                  <p>${c.about.mission.text}</p>
                </article>
                <article class="about-a__card glass-card" data-reveal="up" style="--reveal-delay:110ms">
                  <span class="about-a__card-label">Our Vision</span>
                  <p>${c.about.vision.text}</p>
                </article>
              </div>
            </div>
          </div>

          <div class="values-a">
            <p class="eyebrow" data-reveal="up">${c.about.valuesLabel}</p>
            <ol class="values-a__list" data-reveal-group>${values}
            </ol>
          </div>
        </div>
      </section>

      <section class="services-a section" id="services" data-section="services" aria-labelledby="services-a-title">
        <div class="container services-a__head">
          <p class="eyebrow" data-reveal="up">03. What We Do</p>
          <div class="services-a__head-grid">
            <h2 class="services-a__title" id="services-a-title" data-reveal="lines">
              ${h.lines(['Everything your brand', 'needs to <em>connect</em>', 'and grow.'])}
            </h2>
            <p class="body-copy services-a__intro" data-reveal="up">${c.services.intro}</p>
          </div>
        </div>
        <div class="service-stack" data-service-stack>${serviceCards}
        </div>
        <div class="container services-a__cta" data-reveal="up">
          ${h.btn(c.services.cta, '#contact', { style: 'solid' })}
        </div>
      </section>

      <section class="work-a section" id="work" data-section="work" aria-labelledby="work-a-title">
        <div class="container">
          <div class="work-a__head">
            <div>
              <p class="eyebrow" data-reveal="up">04. Our Work</p>
              <h2 class="work-a__title" id="work-a-title" data-reveal="lines">
                ${h.lines(['Creative work.', 'Real stories.', 'Meaningful <em>connections.</em>'])}
              </h2>
            </div>
            <div class="work-a__intro" data-reveal-group>
              ${c.work.paras.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <p class="eyebrow eyebrow--plain work-a__label" data-reveal="up">${c.labels.selected}</p>
          <div class="work-a__grid">${workCards}
          </div>
          <div class="work-a__note">
            <div class="work-a__note-title" data-reveal="up">
              <span class="work-a__note-index" aria-hidden="true">✳</span>
              <h3>${c.work.noteTitle}</h3>
            </div>
            <div class="work-a__note-copy" data-reveal-group>
              ${c.work.noteParas.map((p) => `<p class="body-copy">${p}</p>`).join('')}
              <div class="work-a__note-action">${h.btn(c.work.cta, '#work', { style: 'ghost' })}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="clients-a section" aria-labelledby="clients-a-title">
        <div class="container">
          <div class="clients-a__head">
            <div>
              <p class="eyebrow" data-reveal="up">${c.labels.clients}</p>
              <h2 class="clients-a__title" id="clients-a-title" data-reveal="lines">
                ${h.lines(['Trusted to capture,', 'create, and <em>communicate.</em>'])}
              </h2>
            </div>
            <div class="clients-a__intro" data-reveal-group>
              ${c.clients.intro.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <div class="clients-a__marquees" data-clients-a>
            ${clientRow(c.clients.items.slice(0, 6), false)}
            ${clientRow(c.clients.items.slice(6), true)}
          </div>
          <ul class="sr-only">${c.clients.names.map((name) => `<li>${name}</li>`).join('')}</ul>
        </div>
      </section>

      <section class="process-a section" id="process" data-section="process" aria-labelledby="process-a-title">
        <div class="container">
          <div class="process-a__head">
            <div>
              <p class="eyebrow" data-reveal="up">${c.labels.process}</p>
              <h2 class="process-a__title" id="process-a-title" data-reveal="lines">
                ${h.lines(['From idea', 'to <em>impact.</em>'])}
              </h2>
            </div>
            <div class="process-a__intro" data-reveal-group>
              ${c.process.intro.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <div class="process-a__timeline" data-process-a>
            <div class="process-a__line" aria-hidden="true"><span class="process-a__line-fill"></span></div>
            <ol class="process-a__steps">${steps}
            </ol>
          </div>
        </div>
      </section>

      <section class="why-a section" id="why" aria-labelledby="why-a-title">
        <div class="container">
          <div class="why-a__head">
            <div>
              <p class="eyebrow" data-reveal="up">${c.labels.why}</p>
              <h2 class="why-a__title" id="why-a-title" data-reveal="lines">
                ${h.lines(['One creative partner.', 'A world of <em>possibilities.</em>'])}
              </h2>
            </div>
            <div class="why-a__intro" data-reveal-group>
              ${c.why.intro.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <div class="why-a__grid">
            <div class="why-a__media media" data-reveal="clip">
              ${h.pic('why/why-nexus', 'The Nexus Creative team celebrating together during a workshop in Accra', { loading: 'lazy' })}
            </div>
            <div class="why-a__panel">
              <span class="why-a__panel-orb" aria-hidden="true"></span>
              <ul class="why-a__pills" data-reveal-group>${proof}
              </ul>
              <p class="why-a__closing" data-reveal="up">${c.why.closing}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="contact-a section" id="contact" data-section="contact" aria-labelledby="contact-a-title">
        <span class="contact-a__orb contact-a__orb--one" aria-hidden="true"></span>
        <span class="contact-a__orb contact-a__orb--two" aria-hidden="true"></span>
        <div class="container contact-a__grid">
          <div class="contact-a__left">
            <p class="eyebrow" data-reveal="up">${c.labels.contact}</p>
            <h2 class="contact-a__title" id="contact-a-title" data-reveal="lines">
              ${h.lines(['Your next big idea', 'starts <em>here.</em>'])}
            </h2>
            <div class="contact-a__copy" data-reveal-group>
              ${c.contact.paras.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
            <p class="contact-a__lead" data-reveal="up">${c.contact.lead}</p>
            <a class="contact-a__email" href="mailto:${c.brand.email}" data-reveal="up">${c.brand.email}</a>
            <div class="contact-a__meta" data-reveal="up">
              <span class="contact-a__meta-label">${c.brand.location}</span>
              <div class="socials">${h.socials()}</div>
            </div>
          </div>
          <div class="contact-a__form glass-panel" data-reveal="up">
            ${h.contactForm('a')}
          </div>
        </div>
      </section>
    </main>

    <footer class="footer-a">
      <div class="container">
        <div class="footer-a__top">
          <div class="footer-a__brand">
            ${h.brand({ className: 'brand brand--footer' })}
            <p class="footer-a__tagline">${c.brand.tagline}</p>
          </div>
          <div class="footer-a__links">
            <a href="mailto:${c.brand.email}">${c.brand.email}</a>
            <span>${c.brand.location}</span>
          </div>
        </div>
        <div class="footer-a__rule" aria-hidden="true"></div>
        <div class="footer-a__bottom">
          <p>${c.brand.disciplinePeriod}</p>
          <p>${c.brand.copyright}</p>
        </div>
      </div>
    </footer>
  </div>`;
}
