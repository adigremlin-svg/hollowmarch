// ===================== v55: Kenney recorded sounds (CC0) =====================
// Real recordings for blows landing, blocks, swings and misses, footsteps on grass / stone / mud, chests, barrels,
// dropping and picking up loot, coins, pages, heavy slams and the interface clicks. Mixed in with the earlier
// sounds (a random one plays each time), and like them they follow the "Recorded sound effects" toggle.
const KSFX = {
  // game sound -> [files], gain, mode: 'add' mixes with what is there, 'new' only if nothing recorded yet, 'replace' takes over; layer keeps the synthesized sound under it
  MAP: {
    hit: [['impactPunch_medium_000', 'impactPunch_medium_001', 'impactPunch_medium_002', 'impactPunch_medium_003', 'impactSoft_heavy_000', 'impactSoft_heavy_001', 'impactSoft_heavy_002'], 0.5, 'add', true],
    block: [['impactMetal_medium_000', 'impactMetal_medium_001', 'impactMetal_medium_002', 'swordMetal1', 'swordMetal2', 'swordMetal3'], 0.5, 'add'],
    swing: [['woosh1', 'woosh2', 'woosh3', 'woosh4', 'woosh5', 'woosh6'], 0.4, 'add'],
    miss: [['woosh7', 'woosh8'], 0.3, 'new'],
    step_dirt: [['footstep_grass_000', 'footstep_grass_001', 'footstep_grass_002', 'footstep_grass_003'], 0.2, 'replace'],
    step_stone: [['footstep_concrete_000', 'footstep_concrete_001', 'footstep_concrete_002', 'footstep_concrete_003'], 0.2, 'replace'],
    step_mud: [['footstep_snow_000', 'footstep_snow_001', 'footstep_snow_002'], 0.22, 'replace'],
    chest: [['creak1', 'creak2', 'doorOpen_1'], 0.6, 'add'],
    barrel: [['impactPlank_medium_000', 'impactPlank_medium_001', 'impactWood_heavy_000', 'impactWood_heavy_001'], 0.6, 'add'],
    drop: [['impactGeneric_light_000', 'impactGeneric_light_001', 'setDown1', 'setDown2'], 0.45, 'add'],
    pickup: [['pickup1', 'pickup2', 'cloth1', 'cloth2', 'beltHandle1'], 0.5, 'add'],
    gold: [['handleCoins', 'handleCoins2'], 0.5, 'add'],
    book: [['bookFlip1', 'bookFlip2', 'bookOpen'], 0.55, 'add'],
    slam: [['impactMining_000', 'impactMining_001', 'impactMining_002'], 0.8, 'add'],
    click: [['click_001', 'click_002', 'click_003'], 0.3, 'add'],
    error: [['error_004', 'error_006'], 0.35, 'new'],
  },
};
AudioSys.decodeBuiltins = wrap(AudioSys.decodeBuiltins, async function (orig) {
  await orig.call(this); if (this._ksfx || !this.ctx || typeof KENNEY_SFX === 'undefined') return; this._ksfx = true; const raw = {};
  await Promise.all(Object.entries(KENNEY_SFX).map(async ([k, s]) => { try { raw[k] = await this.ctx.decodeAudioData(b64buf(s)); } catch (e) { } }));
  for (const [name, [files, gain, mode, layer]] of Object.entries(KSFX.MAP)) {
    const bufs = files.map(f => raw[f]).filter(Boolean); if (!bufs.length) continue; const B = this.builtin[name];
    if (B && mode === 'add') B.bufs.push(...bufs);
    else if (!B || mode === 'replace') this.builtin[name] = { bufs, gain, layer: !!layer };
  }
  this._ksfxDone = true;
});
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred5) { h.dataset.cred5 = 1; h.insertAdjacentHTML('beforeend', ' Blows, footsteps, chests, coins and interface sounds: <b>Kenney</b> Impact, RPG, Foley and Interface sound packs (CC0, kenney.nl).'); } });
window.__KSFX = KSFX;
