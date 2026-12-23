import * as storage from '../storage.js';

let tasks = [];

function save() {
  storage.set('todos', tasks);
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default {
  id: 'todos',
  title: 'Список дел',

  init() {
    const saved = storage.get('todos', []);
    tasks = Array.isArray(saved) ? saved : [];
  },

  render(container) {
    const form = document.createElement('form');
    form.className = 'todos-form';

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'todos-input';
    input.placeholder = 'Новая задача…';
    input.setAttribute('aria-label', 'Новая задача');

    const addButton = document.createElement('button');
    addButton.type = 'submit';
    addButton.className = 'todos-add';
    addButton.textContent = 'Добавить';

    form.append(input, addButton);

    const list = document.createElement('ul');
    list.className = 'todos-list';

    function renderList() {
      list.replaceChildren();

      if (tasks.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'todos-empty';
        empty.textContent = 'Список пуст';
        list.appendChild(empty);
        return;
      }

      for (const task of tasks) {
        const item = document.createElement('li');
        item.className = 'todos-item';
        if (task.done) item.classList.add('todos-item-done');

        const label = document.createElement('label');
        label.className = 'todos-label';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todos-check';
        checkbox.checked = Boolean(task.done);
        checkbox.setAttribute('aria-label', `Выполнено: ${task.text}`);

        checkbox.addEventListener('change', () => {
          task.done = checkbox.checked;
          save();
          item.classList.toggle('todos-item-done', task.done);
        });

        const text = document.createElement('span');
        text.className = 'todos-text';
        text.textContent = task.text;

        label.append(checkbox, text);

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'todos-delete';
        remove.textContent = 'Удалить';
        remove.setAttribute('aria-label', `Удалить: ${task.text}`);
        remove.addEventListener('click', () => {
          tasks = tasks.filter((entry) => entry.id !== task.id);
          save();
          renderList();
        });

        item.append(label, remove);
        list.appendChild(item);
      }
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return;

      tasks.push({ id: createId(), text, done: false });
      save();
      input.value = '';
      renderList();
      input.focus();
    });

    container.append(form, list);
    renderList();
  },
};
