// ===================== v43: realistic item pictures (Flare game icons, CC-BY-SA 3.0) =====================
// Rendered 3D-style pictures for weapons, armour, jewellery and potions. Items without a picture keep the painted icon.
const IPH = {
  on() { try { return localStorage.getItem('hollowmarch_iphoto') !== '0'; } catch (e) { return true; } },
  key(it) { if (!it || it.shard || it.rune) return null;
    if (it.rarity === 'set' && it.set != null) { const S = SETS[it.set], P = S && S.pieces && S.pieces[it.piece]; const k = IP_MAP.SETP[it.set + ':' + it.piece] || (P && IP_MAP.SETP[it.set + ':' + P.name]); if (k) return k; }
    if (it.rarity === 'unique' && it.uniq && IP_MAP.UNIQ[it.uniq]) return IP_MAP.UNIQ[it.uniq];
    return IP_MAP.BASE[it.base] || null; },
  url(it) { const k = IPH.key(it); return k && IP_IMG[k] || null; }
};
itemIconURL = wrap(itemIconURL, function (orig, it) { try { if (IPH.on()) { const u = IPH.url(it); if (u) return u; } } catch (e) { console.warn('item photo', e); } return orig(it); });
assetMenuHTML = wrap(assetMenuHTML, function (orig) { return orig() + `<label class="vol"><input type="checkbox" id="iphChk"${IPH.on() ? ' checked' : ''} style="flex:0">Realistic item pictures</label>`; });
bindAssetMenu = wrap(bindAssetMenu, function (orig, ...a) { const r = orig.apply(this, a); const c = $('#iphChk'); if (c) c.onchange = () => { lsSet('hollowmarch_iphoto', c.checked ? '1' : '0'); try { UI.renderBelt(); UI.refreshOpen(); } catch (e) { } toast(c.checked ? 'Realistic item pictures on' : 'Realistic item pictures off'); }; return r; });
try { LANGX.map.set('Realistic item pictures', 'Imagini realiste pentru iteme'); LANGX.map.set('Realistic item pictures on', 'Imagini realiste activate'); LANGX.map.set('Realistic item pictures off', 'Imagini realiste dezactivate'); } catch (e) { }
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred2) { h.dataset.cred2 = 1; h.insertAdjacentHTML('beforeend', ' Realistic item pictures come from the free game <b>Flare</b> (flarerpg.org, art by Clint Bellanger, Justin Nichol and the Flare artists), licensed <b>CC BY-SA 3.0</b>.'); } });
window.__IPH = { IPH, IP_MAP, IP_IMG, get itemIconURL() { return itemIconURL; } };
