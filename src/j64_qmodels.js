// ===================== v67: animated models for every monster and boss =====================
// Quaternius monster packs (CC0 1.0): imps, ghosts, slimes, crabs, a frog, a stag, a yeti, dinos, an orc brute, demons,
// a mushroom king and a monarch, recoloured per monster. Parsed in the background after start; a monster that spawns
// before its model is ready (or with "Animated 3D models" off) keeps the procedural figure, as before.
const QM = {
  CL: {
    fly: { idle: 'Flying_Idle', run: 'Fast_Flying', attack: 'Punch', death: 'Death', hit: 'HitReact' },
    fly2: { idle: 'Flying_Idle', run: 'Fast_Flying', attack: 'Headbutt', death: 'Death', hit: 'HitReact' },
    slime: { idle: 'Idle', run: 'Walk', walk: 'Walk', attack: 'Bite_Front', death: 'Death', hit: 'HitRecieve' },
    chr: { idle: 'Idle', walk: 'Walk', run: 'Run', attack: 'Punch', death: 'Death', hit: 'HitReact' },
    chrW: { idle: 'Idle', walk: 'Walk', run: 'Run', attack: 'Weapon', death: 'Death', hit: 'HitReact' },
    enemy: { idle: 'Idle', walk: 'Walk', run: 'Run', attack: 'Attack', death: 'Death', hit: 'HitRecieve' },
    frog: { idle: 'Frog_Idle', run: 'Frog_Jump', attack: 'Frog_Attack', death: 'Frog_Death' },
    stag: { idle: 'Idle', walk: 'Walk', run: 'Gallop', attack: 'Attack_Headbutt', death: 'Death', hit: 'Idle_HitReact_Left' },
    wolfc: { idle: 'Idle', walk: 'Walk', run: 'Run', attack: 'Headbutt', death: 'Death' },
    wolf: { idle: 'Idle', run: 'Gallop', walk: 'Walk', attack: 'Attack', death: 'Death', hit: 'Idle_HitReact_Left' },
    king: { idle: 'Idle_Sword', walk: 'Walk', run: 'Run', attack: 'Sword_Slash', death: 'Death', hit: 'HitRecieve' },
  },
  // model key: [template, height, clip set, run speed of the clip, colours by material name (or tint), eye glow]
  K: {
    ashling: ['imp', 1.3, 'fly', 4, { Demon_Main: '#b0502a', Black: '#2a1410' }],
    hexer: ['imp', 1.35, 'fly2', 4, { Demon_Main: '#6a3a8a', Black: '#1a0e24' }, 0xc070ff],
    mirelurch: ['frog', 1.45, 'frog', 3.5, { Green: '#4e5a30', Yellow: '#8a7a40', Red: '#6a2a1a' }],
    spinehog: ['slime_spiky', 1.05, 'slime', 3, { Green_Main: '#6a4a30' }],
    wraith: ['ghost', 1.9, 'fly', 4, { Ghost_Main: '#7a94aa' }],
    bloat: ['slime_green', 1.55, 'slime', 2.5, { Green_Main: '#8aa030' }],
    glassling: ['pebble_flyer', 1.25, 'fly2', 4, { Goleling_Main: '#8ab8d8', Goleling_Secondary: '#4a7aa8' }],
    scuttler: ['crab', 0.95, 'slime', 3.5, { Main: '#b0a490', Main_Dark: '#7e735e' }],
    stonehusk: ['yeti', 2.3, 'chr', 4, { Yeti_Main: '#8a8a80', Yeti_Secondary: '#5a5a52' }],
    lichenseer: ['mushroom_imp', 1.35, 'slime', 3, { MushroomKing_Main: '#6a8050', MushroomKing_Secondary: '#a09878' }],
    basilisk: ['dino', 1.7, 'chr', 4.5, { Dino_Main: '#7a7a6a', Dino_Secondary: '#4a4a40' }],
    hoardling: ['goblin', 1.2, 'enemy', 5, '#ffd070'],
    cinderhound: ['wolf_cartoon', 1.0, 'wolfc', 5, '#a85030'],
    bogcrone: ['zombie_grunt', 1.8, 'enemy', 4, '#9ab080'],
    brinelurker: ['slime_horned', 1.6, 'slime', 3, { Main: '#4a7a80', Main_Dark: '#2a4a50' }],
    prismshade: ['jelly_flyer', 1.6, 'fly', 4, { Glub_Main: '#6aa8d0', Wings: '#a8c8e0' }],
    briarstag: ['stag', 1.95, 'stag', 6, '#9aa878'],
    pyrehound: ['wolf', 1.1, 'wolf', 5, '#b04a28'],
    magmaborn: ['orc_brute', 2.3, 'chrW', 4, { Orc_Main: '#3a2620', Orc_Secondary: '#ff7a20', Orc_Hair: '#ff9a30' }],
    slagcrawler: ['crab', 0.85, 'slime', 4, { Main: '#2a1810', Main_Dark: '#ff5a10', White: '#ffb060' }],
    ashwraith: ['ghost', 1.9, 'fly', 4, { Ghost_Main: '#6a5a50' }],
    // bosses
    matriarch: ['mushroom_king', 3.4, 'chr', 4, { MushroomKing_Main: '#5a7a3a', MushroomKing_Secondary: '#c8a0c0', Orc_Main: '#6a5a40' }],
    regent: ['demon_blue', 3.6, 'chrW', 4, { BlueDemon_Main: '#5a7e98', BlueDemon_Secondary: '#2a5478' }],
    hollowking: ['monarch', 3.8, 'king', 4, { Metal: '#b8b0a0', Metal_Dark: '#76716a', Blue: '#5e5a66', DarkBrown: '#4a423a', Beige: '#a89c88', Skin: '#a8a49a', Hair_White: '#d8d4cc', Gold: '#d8a840', Eye: '#ffb040' }],
    unwept: ['ghost_skull', 3.4, 'fly2', 4, { Ghost_Main: '#7890a4', Ghost_Secondary: '#3e5e7a' }],
    sovereign: ['demon', 4.4, 'chrW', 4, { Demon_Main: '#6a1a0a', Black: '#1a0806' }],
  },
  ready: false,
  async load() {
    try {
      if (!GLBM.SU) { const t0 = performance.now(); while (!GLBM.SU && performance.now() - t0 < 15000) await new Promise(r => setTimeout(r, 100)); }
      const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
      const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
      for (const [k, s] of Object.entries(QM_DATA)) {
        try {
          const g = await new Promise((res, rej) => L.parse(b64buf(s), '', res, rej));
          const clips = {}; for (const a of g.animations) clips[a.name.split('|').pop()] = a;
          const idle = clips.Idle || clips.Flying_Idle || clips.Frog_Idle || clips.Idle_Sword || g.animations[0], mx = new THREE.AnimationMixer(g.scene); if (idle) { mx.clipAction(idle).play(); mx.update(0.3); }
          g.scene.updateMatrixWorld(true); const box = new THREE.Box3(); g.scene.traverse(o => { if (o.isSkinnedMesh) { o.computeBoundingBox(); box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); } else if (o.isMesh) box.expandByObject(o, true); });
          mx.stopAllAction(); mx.uncacheRoot(g.scene);
          g.scene.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) { if (!o.geometry.attributes.normal) m.flatShading = true; if (m.color) m.color.multiplyScalar(0.8); if (m.isMeshStandardMaterial) { m.roughness = Math.max(m.roughness, 0.8); m.metalness = Math.min(m.metalness, 0.1); } m.needsUpdate = true; } });
          GLBM.tpl['q_' + k] = { scene: g.scene, clips, minY: box.min.y, h: box.max.y - box.min.y };
          await new Promise(r => setTimeout(r, 0)); // keep the game responsive while parsing
        } catch (e) { console.warn('qmodel', k, e); }
      }
      for (const [key, [src, h, cl, runRef, col, eyes]] of Object.entries(this.K)) {
        const tsrc = src === 'wolf' ? 'wolf' : 'q_' + src; if (!GLBM.tpl[tsrc]) continue;
        GLBM.MAP[key] = { src: tsrc, h, clips: this.CL[cl], runRef, tint: typeof col === 'string' ? col : null, pal: typeof col === 'object' ? col : null, eyes, qm: true };
      }
    } catch (e) { console.warn('qmodels unavailable', e); }
    this.ready = true;
  },
};
// recolour by material name (each monster kind shares one set of cloned materials)
GLBM.build = wrap(GLBM.build, function (orig, key) {
  const rig = orig.call(this, key); if (!rig) return rig; const C = this.MAP[key]; if (!C || !C.qm) return rig;
  const cache = (C._mats = C._mats || new Map()), MAXL = 0.4; // nothing brighter than a darkish grey, so pale models don't glow white in the dark zones
  rig.root.traverse(o => { if (!o.isMesh) return; const one = m0 => { const k = m0.name || m0.uuid; if (!cache.has(k)) { const m = m0.clone(); const c = C.pal && C.pal[m0.name] ? new THREE.Color(C.pal[m0.name]).multiplyScalar(0.85) : m0.color.clone(); const l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; if (l > MAXL) c.multiplyScalar(MAXL / l); m.color = c; if (m.emissive) { m.emissive.setRGB(0, 0, 0); m.emissiveMap = null; } if (m.map && !C.pal) {}  cache.set(k, m); } return cache.get(k); }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); });
  return rig;
});
// the animated model wins over the procedural one (and over the older quadruped/preset overrides)
buildModel = wrap(buildModel, function (orig, key) { const C = GLBM.MAP[key]; if (C && C.qm && GLBM.on && GLBM.ready) { try { const r = GLBM.build(key); if (r) return r; } catch (e) { console.warn('qm build', e); } } return orig(key); });
// the Cinder Witch borrows the KayKit mage, darkened
Object.assign(KK.MAP, { cinderwitch: { src: 'Mage', h: 1.8, keep: ['Mage_Hat', 'Mage_Cape'], tint: '#9a5a4a', eyes: 0xffa030, glow: 0xff6a20 } }); KK.byPreset = null;
setTimeout(() => QM.load(), 200);
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred9) { h.dataset.cred9 = 1; h.insertAdjacentHTML('beforeend', ' Monster and boss models: <b>Quaternius</b> monster packs (CC0).'); } });
window.__QM = QM;
