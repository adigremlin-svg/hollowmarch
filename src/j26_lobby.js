// v25: a hero lobby (many characters), a separate create screen, tutorial only once, brighter world
// ---------- roster storage: every hero's save, plus deletions so they sync across devices ----------
const ROSTER_KEY = 'hollowmarch_roster_v1';
function rosterGet() { try { const r = JSON.parse(lsGet(ROSTER_KEY) || 'null'); if (r && r.chars) { r.dead = r.dead || {}; return r; } } catch (e) { } return { v: 1, chars: {}, dead: {}, cur: null, tutDone: false }; }
function rosterSet(r) { lsSet(ROSTER_KEY, JSON.stringify(r)); }
const charT = s => { try { return JSON.parse(s).t || 0; } catch (e) { return 0; } };
const newCharId = () => 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function rosterMigrate() { const r = rosterGet(); if (!r.migrated) { const s = lsGet(SAVE_KEY); if (s && charT(s)) { const id = newCharId(); r.chars[id] = s; r.cur = id; r.tutDone = true; } r.migrated = true; rosterSet(r); } return r; }
function rosterMerge(a, b) {
  const out = { v: 1, chars: {}, dead: { ...(a.dead || {}) }, cur: a.cur || b.cur, tutDone: !!(a.tutDone || b.tutDone), migrated: true };
  for (const [id, t] of Object.entries(b.dead || {})) out.dead[id] = Math.max(out.dead[id] || 0, t);
  for (const id of new Set([...Object.keys(a.chars || {}), ...Object.keys(b.chars || {})])) {
    const x = (a.chars || {})[id], y = (b.chars || {})[id], s = !x ? y : !y ? x : charT(y) > charT(x) ? y : x;
    if (s && !(out.dead[id] >= charT(s))) out.chars[id] = s;
  }
  return rosterDedupe(out);
}
// the same hero arriving twice (old single save + roster copy): keep the newest copy
function rosterDedupe(r) { const best = {}; for (const [id, s] of Object.entries(r.chars)) { let k; try { const d = JSON.parse(s); k = [d.seed, d.player.cls, d.player.name].join('|'); } catch (e) { continue; } const o = best[k]; if (!o || charT(s) > charT(r.chars[o]) || (charT(s) === charT(r.chars[o]) && id < o)) best[k] = id; }
  const keep = new Set(Object.values(best)); for (const id of Object.keys(r.chars)) if (!keep.has(id)) delete r.chars[id]; if (r.cur && !r.chars[r.cur]) r.cur = null; return r; }
function rosterList() { const r = rosterGet(); return Object.entries(r.chars).map(([id, s]) => { try { const d = JSON.parse(s); return { id, d, t: d.t || 0 }; } catch (e) { return null; } }).filter(Boolean).sort((a, b) => b.t - a.t); }
function rosterDelete(id) { const r = rosterGet(); delete r.chars[id]; r.dead[id] = Date.now(); if (r.cur === id) r.cur = null; rosterSet(r); if (typeof cloudPush === 'function') cloudPush(true); }
G.charId = null;
saveGame = wrap(saveGame, function (orig, ...a) {
  const p = G.player; if (!p || inTitle || p.hcDead) return orig(...a);
  if (!G.charId) G.charId = newCharId();
  const r0 = orig(...a); const s = lsGet(SAVE_KEY); if (s) { const r = rosterGet(); r.chars[G.charId] = s; r.cur = G.charId; delete r.dead[G.charId]; rosterSet(r); if (typeof cloudPush === 'function') cloudPush(false); } return r0;
});
// hardcore death removes that hero from the lobby too
updateV6 = wrap(updateV6, function (orig, dt) { orig(dt); const p = G.player; if (p && p.hcDead && G.charId) { rosterDelete(G.charId); G.charId = null; } });

