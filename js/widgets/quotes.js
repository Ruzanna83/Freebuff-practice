const QUOTES = [
  { text: 'Краткость — сестра таланта.', author: 'А. П. Чехов' },
  { text: 'В человеке всё должно быть прекрасно: и лицо, и одежда, и душа, и мысли.', author: 'А. П. Чехов' },
  { text: 'Все счастливые семьи похожи друг на друга, каждая несчастливая семья несчастлива по-своему.', author: 'Л. Н. Толстой' },
  { text: 'Любви все возрасты покорны.', author: 'А. С. Пушкин' },
  { text: 'Сказка — ложь, да в ней намёк! Добрым молодцам урок.', author: 'А. С. Пушкин' },
  { text: 'Блажен, кто смолоду был молод.', author: 'А. С. Пушкин' },
  { text: 'Служить бы рад, прислуживаться тошно.', author: 'А. С. Грибоедов' },
  { text: 'Счастливые часов не наблюдают.', author: 'А. С. Грибоедов' },
  { text: 'Свежо предание, а верится с трудом.', author: 'А. С. Грибоедов' },
  { text: 'Красота спасёт мир.', author: 'Ф. М. Достоевский' },
  { text: 'Человек — это звучит гордо.', author: 'М. Горький' },
  { text: 'Рождённый ползать — летать не может!', author: 'М. Горький' },
  { text: 'Есть ещё порох в пороховницах.', author: 'Н. В. Гоголь' },
  { text: 'Мы в ответе за тех, кого приручили.', author: 'Антуан де Сент-Экзюпери' },
  { text: 'Терпение и труд всё перетрут.', author: 'Русская пословица' },
  { text: 'Ученье — свет, а неученье — тьма.', author: 'Русская пословица' },
  { text: 'Кто хочет — ищет способ, кто не хочет — ищет причину.', author: 'Сократ' },
];

let lastIndex = -1;

function pickQuote() {
  let index = Math.floor(Math.random() * QUOTES.length);
  if (QUOTES.length > 1 && index === lastIndex) {
    index = (index + 1) % QUOTES.length;
  }
  lastIndex = index;
  return QUOTES[index];
}

export default {
  id: 'quotes',
  title: 'Цитаты',

  init() {},

  render(container) {
    const quoteEl = document.createElement('p');
    quoteEl.className = 'quotes-text';

    const authorEl = document.createElement('p');
    authorEl.className = 'quotes-author';

    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.className = 'quotes-refresh';
    refreshBtn.textContent = 'Новая цитата';

    container.append(quoteEl, authorEl, refreshBtn);

    function showQuote() {
      const quote = pickQuote();
      quoteEl.className = 'quotes-text';
      quoteEl.textContent = `«${quote.text}»`;
      authorEl.textContent = quote.author;
    }

    refreshBtn.addEventListener('click', showQuote);
    showQuote();
  },
};
