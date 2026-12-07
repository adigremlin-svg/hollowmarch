// ===================== v111: the march remembers =====================
// 1) Towns rebuild as act bosses fall (a well and market, new houses, a watchtower, a tavern) and their people say so.
// 2) Edrin the Scout, a named companion with a personal quest: his sister Hroda went north with a grey-hooded scholar.
// 3) A fuller Act V: the Shattered Deep and the Unsealer's Spire, where Maelis (who broke the Ossuary seal in Act I)
//    waits before the Cradle of Rifts. He is seeded into the story pages of every earlier act.
// 4) Rare map encounters in the wilds, each a three-step mini story, kept in a journal ("Tales of the road").
// All names are original. Romanian lines sit beside the English ones (L2) or in LANGX.map at the end.
const STY = { barkT: 0, lowT: 0 };
const qd = id => ((G.player && G.player.quests[id]) || 0) >= 2;
// ---------------------------------------------------------------- 1) towns rebuild
const REB = {
  TOWNS: { town: ['matriarch', 'regent', 'king', 'sovereign', 'riftmother'], saltreach: ['regent', 'king', 'sovereign', 'riftmother'], stillhold: ['king', 'sovereign', 'riftmother'], emberfall: ['sovereign', 'unsealer', 'riftmother'], lastlight: ['unsealer', 'riftmother'] },
  lvl(id) { const L = this.TOWNS[id], p = G.player; if (!L || !p || !p.quests) return 0; return L.filter(q => (p.quests[q] || 0) >= 2).length; },
  STAGES: [
    [{ h: 'well' }, { k: 'crate' }, { k: 'crate' }, { k: 'barrel' }, { k: 'barrel' }, { k: 'cart' }, { k: 'torchpole', light: 1 }, { k: 'torchpole', light: 1 }],
    [{ h: 'home_A' }, { k: 'brazier', light: 1 }, { k: 'brazier', light: 1 }],
    [{ h: 'watchtower' }, { k: 'torchpole', light: 1 }, { k: 'torchpole', light: 1 }],
    [{ h: 'home_B' }, { k: 'cart' }, { k: 'crate' }, { k: 'barrel' }],
    [{ h: 'tavern' }, { k: 'brazier', light: 1 }, { k: 'brazier', light: 1 }],
  ],
  WHAT: [['a well and a small market by the fire', 'o fântână și o piață mică lângă foc'], ['a new house and braziers along the paths', 'o casă nouă și mangale de-a lungul cărărilor'], ['a watchtower', 'un turn de veghe'], ['another house and traders\' carts', 'încă o casă și căruțele negustorilor'], ['a tavern full of songs', 'o tavernă plină de cântece']],
  // tiles that must stay walkable: NPCs, objects, entries, the gate road
  keep(z) { const S = z.spec, k = []; for (const o of [...S.npcs, ...S.objects]) k.push([Math.floor(o.x / T), Math.floor(o.z / T)]); for (const e of Object.values(z.entries)) if (e) k.push([Math.floor(e[0] / T), Math.floor(e[1] / T)]); return k; },
  free(z, x, y, r, keep, m = 2.2) { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (!isWalk(z, x + dx, y + dy)) return false;
    if (x >= 29 && y >= 17 && y <= 27) return false; for (const [kx, ky] of keep) if (Math.hypot(kx - x, ky - y) < r + m) return false; if (Math.hypot(x - 22, y - 22) < r + 3) return false; return true; },
  reach(z, keep) { const s = z.entries.start; const sx = Math.floor(s[0] / T), sy = Math.floor(s[1] / T), seen = floodFrom(z, sx, sy), W = z.W;
    return keep.every(([x, y]) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (seen[(y + dy) * W + x + dx]) return true; return false; }); },
  plan(z) {
    const L = this.lvl(z.id); z._reb = L; if (!L || z.W !== 44) return; const keep = this.keep(z), avoid = keep.slice(), r = RNG(z.id.length * 977 + 31), S = z.spec;
    const spots = []; for (let i = 0; i < 400; i++) { const a = r() * TAU, d = 5 + r() * 11; spots.push([Math.round(22 + Math.cos(a) * d), Math.round(22 + Math.sin(a) * d)]); }
    const put = (x, y, rad) => { const was = []; for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) { was.push([x + dx, y + dy]); block(z, x + dx, y + dy); }
      if (this.reach(z, keep)) return true; for (const [a, b] of was) setT(z, a, b, 1); return false; };
    let near = null;
    for (let s = 0; s < Math.min(L, this.STAGES.length); s++) for (const it of this.STAGES[s]) {
      if (it.h) { for (const [x, y, m] of [...spots.map(s => [...s, 2.2]), ...spots.map(s => [...s, 1.2])]) { if (!this.free(z, x, y, 1, avoid, m) || !put(x, y, 1)) continue; S.decor.push({ k: 'tent', x: tw(x), z: tw(y), rot: 0, color: '#6a5a44', house: it.h, reb: 1 }); avoid.push([x, y]); near = [x, y]; break; } continue; }
      const pool = near ? spots.filter(([x, y]) => Math.hypot(x - near[0], y - near[1]) < 7) : spots;
      for (const [x, y] of pool.concat(spots)) { if (!this.free(z, x, y, 1, avoid) || !put(x, y, 0)) continue; S.decor.push({ k: it.k, x: tw(x) + rnd(-0.3, 0.3), z: tw(y) + rnd(-0.3, 0.3), rot: r() * TAU, light: it.light, reb: 1 }); avoid.push([x, y]); break; }
    }
  },
  // forget cached towns so they are rebuilt with the new look next time
  refresh() { for (const k of Object.keys(this.TOWNS)) { const z = G.zones && G.zones[k]; if (!z || (G.zone && G.zone.id === k)) continue; try { if (z.group) scene.remove(z.group); } catch (e) { } delete G.zones[k]; } },
  enter(z) { const p = G.player; if (!p || !this.TOWNS[z.id]) return; const L = this.lvl(z.id), key = 'reb#' + z.id, seen = p.quests[key] || 0; if (L <= seen) return; p.quests[key] = L;
    const w = this.WHAT[Math.min(L, 5) - 1];
    later(3, () => { if (G.zone === z) toast(L2(`${ZONES[z.id].name} is rebuilding: ${w[0]}.`, `${ZONES[z.id].name} se reconstruiește: ${w[1]}.`), '#ffd27a'); }); },
};
generateZone = wrap(generateZone, function (orig, id) { const z = orig(id); try { if (REB.TOWNS[id]) REB.plan(z); } catch (e) { console.warn('rebuild', e); } return z; });
try { HOUSES.attach = wrap(HOUSES.attach, function (orig, z) { const g = this.geos; if (g && g.building_well_red) for (const c of ['blue', 'green']) if (!g['building_well_' + c]) g['building_well_' + c] = g.building_well_red; return orig.call(this, z); }); } catch (e) { }
const REB_LINES = {
  town: { smith: ['Folk bring me nails to mend now instead of arrowheads. Best sound I\'ve heard in years.', 'Oameni îmi aduc acum cuie de reparat în loc de vârfuri de săgeți. Cel mai frumos sunet din ultimii ani.'], healer: ['Fewer wounds, more headaches from too much ale. I\'ll take it.', 'Mai puține răni, mai multe dureri de cap de la prea multă bere. Le accept.'],
    elder: ['We dug a new well where the blight-pit was. The water runs clean. Your doing.', 'Am săpat o fântână nouă unde era groapa molimei. Apa curge curată. E meritul tău.'], guard: ['Merchants at the gate every morning now. I check their carts instead of their throats.', 'În fiecare dimineață vin negustori la poartă. Le verific căruțele, nu gâturile.'],
    captain: ['Half my recruits are farmers\' sons who want to be you. Terrible soldiers. Good hearts.', 'Jumătate din recruții mei sunt fii de țărani care vor să fie ca tine. Soldați groaznici. Inimi bune.'],
    more: [['A grey-hooded scholar once asked me where the Ossuary seal was kept. I told him. I think about that every day.', 'Un cărturar cu glugă gri m-a întrebat odată unde e păstrat sigiliul Osuarului. I-am spus. Mă gândesc la asta în fiecare zi.'], ['Children play in the fens again. I told them not to. They don\'t listen. Good.', 'Copiii se joacă iar prin mlaștini. Le-am spus să nu. Nu ascultă. Bine fac.']] },
  saltreach: { smith: ['The forge burns driftwood again, not fear.', 'Forja arde iar lemn adus de mare, nu frică.'], healer: ['The tide brings fish now instead of glass. My patients are fat and complaining.', 'Fluxul aduce acum pește în loc de sticlă. Pacienții mei sunt grași și se plâng.'],
    elder: ['Three boats went out this morning. Three came back. Write that down somewhere.', 'Trei bărci au ieșit azi-dimineață. Trei s-au întors. Scrie asta undeva.'], guard: ['Saltreach has a market again. I mostly guard it from seagulls.', 'Saltreach are iar o piață. O păzesc mai ales de pescăruși.'],
    captain: ['A harbour that is actually busy. I had forgotten what that sounds like.', 'Un port chiar aglomerat. Uitasem cum sună asta.'], more: [['The fishermen found a grey hood tangled in their nets. Nobody would wear it.', 'Pescarii au găsit o glugă gri prinsă în plase. Nimeni n-a vrut s-o poarte.']] },
  stillhold: { smith: ['The brothers ring the bells again. My hammer keeps time with them.', 'Frații trag iar clopotele. Ciocanul meu ține ritmul cu ele.'], healer: ['The grey is leaving people\'s skin. Slowly, but it is leaving.', 'Griul pleacă de pe pielea oamenilor. Încet, dar pleacă.'],
    elder: ['We have started speaking above a whisper. It feels like shouting.', 'Am început să vorbim mai tare decât în șoaptă. Parcă am striga.'], guard: ['Pilgrims, real ones, are on the road again. With food in their packs.', 'Pelerini adevărați sunt iar pe drum. Cu mâncare în traiste.'],
    captain: ['The cloister bells rang yesterday. Everyone ran toward them. Everyone came back.', 'Clopotele mănăstirii au bătut ieri. Toți au alergat spre ele. Toți s-au întors.'], more: [] },
  emberfall: { smith: ['The ash is cooling. I can hold my tongs without gloves at last.', 'Cenușa se răcește. În sfârșit pot ține cleștele fără mănuși.'], healer: ['Burns are healing without scars. Strange days.', 'Arsurile se vindecă fără cicatrici. Zile ciudate.'],
    elder: ['Rain fell on Emberfall last night. Rain. People stood in it until dawn.', 'Azi-noapte a plouat în Emberfall. Ploaie. Oamenii au stat în ea până în zori.'], guard: ['The steppe road is open. Traders bring salt and gossip.', 'Drumul stepei e deschis. Negustorii aduc sare și bârfe.'],
    captain: ['We melted the Sovereign\'s chains into horseshoes. It seemed right.', 'Am topit lanțurile Suveranului în potcoave. Părea potrivit.'], more: [] },
  lastlight: { smith: ['The ice in the steel has stopped singing.', 'Gheața din oțel a încetat să cânte.'], healer: ['Nobody has frostbite this week. I am almost bored.', 'Nimeni n-are degerături săptămâna asta. Aproape că mă plictisesc.'],
    elder: ['The lamp burns for ships now, not against the dark. One came in yesterday.', 'Lampa arde acum pentru corăbii, nu împotriva întunericului. Ieri a venit una.'], guard: ['The wind still howls. It just doesn\'t sound hungry any more.', 'Vântul tot urlă. Doar că nu mai sună flămând.'],
    captain: ['My soldiers want to stay. For the view, they say. I think it is the cook.', 'Soldații mei vor să rămână. Pentru priveliște, zic ei. Eu cred că e bucătarul.'], more: [] },
};
UI.dialog = wrap(UI.dialog, function (orig, n) {
  if (n && n.role === 'companion') return COMP.dialog(n);
  orig.call(this, n);
  try { const zid = G.zone && G.zone.id, L = REB.lvl(zid), T0 = REB_LINES[zid]; if (!L || !T0 || Math.random() < 0.35) return; const pool = [];
    if (T0[n.role]) pool.push(T0[n.role]); if (n.role === 'elder' || L >= 3) pool.push(...(T0.more || [])); if (!pool.length) return; const l = pick(pool), el = $('#pDialog .dlg > p'); if (el) el.textContent = ro() ? l[1] : l[0]; } catch (e) { }
});
// ---------------------------------------------------------------- 2) Edrin the Scout
const KIN_L = [
  ['"Brother, the scholar in grey says the thorns were only the beginning. He pays well for strong arms. I am going west with him. Don\'t follow. H."', '„Frate, cărturarul în gri spune că spinii au fost doar începutul. Plătește bine pentru brațe puternice. Plec spre apus cu el. Nu veni după mine. H."'],
  ['"The sea here sings, Edrin. He says the song is a door. I carried his lanterns into the Glass Vaults and came out missing two days."', '„Marea de aici cântă, Edrin. El zice că acel cântec e o ușă. I-am cărat felinarele în Bolțile de Sticlă și am ieșit lipsindu-mi două zile."'],
  ['"Everything here is stone except his voice. He calls me his huntress now. I like the name less every day. I still have the bead you carved."', '„Totul aici e piatră, în afară de vocea lui. Acum îmi spune vânătoarea lui. Numele îmi place tot mai puțin. Încă am mărgeaua pe care mi-ai cioplit-o."'],
  ['"North. He says the ice holds a mother who will give the march a new birth. I am so cold, brother. If you find me, don\'t let me hunt you."', '„Spre nord. El spune că gheața ascunde o mamă care va da ținutului o nouă naștere. Mi-e atât de frig, frate. Dacă mă găsești, nu mă lăsa să te vânez."'],
];
const COMP = {
  HOME: [31.5, 27.5],
  on() { const p = G.player; return !!(p && p.merc && p.merc.companion); },
  ally() { return G.summons.find(s => s.companion && !s.dead); },
  letters() { return ['matriarch', 'regent', 'king', 'sovereign'].filter(qd).length; },
  recruit() { const p = G.player; G.summons.filter(s => s.merc).forEach(s => { try { scene.remove(s.mesh); } catch (e) { } }); G.summons = G.summons.filter(s => !s.merc);
    p.merc = { type: 'archer', name: 'Edrin', dead: false, companion: true, bond: p.quests.kin >= 3 ? 1 : 0 }; if (!p.quests.kin) p.quests.kin = 1; spawnMerc(); this.sync(G.zone); AudioSys.play('quest');
    toast(L2('Edrin the Scout joins you. "Keep your eyes open for letters. She always wrote."', 'Edrin Cercetașul ți se alătură. „Fii atent la scrisori. Ea scria mereu."'), '#9be39d'); saveGame(); UI.dirty = true; },
  sync(z) { // Edrin waits by the Cinderwatch gate whenever he is not with you
    if (!z || z.id !== 'town' || !z.group) return; const here = z.npcs.find(n => n.role === 'companion'), want = !this.on();
    if (want && !here) { const [x, y] = this.HOME; makeNPC(z, { k: 'merc_archer', name: 'Edrin the Scout', role: 'companion', act: 1, x: tw(x), z: tw(y), rot: -2.2 }); }
    if (!want && here) { try { z.group.remove(here.mesh); } catch (e) { } z.npcs.splice(z.npcs.indexOf(here), 1); } },
  dialog(n) {
    const p = G.player, el = $('#pDialog'), k = p.quests.kin || 0, nl = this.letters(); let txt, extra = '';
    if (k === 2) { p.quests.kin = 3; this.reward(); later(0.3, () => STORY.show('kin2')); }
    if (!k) txt = L2('Edrin. Scout, tracker, bad cook. My sister Hroda left a year ago with a scholar in a grey hood, and her letters stopped coming. You are going where the trouble is. So am I. Want company?', 'Edrin. Cercetaș, urmăritor, bucătar prost. Sora mea Hroda a plecat acum un an cu un cărturar cu glugă gri, iar scrisorile ei nu mai vin. Tu mergi acolo unde sunt necazurile. Și eu. Vrei companie?');
    else txt = nl ? L2('I read her last letter again:', 'Am citit iar ultima ei scrisoare:') + ' ' + KIN_L[nl - 1][ro() ? 1 : 0] : L2('No letters yet. Where the great evils fall, she was never far behind them.', 'Încă nicio scrisoare. Unde cad marile rele, ea n-a fost niciodată departe.');
    if (p.merc && !p.merc.companion && !p.merc.dead) extra = `<p style="color:var(--dim)">${esc(L2(`${p.merc.name} will go back to the captain.`, `${p.merc.name} se va întoarce la căpitan.`))}</p>`;
    el.innerHTML = `<button class="x" data-close>×</button><div class="dlg"><div class="who">${esc(L2('Edrin the Scout', 'Edrin Cercetașul'))}</div><p>${esc(txt)}</p>${extra}<div class="opts"><button class="btn" data-a="join">${esc(L2('Travel together', 'Mergem împreună'))}</button><button class="btn" data-a="bye">${esc(L2('Farewell', 'Rămas bun'))}</button></div></div>`;
    el.querySelector('[data-close]').onclick = () => UI.close('dialog');
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { AudioSys.play('click'); UI.close('dialog'); if (b.dataset.a === 'join') this.recruit(); });
    UI.open('dialog');
  },
  reward() { const p = G.player; if (p.merc && p.merc.companion) p.merc.bond = 1; p.gold += 3000; const u = UNIQUES.find(x => x.id === 'snowbead'); if (u) { const it = newItem(u.base, { ilvl: 42 }); makeUnique(it, u); if (!p.inv.autoAdd(it)) spawnLoot(it, p.x, p.z); }
    G.summons.filter(s => s.companion).forEach(s => { try { scene.remove(s.mesh); } catch (e) { } }); G.summons = G.summons.filter(s => !s.companion); spawnMerc(); recalc(p); AudioSys.play('quest'); saveGame(); },
  bark(lines, col) { const a = this.ally(); if (!a || G.time < STY.barkT) return; STY.barkT = G.time + 25; const l = pick(lines); toast('Edrin: ' + (ro() ? l[1] : l[0]), col || '#b8e0a0'); },
};
spawnMerc = wrap(spawnMerc, function (orig, ...a) { const m = orig(...a); try { const p = G.player; if (m && p.merc && p.merc.companion) { const b = 1 + (p.merc.bond ? 0.25 : 0); m.companion = true; m.name = 'Edrin'; m.maxLife = m.life = Math.round(m.maxLife * 1.45 * b); m.dmg = m.dmg.map(v => Math.round(v * 1.35 * b)); m.ar = Math.round(m.ar * 1.2); m.def = Math.round(m.def * 1.3); const g = glowSprite(0x9be39d, 0.9, m.rig.root, 0.1); g.material.opacity = 0.35; } } catch (e) { } return m; });
UI.hireMerc = wrap(UI.hireMerc, function (orig, k) { const was = COMP.on(), g0 = G.player.gold; orig.call(this, k); if (was && G.player.gold !== g0) { toast(L2('Edrin heads back to the Cinderwatch gate. He will be there if you want him back.', 'Edrin se întoarce la poarta din Cinderwatch. Te așteaptă acolo dacă vrei să revină.'), '#b8e0a0'); COMP.sync(G.zone); } });
damageAlly = wrap(damageAlly, function (orig, a, ...r) { const was = a.dead; orig(a, ...r); try { if (!was && a.dead && a.companion) later(0.1, () => toast(L2('Edrin is down! He will limp to the next town and meet you there.', 'Edrin a căzut! Va șchiopăta până la următorul oraș și te așteaptă acolo.'), '#d2423a')); } catch (e) { } });
const BARK = {
  1: [['These fens took my father. Stay on the dry stones.', 'Mlaștinile astea mi-au luat tatăl. Calcă doar pe pietrele uscate.'], ['Hroda used to race me through here. She always won.', 'Hroda se întrecea cu mine pe aici. Câștiga mereu.']],
  2: [['Hroda hated the sea. Swore she would never sail. Funny where we end up.', 'Hroda ura marea. A jurat că nu va naviga niciodată. Ciudat unde ajungem.'], ['Salt in the wind, glass under the boots. Lovely.', 'Sare în vânt, sticlă sub cizme. Minunat.']],
  3: [['Stone people. Don\'t look them in the eyes, they say. I\'m looking anyway.', 'Oameni de piatră. Nu te uita în ochii lor, se zice. Eu mă uit oricum.'], ['Quiet place. I don\'t trust quiet places.', 'Loc liniștit. Nu am încredere în locurile liniștite.']],
  4: [['Even the ash is hot. Breathe through the cloth.', 'Până și cenușa e fierbinte. Respiră prin pânză.'], ['If my bowstring snaps in this heat, I\'m throwing rocks.', 'Dacă mi se rupe coarda de la căldura asta, arunc cu pietre.']],
  5: [['She is close. I can feel it in my teeth.', 'E aproape. O simt în dinți.'], ['Grey hood, grey ice. I am starting to hate grey.', 'Glugă gri, gheață gri. Încep să urăsc griul.']],
  boss: [['Whatever is in there, we end it together.', 'Orice ar fi acolo, îl terminăm împreună.'], ['Big one ahead. I\'ll aim for the eyes.', 'Unul mare în față. Țintesc ochii.']],
  low: [['Fall back, I\'ll cover you!', 'Retrage-te, te acopăr eu!'], ['Drink something, you look terrible!', 'Bea ceva, arăți groaznic!']],
};
// ---------------------------------------------------------------- 3) Act V: the Shattered Deep and the Unsealer's Spire
Object.assign(ZONES, {
  rimedeep2: { name: 'The Shattered Deep', sub: 'Ice split by something that wanted out', mood: 'dungeon', size: 72, mlvl: [42, 43], act: 5 },
  spire: { name: 'The Unsealer\'s Spire', sub: 'Black ice, grey hood', mood: 'boss', size: 46, mlvl: [43, 44], act: 5 },
});
Object.assign(ZONE_TINT, { rimedeep2: { floor: '#8494a6', wall: '#5e6c80' }, spire: { floor: '#6e6a80', wall: '#3e3a50' } });
Object.assign(ZONE_LIGHT, {
  rimedeep2: { hemi: [0x56668a, 0x080c18, 0.6], sun: [0x8ab0ff, 0.25], fog: [0x04060c, 0.027], plight: [0xa8d0ff, 26, 17], bg: 0x020306 },
  spire: { hemi: [0x6a5a90, 0x0c0814, 0.85], sun: [0xa890ff, 0.7], fog: [0x06040c, 0.024], plight: [0xb890ff, 24, 17], bg: 0x030206 },
});
try { Object.assign(FMUS.Z, { rimedeep2: 'cave_theme', spire: 'magical_theme' }); } catch (e) { }
Object.assign(MONSTERS, { maelis: { name: 'Maelis the Unsealer', type: 'Humanoid', model: 'maelis', life: 640, dmg: [22, 40], ar: 440, def: 120, spd: 3.1, xp: 26000, range: 3.2, cd: 1.3, style: 'slash', res: { cold: 50, fire: 40, light: 40, pois: 60, phys: 5 }, ai: 'boss', rad: 0.9, boss: true } });
Object.assign(MODEL_PRESETS, { maelis: { scale: 1.6, bulk: 1.0, skin: '#a89a8c', cloth: '#4a4a52', robe: true, robec: '#3a3a44', head: 'hood', hoodc: '#5a5a64', eyes: '#c8a0ff', weapon: 'staff', wtint: '#b080ff', trinkets: true } });
Object.assign(KK.MAP, { maelis: { src: 'Mage', h: 2.9, keep: ['Mage_Hat', 'Mage_Cape'], tint: '#8a8a96', eyes: 0xc8a0ff, glow: 0xa070ff, weapon: 'staff' } }); KK.byPreset = null;
const A5X = { rimedeep2: 'glass1', spire: 'apex' };
genSanctum = wrap(genSanctum, function (orig, z) {
  const real = z.id, alias = A5X[real];
  if (!alias) { orig(z); try { if (real === 'rimedeep') for (const o of z.spec.objects) if (o.to === 'riftheart') { o.to = 'rimedeep2'; o.label = 'Down to the Shattered Deep'; }
    if (real === 'riftheart') for (const o of z.spec.objects) if (o.to === 'rimedeep') { o.to = 'spire'; o.entry = 'from_down'; o.label = 'Back to the Unsealer\'s Spire'; } } catch (e) { } return z; }
  const seed = G.seed, base = ZONES[alias].mlvl[0]; z.id = alias; G.seed = seed + 21011;
  try { if (alias === 'glass1') genDungeon(z, 5); else orig(z); } finally { z.id = real; G.seed = seed; }
  const S = z.spec, shift = ZONES[real].mlvl[0] - base;
  S.objects = S.objects.filter(o => !/^(lore|sigil|quest)/.test(o.k || ''));
  for (const o of S.objects) { if (o.act) o.act = 5;
    if (real === 'rimedeep2') { if (o.to === 'barrens') { o.to = 'rimedeep'; o.entry = 'from_down'; o.label = 'Up to the Frostbound Hollow'; } else if (o.to === 'glass2') { o.to = 'spire'; o.entry = 'from_up'; o.label = 'Climb the Unsealer\'s Spire'; } }
    else if (o.to === 'cloister2') { o.to = 'rimedeep2'; o.entry = 'from_down'; o.label = 'Back to the Shattered Deep'; } }
  const KEEP = ['kind', 'x', 'z', 'lvl', 'n', 'champ', 'unique', 'boss'];
  S.packs = S.packs.filter(P => !P.mini && !P.special).map(P => { const Q = {}; for (const k of KEEP) if (P[k] !== undefined) Q[k] = P[k]; return Q; });
  const KINDS = [['rimegolem', 0.26], ['rimefang', 0.5], ['prismshade', 0.75], ['frostraider', 1]];
  for (const P of S.packs) { P.lvl = (P.lvl || 0) + shift; if (P.boss) { P.kind = 'maelis'; continue; } const t = Math.random(); P.kind = KINDS.find(k => t <= k[1])[0]; }
  if (real === 'spire') { const c = z.bossCenter; z.entries.from_down = [c[0], c[1] + 6]; if (qd('unsealer')) S.objects.push({ k: 'exit', x: c[0], z: c[1] + 4, to: 'riftheart', entry: 'from_up', label: 'Down into the Cradle of Rifts', prop: 'stairsdown' }); }
  return z;
});
evKinds = wrap(evKinds, function (orig) { const id = G.zone && G.zone.id; return id === 'rimedeep2' || id === 'spire' ? ['frostraider', 'rimefang', 'rimegolem'] : orig(); });
try { MINIBOSS.rimedeep2 = { name: 'Vessa, Who Holds the Door', kind: 'prismshade', mods: ['veilstep', 'frostcaller'], col: 0xc8a8ff }; } catch (e) { }
BOSS_INTRO.maelis = ['A grey-hooded man turns from the edge of the spire. "Ah. The one who keeps breaking my doors."', '#c8a0ff'];
const ECHOES = [['Echo of Vharra', 'stalker'], ['Echo of Ozrael', 'prismshade'], ['Echo of the Hollow King', 'rimegolem'], ['Echo of the Sovereign', 'frostraider']];
function maelisLogic(m, dt) {
  const p = G.player, zone = G.zone, hp = m.life / m.maxLife, lv = m.lvl; m.bossT = (m.bossT || 0) + dt; m.phase = m.phase || 1;
  const voidF = () => ({ phys: irnd(m.dmg[0], m.dmg[1]), magic: irnd(lv * 2, lv * 4) });
  const blink = () => { for (let i = 0; i < 20; i++) { const a = Math.random() * TAU, d = rnd(5, 8), X = p.x + Math.cos(a) * d, Z = p.z + Math.sin(a) * d; if (circleFree(X, Z, 0.9) && walkW(X, Z)) { FX.burst(m.x, 1.5, m.z, 0xa070ff, 40, 3); m.x = X; m.z = Z; FX.burst(X, 1.5, Z, 0xa070ff, 40, 3); AudioSys.play('blink', 0.7); return; } } };
  if (m.phase === 1 && hp < 0.66) { m.phase = 2; m.immune = true; const [cx, cz] = zone.bossCenter || [m.x, m.z]; FX.burst(m.x, 1.5, m.z, 0xa070ff, 90, 6); m.x = cx; m.z = cz - 2; FX.ring(m.x, m.z, 0xa070ff, 9, 1); AudioSys.play('roar'); G.shake = 0.5;
    toast('Maelis opens his book of broken seals. The echoes of everything you killed step out of it!', '#c8a0ff'); m.echoes = [];
    ECHOES.forEach(([nm, kind], i) => { const a = i / 4 * TAU + 0.6, X = cx + Math.cos(a) * 7, Z = cz + Math.sin(a) * 7; const e = spawnMonster(zone, kind, X, Z, lv - 1, { name: nm, unique: true, mods: ['warded'], tag: 'maelisecho' }); e.state = 'chase'; e.aggro = 40; m.echoes.push(e); FX.burst(X, 1, Z, 0xa070ff, 40, 4, { size: 0.5 }); });
    m.shieldFx = glowSprite(0xa070ff, 7, m.rig.root, 2); m.shieldFx.material.opacity = 0.4; }
  if (m.phase === 2) { m.busy = 0.35; m.busyMax = 0.35; m.fired = true; m.anim.state = 'cast'; m.anim.cast = m.bossT % 1;
    m.meteorT = (m.meteorT ?? 1) - 0.35; if (m.meteorT <= 0) { m.meteorT = 2.6; meteor(m, p.x + rnd(-1, 1), p.z + rnd(-1, 1), 0xa070ff, voidF); }
    if (m.echoes.every(e => e.dead)) { m.phase = 3; m.immune = false; if (m.shieldFx) { m.shieldFx.parent.remove(m.shieldFx); m.shieldFx = null; } m.busy = 0; FX.burst(m.x, 2, m.z, 0xa070ff, 140, 9, { size: 0.6 }); AudioSys.play('roar'); G.shake = 0.6; toast('"Those were only echoes. I am the one who opened the doors!"', '#c8a0ff'); }
    return 1; }
  if (m.phase === 3 && hp < 0.3) { m.phase = 4; m.spd *= 1.2; toast('Maelis tears the last seal from his own chest. The spire screams!', '#e080ff'); AudioSys.play('roar'); G.shake = 0.7; }
  const enr = m.phase === 4 ? 1.45 : m.phase === 3 ? 1.2 : 1;
  m.slamT = (m.slamT ?? 3) - dt; m.novaT = (m.novaT ?? 6) - dt; m.raiseT = (m.raiseT ?? 8) - dt; m.blinkT = (m.blinkT ?? 7) - dt; m.rainT = (m.rainT ?? 4) - dt; m.boltT = (m.boltT ?? 2) - dt;
  if (m.raiseT <= 0) { m.raiseT = 16; toast('"Rise, Ossuary. One more time."', '#c8a0ff'); for (let i = 0; i < 3; i++) { const a = Math.random() * TAU, X = m.x + Math.cos(a) * 3.5, Z = m.z + Math.sin(a) * 3.5; if (circleFree(X, Z, 0.5)) { const s = spawnMonster(zone, 'gravebound', X, Z, lv - 2, { tag: 'maelisbone' }); s.state = 'chase'; s.aggro = 40; FX.burst(X, 0.5, Z, 0xa070ff, 25, 3); } } }
  if (m.phase >= 3 && m.blinkT <= 0) { m.blinkT = 7 / enr; blink(); }
  if (m.phase === 4 && m.rainT <= 0) { m.rainT = 3.2; for (let i = 0; i < 4; i++) meteor(m, p.x + rnd(-3.5, 3.5), p.z + rnd(-3.5, 3.5), 0xc080ff, voidF, 2, 1.2 + i * 0.15); }
  if (m.boltT <= 0) { m.boltT = 2.4 / enr; m.busy = 0.5; m.busyMax = 0.5; m.fired = true; m.anim.state = 'cast'; m.anim.cast = 0; const n = m.phase >= 3 ? 5 : 3, a0 = Math.atan2(p.z - m.z, p.x - m.x);
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.22; spawnProjectile({ kind: 'shard', team: 'm', owner: m, x: m.x, z: m.z, dx: Math.cos(a), dz: Math.sin(a), speed: 10, life: 2.2, y: 1.6, pkt: { magic: lv * 4, phys: lv } }); } AudioSys.play('frost', 0.6); return enr; }
  if (m.slamT <= 0 && Math.hypot(p.x - m.x, p.z - m.z) < 5) { m.slamT = 5 / enr; bossSlam(m, 0xa070ff, voidF, 3.2); return enr; }
  if (m.novaT <= 0) { m.novaT = 8.5 / enr; bossNova(m, 0xa070ff, 8, () => ({ magic: lv * 5, phys: lv * 2 }), { n: 12, kind: 'shard', speed: 9, pkt: () => ({ magic: lv * 4, phys: lv }) }); return enr; }
  return enr;
}
BOSS_AI.maelis = maelisLogic;
BOSS_KILL.maelis = function (m) {
  const p = G.player, zone = G.zone, lvl = m.lvl; if ((p.quests.unsealer || 0) <= 1) p.quests.unsealer = 2;
  zone.monsters.forEach(o => { if (!o.dead && (o.tag === 'maelisecho' || o.tag === 'maelisbone')) killMonster(o, p); });
  toast('Maelis the Unsealer falls. The spire goes quiet, and the way to the Cradle of Rifts lies open.', '#d8c0ff'); AudioSys.play('quest'); FX.burst(m.x, 2, m.z, 0xa070ff, 220, 10, { size: 0.6, life: 1.5 }); FX.ring(m.x, m.z, 0xa070ff, 14, 1.4); G.shake = 0.7;
  [genGear(lvl + 2, 360, 'unique'), genGear(lvl + 2, 300, chance(0.5) ? 'set' : 'unique'), makeRune(pick(['velk', 'drath'])), makeCharm(3, lvl)].forEach((it, i) => later(1.1 + i * 0.1, () => { if (G.zone === zone && it) spawnLoot(it, m.x, m.z, 0, 2.5); }));
  if (chance(0.25)) later(1.6, () => { const u = UNIQUES.find(x => x.id === 'unsealkey'); if (G.zone === zone && u) { const it = newItem(u.base, { ilvl: lvl }); makeUnique(it, u); spawnLoot(it, m.x, m.z, 0, 2); } });
  for (let i = 0; i < 4; i++) spawnLoot(null, m.x, m.z, Math.round(lvl * irnd(60, 110)), 2.5);
  later(1.5, () => { if (G.zone !== zone) return; const c = zone.bossCenter || [m.x, m.z]; if (!zone.objects.some(o => o.to === 'riftheart')) makeObject(zone, { k: 'exit', x: c[0], z: c[1] + 4, to: 'riftheart', entry: 'from_up', label: 'Down into the Cradle of Rifts', prop: 'stairsdown' }); });
  saveGame();
};
QUESTS.push({ id: 'unsealer', act: 5, name: 'The Unsealer', giver: 'Lampwarden Edda', desc: ['Below the Frostbound Hollow a spire of black ice grew overnight. Edda saw a grey-hooded man climb it: Maelis, the Warden-scholar who broke the Ossuary seal long ago. Stop him before he reaches the Rift-Mother.', 'Maelis is dead. Tell Lampwarden Edda.', 'The Unsealer is gone. Every door he opened is just a door again.'], reward: '3000 gold and a legendary item' });
{ const q = { id: 'kin', act: 9, name: 'Letters from the North', giver: 'Edrin the Scout', desc: ['', 'Hroda is free. Tell Edrin, by the Cinderwatch gate.', 'Hroda is at rest, and Edrin walks with you for both of them.'], reward: '3000 gold, Hroda\'s Snow-Bead and a stronger Edrin' };
  Object.defineProperty(q.desc, 0, { get() { const n = COMP.letters(); return L2('Edrin\'s sister Hroda left Cinderwatch with a scholar in a grey hood. Her letters turn up where the great evils fall. ', 'Sora lui Edrin, Hroda, a plecat din Cinderwatch cu un cărturar cu glugă gri. Scrisorile ei apar acolo unde cad marile rele. ') + (n ? L2(`Letters found: ${n} of 4. Latest: `, `Scrisori găsite: ${n} din 4. Ultima: `) + KIN_L[n - 1][ro() ? 1 : 0] : '') + (n >= 4 ? L2(' Find her in the Rimefold.', ' Găsește-o în Rimefold.') : ''); } });
  QUESTS.push(q); }
