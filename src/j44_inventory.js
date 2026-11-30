// ===================== v42: roomier pack, slimmer items, nicer item tiles, bigger exit button =====================
// The pack grows from 10x4 to 12x6 and each stash tab from 10x8 to 12x10 (INV_W/STASH_W in j6_items.js).
// Items take less room: one-handed swords, axes and maces 1x3, two-handed weapons 1x4, shields 2x2, belts 2x1.
// Old saves keep their positions: every item only got smaller, so nothing can overlap.
const ORIG_SIZE = {};
for (const k in BASES) { const B = BASES[k]; if (!B.slot || B.slot === 'potion' || B.slot === 'misc' || B.charm) continue; ORIG_SIZE[k] = [B.w, B.h];
  if (B.slot === 'weapon' && B.twoH) { B.w = 1; B.h = 4; }
  else if (B.slot === 'weapon' && B.h >= 3) { B.w = 1; B.h = 3; }
  else if (B.slot === 'shield') { B.w = 2; B.h = 2; }
  else if (B.slot === 'belt') { B.w = 2; B.h = 1; } }
// the classic drawings were made for the old sizes: draw them on their old canvas and let the tile scale them
itemIconURL = wrap(itemIconURL, function (orig, it) {
  const B = it && BASES[it.base], o = B && ORIG_SIZE[it.base]; let on = true; try { on = localStorage.getItem('hollowmarch_gicons') !== '0'; } catch (e) { }
  if (!o || (on && IA.pick(it))) return orig(it);
  const w = B.w, h = B.h; B.w = o[0]; B.h = o[1]; try { return orig(it); } finally { B.w = w; B.h = h; } });
{ const st = document.createElement('style'); st.textContent = `
.grid{background-color:#0a0806;background-image:linear-gradient(#251d14 1px,transparent 1px),linear-gradient(90deg,#251d14 1px,transparent 1px);box-shadow:inset 0 0 18px #000c;border-color:#4a3a24;border-radius:3px}
.it{border-radius:3px;background:radial-gradient(ellipse at 50% 45%,rgba(120,110,90,.16),rgba(0,0,0,.25) 75%);box-shadow:inset 0 0 0 1px rgba(150,130,100,.22)}
.it img{object-fit:contain;filter:drop-shadow(0 1px 1px #000)}
.it.magic{background:radial-gradient(ellipse at 50% 45%,rgba(90,110,255,.32),rgba(20,24,70,.35) 78%);box-shadow:inset 0 0 0 1px rgba(110,130,255,.55)}
.it.rare{background:radial-gradient(ellipse at 50% 45%,rgba(240,210,60,.28),rgba(60,50,10,.35) 78%);box-shadow:inset 0 0 0 1px rgba(240,210,70,.55)}
.it.unique{background:radial-gradient(ellipse at 50% 45%,rgba(240,160,50,.32),rgba(70,40,10,.4) 78%);box-shadow:inset 0 0 0 1px rgba(240,170,70,.7),inset 0 0 8px rgba(240,160,50,.25)}
.it.set{background:radial-gradient(ellipse at 50% 45%,rgba(70,230,70,.3),rgba(10,60,10,.38) 78%);box-shadow:inset 0 0 0 1px rgba(80,230,80,.6),inset 0 0 8px rgba(70,230,70,.2)}
.it.rune{background:radial-gradient(ellipse at 50% 45%,rgba(240,130,30,.28),rgba(60,30,5,.35) 78%);box-shadow:inset 0 0 0 1px rgba(240,140,40,.5)}
.it.unmet{background:radial-gradient(ellipse at 50% 45%,rgba(200,30,30,.35),rgba(60,5,5,.45) 78%)!important;box-shadow:inset 0 0 0 1px rgba(230,50,50,.7)!important}
.it:hover{outline:none;box-shadow:inset 0 0 0 1px var(--gold),0 0 6px rgba(201,164,99,.6)}
.eq{border-radius:4px;background:radial-gradient(ellipse at 50% 45%,#1a140e,#0a0806 80%);box-shadow:inset 0 0 10px #000}
.eq img{object-fit:contain;filter:drop-shadow(0 1px 1px #000)}
#held img{object-fit:contain}
#pInv.panel,#pStash.panel{width:388px}
.macts .btn{min-height:44px;font-size:15px}
#mQuit{border-color:#a0402a;color:#ffcf9a;background:linear-gradient(#4a1c12,#2a0e08)}
body.touch .macts .btn,html.rot .macts .btn{min-height:56px;font-size:17px}
body.touch #mQuit,html.rot #mQuit{font-size:18px}
#mQuit::before{transform:scale(1.25)}
`; document.head.appendChild(st); }
// the menu's exit button reads simply "Exit" (it still saves first)
try { const q = $('#mQuit'); if (q) q.textContent = 'Save and exit'; LANGX.map.set('Save and exit', 'Salvează și ieși'); } catch (e) { }
window.__INV = { ORIG_SIZE };
