import { editions, collectionsEnabled } from './editions.js?v=aa0c2d77';
import { bindLangSwitch, getLang, t } from './i18n.js?v=aa0c2d77';

const shelf = document.querySelector('.shelf');
const filters = document.querySelector('.filters');
const reader = document.querySelector('#reader');
const previous = reader.querySelector('#prev');
const next = reader.querySelector('#next');
const collections = {all:'Все', city:'Город', practice:'Практики', studio:'Мастерская'};
const views = reader.querySelector('#reader-views');
const pagesButton = reader.querySelector('#view-pages');
const backButton = reader.querySelector('#view-back');
const backLabel = edition => t(edition.back === 'poster' ? 'Постер' : 'Обратная сторона');
let selected = 'all', reading, page;

function renderShelf() {
  const en = getLang() === 'en', lang = en ? 1 : 0;
  document.title = t('Витрина зинов — 10 minute zine');
  document.querySelector('.logo').href = en ? './' : 'ru/';
  document.querySelector('#contact').href = en ? 'contact.html' : 'ru/contact.html';
  filters.setAttribute('aria-label', t('Коллекции'));
  filters.hidden = !collectionsEnabled;
  filters.innerHTML = !collectionsEnabled ? '' : Object.entries(collections).map(([id, label]) =>
    `<button data-filter="${id}" aria-pressed="${selected === id}">${t(label)}</button>`).join('');
  const visible = !collectionsEnabled ? editions : editions.filter(e => selected === 'all' || e.collection === selected);
  document.querySelector('#count').textContent = t('Изданий: {n}', {n:visible.length});
  const dateFormat = new Intl.DateTimeFormat(getLang(), {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'});
  shelf.innerHTML = visible.map(e => {
    const title = e.title[lang];
    return `<article data-edition="${e.id}">
      <button class="stage ${e.mat}${e.square ? ' square' : ''}" data-read aria-label="${t('Читать')}: ${title}"><img src="library/${e.id}/1.webp" alt=""></button>
      <div class="meta">${collectionsEnabled && collections[e.collection] ? t(collections[e.collection])+' · ' : ''}${t(e.square ? 'Квадратный зин' : 'Зин из листа')} · ${t('8 страниц')}</div>
      <h3><a href="library/${e.id}/">${title}</a></h3>
      <div class="actions"><button data-read>${t('Читать')} →</button><a href="editor.html?edition=${e.id}">${t('Открыть в редакторе')} ↗</a></div>
    </article>`;
  }).join('');
  // Treat editorial copy as text, including punctuation and literal angle brackets.
  for (const [index, card] of [...shelf.children].entries()) {
    const edition = visible[index], actions = card.querySelector('.actions');
    const description = typeof edition.desc === 'string' ? edition.desc : edition.desc?.[lang] || edition.desc?.find(Boolean);
    if (edition.author || edition.created) {
      const credit = document.createElement('div');
      credit.className = 'credit';
      if (edition.author) credit.append(t('Автор') + ': ' + edition.author);
      if (edition.created) {
        const date = new Date(edition.created + 'T00:00:00Z');
        if (!Number.isNaN(date.valueOf()) && date.toISOString().slice(0,10) === edition.created) {
          if (credit.hasChildNodes()) credit.append(' · ');
          const time = document.createElement('time');
          time.dateTime = edition.created;
          time.textContent = dateFormat.format(date);
          credit.append(t('Дата создания') + ': ', time);
        }
      }
      if (credit.hasChildNodes()) actions.before(credit);
    }
    if (description) {
      const p = document.createElement('p');
      p.textContent = description.split('\n\n')[0];
      actions.before(p);
    }
  }
  document.querySelector('#close-reader').textContent = t('Закрыть') + ' ×';
  for (const [button,label] of [[previous,'Предыдущая страница'],[next,'Следующая страница']]) button.setAttribute('aria-label', t(label));
  document.querySelector('#close-reader').setAttribute('aria-label',t('Закрыть'));
}
function showPage(number, back = false) {
  page = Math.max(1, Math.min(8, number));
  const title = reading.title[getLang() === 'en' ? 1 : 0];
  reader.querySelector('#reader-title').textContent = title;
  const image = reader.querySelector('#page-image');
  views.hidden = !reading.back;
  pagesButton.textContent = t('Страницы');
  backButton.textContent = backLabel(reading);
  pagesButton.setAttribute('aria-pressed', String(!back));
  backButton.setAttribute('aria-pressed', String(back));
  reader.querySelector('footer').hidden = back;
  const paired = !back && page > 1 && page < 8;
  const facing = reader.querySelector('#facing-page');
  facing.hidden = !paired;
  image.parentElement.classList.toggle('spread', paired);
  if (paired) {
    facing.alt = title + ' · ' + t('Страница {n}', {n:page + 1});
    facing.src = 'library/' + reading.id + '/' + (page + 1) + '.webp';
  }
  if (back) {
    image.alt = title + ' · ' + backLabel(reading);
    image.src = 'library/' + reading.id + '/back.webp';
    return;
  }
  image.alt = title + ' · ' + t('Страница {n}', {n:page});
  image.src = 'library/' + reading.id + '/' + page + '.webp';
  reader.querySelector('#position').textContent = (paired ? page + '–' + (page + 1) : page) + ' / 8';
  previous.disabled = page === 1;
  next.disabled = page === 8;
}
filters.addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  selected = button.dataset.filter;
  renderShelf();
  filters.querySelector('[aria-pressed=true]').focus({preventScroll:true});
});
shelf.addEventListener('click', event => {
  const card = event.target.closest('[data-read]')?.closest('[data-edition]');
  if (!card) return;
  reading = editions.find(e => e.id === card.dataset.edition);
  showPage(1);
  reader.showModal();
});
pagesButton.onclick = () => showPage(page);
backButton.onclick = () => showPage(page, true);
previous.onclick = () => showPage(page - 2);
next.onclick = () => showPage(page === 1 ? 2 : page + 2);
reader.querySelector('#close-reader').onclick = () => reader.close();
reader.addEventListener('keydown', event => {
  if (backButton.getAttribute('aria-pressed') === 'true') return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  (event.key === 'ArrowRight' ? next : previous).click();
});
bindLangSwitch(document.querySelector('.lang'), renderShelf);
renderShelf();

const requested = new URLSearchParams(location.search).get('read');
if (requested && editions.some(edition => edition.id === requested)) {
  shelf.querySelector(`[data-edition="${CSS.escape(requested)}"] [data-read]`).click();
}
