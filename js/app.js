import { getWidget } from './registry.js';
import * as storage from './storage.js';
import { enableDragReorder } from './drag.js';

const CONFIG_KEY = 'config';
const THEMES = ['light', 'dark', 'gold', 'birch'];

let currentConfig = null;

function normalizeTheme(theme) {
  return THEMES.includes(theme) ? theme : 'light';
}

async function loadDefaultConfig() {
  const response = await fetch('data/default-config.json');
  if (!response.ok) {
    throw new Error('Bad response');
  }
  const text = await response.text();
  return JSON.parse(text);
}

function mergeConfig(defaultConfig, saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
    return {
      widgets: [...defaultConfig.widgets],
      settings: { ...defaultConfig.settings, theme: normalizeTheme(defaultConfig.settings?.theme) },
    };
  }

  const defaultIds = defaultConfig.widgets.filter((id) => getWidget(id));
  const savedIds = Array.isArray(saved.widgets) ? saved.widgets : [];
  const widgets = [];
  for (const id of savedIds) {
    if (defaultIds.includes(id) && !widgets.includes(id)) {
      widgets.push(id);
    }
  }
  for (const id of defaultIds) {
    if (!widgets.includes(id)) {
      widgets.push(id);
    }
  }

  const savedSettings = saved.settings && typeof saved.settings === 'object' ? saved.settings : {};
  const settings = {
    ...defaultConfig.settings,
    ...savedSettings,
    theme: normalizeTheme(savedSettings.theme ?? defaultConfig.settings?.theme),
  };

  return { widgets, settings };
}

async function loadConfig() {
  const defaultConfig = await loadDefaultConfig();
  const saved = storage.get(CONFIG_KEY, null);
  return mergeConfig(defaultConfig, saved);
}

function saveConfig(config) {
  storage.set(CONFIG_KEY, config);
}

function applyTheme(theme) {
  const resolved = normalizeTheme(theme);
  for (const name of THEMES) {
    document.body.classList.remove(`theme-${name}`);
  }
  document.body.classList.add(`theme-${resolved}`);
}

function renderWidgetGrid(widgetIds, config) {
  const grid = document.getElementById('widget-grid');
  grid.innerHTML = '';

  applyTheme(config.settings?.theme);

  for (const id of widgetIds) {
    const widget = getWidget(id);
    if (!widget) continue;

    const card = document.createElement('article');
    card.className = 'widget-card';
    card.dataset.widgetId = id;

    const header = document.createElement('div');
    header.className = 'widget-header';

    const handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'widget-drag-handle';
    handle.setAttribute('aria-label', 'Переместить карточку');
    handle.title = 'Перетащите, чтобы изменить порядок';
    handle.textContent = '⠿';

    const title = document.createElement('h2');
    title.className = 'widget-title';
    title.textContent = widget.title;

    const body = document.createElement('div');
    body.className = 'widget-body';

    header.appendChild(handle);
    header.appendChild(title);
    card.appendChild(header);
    card.appendChild(body);
    grid.appendChild(card);

    widget.init(config);
    widget.render(body);
  }
}

function initThemeSelect(config) {
  const select = document.getElementById('theme-select');
  if (!select) return;

  select.value = normalizeTheme(config.settings?.theme);

  select.addEventListener('change', () => {
    const next = normalizeTheme(select.value);
    config.settings = config.settings ?? {};
    config.settings.theme = next;
    select.value = next;
    saveConfig(config);
    applyTheme(next);
  });
}

function showError(message) {
  const grid = document.getElementById('widget-grid');
  grid.innerHTML = '';
  const el = document.createElement('p');
  el.className = 'error-message';
  el.textContent = message;
  grid.appendChild(el);
}

async function main() {
  try {
    currentConfig = await loadConfig();
    renderWidgetGrid(currentConfig.widgets, currentConfig);
    initThemeSelect(currentConfig);

    const grid = document.getElementById('widget-grid');
    enableDragReorder(grid, (order) => {
      currentConfig.widgets = order;
      saveConfig(currentConfig);
    });
  } catch {
    showError('Не удалось загрузить конфиг. Проверьте data/default-config.json');
  }
}

main();
