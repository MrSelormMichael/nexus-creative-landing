/* Internal concept selector: keeps every "Open" link in sync with the
   loader toggle, and lets the current toggle be preselected with ?loader=. */
(function () {
  'use strict';
  const radios = Array.from(document.querySelectorAll('input[name="sel-loader"]'));
  const links = Array.from(document.querySelectorAll('[data-open-build]'));
  const note = document.querySelector('[data-loader-note]');
  if (!radios.length) return;
  const labels = {
    '1': 'Loader 1 — Counter & Image Reveal',
    '2': 'Loader 2 — Aperture Iris',
    '0': 'no loader'
  };

  function apply() {
    const checked = radios.find((radio) => radio.checked) || radios[0];
    const value = checked.value;
    links.forEach((link) => {
      const file = link.dataset.openBuild;
      if (!file) return;
      link.href = `${file}?loader=${value}`;
    });
    if (note) {
      note.innerHTML = `All builds will open with <strong>${labels[value] || labels['1']}</strong>.`;
    }
  }

  radios.forEach((radio) => radio.addEventListener('change', apply));
  const params = new URLSearchParams(location.search);
  if (params.has('loader')) {
    const wanted = params.get('loader');
    const match = radios.find((radio) => radio.value === wanted);
    if (match) match.checked = true;
  }
  apply();
})();
