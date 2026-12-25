# public_data_pages

Collecting open, free public data sources from industries around the world, presented as browsable pages that anyone can use freely and embed in any `<iframe>`.

Example page: **https://public-data-pages.pkrss.com/**

## Purpose

- Aggregate public, free, and freely usable data sources from around the world (currently Finance, Weather, Earthquakes, Air quality, and GDP).
- All data comes from third-party public APIs. This page only displays it and does not store or resell any data.
- The page **may be embedded via `<iframe>` on any website** without authorization, for dashboards, portals, navigation sites, personal homepages, and any other use case.

Current tabs: Finance (Crypto / Forex), Weather, Earthquakes, Air quality, GDP.
Free public APIs only: CoinGecko, Frankfurter/ECB, Open-Meteo, USGS, World Bank Open Data.

## Usage

Query params:

- `?tool=finance|weather|earthquakes|air|gdp` — initial tab (aliases: `quake`, `quakes`, `air-quality`)
- `?lang=zh_CN|en` — UI language (defaults to browser language)
- `?embed=1` — compact embed mode: hides settings such as opacity and up/down colors, and removes panel borders and shadows (suitable for embedding in third-party pages)

Translations for other languages are provided through the i18n dictionary in `js/core.js`. English is the source and default language; keep source code and documentation in English.

## iframe embed

This page does not set `X-Frame-Options` or `CSP frame-ancestors` restrictions, so it can be embedded on any website or domain.

Embed example:

```html
<iframe
  src="https://public-data-pages.pkrss.com/?tool=finance&lang=zh_CN&embed=1"
  style="width:100%;height:640px;border:0;border-radius:8px"
  loading="lazy"
  title="Public Data"
></iframe>
```

When embedding, attribution to the data sources (CoinGecko, Frankfurter/ECB, Open-Meteo, USGS, World Bank Open Data) and this project is appreciated.

## Disclaimer

- **Data sources**: All data shown on the page comes from third-party public APIs. This project only aggregates and displays it; it does not own or modify the data and does not guarantee accuracy, completeness, timeliness, or availability.
- **Not advice**: Finance, weather, earthquake, air quality, GDP, and other data are for general information only and **do not constitute investment, trading, financial, weather, disaster-relief, or legal advice**. Do not make important decisions based on this page.
- **Third-party terms**: Each data provider's terms of service, attribution requirements, and rate limits still apply. Data APIs may change, rate-limit, or stop operating at any time.
- **Network proxies**: Public CORS proxy services may be used when cross-origin requests fail. This page does not collect or upload any user data and only stores UI preferences locally in the browser.
- **Limitation of liability**: Use of this page is at your own risk. This project and its authors accept no liability for any direct or indirect loss caused by use of or reliance on the data on this page.
- **License**: The page code is open source under the [Apache-2.0](./LICENSE) license. Data copyrights belong to the respective data providers; follow their license terms when using the data.

## Local preview

Open `index.html` directly, or serve the folder with any static server.

## Adding a data source

1. Add the tab and table markup in `index.html`, and add the English strings and locale translations in `js/core.js`.
2. Add a module under `js/` that uses `fetchJsonViaCors` to fetch public data, keeping to free public data sources only.
3. Update the footer and the source list in the README.
