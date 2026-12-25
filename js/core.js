/** Shared helpers: i18n, settings storage, JSON fetch via CORS fallback, formatting. */

const STORE_PREFIX = 'pdp.';

const STRINGS = {
  en: {
    Data: 'Data',
    Finance: 'Finance',
    Weather: 'Weather',
    Earthquakes: 'Earthquakes',
    'Air quality': 'Air quality',
    GDP: 'GDP',
    Opacity: 'Opacity',
    'Popup background opacity': 'Popup background opacity',
    'Up/down colors': 'Up/down colors',
    'Red up green down': 'Red up / green down',
    'Green up red down': 'Green up / red down',
    'Filter currency': 'Filter currency…',
    'Filter coin': 'Filter coin…',
    'Filter city': 'Filter city…',
    'Filter place': 'Filter place…',
    'Filter country': 'Filter country…',
    Country: 'Country',
    Code: 'Code',
    Year: 'Year',
    'GDP (US$)': 'GDP (US$)',
    Symbol: 'Symbol',
    'Last price': 'Last price',
    '24h change': '24h change',
    Volume: 'Volume',
    Forex: 'Forex',
    Crypto: 'Crypto',
    Pair: 'Pair',
    Rate: 'Rate',
    'Rate date': 'Rate date',
    'Market cap': 'Market cap',
    City: 'City',
    Temperature: 'Temperature',
    Humidity: 'Humidity',
    Wind: 'Wind',
    'Weather code': 'Weather code',
    Magnitude: 'Magnitude',
    Place: 'Place',
    Time: 'Time',
    Depth: 'Depth',
    'Last fetched': 'Last fetched',
    Refresh: 'Refresh',
    'Loading Forex…': 'Loading Forex…',
    'Forex loaded': 'Forex loaded',
    'Forex load failed': 'Forex load failed',
    'Loading Crypto…': 'Loading Crypto…',
    'Crypto loaded': 'Crypto loaded',
    'Crypto load failed': 'Crypto load failed',
    'Loading Weather…': 'Loading Weather…',
    'Weather loaded': 'Weather loaded',
    'Weather load failed': 'Weather load failed',
    'Loading Earthquakes…': 'Loading Earthquakes…',
    'Earthquakes loaded': 'Earthquakes loaded',
    'Earthquakes load failed': 'Earthquakes load failed',
    'Loading Air quality…': 'Loading Air quality…',
    'Air quality loaded': 'Air quality loaded',
    'Air quality load failed': 'Air quality load failed',
    'Loading GDP…': 'Loading GDP…',
    'GDP loaded': 'GDP loaded',
    'GDP load failed': 'GDP load failed',
    Purpose: 'Open, free public data sources from around the world. Everyone may use this page freely and embed it in any iframe.',
    Sources: 'Sources',
    Disclaimer:
      'Data comes from third-party public APIs and is for general information only, provided “as is” without warranty of accuracy, completeness or timeliness. It is not investment, financial, weather, disaster-relief or legal advice. Third-party terms and licenses still apply; use at your own risk. See the project README for full details.',
  },
  zh_CN: {
    Data: '数据',
    Finance: '金融',
    Weather: '天气',
    Earthquakes: '地震',
    'Air quality': '空气质量',
    GDP: 'GDP',
    Opacity: '透明度',
    'Popup background opacity': '弹窗背景透明度',
    'Up/down colors': '涨跌颜色',
    'Red up green down': '红涨绿跌',
    'Green up red down': '绿涨红跌',
    'Filter currency': '筛选货币…',
    'Filter coin': '筛选币种…',
    'Filter city': '筛选城市…',
    'Filter place': '筛选地点…',
    'Filter country': '筛选国家…',
    Country: '国家',
    Code: '代码',
    Year: '年份',
    'GDP (US$)': 'GDP（美元）',
    Symbol: '交易对',
    'Last price': '最新价',
    '24h change': '24h 涨跌',
    Volume: '成交量',
    Forex: '外汇',
    Crypto: '加密',
    Pair: '货币对',
    Rate: '汇率',
    'Rate date': '汇率日期',
    'Market cap': '市值',
    City: '城市',
    Temperature: '气温',
    Humidity: '湿度',
    Wind: '风速',
    'Weather code': '天气代码',
    Magnitude: '震级',
    Place: '地点',
    Time: '时间',
    Depth: '深度',
    'Last fetched': '最近拉取',
    Refresh: '刷新',
    'Loading Forex…': '正在加载外汇…',
    'Forex loaded': '外汇已加载',
    'Forex load failed': '外汇加载失败',
    'Loading Crypto…': '正在加载加密…',
    'Crypto loaded': '加密已加载',
    'Crypto load failed': '加密加载失败',
    'Loading Weather…': '正在加载天气…',
    'Weather loaded': '天气已加载',
    'Weather load failed': '天气加载失败',
    'Loading Earthquakes…': '正在加载地震…',
    'Earthquakes loaded': '地震已加载',
    'Earthquakes load failed': '地震加载失败',
    'Loading Air quality…': '正在加载空气质量…',
    'Air quality loaded': '空气质量已加载',
    'Air quality load failed': '空气质量加载失败',
    'Loading GDP…': '正在加载 GDP…',
    'GDP loaded': 'GDP 已加载',
    'GDP load failed': 'GDP 加载失败',
    Purpose: '搜集全球各行业开源免费的公共数据源，所有人都可以任意使用，并可任意嵌套到 iframe 中。',
    Sources: '数据来源',
    Disclaimer:
      '数据来自第三方公开数据接口，仅供一般信息参考，按“原样”提供，不保证准确性、完整性或及时性；不构成投资、交易、财务、气象、防灾或法律建议。第三方服务条款与许可仍然适用，使用风险由使用者自行承担。完整免责声明见项目 README。',
  },
};

