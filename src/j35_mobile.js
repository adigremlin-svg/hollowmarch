// ===================== v34: phone extras =====================
// 1. Install as an app (PWA, only on the GitHub Pages build which ships manifest + service worker)
// 2. Vibration on heavy hits, notable drops, level ups, death and massacres (touch devices, menu toggle)
// 3. Battery saver: 30 FPS cap, no bloom, no ambient particles or mist
const VIB = {
  on() { const v = lsGet('hollowmarch_vib'); return v === '1' || (v !== '0' && typeof TOUCH !== 'undefined' && TOUCH.on); },
  t: 0,
  go(pat, gap = 0.12) { try { if (!this.on() || !navigator.vibrate || inTitle) return; const now = performance.now() / 1000; if (now - this.t < gap) return; this.t = now; navigator.vibrate(pat); } catch (e) { } },
};
const ECO = {
  on: lsGet('hollowmarch_eco') === '1', lastReal: 0, fake: 0, lastDraw: 0,
  set(v) { this.on = v; lsSet('hollowmarch_eco', v ? '1' : '0'); try { if (v) { AMB.drop(); MIST.drop(); } else if (G.zone && lsGet('hollowmarch_amb') !== '0') { AMB.build(AMB_ZONE(G.zone.id)); MIST.build(G.zone.id); } } catch (e) { } },
};
// 30 FPS cap: skip every other animation frame
loop = wrap(loop, function (orig, now) { if (ECO.on && now - ECO.lastDraw < 30) { requestAnimationFrame(loop); return; } ECO.lastDraw = now; return orig(now); });
// keep auto resolution from reading the cap as a slow device
{ const fr = GFX.frame.bind(GFX); GFX.frame = now => { if (!ECO.on) { ECO.lastReal = now; ECO.fake = now; return fr(now); } const d = ECO.lastReal ? now - ECO.lastReal : 0; ECO.lastReal = now; ECO.fake += d > 250 ? d : d / 2; return fr(ECO.fake); }; }
{ const en = POST.enabled.bind(POST); POST.enabled = () => !ECO.on && en(); }
{ const ab = AMB.build.bind(AMB), mb = MIST.build.bind(MIST); AMB.build = k => { if (ECO.on) return AMB.drop(); return ab(k); }; MIST.build = id => { if (ECO.on) return MIST.drop(); return mb(id); }; }
// vibration hooks
damagePlayer = wrap(damagePlayer, function (orig, pkt, src) { const p = G.player, l0 = p && p.life; const r = orig(pkt, src); try { if (p && !p.dead && l0 - p.life > p.S.maxLife * 0.1) VIB.go(l0 - p.life > p.S.maxLife * 0.25 ? 70 : 35, 0.25); } catch (e) { } return r; });
playerDie = wrap(playerDie, function (orig, ...a) { const was = G.player && G.player.dead; const r = orig(...a); if (!was) VIB.go([200, 80, 300], 0); return r; });
spawnLoot = wrap(spawnLoot, function (orig, it, ...a) { const r = orig(it, ...a); try { if (it && (it.tier === 'primal')) VIB.go([80, 50, 80, 50, 200], 0.5); else if (it && (it.rarity === 'unique' || it.rarity === 'set' || it.rw || it.tier)) VIB.go([60, 40, 120], 0.5); } catch (e) { } return r; });
{ let lv = -1, mass = 0; simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { const p = G.player; if (p) { if (lv >= 0 && p.level > lv) VIB.go([40, 40, 40, 40, 90], 0); lv = p.level; } const mb = document.getElementById('massacre'); const shown = !!(mb && !mb.hidden && mb.offsetParent); if (shown && !mass) VIB.go([30, 30, 30, 30, 30], 0); mass = shown ? 1 : 0; } catch (e) { } return r; }); }
// install as an app
const PWA = { evt: null, standalone: () => matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); PWA.evt = e; const b = document.getElementById('bInstall'); if (b) b.hidden = false; });
addEventListener('appinstalled', () => { PWA.evt = null; toast('Hollowmarch is installed. Open it from your home screen.', '#c9a463'); });
if (PWA.standalone()) { try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }
// menu
{ const prev = assetMenuHTML; assetMenuHTML = function () {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), web = /github\.io$/.test(location.hostname) || !!document.querySelector('link[rel="manifest"]');
    let h = prev() + `<label class="vol"><input type="checkbox" id="vibChk"${VIB.on() ? ' checked' : ''} style="flex:0">Vibration (phone)</label><label class="vol"><input type="checkbox" id="ecoChk"${ECO.on ? ' checked' : ''} style="flex:0">Battery saver (30 FPS, fewer effects)</label>`;
    if (web && !PWA.standalone()) h += ios ? `<div style="font-size:12px;color:var(--dim);margin:4px 0">To install: tap Share, then “Add to Home Screen”.</div>` : `<button class="btn" id="bInstall"${PWA.evt ? '' : ' hidden'} style="margin:4px 0">Install as an app</button>`;
    return h; };
  document.addEventListener('change', e => { const id = e.target && e.target.id; if (id === 'vibChk') { lsSet('hollowmarch_vib', e.target.checked ? '1' : '0'); if (e.target.checked) VIB.go(40, 0); } if (id === 'ecoChk') ECO.set(e.target.checked); });
  document.addEventListener('click', e => { if (e.target && e.target.id === 'bInstall' && PWA.evt) { PWA.evt.prompt(); PWA.evt.userChoice.finally(() => { PWA.evt = null; e.target.hidden = true; }); } }); }
window.__M = { VIB, ECO, PWA };
