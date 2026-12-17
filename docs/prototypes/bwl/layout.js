// Compare three reading orders on index.html?variant=a, b or c.
const query = new URLSearchParams(location.search);
const orders = {
  a: ['karriere', 'modelle', 'inhalte', 'zulassung'],
  b: ['modelle', 'karriere', 'inhalte', 'zulassung'],
  c: ['karriere', 'inhalte', 'zulassung', 'modelle'],
};
const variants = Object.keys(orders);
const requested = query.get('variant') ?? query.get('layout');
const layout = variants.includes(requested) ? requested : 'a';
const current = document.getElementById(layout);
current.setAttribute('aria-current', 'page');
document.title += ' · ' + current.textContent;

const main = document.querySelector('main');
const links = document.querySelector('.links');
const format = document.querySelector('#format');
const single = query.get('sample') === 'single';

if (single) {
  // Partial BWL coverage. Keep the actual programme name and degree.
  document.querySelector('h1 span:last-child').textContent = 'BWL';
  document.querySelector('.copy b').textContent = 'Fernstudium';
  document.querySelector('#dual').remove();
  document.querySelector('#faq').remove();
  document.querySelector('#vergleich').remove();
  document.querySelector('[href="#vergleich"]').remove();
  document.querySelector('#modelle').dataset.label = 'Fernstudium';
  document.querySelector('#modelle h2').textContent = 'Wie läuft Dein Fernstudium ab?';
  document.querySelector('#modelle p').textContent =
    'Diese Vorschau zeigt nur das Fernstudium. Die IU bietet BWL auch als duales Studium an.';
  document.querySelector('#zulassung p').textContent =
    'Für BWL brauchst Du an der IU keinen bestimmten Notenschnitt. Du kannst Dich online bewerben.';
  document.querySelector('#broschuere p').textContent =
    'BWL im Fernstudium. Diese Vorschau versendet keine Anfrage.';
  document.querySelector('#broschuere form').remove();
}

for (const link of document.querySelectorAll('[href="#modelle"]')) {
  const below = orders[layout].indexOf(link.closest('section')?.id) < orders[layout].indexOf('modelle');
  link.textContent = (single ? 'Zum Fernstudium' : 'Studienmodelle vergleichen') + (below ? ' ↓' : ' ↑');
}

// Move the same sections so keyboard order follows the visible layout.
for (const id of [...orders[layout], 'vergleich', 'faq', 'kontakt']) {
  const section = document.getElementById(id);
  if (!section) continue;
  section.tabIndex = -1;
  main.append(section);
  const link = document.createElement('a');
  link.href = '#' + id;
  link.textContent = section.dataset.label;
  links.append(link);
}

const [back, forward] = document.querySelectorAll('.sections button');
function updateArrows() {
  const end = links.scrollWidth - links.clientWidth;
  back.hidden = forward.hidden = end <= 1;
  back.setAttribute('aria-disabled', links.scrollLeft <= 1);
  forward.setAttribute('aria-disabled', links.scrollLeft >= end - 1);
  back.tabIndex = links.scrollLeft <= 1 ? -1 : 0;
  forward.tabIndex = links.scrollLeft >= end - 1 ? -1 : 0;
}
for (const button of [back, forward]) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    links.scrollBy({left: links.clientWidth * (button === back ? -0.75 : 0.75)});
  });
}
links.addEventListener('focusin', event => {
  if (event.target.matches(':focus-visible')) {
    event.target.scrollIntoView({block: 'nearest', inline: 'center'});
  }
});
links.addEventListener('scroll', updateArrows);
new ResizeObserver(() => {
  // Measure the full row before reserving space for the arrows.
  back.hidden = forward.hidden = true;
  updateArrows();
}).observe(links.parentElement);

const entry = query.get('format');
if (!single) {
  if (['dual', 'fern'].includes(entry)) format.value = entry;
  for (const link of document.querySelectorAll('[data-format]')) {
    link.addEventListener('click', () => { format.value = link.dataset.format; });
  }
}

if (!single && entry === 'dual') {
  const stacked = matchMedia('(max-width: 850px)');
  const cards = document.querySelector('#modelle .grid');
  const dual = document.querySelector('#dual');
  function orderCards() {
    if (stacked.matches) cards.prepend(dual);
    else cards.append(dual);
  }
  orderCards();
  stacked.addEventListener('change', orderCards);
}

// Only review links opt into the floating controls. Keep the original entry.
if (query.has('variant')) {
  const bar = document.createElement('nav');
  bar.className = 'switcher';
  bar.setAttribute('aria-label', 'Entwurf wechseln');
  function arrow(step, symbol, label) {
    const url = new URL(location.href);
    const index = (variants.indexOf(layout) + step + variants.length) % variants.length;
    url.searchParams.set('variant', variants[index]);
    const link = document.createElement('a');
    link.href = url;
    link.textContent = symbol;
    link.setAttribute('aria-label', label);
    return link;
  }
  const prev = arrow(-1, '←', 'Vorheriger Entwurf');
  const next = arrow(1, '→', 'Nächster Entwurf');
  bar.append(prev, current.textContent, next);
  document.body.append(bar);
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        event.target.closest('input, textarea, select, [contenteditable]')) return;
    if (event.key === 'ArrowLeft') prev.click();
    if (event.key === 'ArrowRight') next.click();
  });
}