function normLang(raw) {
  const s = String(raw || '').toLowerCase();
  if (s.startsWith('zh')) return 'zh_CN';
  return 'en';
}

let lang = 'en';

export function isEmbedMode() {
  try {
    const v = String(new URLSearchParams(location.search).get('embed') || '').toLowerCase();
    return v === '1' || v === 'true' || v === 'yes';
  } catch (_) {
    return false;
  }
}

export function initI18n() {
  let q = '';
  try {
    q = new URLSearchParams(location.search).get('lang') || '';
  } catch (_) {
    q = '';
  }
  lang = normLang(q || localStorage.getItem(`${STORE_PREFIX}lang`) || navigator.language);
  if (lang === 'zh_CN') {
    try {
      localStorage.setItem(`${STORE_PREFIX}lang`, lang);
    } catch (_) {
      /* ignore */
    }
  }
  document.documentElement.lang = lang === 'zh_CN' ? 'zh-CN' : 'en';
}

export function t(key) {
  return STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
}

export function applyDom(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
  });
}

export function storeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(STORE_PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch (_) {
    return fallback;
  }
}

export function storeSet(key, value) {
  try {
    localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value));
    return true;
  } catch (_) {
    return false;
  }
}

const CORS_PROXIES = [
  (u) => `https://cors.o2f.net/?url=${encodeURIComponent(u)}`,
  (u) => `https://api.cors.lol/?url=${encodeURIComponent(u)}`,
  (u) => `https://proxy.cors.dev/${u}`,
];

function parseJsonText(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (_) {
    throw new Error('Invalid JSON');
  }
  if (data && typeof data === 'object' && typeof data.contents === 'string') {
    try {
      data = JSON.parse(data.contents);
    } catch (_) {
      throw new Error('Invalid proxy JSON');
    }
  }
  return data;
}

async function fetchJsonOnce(url) {
  const res = await fetch(url, { credentials: 'omit', mode: 'cors' });
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parseJsonText(text);
}

/** Direct JSON fetch first; on failure try each CORS proxy once (stop on success). */
export async function fetchJsonViaCors(url) {
  try {
    return await fetchJsonOnce(url);
  } catch (directErr) {
    let last = directErr;
    for (const build of CORS_PROXIES) {
      try {
        return await fetchJsonOnce(build(url));
      } catch (err) {
        last = err;
      }
    }
    throw last;
  }
}

export function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function clampFinanceBgOpacity(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0.9;
  return Math.min(1, Math.max(0.1, n));
}

export function normalizeFinanceColorScheme(v) {
  return v === 'intl' ? 'intl' : 'cn';
}

export function formatFinanceNum(v, digits = 8) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n) >= 1000) return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (Math.abs(n) >= 1) return n.toLocaleString(undefined, { maximumFractionDigits: 4 });
  return n.toLocaleString(undefined, { maximumFractionDigits: digits });
}

export function formatFinanceFetchedAt(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleString();
  } catch (_) {
    try {
      return new Date(ts).toISOString();
    } catch (_) {
      return '';
    }
  }
}

export function financeChangeClass(ch) {
  if (!Number.isFinite(ch)) return 'is-flat';
  if (ch > 0) return 'is-up';
  if (ch < 0) return 'is-down';
  return 'is-flat';
}

export function financeChangeText(ch) {
  if (!Number.isFinite(ch)) return '—';
  return `${ch > 0 ? '+' : ''}${ch.toFixed(2)}%`;
}

export function setFinanceStatus(el, loadedKey, shown, total, fetchedAt) {
  if (!el) return;
  const when = formatFinanceFetchedAt(fetchedAt);
  const base = `${t(loadedKey)} · ${shown}/${total}`;
  el.textContent = when ? `${base} · ${t('Last fetched')}: ${when}` : base;
}

export function handleDataDialogClose() {
  const url = new URL(location.href);
  if (url.searchParams.has('tool')) {
    url.searchParams.delete('tool');
    history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }
  applyDataDialogOpacity();
}

export function applyDataDialogOpacity() {
  const a = clampFinanceBgOpacity(storeGet('financeBgOpacity', 0.9));
  const pct = Math.round(a * 100);
  document.documentElement.style.setProperty('--panel-alpha', String(a));
  const range = document.getElementById('bgOpacity');
  if (range) range.value = String(pct);
  const val = document.getElementById('bgOpacityVal');
  if (val) val.textContent = `${pct}%`;
}

export function applyFinanceDialogChrome() {
  applyDataDialogOpacity();
  const scheme = normalizeFinanceColorScheme(storeGet('financeColorScheme', 'cn'));
  document.documentElement.dataset.colorScheme = scheme;
  const sel = document.getElementById('colorScheme');
  if (sel) sel.value = scheme;
}
