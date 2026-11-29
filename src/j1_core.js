import * as THREE from 'three';
function mergeGeometries(list) {
  const parts = list.map(g => g.index ? g.toNonIndexed() : g), out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv']) { if (!parts.every(p => p.attributes[name])) continue; const size = parts[0].attributes[name].itemSize; const arr = new Float32Array(parts.reduce((s, p) => s + p.attributes[name].array.length, 0)); let o = 0; for (const p of parts) { arr.set(p.attributes[name].array, o); o += p.attributes[name].array.length; } out.setAttribute(name, new THREE.BufferAttribute(arr, size)); }
  return out;
}

// ===================== CORE UTILITIES =====================
// ---- virtual viewport: on a phone held upright the whole game is drawn rotated into landscape ----
let ROT = false; const VW = () => ROT ? innerHeight : innerWidth, VH = () => ROT ? innerWidth : innerHeight;
function vpt(x, y) { return ROT ? [y, innerWidth - x] : [x, y]; }
function vrect(el) { const r = el.getBoundingClientRect(); if (!ROT) return r; const [x1, y1] = vpt(r.left, r.top), [x2, y2] = vpt(r.right, r.bottom); const left = Math.min(x1, x2), top = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1); return { left, top, right: left + w, bottom: top + h, width: w, height: h, x: left, y: top }; }
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const TAU = Math.PI * 2;
function RNG(seed) { let a = seed >>> 0 || 7; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let UID = 1;
const uid = () => (Date.now() % 1e8) * 100 + (UID++ % 100) + Math.floor(Math.random() * 1e6) * 1e10;
function angleLerp(a, b, t) { let d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + d * t; }
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { } }

