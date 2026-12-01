// ===================== v61: choose what the Cinderkit picks up =====================
// Menu > Pet: tick what the pet may fetch (gold, each kind of potion, scrolls and keys, runes, gems, charms,
// special finds, and gear by rarity). Saved per device. Defaults match the old behaviour (gold, potions, scrolls, keys).
const PETL = {
  OPTS: [['gold', 'Gold'], ['hpot', 'Healing potions'], ['mpot', 'Mana potions'], ['rpot', 'Rejuvenation potions'], ['scroll', 'Rift Scrolls and keys'],
    ['rune', 'Runes'], ['gem', 'Gems'], ['charm', 'Charms'], ['special', 'Lore pages, rift maps, sigil fragments'],
    ['normal', 'Plain gear'], ['magic', 'Magic gear'], ['rare', 'Rare gear'], ['set', 'Set items'], ['unique', 'Legendary items']],
  DEF: { gold: 1, hpot: 1, mpot: 1, rpot: 1, scroll: 1 },
  v: null,
  load() { if (this.v) return this.v; let s = null; try { s = JSON.parse(lsGet('hollowmarch_petloot') || 'null'); } catch (e) { } this.v = Object.assign({}, this.DEF, s || {}); return this.v; },
  set(k, on) { this.load()[k] = on ? 1 : 0; lsSet('hollowmarch_petloot', JSON.stringify(this.v)); for (const L of (G.zone && G.zone.loot) || []) L.petSkip = false; if (G.pet) G.pet.target = null; },
  kind(L) {
    if (L.gold) return 'gold'; const it = L.it; if (!it) return null; const B = BASES[it.base] || {};
    if (B.slot === 'potion') return /^hpot/.test(it.base) ? 'hpot' : /^mpot/.test(it.base) ? 'mpot' : 'rpot';
    if (it.base === 'scroll' || it.base === 'key') return 'scroll'; if (it.rune) return 'rune'; if (it.shard) return 'gem'; if (B.charm) return 'charm';
    if (['lorepage', 'riftmap', 'sigilfrag'].includes(it.base) || B.slot === 'misc') return 'special';
    if (it.rarity === 'unique') return 'unique'; if (it.rarity === 'set') return 'set'; if (it.rarity === 'rare' || it.rw) return 'rare'; if (it.rarity === 'magic') return 'magic'; return 'normal';
  },
  menu() {
    const grid = document.querySelector('#menu .mgrid'); if (!grid || $('#petSec')) return; const v = this.load();
    const s = document.createElement('div'); s.className = 'msec'; s.id = 'petSec'; s.innerHTML = '<h3>Pet pickup</h3><div class="petopts"></div>'; const box = s.querySelector('.petopts');
    for (const [k, t] of this.OPTS) { const l = document.createElement('label'); l.className = 'vol petopt'; l.innerHTML = `<input type="checkbox" data-pk="${k}"${v[k] ? ' checked' : ''} style="flex:0"><span>${t}</span>`; l.querySelector('input').onchange = e => this.set(k, e.target.checked); box.appendChild(l); }
    grid.appendChild(s); new MutationObserver(() => { if (!$('#menu').hidden) this.sync(); }).observe($('#menu'), { attributes: true, attributeFilter: ['hidden'] });
  },
  sync() { const v = this.load(); document.querySelectorAll('#petSec input[data-pk]').forEach(i => { i.checked = !!v[i.dataset.pk]; }); },
};
petWants = function (L) { if (L.petSkip) return false; const k = PETL.kind(L); return !!(k && PETL.load()[k]); };
boot = wrap(boot, async function (orig, data) { const r = await orig(data); try { PETL.menu(); } catch (e) { console.warn('pet menu', e); } return r; });
{ const st = document.createElement('style'); st.textContent = '#petSec .petopts{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}#petSec .petopt{font-size:13px;margin:2px 0}#petSec .petopt span{white-space:normal;line-height:1.15}'; document.head.appendChild(st); }
Object.assign(RO_EXACT, { 'Pet pickup': 'Ce culege petul', 'Gold': 'Aur', 'Healing potions': 'Poțiuni de viață', 'Mana potions': 'Poțiuni de mana', 'Rejuvenation potions': 'Poțiuni de refacere', 'Rift Scrolls and keys': 'Suluri de rift și chei',
  'Runes': 'Rune', 'Gems': 'Pietre prețioase', 'Charms': 'Talismane', 'Lore pages, rift maps, sigil fragments': 'Pagini de poveste, hărți de rift, fragmente de sigiliu', 'Plain gear': 'Echipament simplu', 'Magic gear': 'Echipament magic', 'Rare gear': 'Echipament rar', 'Set items': 'Iteme de set', 'Legendary items': 'Iteme legendare' });
window.__PETL = PETL;
