// ===================== v45: quality of life (sort pack/stash, sell junk in one tap) =====================
const QOL = {
  ORDER: { weapon: 0, shield: 1, head: 2, torso: 3, gloves: 4, boots: 5, belt: 6, amulet: 7, ring: 8 },
  rank(it) { const B = BASES[it.base]; if (it.charm || B.charm) return 20; if (it.rune || B.slot === 'rune') return 30; if (it.shard || B.slot === 'shard') return 31;
    if (B.slot === 'potion') return 40; if (B.slot === 'scroll') return 41; if (B.slot === 'key') return 42; const o = QOL.ORDER[B.slot]; return o !== undefined ? o : 50; },
  sort(grid) {
    const old = grid.items.slice(), list = old.map(e => e.it);
    list.sort((a, b) => QOL.rank(a) - QOL.rank(b) || BASES[b.base].h * BASES[b.base].w - BASES[a.base].h * BASES[a.base].w || (a.base < b.base ? -1 : a.base > b.base ? 1 : 0));
    grid.items = []; for (const it of list) if (!grid.autoAdd(it)) { grid.items = old; return false; } return true; },
  junk(it) { const B = BASES[it.base]; return (it.rarity === 'normal' || it.rarity === 'magic') && QOL.ORDER[B.slot] !== undefined && !it.rw && !it.tier && !it.eg && !(it.socketed && it.socketed.length) && !it.charm; },
};
function qolSortBtn(el, grid, label) { const g = el.querySelector('.grid'); if (!g || el.querySelector('.qsort')) return;
  const b = document.createElement('button'); b.className = 'btn qsort'; b.textContent = label; b.onclick = e => { e.stopPropagation(); if (G.held) return; AudioSys.play('click'); if (QOL.sort(grid)) { UI.dirty = true; UI.refreshOpen(); } else toast('Could not sort: the pack is too full.', '#d77'); };
  b.addEventListener('mousedown', e => e.stopPropagation()); b.addEventListener('touchstart', e => e.stopPropagation(), { passive: true }); return b; }
UI.renderInv = wrap(UI.renderInv, function (orig, ...a) { const r = orig.apply(this, a); const el = $('#pInv'), gold = el && el.querySelector('.gold'); const b = el && qolSortBtn(el, G.player.inv, 'Sort');
  if (b && gold) { gold.insertBefore(b, gold.firstChild); } return r; });
UI.renderStash = wrap(UI.renderStash, function (orig, ...a) { const r = orig.apply(this, a); const el = $('#pStash'); const b = el && qolSortBtn(el, G.player.stash, 'Sort tab'); if (b) { const g = el.querySelector('.grid'); b.style.marginTop = '8px'; g.after(b); } return r; });
UI.renderVendor = wrap(UI.renderVendor, function (orig, ...a) { const r = orig.apply(this, a); const el = $('#pVendor'), p = G.player; if (!el || !this.vendorStock || this.vendorKind === 'gamble') return r;
  const junk = p.inv.items.filter(e => QOL.junk(e.it)); if (!junk.length) return r; const total = junk.reduce((s, e) => s + this.price(e.it, false), 0);
  const b = document.createElement('button'); b.className = 'btn qsell'; b.textContent = LANGX.tr('Sell common and magic gear') + ` (${junk.length}, ${total}g)`;
  b.onclick = e => { e.stopPropagation(); if (G.held) return; if (!b.dataset.arm) { b.dataset.arm = 1; b.textContent = LANGX.tr('Tap again to sell') + ` ${junk.length}`; b.style.borderColor = '#c33'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = LANGX.tr('Sell common and magic gear') + ` (${junk.length}, ${total}g)`; b.style.borderColor = ''; } }, 3000); return; }
    let g = 0, n = 0; for (const j of p.inv.items.filter(e => QOL.junk(e.it))) { const v = this.price(j.it, false); p.inv.remove(j.it); p.gold += v; g += v; n++; if (this.vendorKind === 'smith') this.vendorStock.autoAdd(j.it); }
    AudioSys.play('gold'); toast(LANGX.tr('Sold') + ` ${n} · +${g} ` + LANGX.tr('gold'), '#e8c860'); this.dirty = true; this.refreshOpen(); };
  b.addEventListener('mousedown', e => e.stopPropagation()); const row = el.querySelector('.grid').nextElementSibling; (row || el).appendChild(b); return r; });
{ const st = document.createElement('style'); st.textContent = `.qsort{min-height:34px;padding:0 14px;font-size:13px} #pInv .gold{align-items:center;gap:10px} #pInv .gold .qsort+span{margin-left:auto} .qsell{min-height:38px;padding:0 12px;font-size:13px} body.touch .qsort,body.touch .qsell{min-height:44px}`; document.head.appendChild(st); }
try { for (const [a, b] of [['Sort', 'Sortează'], ['Sort tab', 'Sortează fila'], ['Could not sort: the pack is too full.', 'Nu se poate sorta: rucsacul e prea plin.'], ['Sell common and magic gear', 'Vinde echipamentul comun și magic'], ['Tap again to sell', 'Apasă din nou ca să vinzi'], ['Sold', 'Vândut'], ['gold', 'aur']]) LANGX.map.set(a, b); } catch (e) { }
window.__QOL = QOL;
// Romanian: strings the v45 check found still in English
try { RO_PAT.unshift([/^Achievement: (.+) \(\+([\d,.]+) gold\)$/, 'Realizare: $1 (+$2 aur)']);
  for (const [a, b] of [
    ['• 3 gems of one kind and grade → 1 gem of the next grade', '• 3 pietre de același fel și grad → 1 piatră de gradul următor'],
    ['• 3 runes of one kind → the next rune (Ashe → Vyrn → Quel → Morr → Skarn → Velk → Drath)', '• 3 rune de același fel → runa următoare (Ashe → Vyrn → Quel → Morr → Skarn → Velk → Drath)'],
    ['• 1 magic item + any gem → reroll its magic properties', '• 1 item magic + orice piatră → reface proprietățile magice'],
    ['• 1 rare item + any 3 gems → reroll its rare properties', '• 1 item rar + oricare 3 pietre → reface proprietățile rare'],
    ['• 1 plain socketable item + any 2 runes → the most sockets that item can hold', '• 1 item simplu cu socluri + oricare 2 rune → numărul maxim de socluri'],
    ['• Sigil Fragments of Thorns, Glass and Ash → the Hollow Sigil', '• Fragmentele de sigiliu (Spini, Sticlă, Cenușă) → Hollow Sigil'],
    ['• 3 rift maps of one tier → a map of the next tier', '• 3 hărți de rift de același nivel → o hartă de nivelul următor'],
    ['• 3 magic charms of one size → a charm one size larger', '• 3 talismane magice de aceeași mărime → un talisman mai mare'],
    ['• A unique item + any rune → keeps its legendary power as an echo (wear up to 2 echoes)', '• Un item unique + orice rună → păstrează puterea legendară ca ecou (poți purta 2 ecouri)'],
    ['Click to buy. Drop or Ctrl-click an item here to sell.', 'Apasă ca să cumperi. Lasă sau Ctrl-click pe un item aici ca să-l vinzi.']]) LANGX.map.set(a, b); } catch (e) { }
