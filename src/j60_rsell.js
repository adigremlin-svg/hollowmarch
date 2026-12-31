// ===================== v62: right-click to sell =====================
// With a shop open on a PC, right-clicking an item in your pack sells it at once. Set items, legendaries, runewords
// and Ancient/Primal gear ask first, in a small in-game box (Sell / Keep).
function sellNeedsAsk(it) { return !!(it && (it.rarity === 'set' || it.rarity === 'unique' || it.rw || it.tier)); }
function rightSell(it, grid) {
  if (!it || G.held) return; const doSell = () => { if (!grid.items.some(e => e.it === it)) return; grid.remove(it); UI.setHeld(it); UI.sell(); UI.dirty = true; UI.hideTip && UI.hideTip(); };
  if (!sellNeedsAsk(it)) return doSell();
  let box = $('#sellAsk'); if (box) box.remove(); box = document.createElement('div'); box.id = 'sellAsk'; box.className = 'sellask';
  const col = itemColor(it), v = UI.price(it, false);
  const ro = LANG.cur === 'ro', nm = `<b style="color:${col}">${esc(itemName(it))}</b>`;
  box.innerHTML = `<div class="q">${ro ? `Vinzi ${nm} pentru ${v} aur?` : `Sell ${nm} for ${v} gold?`}</div><div class="b"><button class="btn" data-a="y">Sell</button><button class="btn" data-a="n">Keep</button></div>`;
  ['mousedown', 'touchstart', 'pointerdown', 'contextmenu'].forEach(t => box.addEventListener(t, e => { e.stopPropagation(); if (t === 'contextmenu') e.preventDefault(); }, { passive: false }));
  box.querySelector('[data-a="y"]').onclick = () => { box.remove(); doSell(); }; box.querySelector('[data-a="n"]').onclick = () => { box.remove(); AudioSys.play('click'); };
  document.body.appendChild(box); AudioSys.play('click');
}
addEventListener('keydown', e => { const b = $('#sellAsk'); if (!b) return; if (e.key === 'Enter') { e.preventDefault(); b.querySelector('[data-a="y"]').click(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); b.remove(); } }, true);
// close the question when the shop closes
setInterval(() => { const b = $('#sellAsk'); if (b && !(UI.open_ && UI.open_.vendor)) b.remove(); }, 300);
itemTipHTML = wrap(itemTipHTML, function (orig, it, ctx = {}) { let h = orig(it, ctx); if (ctx && ctx.sell && !(typeof TOUCH !== 'undefined' && TOUCH.on)) h += `<div class="g">Right-click to sell${sellNeedsAsk(it) ? ' (asks first)' : ''}</div>`; return h; });
{ const st = document.createElement('style'); st.textContent = '.sellask{position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:60;background:linear-gradient(#2a2016,#18120c);border:1px solid #8a6a3a;border-radius:8px;padding:14px 18px;color:#e8dcc0;font:15px Grenze,Georgia,serif;box-shadow:0 8px 30px #000a;text-align:center;max-width:90vw}.sellask .b{display:flex;gap:10px;justify-content:center;margin-top:12px}.sellask .btn{min-width:90px}'; document.head.appendChild(st); }
Object.assign(RO_EXACT, { 'Sell': 'Vinde', 'Keep': 'Păstrează', 'Right-click to sell': 'Click dreapta pentru vânzare', 'Right-click to sell (asks first)': 'Click dreapta pentru vânzare (întreabă înainte)' });
window.__RSELL = { rightSell, sellNeedsAsk };
