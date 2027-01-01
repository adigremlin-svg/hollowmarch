// ===================== v142: our own sound effects =====================
// 60 sounds in 176 takes, all worked out by assets_embed/sounds/synth.py (no recordings): struck metal, wood and bone,
// air, grit, water, spells, and a modelled throat for the heroes' and the monsters' voices. They are the default set;
// the older recordings (Flare, Kenney) stay one tap away in the menu.
const SND = { old: lsGet('hollowmarch_oldsnd') === '1', A: null, B: null, done: false,
  use(old) { SND.old = old; lsSet('hollowmarch_oldsnd', old ? '1' : '0'); if (SND.A && SND.B) AudioSys.builtin = old ? SND.B : SND.A; } };
AudioSys.decodeBuiltins = wrap(AudioSys.decodeBuiltins, function (orig) { // one run for all callers, so the older set never lands in ours
  if (this._snd || !this.ctx) return this._snd; return this._snd = SND.load.call(this, orig); });
SND.load = async function (orig) { const A = {};
  const mine = Promise.all(Object.entries(HM_SND).map(async ([n, [gain, layer, takes]]) => { const bufs = (await Promise.all(takes.map(s => this.ctx.decodeAudioData(b64buf(s)).catch(() => null)))).filter(Boolean); if (bufs.length) A[n] = { bufs, gain, layer: !!layer }; }));
  await Promise.all([mine, orig.call(this)]); // the older set fills its own table meanwhile
  SND.B = this.builtin; SND.A = { ...SND.B, ...A }; this.builtin = SND.old ? SND.B : SND.A; SND.done = true;
};
assetMenuHTML = wrap(assetMenuHTML, function (orig, ...a) { return orig(...a).replace('Recorded sound effects</label>', `Full sound effects</label><label class="vol"><input type="checkbox" id="oldSndChk"${SND.old ? ' checked' : ''} style="flex:0">Older recorded sounds</label>`); });
document.addEventListener('change', e => { if (e.target && e.target.id === 'oldSndChk') { SND.use(e.target.checked); AudioSys.play('swing'); setTimeout(() => AudioSys.play('hit'), 160); } });
try { LANGX.map.set('Full sound effects', 'Efecte sonore complete'); LANGX.map.set('Older recorded sounds', 'Sunetele vechi, înregistrate'); } catch (e) { }
window.__SND = SND;
