// Internal concept selector — not part of the final public site.
export const meta = {
  key: 'selector',
  pageClass: 'selector-page',
  title: 'Nexus Creative Agency — Concept Selector (Internal)',
  description: 'Internal review page for four Nexus Creative Agency landing page directions and two loading-screen options.',
  css: ['selector.css']
};

export const extraHead = '<meta name="robots" content="noindex, nofollow">';

export function render({ c, h }) {
  const order = ['a', 'b', 'c', 'd'];
  const cards = order.map((key) => {
    const b = c.builds[key];
    return `
          <article class="sel-card" data-build-card="${key}">
            <a class="sel-card__preview" href="${b.file}?loader=1" target="_blank" rel="noopener" data-open-build="${b.file}" aria-label="Open ${b.name}">
              <img src="assets/img/selector/preview-${key}.jpg" alt="Preview of the ${b.name} landing page direction" width="1440" height="900" loading="lazy" decoding="async">
              <span class="sel-card__letter">${b.letter}</span>
              <span class="sel-card__preview-label">Open preview <span aria-hidden="true">↗</span></span>
            </a>
            <div class="sel-card__body">
              <div class="sel-card__title-row">
                <div>
                  <span class="sel-card__kicker">Build ${b.letter}</span>
                  <h2>${b.name}</h2>
                </div>
                <div class="sel-card__palette" aria-hidden="true">${b.palette.map((color) => `<span style="background:${color}"></span>`).join('')}</div>
              </div>
              <p class="sel-card__desc">${b.description}</p>
              <ul class="sel-card__moods" aria-label="Mood">${b.moods.map((m) => `<li>${m}</li>`).join('')}</ul>
              <div class="sel-card__foot">
                <span class="sel-card__recommend">Recommended · ${b.loaderRecommended}</span>
                <a class="sel-open" href="${b.file}?loader=1" target="_blank" rel="noopener" data-open-build="${b.file}">Open <span class="sel-open__arrow" aria-hidden="true">${h.UI_ICONS['arrow-up-right']}</span><span class="vr"></span><span class="sr-only">${b.name} in a new tab</span></a>
              </div>
            </div>
          </article>`;
  }).join('');

  return `<a class="skip-link" href="#main">Skip to content</a>
  <div class="sel-shell" data-site>
    <header class="sel-top">
      ${h.brand({ href: '#top', className: 'brand sel-brand' })}
      <span class="sel-badge"><span aria-hidden="true"></span>Internal review · Not part of the final site</span>
    </header>

    <main id="main" tabindex="-1">
      <section class="sel-hero" id="top" aria-labelledby="sel-title">
        <p class="eyebrow">Nexus Creative Agency · December 2026</p>
        <h1 id="sel-title">Four directions.<br><em>One brand.</em></h1>
        <p class="sel-hero__intro">The same client copy, four distinct creative personalities. Choose the direction that feels most like Nexus, then pick the loading screen you would like to see attached to it.</p>

        <fieldset class="sel-loader">
          <legend>Open builds with</legend>
          <div class="sel-loader__options">
            <input type="radio" name="sel-loader" id="sel-loader-1" value="1" checked>
            <label for="sel-loader-1"><strong>Loader 1</strong><span>Counter &amp; Image Reveal</span></label>
            <input type="radio" name="sel-loader" id="sel-loader-2" value="2">
            <label for="sel-loader-2"><strong>Loader 2</strong><span>Aperture Iris</span></label>
            <input type="radio" name="sel-loader" id="sel-loader-0" value="0">
            <label for="sel-loader-0"><strong>None</strong><span>Straight to the page</span></label>
          </div>
          <p class="sel-loader__note" data-loader-note>All builds will open with <strong>Loader 1 — Counter &amp; Image Reveal</strong>.</p>
        </fieldset>
      </section>

      <section class="sel-grid" aria-label="The four concepts">${cards}
      </section>

      <section class="sel-notes" aria-label="Review notes">
        <div class="sel-notes__item">
          <span class="sel-notes__num" aria-hidden="true">01</span>
          <h2>Same copy, different personality</h2>
          <p>Every build contains the full client copy and the same section order. Imagery, layout, colour, typography and motion are the variables on show.</p>
        </div>
        <div class="sel-notes__item">
          <span class="sel-notes__num" aria-hidden="true">02</span>
          <h2>Loaders are interchangeable</h2>
          <p>Each build opens with the loader selected above. On any build you can switch instantly with <code>?loader=1</code>, <code>?loader=2</code> or <code>?loader=0</code>.</p>
        </div>
        <div class="sel-notes__item">
          <span class="sel-notes__num" aria-hidden="true">03</span>
          <h2>Once per session, as briefed</h2>
          <p>A build plays its loader once per browser session. Each card opens in a new tab, so the chosen loader plays there. Add <code>replay=1</code> to replay it on a reload during review.</p>
        </div>
      </section>
    </main>

    <footer class="sel-footer">
      <div>
        <span>Nexus Creative Agency</span>
        <span>Accra, Ghana</span>
      </div>
      <p>Internal concept review · 14 December 2026</p>
    </footer>
  </div>`;
}
