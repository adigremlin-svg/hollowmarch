// ===================== v37: zone music =====================
// An original generative score per zone (no recordings): chord progressions in a mode chosen for the place,
// pads, bass, and a lead instrument that suits it (lute in Cinderwatch, glass bells in the salt, a low flute in the fens,
// a choir in the crypts). Scheduled a bar ahead on the Web Audio clock. The recorded battle loop still takes over for bosses.
const MODES = { ionian: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], aeolian: [0, 2, 3, 5, 7, 8, 10], locrian: [0, 1, 3, 5, 6, 8, 10], harmonic: [0, 2, 3, 5, 7, 8, 11] };
const MSTYLES = {
  town: { bpm: 76, root: 146.8, mode: 'dorian', prog: [0, 6, 2, 3, 0, 5, 3, 4], pad: 'soft', arp: 'pluck', lead: 'pluck', leadP: 0.35, bass: 1, gain: 1 },
  saltreach: { bpm: 72, root: 164.8, mode: 'lydian', prog: [0, 1, 4, 0, 5, 1, 3, 4], pad: 'soft', arp: 'bell', lead: 'pluck', leadP: 0.25, bass: 1, gain: 0.9 },
  stillhold: { bpm: 60, root: 130.8, mode: 'aeolian', prog: [0, 5, 3, 4, 0, 3, 6, 4], pad: 'choir', arp: 'pluck', lead: 'flute', leadP: 0.3, bass: 1, gain: 1 },
  wild: { bpm: 58, root: 82.4, mode: 'aeolian', prog: [0, 0, 5, 6, 0, 3, 4, 4], pad: 'dark', lead: 'flute', leadP: 0.3, bass: 1, gain: 1 },
  barrens: { bpm: 64, root: 110, mode: 'lydian', prog: [0, 1, 0, 6, 0, 1, 4, 3], pad: 'glass', arp: 'bell', lead: 'bell', leadP: 0.2, bass: 0, gain: 1.6 },
  weald: { bpm: 54, root: 65.4, mode: 'aeolian', prog: [0, 5, 2, 6, 0, 3, 5, 4], pad: 'strings', lead: 'flute', leadP: 0.22, bass: 1, gain: 1 },
  crypt: { bpm: 48, root: 65.4, mode: 'phrygian', prog: [0, 1, 0, 6, 0, 1, 3, 1], pad: 'choir', lead: 'toll', leadP: 0, bass: 1, gain: 0.95 },
  glass: { bpm: 52, root: 87.3, mode: 'phrygian', prog: [0, 1, 6, 0, 3, 1, 6, 1], pad: 'glass', arp: 'bell', lead: 'bell', leadP: 0.15, bass: 1, gain: 0.85 },
  cloister: { bpm: 50, root: 73.4, mode: 'harmonic', prog: [0, 5, 3, 4, 0, 1, 4, 4], pad: 'choir', lead: 'flute', leadP: 0.18, bass: 1, gain: 0.95 },
  rift: { bpm: 70, root: 61.7, mode: 'locrian', prog: [0, 4, 1, 4, 0, 6, 1, 4], pad: 'strings', arp: 'pulse', lead: 'bell', leadP: 0.12, bass: 2, gain: 1.5 },
  emberfall: { bpm: 66, root: 138.6, mode: 'dorian', prog: [0, 3, 6, 4, 0, 5, 3, 4], pad: 'strings', arp: 'pluck', lead: 'flute', leadP: 0.3, bass: 1, gain: 1 },
  steppe: { bpm: 60, root: 77.8, mode: 'phrygian', prog: [0, 1, 0, 5, 0, 1, 6, 4], pad: 'dark', arp: 'pulse', lead: 'flute', leadP: 0.2, bass: 2, gain: 1.3 },
  forge: { bpm: 56, root: 58.3, mode: 'harmonic', prog: [0, 1, 4, 4, 0, 5, 1, 4], pad: 'strings', arp: 'pulse', lead: 'toll', leadP: 0, bass: 2, gain: 1.4 },
  lair: { bpm: 60, root: 55, mode: 'harmonic', prog: [0, 5, 4, 4, 0, 1, 4, 4], pad: 'choir', arp: 'pulse', lead: 'toll', leadP: 0, bass: 2, gain: 1.5 },
};
const ZONE_MSTYLE = id => ({ town: 'town', saltreach: 'saltreach', stillhold: 'stillhold', wild: 'wild', barrens: 'barrens', weald: 'weald', oss1: 'crypt', oss2: 'crypt', chapel: 'crypt', glass1: 'glass', glass2: 'glass', cloister1: 'cloister', cloister2: 'cloister', rift: 'rift', sanctum: 'lair', throne: 'lair', apex: 'lair', vault: 'lair', emberfall: 'emberfall', steppe: 'steppe', forge1: 'forge', forge2: 'forge', pyre: 'lair' }[id] || 'crypt');
const ZMUS = {
  on: lsGet('hollowmarch_zmus') !== '0', style: null, next: 0, bar: 0, melo: 0, out: null,
  hz(S, deg, oct = 0) { const M = MODES[S.mode], n = M.length, o = Math.floor(deg / n), d = ((deg % n) + n) % n; return S.root * Math.pow(2, (M[d] + 12 * (o + oct)) / 12); },
  bus(c) { if (this.out && this.out.context === c) return this.out; const g = c.createGain(); g.gain.value = 4; g.connect(AudioSys.mus); this.out = g; return g; },
  env(c, g, t, a, d, peak, rel = 0.6) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + Math.max(a, d - rel)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); },
  voice(c, type, f, t, dur, peak, a, opt = {}) {
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; if (opt.det) o.detune.value = opt.det;
    let node = o; if (opt.lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = opt.lp; fl.Q.value = opt.q || 0.7; o.connect(fl); node = fl; }
    if (opt.bp) { const out = c.createGain(); out.gain.value = 1; for (const [fq, q, gn] of opt.bp) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fq; b.Q.value = q; const bg = c.createGain(); bg.gain.value = gn; node.connect(b); b.connect(bg); bg.connect(out); } node = out; }
    if (opt.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = opt.vib; lg.gain.value = f * 0.006; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.1); }
    node.connect(g); this.env(c, g, t, a, dur, peak, opt.rel ?? Math.min(0.8, dur * 0.5)); g.connect(this.bus(c)); if (opt.wet && AudioSys.verb) { const w = c.createGain(); w.gain.value = opt.wet; g.connect(w); w.connect(AudioSys.verb); }
    o.start(t); o.stop(t + dur + 0.05);
  },
  pad(c, S, fs, t, dur) {
    const k = S.gain;
    for (const f of fs) {
      if (S.pad === 'soft') { this.voice(c, 'triangle', f, t, dur, 0.022 * k, 0.9, { lp: 1400, wet: 0.5 }); this.voice(c, 'sine', f * 2, t, dur, 0.008 * k, 1.2, { det: 6, wet: 0.5 }); }
      else if (S.pad === 'dark') { this.voice(c, 'sawtooth', f, t, dur, 0.012 * k, 1.6, { lp: 420, wet: 0.5, det: -5 }); this.voice(c, 'sine', f / 2, t, dur, 0.02 * k, 1.6, { wet: 0.2 }); }
      else if (S.pad === 'strings') { this.voice(c, 'sawtooth', f, t, dur, 0.011 * k, 1.4, { lp: 900, det: 7, wet: 0.5 }); this.voice(c, 'sawtooth', f, t, dur, 0.011 * k, 1.4, { lp: 900, det: -7, wet: 0.5 }); }
      else if (S.pad === 'choir') { this.voice(c, 'sawtooth', f * 2, t, dur, 0.03 * k, 1.5, { bp: [[700, 6, 1], [1150, 8, 0.6], [2600, 10, 0.25]], vib: 4.6, wet: 0.8 }); }
      else if (S.pad === 'glass') { this.voice(c, 'sine', f * 2, t, dur, 0.016 * k, 1.2, { wet: 0.8 }); this.voice(c, 'sine', f * 4.01, t, dur, 0.006 * k, 1.6, { wet: 0.9 }); }
    }
  },
  note(c, S, kind, f, t, dur, v = 1) {
    const k = S.gain * v;
    if (kind === 'pluck') { this.voice(c, 'triangle', f, t, Math.min(1.4, dur + 0.6), 0.05 * k, 0.005, { lp: 2400, rel: 1.2, wet: 0.35 }); this.voice(c, 'square', f, t, 0.25, 0.008 * k, 0.003, { lp: 1800, rel: 0.22 }); }
    else if (kind === 'bell') { this.voice(c, 'sine', f * 2, t, 2.6, 0.035 * k, 0.004, { rel: 2.5, wet: 0.9 }); this.voice(c, 'sine', f * 5.42, t, 1.2, 0.01 * k, 0.003, { rel: 1.15, wet: 0.9 }); }
    else if (kind === 'flute') { this.voice(c, 'sine', f * 2, t, dur, 0.04 * k, 0.12, { vib: 5.2, wet: 0.6, rel: Math.min(0.5, dur * 0.4) }); this.voice(c, 'triangle', f * 4, t, dur, 0.005 * k, 0.15, { vib: 5.2, wet: 0.6 }); }
    else if (kind === 'toll') { this.voice(c, 'sine', f, t, 5, 0.05 * k, 0.005, { rel: 4.8, wet: 1 }); this.voice(c, 'sine', f * 2.76, t, 3, 0.018 * k, 0.005, { rel: 2.9, wet: 1 }); this.voice(c, 'sine', f * 5.4, t, 1.5, 0.008 * k, 0.003, { rel: 1.4, wet: 1 }); }
    else if (kind === 'pulse') { this.voice(c, 'sawtooth', f, t, 0.22, 0.02 * k, 0.005, { lp: 600, q: 4, rel: 0.2 }); }
    else if (kind === 'bass') { this.voice(c, 'sine', f, t, dur, 0.06 * k, 0.04, { rel: 0.5 }); this.voice(c, 'triangle', f, t, dur, 0.02 * k, 0.04, { lp: 400 }); }
  },
  scheduleBar(c, S, t) {
    const beat = 60 / S.bpm, barLen = beat * 4, step = this.bar % S.prog.length, deg = S.prog[step];
    const chord = [deg, deg + 2, deg + 4].map(d => this.hz(S, d)); this.pad(c, S, chord, t, barLen + 0.4);
    if (S.bass === 1) this.note(c, S, 'bass', this.hz(S, deg, -1), t, barLen * 0.95);
    else if (S.bass === 2) for (let i = 0; i < 4; i++) this.note(c, S, 'bass', this.hz(S, deg, -1), t + i * beat, beat * 0.8, i ? 0.6 : 1);
    if (S.arp) { const n = S.arp === 'pulse' ? 8 : S.bpm > 70 ? 8 : 4, dt = barLen / n, pat = [0, 1, 2, 1, 0, 2, 1, 2];
      for (let i = 0; i < n; i++) { if (S.arp === 'bell' && Math.random() < 0.45) continue; const d = deg + [0, 2, 4][pat[i % 8]] + (S.arp === 'bell' ? 7 : 0); this.note(c, S, S.arp, this.hz(S, d), t + i * dt, dt * 1.6, S.arp === 'pulse' ? (i % 2 ? 0.5 : 1) : 0.7); } }
    if (S.lead === 'toll') { if (step % 2 === 0) this.note(c, S, 'toll', this.hz(S, deg, -1), t + 0.02, 5); }
    else if (S.leadP > 0) { // a slow random walk that leans on chord tones, with rests
      const n = S.lead === 'flute' ? 2 : 4, dt = barLen / n;
      for (let i = 0; i < n; i++) { if (Math.random() > S.leadP * (this.bar % 8 < 4 ? 1.4 : 0.9)) continue; this.melo += pick([-2, -1, -1, 1, 1, 2, 0]); this.melo = clamp(this.melo, 0, 9);
        let d = deg + this.melo; if (i === 0) d = deg + [0, 2, 4][Math.floor(Math.random() * 3)] + 7; this.note(c, S, S.lead, this.hz(S, d, S.lead === 'bell' ? 0 : 1), t + i * dt + (Math.random() < 0.3 ? dt * 0.5 : 0), dt * (S.lead === 'flute' ? 0.95 : 0.6)); } }
    this.bar++; return barLen;
  },
  tick() {
    const A = AudioSys, c = A.ctx; if (!c || !A.enabled || !this.on || !A.mood || A.mood === 'title' || A.trackSrc || !G.zone) return false;
    const key = ZONE_MSTYLE(G.zone.id), S = MSTYLES[key]; if (key !== this.style) { this.style = key; this.bar = 0; this.melo = 4; this.next = Math.max(this.next, c.currentTime + 0.4); }
    if (this.next < c.currentTime) this.next = c.currentTime + 0.1;
    while (this.next < c.currentTime + 0.6) this.next += this.scheduleBar(c, S, this.next);
    return true;
  },
};
AudioSys.tickMusic = wrap(AudioSys.tickMusic, function (orig, dt) {
  if (ZMUS.on && this.ctx && !this.trackSrc && this.mood && this.mood !== 'title') this.musTimer = 99; // our score replaces the old random notes
  const r = orig.call(this, dt); try { ZMUS.tick(); } catch (e) { console.warn('zmus', e); ZMUS.on = false; } return r;
});
AudioSys.setMood = wrap(AudioSys.setMood, function (orig, m) { const r = orig.call(this, m); try { if (ZMUS.on && this.ctx && m !== 'title') this.drones.forEach(d => d.g.gain.setTargetAtTime(0.05, this.ctx.currentTime, 2)); } catch (e) { } return r; });
{ const prev = assetMenuHTML; assetMenuHTML = function () { return prev() + `<label class="vol"><input type="checkbox" id="zmusChk"${ZMUS.on ? ' checked' : ''} style="flex:0">Zone music</label>`; };
  document.addEventListener('change', e => { if (e.target && e.target.id === 'zmusChk') { ZMUS.on = e.target.checked; lsSet('hollowmarch_zmus', ZMUS.on ? '1' : '0'); if (!ZMUS.on) AudioSys.musTimer = 0; } }); }
window.__ZM = { ZMUS, MSTYLES, ZONE_MSTYLE };
