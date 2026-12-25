<p align="center">
  <img src="assets/icon.png" alt="ruok.earth icon" width="128">
</p>

<h1 align="center">ruok.earth</h1>

<p align="center">
  <strong>Ask Earth how it's doing.</strong>
</p>

A small, funny web chat app where you text Earth (`"earth, are you ok?"`), and a
scrappy, frantic, big-hearted 4.5-billion-year-old planet texts you back in 1–4
sentences — grounded in live planetary data.

Data comes from [earth-data-mcp](https://github.com/fablackner/earth-data-mcp), an MCP
server covering USGS earthquakes, NOAA `tsunami.gov` & NWS tsunami alerts, Smithsonian
volcanoes, NOAA space weather, NASA GISTEMP global temperature, NOAA ocean surface
temperature, satellite sea level, NSIDC polar sea ice, Rutgers snow cover, the NASA
ozone hole record, NOAA ENSO, NOAA GML greenhouse gases (CO2, CH4, N2O), NASA/JPL
close-approach asteroids and fireballs, IERS length of day, the magnetic north pole,
NASA EPIC photos of Earth, iNaturalist wildlife sightings, Open-Meteo weather/air quality/marine/flood discharge, US NWS & MeteoAlarm
warnings, GDACS disasters, and NASA EONET events. Companion Discord bot:
[earth-chat-discord](https://github.com/fablackner/earth-chat-discord).

## Earth's persona & Serious-Event Mode

- **Texting a wild-card friend:** 1–4 sentences, scrappy and earnest humour about itself (never about people or victims), replies in the user's language, deflects off-topic requests in character, and keeps "are you ok" strictly about the planet.
- **Serious-Event Mode:** On any earthquake **M6.5+**, any **active tsunami warning**, a **USGS PAGER orange/red** alert, or news of **casualties**, Earth drops the jokes for that event (`"Yes, this one is serious."`), states what happened, where, and when, links official sources (USGS event page, [tsunami.gov](https://www.tsunami.gov/)), and directs people to local authorities.

## Stack & budget guardrails

- **Next.js** (App Router) on Vercel — desktop & mobile web, no login
- `app/api/chat/route.js`: `streamText` with MCP tools via `@ai-sdk/mcp`, bounded to last 16 messages, max 600 chars per user message, `maxOutputTokens: 500`, `isStepCount(5)`
- `lib/instructions.js`: deterministic system prompt prefix for DeepInfra prefix caching
- `lib/model.js`: DeepInfra (`deepseek-ai/DeepSeek-V4-Flash`) via `@ai-sdk/openai`

## Environment variables

| Variable | Notes |
| --- | --- |
| `EARTH_DATA_MCP_URL` | required, e.g. `https://earth-data-mcp.vercel.app/mcp` |
| `OPENAI_API_KEY` | required (DeepInfra or OpenAI key; also accepts `DEEPINFRA_API_KEY`) |
| `OPENAI_BASE_URL` | optional, defaults to `https://api.deepinfra.com/v1/openai` |
| `OPENAI_MODEL` | optional, defaults to `deepseek-ai/DeepSeek-V4-Flash` on DeepInfra (or `gpt-5.4-mini` on OpenAI) |

## Develop and deploy

```sh
cp .env.example .env   # fill in OPENAI_API_KEY
npm install
npm run dev            # http://localhost:3000
vercel deploy --prod
```
