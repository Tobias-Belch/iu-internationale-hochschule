const query = new URLSearchParams(location.search);
const layout = query.get('layout') === 'b' ? 'b' : 'a';
const switcher = document.getElementById(layout);
switcher.setAttribute('aria-current', 'page');
document.title += ' · ' + switcher.textContent;

const order = layout === 'a'
  ? ['ueberblick', 'karriere', 'modelle', 'inhalte']
  : ['modelle', 'karriere', 'ueberblick', 'zulassung'];
const main = document.querySelector('main');
const links = document.querySelector('.links');

// Keep the secondary topic in Details and preserve the same keyboard and reading order.
document.querySelector('#more').append(document.getElementById(layout === 'a' ? 'zulassung' : 'inhalte'));
for (const id of [...order, 'vergleich', 'broschuere', 'faq', 'kontakt', 'details']) {
  const section = document.getElementById(id);
  main.append(section);
  const link = document.createElement('a');
  link.href = '#' + id;
  link.textContent = section.dataset.label;
  links.append(link);
}
for (const section of document.querySelectorAll('section')) section.tabIndex = -1;

const format = document.querySelector('#format');
const entry = query.get('format');
if (['dual', 'fern'].includes(entry)) format.value = entry;
for (const link of document.querySelectorAll('[data-format]')) {
  link.addEventListener('click', () => { format.value = link.dataset.format; });
}
