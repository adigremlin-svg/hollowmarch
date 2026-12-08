// ===================== v70/v118: textured ground for the towns, the wilds and the late dungeons =====================
// The painted canvas ground is swapped for a tiling ground texture, tinted per zone so it keeps each act's mood.
// v119: Act I-III dungeons get Adrian's Meshy crypt, cave and glass-temple floors.
// v118: the photos were replaced by Adrian's own seamless Meshy ground textures, one per act plus cobblestone for the
// towns; Act IV and Act V dungeons and lairs now use their act's ground too (basalt, frost stone).
const GTEX = {
  // zone: [texture, tint, world units one texture tile covers (default 8), brightness (default 1)]
  Z: {
    town: ['cobble', '#c4b8a8', 5], saltreach: ['cobble', '#e2dcd2', 5], stillhold: ['cobble', '#b4b8a8', 5], emberfall: ['cobble', '#c0a898', 5], lastlight: ['cobble', '#bcc8d4', 5],
    wild: ['moss', '#fffaf0', 6], barrens: ['salt', '#aaa192', 7], weald: ['mud', '#d4d2c4', 6], steppe: ['basalt', '#b0a29c', 7], rimefold: ['frost', '#98a2b0', 6],
    forge1: ['basalt', '#9a8c86', 7], forge2: ['basalt', '#9a8c86', 7], pyre: ['basalt', '#a89890', 7],
    // v119: Adrian's Meshy dungeon floors for Acts I-III
    oss1: ['crypt', '#e0d8cc', 6, 1.25], oss2: ['crypt', '#d8d0c2', 6, 1.25], sanctum: ['crypt', '#d8d0bc', 6, 1.25], vault: ['crypt', '#d0ccc8', 6, 1.2],
    chapel: ['cave', '#d8e4e8', 6, 1.6], cloister1: ['cave', '#e0e8d4', 6, 1.6], cloister2: ['cave', '#d8e0cc', 6, 1.6], apex: ['cave', '#e0e0d8', 6, 1.6],
    glass1: ['glass', '#8a909e', 8], glass2: ['glass', '#848a98', 8], throne: ['glass', '#8c90a4', 8],
    rimedeep: ['frost', '#8a96a4', 6], rimedeep2: ['frost', '#8a96a4', 6], riftheart: ['frost', '#949eac', 6], spire: ['frost', '#808898', 6],
  },
  tex: {}, mats: {},
  texture(k, span) {
    const key = k + '@' + span; if (this.tex[key]) return this.tex[key]; if (typeof GTEX_DATA === 'undefined' || !GTEX_DATA[k]) return null;
    const t = new THREE.TextureLoader().load(GTEX_DATA[k]); t.wrapS = t.wrapT = THREE.RepeatWrapping; const r = 4 / span; t.repeat.set(r, r);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return this.tex[key] = t;
  },
  apply(z) {
    const c = this.Z[z.id]; if (!c || !z.group) return; try { if (localStorage.getItem('hollowmarch_gtex') === '0') return; } catch (e) {}
    const map = this.texture(c[0], c[2] || 8); if (!map) return;
    // the floor (and the border skirt that shares its material) is the material cached under a 'floor_' key
    const floorMats = new Set(Object.entries(MATS).filter(([k]) => k.startsWith('floor_')).map(([, m]) => m)); let old = null;
    z.group.traverse(o => { if (!old && o.isMesh && !Array.isArray(o.material) && floorMats.has(o.material)) old = o.material; }); if (!old) return;
    const m = this.mats[z.id] || (this.mats[z.id] = new THREE.MeshStandardMaterial({ map, color: new THREE.Color(c[1]).multiplyScalar(c[3] || 1), roughness: 0.95, metalness: 0 }));
    z.group.traverse(o => { if (o.isMesh && o.material === old) o.material = m; });
  },
};
buildZone = wrap(buildZone, function (orig, z) { orig(z); try { GTEX.apply(z); } catch (e) { console.warn('ground', e); } });
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred11) { h.dataset.cred11 = 1; h.insertAdjacentHTML('beforeend', ' Ground textures made for Hollowmarch with <b>Meshy</b>.'); } });
window.__GTEX = GTEX;
