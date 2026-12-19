/* The single client-facing config file. Flip showConceptSwitcher to false and
   the floating review pill disappears from every build. */
window.NEXUS_CONFIG = {
  showConceptSwitcher: true,
  selectorFile: 'concept-selector.html',
  loaderSessionKey: 'nexus-loader-seen-v1',
  builds: {
    a: { letter: 'A', name: 'Accordion Gallery', file: 'index-a.html', defaultLoader: 1 },
    b: { letter: 'B', name: 'Cinematic Slider', file: 'index-b.html', defaultLoader: 2 },
    c: { letter: 'C', name: 'Aurora Coverflow', file: 'index-c.html', defaultLoader: 2 },
    d: { letter: 'D', name: 'Editorial Reel', file: 'index-d.html', defaultLoader: 1 }
  },
  // Optional POST endpoint for a production form backend. Leave empty to use
  // the built-in validation + email-draft handoff (no backend required).
  formEndpoint: ''
};

document.documentElement.classList.add('js');
