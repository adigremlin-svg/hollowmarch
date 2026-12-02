// ===================== v72: recorded zone music (Flare soundtrack, CC-BY-SA 3.0) =====================
// Orchestral tracks from the Flare game's soundtrack play per zone (town, wilds, crypts, vaults, caves, the ash
// steppe) and on the title screen. They are streamed, not embedded: from the music/ folder next to the game on the
// web build, from the GitHub Pages copy elsewhere. If a track cannot be loaded, or "Recorded music" is switched off,
// the generated zone music plays as before. The boss battle loop still takes over in boss fights.
const FMUS = {
  ON: lsGet('hollowmarch_fmus') !== '0', VOL: 0.55, FADE: 1.6,
  Z: {
    title: 'title_theme', town: 'town_theme', saltreach: 'town_theme', stillhold: 'town_theme', emberfall: 'town_theme',
    wild: 'overworld_theme', barrens: 'overworld_theme', weald: 'forest_theme', steppe: 'battle_theme',
    oss1: 'dungeon_theme', oss2: 'dungeon_theme', chapel: 'dungeon_theme', sanctum: 'dungeon_theme', rift: 'battle_theme',
    glass1: 'magical_theme', glass2: 'magical_theme', throne: 'magical_theme', vault: 'magical_theme',
    cloister1: 'cave_theme', cloister2: 'cave_theme', apex: 'cave_theme', forge1: 'cave_theme', forge2: 'cave_theme', pyre: 'cave_theme',
  },
  cur: null, name: null, failed: new Set(), playing: false,
  base() { const h = location.hostname; return /github\.io$/.test(h) || h === 'localhost' || h === '127.0.0.1' ? 'music/' : 'https://adigremlin-svg.github.io/hollowmarch/music/'; },
  want() {
    const A = AudioSys; if (!this.ON || !A.ctx || !A.enabled || !A.mood) return null;
    if (A.mood === 'title') return this.Z.title; if (A.trackSrc) return null; // the boss loop has the floor
    const z = G.zone; if (!z) return null; const n = this.Z[z.id] || (z.id && z.id.startsWith('rift') ? 'battle_theme' : null); return n && !this.failed.has(n) ? n : null;
  },
  make(n) {
    const A = AudioSys, c = A.ctx, el = new Audio(); el.crossOrigin = 'anonymous'; el.loop = true; el.preload = 'auto'; el.src = this.base() + n + '.mp3';
    const g = c.createGain(); g.gain.value = 0.0001; let src = null; try { src = c.createMediaElementSource(el); src.connect(g); g.connect(A.mus); } catch (e) { return null; }
    const t = { n, el, g, ok: false };
    el.addEventListener('playing', () => { t.ok = true; });
    el.addEventListener('error', () => { this.failed.add(n); if (this.cur === t) { this.cur = null; this.name = null; this.playing = false; } });
    return t;
  },
  fadeOut(t) { if (!t) return; const c = AudioSys.ctx; t.g.gain.setTargetAtTime(0.0001, c.currentTime, this.FADE / 3); setTimeout(() => { try { t.el.pause(); t.el.removeAttribute('src'); t.el.load(); t.g.disconnect(); } catch (e) { } }, this.FADE * 1000 + 600); },
  tick() {
    const n = this.want();
    if (n === this.name) { this.playing = !!(this.cur && this.cur.ok && !this.cur.el.paused); return; }
    this.fadeOut(this.cur); this.cur = null; this.name = n; this.playing = false; if (!n) return;
    const t = this.make(n); if (!t) { this.failed.add(n); this.name = null; return; } this.cur = t;
    const c = AudioSys.ctx; t.g.gain.setTargetAtTime(this.VOL, c.currentTime + 0.2, this.FADE / 3);
    const p = t.el.play(); if (p && p.catch) p.catch(() => { if (this.cur === t) this.name = null; }); // retried on the next tick (needs a user gesture first)
  },
};
// the generated score steps aside while a recorded track is actually playing
ZMUS.tick = wrap(ZMUS.tick, function (orig) { if (FMUS.playing) return false; return orig.call(this); });
AudioSys.tickMusic = wrap(AudioSys.tickMusic, function (orig, dt) {
  try { FMUS.tick(); } catch (e) { console.warn('fmus', e); }
  if (FMUS.playing && this.ctx && this.mood && this.mood !== 'title') this.musTimer = 99; // no random procedural notes over the track
  return orig.call(this, dt);
});
// the old drones stay low under a track
AudioSys.setMood = wrap(AudioSys.setMood, function (orig, m) { const r = orig.call(this, m); try { if (FMUS.ON && this.ctx) this.drones.forEach(d => d.g.gain.setTargetAtTime(0.03, this.ctx.currentTime, 2)); } catch (e) { } return r; });
{ const prev = assetMenuHTML; assetMenuHTML = function () { return prev() + `<label class="vol"><input type="checkbox" id="fmusChk"${FMUS.ON ? ' checked' : ''} style="flex:0">Recorded music</label>`; };
  document.addEventListener('change', e => { if (e.target && e.target.id === 'fmusChk') { FMUS.ON = e.target.checked; lsSet('hollowmarch_fmus', FMUS.ON ? '1' : '0'); } }); }
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred13) { h.dataset.cred13 = 1; h.insertAdjacentHTML('beforeend', ' Zone music: <b>Flare</b> soundtrack (flarerpg.org, CC-BY-SA 3.0).'); } });
window.__FM = FMUS;
try { if (typeof RO_EXACT !== 'undefined') RO_EXACT['Recorded music'] = 'Muzică înregistrată'; } catch (e) { }