// ---------- new hero: tutorial only for the very first one ----------
const CLASS_ROLE = { warden: 'Melee fighter · heavy weapons, war cries, fury', emberwitch: 'Spellcaster · fire, frost and lightning from range', bonebinder: 'Summoner · skeleton squads, golems and curses', tidecaller: 'Hybrid · water magic, sea beasts and a leviathan form' };
startNew = function () {
  if (lobbyMode === 'lobby' && rosterList().length) { if (lobbySel) playHero(lobbySel); return; }
  AudioSys.init(); const name = ($('#hname').value || 'Wanderer').trim().slice(0, 16) || 'Wanderer'; G.seed = Math.floor(Math.random() * 1e9);
  const p = createPlayer(titleSel, name); p.hardcore = !!($('#hcChk') && $('#hcChk').checked); p.season = $('#seasonChk') && $('#seasonChk').checked ? currentSeason().id : null; p.riftKeys = 3; ensureStash(p);
  const r = rosterGet(), first = !r.tutDone; p.tut = first ? 0 : -1; r.tutDone = true; rosterSet(r);
  G.charId = newCharId(); beginGame(p); saveGame();
  if (first) setTimeout(() => toast('Speak with Elder Corvin by the fire. Press ? for controls.', '#c9a463'), 2800); else setTimeout(() => toast(`${p.name} arrives in Cinderwatch.`, '#c9a463'), 1200);
};
function playHero(id) {
  const r = rosterGet(), s = r.chars[id]; if (!s) return; let d; try { d = JSON.parse(s); } catch (e) { return; }
  AudioSys.init(); lsSet(SAVE_KEY, s); hotData = { save: s }; G.charId = id; r.cur = id; rosterSet(r); loadGame(d);
}

// ---------- lobby and create screens (inside the title screen) ----------
let lobbySel = null, lobbyMode = 'lobby', delArmId = null;
function renderLobby() {
  const t = $('#title'); if (!t) return; let L = $('#lobby');
  if (!L) { L = document.createElement('div'); L.id = 'lobby'; const col = t.querySelectorAll('.tcol')[1]; col.insertBefore(L, col.firstChild);
    const back = document.createElement('button'); back.className = 'btn'; back.id = 'bBackLobby'; back.textContent = '← Back to your heroes'; back.onclick = () => { AudioSys.play('click'); setLobbyMode('lobby'); }; col.insertBefore(back, $('#cards'));
    const det = document.createElement('div'); det.id = 'cdetail'; $('#cards').after(det); }
  const list = rosterList(); if (!list.length) { setLobbyMode('create'); return; }
  if (!lobbySel || !list.some(h => h.id === lobbySel)) { const r = rosterGet(); lobbySel = list.some(h => h.id === r.cur) ? r.cur : list[0].id; }
  L.innerHTML = '';
  const h = document.createElement('h2'); h.textContent = 'Your heroes'; L.appendChild(h);
  const box = document.createElement('div'); box.className = 'lrows'; L.appendChild(box);
  for (const { id, d } of list) { const P = d.player || {}, C = CLASSES[P.cls]; if (!C) continue;
    const row = document.createElement('div'); row.className = 'lrow' + (id === lobbySel ? ' sel' : ''); row.dataset.id = id;
    const ic = document.createElement('div'); ic.className = 'lic'; const sig = Object.keys(SKILLS).find(k => SKILLS[k].cls === P.cls && SKILLS[k].row === 0 && SKILLS[k].type === 'active'); if (sig) ic.style.backgroundImage = `url("${skillIconURL(sig)}")`;
    const tx = document.createElement('div'); tx.className = 'ltx'; const nm = document.createElement('b'); nm.textContent = P.name || 'Hero'; const sb = document.createElement('span');
    sb.textContent = `Level ${P.level || 1}${P.paragon ? ' (Paragon ' + P.paragon + ')' : ''} ${C.name}${P.hardcore ? ' · Hardcore' : ''}${P.season ? ' · Seasonal' : ''}`; tx.append(nm, sb);
    row.append(ic, tx); row.onclick = () => { AudioSys.init(); AudioSys.play('click'); lobbySel = id; delArmId = null; renderLobby(); }; row.ondblclick = () => playHero(id); box.appendChild(row); }
  const acts = document.createElement('div'); acts.className = 'lacts';
  const play = document.createElement('button'); play.className = 'btn lplay'; play.textContent = 'Play'; play.onclick = () => playHero(lobbySel);
  const del = document.createElement('button'); del.className = 'btn ldel'; del.textContent = delArmId === lobbySel ? 'Tap again to delete' : 'Delete'; if (delArmId === lobbySel) del.classList.add('arm');
  del.onclick = () => { AudioSys.play('click'); if (delArmId !== lobbySel) { delArmId = lobbySel; renderLobby(); setTimeout(() => { if (delArmId) { delArmId = null; if (lobbyMode === 'lobby' && inTitle) renderLobby(); } }, 3000); return; } rosterDelete(lobbySel); delArmId = null; lobbySel = null; toast('Hero deleted.'); renderLobby(); };
  const mk = document.createElement('button'); mk.className = 'btn lnew'; mk.textContent = '+ Create a new hero'; mk.onclick = () => { AudioSys.init(); AudioSys.play('click'); setLobbyMode('create'); };
  acts.append(play, mk, del); L.appendChild(acts);
  setLobbyMode('lobby', true);
}
function renderClassDetail() {
  const el = $('#cdetail'); if (!el) return; const C = CLASSES[titleSel]; if (!C) return; el.innerHTML = '';
  const h = document.createElement('h3'); h.textContent = C.name; const role = document.createElement('div'); role.className = 'crole'; role.textContent = CLASS_ROLE[titleSel] || '';
  const p = document.createElement('p'); p.textContent = C.blurb;
  const sk = document.createElement('div'); sk.className = 'csk'; for (const id of Object.keys(SKILLS).filter(k => SKILLS[k].cls === titleSel && SKILLS[k].row === 0)) { const s = document.createElement('span'); s.style.backgroundImage = `url("${skillIconURL(id)}")`; s.title = SKILLS[id].name; const n = document.createElement('i'); n.textContent = SKILLS[id].name; s.appendChild(n); sk.appendChild(s); }
  const more = document.createElement('div'); more.className = 'cmore'; more.textContent = `${Object.values(SKILLS).filter(s => s.cls === titleSel).length} skills in 3 branches`;
  el.append(h, role, p, sk, more);
}
function setLobbyMode(m, quiet) {
  lobbyMode = m; document.body.classList.toggle('lobby', m === 'lobby'); document.body.classList.toggle('creating', m === 'create');
  const b = $('#bBackLobby'); if (b) b.hidden = !rosterList().length;
  if (m === 'create') { const cards = $('#cards'); cards.querySelectorAll('.card').forEach(c => { c.addEventListener('click', renderClassDetail); }); renderClassDetail(); const nm = $('#hname'); if (nm && (!nm.value || nm.value === 'Maren')) nm.value = pick(['Maren', 'Ilse', 'Corwin', 'Aldo', 'Vesna', 'Toma', 'Rhea', 'Bran']); }
  if (!quiet && m === 'lobby') renderLobby();
}
showTitle = wrap(showTitle, function (orig, ...a) { const r = orig(...a); $('#cont').innerHTML = ''; rosterMigrate(); lobbySel = null; delArmId = null; renderLobby(); return r; });
// leaving a hero from the menu ("Abandon hero") also removes them from the lobby
{ const b = $('#mNew'); if (b) b.addEventListener('click', () => { setTimeout(() => { if (!G.player && G.charId) { rosterDelete(G.charId); G.charId = null; renderLobby(); } }, 0); }); }

