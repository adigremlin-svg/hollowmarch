// ===================== v109: shield auras on the hero and a full buff bar with timers =====================
// While a shield is up (Rimeguard, Veil Ward, Ossuary Ward, Brine Barrier, Wardstone, Iron Challenge's guard, Pylon
// of the Aegis) the hero wears a glowing bubble (fresnel shader with a hex pattern), a turning rune circle on the
// ground and orbiting motes. The circle and motes use the Kenney Particle Pack textures (CC0) already in the game.
// Ward shields fade as their life drains and flash when they absorb a hit. Every buff and debuff shows top-left with
// its icon, a draining ring, the seconds left (and the ward's remaining life); tap one to read its name.
const AURA = {
  on: lsGet('hollowmarch_aura') !== '0', g: null, bubble: null, ring: null, ring2: null, motes: [], cur: null, flash: 0, lastHp: 0,
  SPEC: {
    rimeguard: { col: 0xa8e2ff, col2: 0xe8f8ff, tex: 'star_06', hex: 1.0, name: 'Rimeguard' },
    veilward: { col: 0x8a9cff, col2: 0xd6b0ff, tex: 'magic_02', hex: 0.35, name: 'Veil Ward' },
    bone: { col: 0xeadfc0, col2: 0xfff6dc, tex: 'trace_02', hex: 0.6, name: 'Ossuary Ward' },
    brine: { col: 0x5ad8ff, col2: 0xbff4ff, tex: 'circle_05', hex: 0.4, name: 'Brine Barrier' },
    stone: { col: 0xffd890, col2: 0xfff0c0, tex: 'star_09', hex: 0.8, name: 'Wardstone' },
    guard: { col: 0xc6ced8, col2: 0xffffff, tex: 'spark_02', hex: 0.9, name: 'Iron Challenge' },
    aegis: { col: 0xc080ff, col2: 0xf0d0ff, tex: 'magic_05', hex: 0.5, name: 'Pylon of the Aegis' },
  },
  wardKind(w) { return !w ? null : w.col === 0x5ad8ff ? 'brine' : w.col === 0xffe0a0 ? 'stone' : 'bone'; },
  active(p) {
    const t = G.time, L = [];
    if (p.ward && p.ward.hp > 0 && (!p.ward.until || p.ward.until > t)) L.push(this.wardKind(p.ward));
    if (p.buffs && p.buffs.rimeguard && p.buffs.rimeguard.until > t) L.push('rimeguard');
    if (p.veilward && p.veilward.until > t) L.push('veilward');
    if (p.buffs && p.buffs.pyl_aegis && p.buffs.pyl_aegis.until > t) L.push('aegis');
    if (p.guard && p.guard.until > t) L.push('guard');
    return L;
  },
  mat() {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uCol: { value: new THREE.Color(0xffffff) }, uCol2: { value: new THREE.Color(0xffffff) }, uT: { value: 0 }, uOp: { value: 0 }, uHex: { value: 0.5 }, uFlash: { value: 0 } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform vec3 uCol; uniform vec3 uCol2; uniform float uT; uniform float uOp; uniform float uHex; uniform float uFlash; varying vec3 vN; varying vec3 vV; varying vec3 vP;
        float hexd(vec2 p){ p = abs(p); return max(dot(p, normalize(vec2(1.0,1.732))), p.x); }
        void main(){ float fr = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
          vec2 uv = vec2(atan(vP.z, vP.x) * 2.2, vP.y * 3.2 + uT * 0.25); vec2 r = vec2(1.0, 1.732); vec2 h = r * 0.5;
          vec2 a = mod(uv, r) - h; vec2 b = mod(uv - h, r) - h; vec2 g = dot(a,a) < dot(b,b) ? a : b; float edge = smoothstep(0.40, 0.48, hexd(g));
          float band = 0.5 + 0.5 * sin(vP.y * 6.0 - uT * 3.0);
          float alpha = fr * 0.85 + edge * uHex * (0.18 + 0.25 * fr) + band * 0.05 + uFlash * 0.6;
          vec3 c = mix(uCol, uCol2, clamp(fr + edge * 0.4 + uFlash, 0.0, 1.0));
          gl_FragColor = vec4(c, alpha * uOp); }` });
  },
  build() {
    if (this.g || typeof scene === 'undefined' || !scene) return; const g = this.g = new THREE.Group(); g.renderOrder = 5;
    this.bubble = new THREE.Mesh(new THREE.SphereGeometry(1.25, 32, 20), this.mat()); this.bubble.position.y = 1.0; this.bubble.scale.set(1, 1.18, 1); g.add(this.bubble);
    const ringMat = () => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffffff });
    const pg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.ring = new THREE.Mesh(pg, ringMat()); this.ring.position.y = 0.06; this.ring.scale.set(2.8, 1, 2.8); g.add(this.ring);
    this.ring2 = new THREE.Mesh(pg, ringMat()); this.ring2.position.y = 0.07; this.ring2.scale.set(2.0, 1, 2.0); g.add(this.ring2);
    for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(0.45, 0.45, 1); g.add(s); this.motes.push(s); }
    g.visible = false; scene.add(g);
  },
  tex(k) { return (typeof KFX !== 'undefined' && KFX.tex && KFX.tex[k]) || null; },
  update(dt) {
    const p = G.player; if (!p || inTitle) { if (this.g) this.g.visible = false; return; }
    this.build(); if (!this.g) return; if (this.g.parent !== scene) scene.add(this.g);
    const L = this.on && !p.dead ? this.active(p) : []; const k = L[0];
    if (!k) { if (this.g.visible) { const o = this.bubble.material.uniforms.uOp; o.value = Math.max(0, o.value - dt * 3); if (o.value <= 0) this.g.visible = false; else this.place(p); } this.cur = null; return; }
    const S = this.SPEC[k], U = this.bubble.material.uniforms;
    if (this.cur !== k) { this.cur = k; U.uCol.value.setHex(S.col); U.uCol2.value.setHex(S.col2); U.uHex.value = S.hex; const t = this.tex(S.tex) || this.tex('magic_01'), t2 = this.tex('circle_05') || t;
      this.ring.material.map = t2; this.ring.material.color.setHex(S.col); this.ring.material.needsUpdate = true;
      const S2 = this.SPEC[L[1]] || S; this.ring2.material.map = this.tex('magic_03') || t; this.ring2.material.color.setHex(S2.col); this.ring2.material.needsUpdate = true;
      for (const m of this.motes) { m.material.map = t; m.material.color.setHex(S.col2); m.material.needsUpdate = true; } }
    this.g.visible = true; this.place(p);
    // strength: wards fade as their life drains; timed shields dim in their last 3 seconds and blink
    let str = 1; const w = p.ward; if ((k === 'bone' || k === 'brine' || k === 'stone') && w) { const mx = p.wardMax || w.hp || 1; str = 0.35 + 0.65 * Math.min(1, w.hp / mx); if (this.lastHp && w.hp < this.lastHp - 0.5) this.flash = 1; this.lastHp = w.hp; } else this.lastHp = 0;
    const until = this.until(p, k); const left = until - G.time; if (left < 3) str *= 0.45 + 0.55 * Math.abs(Math.sin(G.time * 6));
    this.flash = Math.max(0, this.flash - dt * 3);
    const tgt = 0.9 * str; U.uOp.value += (tgt - U.uOp.value) * Math.min(1, dt * 6); U.uT.value = G.time; U.uFlash.value = this.flash;
    const pulse = 1 + Math.sin(G.time * 2.4) * 0.03 + this.flash * 0.08; this.bubble.scale.set(pulse, 1.18 * pulse, pulse); this.bubble.rotation.y += dt * 0.4;
    this.ring.rotation.y += dt * 0.6; this.ring.material.opacity = 0.55 * str; this.ring2.rotation.y -= dt * 0.9; this.ring2.material.opacity = (L.length > 1 ? 0.6 : 0.3) * str;
    this.motes.forEach((m, i) => { const a = G.time * 1.6 + i / this.motes.length * TAU; m.position.set(Math.cos(a) * 1.0, 0.6 + 0.5 * Math.sin(G.time * 2 + i * 1.7) + i * 0.25, Math.sin(a) * 1.0); m.material.opacity = 0.75 * str; m.material.rotation = G.time * 2 + i; });
  },
  place(p) { const r = p.rig && p.rig.root; this.g.position.set(r ? r.position.x : p.x, 0, r ? r.position.z : p.z); },
  until(p, k) { return k === 'rimeguard' ? p.buffs.rimeguard.until : k === 'veilward' ? p.veilward.until : k === 'aegis' ? p.buffs.pyl_aegis.until : k === 'guard' ? p.guard.until : (p.ward && p.ward.until) || G.time + 99; },
};
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { AURA.update(dt); } catch (e) { if (!AURA.err) { AURA.err = 1; console.warn('aura', e); } } return r; });
// ---------- the buff bar ----------
const BUFFBAR = {
  start: {}, sig: '',
  icon(id) { try { return skillIconURL(id); } catch (e) { return ''; } },
  svg(body, bg) { return svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="6" fill="${bg}"/>${body}</svg>`); },
  list(p) {
    const t = G.time, B = p.buffs || {}, out = [];
    const add = (key, icon, until, name, o = {}) => { if (!until || until <= t) return; out.push({ key, icon, until, name, ...o }); };
    add('warhymn', this.icon('warhymn'), B.warhymn && B.warhymn.until, 'War Hymn');
    add('bloodrage', this.icon('bloodrage'), B.bloodrage && B.bloodrage.until, 'Bloodrage');
    add('rimeguard', this.icon('rimeguard'), B.rimeguard && B.rimeguard.until, 'Rimeguard', { shield: 1 });
    add('veilward', this.icon('veilward'), p.veilward && p.veilward.until, 'Veil Ward', { shield: 1 });
    if (p.ward && p.ward.hp > 0) { const wk = AURA.wardKind(p.ward), id = wk === 'brine' ? 'brinebarrier' : wk === 'bone' ? 'ossuaryward' : null;
      add('ward', id ? this.icon(id) : this.svg('<path d="M24 6 L38 12 V24 Q36 36 24 42 Q12 36 10 24 V12Z" fill="#ffd890"/>', '#2a2008'), p.ward.until || t + 99, AURA.SPEC[wk].name, { shield: 1, hp: Math.round(p.ward.hp), noTime: !p.ward.until }); }
    add('guard', this.icon('ironchallenge'), p.guard && p.guard.until, 'Iron Challenge', { shield: 1 });
    add('avatar', this.icon('emberavatar'), p.avatar && p.avatar.until, 'Avatar of the Ember');
    add('leviathan', this.icon('leviathanform'), B.leviathan && B.leviathan.until, 'Leviathan Form');
    add('aspward', this.svg('<circle cx="24" cy="24" r="14" fill="none" stroke="#9ad8ff" stroke-width="5"/>', '#0a1622'), B.aspward && B.aspward.until, 'Aspect ward: -20% damage taken');
    try { for (const f of (G.fields || [])) if (f.banner && f.zone === G.zone && Math.hypot(p.x - f.x, p.z - f.z) < f.rad) { add('banner', this.icon('rallybanner'), f.until, 'Rallying Banner'); break; } } catch (e) { }
    if (B.expshrine) add('expshrine', this.svg('<path d="M24 6 L30 20 L44 20 L32 29 L37 43 L24 34 L11 43 L16 29 L4 20 L18 20Z" fill="#e0b040"/>', '#2a2008'), B.expshrine.until, 'Shrine of Hunger: +50% experience');
    if (B.skillshrine) add('skillshrine', this.svg('<circle cx="24" cy="24" r="14" fill="none" stroke="#9a8aff" stroke-width="4"/><path d="M24 12 V36 M12 24 H36" stroke="#cfc8ff" stroke-width="4"/>', '#140c2a'), B.skillshrine.until, 'Shrine of Echoes: +2 all skills');
    for (const [k, ic, nm] of (window.SHRINE_BUFFS || [])) if (B[k]) add(k, ic, B[k].until, nm, k === 'pyl_aegis' ? { shield: 1 } : {});
    if (p.hot && p.hot.length) { const m = Math.max(...p.hot.map(h => h.t || 0)); if (m > 0) add('hot', this.svg('<path d="M24 8 C32 18 36 24 36 30 A12 12 0 0 1 12 30 C12 24 16 18 24 8Z" fill="#e0303a"/>', '#200808'), t + m, 'Potion: restoring life and mana'); }
    // debuffs
    if (p.chill > 0) add('chill', this.svg('<path d="M24 6 V42 M8 15 L40 33 M8 33 L40 15" stroke="#bfe8ff" stroke-width="4"/>', '#0a1828'), t + p.chill, 'Chilled: you move and attack slower', { bad: 1 });
    if (p.pois && p.pois.t > 0) add('pois', this.svg('<circle cx="24" cy="26" r="13" fill="#66ff22"/><circle cx="19" cy="23" r="3" fill="#0a1a04"/><circle cx="29" cy="23" r="3" fill="#0a1a04"/>', '#0a1a04'), t + p.pois.t, 'Poisoned: losing life', { bad: 1 });
    return out;
  },
  render() {
    const p = G.player, el = $('#buffs'); if (!p || !el) return; const L = this.list(p), t = G.time;
    for (const b of L) { const s = this.start[b.key]; if (!s || s.until !== b.until && b.until > s.until + 0.5 || s.until < t) this.start[b.key] = { at: t, until: b.until }; }
    const sig = L.map(b => b.key + (b.bad ? '!' : '')).join(',');
    if (sig !== this.sig) { this.sig = sig; el.innerHTML = L.map(b => `<div class="buff${b.bad ? ' bad' : ''}${b.shield ? ' shield' : ''}" data-k="${b.key}" title="${esc(LANGX.tr(b.name))}" style="background-image:url('${b.icon}')"><i></i><span></span><em></em></div>`).join(''); }
    L.forEach((b, i) => { const d = el.children[i]; if (!d) return; const S = this.start[b.key], tot = Math.max(0.1, S.until - S.at), left = Math.max(0, b.until - t), k = b.noTime ? 1 : Math.min(1, left / tot);
      d.querySelector('i').style.background = `conic-gradient(transparent ${k * 360}deg, rgba(0,0,0,.62) 0)`;
      const sec = b.noTime ? '' : left >= 60 ? Math.ceil(left / 60) + 'm' : left >= 10 ? Math.ceil(left) + '' : left.toFixed(1); d.querySelector('span').textContent = sec; d.querySelector('em').textContent = b.hp ? b.hp : '';
      d.classList.toggle('low', !b.noTime && left < 3); d.dataset.name = b.name; });
    // sit below the difficulty badge and the rift bar
    let top = 8; for (const id of ['diffBadge', 'riftbar', 'ezobj', 'tut']) { const e = document.getElementById(id); if (e && !e.hidden && getComputedStyle(e).display !== 'none') { const r = e.getBoundingClientRect(); if (r.height > 0 && r.left < 220 && r.bottom > 0) top = Math.max(top, r.bottom + 6); } }
    el.style.top = top + 'px';
  },
};
UI.renderBuffs = function () { try { BUFFBAR.render(); } catch (e) { console.warn('buffs', e); } };
{ const iv = setInterval(() => { try { if (G.player && !inTitle && !G.paused) { UI.buffT = 9; BUFFBAR.render(); } } catch (e) { } }, 200); }
document.addEventListener('pointerdown', e => { const b = e.target && e.target.closest && e.target.closest('#buffs .buff'); if (!b) return; e.stopPropagation(); e.preventDefault(); toast(LANGX.tr(b.dataset.name || ''), b.classList.contains('bad') ? '#ff8a7a' : '#c9a463'); }, true);
{ const st = document.createElement('style'); st.textContent = `#buffs{position:fixed!important;left:calc(8px + env(safe-area-inset-left,0px))!important;z-index:6;flex-wrap:wrap;max-width:min(60vw,420px);gap:6px!important;pointer-events:auto!important}
.buff{width:38px!important;height:38px!important;border-radius:6px;border:1px solid #8a6a3a!important;box-shadow:0 0 6px rgba(0,0,0,.8);overflow:visible;background-size:cover!important;pointer-events:auto;cursor:pointer}
.buff i{position:absolute;inset:0;border-radius:5px;pointer-events:none}
.buff span{position:absolute!important;bottom:-14px!important;left:0!important;right:0!important;text-align:center;font:700 11px 'Alegreya Sans',sans-serif!important;color:#f3e6c8;text-shadow:0 0 3px #000,0 0 2px #000}
.buff em{position:absolute;top:-6px;right:-6px;font:700 10px sans-serif;font-style:normal;color:#fff;background:#3a5a8a;border-radius:7px;padding:0 4px;line-height:14px}
.buff em:empty{display:none}
.buff.shield{border-color:#9ad8ff!important;box-shadow:0 0 8px rgba(120,200,255,.55)}
.buff.bad{border-color:#d2423a!important;box-shadow:0 0 8px rgba(210,66,58,.55)}
.buff.low{animation:bufflow .5s infinite alternate}@keyframes bufflow{to{opacity:.45}}
#buffs{padding-bottom:12px}`; document.head.appendChild(st); }
// menu toggle
{ const prev = assetMenuHTML; assetMenuHTML = function () { return prev() + `<label class="vol"><input type="checkbox" id="auraT"${AURA.on ? ' checked' : ''}> Shield auras on the hero</label>`; };
  document.addEventListener('change', e => { if (e.target && e.target.id === 'auraT') { AURA.on = e.target.checked; lsSet('hollowmarch_aura', AURA.on ? '1' : '0'); } }); }
try { const RO = { 'Shield auras on the hero': 'Aure de scut pe erou', 'Potion: restoring life and mana': 'Poțiune: îți reface viața și mana', 'Chilled: you move and attack slower': 'Înghețat: te miști și ataci mai încet',
  'Poisoned: losing life': 'Otrăvit: pierzi viață', 'Aspect ward: -20% damage taken': 'Scut de aspect: -20% damage primit', 'Wardstone': 'Wardstone' }; for (const [a, b] of Object.entries(RO)) LANGX.map.set(a, b); } catch (e) { }
window.__AURA = { AURA, BUFFBAR };
