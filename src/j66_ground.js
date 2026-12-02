// ===================== v70: photographed ground for the towns and the wilds (Poly Haven, CC0) =====================
// The painted canvas ground of the open zones is swapped for scanned ground photos (dirt, fen grass, cracked salt
// flats, leaf litter, burnt earth), tinted per zone so they keep each act's mood. Dungeon floors are left as they are.
const GTEX = {
  // zone: [photo, tint, roughness]
  Z: {
    town: ['forest_ground_04', '#8a8070'], wild: ['rocky_terrain_02', '#7e8a6a'], stillhold: ['forest_ground_04', '#7c7e70'],
    saltreach: ['dry_ground_01', '#948c7e'], barrens: ['dry_ground_01', '#867e70'], weald: ['brown_mud_leaves_01', '#6c7262'],
    emberfall: ['burned_ground_01', '#8a7a70'], steppe: ['burned_ground_01', '#6e5e56'],
  },
  REP: 0.5, tex: {}, mats: {},
  texture(k) {
    if (this.tex[k]) return this.tex[k]; if (typeof GTEX_DATA === 'undefined' || !GTEX_DATA[k]) return null;
    const t = new THREE.TextureLoader().load(GTEX_DATA[k]); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(this.REP, this.REP);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return this.tex[k] = t;
  },
  apply(z) {
    const c = this.Z[z.id]; if (!c || !z.group) return; try { if (localStorage.getItem('hollowmarch_gtex') === '0') return; } catch (e) {}
    const map = this.texture(c[0]); if (!map) return;
    // the floor (and the border skirt that shares its material) is the material cached under a 'floor_' key
    const floorMats = new Set(Object.entries(MATS).filter(([k]) => k.startsWith('floor_')).map(([, m]) => m)); let old = null;
    z.group.traverse(o => { if (!old && o.isMesh && !Array.isArray(o.material) && floorMats.has(o.material)) old = o.material; }); if (!old) return;
    const m = this.mats[z.id] || (this.mats[z.id] = new THREE.MeshStandardMaterial({ map, color: new THREE.Color(c[1]), roughness: 0.95, metalness: 0 }));
    z.group.traverse(o => { if (o.isMesh && o.material === old) o.material = m; });
  },
};
buildZone = wrap(buildZone, function (orig, z) { orig(z); try { GTEX.apply(z); } catch (e) { console.warn('ground', e); } });
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred11) { h.dataset.cred11 = 1; h.insertAdjacentHTML('beforeend', ' Ground photos: <b>Poly Haven</b> (CC0).'); } });
window.__GTEX = GTEX;
