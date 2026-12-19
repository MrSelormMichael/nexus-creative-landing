// Build B — Cinematic Slider (dark glass)
export const meta = {
  key: 'b',
  pageClass: 'page--b',
  title: 'Nexus Creative Agency — Cinematic Slider',
  description: 'Ideas That Move Brands. Explore a cinematic, dark-glass concept for Nexus Creative Agency — photography, film, design, branding and advertising in Accra, Ghana.',
  css: ['page-b.css'],
  script: 'page-b.js'
};

export function render({ c, h }) {
  const services = c.services.items;
  const slides = [
    { image: 'hero/slide-showreel', label: 'Nexus Creative — Showreel', category: 'Accra, Ghana', alt: 'Aerial view of Accra, Ghana at dusk' },
    { image: 'hero/slide-deedew', label: 'Deedew Foods Gh', category: 'Food Photography & Social Media Content', alt: 'Jollof rice and grilled fish styled for Deedew Foods Gh' },
    { image: 'hero/slide-chef', label: 'Chef Abby for The Ghana Insider', category: 'Food & Portrait Photography', alt: 'Chef Abby in her kitchen during a food and portrait photoshoot' },
    { image: 'hero/slide-workshop', label: 'Ghana Clean Energy Procurement Workshop', category: 'Corporate Event Photography & Behind-the-Scenes Coverage', alt: 'A speaker presenting at the Ghana Clean Energy Procurement Workshop' },
    { image: 'hero/slide-nilee', label: 'Business Growth Accelerator Workshop — Nilee Consult', category: 'Corporate Event Photography', alt: 'Attendees in conversation at the Nilee Consult Business Growth Accelerator Workshop' }
  ];

  const disciplines = c.brand.disciplines;
  const slideMarkup = slides.map((slide, i) => `
          <article class="hero-slide${i === 0 ? ' is-active' : ''}" data-b-slide data-index="${i}" data-label="${slide.label}" data-category="${slide.category}" data-image="${slide.image}">
            <div class="hero-slide__img">${h.pic(slide.image, slide.alt, { hero: true, loading: i === 0 ? 'eager' : 'lazy', fetchpriority: i === 0 ? 'high' : undefined })}</div>
            <div class="hero-slide__shade" aria-hidden="true"></div>
          </article>`).join('');

  const thumbs = slides.map((slide, i) => `
              <button class="dock__thumb${i === 0 ? ' is-active' : ''}" type="button" data-dock-thumb="${i}" aria-label="View slide ${i + 1}: ${slide.label}"${i === 0 ? ' aria-current="true"' : ''}>
                ${h.pic(slide.image, '', { loading: 'lazy' })}
                <span class="dock__thumb-bar" aria-hidden="true"><span></span></span>
              </button>`).join('');

  const serviceBentoClasses = ['bento--wide', 'bento--mid', 'bento--quarter', 'bento--quarter', 'bento--quarter', 'bento--half', 'bento--half'];
  const serviceCards = services.map((service, i) => `
          <button class="service-card-b glass-card card-spotlight ${serviceBentoClasses[i] || 'bento--quarter'}" type="button" data-detail="service:${service.id}" data-cursor="View" aria-haspopup="dialog" aria-label="Explore ${service.title}">
            <span class="service-card-b__top">
              <span class="service-card-b__index">${service.number} / 07</span>
              ${h.icon(service.icon, { className: 'service-card-b__icon' })}
            </span>
            <span class="service-card-b__title">${service.title}</span>
            <span class="service-card-b__bullets">
              ${service.bullets.slice(0, 3).map((bullet) => `<span class="service-card-b__bullet">${bullet}</span>`).join('')}
              <span class="service-card-b__more">+ ${service.bullets.length - 3} more deliverables</span>
            </span>
            <span class="service-card-b__cta">Explore service <span aria-hidden="true">${h.UI_ICONS['arrow-up-right']}</span></span>
            <span class="sr-only">${service.desc.join(' ')} ${service.bullets.join('. ')}.</span>
          </button>`).join('');

  const aboutValues = c.about.values.map((value, i) => `
              <article class="value-card-b glass-card">
                <span class="value-card-b__num" aria-hidden="true">0${i + 1}</span>
                <h3>${value.name}</h3>
                <p>${value.desc}</p>
              </article>`).join('');

  const cases = c.work.projects.map((project, i) => `
              <article class="case-b" data-case-b data-index="${i}">
                <div class="case-b__media">${h.pic(project.image, project.alt, { loading: 'lazy' })}</div>
                <div class="case-b__shade" aria-hidden="true"></div>
                <span class="case-b__outline" aria-hidden="true">${project.title}</span>
                <div class="case-b__info glass-panel">
                  <div class="case-b__meta"><span>0${i + 1} / 04</span><span>${project.category}</span></div>
                  <h3>${project.title}</h3>
                  <p>${project.desc}</p>
                </div>
              </article>`).join('');

  const clientTiles = c.clients.items.map((item) => `
            <li class="client-tile-b glass-card">${h.clientLogo(item, 'light')}</li>`).join('');

  const processRail = c.process.steps.map((step, i) => `
              <li class="process-b__rail-item" data-b-rail data-index="${i}">
                <span class="process-b__rail-dot" aria-hidden="true"></span>
                <span class="process-b__rail-num">${step.number}</span>
                <span class="process-b__rail-name">${step.name}</span>
              </li>`).join('');
  const processPanels = c.process.steps.map((step, i) => `
              <article class="process-b__panel" data-b-panel data-index="${i}">
                <span class="process-b__panel-num">${step.number}</span>
                <span class="process-b__panel-label">Step ${step.number}</span>
                <h3>${step.name}</h3>
                <p>${step.desc}</p>
              </article>`).join('');

  const proof = c.why.points.map((point, i) => `
                <li class="why-b__item glass-card" data-reveal="up" style="--reveal-delay:${i * 70}ms">
                  <span class="why-b__item-num" aria-hidden="true">0${i + 1}</span>
                  <span>${point}</span>
                </li>`).join('');

  return `<a class="skip-link" href="#main">Skip to content</a>
  <div data-site>
    ${h.nav()}
    ${h.mobileMenu()}

    <main id="main" tabindex="-1">
      <section class="hero-b" id="top" aria-label="Featured work">
        <div class="hero-b__stage" data-b-hero data-cursor="Drag">
          <div class="hero-b__slides" data-b-slides-tabindex tabindex="0" role="group" aria-roledescription="carousel" aria-label="Featured projects. Use the left and right arrow keys to change slides.">
            ${slideMarkup}
          </div>
          <div class="hero-b__atmosphere" aria-hidden="true">
            <span class="hero-b__orb hero-b__orb--one"></span>
            <span class="hero-b__orb hero-b__orb--two"></span>
            <span class="hero-b__vignette"></span>
            <span class="hero-b__grain"></span>
          </div>
        </div>

        <div class="hero-b__topline">
          <div class="hero-b__label-wrap">
            <span class="hero-b__label-eyebrow">Currently viewing</span>
            <span class="hero-b__label-mask" aria-hidden="true"><span class="hero-b__label" data-b-label>${slides[0].label}</span></span>
          </div>
          <span class="hero-b__location">Accra, Ghana</span>
        </div>

        <div class="hero-b__message glass-panel">
          <p class="eyebrow" data-reveal="up">01. Home</p>
          <h1 class="hero-b__title" data-reveal="lines">
            ${h.lines(['We create ideas', 'that move <span class="grad">brands.</span>'])}
          </h1>
          <p class="hero-b__support" data-reveal="up">${c.hero.support}</p>
          <p class="hero-b__disciplines" data-reveal="up">${c.brand.disciplinePipe}</p>
          <div class="hero-b__actions">
            ${h.btn(c.hero.ctaExplore, '#services', { style: 'solid' })}
            ${h.btn(c.hero.ctaWork, '#work', { style: 'ghost' })}
          </div>
        </div>

        <div class="hero-b__dock-wrap" data-b-dockwrap>
          <div class="dock__preview glass-panel" data-b-preview aria-hidden="true">
            <span class="dock__preview-img" data-b-preview-img></span>
            <span class="dock__preview-copy"><span class="dock__preview-label" data-b-preview-label></span><span class="dock__preview-cat" data-b-preview-cat></span></span>
          </div>
          <div class="hero-b__dock glass-panel" data-b-dock>
            <div class="dock__thumbs" role="group" aria-label="Choose a slide">${thumbs}
            </div>
            <div class="dock__meta">
              <span class="dock__counter" aria-hidden="true"><b data-b-count>01</b><span> / 05</span></span>
              <div class="dock__controls">
                <button class="glass-icon dock__control" type="button" data-b-prev aria-label="Previous slide"><span aria-hidden="true">${h.UI_ICONS['arrow-left']}</span></button>
                <button class="glass-icon dock__control dock__pause" type="button" data-b-pause aria-label="Pause slideshow" aria-pressed="false"><span class="dock__pause-icon" aria-hidden="true">${h.UI_ICONS.pause}</span><span class="dock__play-icon" aria-hidden="true">${h.UI_ICONS.play}</span></button>
                <button class="glass-icon dock__control" type="button" data-b-next aria-label="Next slide"><span aria-hidden="true">${h.UI_ICONS['arrow-right']}</span></button>
              </div>
            </div>
          </div>
        </div>
        <p class="sr-only" data-b-status aria-live="polite">Slide 1 of 5: ${slides[0].label}</p>
      </section>

      <section class="intro-b section" id="intro" aria-labelledby="intro-b-title">
        <div class="intro-b__bg" aria-hidden="true">${h.pic('why/why-nexus', '', { loading: 'lazy' })}</div>
        <div class="intro-b__shade" aria-hidden="true"></div>
        <div class="container intro-b__inner">
          <p class="eyebrow" data-reveal="up">Introduction</p>
          <h2 class="intro-b__statement" id="intro-b-title" data-reveal="lines">
            ${h.lines(['Creativity that <span class="grad">connects.</span>', 'Strategy that <span class="grad">moves.</span>'])}
          </h2>
          <div class="intro-b__copy glass-panel">
            <div class="intro-b__copy-col" data-reveal-group>
              ${c.hero.homeParas.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
            <div class="intro-b__copy-col" data-reveal-group>
              ${c.intro.paras.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="about-b section" id="about" data-section="about" aria-labelledby="about-b-title">
        <div class="about-b__orb" aria-hidden="true"></div>
        <div class="container">
          <div class="about-b__head">
            <div>
              <p class="eyebrow" data-reveal="up">02. About Us</p>
              <h2 class="about-b__title" id="about-b-title" data-reveal="lines">
                ${h.lines(['Where creativity', 'meets <em>purpose.</em>'])}
              </h2>
            </div>
            <div class="about-b__story" data-reveal-group>
              ${c.about.story.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>

          <div class="about-b__cards">
            <article class="about-b__card about-b__card--mission glass-card" data-reveal="up">
              <span class="about-b__card-label">Our Mission</span>
              <p>${c.about.mission.text}</p>
            </article>
            <article class="about-b__card about-b__card--vision glass-card" data-reveal="up" style="--reveal-delay:100ms">
              <span class="about-b__card-label">Our Vision</span>
              <p>${c.about.vision.text}</p>
            </article>
          </div>

          <div class="about-b__values-head">
            <p class="eyebrow" data-reveal="up">${c.about.valuesLabel}</p>
            <span class="about-b__drag-hint">Drag to explore <span aria-hidden="true">→</span></span>
          </div>
          <div class="values-b" data-values-b tabindex="0" role="group" aria-label="Our Values. Drag or use the arrow keys to explore." data-cursor="Drag" data-reveal="up">${aboutValues}
          </div>
        </div>
      </section>

      <section class="services-b section" id="services" data-section="services" aria-labelledby="services-b-title">
        <div class="services-b__glow" aria-hidden="true"></div>
        <div class="container">
          <div class="services-b__head">
            <div>
              <p class="eyebrow" data-reveal="up">03. What We Do</p>
              <h2 class="services-b__title" id="services-b-title" data-reveal="lines">
                ${h.lines(['Everything your brand', 'needs to <em>connect</em>', 'and grow.'])}
              </h2>
            </div>
            <p class="body-copy services-b__intro" data-reveal="up">${c.services.intro}</p>
          </div>
          <div class="services-b__grid" data-reveal="up">${serviceCards}
          </div>
          <div class="services-b__cta" data-reveal="up">${h.btn(c.services.cta, '#contact', { style: 'solid' })}</div>
        </div>
      </section>

      <section class="work-b" id="work" data-section="work" aria-labelledby="work-b-title">
        <div class="container work-b__head">
          <p class="eyebrow" data-reveal="up">04. Our Work</p>
          <div class="work-b__head-grid">
            <h2 class="work-b__title" id="work-b-title" data-reveal="lines">
              ${h.lines(['Creative work.', 'Real stories.', 'Meaningful <em>connections.</em>'])}
            </h2>
            <div class="work-b__intro" data-reveal-group>
              ${c.work.paras.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <p class="eyebrow eyebrow--plain work-b__selected" data-reveal="up">${c.labels.selected}</p>
        </div>
        <div class="work-b__pin" data-work-b>
          <div class="work-b__sticky">
            <div class="work-b__cases">${cases}
            </div>
            <div class="work-b__progress" aria-hidden="true"><span></span></div>
            <span class="work-b__scroll-hint" aria-hidden="true">Scroll to explore</span>
          </div>
        </div>
        <div class="container work-b__foot">
          <div class="work-b__note">
            <div class="work-b__note-title" data-reveal="up"><span aria-hidden="true">✳</span><h3>${c.work.noteTitle}</h3></div>
            <div class="work-b__note-copy" data-reveal-group>
              ${c.work.noteParas.map((p) => `<p class="body-copy">${p}</p>`).join('')}
              <div>${h.btn(c.work.cta, '#work', { style: 'ghost' })}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="clients-b section" aria-labelledby="clients-b-title">
        <div class="container">
          <div class="clients-b__head">
            <div>
              <p class="eyebrow" data-reveal="up">${c.labels.clients}</p>
              <h2 class="clients-b__title" id="clients-b-title" data-reveal="lines">
                ${h.lines(['Trusted to capture,', 'create, and <em>communicate.</em>'])}
              </h2>
            </div>
            <div class="clients-b__intro" data-reveal-group>
              ${c.clients.intro.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <ul class="clients-b__grid" data-reveal="up">${clientTiles}
          </ul>
        </div>
      </section>

      <section class="process-b section" id="process" data-section="process" aria-labelledby="process-b-title">
        <div class="process-b__orb" aria-hidden="true"></div>
        <div class="container">
          <div class="process-b__head">
            <div>
              <p class="eyebrow" data-reveal="up">${c.labels.process}</p>
              <h2 class="process-b__title" id="process-b-title" data-reveal="lines">
                ${h.lines(['From idea', 'to <em>impact.</em>'])}
              </h2>
            </div>
            <div class="process-b__intro" data-reveal-group>
              ${c.process.intro.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <div class="process-b__pin" data-process-b>
            <div class="process-b__sticky">
              <div class="process-b__rail">
                <span class="process-b__ghost" data-b-ghost aria-hidden="true">01</span>
                <div class="process-b__rail-line" aria-hidden="true"><span></span></div>
                <ol class="process-b__rail-list">${processRail}
                </ol>
              </div>
              <div class="process-b__panels">${processPanels}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="why-b section" id="why" aria-labelledby="why-b-title">
        <div class="why-b__orbs" aria-hidden="true"><span></span><span></span></div>
        <div class="container why-b__grid">
          <div class="why-b__head">
            <p class="eyebrow" data-reveal="up">${c.labels.why}</p>
            <h2 class="why-b__title" id="why-b-title" data-reveal="lines">
              ${h.lines(['One creative partner.', 'A world of', '<em>possibilities.</em>'])}
            </h2>
            <div class="why-b__intro" data-reveal-group>
              ${c.why.intro.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
          </div>
          <div class="why-b__panel glass-panel" data-reveal="up">
            <ul class="why-b__items">${proof}
            </ul>
            <p class="why-b__closing">${c.why.closing}</p>
          </div>
        </div>
      </section>

      <section class="contact-b section" id="contact" data-section="contact" aria-labelledby="contact-b-title">
        <div class="contact-b__orbs" aria-hidden="true"><span></span><span></span></div>
        <div class="container contact-b__grid">
          <div class="contact-b__left">
            <p class="eyebrow" data-reveal="up">${c.labels.contact}</p>
            <h2 class="contact-b__title" id="contact-b-title" data-reveal="lines">
              ${h.lines(['Your next big idea', 'starts <em>here.</em>'])}
            </h2>
            <div class="contact-b__copy" data-reveal-group>
              ${c.contact.paras.map((p) => `<p class="body-copy">${p}</p>`).join('')}
            </div>
            <p class="contact-b__lead" data-reveal="up">${c.contact.lead}</p>
            <a class="contact-b__email" href="mailto:${c.brand.email}" data-reveal="up">${c.brand.email}</a>
            <div class="contact-b__meta" data-reveal="up">
              <span>${c.brand.location}</span>
              <div class="socials socials--dark">${h.socials('dark')}</div>
            </div>
          </div>
          <div class="contact-b__form glass-panel" data-reveal="up">
            ${h.contactForm('b')}
          </div>
        </div>
      </section>
    </main>

    <footer class="footer-b">
      <div class="container">
        <div class="footer-b__giant" aria-hidden="true" data-reveal="up">NEXUS</div>
        <div class="footer-b__top">
          <div class="footer-b__brand">
            ${h.brand({ className: 'brand brand--footer-b' })}
            <p class="footer-b__tagline">${c.brand.tagline}</p>
          </div>
          <div class="footer-b__links">
            <a href="mailto:${c.brand.email}">${c.brand.email}</a>
            <span>${c.brand.location}</span>
          </div>
        </div>
        <div class="footer-b__bottom">
          <p>${c.brand.disciplinePeriod}</p>
          <p>${c.brand.copyright}</p>
        </div>
      </div>
    </footer>
  </div>`;
}
