// ---- v94: a cooldown on healing draughts (mana draughts stay free), and cooldowns drawn on every button.
const CDV = { POT: 4 };
CDV.tr = s => { try { return LANGX.tr(s); } catch (e) { return s; } };
CDV.isLife = it => { const B = it && BASES[it.base]; return !!(B && (B.heal > 0 || B.rejuv)); };
CDV.potLeft = () => Math.max(0, ((G.player && G.player.potCd) || 0) - G.time);
CDV.warn = () => { const p = G.player; if (!p._pcT || G.time - p._pcT > 0.8) { p._pcT = G.time; toast(CDV.tr('Healing draught ready in') + ' ' + CDV.potLeft().toFixed(1) + 's', '#d2423a'); AudioSys.play('error', 0.4); } };
drinkBelt = wrap(drinkBelt, function (orig, i, ...a) {
  const p = G.player, s = p && p.belt[i]; if (s && s.length && CDV.isLife(s[0]) && CDV.potLeft() > 0) { CDV.warn(); return; }
  return orig(i, ...a);
});
drinkPotion = wrap(drinkPotion, function (orig, it, ...a) {
  const p = G.player; if (CDV.isLife(it)) { if (CDV.potLeft() > 0) { try { if (!p.inv.autoAdd(it)) spawnLoot(it, p.x, p.z, 0, 0.3); } catch (e) { } UI.dirty = true; CDV.warn(); return; } p.potCd = G.time + CDV.POT; }
  return orig(it, ...a);
});
// how long until a skill can be used again (0 = ready)
CDV.skillLeft = function (p, id) { if (!id) return [0, 1]; if (id === 'nightofgraves') return [Math.max(0, (p.ultCD || 0) - G.time), 45]; try { if (typeof ULTS !== 'undefined' && ULTS[id]) return [Math.max(0, ((p.ultCDs || {})[id] || 0) - G.time), 45]; } catch (e) { } return [0, 1]; };
CDV.paint = function (el, left, max) {
  if (!el) return; if (left <= 0.05) { if (el._cd) { el._cd = 0; el.classList.remove('cdw'); el.removeAttribute('data-cd'); } return; }
  el._cd = 1; el.classList.add('cdw'); el.style.setProperty('--cd', Math.min(100, left / max * 100).toFixed(1) + '%'); const t = left >= 10 ? Math.ceil(left) + '' : left.toFixed(1); if (el.dataset.cd !== t) el.dataset.cd = t;
};
CDV.tick = function () {
  const p = G.player; if (!p || inTitle) return;
  for (const b of document.querySelectorAll('#tpad .tbtn[data-s]')) { const id = b.dataset.s; if (id === '#pot') CDV.paint(b, CDV.potLeft(), CDV.POT); else if (id[0] !== '#') { const [l, m] = CDV.skillLeft(p, id); CDV.paint(b, l, m); } }
  for (const s of ['L', 'R']) { const [l, m] = CDV.skillLeft(p, p.binds[s]); CDV.paint($(s === 'L' ? '#skL' : '#skR'), l, m); }
  document.querySelectorAll('#belt .bslot').forEach((b, i) => { const sl = p.belt[i]; CDV.paint(b, sl && sl.length && CDV.isLife(sl[0]) ? CDV.potLeft() : 0, CDV.POT); });
};
{ let t = 0; simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { if ((t += dt) > 0.1) { t = 0; CDV.tick(); } } catch (e) { } return r; }); }
{ const st = document.createElement('style'); st.textContent = `.cdw::after{content:attr(data-cd);position:absolute;inset:0;border-radius:inherit;display:flex;align-items:center;justify-content:center;font:700 15px Cinzel,serif;color:#fff;text-shadow:0 0 3px #000,0 0 2px #000;background:conic-gradient(rgba(0,0,0,.68) var(--cd),rgba(0,0,0,0) 0);pointer-events:none;z-index:2}
.tbtn.big.cdw::after{font-size:22px}.bslot.cdw::after{font-size:13px}`; document.head.appendChild(st); }
try { for (const [a, b] of [['Healing draught ready in', 'Poțiunea de viață e gata în']]) LANGX.map.set(a, b); } catch (e) { }
window.__CDV = CDV;
