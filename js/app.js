/** Entry: tabs, color scheme, and data panels. */
import {
  initI18n,
  applyDom,
  storeGet,
  storeSet,
  normalizeFinanceColorScheme,
  applyFinanceDialogChrome,
  syncFinanceColorSchemeControl,
  handleDataDialogClose,
  isEmbedMode,
} from './core.js';
import {
  switchFinanceTab,
  renderFinanceForexTable,
  loadFinanceForex,
  renderFinanceCryptoTable,
  loadFinanceCrypto,
} from './finance.js';
import {
  renderWeatherTable,
  loadWeatherData,
  renderQuakeTable,
  loadQuakeData,
  renderAirTable,
  loadAirData,
} from './weather-quake-air.js';
import { renderGdpTable, loadGdpData, setGdpYearFromSelect, ensureGdpYearSelect } from './gdp.js';

const $ = (sel) => document.querySelector(sel);

const TAB_NAMES = ['finance', 'weather', 'earthquakes', 'air', 'gdp'];
const TAB_LOADERS = {
  finance: () => switchFinanceTab('crypto'),
  weather: () => loadWeatherData(false),
  earthquakes: () => loadQuakeData(false),
  air: () => loadAirData(false),
  gdp: () => loadGdpData(false),
};
let activeTab = 'finance';

function switchTab(tab) {
  const name = TAB_NAMES.includes(tab) ? tab : 'finance';
  activeTab = name;
  const root = document.getElementById('app');
  if (!root) return;
  root.querySelectorAll('[data-tab]').forEach((btn) => {
    const on = btn.dataset.tab === name;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  root.querySelectorAll('[data-panel]').forEach((panel) => {
    const on = panel.dataset.panel === name;
    panel.classList.toggle('is-active', on);
    panel.hidden = !on;
  });
  void TAB_LOADERS[name]?.();
  const url = new URL(location.href);
  if (tab && url.searchParams.has('tool')) {
    url.searchParams.set('tool', name);
    history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }
}

function wireColorSchemePicker() {
  const btn = $('#colorScheme');
  const list = $('#colorSchemeList');
  if (!btn || !list) return;
  const opts = () => [...list.querySelectorAll('[role="option"]')];
  const onDocPointer = (e) => {
    if (!e.target.closest('#colorSchemeWrap')) closeList();
  };
  const onDocKey = (e) => {
    if (e.key === 'Escape') closeList(true);
  };
  const setOpen = (open, focusOption = false) => {
    list.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      document.addEventListener('pointerdown', onDocPointer, true);
      document.addEventListener('keydown', onDocKey);
      if (focusOption) {
        const current = opts().find((el) => el.getAttribute('aria-selected') === 'true') || opts()[0];
        current?.focus();
      }
    } else {
      document.removeEventListener('pointerdown', onDocPointer, true);
      document.removeEventListener('keydown', onDocKey);
    }
  };
  const closeList = (restoreFocus = false) => {
    if (list.hidden) return;
    setOpen(false);
    if (restoreFocus) btn.focus();
  };
  const choose = (value) => {
    storeSet('financeColorScheme', normalizeFinanceColorScheme(value));
    applyFinanceDialogChrome();
    closeList();
    btn.focus();
  };
  btn.addEventListener('click', () => setOpen(list.hidden));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true, true);
    }
  });
  list.addEventListener('click', (e) => {
    const opt = e.target.closest('[role="option"]');
    if (opt) choose(opt.dataset.value);
  });
  list.addEventListener('keydown', (e) => {
    const items = opts();
    const idx = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      const next = (idx + step + items.length) % items.length;
      items[next]?.focus();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const item = items[idx];
      if (item) choose(item.dataset.value);
    } else if (e.key === 'Tab') {
      closeList(true);
    }
  });
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeList(true);
  });
}

function wireUi() {
  $('#app')?.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      e.preventDefault();
      switchTab(tabBtn.dataset.tab);
      return;
    }
    const finBtn = e.target.closest('[data-finance-tab]');
    if (finBtn) {
      e.preventDefault();
      switchFinanceTab(finBtn.dataset.financeTab);
    }
  });
  wireColorSchemePicker();
  $('#financeForexFilter')?.addEventListener('input', (e) => renderFinanceForexTable(e.target.value || ''));
  $('#btnFinanceForexRefresh')?.addEventListener('click', (e) => {
    e.preventDefault();
    void loadFinanceForex(true);
  });
  $('#financeCryptoFilter')?.addEventListener('input', (e) => renderFinanceCryptoTable(e.target.value || ''));
  $('#btnFinanceCryptoRefresh')?.addEventListener('click', (e) => {
    e.preventDefault();
    void loadFinanceCrypto(true);
  });
  $('#weatherFilter')?.addEventListener('input', (e) => renderWeatherTable(e.target.value || ''));
  $('#btnWeatherRefresh')?.addEventListener('click', (e) => {
    e.preventDefault();
    void loadWeatherData(true);
  });
  $('#quakeFilter')?.addEventListener('input', (e) => renderQuakeTable(e.target.value || ''));
  $('#btnQuakeRefresh')?.addEventListener('click', (e) => {
    e.preventDefault();
    void loadQuakeData(true);
  });
  $('#airFilter')?.addEventListener('input', (e) => renderAirTable(e.target.value || ''));
  $('#btnAirRefresh')?.addEventListener('click', (e) => {
    e.preventDefault();
    void loadAirData(true);
  });
  $('#gdpCountryFilter')?.addEventListener('input', (e) => renderGdpTable(e.target.value || ''));
  $('#gdpYear')?.addEventListener('change', (e) => {
    setGdpYearFromSelect(e.target.value);
    void loadGdpData(true);
  });
  $('#btnGdpRefresh')?.addEventListener('click', (e) => {
    e.preventDefault();
    void loadGdpData(true);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') handleDataDialogClose();
  });
}

function initialTab() {
  const q = new URLSearchParams(location.search);
  const tool = String(q.get('tool') || q.get('data') || '').toLowerCase();
  const alias = {
    finance: 'finance',
    weather: 'weather',
    quake: 'earthquakes',
    quakes: 'earthquakes',
    earthquake: 'earthquakes',
    earthquakes: 'earthquakes',
    air: 'air',
    'air-quality': 'air',
    airquality: 'air',
    gdp: 'gdp',
  };
  if (alias[tool]) return alias[tool];
  const hash = String(location.hash || '').replace(/^#/, '').toLowerCase();
  return TAB_NAMES.includes(hash) ? hash : '';
}

initI18n();
document.documentElement.classList.toggle('is-embed', isEmbedMode());
applyDom(document);
ensureGdpYearSelect();
applyFinanceDialogChrome();
wireUi();
switchTab(initialTab() || activeTab);