UNIQUES.push(
  { id: 'snowbead', name: 'Hroda\'s Snow-Bead', base: 'amulet', lvl: 40, noDrop: true, mods: { allSkills: 1, life: 90, resCold: 40, dex: 20, frw: 15 }, lore: 'Carved by a boy for his sister, from the antler of their first hunt.' },
  { id: 'unsealkey', name: 'The Unsealer\'s Key', base: 'amulet', lvl: 41, mods: { allSkills: 2, fcr: 15, resAll: 20, mana: 80 }, lore: 'It opened every door in the march. It will not open any more.' },
);
questReward = wrap(questReward, function (orig, id) { const r = orig(id); const p = G.player; if (id === 'unsealer') { p.gold += 3000; const it = genGear(p.level + 1, 320, 'unique'); if (it && !p.inv.autoAdd(it)) spawnLoot(it, p.x, p.z); } return r; });
TAG_KILL.huntress = wrap(TAG_KILL.huntress, function (orig, m) { orig(m); try { const p = G.player; if (p.quests.kin === 1) { if (COMP.ally()) { p.quests.kin = 3; COMP.reward(); STORY.show('kin'); } else { p.quests.kin = 2; later(2, () => toast(L2('Hroda whispers a name as she dies: Edrin. Tell him, by the Cinderwatch gate.', 'Hroda șoptește un nume când moare: Edrin. Spune-i lui, la poarta din Cinderwatch.'), '#b8e0a0')); } } } catch (e) { console.warn('kin', e); } });
// ---------- the story: Maelis in every act, Edrin and Hroda, a longer ending ----------
try {
  const WH = {
    act1: { art: 'crown', en: ['Far to the west, a man in a grey Warden\'s hood brushes the ash from an old seal-stone.', '"One seal broken, and the march did all the rest," says Maelis the Unsealer. "Now let us see what the sea remembers."'], ro: ['Departe, spre apus, un om cu glugă gri de Warden șterge cenușa de pe o piatră de sigiliu.', '„Un singur sigiliu rupt, iar ținutul a făcut restul", spune Maelis Desigilatorul. „Acum să vedem ce-și amintește marea."'] },
    act2: { art: 'crown', en: ['On a cliff above Saltreach, the grey-hooded scholar pockets a shard of the Prism Throne.', '"The Regent sang so prettily," Maelis murmurs. "The King will not sing. Kings only walk."'], ro: ['Pe o stâncă deasupra Saltreach, cărturarul cu glugă gri bagă în buzunar o așchie din Tronul de Prismă.', '„Regentul cânta atât de frumos", murmură Maelis. „Regele nu va cânta. Regii doar merg."'] },
    act3: { art: 'crown', en: ['In the petrified Weald, Maelis kneels beside the Hollow King\'s empty crown and listens to the earth.', '"Fire next," he says. "Then ice. Then a mother, and a new march born from her."'], ro: ['În Weald-ul împietrit, Maelis îngenunchează lângă coroana goală a Regelui Gol și ascultă pământul.', '„Acum focul", spune el. „Apoi gheața. Apoi o mamă, și un ținut nou născut din ea."'] },
    end: { art: 'crown', en: ['High on the ash steppe, a grey hood turns north, toward the frozen sea.', '"You are very good at breaking my doors," Maelis says to no one. "Come and break the last one."'], ro: ['Sus, pe stepa de cenușă, o glugă gri se întoarce spre nord, spre marea înghețată.', '„Te pricepi foarte bine să-mi spargi ușile", spune Maelis nimănui. „Vino și sparge-o pe ultima."'] },
  };
  for (const [k, pg] of Object.entries(WH)) if (STORY.PAGES[k]) STORY.PAGES[k].push(pg);
  STORY.BOSS.maelis = 'maelis'; STORY.ORDER.splice(Math.max(0, STORY.ORDER.indexOf('act5')), 0, 'maelis');
  Object.assign(STORY.TITLE, { maelis: ['The Unsealer', 'Desigilatorul'], kin: ['Letters from the North', 'Scrisori din Nord'], kin2: ['Letters from the North', 'Scrisori din Nord'] });
  STORY.PAGES.maelis = [{ art: 'crown', en: ['Maelis falls to his knees on the black ice. The grey hood slips back: under it is a face older than any Warden\'s.', '"I opened every door," he whispers. "The Ossuary. The Sunken Crown. The First Fire. I only wanted to see what was behind them."', 'His last breath fogs and freezes. Below the spire something enormous stirs, no longer held on a leash. The Rift-Mother is alone now.'],
    ro: ['Maelis cade în genunchi pe gheața neagră. Gluga gri îi alunecă pe spate: sub ea e un chip mai bătrân decât al oricărui Warden.', '„Am deschis fiecare ușă", șoptește el. „Osuarul. Coroana Scufundată. Primul Foc. Voiam doar să văd ce e în spatele lor."', 'Ultima lui suflare aburește și îngheață. Sub turn se mișcă ceva uriaș, care nu mai e ținut în lesă. Mama Rifturilor e singură acum.'] }];
  STORY.PAGES.kin = [{ art: 'dawn', en: ['Hroda\'s eyes clear as the frost leaves them. She sees her brother and laughs once, the way she laughed as a girl.', '"Edrin. You carved me a bead, remember? I kept it. I kept it the whole time."', 'Edrin holds her until the wind stops. When he stands, he gives you the bead. "She would want it to keep walking," he says. "So do I. Let\'s finish this."'],
    ro: ['Ochii Hrodei se limpezesc pe măsură ce bruma îi părăsește. Își vede fratele și râde o dată, cum râdea când era copil.', '„Edrin. Mi-ai cioplit o mărgea, îți amintești? Am păstrat-o. Am păstrat-o tot timpul."', 'Edrin o ține în brațe până se oprește vântul. Când se ridică, îți dă mărgeaua. „Ea ar vrea să meargă mai departe", spune el. „Și eu. Hai să terminăm asta."'] }];
  STORY.PAGES.kin2 = [{ art: 'dawn', en: ['You tell Edrin how it ended: the frost leaving her eyes, his name on her lips.', 'He is quiet for a long time. Then he opens his hand around the bead she wore, the one you brought back.', '"She kept it the whole time," he says. "Then I am coming north with you. Let\'s finish this."'],
    ro: ['Îi spui lui Edrin cum s-a terminat: bruma părăsindu-i ochii, numele lui pe buzele ei.', 'Tace mult timp. Apoi își deschide palma în jurul mărgelei pe care o purta ea, cea pe care ai adus-o înapoi.', '„A păstrat-o tot timpul", spune el. „Atunci vin cu tine spre nord. Hai să terminăm asta."'] }];
  const A5BASE = STORY.PAGES.act5 ? STORY.PAGES.act5.slice() : [];
  STORY.show = wrap(STORY.show, function (orig, id, ...a) {
    if (id === 'act5') { const P = A5BASE.slice();
      if (qd('unsealer')) P.push({ art: 'crown', en: ['With Maelis gone there is no one left to open new doors. The march will have to heal the old ones itself.'], ro: ['Fără Maelis nu mai e nimeni care să deschidă uși noi. Ținutul va trebui să-și vindece singur ușile vechi.'] });
      if ((G.player.quests.kin || 0) >= 3) P.push({ art: 'dawn', en: ['Edrin buries Hroda\'s bow beneath the lamp of Lastlight. "So she can find her way home," he says, and for once he does not make a joke.'], ro: ['Edrin îngroapă arcul Hrodei sub lampa din Lastlight. „Ca să-și găsească drumul spre casă", spune el, și pentru o dată nu glumește.'] });
      P.push({ art: 'dawn', en: ['In Cinderwatch the new well is full, the market is loud and someone has painted the gate. People you saved are arguing about the price of bread.', 'It is the most beautiful sound in the march.'], ro: ['În Cinderwatch fântâna cea nouă e plină, piața e gălăgioasă și cineva a vopsit poarta. Oamenii pe care i-ai salvat se ceartă pe prețul pâinii.', 'E cel mai frumos sunet din tot ținutul.'] });
      this.PAGES.act5 = P; }
    return orig.call(this, id, ...a);
  });
} catch (e) { console.warn('story v111', e); }
// ---------------------------------------------------------------- 4) rare encounters in the wilds
const ENC = {
  KINDS: ['ev_pilgrim', 'ev_phantom', 'ev_duel'],
  NAME: { ev_pilgrim: ['The Lantern Pilgrim', 'Pelerina cu felinar'], ev_phantom: ['The Weeping Knight', 'Cavalerul care plânge'], ev_duel: ['The Last Duel', 'Ultimul duel'] },
  CHAMP: ['Ser Valen', 'Dame Orsolya', 'Brannic the Unbowed', 'Ysolde of the Long Road', 'Old Captain Harrow'],
  spot(z, floorTiles, far, used) { for (let i = 0; i < 300; i++) { const [x, y] = pick(floorTiles); if (!far(x, y, 16)) continue; let ok = true; for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2; dx++) if (!isWalk(z, x + dx, y + dy)) { ok = false; break; } if (!ok) continue;
    if (z.spec.objects.some(o => Math.hypot(o.x - tw(x), o.z - tw(y)) < 20) || z.spec.packs.some(P => Math.hypot(P.x - tw(x), P.z - tw(y)) < 9) || used.some(u => Math.hypot(u[0] - x, u[1] - y) < 8)) continue; return [x, y]; } return null; },
  tale(k) { const p = G.player; p.tales = p.tales || []; p.tales.push({ k, z: G.zone.id, at: Date.now() }); if (p.tales.length > 40) p.tales.shift(); UI.dirty = true; },
  stage(o, en, rr) { o.label = L2(en, rr); },
  around(o, d0, d1) { for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, d = rnd(d0, d1), X = o.x + Math.cos(a) * d, Z = o.z + Math.sin(a) * d; if (circleFree(X, Z, 0.8) && walkW(X, Z)) return [X, Z]; } return [o.x + rnd(-3, 3), o.z + rnd(-3, 3)]; },
  mob(X, Z, lv, opt) { const m = spawnMonster(G.zone, pick(evKinds()), X, Z, lv, opt); m.state = 'chase'; m.aggro = 40; return m; },
  loot(o, good) { const lv = evLevel(), z = G.zone; const items = [genGear(lv + 1, 220, good ? (chance(0.5) ? 'unique' : 'set') : chance(0.35) ? 'unique' : 'rare'), genGear(lv + 1, 180, 'rare'), chance(0.5) ? makeCharm(null, lv) : makeRune(pick(RUNE_ORDER.filter(k => RUNES[k].lvl <= lv + 2)))];
    items.forEach((it, i) => later(0.3 + i * 0.12, () => { if (G.zone === z && it) spawnLoot(it, o.x, o.z, 0, 1.5); })); for (let i = 0; i < 3; i++) spawnLoot(null, o.x, o.z, Math.round(lv * irnd(50, 100)), 1.5); AudioSys.play('quest'); FX.burst(o.x, 1.5, o.z, 0xffd27a, 100, 6, { size: 0.5 }); },
  // ---- the Lantern Pilgrim: light three waystones, then come back
  pilgrim(o) { const p = G.player, z = G.zone;
    if (!o.step) { o.step = 1; o.lit = 0; o.stones = []; AudioSys.play('quest', 0.6);
      toast(L2('Sister Aveline: "Three waystones line this road. Light them, and the dead who walk here will remember the way home."', 'Sora Aveline: „Trei pietre de hotar mărginesc drumul ăsta. Aprinde-le, iar morții care umblă pe aici își vor aminti drumul spre casă."'), '#ffd27a');
      for (let i = 0; i < 3; i++) { const [X, Z] = this.around(o, 9, 16); const s = makeObject(z, { k: 'ev_stone', x: X, z: Z, rot: Math.random() * TAU }); s.pil = o; o.stones.push(s); }
      this.stage(o, 'The Lantern Pilgrim (0 of 3 stones)', 'Pelerina cu felinar (0 din 3 pietre)'); return; }
    if (o.step === 1) { toast(L2(`"${3 - o.lit} more. They are close, I can feel them."`, `„Încă ${3 - o.lit}. Sunt aproape, le simt."`), '#ffd27a'); return; }
    if (o.step === 2) { o.step = 3; this.loot(o, false); p.buffs.expshrine = { until: G.time + 180 }; this.tale('ev_pilgrim'); this.stage(o, 'The Lantern Pilgrim (at peace)', 'Pelerina cu felinar (împăcată)');
      toast(L2('"They are walking home now. Thank you." Aveline blesses you: +50% experience for 3 minutes.', '„Acum merg spre casă. Mulțumesc." Aveline te binecuvântează: +50% experiență timp de 3 minute.'), '#ffd27a'); return; }
    toast(L2('Aveline is praying quietly.', 'Aveline se roagă în liniște.'), '#9a968e'); },
  stone(s) { const o = s.pil; if (!o || s.lit) { toast(L2('The waystone burns steadily.', 'Piatra de hotar arde liniștit.'), '#9a968e'); return; } s.lit = true; o.lit++;
    if (s.mesh.userData.glow) { s.mesh.userData.glow.material.color.set(0xffc060); s.mesh.userData.glow.material.opacity = 0.9; } FX.burst(s.x, 1.5, s.z, 0xffc060, 60, 4); AudioSys.play('shrine', 0.7); s.label = L2('Lit Waystone', 'Piatră de hotar aprinsă');
    const lv = evLevel(); for (let i = 0; i < 3 + o.lit; i++) { const [X, Z] = this.around(s, 4, 7); this.mob(X, Z, lv, i === 0 ? { champ: true, mods: [pick(Object.keys(CHAMP_MODS))] } : undefined); FX.burst(X, 0.6, Z, 0x8a8aff, 15, 3); }
    toast(L2(`The waystone flares. The restless dead rise to put it out! (${o.lit} of 3)`, `Piatra de hotar se aprinde. Morții neliniștiți se ridică s-o stingă! (${o.lit} din 3)`), '#ffd27a');
    if (o.lit >= 3) { o.step = 2; this.stage(o, 'The Lantern Pilgrim (return to her)', 'Pelerina cu felinar (întoarce-te la ea)'); later(2.5, () => toast(L2('All three waystones burn. Return to Sister Aveline.', 'Toate trei pietrele ard. Întoarce-te la Sora Aveline.'), '#ffd27a')); }
    else this.stage(o, `The Lantern Pilgrim (${o.lit} of 3 stones)`, `Pelerina cu felinar (${o.lit} din 3 pietre)`); },
  // ---- the Weeping Knight: hold the grave through three waves, then face the oathbreaker
  phantom(o) { if (o.step) { toast(o.step >= 4 ? L2('The grave is quiet now.', 'Mormântul e liniștit acum.') : L2('The knight is watching you fight.', 'Cavalerul te privește cum lupți.'), '#9a968e'); return; }
    o.step = 1; o.wave = 0; o.mobs = []; o.t = 0; this.run = o; AudioSys.play('bell', 0.6);
    toast(L2('A ghost kneels by the grave: "They buried me without my oath. Keep the ones who broke it away from me."', 'O fantomă îngenunchează lângă mormânt: „M-au îngropat fără jurământul meu. Ține-i departe pe cei care l-au călcat."'), '#a8c8ff');
    this.stage(o, 'The Weeping Knight (hold the grave)', 'Cavalerul care plânge (apără mormântul)'); },
  // ---- the Last Duel: an old champion's echo wants one more fight
  duel(o) { if (o.step) { toast(o.step >= 3 ? L2('The echo is gone. Only a salute remains in the air.', 'Ecoul a dispărut. În aer a rămas doar un salut.') : L2('Finish the duel!', 'Termină duelul!'), '#9a968e'); return; }
    o.step = 1; o.t = 0; this.run = o; const lv = evLevel(), nm = pick(this.CHAMP), [X, Z] = this.around(o, 3, 5); o.nm = nm;
    const e = this.mob(X, Z, lv + 2, { name: L2(`Echo of ${nm}`, `Ecoul lui ${nm}`), unique: true, mods: [pick(Object.keys(CHAMP_MODS)), pick(Object.keys(CHAMP_MODS))], tag: 'duelecho' }); e.life = e.maxLife = Math.round(e.maxLife * 2.2); o.echo = e;
    try { e.rig.root.scale.multiplyScalar(1.25); const g = glowSprite(0xffe0a0, 3, e.rig.root, 1.2); g.material.opacity = 0.3; } catch (err) { }
    toast(L2(`An old champion's echo raises its blade: "I am ${nm}. One more duel, and I can rest."`, `Ecoul unui campion bătrân își ridică sabia: „Sunt ${nm}. Încă un duel și mă pot odihni."`), '#ffe0a0'); AudioSys.play('roar', 0.5);
    this.stage(o, 'The Last Duel (fight!)', 'Ultimul duel (luptă!)'); },
  update(dt) { const o = this.run; if (!o || !G.zone || !G.zone.objects.includes(o)) return; const p = G.player, lv = evLevel(); o.t += dt;
    if (o.k === 'ev_phantom') {
      if (p.dead) { this.run = null; o.step = 0; this.stage(o, 'The Weeping Knight', 'Cavalerul care plânge'); return; }
      const alive = o.mobs.filter(m => !m.dead).length;
      if (o.step === 1 && alive === 0 && o.t > 1.5) { if (o.wave >= 3) { o.step = 2; const [X, Z] = this.around(o, 6, 9);
          const b = this.mob(X, Z, lv + 2, { name: L2('Captain Morrow, the Faithless', 'Căpitanul Morrow, Necredinciosul'), unique: true, mods: [pick(Object.keys(CHAMP_MODS)), pick(Object.keys(CHAMP_MODS))] }); b.life = b.maxLife = Math.round(b.maxLife * 1.6); o.mobs = [b];
          toast(L2('"There he is. Morrow. He swore with me, and ran." The oathbreaker comes for the grave!', '„Iată-l. Morrow. A jurat alături de mine și a fugit." Călcătorul de jurământ vine spre mormânt!'), '#a8c8ff'); AudioSys.play('roar', 0.6); this.stage(o, 'The Weeping Knight (the oathbreaker)', 'Cavalerul care plânge (călcătorul de jurământ)'); }
        else { o.wave++; o.mobs = []; for (let i = 0; i < 3 + o.wave * 2; i++) { const [X, Z] = this.around(o, 7, 11); o.mobs.push(this.mob(X, Z, lv, o.wave === 3 && i === 0 ? { champ: true, mods: [pick(Object.keys(CHAMP_MODS))] } : undefined)); }
          toast(L2(`The oathbreakers come! Wave ${o.wave} of 3.`, `Vin cei fără jurământ! Valul ${o.wave} din 3.`), '#a8c8ff'); } }
      else if (o.step === 2 && alive === 0) { o.step = 4; this.run = null; this.loot(o, true); this.tale('ev_phantom'); this.stage(o, 'The Weeping Knight (at rest)', 'Cavalerul care plânge (odihnit)'); if (o.mesh.userData.glow) o.mesh.userData.glow.visible = false;
        toast(L2('The knight stands, bows, and sinks into the grave. He leaves his sword on the stone for you.', 'Cavalerul se ridică, se înclină și se scufundă în mormânt. Îți lasă sabia pe piatră.'), '#a8c8ff'); }
      if (Math.random() < 0.4) FX.add.emit(o.x + rnd(-1, 1), rnd(0.5, 2), o.z + rnd(-1, 1), 0, 1, 0, 0x8ab0ff, 0.25, 0.8);
    }
    if (o.k === 'ev_duel') { const e = o.echo; if (!e) return;
      if (o.step === 1 && !e.dead && e.life < e.maxLife * 0.5) { o.step = 2; for (let i = 0; i < 2; i++) { const [X, Z] = this.around(e, 2, 4); const s = this.mob(X, Z, lv, { name: L2('Shade of the Duel', 'Umbra duelului'), champ: true, mods: [pick(Object.keys(CHAMP_MODS))] }); FX.burst(X, 1, Z, 0xffe0a0, 30, 3); }
        toast(L2(`"Good! Now my old friends join in!" ${o.nm}'s echo calls two shades.`, `„Bine! Acum intră și vechii mei prieteni!" Ecoul lui ${o.nm} cheamă două umbre.`), '#ffe0a0'); }
      if (e.dead) { o.step = 3; this.run = null; this.loot(o, true); this.tale('ev_duel'); this.stage(o, 'The Last Duel (won)', 'Ultimul duel (câștigat)'); toast(L2(`${o.nm} lowers the blade and salutes you. "A fine last duel." The echo fades.`, `${o.nm} lasă sabia jos și te salută. „Un ultim duel frumos." Ecoul se stinge.`), '#ffe0a0'); }
      if (p.dead) { this.run = null; } }
  },
};
planEvents = wrap(planEvents, function (orig, z, floorTiles, far, act) { orig(z, floorTiles, far, act);
  try { if (ENC.force || chance(0.24)) { const k = ENC.force || pick(ENC.KINDS), s = ENC.spot(z, floorTiles, far, []); if (s) { z.spec.objects.push({ k, x: tw(s[0]), z: tw(s[1]), rot: Math.random() * TAU, act }); for (let dx = -1; dx <= 1; dx++) block(z, s[0] + dx, s[1]); } } } catch (e) { console.warn('enc', e); } });
