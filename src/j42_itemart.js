// ===================== item pictures: the Blender renders (BL.icon, j112) are the only ones since v142 =====================
// The painted icons (game-icons.net glyphs) and the Flare photographs that stood in for them are gone; the classic drawings of j4/j19 stay as a last resort.
const IA = { on() { return true; }, pick(it) { return BL.icon && BL.icon.key(it) || null; } };
const IPH = { on() { return true; }, url() { return null; } };
window.__IA = { IA, BASES, SETS, UNIQUES, ICON_CACHE, icon: it => itemIconURL(it), makeSetItem, makeUnique, newItem };