// ---------- styles ----------
{ const st = document.createElement('style'); st.textContent = `
body.lobby #cards,body.lobby .tform,body.lobby .hcl,body.lobby #cont,body.lobby #cdetail,body.lobby #bBackLobby{display:none!important}
body.creating #lobby{display:none}
#lobby{width:min(560px,94vw);margin:0 auto;background:rgba(12,9,6,.78);border:1px solid #6a5232;border-radius:10px;padding:14px 16px;box-shadow:0 8px 30px rgba(0,0,0,.6)}
#lobby h2{margin:0 0 10px;font:700 20px Cinzel,Georgia,serif;color:var(--gold);text-align:center}
.lrows{display:flex;flex-direction:column;gap:6px;max-height:min(46vh,330px);overflow:auto}
.lrow{display:flex;align-items:center;gap:12px;padding:8px 10px;border:1px solid #3e3020;border-radius:8px;background:rgba(30,22,14,.7);cursor:pointer}
.lrow:hover{border-color:#8a6a40}.lrow.sel{border-color:var(--gold);background:rgba(70,50,24,.7);box-shadow:0 0 10px rgba(255,190,90,.25)}
.lic{width:44px;height:44px;flex:0 0 44px;border-radius:6px;background:#000 center/cover}
.ltx{display:flex;flex-direction:column;min-width:0}.ltx b{font:700 17px Georgia,serif;color:#f0dcb0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ltx span{font-size:13px;color:#bfae92}
.lacts{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}.lacts .btn{padding:10px 14px;font-size:15px}
.lplay{flex:1 1 140px;background:linear-gradient(#8a6424,#4a3210)!important;color:#fff3d0!important;font-size:18px!important}
.lnew{flex:1 1 160px}.ldel{flex:0 0 auto;color:#e09080!important}.ldel.arm{background:#6a1a10!important;color:#fff!important}
#bBackLobby{display:block;margin:0 auto 8px;padding:6px 12px;font-size:13px}
#cdetail{width:min(640px,94vw);margin:8px auto;background:rgba(12,9,6,.78);border:1px solid #6a5232;border-radius:10px;padding:10px 14px;text-align:left}
#cdetail h3{margin:0;font:700 18px Cinzel,Georgia,serif;color:var(--gold)}#cdetail .crole{font-size:13px;color:#e0c890;margin:2px 0 4px}#cdetail p{margin:0 0 6px;font-size:14px;color:#d8c8a8}
.csk{display:flex;gap:10px;flex-wrap:wrap}.csk span{display:flex;align-items:center;gap:6px;padding-left:34px;min-height:30px;background:no-repeat left center/28px 28px;font-size:13px;color:#cdb88e}.csk i{font-style:normal}
#cdetail .cmore{font-size:12px;color:#9a8a70;margin-top:4px}
body.creating #cards .card p,body.creating #cards .card .sk{display:none}
body.creating #cards .card{padding:8px 12px;min-width:0}
@media (max-height:520px){#lobby{padding:8px 12px}.lrows{max-height:44vh}.lrow{padding:5px 8px}.lic{width:34px;height:34px;flex-basis:34px}#cdetail p{font-size:12px;margin:2px 0}#cdetail{padding:6px 10px;margin:4px auto}.csk span{min-height:24px;background-size:22px 22px;padding-left:26px;font-size:12px}body.creating #title .sub{display:none}body.creating #title h1{font-size:24px}}html.rot .lrow{padding:5px 8px}html.rot .lic{width:34px;height:34px;flex-basis:34px}html.rot #cdetail p{font-size:12px;margin:2px 0}html.rot #cdetail{padding:6px 10px;margin:4px auto}html.rot .csk span{min-height:24px;background-size:22px 22px;padding-left:26px;font-size:12px}html.rot body.creating #title .sub{display:none}html.rot body.creating #title h1{font-size:24px}
`; document.head.appendChild(st); }

