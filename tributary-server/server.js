// Tributary online spa: one shared room. Players connect over a WebSocket at /ws;
// GET /health wakes the server (Render free instances sleep after 15 idle minutes)
// and reports how many people are in the spa.
import http from 'node:http';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 10000;
const ALLOWED = (process.env.ALLOWED_ORIGINS || 'https://kylemanson.com,https://www.kylemanson.com,http://localhost')
  .split(',').map(s => s.trim()).filter(Boolean);
const MAX_PLAYERS = 12, MAX_MSG = 32768;
const IDLE_MS = +(process.env.IDLE_MINUTES || 20) * 60000; // backstop: drop players who haven't moved or chatted for this long

const okOrigin = o => !o || ALLOWED.some(a => o === a || o.startsWith(a + ':') || (a.startsWith('http://localhost') && o.startsWith('http://localhost')) || o.endsWith('.claudeusercontent.com'));
const cors = (req) => {
  const o = req.headers.origin;
  return okOrigin(o) && o ? { 'Access-Control-Allow-Origin': o, 'Vary': 'Origin' } : {};
};

const players = new Map(); // id -> { ws, name, spec, state, joined }
let hostId = null, nextId = 1;
const started = Date.now();

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') { res.writeHead(204, { ...cors(req), 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Allow-Headers': 'content-type' }); return res.end(); }
  if (url.pathname === '/health' || url.pathname === '/') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store', ...cors(req) });
    return res.end(JSON.stringify({ ok: true, players: players.size, max: MAX_PLAYERS, up: Math.round((Date.now() - started) / 1000) }));
  }
  res.writeHead(404); res.end();
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: MAX_MSG });
const send = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
const broadcast = (m, except) => { const s = JSON.stringify(m); for (const [id, p] of players) if (id !== except && p.ws.readyState === 1) p.ws.send(s); };
const roster = () => [...players.entries()].map(([id, p]) => ({ id, name: p.name, spec: p.spec, state: p.state }));
const pickHost = () => { hostId = players.size ? [...players.keys()][0] : null; broadcast({ t: 'host', id: hostId }); };

wss.on('connection', (ws, req) => {
  if (!okOrigin(req.headers.origin)) { ws.close(1008, 'origin'); return; }
  if (players.size >= MAX_PLAYERS) { send(ws, { t: 'full' }); ws.close(1013, 'full'); return; }
  const id = nextId++;
  let alive = true; ws.on('pong', () => { alive = true; });
  const ping = setInterval(() => { if (!alive) return ws.terminate(); alive = false; ws.ping(); }, 20000);

  ws.on('message', (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m.t !== 'string') return;
    const p = players.get(id);
    if (m.t === 'hello' && !p) {
      const name = String(m.name || 'Guest').slice(0, 24);
      players.set(id, { ws, name, spec: m.spec ?? null, state: null, joined: Date.now(), active: Date.now(), key: '' });
      if (hostId == null) hostId = id;
      send(ws, { t: 'welcome', id, host: hostId, players: roster().filter(q => q.id !== id), started });
      broadcast({ t: 'join', id, name, spec: m.spec ?? null }, id);
      return;
    }
    if (!p) return;
    if (m.t === 'state') { const s = m.s || {}, k = [s.x, s.y, s.s, s.b, s.a, s.d].join(','); if (k !== p.key) { p.key = k; p.active = Date.now(); } p.state = m.s; broadcast({ t: 'state', id, s: m.s }, id); return; }
    if (m.t === 'npcs' && id === hostId) { broadcast({ t: 'npcs', s: m.s }, id); return; }
    if (m.t === 'say') {
      p.active = Date.now();
      const out = { t: 'say', id, text: String(m.text || '').slice(0, 220) };
      if (typeof m.npc === 'string') out.npc = m.npc.slice(0, 24);
      if (m.to != null) { const q = players.get(+m.to); if (q) send(q.ws, { ...out, to: +m.to }); return; } // private message
      broadcast(out, id); return;
    }
    if (m.t === 'ev') { broadcast({ t: 'ev', id, e: m.e }, id); return; } // throws, hits, grabs
  });

  ws.on('close', () => {
    clearInterval(ping);
    if (players.delete(id)) { broadcast({ t: 'leave', id }); if (id === hostId) pickHost(); }
  });
});

setInterval(() => {
  const now = Date.now();
  for (const [, p] of players) if (now - p.active > IDLE_MS) { send(p.ws, { t: 'kick', why: 'idle' }); setTimeout(() => { try { p.ws.close(4000, 'idle'); } catch {} }, 500); }
}, 60000);

server.listen(PORT, () => console.log(`Tributary online spa listening on ${PORT}`));
