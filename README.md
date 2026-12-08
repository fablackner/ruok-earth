<p align="center">
  <img src="assets/icon.svg" alt="earth-chat icon" width="128">
</p>

<h1 align="center">How are you, Earth? (earth-chat)</h1>

A conversational web chat where you ask planet Earth how it is doing — and Earth
answers in first person, grounded in live planetary sensors, natural hazard feeds,
and space-weather observations.

Ask *"How are you, Earth?"* for a full vital-signs check-up (global temperature anomaly,
polar sea ice, El Niño/La Niña, greenhouse gases, earthquakes, active disasters, solar
activity, and nearby asteroids), then keep asking to drill deeper into any region,
city, river, volcano, or vital sign.

Data comes from [earth-data-mcp](https://github.com/fablackner/earth-data-mcp), an MCP
server covering NASA GISTEMP global temperature, NSIDC polar sea ice, NOAA ENSO,
NOAA GML greenhouse gases (CO2, CH4, N2O), NASA/JPL close-approach asteroids,
Open-Meteo weather/air quality/marine/flood discharge, US NWS & MeteoAlarm warnings,
USGS earthquakes, Smithsonian volcanoes, GDACS disasters, NOAA space weather, and NASA
EONET events. Companion Discord bot: `earth-chat-discord`.

## Stack

- **Next.js** (App Router) on Vercel
- `app/api/chat/route.js`: `streamText` with the MCP server's tools, via `@ai-sdk/mcp`
- `components/`: `Chat.js` (`useChat` from `@ai-sdk/react`, hero check-in, follow-up chips), `Message.js` (Markdown rendering), `ToolCall.js` (planetary sensing indicator)
- `lib/mcp.js`: cached MCP client; tools are discovered at run time, so new server tools need no change here
- `lib/instructions.js`: Earth's first-person voice, selection/context rules, and strict honesty/safety guardrails
- `lib/model.js`: the model provider (configured for DeepInfra with `DeepSeek-V4-Flash` via `@ai-sdk/openai`)

## Voice & reporting rules

- **Speak as Earth.** Warm, grounded, observant first-person voice backed immediately by real numbers, units, and timestamps.
- **Select, don't relay.** A feed of 30 events becomes the five or six that matter, plus one line on what was left out.
- **Add background.** Each reported item gets a sentence of concrete context.
- **Stay honest.** Figures come only from the live data. Casualties, evacuations, tsunamis, and orange/red alerts drop all playfulness immediately, lead the reply, and are stated plainly and soberly.

## Environment variables

| Variable | Notes |
| --- | --- |
| `EARTH_DATA_MCP_URL` | required, e.g. `https://earth-data-mcp.vercel.app/mcp` |
| `OPENAI_API_KEY` | required (your DeepInfra or OpenAI API key; also accepts `DEEPINFRA_API_KEY`) |
| `OPENAI_BASE_URL` | optional, defaults to `https://api.deepinfra.com/v1/openai` (set to `https://api.openai.com/v1` for OpenAI) |
| `OPENAI_MODEL` | optional, defaults to `deepseek-ai/DeepSeek-V4-Flash` on DeepInfra (or `gpt-5.4-mini` on OpenAI) |

## Develop and deploy

```sh
cp .env.example .env   # fill in OPENAI_API_KEY
npm install
npm run dev            # http://localhost:3000
vercel deploy --prod
```
