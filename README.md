# Greenland

Uzbek-language AI agro assistant and Telegram Mini App MVP built with React, TypeScript, Vite, Tailwind CSS, Leaflet, and Recharts. The five sections are AI Agronom, Unumdorlik xaritasi, Bozor tahlili, Ob-havo AI, and Agro-Kutubxona.

## Run locally

```powershell
npm install
Copy-Item .env.example .env
npm run dev
npm run build
npm run preview
```

Set `VITE_GEMINI_API_KEY` in `.env` to enable Gemini Flash diagnosis, market guidance, guide explanations, and quiz generation. Open-Meteo weather needs no key. When external services are unavailable, the app uses local Uzbek fixtures. The market chart is explicitly labeled as sample data because no live wholesale feed is connected.

`VITE_EDGE_TTS_URL` is optional. It should point to a trusted HTTPS endpoint that accepts `POST { "text": "...", "language": "uz-UZ" }` and returns audio. A native Uzbek Web Speech voice is preferred when installed.

## Telegram and deployment

The Telegram WebApp SDK is loaded by `index.html`. The app calls `ready()` and `expand()`, reads the display name safely, and adapts header/accent variables from Telegram theme parameters. Plain browsers use the same app without Telegram globals.

Deploy the Vite app to an HTTPS host such as Vercel, then configure the deployed URL in `@BotFather` with `/newapp`. The standard Vite build output is `dist`; Vercel can use `npm run build` and `dist` as its output directory.

Important: `VITE_*` values are included in browser assets. A Gemini key placed directly in `VITE_GEMINI_API_KEY` is visible to users; restrict it and set quotas for an MVP. For a public production deployment, route Gemini requests through a server-side endpoint and keep the provider key there.

## Project layout

```text
src/
    components/       Shared header, responsive navigation, cards, and controls
    data/             Offline diagnosis, market, weather, library, and field fixtures
    hooks/            Telegram integration and Uzbek speech output
    i18n/             Uzbek Latin UI strings and speech helpers
    services/         Gemini and Open-Meteo integrations with fixture fallbacks
    tabs/             Five functional product sections
```

The map uses Esri World Imagery tiles with locally defined sample NDVI parcels. Map tiles require a network connection; the parcel overlay remains available if tiles fail. Library guides, quiz fixtures, and sample market prices are bundled for offline use.
