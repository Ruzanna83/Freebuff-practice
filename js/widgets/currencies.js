const API_URL = 'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,CNY,CHF,JPY';

function formatDate(isoDate) {
  const parts = String(isoDate).split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

export default {
  id: 'currencies',
  title: 'Курсы валют',

  init() {},

  render(container) {
    const statusEl = document.createElement('p');
    statusEl.className = 'currencies-loading';
    statusEl.textContent = 'Загрузка…';

    const listEl = document.createElement('ul');
    listEl.className = 'currencies-list';

    const dateEl = document.createElement('p');
    dateEl.className = 'currencies-date';

    container.append(statusEl, listEl, dateEl);

    async function loadRates() {
      statusEl.className = 'currencies-loading';
      statusEl.textContent = 'Загрузка…';
      statusEl.hidden = false;
      listEl.replaceChildren();
      dateEl.textContent = '';

      try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Currencies fetch failed');

        const data = await response.json();
        const rates = data?.rates;
        const codes = rates ? Object.keys(rates) : [];
        if (!data?.base || codes.length === 0) {
          throw new Error('Invalid currencies response');
        }

        for (const code of codes) {
          const item = document.createElement('li');
          item.className = 'currencies-item';

          const pairEl = document.createElement('span');
          pairEl.className = 'currencies-pair';
          pairEl.textContent = `${data.base} → ${code}`;

          const rateEl = document.createElement('span');
          rateEl.className = 'currencies-rate';
          rateEl.textContent = Number(rates[code]).toFixed(3);

          item.append(pairEl, rateEl);
          listEl.appendChild(item);
        }

        dateEl.textContent = `Обновлено: ${formatDate(data.date)}`;
        statusEl.hidden = true;
      } catch {
        statusEl.className = 'currencies-loading currencies-error';
        statusEl.textContent = 'Не удалось загрузить курсы валют. Проверьте подключение к сети.';
      }
    }

    loadRates();
  },
};
