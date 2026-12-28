// Offline copy: registers sw.js, says in the menu when the game is safe to open with no signal, and offers to install it.
(() => {
  if (!('serviceWorker' in navigator)) return;
  let ask = null, line, btn;
  const NEED = ['./', 'three.min.js', 'offline.js'];
  const say = t => { if (line) line.textContent = t; };
  async function check() {
    try {
      const has = await Promise.all(NEED.map(f => caches.match(new URL(f, location.href.split(/[?#]/)[0]).href)));
      if (has.every(Boolean)) say('Offline: ready. The game opens on this device with no signal, and worlds are saved here.');
      else say(navigator.onLine ? 'Offline: saving a copy to this device…' : 'Offline: no copy saved yet. Open this page once with a signal.');
      return has.every(Boolean);
    } catch (e) { say('Offline: this browser cannot keep a copy.'); return true; }
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (btn) btn.hidden = false; });
  addEventListener('appinstalled', () => { ask = null; if (btn) btn.hidden = true; });
  document.addEventListener('DOMContentLoaded', async () => {
    const worlds = document.getElementById('worlds');
    if (worlds) {
      line = document.createElement('p'); line.className = 'small'; line.id = 'offl';
      btn = document.createElement('button'); btn.className = 'alt'; btn.id = 'bInst'; btn.textContent = 'Install as an app'; btn.hidden = !ask;
      btn.onclick = async () => { const a = ask; ask = null; btn.hidden = true; if (a) await a.prompt(); };
      worlds.parentNode.append(line, btn);
    }
    try { await navigator.serviceWorker.register('sw.js'); } catch (e) { if (!await check()) say('Offline: the copy could not be saved (' + e.message + ').'); return; }
    // ask the browser not to clear the copy or the saved worlds when space runs low
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    for (let n = 0; n < 60 && !await check(); n++) await new Promise(r => setTimeout(r, 2000));
  });
})();
