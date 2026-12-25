/** Finance: crypto (CoinGecko) and forex (Frankfurter/ECB). */
import {
  t,
  fetchJsonViaCors,
  escapeHtml,
  setFinanceStatus,
  formatFinanceNum,
  financeChangeClass,
  financeChangeText,
} from './core.js';

const FRANKFURTER_FX_URL =
  'https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,JPY,CNY,HKD,AUD,CAD,CHF,SGD,KRW,INR,BRL,MXN,ZAR,SEK,NOK,NZD,TRY,PLN,THB,TWD,IDR,MYR,PHP,VND,AED,SAR,ILS,DKK,HUF,CZK,RON,BGN,ISK';
const COINGECKO_MARKETS_URL =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h';

let financeForexRows = [];
let financeForexFetchedAt = 0;
let financeForexLoadGen = 0;
let financeCryptoRows = [];
let financeCryptoFetchedAt = 0;
let financeCryptoLoadGen = 0;

const $ = (sel) => document.querySelector(sel);

export function switchFinanceTab(tab) {
  const name = tab === 'forex' ? 'forex' : 'crypto';
  const root = document.getElementById('app');
  if (!root) return;
  root.querySelectorAll('[data-finance-tab]').forEach((btn) => {
    const on = btn.dataset.financeTab === name;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  root.querySelectorAll('[data-finance-panel]').forEach((panel) => {
    const on = panel.dataset.financePanel === name;
    panel.classList.toggle('is-active', on);
    panel.hidden = !on;
  });
  if (name === 'forex') void loadFinanceForex(false);
  else void loadFinanceCrypto(false);
}

export function renderFinanceForexTable(filterText = '') {
  const tbody = $('#financeForexTbody');
  if (!tbody) return;
  const q = String(filterText || '')
    .trim()
    .toUpperCase();
  const rows = q ? financeForexRows.filter((r) => String(r.pair || '').toUpperCase().includes(q)) : financeForexRows;
  const frag = document.createDocumentFragment();
  for (const r of rows) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(r.pair)}</td>
      <td class="num">${escapeHtml(formatFinanceNum(r.rate, 6))}</td>
      <td>${escapeHtml(r.date || '—')}</td>`;
    frag.appendChild(tr);
  }
  tbody.replaceChildren(frag);
  if (financeForexRows.length) {
    setFinanceStatus(
      $('#financeForexStatus'),
      'Forex loaded',
      rows.length,
      financeForexRows.length,
      financeForexFetchedAt
    );
  }
}

export async function loadFinanceForex(force = false) {
  const status = $('#financeForexStatus');
  if (!force && financeForexRows.length) {
    renderFinanceForexTable($('#financeForexFilter')?.value || '');
    return;
  }
  const gen = ++financeForexLoadGen;
  if (status) status.textContent = t('Loading Forex…');
  try {
    const data = await fetchJsonViaCors(FRANKFURTER_FX_URL);
    if (gen !== financeForexLoadGen) return;
    const base = String(data?.base || 'USD');
    const date = String(data?.date || '');
    const rates = data?.rates && typeof data.rates === 'object' ? data.rates : {};
    financeForexRows = Object.keys(rates)
      .sort()
      .map((code) => ({
        pair: `${base}/${code}`,
        rate: rates[code],
        date,
      }));
    financeForexFetchedAt = Date.now();
    renderFinanceForexTable($('#financeForexFilter')?.value || '');
  } catch (err) {
    if (gen !== financeForexLoadGen) return;
    if (status) status.textContent = `${t('Forex load failed')}: ${err?.message || err}`;
  }
}

export function renderFinanceCryptoTable(filterText = '') {
  const tbody = $('#financeCryptoTbody');
  if (!tbody) return;
  const q = String(filterText || '')
    .trim()
    .toUpperCase();
  const rows = q
    ? financeCryptoRows.filter((r) => `${r.name} ${r.symbol}`.toUpperCase().includes(q))
    : financeCryptoRows;
  const frag = document.createDocumentFragment();
  for (const r of rows) {
    const tr = document.createElement('tr');
    const ch = Number(r.priceChangePercent);
    const chCls = financeChangeClass(ch);
    tr.innerHTML = `
      <td class="num">${escapeHtml(String(r.rank ?? '—'))}</td>
      <td>${escapeHtml(r.symbol)}</td>
      <td class="num ${chCls}">${escapeHtml(formatFinanceNum(r.lastPrice, 6))}</td>
      <td class="num ${chCls}">${escapeHtml(financeChangeText(ch))}</td>
      <td class="num">${escapeHtml(formatFinanceNum(r.marketCap, 0))}</td>
      <td class="num">${escapeHtml(formatFinanceNum(r.volume, 0))}</td>`;
    frag.appendChild(tr);
  }
  tbody.replaceChildren(frag);
  if (financeCryptoRows.length) {
    setFinanceStatus(
      $('#financeCryptoStatus'),
      'Crypto loaded',
      rows.length,
      financeCryptoRows.length,
      financeCryptoFetchedAt
    );
  }
}

export async function loadFinanceCrypto(force = false) {
  const status = $('#financeCryptoStatus');
  if (!force && financeCryptoRows.length) {
    renderFinanceCryptoTable($('#financeCryptoFilter')?.value || '');
    return;
  }
  const gen = ++financeCryptoLoadGen;
  if (status) status.textContent = t('Loading Crypto…');
  try {
    const list = await fetchJsonViaCors(COINGECKO_MARKETS_URL);
    if (gen !== financeCryptoLoadGen) return;
    financeCryptoRows = (Array.isArray(list) ? list : []).map((c) => ({
      rank: c.market_cap_rank,
      name: String(c.name || ''),
      symbol: String(c.symbol || '').toUpperCase(),
      lastPrice: c.current_price,
      priceChangePercent: c.price_change_percentage_24h,
      marketCap: c.market_cap,
      volume: c.total_volume,
    }));
    financeCryptoFetchedAt = Date.now();
    renderFinanceCryptoTable($('#financeCryptoFilter')?.value || '');
  } catch (err) {
    if (gen !== financeCryptoLoadGen) return;
    if (status) status.textContent = `${t('Crypto load failed')}: ${err?.message || err}`;
  }
}
