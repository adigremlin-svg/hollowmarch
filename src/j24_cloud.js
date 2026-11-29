// v21: pause + silence in the background, and a copy of the save kept on the player's Claude account (artifact db, private per viewer)
const CLOUD = { db: null, ref: null, last: '', busy: false, queued: false, lastPush: 0, status: 'off' };
async function cloudInit() {
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return;
    const uid = await user.id(); if (!uid) return;
    CLOUD.db = db; await cloudAttach(db.doc('data/users/' + uid + '/save'));
  } catch (e) { console.warn('cloud save unavailable', e && e.message); CLOUD.status = 'off'; }
}
// any backend with get() -> {exists, data()} and set(obj) (Claude account db, or Google/Firebase on the web build)
// v25: the whole hero roster is synced (gzip + base64 in field rz); older single-hero docs (field save) are merged in
async function gzB64(str) { if (typeof CompressionStream === 'undefined') return null; const cs = new Blob([str]).stream().pipeThrough(new CompressionStream('gzip')); const buf = new Uint8Array(await new Response(cs).arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); return btoa(bin); }
async function gunB64(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); const ds = new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip')); return await new Response(ds).text(); }
async function cloudAttach(ref) {
  try {
    CLOUD.ref = ref; CLOUD.status = 'on'; CLOUD.last = '';
    const snap = await Promise.race([CLOUD.ref.get(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000))]);
    let remote = { v: 1, chars: {}, dead: {} };
    if (snap && snap.exists) { const d = snap.data() || {};
      if (typeof d.rz === 'string') { try { remote = JSON.parse(await gunB64(d.rz)); } catch (e) { } }
      else if (typeof d.roster === 'string') { try { remote = JSON.parse(d.roster); } catch (e) { } }
      if (typeof d.save === 'string' && charT(d.save)) { const ids = Object.keys(remote.chars || {}); const dup = ids.some(id => { try { const x = JSON.parse(remote.chars[id]); const y = JSON.parse(d.save); return x.player.name === y.player.name && x.player.cls === y.player.cls; } catch (e) { return false; } });
        if (!dup) { remote.chars = remote.chars || {}; remote.chars['legacy_' + charT(d.save)] = d.save; } } }
    const local = rosterMigrate(), merged = rosterMerge(local, remote); rosterSet(merged);
    if (inTitle) renderLobby();
    if (JSON.stringify(merged.chars) !== JSON.stringify(remote.chars || {}) || JSON.stringify(merged.dead) !== JSON.stringify(remote.dead || {})) cloudPush(true); else CLOUD.last = lsGet(ROSTER_KEY);
  } catch (e) { console.warn('cloud save unavailable', e && e.message); CLOUD.status = 'off'; }
}
async function cloudPush(force) {
  if (!CLOUD.ref) return; const s = lsGet(ROSTER_KEY); if (!s || s === CLOUD.last) return;
  if (!force && performance.now() - CLOUD.lastPush < 60000) return;
  if (CLOUD.busy) { CLOUD.queued = true; return; }
  CLOUD.busy = true; CLOUD.lastPush = performance.now();
  try { const rz = await gzB64(s); const body = rz ? { rz, t: Date.now() } : { roster: s, t: Date.now() }; if ((rz || s).length > 250000) { console.warn('roster too large for the account copy'); return; }
    await CLOUD.ref.set(body); CLOUD.last = s; } catch (e) { console.warn('cloud save failed', e && (e.code || e.message)); }
  finally { CLOUD.busy = false; if (CLOUD.queued) { CLOUD.queued = false; cloudPush(true); } }
}
saveGame = wrap(saveGame, function (orig, ...a) { const r = orig(...a); cloudPush(false); return r; });
{ const ms = $('#mSave'), mq = $('#mQuit');
  if (ms) ms.addEventListener('click', () => { if (CLOUD.ref) { setTimeout(() => cloudPush(true), 0); toast('Saved on this device and to your ' + (CLOUD.label || 'Claude') + ' account.'); } });
  if (mq) mq.addEventListener('click', () => setTimeout(() => cloudPush(true), 0)); }
// ---- background: pause, silence, save ----
let bgSuspended = false;
function goBackground() {
  if (G.player && !inTitle && !G.player.dead) { const m = $('#menu'); if (m && m.hidden) { m.hidden = false; G.paused = true; const c = $('#mConfirm'); if (c) c.hidden = true; } saveGame(); cloudPush(true); }
  const ctx = AudioSys.ctx; if (ctx && ctx.state === 'running') { bgSuspended = true; ctx.suspend().catch(() => { }); }
}
function comeBack() { const ctx = AudioSys.ctx; if (bgSuspended && ctx && ctx.state === 'suspended') ctx.resume().catch(() => { }); bgSuspended = false; }
document.addEventListener('visibilitychange', () => { if (document.hidden) goBackground(); else comeBack(); });
addEventListener('pagehide', () => { if (G.player && !inTitle) { saveGame(); cloudPush(true); } });
boot = wrap(boot, async function (orig, data) { const r = await orig(data); cloudInit(); return r; });
