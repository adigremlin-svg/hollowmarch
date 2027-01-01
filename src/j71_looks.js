// ===================== v75: hero looks =====================
// One look a class since v117 (the borrowed extra figures were removed in v142: the hero's look now follows the armour
// they wear, see j117_hero.js). The plumbing stays for saves that remember an older look and for looks to come.
const LOOKS = {
  // class: [[look key, label]] (the first is the class's own model)
  BY: Object.fromEntries(['warden', 'emberwitch', 'bonebinder', 'tidecaller'].map(k => [k, [[k, 'Hollowmarch']]])),
  sel: {}, want: null,
  ok(cls, key) { return !!(this.BY[cls] && this.BY[cls].some(([k]) => k === key)); },
  current(cls) { const k = this.sel[cls]; return this.ok(cls, k) ? k : cls; },
};
KK.byPreset = null;
// keep:'*' means every static mesh of that model stays (the new models carry no weapons of their own)
KK.build = wrap(KK.build, function (orig, key, preset) {
  const C = this.MAP[key]; if (C && C.keep === '*') { const T = this.tpl[C.src]; const names = []; if (T) T.scene.traverse(o => { if (o.isMesh) names.push(o.name); }); C.keep = names; }
  return orig.call(this, key, preset);
});
// the player's model follows the chosen look
buildHumanoid = wrap(buildHumanoid, function (orig, o) { const w = LOOKS.want; if (w && KK.has(w)) { LOOKS.want = null; try { return KK.build(w, o); } catch (e) { console.warn('look', e); } } return orig(o); });
attachPlayerModel = wrap(attachPlayerModel, function (orig, p) { LOOKS.want = p && p.look && p.look !== p.cls && LOOKS.ok(p.cls, p.look) ? p.look : null; try { return orig(p); } finally { LOOKS.want = null; } });
createPlayer = wrap(createPlayer, function (orig, cls, name) { const p = orig(cls, name); try { if (inTitle) p.look = LOOKS.current(cls); } catch (e) { } return p; });
LOOKS.apply = function (key) {
  const p = G.player; if (!p || !this.ok(p.cls, key)) return; p.look = key;
  if (p.mesh) scene.remove(p.mesh); attachPlayerModel(p); p.mesh.position.set(p.x, 0, p.z); UI.dirty = true; saveGame();
};
// the title line-up: swap the selected class's figure
LOOKS.title = function (cls) {
  try {
    const T_ = titleRigs.find(t => t.c === cls); if (!T_) return; const key = this.current(cls); const old = T_.rig;
    const rig = key === cls || !KK.has(key) ? buildHumanoid(MODEL_PRESETS[cls]) : KK.build(key, MODEL_PRESETS[cls]);
    rig.root.position.copy(old.root.position); rig.root.rotation.copy(old.root.rotation);
    const w = BASES[CLASSES[cls].start[0]], s = CLASSES[cls].start.find(b => BASES[b].slot === 'shield'); setRigWeapon(rig, w.vis, w.tint, s ? BASES[s].shieldVis : null);
    rig.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); titleScene.remove(old.root); titleScene.add(rig.root); T_.rig = rig;
  } catch (e) { console.warn('title look', e); }
};
// create screen: a row of looks under the class description
renderClassDetail = wrap(renderClassDetail, function (orig) {
  orig(); const el = $('#cdetail'), L = LOOKS.BY[titleSel]; if (!el || !L || L.length < 2) return;
  const row = document.createElement('div'); row.className = 'clooks'; row.innerHTML = '<span>Look</span>' + L.map(([k, n]) => `<button class="btn${LOOKS.current(titleSel) === k ? ' on' : ''}" data-look="${k}">${esc(n)}</button>`).join('');
  row.querySelectorAll('[data-look]').forEach(b => b.onclick = e => { e.stopPropagation(); LOOKS.sel[titleSel] = b.dataset.look; AudioSys.play('click'); LOOKS.title(titleSel); renderClassDetail(); });
  el.appendChild(row);
});
// in game: Menu > Look
{ const prev = assetMenuHTML; assetMenuHTML = function () { const p = G.player, L = p && !inTitle && LOOKS.BY[p.cls]; return prev() + (L && L.length > 1 ? `<label class="vol" style="gap:8px"><span style="flex:0 0 auto">Hero look</span><select id="lookSel" style="flex:1">${L.map(([k, n]) => `<option value="${k}"${(p.look || p.cls) === k ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : ''); };
  document.addEventListener('change', e => { if (e.target && e.target.id === 'lookSel') LOOKS.apply(e.target.value); }); }
document.head.insertAdjacentHTML('beforeend', `<style>.clooks{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px}.clooks span{font-size:12px;color:#9a8a70;margin-right:2px}.clooks .btn{padding:4px 10px;font-size:13px;min-height:0}.clooks .btn.on{border-color:var(--gold);color:var(--gold);background:rgba(201,164,99,.16)}</style>`);
try { if (typeof RO_EXACT !== 'undefined') Object.assign(RO_EXACT, { 'Look': 'Aspect', 'Hero look': 'Aspectul eroului' }); } catch (e) { }
window.__LOOKS = LOOKS;
