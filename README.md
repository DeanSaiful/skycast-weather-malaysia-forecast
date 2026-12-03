# SkyCast Malaysia

A responsive Malaysian weather dashboard using the Ministry of Natural Resources, Environment and Climate Change's public API, with forecast data provided by the Malaysian Meteorological Department (MET Malaysia).

## 🌐 Live Demo

**[Visit SkyCast Malaysia](https://deansaiful.github.io/skycast-weather-malaysia-forecast/)**

## Features

- Malaysian weather forecasts
- Official weather warnings
- Location search for Malaysian locations
- Responsive weather dashboard
- English translations of official weather descriptions

## Run the App

Serve the `src` folder over HTTP, bound to your own machine only:

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory src
```

Then open `http://localhost:8000/`.

An internet connection is required for live data. The Fira Sans font is bundled in `src/fonts`, so the page makes no requests to third-party font services. No API key, build step, or package install is required.

## Security

`src/index.html` sets a Content-Security-Policy that only allows the app's own files and requests to `api.data.gov.my`. When you deploy, also send `X-Content-Type-Options: nosniff` and a `frame-ancestors 'none'` CSP as HTTP headers, because those cannot be set from a `<meta>` tag.

## Data and API Limits

- `https://api.data.gov.my/weather/forecast` supplies general daily forecasts, refreshed daily. It includes Malay descriptions, a summary and timing, and a minimum and maximum temperature.
- `https://api.data.gov.my/weather/warning` supplies active official warnings. The dashboard shows the English warning title and text and filters expired warnings.
- The official weather feed does not provide hourly observations, current conditions, humidity, wind, pressure, or a radar map.
- Use the location search to select a Malaysian location with published forecast data.

## Data Sources & Credits

- Weather API: [data.gov.my](https://data.gov.my/)
- Weather data: [MET Malaysia](https://www.met.gov.my/)
- Weather data licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Typeface: [Fira Sans](https://github.com/google/fonts/tree/main/ofl/firasans), licensed under SIL Open Font License 1.1.

See `src/fonts/OFL.txt` for the font licence.