extraObject = wrap(extraObject, function (orig, o, s) {
  if (!['ev_pilgrim', 'ev_phantom', 'ev_duel', 'ev_stone'].includes(s.k)) return orig(o, s);
  const g = new THREE.Group();
  if (s.k === 'ev_pilgrim') { const t = buildProp('tent', { color: '#6a5a44' }); t.scale.setScalar(0.6); t.position.set(-1.2, 0, -0.6); g.add(t); const c = buildProp('campfire'); c.position.set(0.8, 0, 0.6); g.add(c); g.userData.flame = true; const ws = buildProp('wayshrine'); ws.scale.setScalar(0.45); ws.position.set(0.9, 0, -1.0); g.add(ws); g.userData.glow = glowSprite(0xffd27a, 2.4, g, 1.2); g.userData.glow.material.opacity = 0.5; o.label = L2(ENC.NAME.ev_pilgrim[0], ENC.NAME.ev_pilgrim[1]); o.rad = 1.5; }
  else if (s.k === 'ev_phantom') { const gr = buildProp('grave'); gr.scale.setScalar(1.3); g.add(gr); for (const x of [-1.1, 1.1]) { const b = buildProp('brokenpillar'); b.position.set(x, 0, -0.6); b.scale.setScalar(0.6); g.add(b); } g.userData.glow = glowSprite(0x8ab0ff, 3, g, 1.3); g.userData.glow.material.opacity = 0.55; o.label = L2(ENC.NAME.ev_phantom[0], ENC.NAME.ev_phantom[1]); o.rad = 1.3; }
  else if (s.k === 'ev_duel') { const a = buildProp('arch'); a.scale.setScalar(0.85); g.add(a); for (const x of [-1.6, 1.6]) { const b = buildProp('brazier'); b.position.set(x, 0, 0.8); b.scale.setScalar(0.7); g.add(b); } g.userData.glow = glowSprite(0xffe0a0, 2.6, g, 1.4); g.userData.glow.material.opacity = 0.45; o.label = L2(ENC.NAME.ev_duel[0], ENC.NAME.ev_duel[1]); o.rad = 1.4; }
  else { const b = buildProp('brokenpillar'); b.scale.setScalar(0.8); g.add(b); g.userData.glow = glowSprite(0x6a7aff, 1.6, g, 1.5); g.userData.glow.material.opacity = 0.5; o.label = L2('Unlit Waystone', 'Piatră de hotar stinsă'); o.rad = 0.9; }
  return g;
});
Object.assign(OBJ_USE, { ev_pilgrim: o => ENC.pilgrim(o), ev_phantom: o => ENC.phantom(o), ev_duel: o => ENC.duel(o), ev_stone: o => ENC.stone(o) });
// journal and saving
savePlayer = wrap(savePlayer, function (orig, p, ...a) { const o = orig(p, ...a); try { o.tales = p.tales || []; } catch (e) { } return o; });
UI.renderQuest = wrap(UI.renderQuest, function (orig) { orig.call(this); try { const p = G.player, el = $('#pQuest'), T0 = p && p.tales; if (!el || !T0 || !T0.length) return; const cnt = {}; T0.forEach(t => cnt[t.k] = (cnt[t.k] || 0) + 1);
  const d = document.createElement('div'); d.className = 'quest'; d.innerHTML = `<h3>${esc(L2('Tales of the road', 'Povești de pe drum'))}</h3><p>${Object.entries(cnt).map(([k, n]) => `${esc(ENC.NAME[k] ? ENC.NAME[k][ro() ? 1 : 0] : k)} ×${n}`).join(' · ')}</p><p style="color:var(--dim)">${esc(L2(`Last: ${(ENC.NAME[T0[T0.length - 1].k] || [''])[0]} in ${(ZONES[T0[T0.length - 1].z] || {}).name || ''}.`, `Ultima: ${(ENC.NAME[T0[T0.length - 1].k] || ['', ''])[1]} în ${(ZONES[T0[T0.length - 1].z] || {}).name || ''}.`))}</p>`; el.appendChild(d); } catch (e) { } });
