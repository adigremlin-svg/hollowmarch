// ===================== v39: error reports =====================
// Script errors are kept in a small local log (Menu > "Error log") and, on the website, sent once each to the
// Firestore collection "errors" (create-only, nobody can read them back from the game). No personal data: the message,
// where it happened in the code, the game version, zone, class, level and a short device description.
const HM_VERSION = 'v107';
const ERRLOG = {
  list: (() => { try { return JSON.parse(lsGet('hollowmarch_errlog') || '[]'); } catch (e) { return []; } })(), seen: new Set(), sent: 0,
  dev() { const u = navigator.userAgent; return (/Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iOS' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : 'Other') + ' ' + ((u.match(/(Chrome|Firefox|Safari|Edg)\/\d+/) || [''])[0]) + ' ' + innerWidth + 'x' + innerHeight; },
  add(msg, stack) {
    msg = String(msg || 'error').slice(0, 300); if (/ResizeObserver|Script error\.?$|GL Driver/.test(msg)) return; const key = msg + '|' + String(stack || '').split('\n')[1]; if (this.seen.has(key)) return; this.seen.add(key);
    const p = typeof G !== 'undefined' && G.player, e = { msg, stack: String(stack || '').split('\n').slice(0, 6).join('\n').replace(/https?:\/\/[^\s)]+\/(index\.html)?/g, '').slice(0, 1200), v: HM_VERSION, zone: (typeof G !== 'undefined' && G.zone && G.zone.id) || '', cls: (p && p.cls) || '', lvl: (p && p.level) || 0, dev: this.dev(), at: Date.now() };
    this.list.unshift(e); this.list = this.list.slice(0, 20); try { lsSet('hollowmarch_errlog', JSON.stringify(this.list)); } catch (er) { }
    this.send(e);
  },
  async send(e) {
    if (this.sent >= 5 || !window.HM_FIREBASE || typeof GSIGN === 'undefined' || !GSIGN.fb) return; this.sent++;
    try { const { fs, db } = GSIGN.fb; await fs.addDoc(fs.collection(db, 'errors'), e); } catch (er) { }
  },
};
addEventListener('error', ev => { try { ERRLOG.add(ev.message, ev.error && ev.error.stack); } catch (e) { } });
addEventListener('unhandledrejection', ev => { try { const r = ev.reason; ERRLOG.add('Promise: ' + ((r && r.message) || r), r && r.stack); } catch (e) { } });
// console.warn from our own try/catch guards is also worth knowing about
{ const w = console.warn.bind(console); console.warn = (...a) => { w(...a); try { const err = a.find(x => x instanceof Error); if (typeof a[0] === 'string' && err && !/post-processing unavailable|google sign-in|kk |leaderboard/.test(a[0])) ERRLOG.add(a[0] + ': ' + err.message, err.stack); } catch (e) { } }; }
{ const prev = assetMenuHTML; assetMenuHTML = function () { return prev() + `<div style="font-size:12px;color:var(--dim);margin-top:6px">Version ${HM_VERSION} · <a href="#" id="errLogLink" style="color:#c9a463">Error log (${ERRLOG.list.length})</a></div>`; };
  document.addEventListener('click', e => { if (!e.target || e.target.id !== 'errLogLink') return; e.preventDefault(); const L = ERRLOG.list;
    const txt = L.length ? L.map(x => `[${new Date(x.at).toISOString().slice(0, 16)}] ${x.v} ${x.zone} ${x.cls} L${x.lvl} ${x.dev}\n${x.msg}\n${x.stack}`).join('\n\n') : 'No errors recorded.';
    try { navigator.clipboard && navigator.clipboard.writeText(txt); } catch (er) { } toast(L.length ? `${L.length} error(s) copied to the clipboard. Paste them to Claude.` : 'No errors recorded.', '#c9a463'); }); }
window.__ERR = ERRLOG;