// tiny IndexedDB key/value store for an optional user-supplied sound pack
function idbOpen() { return new Promise((res, rej) => { try { const r = indexedDB.open('hollowmarch', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }); }
async function idbGet(k) { const db = await idbOpen(); return new Promise((res, rej) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function idbPut(k, v) { const db = await idbOpen(); return new Promise((res, rej) => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); }); }
// ===================== AUDIO (Web Audio synth) =====================
const AudioSys = {
  ctx: null, master: null, sfx: null, mus: null, enabled: true, noiseBuf: null, mood: null, musTimer: 0, drones: [], pv: 1, samples: {}, builtin: {}, recOn: lsGet('hollowmarch_rec') !== '0', ambNodes: [], ambT: 0, beatT: 0, beat: 0, intensity: 0,
  vol: Object.assign({ master: 0.8, music: 0.6, sfx: 0.8 }, (() => { try { return JSON.parse(lsGet('hollowmarch_vol') || '{}'); } catch (e) { return {}; } })()),
  setVol(k, v) { this.vol[k] = v; lsSet('hollowmarch_vol', JSON.stringify(this.vol)); if (!this.ctx) return; const t = this.ctx.currentTime; this.master.gain.setTargetAtTime(this.enabled ? this.vol.master : 0, t, 0.05); this.mus.gain.setTargetAtTime(0.4 * this.vol.music, t, 0.05); this.sfx.gain.setTargetAtTime(0.9 * this.vol.sfx, t, 0.05); },
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { }); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      this.ctx = new C();
      this.master = this.ctx.createGain(); this.master.gain.value = this.enabled ? this.vol.master : 0; this.master.connect(this.ctx.destination);
      const comp = this.ctx.createDynamicsCompressor(); comp.connect(this.master);
      this.sfx = this.ctx.createGain(); this.sfx.gain.value = 0.9 * this.vol.sfx; this.sfx.connect(comp);
      this.mus = this.ctx.createGain(); this.mus.gain.value = 0.4 * this.vol.music; this.amb = this.ctx.createGain(); this.amb.gain.value = 0.5; this.amb.connect(this.sfx); this.mus.connect(comp);
      const len = this.ctx.sampleRate * 2; this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      // reverb impulse
      this.verb = this.ctx.createConvolver(); const il = this.ctx.sampleRate * 2.4, ib = this.ctx.createBuffer(2, il, this.ctx.sampleRate);
      // stereo-decorrelated impulse: sparse early reflections, then a dense tail that darkens as it decays (one-pole lowpass sweeping down)
      const sr = this.ctx.sampleRate; for (let c = 0; c < 2; c++) { const ch = ib.getChannelData(c); let lp = 0; for (let i = 0; i < il; i++) { const k = i / il, a = 0.08 + 0.9 * Math.pow(1 - k, 2); lp += a * ((Math.random() * 2 - 1) - lp); ch[i] = lp * Math.pow(1 - k, 2.6) * (i < sr * 0.012 ? 0 : 1); }
        for (let r = 0; r < 9; r++) { const at = Math.floor(sr * (0.012 + Math.random() * 0.07)); ch[at] += (Math.random() < 0.5 ? -1 : 1) * (0.6 - r * 0.05); } }
      this.verb.buffer = ib; this.verbG = this.ctx.createGain(); this.verbG.gain.value = 0.3; this.verb.connect(this.verbG); this.verbG.connect(comp);
      if (this.mood) { const m = this.mood; this.mood = null; this.setMood(m); } this.restorePack();
    } catch (e) { this.ctx = null; }
  },
  toggle() { this.enabled = !this.enabled; if (this.master) this.master.gain.setTargetAtTime(this.enabled ? this.vol.master : 0, this.ctx.currentTime, 0.05); return this.enabled; },
  env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); },
  osc(type, f0, f1, t, dur, vol, dest, a = 0.005) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; f0 *= this.pv; f1 *= this.pv; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur); this.env(g, t, a, vol, dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + a + dur + 0.05); return o;
  },
  noise(t, dur, vol, ftype, f0, f1, dest, q = 1, a = 0.004) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true; const f = c.createBiquadFilter(); f.type = ftype; f.Q.value = q;
    f0 *= this.pv; f1 *= this.pv; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); const g = c.createGain(); this.env(g, t, a, vol, dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random()); s.stop(t + a + dur + 0.05);
  },
  play(name, vol = 1, x, z) {
    if (!this.ctx || !this.enabled) return;
    let pan = 0, dist = 0; if (x !== undefined && G.player) { const dx = x - G.player.x, dz = z - G.player.z; dist = Math.hypot(dx, dz); vol *= clamp(1.2 - dist / 26, 0, 1); if (vol < 0.03) return;
      if (typeof camera !== 'undefined') { const e = camera.matrixWorld.elements; pan = clamp((dx * e[0] + dz * e[2]) / 12, -0.85, 0.85); } }
    const c = this.ctx, t = c.currentTime + 0.005, V = this.verb; let D = this.sfx;
    // gentle per-play pitch variation so repeated sounds never sound machine-gunned
    this.pv = name === 'quest' || name === 'level' || name === 'shrine' ? 1 : 0.93 + Math.random() * 0.14;
    if (pan || dist > 6) { const P = c.createStereoPanner ? c.createStereoPanner() : null; let head = this.sfx; if (dist > 6) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = clamp(14000 - dist * 520, 1400, 14000); lp.connect(head); head = lp; } if (P) { P.pan.value = pan; P.connect(head); D = P; } else D = head; }
    let smp = this.samples[name], bg = 1, layer = false; if (!(smp && smp.length) && this.recOn && this.builtin[name]) { const B = this.builtin[name]; smp = B.bufs; bg = B.gain; layer = B.layer; }
    if (smp && smp.length) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = pick(smp); s.playbackRate.value = this.pv; g.gain.value = Math.min(1.5, vol) * bg; s.connect(g); g.connect(D); if (name === 'boom' || name === 'roar' || name === 'slam') g.connect(V); s.start(t); if (!layer) return; }
    switch (name) {
      case 'swing': this.noise(t, 0.16, 0.35 * vol, 'bandpass', 600, 2400, D, 2); break;
      case 'hit': this.osc('sine', 140, 45, t, 0.18, 0.6 * vol, D); this.noise(t, 0.08, 0.4 * vol, 'lowpass', 3000, 400, D); break;
      case 'block': this.osc('square', 900, 700, t, 0.12, 0.15 * vol, D); this.osc('triangle', 1800, 1500, t, 0.25, 0.12 * vol, V); break;
      case 'miss': this.noise(t, 0.1, 0.15 * vol, 'highpass', 3000, 5000, D); break;
      case 'fire': this.noise(t, 0.45, 0.4 * vol, 'lowpass', 300, 2500, D, 1, 0.05); this.osc('sawtooth', 90, 180, t, 0.35, 0.08 * vol, D); break;
      case 'boom': this.noise(t, 0.9, 0.7 * vol, 'lowpass', 1800, 80, D, 0.7); this.osc('sine', 80, 30, t, 0.6, 0.6 * vol, D); this.noise(t, 1.2, 0.2 * vol, 'lowpass', 900, 100, V); break;
      case 'frost': for (let i = 0; i < 5; i++) this.osc('sine', 1200 + i * 330, 600 + i * 200, t + i * 0.02, 0.7, 0.07 * vol, V); this.noise(t, 0.5, 0.25 * vol, 'highpass', 4000, 1500, D); break;
      case 'tele': this.osc('sine', 300, 1600, t, 0.18, 0.2 * vol, D); this.osc('sine', 1600, 200, t + 0.18, 0.25, 0.15 * vol, V); this.noise(t, 0.3, 0.12 * vol, 'bandpass', 800, 4000, D, 3); break;
      case 'bone': for (let i = 0; i < 3; i++) this.osc('square', 300 + Math.random() * 300, 120, t + i * 0.035, 0.05, 0.12 * vol, D); this.noise(t, 0.25, 0.2 * vol, 'bandpass', 1200, 600, D, 4); break;
      case 'raise': this.osc('sawtooth', 70, 140, t, 0.8, 0.12 * vol, D, 0.2); this.noise(t, 0.7, 0.2 * vol, 'lowpass', 200, 1200, V); for (let i = 0; i < 4; i++) this.osc('square', 200 + i * 40, 90, t + 0.2 + i * 0.07, 0.05, 0.1 * vol, D); break;
      case 'hex': this.osc('sawtooth', 220, 110, t, 0.6, 0.12 * vol, V); this.osc('sawtooth', 233, 117, t, 0.6, 0.12 * vol, V); break;
      case 'hymn': [220, 277, 330, 440].forEach((f, i) => this.osc('triangle', f, f, t + i * 0.05, 1.2, 0.12 * vol, V, 0.05)); break;
      case 'pickup': this.osc('triangle', 520, 780, t, 0.08, 0.2 * vol, D); break;
      case 'gold': [1500, 1900, 2400].forEach((f, i) => this.osc('sine', f, f * 0.98, t + i * 0.04, 0.18, 0.08 * vol, D)); break;
      case 'drop': this.osc('sine', 300, 120, t, 0.12, 0.2 * vol, D); this.noise(t, 0.06, 0.15 * vol, 'lowpass', 1500, 300, D); break;
      case 'rune': [660, 990, 1320].forEach((f, i) => this.osc('sine', f, f, t + i * 0.06, 0.6, 0.08 * vol, V)); break;
      case 'potion': for (let i = 0; i < 3; i++) this.osc('sine', 300 + i * 40, 160, t + i * 0.12, 0.1, 0.25 * vol, D); break;
      case 'level': [294, 349, 440, 587, 698].forEach((f, i) => this.osc('triangle', f, f, t + i * 0.09, 0.9, 0.15 * vol, V, 0.02)); break;
      case 'mdie': this.osc('sawtooth', 160, 50, t, 0.4, 0.15 * vol, D); this.noise(t, 0.35, 0.25 * vol, 'lowpass', 900, 120, D); break;
      case 'phurt': this.noise(t, 0.18, 0.35 * vol, 'bandpass', 500, 260, D, 3); this.osc('sawtooth', 130, 90, t, 0.15, 0.1 * vol, D); break;
      case 'portal': this.osc('sine', 200, 800, t, 1.0, 0.15 * vol, V, 0.2); this.osc('sine', 203, 810, t, 1.0, 0.15 * vol, V, 0.2); this.noise(t, 1, 0.15 * vol, 'bandpass', 400, 2000, D, 2, 0.3); break;
      case 'click': this.osc('square', 1400, 1100, t, 0.03, 0.06 * vol, D); break;
      case 'shrine': [196, 247, 294, 392].forEach((f, i) => this.osc('sine', f, f, t, 2, 0.1 * vol, V, 0.3)); break;
      case 'chest': this.noise(t, 0.4, 0.3 * vol, 'bandpass', 300, 180, D, 6, 0.05); this.osc('square', 90, 70, t + 0.25, 0.1, 0.12 * vol, D); break;
      case 'barrel': this.noise(t, 0.3, 0.5 * vol, 'lowpass', 1200, 200, D); for (let i = 0; i < 4; i++) this.osc('triangle', 180 + Math.random() * 200, 90, t + i * 0.04, 0.08, 0.15 * vol, D); break;
      case 'roar': this.osc('sawtooth', 110, 55, t, 1.4, 0.3 * vol, D, 0.1); this.osc('sawtooth', 116, 52, t, 1.4, 0.3 * vol, D, 0.1); this.noise(t, 1.3, 0.4 * vol, 'lowpass', 700, 150, V, 1, 0.1); break;
      case 'slam': this.osc('sine', 60, 25, t, 0.8, 0.8 * vol, D); this.noise(t, 0.6, 0.6 * vol, 'lowpass', 600, 60, D); break;
      case 'poison': this.noise(t, 0.6, 0.3 * vol, 'bandpass', 300, 900, D, 5, 0.05); this.osc('sine', 90, 70, t, 0.5, 0.15 * vol, D, 0.05); break;
      case 'arrow': this.noise(t, 0.12, 0.25 * vol, 'highpass', 2000, 5000, D); this.osc('triangle', 400, 200, t, 0.05, 0.1 * vol, D); break;
      case 'zap': this.noise(t, 0.25, 0.35 * vol, 'highpass', 3000, 6000, D); this.osc('sawtooth', 1400, 200, t, 0.22, 0.08 * vol, D); this.osc('square', 3000, 900, t + 0.05, 0.12, 0.05 * vol, D); break;
      case 'spark': this.noise(t, 0.12, 0.3 * vol, 'highpass', 5000, 2000, D); this.osc('square', 2000, 600, t, 0.08, 0.06 * vol, D); break;
      case 'quest': [392, 494, 587, 784].forEach((f, i) => this.osc('triangle', f, f, t + i * 0.14, 1.1, 0.13 * vol, V, 0.02)); break;
      case 'error': this.osc('square', 160, 140, t, 0.15, 0.1 * vol, D); break;
      case 'step_dirt': this.noise(t, 0.07, 0.16 * vol, 'bandpass', 900, 350, D, 1.2, 0.003); this.osc('sine', 95, 60, t, 0.05, 0.12 * vol, D); break;
      case 'step_mud': this.noise(t, 0.14, 0.2 * vol, 'lowpass', 700, 180, D, 3, 0.01); this.noise(t + 0.06, 0.08, 0.08 * vol, 'bandpass', 1600, 2400, D, 6); break;
      case 'step_stone': this.noise(t, 0.05, 0.14 * vol, 'highpass', 1800, 900, D, 0.8, 0.002); this.osc('triangle', 180, 120, t, 0.04, 0.07 * vol, D); this.noise(t, 0.12, 0.04 * vol, 'highpass', 2000, 1000, V); break;
      case 'drip': { const f = 1400 + Math.random() * 900; this.osc('sine', f, f * 0.55, t, 0.09, 0.09 * vol, V, 0.002); this.osc('sine', f * 1.5, f * 0.8, t, 0.05, 0.03 * vol, D, 0.002); break; }
      case 'crackle': for (let i = 0; i < 4; i++) this.noise(t + Math.random() * 0.25, 0.015, 0.12 * vol, 'highpass', 2500 + Math.random() * 3000, 1500, D, 1, 0.001); break;
      case 'croak': { const n = 2 + Math.floor(Math.random() * 3), f = 150 + Math.random() * 90; for (let i = 0; i < n; i++) { this.osc('sawtooth', f, f * 0.8, t + i * 0.11, 0.07, 0.05 * vol, D, 0.01); this.noise(t + i * 0.11, 0.07, 0.04 * vol, 'bandpass', f * 4, f * 3, D, 8); } break; }
      case 'bell': [1, 2.76, 5.4].forEach((m, i) => this.osc('sine', 220 * m, 220 * m, t, 3.2 - i, 0.05 * vol / (i + 1), V, 0.003)); break;
      case 'tom': this.osc('sine', 110, 48, t, 0.35, 0.3 * vol, this.mus, 0.002); this.noise(t, 0.05, 0.08 * vol, 'lowpass', 900, 200, this.mus); break;
      case 'snare': this.noise(t, 0.16, 0.09 * vol, 'bandpass', 1800, 900, this.mus, 0.9, 0.002); this.osc('triangle', 220, 160, t, 0.06, 0.05 * vol, this.mus); break;
    }
  },
  setMood(m) {
    if (this.mood === m) return; this.mood = m; if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    this.drones.forEach(d => { try { d.g.gain.setTargetAtTime(0.0001, t, 0.8); d.o.forEach(o => o.stop(t + 4)); } catch (e) { } });
    this.drones = []; this.ambNodes.forEach(n => { try { n.g.gain.setTargetAtTime(0.0001, t, 0.8); n.s.stop(t + 4); n.l && n.l.stop(t + 4); } catch (e) { } }); this.ambNodes = [];
    if (m && m !== 'title') this.startWind(m);
    if (m === 'title' || !m) { if (m !== 'title') return; }
    const roots = { title: 73.4, town: 98, wild: 82.4, dungeon: 65.4, boss: 55 };
    const root = roots[m] || 73.4;
    const g = c.createGain(); g.gain.value = 0.0001; g.gain.setTargetAtTime(m === 'boss' ? 0.22 : 0.16, t, 2);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = m === 'town' ? 900 : 520; f.Q.value = 2;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 260; lfo.connect(lg); lg.connect(f.frequency);
    const os = [lfo];
    [[1, 0], [1.5, 4], [2, -5], [0.5, 2]].forEach(([mul, det]) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = root * mul; o.detune.value = det; o.connect(f); os.push(o); });
    f.connect(g); g.connect(this.mus); g.connect(this.verb); os.forEach(o => o.start(t));
    this.drones.push({ g, o: os });
  },
  startWind(m) { // looping filtered-noise wind bed with a slow gust LFO on level and cutoff
    const c = this.ctx, t = c.currentTime, s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.value = m === 'dungeon' || m === 'boss' ? 220 : 480;
    const g = c.createGain(); g.gain.value = 0.0001; g.gain.setTargetAtTime({ town: 0.1, wild: 0.16, dungeon: 0.09, boss: 0.08 }[m] || 0.1, t, 2);
    const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.09 + Math.random() * 0.05; lg.gain.value = f.frequency.value * 0.6; l.connect(lg); lg.connect(f.frequency);
    s.connect(f); f.connect(g); g.connect(this.amb); if (m === 'dungeon' || m === 'boss') g.connect(this.verb); s.start(t, Math.random()); l.start(t); this.ambNodes.push({ s, l, g });
    if (this.verbG) this.verbG.gain.setTargetAtTime({ town: 0.22, wild: 0.16, dungeon: 0.55, boss: 0.45 }[m] || 0.3, t, 0.5);
  },
  tickAmb(dt) {
    this.ambT -= dt; if (this.ambT > 0) return; const m = this.mood;
    if (m === 'dungeon') { this.ambT = rnd(0.5, 2.2); this.play('drip', rnd(0.4, 1)); if (chance(0.03)) this.play('bell', 0.6); }
    else if (m === 'town') { this.ambT = rnd(0.15, 0.6); if (G.player && G.zone && G.zone.id === 'town') { const d = Math.hypot(G.player.x - 44, G.player.z - 44); this.play('crackle', clamp(1.2 - d / 18, 0.05, 1)); } }
    else if (m === 'wild') { this.ambT = rnd(1.2, 4); this.play('croak', rnd(0.3, 0.9)); }
    else this.ambT = 2;
  },
  tickBeat(dt) { // combat layer: drums fade in while foes hunt the hero
    const p = G.player, z = G.zone; let n = 0; if (p && z && z.monsters) for (const m of z.monsters) if (!m.dead && m.state === 'chase' && Math.abs(m.x - p.x) < 16 && Math.abs(m.z - p.z) < 16) n += m.boss || m.unique ? 4 : m.champ ? 2 : 1;
    this.intensity = lerp(this.intensity, clamp(n / 6, 0, 1), Math.min(1, dt * 1.5)); if (this.intensity < 0.12) return;
    this.beatT -= dt; if (this.beatT > 0) return; const bpm = this.mood === 'boss' ? 132 : 108; this.beatT = 60 / bpm / 2; const b = this.beat++ % 8, v = this.intensity;
    if (b === 0 || b === 3 || b === 6) this.play('tom', v * (b === 0 ? 1 : 0.7)); if ((b === 4) && v > 0.4) this.play('snare', v); if (b === 2 && v > 0.7) this.play('tom', v * 0.5);
  },
  async loadPack(files) { if (!this.ctx) this.init(); if (!this.ctx) return 0; let n = 0; const store = [];
    for (const f of files) { const key = f.name.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[-_ ]?\d+$/, ''); if (!key) continue; try { const ab = await f.arrayBuffer(); const buf = await this.ctx.decodeAudioData(ab.slice(0)); (this.samples[key] = this.samples[key] || []).push(buf); store.push({ key, ab }); n++; } catch (e) { } }
    try { await idbPut('pack', (await idbGet('pack') || []).concat(store)); } catch (e) { } return n; },
  async restorePack() { try { const list = await idbGet('pack'); if (!list || !list.length || !this.ctx) return; for (const e of list) { try { const buf = await this.ctx.decodeAudioData(e.ab.slice(0)); (this.samples[e.key] = this.samples[e.key] || []).push(buf); } catch (er) { } } } catch (e) { } },
  clearPack() { this.samples = {}; try { idbPut('pack', []); } catch (e) { } },
  tickMusic(dt) {
    if (!this.ctx || !this.enabled || !this.mood) return; if (this.mood !== 'title') { this.tickAmb(dt); this.tickBeat(dt); }
    this.musTimer -= dt; if (this.musTimer > 0) return;
    const m = this.mood; this.musTimer = m === 'town' ? rnd(1.2, 2.6) : m === 'boss' ? rnd(0.6, 1.2) : rnd(2.5, 5.5);
    const scale = [0, 3, 5, 7, 10, 12, 15]; const roots = { title: 146.8, town: 196, wild: 164.8, dungeon: 130.8, boss: 110 };
    const r = roots[m] || 146.8, f = r * Math.pow(2, pick(scale) / 12) * (chance(0.3) ? 2 : 1), t = this.ctx.currentTime;
    if (m === 'town') { // plucked lute-ish arpeggio
      for (let i = 0; i < 3; i++) { const ff = r * Math.pow(2, pick(scale) / 12); this.osc('triangle', ff, ff * 0.995, t + i * 0.22, 0.9, 0.05, this.mus, 0.003); }
    } else if (m === 'boss') { this.osc('sawtooth', f / 2, f / 2, t, 0.5, 0.05, this.mus, 0.01); this.noise(t, 0.25, 0.08, 'lowpass', 200, 60, this.mus); }
    else { this.osc('sine', f, f, t, 3.5, 0.05, this.verb, 0.4); this.osc('sine', f * 2.01, f * 2.01, t, 2.5, 0.015, this.verb, 0.4); }
  }
};
