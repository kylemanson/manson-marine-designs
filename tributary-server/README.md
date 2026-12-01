# Tributary online spa server

One shared room for the Tributary playtest. Players connect with a WebSocket at `/ws`;
`GET /health` wakes the server and returns `{ok, players, max, up}`.

## Render setup (free instance)
- New → Web Service → this GitHub repo
- Root Directory: `tributary-server`
- Runtime: Node · Build command: `npm install` · Start command: `npm start`
- Instance type: Free · Health check path: `/health`
- Build filters (Settings → Build & Deploy): include `tributary-server/**` so site-only changes don't redeploy it
- Optional env var `ALLOWED_ORIGINS` (comma-separated); defaults allow kylemanson.com and localhost

Players are dropped after 20 minutes without moving or chatting (IDLE_MINUTES env var); the game itself asks "Still soaking?" after 10 minutes without input and signs out after 3 minutes in a background tab.

Free instances sleep after 15 idle minutes and take about a minute to wake. The game
pings `/health` as soon as the booking screen opens so it's awake by the time you're in.

## Messages
Client → server: `hello {name, spec}`, `state {s}` (~5/s), `npcs {s}` (host only), `say {text}`, `ev {e}`.
Server → client: `welcome {id, host, players, started}`, `join`, `leave`, `state`, `npcs`, `host`, `say`, `ev`, `full`.
The first player in is the host and runs the NPCs; if they leave the next player takes over.

## NPC chat AI (optional)
Add ONE of these in Render → Environment (never put keys in the code or the game):
- `XAI_API_KEY` (xAI / Grok, paid per token): optional `XAI_MODEL`; otherwise the server lists the account's models and picks a fast/mini one
- `GROQ_API_KEY` (Groq, free tier): optional `GROQ_MODEL` (default `openai/gpt-oss-120b`)
- `GEMINI_API_KEY` (Google AI Studio, free tier): optional `GEMINI_MODEL`; otherwise a Flash-Lite/Flash model is picked from the account's list

Limits: `NPC_DAILY` replies per day for the whole game (default 1000), `NPC_HOURLY` per player address (default 60), at least 1.2 s between messages.
`GET /health` reports `ai: "xai" | "groq" | null`; the game switches NPCs to "Online spa AI" when it's set,
and falls back to the built-in lines when the server is asleep, over its limit or errors.
