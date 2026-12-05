// ===================== v97: one hero list per Google account =====================
// Before, the device kept a single hero list and merged it into whichever account signed in, so two Google accounts
// on the same phone ended up sharing heroes. Now every account has its own list on the device (hollowmarch_roster_v1@uid),
// signed-out play has the old list, and heroes that the leaderboard shows belong to another account are dropped.
const ACCT = { BASE: 'hollowmarch_roster_v1', uid: null, checked: new Set(), log: [] };
ACCT.key = uid => uid ? ACCT.BASE + '@' + uid : ACCT.BASE;
rosterMerge = wrap(rosterMerge, function (orig, a, b) { const r = orig(a, b); r.own = { ...((b && b.own) || {}), ...((a && a.own) || {}) }; for (const id of Object.keys(r.own)) if (!r.chars[id]) delete r.own[id]; return r; });
// tag who made each hero (account uid, or 'guest' when signed out)
saveGame = wrap(saveGame, function (orig, ...a) { const r0 = orig(...a); try { if (G.charId && !inTitle) { const r = rosterGet(); if (r.chars[G.charId]) { r.own = r.own || {}; if (!r.own[G.charId]) { r.own[G.charId] = ACCT.uid || 'guest'; rosterSet(r); } } } } catch (e) { } return r0; });
function acctSwitch(uid) {
  uid = uid || null; if (ACCT.uid === uid && ROSTER_KEY === ACCT.key(uid)) return;
  if (G.player && !inTitle && G.charId) { try { saveGame(); } catch (e) { } }
  ACCT.uid = uid; ROSTER_KEY = ACCT.key(uid);
  if (uid && !lsGet(ROSTER_KEY)) { const g = (() => { try { return JSON.parse(lsGet(ACCT.BASE) || 'null'); } catch (e) { return null; } })(); rosterSet({ v: 1, chars: {}, dead: {}, own: {}, cur: null, tutDone: !!(g && g.tutDone), migrated: true }); }
  if (inTitle && typeof renderLobby === 'function') renderLobby();
}
renderGoogleBar = wrap(renderGoogleBar, function (orig, ...a) { try { acctSwitch(GSIGN.user && GSIGN.user.uid); } catch (e) { console.warn('acct', e); } return orig(...a); });
// who does a hero belong to, by the leaderboard docs rifts/{uid}_{seed}: 'me', 'other' or 'unknown'
async function acctOwner(uid, s) {
  let d; try { d = JSON.parse(s); } catch (e) { return 'unknown'; } const seed = d.seed || 0, name = String((d.player && d.player.name) || 'Wanderer').slice(0, 16);
  const { fs, db } = GSIGN.fb;
  try { const mine = await fs.getDoc(fs.doc(db, 'rifts', uid + '_' + seed)); if (mine.exists()) return 'me';
    const q = await fs.getDocs(fs.query(fs.collection(db, 'rifts'), fs.where('n', '==', name), fs.limit(30)));
    return q.docs.some(x => x.id.endsWith('_' + seed) && x.id !== uid + '_' + seed) ? 'other' : 'unknown'; } catch (e) { return 'unknown'; }
}
cloudAttach = wrap(cloudAttach, async function (orig, ref) {
  const r = await orig(ref); const uid = GSIGN && GSIGN.user && GSIGN.user.uid; if (!uid || ACCT.uid !== uid || !GSIGN.fb) return r;
  try {
    let mine = rosterGet(); mine.own = mine.own || {}; let changed = false;
    const keyOf = s => { try { const d = JSON.parse(s); return [d.seed, d.player.cls, d.player.name].join('|'); } catch (e) { return ''; } };
    // 1. heroes in this account that the leaderboard places only on another account move out (checked once each)
    for (const [id, s] of Object.entries(mine.chars)) {
      if (mine.own[id] === uid || mine.own[id] === 'guest' || ACCT.checked.has(uid + id) || id === G.charId) continue; ACCT.checked.add(uid + id);
      const o = await acctOwner(uid, s); ACCT.log.push([id, o]);
      if (o === 'other') { delete mine.chars[id]; delete mine.own[id]; mine.dead[id] = Date.now(); if (mine.cur === id) mine.cur = null; changed = true; }
      else { mine.own[id] = uid; changed = true; }
    }
    // 2. heroes made while signed out on this device join the account (once); heroes this account already has leave the guest list
    let guest; try { guest = JSON.parse(lsGet(ACCT.BASE) || 'null'); } catch (e) { guest = null; }
    if (guest && guest.chars) { guest.own = guest.own || {}; const have = new Set(Object.values(mine.chars).map(keyOf)); let gch = false;
      for (const [id, s] of Object.entries(guest.chars)) {
        if (mine.chars[id] || have.has(keyOf(s))) { delete guest.chars[id]; delete guest.own[id]; gch = true; continue; }
        if (mine.dead[id]) continue;
        const tag = guest.own[id]; const o = tag === 'guest' ? 'me' : tag ? (tag === uid ? 'me' : 'other') : await acctOwner(uid, s);
        if (o !== 'other') { mine.chars[id] = s; mine.own[id] = uid; delete guest.chars[id]; delete guest.own[id]; changed = true; gch = true; }
      }
      if (gch) { if (guest.cur && !guest.chars[guest.cur]) guest.cur = null; lsSet(ACCT.BASE, JSON.stringify(guest)); } }
    if (changed && ROSTER_KEY === ACCT.key(uid)) { rosterSet(mine); if (inTitle) renderLobby(); cloudPush(true); }
  } catch (e) { console.warn('acct split', e); }
  return r;
});
try { Object.assign(RO_EXACT || {}, {}); LANGX.map.set('Heroes on this account', 'Eroii acestui cont'); } catch (e) { }
window.__ACCT = { ACCT, acctSwitch, acctOwner, GSIGN, rosterGet, gzB64, rg: () => renderGoogleBar(), attach: ref => cloudAttach(ref), key: () => ROSTER_KEY };
