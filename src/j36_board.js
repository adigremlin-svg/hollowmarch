// ===================== v35: global rift leaderboard (web build, Firestore collection "rifts") =====================
// One document per hero: rifts/{uid}_{heroSeed}. Anyone can read; only the signed-in owner can write their own.
// Holds the hero's best timed rift (difficulty, tier, seconds) and this week's challenge time.
const GBOARD = {
  cache: null, at: 0, err: null,
  ok: () => !!(window.HM_FIREBASE && typeof GSIGN !== 'undefined' && GSIGN.fb),
  score: (d, t, s) => d * 1e7 + t * 1e4 + (9999 - Math.min(9999, Math.round(s))),
  id(p) { return GSIGN.user.uid + '_' + (G.seed || 0); },
  async push(p, patch) {
    if (!this.ok() || !GSIGN.user || !p) return; const { fs, db } = GSIGN.fb; const ref = fs.doc(db, 'rifts', this.id(p));
    try { const cur = await fs.getDoc(ref); const o = cur.exists() ? cur.data() : {}; const base = { uid: GSIGN.user.uid, n: String(p.name || 'Wanderer').slice(0, 16), c: CLASSES[p.cls].name, l: p.level, hc: !!p.hardcore, at: Date.now() };
      const doc = { ...o, ...base, ...patch(o) }; await fs.setDoc(ref, doc); this.cache = null; this.err = null; }
    catch (e) { this.err = (e && e.code) || 'error'; console.warn('leaderboard', this.err); }
  },
  async load() {
    if (!this.ok()) return null; if (this.cache && performance.now() - this.at < 60000) return this.cache; const { fs, db } = GSIGN.fb, col = fs.collection(db, 'rifts');
    try { const [a, b] = await Promise.all([fs.getDocs(fs.query(col, fs.orderBy('sc', 'desc'), fs.limit(20))), fs.getDocs(fs.query(col, fs.where('w', '==', weekId()), fs.limit(60)))]);
      const top = a.docs.map(d => ({ id: d.id, ...d.data() })), wk = b.docs.map(d => ({ id: d.id, ...d.data() })).filter(r => r.ws).sort((x, y) => (y.wt || 0) - (x.wt || 0) || x.ws - y.ws).slice(0, 10);
      this.cache = { top, wk }; this.at = performance.now(); this.err = null; return this.cache; }
    catch (e) { this.err = (e && e.code) || 'error'; return null; }
  },
};
recordRift = wrap(recordRift, function (orig, p, R) {
  const r = orig(p, R);
  try { if (R && !R.wander && R.done && R.secs) { const d = p.difficulty || 0, t = R.tier, s = Math.round(R.secs), sc = GBOARD.score(d, t, s);
    GBOARD.push(p, o => { const out = {}; if (!o.sc || sc > o.sc) Object.assign(out, { d, t, s, sc, T: d === 2 ? (p.torment || 0) : 0 }); if (R.weekly) { if (o.w !== R.weekly || !o.ws || s < o.ws) Object.assign(out, { w: R.weekly, ws: s, wt: t }); } if (!o.sc && !out.sc) out.sc = 0; return out; }); } } catch (e) { }
  return r;
});
const fmtS = s => { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function gboardRows(list, me, cols) { return `<table class="gbt">${list.map((r, i) => `<tr${me && r.id.startsWith(me + '_') ? ' class="me"' : ''}><td>${i + 1}</td><td>${esc(r.n)}${r.hc ? ' <span style="color:#d2423a">HC</span>' : ''}<div class="gbc">${esc(r.c)} · lvl ${r.l}</div></td>${cols(r)}</tr>`).join('')}</table>`; }
async function fillGBoard() {
  const el = $('#gboard'); if (!el) return; const me = GSIGN.user && GSIGN.user.uid;
  const D = await GBOARD.load(); if (!$('#gboard')) return;
  if (!D) { el.innerHTML = `<div class="egsub">${GBOARD.err === 'permission-denied' ? 'The global leaderboard is not switched on yet.' : 'The global leaderboard could not be reached.'}</div>`; return; }
  const top = D.top.filter(r => r.sc > 0);
  el.innerHTML = `<h3>Global leaderboard</h3>${me ? '' : '<div class="egsub">Sign in with Google on the title screen to appear here.</div>'}`
    + (top.length ? gboardRows(top, me, r => `<td>${(DIFFS[r.d] || DIFFS[0]).name}${r.T ? ' T' + r.T : ''}<div class="gbc">Tier ${r.t}</div></td><td>${fmtS(r.s)}</td>`) : '<div class="egsub">No rifts sealed yet. Be the first.</div>')
    + `<h3 style="margin-top:8px">This week's challenge</h3>` + (D.wk.length ? gboardRows(D.wk, me, r => `<td>Tier ${r.wt}</td><td>${fmtS(r.ws)}</td>`) : '<div class="egsub">Nobody has sealed this week\'s rift yet.</div>');
  if (typeof fitPanel === 'function') try { fitPanel($('#pWay')); } catch (e) { }
}
UI.renderRift = wrap(UI.renderRift, function (orig) {
  orig.call(this); const el = $('#pWay'); if (!el || !window.HM_FIREBASE) return;
  el.insertAdjacentHTML('beforeend', `<div class="egbox" id="gboard"><h3>Global leaderboard</h3><div class="egsub">Loading…</div></div>`); fillGBoard();
});
{ const st = document.createElement('style'); st.textContent = `.gbt{width:100%;font-size:12px;border-collapse:collapse}.gbt td{padding:3px 4px;border-bottom:1px solid #2a2116;vertical-align:top}.gbt td:first-child{color:var(--dim);width:18px}.gbt td:last-child{text-align:right;color:#d070ff}.gbt tr.me td{background:rgba(208,112,255,.12)}.gbc{font-size:11px;color:var(--dim)}`; document.head.appendChild(st); }
window.__GB = GBOARD; window.__GSIGN = GSIGN;
