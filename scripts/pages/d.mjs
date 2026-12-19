// Build D — Editorial Reel (black and white, typographic, frosted)
export const meta = {
  key: 'd',
  pageClass: 'page--d',
  title: 'Nexus Creative Agency — Editorial Reel',
  description: 'Ideas That Move Brands. A bold, typographic editorial concept for Nexus Creative Agency, with split-screen photo reels and cobalt accents.',
  css: ['page-d.css'],
  script: 'page-d.js'
};

export function render({ c, h }) {
  const reelCols = [0, 1].map((col) => c.reel.filter((item) => item.column === col));
  const renderReelSet = (items, duplicate) => `<ul class="reel-set"${duplicate ? ' aria-hidden="true"' : ''}>${items.map((item, i) => `
                <li class="reel-set__item">
                  <figure class="reel-item" data-reel-item data-title="${item.title}">
                    ${h.pic(item.image, duplicate ? '' : item.alt, { hero: !duplicate, loading: duplicate ? 'lazy' : 'eager', fetchpriority: !duplicate && i === 0 ? 'high' : undefined })}
                    <figcaption class="reel-tag glass-chip">${item.title}</figcaption>
                  </figure>
                </li>`).join('')}
              </ul>`;
  const reel = reelCols.map((items, col) => `
          <div class="reel-col reel-col--${col === 0 ? 'up' : 'down'}" data-reel-col="${col}">
            <div class="reel-track" data-reel-track>
              ${renderReelSet(items, false)}
              ${renderReelSet(items, true)}
            </div>
          </div>`).join('');

  const tickerWords = [...c.brand.disciplines, c.brand.disciplines[0]];

  const serviceRows = c.services.items.map((service, i) => `
          <article class="service-row-d" data-service-row>
            <button class="service-row-d__head" type="button" aria-expanded="false" aria-controls="service-d-panel-${i}" data-service-toggle data-preview="${service.image}" data-title="${service.title}">
              <span class="service-row-d__num">${service.number}</span>
              <span class="service-row-d__title">${service.title}</span>
              <span class="service-row-d__plus" aria-hidden="true">${h.UI_ICONS.plus}</span>
            </button>
            <div class="service-row-d__panel" id="service-d-panel-${i}" data-service-panel>
              <div class="service-row-d__inner">
                <div class="service-row-d__copy">
                  ${service.desc.map((p) => `<p>${p}</p>`).join('')}
                  <ul class="service-row-d__list">
                    ${service.bullets.map((bullet) => `<li>${bullet}</li>`).join('')}
                  </ul>
                </div>
                <div class="service-row-d__thumb media">${h.pic(service.image, '', { loading: 'lazy' })}</div>
              </div>
            </div>
          </article>`).join('');

  const workRows = c.work.projects.map((project, i) => `
          <article class="work-row-d" data-work-row>
            <div class="work-row-d__media media" data-reveal="clip">
              ${h.pic(project.image, project.alt, { loading: 'lazy' })}
            </div>
            <div class="work-row-d__copy" data-reveal="up">
              <span class="work-row-d__num" aria-hidden="true">0${i + 1}</span>
              <span class="work-row-d__cat">${project.category}</span>
              <h3>${project.title}</h3>
              <p>${project.desc}</p>
            </div>
          </article>`).join('');

  const clientTiles = c.clients.items.map((item) => `
            <li class="client-tile-d" tabindex="0" data-client-tile>${h.clientLogo(item, 'dark')}</li>`).join('');

  const processPanels = c.process.steps.map((step, i) => `
              <article class="process-d__panel" data-d-panel data-index="${i}">
                <span class="process-d__panel-num" aria-hidden="true">${step.number}</span>
                <span class="process-d__panel-label">Step ${step.number}</span>
                <h3>${step.name}</h3>
                <p>${step.desc}</p>
              </article>`).join('');
  const processRail = c.process.steps.map((step, i) => `<li class="process-d__step" data-d-rail data-index="${i}"><span>${step.number}</span>${step.name}</li>`).join('');

  const whyRows = c.why.points.map((point, i) => `
          <article class="why-d__row" data-reveal="lines">
            <span class="why-d__rule" data-reveal="rule" aria-hidden="true"></span>
            <span class="why-d__num" aria-hidden="true">0${i + 1}</span>
            <p><span class="line"><span class="line__in">${point}</span></span></p>
          </article>`).join('');

  return `<a class="skip-link" href="#main">Skip to content</a>
  <div data-site>
    ${h.nav()}
    ${h.mobileMenu()}

    <main id="main" tabindex="-1">
      <section class="hero-d" id="top" aria-labelledby="hero-d-title">
        <div class="hero-d__reel" data-reel-hero role="group" aria-label="Selected photography reel">${reel}
        </div>
        <div class="hero-d__panel glass-panel">
          <p class="eyebrow" data-reveal="up">01. Home</p>
          <h1 class="hero-d__title" id="hero-d-title" data-reveal="lines">
            ${h.lines(['We create', 'ideas that', 'move brands.'])}
          </h1>
          <p class="hero-d__support" data-reveal="up">${c.hero.support}</p>
          <div class="hero-d__actions">
            ${h.btn(c.hero.ctaExplore, '#services', { style: 'solid' })}
            ${h.btn(c.hero.ctaWork, '#work', { style: 'ghost' })}
          </div>
          <div class="hero-d__ticker-row" data-reveal="up">
            <span class="hero-d__ticker-label">Discipline</span>
            <div class="hero-d__ticker" aria-hidden="true">
              <div class="hero-d__ticker-track" data-d-ticker>${tickerWords.map((w, i) => `<span data-ticker-word="${i}">${w}</span>`).join('')}
              </div>
            </div>
          </div>
          <span class="sr-only">Photography, Videography, Graphic Design, Branding, Advertising</span>
          <p class="sr-only">${c.brand.disciplinePipe}</p>
        </div>
      </section>

      <section class="intro-d section" id="intro" aria-labelledby="intro-d-title">
        <div class="container">
          <p class="eyebrow" data-reveal="up">Introduction</p>
          <h2 class="intro-d__statement" id="intro-d-title" data-reveal="lines">
            ${h.lines(['Creativity that <span class="photo-word">connects.</span>', 'Strategy that moves.'])}
          </h2>
          <div class="intro-d__copy">
            <div class="intro-d__col" data-reveal-group>
              ${c.hero.homeParas.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
            <div class="intro-d__col" data-reveal-group>
              ${c.intro.paras.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="about-d section" id="about" data-section="about" aria-labelledby="about-d-title">
        <div class="container about-d__grid">
          <div class="about-d__left">
            <p class="eyebrow" data-reveal="up">02. About Us</p>
            <h2 class="about-d__title" id="about-d-title" data-reveal="lines">
              ${h.lines(['Where', 'creativity', 'meets', '<em>purpose.</em>'])}
            </h2>
          </div>
          <div class="about-d__right">
            <div class="about-d__story" data-reveal-group>
              ${c.about.story.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
            <div class="about-d__blocks">
              <article class="about-d__block" data-reveal="up">
                <span class="about-d__block-label">Our Mission</span>
                <p>${c.about.mission.text}</p>
              </article>
              <article class="about-d__block" data-reveal="up" style="--reveal-delay:100ms">
                <span class="about-d__block-label">Our Vision</span>
                <p>${c.about.vision.text}</p>
              </article>
            </div>
            <div class="values-d">
              <p class="eyebrow" data-reveal="up">${c.about.valuesLabel}</p>
              <ol class="values-d__list" data-reveal-group>
                ${c.about.values.map((value, i) => `<li class="values-d__row"><span class="values-d__num" aria-hidden="true">0${i + 1}</span><span class="values-d__name">${value.name}</span><p>${value.desc}</p></li>`).join('')}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section class="services-d section" id="services" data-section="services" aria-labelledby="services-d-title">
        <div class="container">
          <div class="services-d__head">
            <p class="eyebrow" data-reveal="up">03. What We Do</p>
            <div class="services-d__head-grid">
              <h2 class="services-d__title" id="services-d-title" data-reveal="lines">
                ${h.lines(['Everything your brand', 'needs to', '<em>connect</em> and grow.'])}
              </h2>
              <p class="body-copy services-d__intro" data-reveal="up">${c.services.intro}</p>
            </div>
          </div>
          <div class="services-d__list" data-services-d>${serviceRows}
          </div>
          <div class="services-d__cta" data-reveal="up">${h.btn(c.services.cta, '#contact', { style: 'solid' })}</div>
        </div>
        <div class="service-preview-d" data-service-preview aria-hidden="true">
          <img data-service-preview-img alt="" width="900" height="1125">
          <span data-service-preview-label></span>
        </div>
      </section>

      <section class="work-d section" id="work" data-section="work" aria-labelledby="work-d-title">
        <div class="container">
          <div class="work-d__head">
            <div>
              <p class="eyebrow" data-reveal="up">04. Our Work</p>
              <h2 class="work-d__title" id="work-d-title" data-reveal="lines">
                ${h.lines(['Creative work.', 'Real stories.', 'Meaningful', '<em>connections.</em>'])}
              </h2>
            </div>
            <div class="work-d__intro" data-reveal-group>
              ${c.work.paras.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <p class="eyebrow eyebrow--plain work-d__label" data-reveal="up">${c.labels.selected}</p>
          <div class="work-d__rows" data-work-rows>${workRows}
          </div>
          <div class="work-d__note">
            <div class="work-d__note-title" data-reveal="up"><span aria-hidden="true">✳</span><h3>${c.work.noteTitle}</h3></div>
            <div class="work-d__note-copy" data-reveal-group>
              ${c.work.noteParas.map((p) => `<p class="body-copy">${p}</p>`).join('')}
              <div>${h.btn(c.work.cta, '#work', { style: 'ghost' })}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="clients-d section" aria-labelledby="clients-d-title">
        <div class="container">
          <div class="clients-d__head">
            <div>
              <p class="eyebrow" data-reveal="up">${c.labels.clients}</p>
              <h2 class="clients-d__title" id="clients-d-title" data-reveal="lines">
                ${h.lines(['Trusted to capture,', 'create, and', '<em>communicate.</em>'])}
              </h2>
            </div>
            <div class="clients-d__intro" data-reveal-group>
              ${c.clients.intro.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <ul class="clients-d__grid" data-clients-d>${clientTiles}
          </ul>
        </div>
      </section>

      <section class="process-d section" id="process" data-section="process" aria-labelledby="process-d-title">
        <div class="container">
          <div class="process-d__head">
            <div>
              <p class="eyebrow" data-reveal="up">${c.labels.process}</p>
              <h2 class="process-d__title" id="process-d-title" data-reveal="lines">
                ${h.lines(['From idea', 'to <em>impact.</em>'])}
              </h2>
            </div>
            <div class="process-d__intro" data-reveal-group>
              ${c.process.intro.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
        </div>
        <div class="process-d__pin" data-process-d>
          <div class="process-d__sticky">
            <div class="container process-d__grid">
              <div class="process-d__ghost" data-d-ghost aria-hidden="true">01</div>
              <div class="process-d__content">
                <div class="process-d__panels">${processPanels}
                </div>
                <ol class="process-d__rail">${processRail}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="why-d section" id="why" aria-labelledby="why-d-title">
        <div class="container">
          <div class="why-d__head">
            <p class="eyebrow" data-reveal="up">${c.labels.why}</p>
            <h2 class="why-d__title" id="why-d-title" data-reveal="lines">
              ${h.lines(['One creative partner.', 'A world of <em>possibilities.</em>'])}
            </h2>
            <div class="why-d__intro" data-reveal-group>
              ${c.why.intro.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <div class="why-d__list">${whyRows}
          </div>
          <p class="why-d__closing" data-reveal="up">${c.why.closing}</p>
        </div>
      </section>

      <section class="contact-d section" id="contact" data-section="contact" aria-labelledby="contact-d-title">
        <div class="container">
          <div class="contact-d__head">
            <p class="eyebrow" data-reveal="up">${c.labels.contact}</p>
            <h2 class="contact-d__title" id="contact-d-title" data-reveal="lines">
              ${h.lines(['Your next big idea', 'starts <em>here.</em>'])}
            </h2>
            <div class="contact-d__copy" data-reveal-group>
              ${c.contact.paras.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
            <p class="contact-d__lead" data-reveal="up"><span class="contact-d__cue">Have a project in mind?</span> <a class="contact-d__talk" href="mailto:${c.brand.email}" data-cursor="View">Let’s talk.</a></p>
          </div>
          <div class="contact-d__body">
            <div class="contact-d__details" data-reveal="up">
              <a class="contact-d__email" href="mailto:${c.brand.email}">${c.brand.email}</a>
              <span>${c.brand.location}</span>
              <div class="socials socials--light">${h.socials('light')}</div>
            </div>
            <div class="contact-d__form glass-panel" data-reveal="up">
              ${h.contactForm('d')}
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="footer-d">
      <div class="marquee-d" aria-hidden="true">
        <div class="marquee-d__track">
          ${[0, 1].map(() => `${c.brand.tagline}<span class="marquee-d__star">✳</span>${c.brand.disciplinePeriod}<span class="marquee-d__star">✳</span>`).join('')}
        </div>
      </div>
      <div class="container footer-d__inner">
        <div class="footer-d__top">
          <div class="footer-d__brand">
            ${h.brand({ className: 'brand brand--footer-d' })}
            <p class="footer-d__tagline">${c.brand.tagline}</p>
          </div>
          <div class="footer-d__links">
            <a href="mailto:${c.brand.email}">${c.brand.email}</a>
            <span>${c.brand.location}</span>
          </div>
        </div>
        <div class="footer-d__bottom">
          <p>${c.brand.disciplinePeriod}</p>
          <p>${c.brand.copyright}</p>
        </div>
      </div>
    </footer>
  </div>`;
}
