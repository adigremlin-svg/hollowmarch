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
async function cloudAttach(ref) {
  try {
    CLOUD.ref = ref; CLOUD.status = 'on'; CLOUD.last = '';
    const snap = await Promise.race([CLOUD.ref.get(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000))]);
    if (!snap || !snap.exists) { if (lsGet(SAVE_KEY)) cloudPush(true); return; }
    const d = snap.data() || {}, s = typeof d.save === 'string' ? d.save : null; if (!s) return; CLOUD.last = s;
    let localT = 0; try { const l = lsGet(SAVE_KEY); localT = l ? (JSON.parse(l).t || 0) : 0; } catch (e) { }
    let cloudT = 0; try { cloudT = JSON.parse(s).t || 0; } catch (e) { return; }
    if (cloudT > localT) { lsSet(SAVE_KEY, s); if (inTitle) showTitle(); }
    else if (localT > cloudT) cloudPush(true);
  } catch (e) { console.warn('cloud save unavailable', e && e.message); CLOUD.status = 'off'; }
}
async function cloudPush(force) {
  if (!CLOUD.ref) return; const s = lsGet(SAVE_KEY); if (!s || s === CLOUD.last) return;
  if (!force && performance.now() - CLOUD.lastPush < 60000) return;
  if (s.length > 250000) { console.warn('save too large for the account copy'); return; }
  if (CLOUD.busy) { CLOUD.queued = true; return; }
  CLOUD.busy = true; CLOUD.lastPush = performance.now();
  try { await CLOUD.ref.set({ save: s, t: Date.now() }); CLOUD.last = s; } catch (e) { console.warn('cloud save failed', e && (e.code || e.message)); }
  finally { CLOUD.busy = false; if (CLOUD.queued) { CLOUD.queued = false; cloudPush(true); } }
}
saveGame = wrap(saveGame, function (orig, ...a) { const r = orig(...a); cloudPush(false); return r; });
{ const ms = $('#mSave'), mq = $('#mQuit');
  if (ms) ms.addEventListener('click', () => { if (CLOUD.ref) { cloudPush(true); toast('Saved on this device and to your ' + (CLOUD.label || 'Claude') + ' account.'); } });
  if (mq) mq.addEventListener('click', () => cloudPush(true)); }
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
