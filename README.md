# public_data_pages
third public views for news.pkrss.com

## Tools Data (iframe embed)

Public data page: **https://public_data_pages.pkrss.com/**

Tabs: Finance (Crypto / Forex), Weather, Earthquakes, Air quality, GDP.
Free public APIs only: CoinGecko, Frankfurter/ECB, Open-Meteo, USGS, World Bank Open Data.

Query params:

- `?tool=finance|weather|earthquakes|air|gdp` — initial tab (aliases: `quake`, `quakes`, `air-quality`)
- `?lang=zh_CN|en` — UI language (defaults to browser language)

Embed example:

```html
<iframe
  src="https://public_data_pages.pkrss.com/?tool=finance&lang=zh_CN"
  style="width:100%;height:640px;border:0;border-radius:8px"
  loading="lazy"
  title="Tools Data"
></iframe>
```

Local preview: open `index.html` directly, or serve the folder with any static server.
