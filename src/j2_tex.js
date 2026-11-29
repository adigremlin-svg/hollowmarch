
// ===================== PROCEDURAL TEXTURES (Canvas2D + generated normal maps) =====================
function valueNoise(size, cells, seed) {
  const r = RNG(seed), lat = new Float32Array(cells * cells); for (let i = 0; i < lat.length; i++) lat[i] = r();
  const out = new Float32Array(size * size), sm = t => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    const fy = y / size * cells, iy = Math.floor(fy), ty = sm(fy - iy), y0 = iy % cells, y1 = (iy + 1) % cells;
    for (let x = 0; x < size; x++) {
      const fx = x / size * cells, ix = Math.floor(fx), tx = sm(fx - ix), x0 = ix % cells, x1 = (ix + 1) % cells;
      const a = lat[y0 * cells + x0], b = lat[y0 * cells + x1], c = lat[y1 * cells + x0], d = lat[y1 * cells + x1];
      out[y * size + x] = lerp(lerp(a, b, tx), lerp(c, d, tx), ty);
    }
  }
  return out;
}
function fbm(size, base, oct, seed) {
  const out = new Float32Array(size * size); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) { const n = valueNoise(size, base << o, seed + o * 101); for (let i = 0; i < out.length; i++) out[i] += n[i] * amp; tot += amp; amp *= 0.5; }
  for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
}
function voronoi(size, n, seed) { // returns {f1, edge, id} tileable
  const r = RNG(seed), pts = []; for (let i = 0; i < n; i++) pts.push([r() * size, r() * size]);
  const edge = new Float32Array(size * size), id = new Int16Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let d1 = 1e9, d2 = 1e9, best = 0;
    for (let i = 0; i < n; i++) {
      let dx = Math.abs(x - pts[i][0]), dy = Math.abs(y - pts[i][1]); if (dx > size / 2) dx = size - dx; if (dy > size / 2) dy = size - dy;
      const d = Math.sqrt(dx * dx + dy * dy); if (d < d1) { d2 = d1; d1 = d; best = i; } else if (d < d2) d2 = d;
    }
    edge[y * size + x] = d2 - d1; id[y * size + x] = best;
  }
  return { edge, id };
}
function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function makeCanvasTex(size, fn, isColor = true) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const cx = cv.getContext('2d'); const img = cx.createImageData(size, size);
  fn(img.data, size, cx); cx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (isColor) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; t.userData.canvas = cv; return t;
}
function normalFromHeight(h, size, strength) {
  return makeCanvasTex(size, (d) => {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const l = h[y * size + (x - 1 + size) % size], r = h[y * size + (x + 1) % size], u = h[((y - 1 + size) % size) * size + x], dn = h[((y + 1) % size) * size + x];
      let nx = (l - r) * strength, ny = (u - dn) * strength, nz = 1; const il = 1 / Math.hypot(nx, ny, nz);
      const i = (y * size + x) * 4; d[i] = (nx * il * 0.5 + 0.5) * 255; d[i + 1] = (ny * il * 0.5 + 0.5) * 255; d[i + 2] = (nz * il * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
  }, false);
}
const TEX = {};
function texPair(name, size, gen, nStrength) { // gen returns {col:Uint8 rgb arrays via fn, height:Float32Array}
  const { color, height } = gen(size);
  TEX[name] = makeCanvasTex(size, d => { for (let i = 0; i < size * size; i++) { d[i * 4] = color[i * 3]; d[i * 4 + 1] = color[i * 3 + 1]; d[i * 4 + 2] = color[i * 3 + 2]; d[i * 4 + 3] = 255; } });
  if (height && nStrength) TEX[name + '_n'] = normalFromHeight(height, size, nStrength);
}
const GEN = {
  flag(S) { // dungeon flagstones
    const v = voronoi(S, 16, 11), n = fbm(S, 4, 5, 3), n2 = fbm(S, 16, 3, 9), col = new Uint8Array(S * S * 3), h = new Float32Array(S * S);
    const tone = []; const r = RNG(5); for (let i = 0; i < 16; i++) tone.push(0.75 + r() * 0.4);
    for (let i = 0; i < S * S; i++) {
      const e = clamp(v.edge[i] / 7, 0, 1), groove = Math.pow(e, 0.6), t = tone[v.id[i]];
      const base = (52 + n[i] * 40) * t * (0.35 + 0.65 * groove) + n2[i] * 10;
      const crack = n2[i] > 0.78 && e > 0.3 ? 0.6 : 1;
      col[i * 3] = clamp(base * 1.02 * crack, 0, 255); col[i * 3 + 1] = clamp(base * 0.95 * crack, 0, 255); col[i * 3 + 2] = clamp(base * 0.86 * crack, 0, 255);
      h[i] = groove * 0.8 + n[i] * 0.3 + (crack < 1 ? -0.3 : 0);
    } return { color: col, height: h };
  },
  brick(S) {
    const n = fbm(S, 4, 5, 21), n2 = fbm(S, 32, 2, 7), moss = fbm(S, 3, 4, 77), col = new Uint8Array(S * S * 3), h = new Float32Array(S * S);
    const rows = 8, bh = S / rows, bw = S / 4, r = RNG(3), tones = []; for (let i = 0; i < 64; i++) tones.push(0.7 + r() * 0.5);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const row = Math.floor(y / bh), off = (row % 2) * bw / 2, bx = ((x + off) % S), col_ = Math.floor(bx / bw);
      const ex = Math.min(bx % bw, bw - bx % bw), ey = Math.min(y % bh, bh - y % bh), e = clamp(Math.min(ex, ey) / 3.5, 0, 1);
      const i = y * S + x, t = tones[(row * 4 + col_) % 64], m = clamp((moss[i] - 0.55) * 4, 0, 1) * (1 - y / S);
      let b = (46 + n[i] * 44 + n2[i] * 14) * t * (0.3 + 0.7 * e);
      col[i * 3] = clamp(b * (1.05 - m * 0.5), 0, 255); col[i * 3 + 1] = clamp(b * (0.92 + m * 0.25), 0, 255); col[i * 3 + 2] = clamp(b * (0.8 - m * 0.2), 0, 255);
      h[i] = e * 0.9 + n2[i] * 0.2;
    } return { color: col, height: h };
  },
  mud(S) {
    const n = fbm(S, 4, 6, 31), g = fbm(S, 8, 4, 55), s = fbm(S, 64, 2, 13), col = new Uint8Array(S * S * 3), h = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) {
      const grass = clamp((g[i] - 0.45) * 3, 0, 1), wet = clamp((0.42 - n[i]) * 5, 0, 1);
      let r = lerp(58, 64, grass), gg = lerp(46, 62, grass), b = lerp(36, 34, grass); const k = 0.7 + n[i] * 0.6 + (s[i] - 0.5) * 0.4 * grass;
      r *= k; gg *= k; b *= k; r = lerp(r, 30, wet * 0.6); gg = lerp(gg, 30, wet * 0.6); b = lerp(b, 32, wet * 0.6);
      col[i * 3] = clamp(r, 0, 255); col[i * 3 + 1] = clamp(gg, 0, 255); col[i * 3 + 2] = clamp(b, 0, 255); h[i] = n[i] * 0.6 + s[i] * 0.4 * grass;
    } return { color: col, height: h };
  },
  dirt(S) {
    const n = fbm(S, 4, 6, 41), p = voronoi(S, 40, 19), st = fbm(S, 64, 2, 3), col = new Uint8Array(S * S * 3), h = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) {
      const peb = p.edge[i] > 5 && st[i] > 0.62 ? 1 : 0, k = 0.75 + n[i] * 0.5;
      let r = 86 * k, g = 68 * k, b = 50 * k; if (peb) { r = g = b = 95 * k; }
      const straw = st[i] > 0.7 && n[i] > 0.55 ? 1 : 0; if (straw) { r = 120; g = 100; b = 55; }
      col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b; h[i] = n[i] * 0.5 + peb * 0.5;
    } return { color: col, height: h };
  },
  wood(S) {
    const n = fbm(S, 4, 5, 61), col = new Uint8Array(S * S * 3), h = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, plank = Math.floor(x / (S / 4)), px = (x % (S / 4)) / (S / 4), edge = Math.min(px, 1 - px) < 0.04 ? 0.4 : 1;
      const grain = 0.5 + 0.5 * Math.sin((x + n[i] * 60 + plank * 13) * 0.45) * 0.5 + n[i] * 0.4, k = (0.6 + grain * 0.5) * edge;
      col[i * 3] = 92 * k; col[i * 3 + 1] = 62 * k; col[i * 3 + 2] = 38 * k; h[i] = grain * 0.4 + edge * 0.6;
    } return { color: col, height: h };
  },
  cloth(S) {
    const n = fbm(S, 4, 4, 71), col = new Uint8Array(S * S * 3), h = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, w = ((x >> 1) + (y >> 1)) % 2 ? 0.9 : 1.05, k = (0.75 + n[i] * 0.45) * w;
      col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = clamp(200 * k, 0, 255); h[i] = w;
    } return { color: col, height: h };
  },
  metal(S) {
    const n = fbm(S, 8, 5, 81), col = new Uint8Array(S * S * 3), h = new Float32Array(S * S), r = RNG(8);
    const scr = new Float32Array(S * S); for (let k = 0; k < 120; k++) { let x = r() * S, y = r() * S; const a = r() * TAU, l = 10 + r() * 40; for (let j = 0; j < l; j++) { const xi = Math.floor(x + Math.cos(a) * j + S) % S, yi = Math.floor(y + Math.sin(a) * j + S) % S; scr[yi * S + xi] = 1; } }
    for (let i = 0; i < S * S; i++) { const k = 0.6 + n[i] * 0.5 + scr[i] * 0.25; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = clamp(170 * k, 0, 255); h[i] = n[i] * 0.3 - scr[i] * 0.3; }
    return { color: col, height: h };
  },
  bone(S) {
    const n = fbm(S, 6, 5, 91), col = new Uint8Array(S * S * 3), h = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) { const k = 0.7 + n[i] * 0.4; col[i * 3] = 215 * k; col[i * 3 + 1] = 200 * k; col[i * 3 + 2] = 170 * k; h[i] = n[i]; }
    return { color: col, height: h };
  },
  skin(S) {
    const n = fbm(S, 8, 5, 101), col = new Uint8Array(S * S * 3), h = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) { const k = 0.8 + n[i] * 0.35; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = clamp(220 * k, 0, 255); h[i] = n[i]; }
    return { color: col, height: h };
  },
  leather(S) {
    const n = fbm(S, 6, 5, 111), c = fbm(S, 24, 3, 5), col = new Uint8Array(S * S * 3), h = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) { const cr = Math.abs(c[i] - 0.5) < 0.03 ? 0.6 : 1, k = (0.7 + n[i] * 0.5) * cr; col[i * 3] = clamp(200 * k, 0, 255); col[i * 3 + 1] = clamp(200 * k, 0, 255); col[i * 3 + 2] = clamp(200 * k, 0, 255); h[i] = n[i] * 0.5 + cr * 0.5; }
    return { color: col, height: h };
  },
  rock(S) {
    const n = fbm(S, 4, 6, 121), v = voronoi(S, 10, 33), col = new Uint8Array(S * S * 3), h = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) { const e = clamp(v.edge[i] / 10, 0, 1), k = (0.55 + n[i] * 0.6) * (0.5 + 0.5 * e); col[i * 3] = 92 * k; col[i * 3 + 1] = 88 * k; col[i * 3 + 2] = 82 * k; h[i] = e * 0.6 + n[i] * 0.5; }
    return { color: col, height: h };
  },
  fur(S) {
    const col = new Uint8Array(S * S * 3), h = new Float32Array(S * S), n = fbm(S, 8, 3, 131), r = RNG(4);
    for (let i = 0; i < S * S; i++) { const k = 0.5 + n[i] * 0.4; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 200 * k; h[i] = n[i]; }
    for (let k = 0; k < 3000; k++) { let x = Math.floor(r() * S), y = Math.floor(r() * S); const l = 4 + r() * 8, b = 0.7 + r() * 0.6; for (let j = 0; j < l; j++) { const i = (((y + j) % S) * S + (x + (j >> 2)) % S); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = clamp(col[i * 3] * b, 0, 255); h[i] += 0.2; } }
    return { color: col, height: h };
  }
};
function flameTexture() {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const c = cv.getContext('2d');
  const g = c.createRadialGradient(32, 92, 2, 32, 80, 50); g.addColorStop(0, 'rgba(255,250,210,1)'); g.addColorStop(0.25, 'rgba(255,190,60,.95)'); g.addColorStop(0.55, 'rgba(230,80,10,.6)'); g.addColorStop(1, 'rgba(120,10,0,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(32, 4); c.bezierCurveTo(52, 50, 60, 80, 50, 108); c.quadraticCurveTo(32, 126, 14, 108); c.bezierCurveTo(4, 80, 12, 50, 32, 4); c.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function softDotTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv);
}
function ringTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.strokeStyle = '#fff'; c.lineWidth = 6; c.shadowColor = '#fff'; c.shadowBlur = 10; c.beginPath(); c.arc(64, 64, 52, 0, TAU); c.stroke();
  c.lineWidth = 2; c.setLineDash([8, 6]); c.beginPath(); c.arc(64, 64, 40, 0, TAU); c.stroke(); return new THREE.CanvasTexture(cv);
}
function decalTexture(rgb) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), r = RNG(rgb.length * 7);
  for (let i = 0; i < 9; i++) { const x = 32 + (r() - 0.5) * 30, y = 32 + (r() - 0.5) * 30, rr = 4 + r() * 12; const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(${rgb},.9)`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ===================== MATERIALS & OCCLUSION SHADER =====================
const OCC = { uPlayer: { value: new THREE.Vector3() }, uCam: { value: new THREE.Vector3(10, 10, 10) } };
function addOcclusion(mat) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uPlayer = OCC.uPlayer; sh.uniforms.uCam = OCC.uCam;
    sh.vertexShader = 'varying vec3 vOccW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 occw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        occw = instanceMatrix * occw;
      #endif
      vOccW = (modelMatrix * occw).xyz;`);
    sh.fragmentShader = `uniform vec3 uPlayer; uniform vec3 uCam; varying vec3 vOccW;
      float occBayer(vec2 p){ p = mod(floor(p), 4.0); int i = int(p.x) + int(p.y) * 4;
        float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); return (m[i] + 0.5) / 16.0; }
      ` + sh.fragmentShader.replace('void main() {', `void main() {
      { vec3 tc = normalize(uCam - uPlayer); vec3 d = vOccW - (uPlayer + vec3(0.0, 0.9, 0.0)); float al = dot(d, tc);
        vec3 pp = d - tc * al; float r = length(pp);
        if (al > 0.6 && vOccW.y > 0.2) { float f = (1.0 - smoothstep(2.0, 4.6, r)) * smoothstep(0.6, 2.2, al);
          if (f * 0.82 > occBayer(gl_FragCoord.xy)) discard; } }`);
  };
  mat.customProgramCacheKey = () => 'occ1';
  return mat;
}
const MATS = {};
function M(key, o = {}) {
  const k = key + JSON.stringify(o); if (MATS[k]) return MATS[k];
  const p = { color: new THREE.Color(o.color || '#ffffff'), roughness: o.rough ?? 0.85, metalness: o.metal ?? 0 };
  if (o.tex && TEX[o.tex]) { p.map = TEX[o.tex]; if (TEX[o.tex + '_n']) { p.normalMap = TEX[o.tex + '_n']; p.normalScale = new THREE.Vector2(o.ns ?? 1, o.ns ?? 1); } }
  if (o.emissive) { p.emissive = new THREE.Color(o.emissive); p.emissiveIntensity = o.ei ?? 1; }
  if (o.flat) p.flatShading = true;
  if (o.transparent) { p.transparent = true; p.opacity = o.opacity ?? 0.6; p.depthWrite = false; }
  if (o.side) p.side = THREE.DoubleSide;
  const m = new THREE.MeshStandardMaterial(p); if (o.occ) addOcclusion(m); MATS[k] = m; return m;
}
function texRepeat(name, rx, ry) { // clones a texture with repeat for character parts
  const k = name + '@' + rx + 'x' + ry; if (TEX[k]) return k; const t = TEX[name].clone(); t.repeat.set(rx, ry); t.needsUpdate = true; TEX[k] = t;
  if (TEX[name + '_n']) { const n = TEX[name + '_n'].clone(); n.repeat.set(rx, ry); n.needsUpdate = true; TEX[k + '_n'] = n; } return k;
}