// ---------------------------------------------------------------- hooks
changeZone = wrap(changeZone, function (orig, ...a) { const r = orig(...a); try { const z = G.zone, p = G.player; if (!z || !p) return r;
  REB.enter(z); COMP.sync(z);
  if (p.merc && p.merc.companion && p.merc.dead && ZONES[z.id] && ZONES[z.id].safe) { p.merc.dead = false; G.summons = G.summons.filter(s => !s.companion); spawnMerc(); later(1.5, () => toast(L2('Edrin limps in, patched up and grinning. "Miss me?"', 'Edrin vine șchiopătând, bandajat și zâmbind. „Ți-a fost dor de mine?"'), '#b8e0a0')); }
  if (!ZONES[z.id].safe && COMP.ally()) { const Z = ZONES[z.id]; if (Z.mood === 'boss') later(2, () => COMP.bark(BARK.boss)); else if (Math.random() < 0.45) later(4, () => COMP.bark(BARK[Z.act || 1] || BARK[1])); }
  } catch (e) { console.warn('story zone', e); } return r; });
killMonster = wrap(killMonster, function (orig, m, src) { const was = m.dead, r = orig(m, src); try { const p = G.player; if (!was && m.boss && ['matriarch', 'regent', 'hollowking', 'sovereign', 'riftmother', 'maelis'].includes(m.kind)) { REB.refresh();
    const li = ['matriarch', 'regent', 'hollowking', 'sovereign'].indexOf(m.kind); if (li >= 0 && p.quests.kin === 1 && COMP.on()) later(7, () => toast(L2(`Edrin finds a letter in the rubble, in Hroda's hand. (Letter ${li + 1} of 4, see the Quest log)`, `Edrin găsește printre dărâmături o scrisoare scrisă de mâna Hrodei. (Scrisoarea ${li + 1} din 4, vezi jurnalul de misiuni)`), '#b8e0a0'));
    } } catch (e) { console.warn('story kill', e); } return r; });