// ---------- a brighter world (Display > Brightness) ----------
let BRIGHT = 60; try { const v = lsGet('hollowmarch_bright'); if (v !== null && v !== '') BRIGHT = Math.max(0, Math.min(100, +v)); } catch (e) { }
function applyBright() { if (!G.zone || typeof hemi === 'undefined') return; applyZoneLighting(G.zone.id); }
applyZoneLighting = wrap(applyZoneLighting, function (orig, id) { orig(id); const b = BRIGHT / 100;
  hemi.intensity *= 1 + 1.1 * b; sun.intensity *= 1 + 0.7 * b; scene.fog.density *= 1 - 0.45 * b; playerLight.distance *= 1 + 0.3 * b; renderer.toneMappingExposure = 1.15 * (1 + 0.3 * b);
  const bg = new THREE.Color(scene.background); bg.lerp(new THREE.Color(0x2a2c34), 0.25 * b); scene.background.copy(bg); scene.fog.color.lerp(new THREE.Color(0x2a2c34), 0.25 * b); });
boot = wrap(boot, async function (orig, data) { const r = await orig(data);
  try { const sec = [...document.querySelectorAll('#menu .msec')].find(s => s.querySelector('h3')?.textContent === 'Display');
    if (sec && !$('#brightR')) { const l = document.createElement('label'); l.className = 'vol'; l.innerHTML = `Brightness <input type="range" id="brightR" min="0" max="100" value="${BRIGHT}">`; sec.insertBefore(l, sec.children[1] || null);
      l.querySelector('input').oninput = e => { BRIGHT = +e.target.value; lsSet('hollowmarch_bright', String(BRIGHT)); applyBright(); }; } } catch (e) { console.warn('bright', e); }
  return r; });
