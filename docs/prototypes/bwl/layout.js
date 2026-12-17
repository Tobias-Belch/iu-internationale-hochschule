const query = new URLSearchParams(location.search);
const layout = query.get('layout') === 'b' ? 'b' : 'a';
const switcher = document.getElementById(layout);
switcher.setAttribute('aria-current', 'page');
document.title += ' · ' + switcher.textContent;

const order = layout === 'a'
  ? ['karriere', 'modelle', 'inhalte']
  : ['modelle', 'karriere', 'inhalte'];
const main = document.querySelector('main');
const links = document.querySelector('.links');

function addLink(id, label) {
  const link = document.createElement('a');
  link.href = '#' + id;
  link.textContent = label;
  links.append(link);
}

// Move the same sections so keyboard order follows the visible layout.
for (const id of [...order, 'zulassung', 'vergleich', 'faq', 'kontakt']) {
  const section = document.getElementById(id);
  main.append(section);
  if (section.dataset.label) addLink(id, section.dataset.label);
}
for (const section of document.querySelectorAll('section')) section.tabIndex = -1;

const format = document.querySelector('#format');
const entry = query.get('format');
if (['dual', 'fern'].includes(entry)) format.value = entry;

if (entry === 'dual') {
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

for (const link of document.querySelectorAll('[data-format]')) {
  link.addEventListener('click', () => { format.value = link.dataset.format; });
}
