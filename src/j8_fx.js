
// ===================== PARTICLES & VFX =====================
class ParticleSys {
  constructor(max, blending) {
    this.max = max; this.i = 0; this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.size = new Float32Array(max); this.alpha = new Float32Array(max);
    this.vel = new Float32Array(max * 3); this.life = new Float32Array(max); this.ml = new Float32Array(max); this.grav = new Float32Array(max); this.s0 = new Float32Array(max); this.drag = new Float32Array(max); this.alive = 0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3)); g.setAttribute('size', new THREE.BufferAttribute(this.size, 1)); g.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1));
    const m = new THREE.ShaderMaterial({ uniforms: { map: { value: TEX.dot }, scale: { value: 400 } }, transparent: true, depthWrite: false, blending,
      vertexShader: `attribute float size; attribute float alpha; attribute vec3 color; varying vec3 vC; varying float vA; uniform float scale; void main(){ vC=color; vA=alpha; vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = size*scale/ -mv.z; gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform sampler2D map; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(map, gl_PointCoord); if (vA <= 0.001) discard; gl_FragColor = vec4(vC, t.a*vA); }` });
    this.points = new THREE.Points(g, m); this.points.frustumCulled = false; this.geo = g;
  }
  emit(x, y, z, vx, vy, vz, color, size, life, grav = 0, drag = 0) {
    if (GFX.part < 1 && Math.random() > GFX.part) return; this.idle = 0;
    const i = this.i; this.i = (this.i + 1) % this.max; const c = color instanceof THREE.Color ? color : TMPC.setHex(color);
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z; this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.col[i * 3] = c.r; this.col[i * 3 + 1] = c.g; this.col[i * 3 + 2] = c.b; this.size[i] = size; this.s0[i] = size; this.life[i] = life; this.ml[i] = life; this.grav[i] = grav; this.drag[i] = drag; this.alpha[i] = 1;
  }
  update(dt) {
    if (this.idle > 2) return; let live = 0; // nothing alive for a while: skip the loop and the GPU upload
    const P = this.pos, V = this.vel;
    for (let i = 0; i < this.max; i++) {
      if (this.life[i] <= 0) { if (this.alpha[i] !== 0) { this.alpha[i] = 0; this.size[i] = 0; } continue; }
      live++; this.life[i] -= dt; const k = Math.max(0, this.life[i] / this.ml[i]); const d = 1 - this.drag[i] * dt;
      V[i * 3] *= d; V[i * 3 + 2] *= d; V[i * 3 + 1] = V[i * 3 + 1] * d - this.grav[i] * dt;
      P[i * 3] += V[i * 3] * dt; P[i * 3 + 1] += V[i * 3 + 1] * dt; P[i * 3 + 2] += V[i * 3 + 2] * dt; if (P[i * 3 + 1] < 0.02) { P[i * 3 + 1] = 0.02; V[i * 3 + 1] *= -0.3; }
      this.alpha[i] = Math.min(1, k * 1.6); this.size[i] = this.s0[i] * (0.4 + 0.6 * k);
    }
    if (!live) this.idle = (this.idle || 0) + 1;
    for (const a of ['position', 'color', 'size', 'alpha']) this.geo.attributes[a].needsUpdate = true;
  }
}
const TMPC = new THREE.Color();
const FX = {
  add: null, norm: null, rings: [], tele: [], decals: [], beams: [],
  init() { this.add = new ParticleSys(5000, THREE.AdditiveBlending); this.norm = new ParticleSys(2500, THREE.NormalBlending); scene.add(this.add.points, this.norm.points); },
  burst(x, y, z, color, n, spd, o = {}) { const sys = o.normal ? this.norm : this.add; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, u = Math.random() * 2 - 1, s = spd * (0.3 + Math.random() * 0.7), h = Math.sqrt(1 - u * u); sys.emit(x, y, z, Math.cos(a) * h * s, (o.up ?? 0.6) * Math.abs(u) * s + (o.lift || 0), Math.sin(a) * h * s, color, o.size || 0.35, (o.life || 0.6) * (0.6 + Math.random() * 0.6), o.grav ?? 4, o.drag ?? 1.5); } },
  blood(x, z, n = 10, col = 0x7a0a0a) { this.burst(x, 1.0, z, col, n, 3.5, { normal: true, size: 0.22, grav: 9, life: 0.7 }); this.decal(x, z, col === 0x7a0a0a ? 'blood' : 'ichor'); },
  bone(x, z, n = 10) { this.burst(x, 1.0, z, 0xe8dcc0, n, 4, { normal: true, size: 0.18, grav: 10, life: 0.8 }); },
  decal(x, z, kind) {
    const key = 'decal_' + kind; if (!TEX[key]) TEX[key] = decalTexture(kind === 'blood' ? '90,6,6' : kind === 'ichor' ? '40,70,20' : '30,30,30');
    const m = new THREE.Mesh(geo('decal', () => new THREE.PlaneGeometry(1.4, 1.4).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: TEX[key], transparent: true, depthWrite: false, opacity: 0.85 }));
    m.position.set(x + rnd(-.3, .3), 0.03 + Math.random() * 0.01, z + rnd(-.3, .3)); m.rotation.y = Math.random() * TAU; m.scale.setScalar(rnd(0.6, 1.3)); G.zone.group.add(m);
    this.decals.push(m); if (this.decals.length > 60) { const o = this.decals.shift(); o.parent && o.parent.remove(o); o.material.dispose(); }
  },
  ring(x, z, color, maxR, dur, o = {}) {
    const m = new THREE.Mesh(geo('ringFX', () => new THREE.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.position.set(x, o.y ?? 0.15, z); scene.add(m); this.rings.push({ m, t: 0, dur, maxR, r0: o.r0 || 0.3 });
  },
  telegraph(x, z, r, dur, color, onDone) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending });
    const m = new THREE.Mesh(geo('teleFX', () => new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2)), mat); m.position.set(x, 0.06, z); m.scale.setScalar(r); scene.add(m);
    const edge = new THREE.Mesh(GEO.ringFX || geo('ringFX', () => new THREE.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); edge.position.set(x, 0.07, z); edge.scale.setScalar(r); scene.add(edge);
    this.tele.push({ m, edge, t: 0, dur, r, onDone });
  },
  beam(x, z, color) { const m = new THREE.Mesh(geo('beam', () => new THREE.CylinderGeometry(0.15, 0.35, 7, 8, 1, true).translate(0, 3.5, 0)), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, 0, z); return m; },
  bolt(x1, y1, z1, x2, y2, z2, color) {
    const pts = [], n = 9; for (let i = 0; i <= n; i++) { const k = i / n, j = i === 0 || i === n ? 0 : 0.45; pts.push(new THREE.Vector3(lerp(x1, x2, k) + rnd(-j, j), lerp(y1, y2, k) + rnd(-j, j) * 0.6, lerp(z1, z2, k) + rnd(-j, j))); }
    const g = new THREE.BufferGeometry().setFromPoints(pts); const mat = new THREE.LineBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); const l = new THREE.Line(g, mat); scene.add(l);
    const g2 = g.clone(); g2.translate(0, 0.04, 0.04); const l2 = new THREE.Line(g2, mat); scene.add(l2); this.beams.push({ l, l2, t: 0, dur: 0.22 });
  },
  update(dt) {
    this.add.update(dt); this.norm.update(dt);
    for (let i = this.beams.length - 1; i >= 0; i--) { const B = this.beams[i]; B.t += dt; B.l.material.opacity = 1 - B.t / B.dur; if (B.t >= B.dur) { scene.remove(B.l); scene.remove(B.l2); B.l.geometry.dispose(); B.l2.geometry.dispose(); B.l.material.dispose(); this.beams.splice(i, 1); } }
    for (let i = this.rings.length - 1; i >= 0; i--) { const R = this.rings[i]; R.t += dt; const k = R.t / R.dur; const r = lerp(R.r0, R.maxR, 1 - (1 - k) * (1 - k)); R.m.scale.setScalar(Math.max(0.01, r)); R.m.material.opacity = 1 - k; if (k >= 1) { scene.remove(R.m); R.m.material.dispose(); this.rings.splice(i, 1); } }
    for (let i = this.tele.length - 1; i >= 0; i--) { const E = this.tele[i]; E.t += dt; const k = E.t / E.dur; E.m.material.opacity = 0.12 + k * 0.35; E.edge.scale.setScalar(E.r * Math.max(0.05, k)); if (k >= 1) { scene.remove(E.m); scene.remove(E.edge); E.m.material.dispose(); E.edge.material.dispose(); this.tele.splice(i, 1); E.onDone && E.onDone(); } }
  },
  clearZoneFX() { this.rings.forEach(R => { scene.remove(R.m); }); this.rings = []; this.tele.forEach(E => { scene.remove(E.m); scene.remove(E.edge); }); this.tele = []; this.decals = []; this.beams.forEach(B => { scene.remove(B.l); scene.remove(B.l2); }); this.beams = []; }
};
// swirling portal
const PORTAL_MAT = () => new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, col: { value: new THREE.Color(0x2a6aff) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `uniform float t; uniform vec3 col; varying vec2 vUv; void main(){ vec2 p = vUv*2.0-1.0; float r = length(p); if (r > 1.0) discard; float a = atan(p.y, p.x);
    float s = sin(a*4.0 + r*12.0 - t*5.0)*0.5+0.5; float s2 = sin(a*7.0 - r*8.0 + t*3.0)*0.5+0.5; float core = 1.0 - smoothstep(0.0, 1.0, r);
    vec3 c = mix(col*0.6, vec3(0.75,0.9,1.0), s*core + s2*0.2); float al = (1.0 - smoothstep(0.82, 1.0, r)) * (0.35 + 0.65*core) * (0.6 + 0.4*s); gl_FragColor = vec4(c*(0.7+core*1.2), al); }` });
function buildPortal(color = 0x2a6aff) {
  const g = new THREE.Group(); const m = PORTAL_MAT(); m.uniforms.col.value.setHex(color);
  const disc = new THREE.Mesh(geo('portalP', () => new THREE.PlaneGeometry(1.6, 2.6)), m); disc.position.y = 1.45; disc.rotation.y = Math.PI / 4; g.add(disc);
  const disc2 = new THREE.Mesh(GEO.portalP, m); disc2.position.y = 1.45; disc2.rotation.y = Math.PI / 4 + Math.PI / 2; disc2.scale.set(0.5, 1, 1); g.add(disc2);
  glowSprite(new THREE.Color(color), 3.4, g, 1.4).material.opacity = 0.45; g.userData.mat = m; return g;
}
