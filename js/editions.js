// Настройки витрины. true возвращает фильтры и названия коллекций на карточках.
export const collectionsEnabled = false;

// Карточка: desc — описание (строка или [RU, EN]), author — подпись автора,
// created — дата создания YYYY-MM-DD. Все три поля необязательны.
// back: 'poster' или 'reverse' — полный вид оборота в library/<id>/back.webp.
// Если оборота нет, не указывать back.
// Записи в формате JSON: их также читает генератор постоянных страниц.
// lang — язык оригинала; file нужен, если .zine лежит не в library/<id>.zine.
export const editions = [
  {
    "id": "robot-david-galaxy",
    "lang": "en",
    "file": "library/The Chugadart's David Robot.zine",
    "back": "poster",
    "collection": "studio",
    "mat": "rose",
    "title": [
      "Robot David Galaxy Zine",
      "Robot David Galaxy Zine"
    ],
    "author": "Сhugadart",
    "authorUrl": "https://t.me/the_chugadart",
    "desc": [
      "Есть ли у андроида душа? Иллюстрированный англоязычный зин о культуре, вере и духе искусственного интеллекта.",
      "Can an android have a soul? An illustrated zine about culture, faith and the spirit of artificial intelligence."
    ],
    "searchTitle": "Robot David Galaxy Zine — an illustrated sci-fi zine by Сhugadart",
    "searchDescription": "Can an android have a soul? Read Сhugadart’s illustrated eight-page zine about android culture, faith and artificial intelligence, then unfold the poster."
  },
  {
    "id": "300-days",
    "lang": "ru",
    "file": "library/300 с лишним дней в году/300 с лишним дней в году.zine",
    "collection": "studio",
    "mat": "sky",
    "title": [
      "300 с лишним дней в году",
      "300 с лишним дней в году"
    ],
    "author": "card kingdom",
    "authorUrl": "https://t.me/kingdomkkcard",
    "created": "2026-10-17",
    "desc": [
      "слегка кривой-косой\nзато первый и свой 🤲🏻\n\nВ зине нашли место произведения разных авторов — от Роберта Бернса до Андрея Лысикова. одни были найдены задолго, другие были обнаружены буквально в процессе верстки. однако каждое из них не только отвечает моим переживаниям в настоящее время, но и имеет свою историю знакомства. кто бы мог подумать, что случайно найденная и приобретенная за 6 рублей в Подписных книга Сергея Тимофеева заставит двух девушек застрять посреди Литейного под дождем, зачитывая стихотворения ранее неизвестного поэта вслух, пока за спиной в обе стороны снуют прохожие.\n\nпредставленные в зине фотографии являются авторскими. все они также были сделаны в разное время в соответствующих эмоциональных контекстах. в свою очередь, синий цвет в работе так или иначе отсылает к мотивами меланхолии и спокойствия в процессе рефлексии.\n\n«300 с лишним дней в году...», несмотря на свою краткость, кажется, стал пространством, которое объединило разные жизненные периоды, мысли и переживания, передав их через многообразие авторских стилей, тематик и даже языков как одного из способов передачи идеи.",
      "a little wonky and lopsided\nbut my first, and my own 🤲🏻"
    ],
    "searchTitle": "300 с лишним дней в году — фотозин со стихами от card kingdom",
    "searchDescription": "Стихи от Роберта Бернса до Андрея Лысикова и авторские фотографии card kingdom. Восемь страниц о памяти, меланхолии и случайных встречах с поэзией."
  },
  {
    "id": "preparing",
    "lang": "ru",
    "file": "library/preparing/original.zine",
    "back": "poster",
    "collection": "studio",
    "mat": "rose",
    "title": [
      "Preparing...",
      "Preparing..."
    ],
    "desc": [
      "Как звучат гонки во дворе и что общего у картины «Move» с гитарным риффом? Фрагменты интервью Loudness Blog о записи EP «Preparing...» проекта pixel in space. Музыка — pixel in space, дизайн — Даниил Власенко.",
      "What do street races sound like, and how did a painting called Move inspire a guitar riff? Excerpts from a Loudness Blog interview on the making of the Preparing... EP. Music by pixel in space; design by Daniil Vlasenko."
    ],
    "searchTitle": "Preparing... — музыкальный зин о записи EP проекта pixel in space",
    "searchDescription": "Как из гитарных риффов, сэмплов и воспоминаний о дворовых гонках сложился EP Preparing... Фрагменты интервью pixel in space для Loudness Blog и иллюстрации Даниила Власенко."
  },
  {
    "id": "guide",
    "lang": "ru",
    "file": "samples/ru.zine",
    "back": "poster",
    "collection": "studio",
    "mat": "lilac",
    "title": [
      "Зин за 10 минут",
      "A Zine in Ten Minutes"
    ],
    "desc": [
      "Пример из редактора: как сверстать, напечатать и сложить первый зин.",
      "The editor’s sample guide to laying out, printing and folding your first zine."
    ],
    "searchTitle": "Зин за 10 минут — как сделать мини-книжку из одного листа",
    "searchDescription": "Восьмистраничный зин-инструкция: как сверстать страницы, напечатать лист и сложить книжку с одним разрезом. Полистайте пример или откройте свою копию в редакторе."
  }
];
export function editionFile(id) {
  return editions.find(edition => edition.id === id)?.file || 'library/' + id + '.zine';
}
