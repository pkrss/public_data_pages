/** Weather (Open-Meteo), Earthquakes (USGS), Air quality (Open-Meteo). */
import {
  t,
  fetchJsonViaCors,
  escapeHtml,
  setFinanceStatus,
  formatFinanceNum,
  formatFinanceFetchedAt,
} from './core.js';

/** USGS significant quakes (M4.5+) past day — public domain GeoJSON. */
const USGS_QUAKES_URL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson';

/** Major cities for free Open-Meteo weather / air quality. */
const DATA_WORLD_CITIES = [
  { name: 'New York', lat: 40.71, lon: -74.01 },
  { name: 'London', lat: 51.51, lon: -0.13 },
  { name: 'Paris', lat: 48.86, lon: 2.35 },
  { name: 'Berlin', lat: 52.52, lon: 13.41 },
  { name: 'Tokyo', lat: 35.68, lon: 139.69 },
  { name: 'Seoul', lat: 37.57, lon: 126.98 },
  { name: 'Beijing', lat: 39.9, lon: 116.41 },
  { name: 'Shanghai', lat: 31.23, lon: 121.47 },
  { name: 'Hong Kong', lat: 22.32, lon: 114.17 },
  { name: 'Singapore', lat: 1.35, lon: 103.82 },
  { name: 'Sydney', lat: -33.87, lon: 151.21 },
  { name: 'Mumbai', lat: 19.08, lon: 72.88 },
  { name: 'Dubai', lat: 25.2, lon: 55.27 },
  { name: 'São Paulo', lat: -23.55, lon: -46.63 },
  { name: 'Mexico City', lat: 19.43, lon: -99.13 },
  { name: 'Cairo', lat: 30.04, lon: 31.24 },
  { name: 'Lagos', lat: 6.52, lon: 3.38 },
  { name: 'Moscow', lat: 55.76, lon: 37.62 },
  { name: 'Toronto', lat: 43.65, lon: -79.38 },
  { name: 'Los Angeles', lat: 34.05, lon: -118.24 },
];

let weatherRows = [];
let weatherFetchedAt = 0;
let weatherLoadGen = 0;
let quakeRows = [];
let quakeFetchedAt = 0;
let quakeLoadGen = 0;
let airRows = [];
let airFetchedAt = 0;
let airLoadGen = 0;

const $ = (sel) => document.querySelector(sel);

export function renderWeatherTable(filterText = '') {
  const tbody = $('#weatherTbody');
  if (!tbody) return;
  const q = String(filterText || '')
    .trim()
    .toLowerCase();
  const rows = q ? weatherRows.filter((r) => String(r.city || '').toLowerCase().includes(q)) : weatherRows;
  const frag = document.createDocumentFragment();
  for (const r of rows) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(r.city)}</td>
      <td class="num">${escapeHtml(r.temp)}</td>
      <td class="num">${escapeHtml(r.humidity)}</td>
      <td class="num">${escapeHtml(r.wind)}</td>
      <td class="num">${escapeHtml(String(r.code ?? '—'))}</td>`;
    frag.appendChild(tr);
  }
  tbody.replaceChildren(frag);
  if (weatherRows.length) {
    setFinanceStatus($('#weatherStatus'), 'Weather loaded', rows.length, weatherRows.length, weatherFetchedAt);
  }
}

export async function loadWeatherData(force = false) {
  const status = $('#weatherStatus');
  if (!force && weatherRows.length) {
    renderWeatherTable($('#weatherFilter')?.value || '');
    return;
  }
  const gen = ++weatherLoadGen;
  if (status) status.textContent = t('Loading Weather…');
  try {
    const lats = DATA_WORLD_CITIES.map((c) => c.lat).join(',');
    const lons = DATA_WORLD_CITIES.map((c) => c.lon).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
    const data = await fetchJsonViaCors(url);
    if (gen !== weatherLoadGen) return;
    const list = Array.isArray(data) ? data : [data];
    weatherRows = DATA_WORLD_CITIES.map((city, i) => {
      const cur = list[i]?.current || {};
      const tu = list[i]?.current_units || {};
      return {
        city: city.name,
        temp:
          cur.temperature_2m == null
            ? '—'
            : `${cur.temperature_2m}${tu.temperature_2m ? ` ${tu.temperature_2m}` : '°C'}`,
        humidity:
          cur.relative_humidity_2m == null
            ? '—'
            : `${cur.relative_humidity_2m}${tu.relative_humidity_2m ? tu.relative_humidity_2m : '%'}`,
        wind:
          cur.wind_speed_10m == null
            ? '—'
            : `${cur.wind_speed_10m}${tu.wind_speed_10m ? ` ${tu.wind_speed_10m}` : ''}`,
        code: cur.weather_code,
      };
    });
    weatherFetchedAt = Date.now();
    renderWeatherTable($('#weatherFilter')?.value || '');
  } catch (err) {
    if (gen !== weatherLoadGen) return;
    if (status) status.textContent = `${t('Weather load failed')}: ${err?.message || err}`;
  }
}

export function renderQuakeTable(filterText = '') {
  const tbody = $('#quakeTbody');
  if (!tbody) return;
  const q = String(filterText || '')
    .trim()
    .toLowerCase();
  const rows = q ? quakeRows.filter((r) => String(r.place || '').toLowerCase().includes(q)) : quakeRows;
  const frag = document.createDocumentFragment();
  for (const r of rows) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="num">${escapeHtml(formatFinanceNum(r.mag, 1))}</td>
      <td>${escapeHtml(r.place)}</td>
      <td>${escapeHtml(r.time)}</td>
      <td class="num">${escapeHtml(r.depth)}</td>`;
    frag.appendChild(tr);
  }
  tbody.replaceChildren(frag);
  if (quakeRows.length) {
    setFinanceStatus($('#quakeStatus'), 'Earthquakes loaded', rows.length, quakeRows.length, quakeFetchedAt);
  }
}

