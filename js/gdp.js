/** GDP (World Bank Open Data). */
import { t, fetchJsonViaCors, escapeHtml, setFinanceStatus, storeGet, storeSet } from './core.js';

/** World Bank GDP (current US$). */
const WB_GDP_INDICATOR = 'NY.GDP.MKTP.CD';
const WB_COUNTRIES_URL = 'https://api.worldbank.org/v2/country?format=json&per_page=400';
const WB_GDP_YEAR_MIN = 1960;
const GDP_META_YEAR_PREFIX = 'toolsGdp:';
const GDP_META_COUNTRIES = 'toolsGdpCountries';

let gdpRows = [];
let gdpFetchedAt = 0;
let gdpLoadGen = 0;
let gdpYear = 0;
/** @type {Set<string> | null} ISO2 codes (excludes World Bank aggregates). */
let wbCountryIso2 = null;

const $ = (sel) => document.querySelector(sel);

export function defaultGdpYear() {
  return Math.max(WB_GDP_YEAR_MIN, new Date().getFullYear() - 2);
}

export function setGdpYearFromSelect(value) {
  gdpYear = Number(value) || defaultGdpYear();
}

export function ensureGdpYearSelect() {
  const sel = $('#gdpYear');
  if (!sel || sel.options.length) return;
  const maxY = Math.max(WB_GDP_YEAR_MIN, new Date().getFullYear() - 1);
  const frag = document.createDocumentFragment();
  for (let y = maxY; y >= WB_GDP_YEAR_MIN; y -= 1) {
    const opt = document.createElement('option');
    opt.value = String(y);
    opt.textContent = String(y);
    frag.appendChild(opt);
  }
  sel.appendChild(frag);
  if (!gdpYear) gdpYear = defaultGdpYear();
  sel.value = String(gdpYear);
}

function formatGdpUsd(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

async function ensureWbCountryIso2(force = false) {
  if (!force && wbCountryIso2) return wbCountryIso2;
  if (!force) {
    const cached = storeGet(GDP_META_COUNTRIES, null);
    if (Array.isArray(cached?.iso2) && cached.iso2.length) {
      wbCountryIso2 = new Set(cached.iso2.map((c) => String(c).toUpperCase()).filter(Boolean));
      return wbCountryIso2;
    }
  }
  const data = await fetchJsonViaCors(WB_COUNTRIES_URL);
  const list = Array.isArray(data?.[1]) ? data[1] : [];
  // Country list: id=ISO3, iso2Code=ISO2. Indicator rows use country.id=ISO2.
  wbCountryIso2 = new Set(
    list
      .filter((c) => c?.region?.id && c.region.id !== 'NA')
      .map((c) => String(c.iso2Code || '').toUpperCase())
      .filter(Boolean)
  );
  storeSet(GDP_META_COUNTRIES, {
    iso2: [...wbCountryIso2],
    fetchedAt: Date.now(),
  });
  return wbCountryIso2;
}

function readGdpYearCache(year) {
  const cached = storeGet(`${GDP_META_YEAR_PREFIX}${year}`, null);
  if (!cached || !Array.isArray(cached.rows) || !cached.rows.length) return null;
  return cached;
}

function writeGdpYearCache(year, rows, fetchedAt) {
  storeSet(`${GDP_META_YEAR_PREFIX}${year}`, { year, rows, fetchedAt });
}

export function renderGdpTable(filterText = '') {
  const tbody = $('#gdpTbody');
  if (!tbody) return;
  const q = String(filterText || '')
    .trim()
    .toLowerCase();
  const rows = q
    ? gdpRows.filter(
        (r) =>
          String(r.country || '')
            .toLowerCase()
            .includes(q) ||
          String(r.code || '')
            .toLowerCase()
            .includes(q)
      )
    : gdpRows;
  const frag = document.createDocumentFragment();
  for (const r of rows) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(r.country)}</td>
      <td>${escapeHtml(r.code)}</td>
      <td class="num">${escapeHtml(r.year)}</td>
      <td class="num">${escapeHtml(formatGdpUsd(r.value))}</td>`;
    frag.appendChild(tr);
  }
  tbody.replaceChildren(frag);
  if (gdpFetchedAt) {
    setFinanceStatus($('#gdpStatus'), 'GDP loaded', rows.length, gdpRows.length, gdpFetchedAt);
  }
}

export async function loadGdpData(force = false) {
  ensureGdpYearSelect();
  const yearSel = $('#gdpYear');
  const year = Number(yearSel?.value || gdpYear || defaultGdpYear());
  gdpYear = Number.isFinite(year) ? year : defaultGdpYear();
  if (yearSel) yearSel.value = String(gdpYear);
  const status = $('#gdpStatus');
  if (!force && gdpRows.length && gdpFetchedAt && Number(gdpRows[0]?.year) === gdpYear) {
    renderGdpTable($('#gdpCountryFilter')?.value || '');
    return;
  }
  const gen = ++gdpLoadGen;
  if (!force) {
    const cached = readGdpYearCache(gdpYear);
    if (gen !== gdpLoadGen) return;
    if (cached) {
      gdpRows = cached.rows;
      gdpFetchedAt = Number(cached.fetchedAt) || Date.now();
      renderGdpTable($('#gdpCountryFilter')?.value || '');
      return;
    }
  }
  if (status) status.textContent = t('Loading GDP…');
  try {
    const iso2 = await ensureWbCountryIso2(force);
    if (gen !== gdpLoadGen) return;
    const url = `https://api.worldbank.org/v2/country/all/indicator/${WB_GDP_INDICATOR}?format=json&date=${gdpYear}&per_page=400`;
    const data = await fetchJsonViaCors(url);
    if (gen !== gdpLoadGen) return;
    const list = Array.isArray(data?.[1]) ? data[1] : [];
    gdpRows = list
      .filter((row) => {
        const id = String(row?.country?.id || '').toUpperCase();
        return id && iso2.has(id) && row.value != null && Number.isFinite(Number(row.value));
      })
      .map((row) => ({
        country: row.country?.value || row.countryiso3code || '—',
        code: row.countryiso3code || row.country?.id || '—',
        year: String(row.date || gdpYear),
        value: Number(row.value),
      }))
      .sort((a, b) => b.value - a.value);
    gdpFetchedAt = Date.now();
    renderGdpTable($('#gdpCountryFilter')?.value || '');
    writeGdpYearCache(gdpYear, gdpRows, gdpFetchedAt);
  } catch (err) {
    if (gen !== gdpLoadGen) return;
    if (status) status.textContent = `${t('GDP load failed')}: ${err?.message || err}`;
  }
}
