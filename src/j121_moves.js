// ===================== v145: the two-legged creatures move in their own way =====================
// 34 clips made from scratch in assets_embed/foes/blender/foe_anim.py replace the one shared set that came from Meshy.
// A style says how a creature stands, goes, strikes and dies; v = metres a second of its walk and run clips at full size (1.9 m).
const MOVES = {
  S: {
    arms: { v: [1.5, 3.64], m: {}, blows: ['Attack', 'Slash'] },
    spear: { v: [1.5, 3.64], m: {}, blows: ['Thrust', 'Thrust', 'Slash'] },
    bow: { v: [1.5, 3.64], m: { Idle: 'IdleBow' } },
    brute: { v: [1.05, 2.1], m: { Idle: 'IdleBrute', Walk: 'WalkBrute', Run: 'RunBrute', Hit: 'HitBrute' }, blows: ['Slam', 'Smash'], die: ['DeathBrute'] },
    prowl: { v: [1.76, 4.64], m: { Idle: 'IdleProwl', Walk: 'WalkProwl', Run: 'RunProwl' }, blows: ['Claw'] },
    sneak: { v: [1.76, 4.64], m: { Idle: 'IdleProwl', Walk: 'WalkProwl', Run: 'RunProwl' }, blows: ['Attack', 'Slash'] },
    rot: { v: [0.8, 1.96], m: { Idle: 'IdleRot', Walk: 'WalkRot', Run: 'RunRot' }, blows: ['Grab', 'Smash'] },
    mage: { v: [1.5, 3.64], m: { Idle: 'IdleCast' } },
    float: { v: [3, 99], m: { Idle: 'IdleFloat', Walk: 'MoveFloat', Run: 'MoveFloat' }, blows: ['Slash', 'Claw'] },
    lord: { v: [1.3, 3.64], m: { Idle: 'IdleLord', Walk: 'WalkLord' }, blows: ['Attack', 'Slash', 'Slam'], die: ['Death'] },
  },
  OF: { gravebound: 'arms', thrall: 'arms', frostraider: 'arms', cryptwarden: 'arms', hollowmonk: 'arms', orcraider: 'arms', morrow: 'arms', saltwight: 'spear', huntress: 'spear', saltarcher: 'bow', golem: 'brute', cindergolem: 'brute', rimegolem: 'brute', stonehusk: 'brute', magmaborn: 'brute', deepspawn: 'brute', werewolf: 'prowl', brinelurker: 'prowl', salthag: 'prowl', ashling: 'sneak', hoardling: 'sneak',
    mirelurch: 'rot', ashwalker: 'rot', bloat: 'rot', hexer: 'mage', cinderwitch: 'mage', rootcaller: 'mage', bogcrone: 'mage', maelis: 'mage', abbess: 'float', ashwraith: 'float', wraith: 'float', prismshade: 'float', unwept: 'float', riftmother: 'float', hollowking: 'lord', sovereign: 'lord', regent: 'lord', matriarch: 'lord', riftguard: 'lord' },
  of(key) { return this.S[this.OF[key]] || null; },
  DIE: ['Death', 'DeathBack'],
};
// the stance that lifted the arms of the old clips is no longer needed, the new ones carry them
FOE.clip = wrap(FOE.clip, function (orig, key, n) {
  const T = this.tpl[key], st = T && T.D.rig === 'human' && MOVES.of(key); if (!st) return orig.call(this, key, n);
  if (!T.mv) { T.mv = 1; T.D.carry = null; const sw = { ...(T.D.swap || {}) }; delete sw.Walk; delete sw.Run; T.D.swap = sw; }
  return orig.call(this, key, st.m[n] && FOE_CLIPS.clips[st.m[n]] ? st.m[n] : n);
});
FOE.act = wrap(FOE.act, function (orig, rig, n) { if (n !== 'Death' || rig.act.Death !== undefined || rig.D.legs) return orig.call(this, rig, n); const st = MOVES.of(rig.key); if (!st || rig.D.rig !== 'human') return orig.call(this, rig, n);
  const c = this.clip(rig.key, pick(st.die || MOVES.DIE)) || this.clip(rig.key, 'Death'); if (!c) return rig.act.Death = null; const a = rig.act.Death = rig.mixer.clipAction(c); a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; return a; });
FOE.blow = wrap(FOE.blow, function (orig, rig, st) { const s = rig.D.rig === 'human' && MOVES.of(rig.key); if (!s || !s.blows || rig.D.cast || st.state === 'cast' || st.style === 'cast' || st.style === 'bow') return orig.call(this, rig, st); return s.blows[rig.swing++ % s.blows.length]; });
FOE.build = wrap(FOE.build, function (orig, key) { const T = this.tpl[this.ALIAS[key] || key]; if (T && !T.mv) this.clip(this.ALIAS[key] || key, 'Idle'); const r = orig.call(this, key), st = MOVES.of(r.key); if (st && r.D.rig === 'human') r.mvs = st; return r; });
window.__MOVES = MOVES;