export async function loadQuakeData(force = false) {
  const status = $('#quakeStatus');
  if (!force && quakeRows.length) {
    renderQuakeTable($('#quakeFilter')?.value || '');
    return;
  }
  const gen = ++quakeLoadGen;
  if (status) status.textContent = t('Loading Earthquakes…');
  try {
    const data = await fetchJsonViaCors(USGS_QUAKES_URL);
    if (gen !== quakeLoadGen) return;
    const features = Array.isArray(data?.features) ? data.features : [];
    quakeRows = features.map((f) => {
      const p = f?.properties || {};
      const coords = Array.isArray(f?.geometry?.coordinates) ? f.geometry.coordinates : [];
      const depth = Number(coords[2]);
      return {
        mag: p.mag,
        place: String(p.place || ''),
        time: p.time ? formatFinanceFetchedAt(p.time) : '—',
        depth: Number.isFinite(depth) ? `${depth.toFixed(1)} km` : '—',
      };
    });
    quakeFetchedAt = Date.now();
    renderQuakeTable($('#quakeFilter')?.value || '');
  } catch (err) {
    if (gen !== quakeLoadGen) return;
    if (status) status.textContent = `${t('Earthquakes load failed')}: ${err?.message || err}`;
  }
}

export function renderAirTable(filterText = '') {
  const tbody = $('#airTbody');
  if (!tbody) return;
  const q = String(filterText || '')
    .trim()
    .toLowerCase();
  const rows = q ? airRows.filter((r) => String(r.city || '').toLowerCase().includes(q)) : airRows;
  const frag = document.createDocumentFragment();
  for (const r of rows) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(r.city)}</td>
      <td class="num">${escapeHtml(r.aqi)}</td>
      <td class="num">${escapeHtml(r.pm25)}</td>
      <td class="num">${escapeHtml(r.pm10)}</td>`;
    frag.appendChild(tr);
  }
  tbody.replaceChildren(frag);
  if (airRows.length) {
    setFinanceStatus($('#airStatus'), 'Air quality loaded', rows.length, airRows.length, airFetchedAt);
  }
}

export async function loadAirData(force = false) {
  const status = $('#airStatus');
  if (!force && airRows.length) {
    renderAirTable($('#airFilter')?.value || '');
    return;
  }
  const gen = ++airLoadGen;
  if (status) status.textContent = t('Loading Air quality…');
  try {
    const lats = DATA_WORLD_CITIES.map((c) => c.lat).join(',');
    const lons = DATA_WORLD_CITIES.map((c) => c.lon).join(',');
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=european_aqi,pm2_5,pm10`;
    const data = await fetchJsonViaCors(url);
    if (gen !== airLoadGen) return;
    const list = Array.isArray(data) ? data : [data];
    airRows = DATA_WORLD_CITIES.map((city, i) => {
      const cur = list[i]?.current || {};
      return {
        city: city.name,
        aqi: cur.european_aqi == null ? '—' : String(cur.european_aqi),
        pm25: cur.pm2_5 == null ? '—' : String(cur.pm2_5),
        pm10: cur.pm10 == null ? '—' : String(cur.pm10),
      };
    });
    airFetchedAt = Date.now();
    renderAirTable($('#airFilter')?.value || '');
  } catch (err) {
    if (gen !== airLoadGen) return;
    if (status) status.textContent = `${t('Air quality load failed')}: ${err?.message || err}`;
  }
}
