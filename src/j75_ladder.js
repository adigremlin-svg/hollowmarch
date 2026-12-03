// ===================== v79: live leaderboard of every hero (website, Firestore "rifts" docs) =====================
// Each signed-in hero keeps its document rifts/{uid}_{seed} up to date (level, paragon, difficulty, map, last seen).
// The "Top" panel listens to the collection live (onSnapshot) while it is open, so new levels show up at once.
const LADDER = {
  t: 0, last: '', unsub: null, rows: null, err: null, open: false,
  ok() { return typeof GBOARD !== 'undefined' && GBOARD.ok() && GSIGN.user; },
  sig(p) { return [p.level, p.paragon || 0, p.difficulty || 0, G.zone && G.zone.id, p.name].join('|'); },
  async push(force) {
    const p = G.player; if (!this.ok() || !p || inTitle) return; const s = this.sig(p); const now = Date.now();
    if (!force && s === this.last && now - (this.at || 0) < 120000) return; this.last = s; this.at = now;
    const { fs, db } = GSIGN.fb, Z = G.zone && ZONES[G.zone.id];
    const doc = { uid: GSIGN.user.uid, n: String(p.name || 'Wanderer').slice(0, 16), c: CLASSES[p.cls].name, l: p.level, pg: p.paragon || 0, xp: Math.round(p.xp || 0), dm: p.difficulty || 0, T: p.difficulty === 2 ? (p.torment || 0) : 0, hc: !!p.hardcore, z: Z ? String(Z.name).slice(0, 32) : '', at: now };
    try { await fs.setDoc(fs.doc(db, 'rifts', GBOARD.id(p)), doc, { merge: true }); this.err = null; } catch (e) { this.err = (e && e.code) || 'error'; console.warn('ladder', this.err); }
  },
  tick(dt) { if ((this.t -= dt) > 0) return; this.t = 20; this.push(false); },
  listen() {
    if (this.unsub || !this.ok() && !(typeof GBOARD !== 'undefined' && GBOARD.ok())) return; const { fs, db } = GSIGN.fb;
    try { this.unsub = fs.onSnapshot(fs.query(fs.collection(db, 'rifts'), fs.orderBy('l', 'desc'), fs.limit(60)), snap => { this.rows = snap.docs.map(d => ({ id: d.id, ...d.data() })); this.err = null; this.render(); }, e => { this.err = (e && e.code) || 'error'; this.render(); }); }
    catch (e) { this.err = 'error'; this.render(); }
  },
  stop() { try { if (this.unsub) this.unsub(); } catch (e) { } this.unsub = null; },
  show() {
    let el = $('#pLadder'); if (!el) { el = document.createElement('div'); el.id = 'pLadder'; el.className = 'ladder'; document.body.appendChild(el);
      ['mousedown', 'touchstart', 'pointerdown', 'wheel'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true })); }
    el.hidden = false; this.open = true; this.render(); this.push(true); this.listen();
  },
  hide() { const el = $('#pLadder'); if (el) el.hidden = true; this.open = false; this.stop(); },
  render() {
    const el = $('#pLadder'); if (!el || el.hidden) return; const tr = s => LANGX.tr(s), me = GSIGN && GSIGN.user && GSIGN.user.uid, now = Date.now();
    let body;
    if (!window.HM_FIREBASE) body = `<div class="lsub">${tr('The leaderboard works on the website, with Google sign-in.')}</div>`;
    else if (this.err && !this.rows) body = `<div class="lsub">${this.err === 'permission-denied' ? tr('The leaderboard is not switched on yet.') : tr('The leaderboard could not be reached.')}</div>`;
    else if (!this.rows) body = `<div class="lsub">${tr('Loading…')}</div>`;
    else {
      const rows = this.rows.filter(r => r.n && r.l).sort((a, b) => (b.l - a.l) || ((b.pg || 0) - (a.pg || 0)) || ((b.xp || 0) - (a.xp || 0)));
      const on = rows.filter(r => now - (r.at || 0) < 180000).length;
      body = `<div class="lsub">${rows.length} ${tr('heroes')} · <span class="ldot"></span>${on} ${tr('playing now')}${me ? '' : ' · ' + tr('Sign in with Google on the title screen to appear here.')}</div><div class="lwrap"><table class="ltab">` + rows.map((r, i) => {
        const live = now - (r.at || 0) < 180000, D = DIFFS[r.dm || 0] || DIFFS[0];
        return `<tr class="${me && r.id.startsWith(me + '_') ? 'me' : ''}"><td class="lr">${i + 1}</td><td>${live ? '<span class="ldot"></span>' : ''}<b>${esc(r.n)}</b>${r.hc ? ' <span style="color:#d2423a">HC</span>' : ''}<div class="lc">${esc(r.c || '')}${r.z ? ' · ' + esc(r.z) : ''}</div></td><td class="ll">${tr('lvl')} ${r.l}${r.pg ? `<div class="lc">P${r.pg}</div>` : ''}</td><td class="ld" style="color:${D.col || '#c9a463'}">${esc(D.name)}${r.T ? ' T' + r.T : ''}${r.t ? `<div class="lc">${tr('Rift')} ${r.t}</div>` : ''}</td></tr>`; }).join('') + '</table></div>';
    }
    el.innerHTML = `<div class="lhead"><h2>${tr('Leaderboard')}</h2><button class="x" data-close>×</button></div>${body}`;
    el.querySelector('[data-close]').onclick = () => { AudioSys.play('click'); this.hide(); };
  },
};
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { LADDER.tick(dt); } catch (e) { } return r; });
gainXP = wrap(gainXP, function (orig, ...a) { const p = G.player, l0 = p && p.level; const r = orig(...a); try { if (p && p.level !== l0) LADDER.push(true); } catch (e) { } return r; });
addEventListener('pagehide', () => { try { LADDER.stop(); } catch (e) { } });
try { UI_ICONS['trophy'] = UI_ICONS['trophy'] || '<path fill="currentColor" d="M128 48h256v48h80v32c0 70-44 118-104 126-18 38-50 62-84 68v58h64v40H172v-40h64v-58c-34-6-66-30-84-68C92 246 48 198 48 128V96h80V48zm-40 88c4 40 26 68 56 78-10-24-16-50-16-78H88zm336 0h-40c0 28-6 54-16 78 30-10 52-38 56-78z"/>'; } catch (e) { }
{ const tb = $('#topbar'), wb = $('#bWorld') || $('#bParty') || $('#bMap'); if (tb && !$('#bLadder')) { const b = document.createElement('button'); b.id = 'bLadder'; b.className = wb ? wb.className : 'tb'; b.textContent = 'Top'; b.title = 'Leaderboard'; b.onclick = e => { e.stopPropagation(); AudioSys.play('click'); LADDER.open ? LADDER.hide() : LADDER.show(); }; if (wb) wb.before(b); else tb.appendChild(b); } }
{ const st = document.createElement('style'); st.textContent = `#bLadder::before{-webkit-mask-image:${typeof iconMask === 'function' ? iconMask('trophy') : 'none'};mask-image:${typeof iconMask === 'function' ? iconMask('trophy') : 'none'}}
.ladder{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:55;width:min(460px,94vw);max-height:84vh;display:flex;flex-direction:column;background:linear-gradient(#241a12,#140e09);border:1px solid #7a5a30;border-radius:8px;box-shadow:0 10px 40px #000c;color:#e8dcc0;font:14px Georgia,serif;padding:10px 12px}
.ladder .lhead{display:flex;align-items:center;justify-content:space-between}.ladder h2{margin:0;font-size:18px;color:var(--gold,#c9a463)}.ladder .x{position:static}
.ladder .lsub{font-size:12px;color:#9a8a70;margin:4px 0 6px}.ladder .lwrap{overflow:auto;-webkit-overflow-scrolling:touch}
.ltab{width:100%;border-collapse:collapse}.ltab td{padding:5px 4px;border-bottom:1px solid #2a2116;vertical-align:top}.ltab .lr{color:#9a8a70;width:22px}.ltab .ll{white-space:nowrap}.ltab .ld{text-align:right;white-space:nowrap;font-size:13px}.ltab .lc{font-size:11px;color:#9a8a70}.ltab tr.me td{background:rgba(201,164,99,.14)}
.ldot{display:inline-block;width:8px;height:8px;border-radius:4px;background:#4ad86a;margin-right:5px;box-shadow:0 0 6px #4ad86a}`; document.head.appendChild(st); }
try { for (const [a, b] of [['Leaderboard', 'Clasament'], ['Top', 'Top'], ['heroes', 'eroi'], ['playing now', 'joacă acum'], ['lvl', 'niv.'], ['Rift', 'Rift'], ['Loading…', 'Se încarcă…'], ['The leaderboard works on the website, with Google sign-in.', 'Clasamentul merge pe site, cu logare Google.'], ['The leaderboard is not switched on yet.', 'Clasamentul nu e încă pornit.'], ['The leaderboard could not be reached.', 'Clasamentul nu poate fi accesat acum.'], ['Sign in with Google on the title screen to appear here.', 'Loghează-te cu Google din ecranul de start ca să apari aici.']]) LANGX.map.set(a, b); } catch (e) { }
window.__LADDER = LADDER;
