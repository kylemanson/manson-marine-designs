// Tributary online spa: one shared room. Players connect over a WebSocket at /ws;
// GET /health wakes the server (Render free instances sleep after 15 idle minutes)
// and reports how many people are in the spa.
import http from 'node:http';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 10000;
const ALLOWED = (process.env.ALLOWED_ORIGINS || 'https://kylemanson.com,https://www.kylemanson.com,http://localhost')
  .split(',').map(s => s.trim()).filter(Boolean);
const MAX_PLAYERS = 12, MAX_MSG = 32768;
// ---- NPC chat through an AI API. The key lives only in Render's environment (never in the game). ----
const AI = (() => {
  if (process.env.XAI_API_KEY) return { name: 'xai', url: process.env.AI_BASE_URL || 'https://api.x.ai/v1', key: process.env.XAI_API_KEY, model: process.env.XAI_MODEL || null };
  if (process.env.GROQ_API_KEY) return { name: 'groq', url: 'https://api.groq.com/openai/v1', key: process.env.GROQ_API_KEY, model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b' };
  if (process.env.GEMINI_API_KEY) return { name: 'gemini', url: 'https://generativelanguage.googleapis.com/v1beta/openai', key: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || null };
  return null;
})();
const NPC_DAILY = +(process.env.NPC_DAILY || 1000);      // replies per day for the whole game
const NPC_HOURLY_PER_IP = +(process.env.NPC_HOURLY || 60); // per player connection address
let npcTest = [];
let npcDay = { d: new Date().toISOString().slice(0, 10), n: 0 }; const npcIp = new Map();
async function pickModel() {
  if (!AI || AI.model) return;
  try { const r = await fetch(AI.url + '/models', { headers: { authorization: 'Bearer ' + AI.key } }); const j = await r.json(); const ids = (j.data || []).map(m => m.id).filter(i => !/whisper|tts|guard|embed|audio|image|vision|moderation/i.test(i));
    const pick = AI.name === 'gemini' ? (ids.find(i => /flash-lite/i.test(i) && !/preview|image|tts|live/i.test(i)) || ids.find(i => /flash/i.test(i) && !/preview|image|tts|live/i.test(i))) : null;
    AI.model = (pick || ids.find(i => /fast/i.test(i) && /non-reasoning/i.test(i)) || ids.find(i => /mini/i.test(i)) || ids.find(i => /fast/i.test(i)) || ids[0] || '').replace(/^models\//, '') || null;
    console.log('NPC model:', AI.model, '(from', ids.length, 'models)'); } catch (e) { console.log('model list failed', e.message); }
}
async function npcReply(prompt) {
  await pickModel(); if (!AI || !AI.model) throw new Error('no model');
  const r = await fetch(AI.url + '/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + AI.key },
    body: JSON.stringify({ model: AI.model, max_tokens: /gpt-oss|reason/i.test(AI.model) ? 600 : 220, temperature: 0.8, ...(/gpt-oss/i.test(AI.model) ? { reasoning_effort: 'low' } : {}), messages: [{ role: 'user', content: prompt }] }) });
  if (r.status === 404 && AI.name !== 'xai') { AI.model = null; } // model retired: re-pick next time
  if (!r.ok) throw new Error('ai ' + r.status + ' ' + (await r.text()).slice(0, 200));
  const j = await r.json(); const t = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
  const m = t.match(/\{[\s\S]*\}/); let o = null; try { o = m && JSON.parse(m[0]); } catch {}
  if (!o || typeof o.reply !== 'string') o = { reply: t.replace(/^\s*["']|["']\s*$/g, '').slice(0, 240), mood: 0, action: 'none' };
  if (!String(o.reply).trim()) throw new Error('empty reply (finish: ' + ((j.choices && j.choices[0] && j.choices[0].finish_reason) || '?') + ')');
  return { reply: String(o.reply).slice(0, 240), mood: Math.max(-2, Math.min(2, parseInt(o.mood) || 0)), action: ['flirt', 'tip', 'report'].includes(o.action) ? o.action : 'none' };
}

const IDLE_MS = +(process.env.IDLE_MINUTES || 20) * 60000; // backstop: drop players who haven't moved or chatted for this long

const okOrigin = o => !o || ALLOWED.some(a => o === a || o.startsWith(a + ':') || (a.startsWith('http://localhost') && o.startsWith('http://localhost')) || o.endsWith('.claudeusercontent.com'));
const cors = (req) => {
  const o = req.headers.origin;
  return okOrigin(o) && o ? { 'Access-Control-Allow-Origin': o, 'Vary': 'Origin' } : {};
};

const players = new Map(); // id -> { ws, name, spec, state, joined }
let hostId = null, nextId = 1, hostSince = 0, hostNpcAt = 0;
const started = Date.now();

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') { res.writeHead(204, { ...cors(req), 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'content-type' }); return res.end(); }
  if (url.pathname === '/health' || url.pathname === '/') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store', ...cors(req) });
    return res.end(JSON.stringify({ ok: true, players: players.size, names: [...players.values()].map(p => p.name).slice(0, MAX_PLAYERS), max: MAX_PLAYERS, up: Math.round((Date.now() - started) / 1000), ai: AI ? AI.name : null, v: PROTO }));
  }
  if (url.pathname === '/npctest') { // diagnostics: one tiny AI call, at most 10 an hour; shows the model and any error (never the key)
    const h = { 'content-type': 'application/json', 'cache-control': 'no-store' }, now = Date.now();
    npcTest = npcTest.filter(t => now - t < 3600000);
    if (!AI) { res.writeHead(200, h); return res.end(JSON.stringify({ ai: null, error: 'no AI key set in Render' })); }
    if (npcTest.length >= 10) { res.writeHead(429, h); return res.end(JSON.stringify({ error: 'test limit, try later', lastError: AI.lastError || null })); }
    npcTest.push(now);
    npcReply('You are Marco, a cheerful sauna regular. Respond ONLY with JSON: {"reply": string, "mood": 0, "action": "none"}.\nPlayer: hi!\nMarco:')
      .then(o => { res.writeHead(200, h); res.end(JSON.stringify({ ai: AI.name, model: AI.model, ok: true, reply: o.reply, today: npcDay.n })); })
      .catch(e => { res.writeHead(200, h); res.end(JSON.stringify({ ai: AI.name, model: AI.model, ok: false, error: String(e.message).slice(0, 300) })); });
    return;
  }
  if (url.pathname === '/npc' && req.method === 'POST') {
    const h = { 'content-type': 'application/json', 'cache-control': 'no-store', ...cors(req) };
    const fail = (code, why) => { res.writeHead(code, h); res.end(JSON.stringify({ error: why })); };
    if (!AI) return fail(503, 'no ai key');
    if (!okOrigin(req.headers.origin) || !req.headers.origin) return fail(403, 'origin');
    const today = new Date().toISOString().slice(0, 10); if (npcDay.d !== today) npcDay = { d: today, n: 0 };
    if (npcDay.n >= NPC_DAILY) return fail(429, 'daily limit');
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(), now = Date.now();
    const q = (npcIp.get(ip) || []).filter(t => now - t < 3600000); if (q.length >= NPC_HOURLY_PER_IP || (q.length && now - q[q.length - 1] < 1200)) return fail(429, 'slow down');
    let body = ''; req.on('data', c => { body += c; if (body.length > 12000) req.destroy(); });
    req.on('end', async () => {
      let prompt = ''; try { prompt = String(JSON.parse(body).prompt || '').slice(0, 8000); } catch {}
      if (!prompt) return fail(400, 'no prompt');
      q.push(now); npcIp.set(ip, q); npcDay.n++;
      try { const out = await npcReply(prompt); res.writeHead(200, h); res.end(JSON.stringify(out)); }
      catch (e) { console.log('npc error', e.message); AI.lastError = String(e.message).slice(0, 200); fail(502, 'ai error'); }
    });
    return;
  }
  res.writeHead(404); res.end();
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: MAX_MSG });
const send = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
const broadcast = (m, except) => { const s = JSON.stringify(m); for (const [id, p] of players) if (id !== except && p.ws.readyState === 1) p.ws.send(s); };
const PROTO = 2; // bump when the messages change in a way older pages can't follow
const roster = () => [...players.entries()].map(([id, p]) => ({ id, name: p.name, spec: p.spec, state: p.state, v: p.v }));
// the host runs the NPCs for everyone; hand that job to someone else when the host goes quiet, puts the game in the background, or leaves
const setHost = (id) => { hostId = id; hostSince = Date.now(); hostNpcAt = Date.now(); broadcast({ t: 'host', id: hostId }); };
const pickHost = (avoid) => {
  const ids = [...players.keys()], ok = ids.filter(i => i !== avoid && !players.get(i).away);
  setHost(ok.length ? ok[0] : ids.length ? (ids.find(i => i !== avoid) ?? ids[0]) : null);
};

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
      const name = String(m.name || 'Guest').slice(0, 24), cid = typeof m.cid === 'string' ? m.cid.slice(0, 40) : null;
      // same browser reconnecting (phone woke up, network blip): drop its old, half-dead connection straight away
      if (cid) for (const [oid, q] of players) if (q.cid === cid) { players.delete(oid); try { q.ws.terminate(); } catch {} broadcast({ t: 'leave', id: oid }); if (oid === hostId) hostId = null; }
      players.set(id, { ws, name, cid, v: m.v ?? null, spec: m.spec ?? null, state: null, joined: Date.now(), active: Date.now(), key: '', away: false });
      if (hostId == null || !players.has(hostId)) { hostId = id; hostSince = Date.now(); hostNpcAt = Date.now(); }
      send(ws, { t: 'welcome', id, host: hostId, players: roster().filter(q => q.id !== id), started, proto: PROTO });
      broadcast({ t: 'join', id, name, spec: m.spec ?? null, v: m.v ?? null }, id);
      hostNpcAt = Math.max(hostNpcAt, Date.now()); // give the host a moment to start sending to the newcomer
      return;
    }
    if (!p) return;
    if (m.t === 'state') { const s = m.s || {}, k = [s.x, s.y, s.s, s.b, s.a, s.d].join(','); if (k !== p.key) { p.key = k; p.active = Date.now(); } p.state = m.s; broadcast({ t: 'state', id, s: m.s }, id); return; }
    if (m.t === 'npcs' && id === hostId) { hostNpcAt = Date.now(); broadcast({ t: 'npcs', s: m.s }, id); return; }
    if (m.t === 'alive') { p.active = Date.now(); return; } // the player is still tapping around, even if standing still
    if (m.t === 'away') { p.away = true; if (id === hostId && players.size > 1) pickHost(id); return; }
    if (m.t === 'back') { p.away = false; p.active = Date.now(); return; }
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
    if (players.get(id)?.ws === ws && players.delete(id)) { broadcast({ t: 'leave', id }); if (id === hostId) pickHost(); }
  });
});

setInterval(() => {
  const now = Date.now();
  for (const [, p] of players) if (now - p.active > IDLE_MS) { send(p.ws, { t: 'kick', why: 'idle' }); setTimeout(() => { try { p.ws.close(4000, 'idle'); } catch {} }, 500); }
}, 60000);

// host watchdog: if the host stops sending the NPCs while others are here (phone locked, tab frozen), move the job on
setInterval(() => {
  const now = Date.now();
  if (players.size < 2 || hostId == null) { hostNpcAt = now; return; } // alone: nothing to send yet, so don't count the quiet
  if (now - hostSince > 8000 && now - hostNpcAt > 7000) pickHost(hostId);
}, 2000);

server.listen(PORT, () => console.log(`Tributary online spa listening on ${PORT}`));
