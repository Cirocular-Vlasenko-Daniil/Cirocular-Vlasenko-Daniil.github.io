import { editions } from './editions.js?v=663c9ae4';
// IndexedDB: документ и картинки хранятся раздельно, чтобы не переписывать мегабайты на каждое нажатие

// Autosave each gallery copy independently; never replace the regular draft.
const copyId = new URLSearchParams(location.search).get('edition');
export const galleryCopy = editions.find(edition => edition.id === copyId);
const dbName = galleryCopy ? 'list-zine-copy-' + galleryCopy.id : 'list-zine';
let dbp;
const db = () => (dbp ||= new Promise((res, rej) => {
  const r = indexedDB.open(dbName, 1); // старое рабочее имя проекта — не меняем, иначе пропадут черновики
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
}));

async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction('kv', mode);
    const req = fn(t.objectStore('kv'));
    t.oncomplete = () => res(req?.result);
    t.onerror = () => rej(t.error);
  });
}

export const get = (k) => tx('readonly', (s) => s.get(k)).catch(() => undefined);
export const set = (k, v) => tx('readwrite', (s) => s.put(v, k)).catch((e) => console.warn('save failed', e));