updateExtras = wrap(updateExtras, function (orig, dt) { orig(dt); try { ENC.update(dt); const p = G.player; if (p && COMP.ally() && p.S && p.life < p.S.maxLife * 0.3 && G.time > STY.lowT) { STY.lowT = G.time + 40; STY.barkT = 0; COMP.bark(BARK.low, '#ffb0a0'); } } catch (e) { } });
// ---------------------------------------------------------------- Romanian
try {
  const RO11 = {
    'The Shattered Deep': 'Adâncul Spart', 'Ice split by something that wanted out': 'Gheață crăpată de ceva care voia să iasă', 'The Unsealer\'s Spire': 'Turnul Desigilatorului', 'Black ice, grey hood': 'Gheață neagră, glugă gri',
    'Down to the Shattered Deep': 'Coboară în Adâncul Spart', 'Up to the Frostbound Hollow': 'Urcă în Frostbound Hollow', 'Climb the Unsealer\'s Spire': 'Urcă în Turnul Desigilatorului', 'Back to the Shattered Deep': 'Înapoi în Adâncul Spart',
    'Back to the Unsealer\'s Spire': 'Înapoi în Turnul Desigilatorului', 'Down into the Cradle of Rifts': 'Coboară în Leagănul Rifturilor', 'Maelis the Unsealer': 'Maelis Desigilatorul', 'Vessa, Who Holds the Door': 'Vessa, Cea care Ține Ușa',
    'The Unsealer': 'Desigilatorul', 'Letters from the North': 'Scrisori din Nord', '3000 gold and a legendary item': '3000 de aur și un item legendar', '3000 gold, Hroda\'s Snow-Bead and a stronger Edrin': '3000 de aur, Hroda\'s Snow-Bead și un Edrin mai puternic',
    'Below the Frostbound Hollow a spire of black ice grew overnight. Edda saw a grey-hooded man climb it: Maelis, the Warden-scholar who broke the Ossuary seal long ago. Stop him before he reaches the Rift-Mother.': 'Sub Frostbound Hollow a crescut peste noapte un turn de gheață neagră. Edda a văzut un om cu glugă gri urcând în el: Maelis, cărturarul Warden care a rupt demult sigiliul Osuarului. Oprește-l înainte să ajungă la Mama Rifturilor.',
    'Maelis is dead. Tell Lampwarden Edda.': 'Maelis e mort. Spune-i lui Lampwarden Edda.', 'The Unsealer is gone. Every door he opened is just a door again.': 'Desigilatorul nu mai e. Fiecare ușă deschisă de el e din nou doar o ușă.',
    'Hroda is free. Tell Edrin, by the Cinderwatch gate.': 'Hroda e liberă. Spune-i lui Edrin, la poarta din Cinderwatch.', 'Hroda is at rest, and Edrin walks with you for both of them.': 'Hroda se odihnește, iar Edrin merge alături de tine pentru amândoi.',
    'Speak with Edrin the Scout in Cinderwatch.': 'Vorbește cu Edrin Cercetașul în Cinderwatch.', 'Edrin the Scout': 'Edrin Cercetașul',
    'A grey-hooded man turns from the edge of the spire. "Ah. The one who keeps breaking my doors."': 'Un om cu glugă gri se întoarce de la marginea turnului. „Ah. Cel care tot îmi sparge ușile."',
    'Maelis opens his book of broken seals. The echoes of everything you killed step out of it!': 'Maelis își deschide cartea sigiliilor rupte. Ecourile tuturor celor pe care i-ai ucis ies din ea!',
    '"Those were only echoes. I am the one who opened the doors!"': '„Acelea erau doar ecouri. Eu sunt cel care a deschis ușile!"', 'Maelis tears the last seal from his own chest. The spire screams!': 'Maelis își smulge ultimul sigiliu din piept. Turnul urlă!',
    '"Rise, Ossuary. One more time."': '„Ridică-te, Osuarule. Încă o dată."', 'Maelis the Unsealer falls. The spire goes quiet, and the way to the Cradle of Rifts lies open.': 'Maelis Desigilatorul cade. Turnul tace, iar drumul spre Leagănul Rifturilor e deschis.',
    'Echo of Vharra': 'Ecoul Vharrei', 'Echo of Ozrael': 'Ecoul lui Ozrael', 'Echo of the Hollow King': 'Ecoul Regelui Gol', 'Echo of the Sovereign': 'Ecoul Suveranului',
    'Carved by a boy for his sister, from the antler of their first hunt.': 'Cioplită de un băiat pentru sora lui, din cornul primei lor vânători.', 'It opened every door in the march. It will not open any more.': 'A deschis fiecare ușă din ținut. Nu mai deschide niciuna.',
  };
  for (const [k, v] of Object.entries(RO11)) LANGX.map.set(k, v);
  RO_PAT.push([/^Speak with Edrin the Scout in (.+)\.$/, 'Vorbește cu Edrin Cercetașul în $1.']);
} catch (e) { console.warn('ro v111', e); }
window.__STY = { REB, COMP, ENC, KIN_L, maelisLogic, kill: m => killMonster(m, G.player), OBJ_USE, STORY, QUESTS, LANGX, LANG: () => LANG };
