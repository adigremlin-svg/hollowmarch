// ===================== v64: story scenes after each act boss, and an ending =====================
// A painted scene (drawn on a canvas, no image files) with a few lines of text appears a few seconds after each act
// boss falls; the Ashen Sovereign gets a three-part ending and the credits. Scenes can be skipped and watched again
// from the Quest log (Story button). Text in English and Romanian.
const STORY = {
  BOSS: { matriarch: 'act1', regent: 'act2', hollowking: 'act3', sovereign: 'end' },
  ORDER: ['act1', 'act2', 'act3', 'end'],
  TITLE: { act1: ['Act I', 'Actul I'], act2: ['Act II', 'Actul II'], act3: ['Act III', 'Actul III'], end: ['The First Fire', 'Primul Foc'] },
  PAGES: {
    act1: [{ art: 'bramble', en: ['Vharra falls, and the bramble-blight dies with her.', 'Across the Gloamfens the thorns go grey and brittle, and for the first night in a year the fires of Cinderwatch burn without smoke.', 'But the Elder does not smile. The thorns were only roots. Something drowned far to the west was feeding them.'],
      ro: ['Vharra cade, iar molima de mărăcini moare odată cu ea.', 'Prin Gloamfens spinii se fac cenușii și se sfărâmă, iar pentru prima noapte dintr-un an focurile din Cinderwatch ard fără fum.', 'Dar Bătrânul nu zâmbește. Spinii erau doar rădăcini. Ceva înecat departe, spre apus, îi hrănea.'] }],
    act2: [{ art: 'prism', en: ['The Prism Throne cracks from crown to foot, and Ozrael\'s song breaks into a thousand notes of falling glass.', 'In Saltreach the tide comes in grey and ordinary, and the fishermen weep at the sound of plain waves.', 'Among the shards lies a seal no regent ever wore: the mark of the Sunken Crown. Its king did not drown. He walked inland.'],
      ro: ['Tronul Prismei crapă de sus până jos, iar cântecul lui Ozrael se sparge în o mie de note de sticlă căzătoare.', 'În Saltreach fluxul vine cenușiu și obișnuit, iar pescarii plâng auzind valuri simple.', 'Printre cioburi zace un sigiliu pe care niciun regent nu l-a purtat: semnul Coroanei Scufundate. Regele ei nu s-a înecat. A plecat spre interior.'] }],
    act3: [{ art: 'stone', en: ['The Hollow King breaks like a statue struck by a hammer, and the Sunken Crown rolls from the dust, dark and empty.', 'All through the Witherwood the stone trees sigh, and here and there a green leaf pushes through.', 'Yet the crown is cold. Whatever burned inside it fled east, toward the place the Wardens swore to keep: the First Fire.'],
      ro: ['Regele Gol se sfărâmă ca o statuie lovită de ciocan, iar Coroana Scufundată se rostogolește din praf, întunecată și goală.', 'În tot Witherwood copacii de piatră oftează, iar ici și colo o frunză verde răzbate.', 'Dar coroana e rece. Ce ardea în ea a fugit spre răsărit, spre locul pe care Gardienii au jurat să-l păzească: Primul Foc.'] }],
    end: [
      { art: 'fire', en: ['The Ashen Sovereign comes apart in a storm of cinders, and the First Fire, freed at last, burns white and clean.', 'For an age it was a throne. Now it is only a flame again: warm, small, and honest.'],
        ro: ['Suveranul de Cenușă se destramă într-o furtună de jar, iar Primul Foc, eliberat în sfârșit, arde alb și curat.', 'Vreme de o epocă a fost un tron. Acum e din nou doar o flacără: caldă, mică și cinstită.'] },
      { art: 'crown', en: ['You set the Wardens\' crown beside the flame, not on your head. Some oaths are kept by refusing.', 'In Emberfall, Keeper Aldous rings the old bell. In Stillhold the abbot opens the cloister gates. In Saltreach the nets come up full of fish.'],
        ro: ['Așezi coroana Gardienilor lângă flacără, nu pe capul tău. Unele jurăminte se țin refuzând.', 'În Emberfall, Paznicul Aldous trage clopotul cel vechi. În Stillhold, starețul deschide porțile mănăstirii. În Saltreach, plasele urcă pline de pește.'] },
      { art: 'dawn', en: ['Dawn comes up over the Hollowmarch, and no one in the four towns can remember the last time it looked like this.', 'The rifts still whisper, and harder roads still wait. But tonight every fire in the march is a hearth, and every one of them is yours.'],
        ro: ['Zorii se ridică peste Hollowmarch, și nimeni din cele patru orașe nu-și mai amintește când arătau ultima dată așa.', 'Rifturile încă șoptesc, iar drumuri mai grele încă te așteaptă. Dar în noaptea asta fiecare foc din ținut e o vatră, și fiecare e al tău.'] }],
  },
  ro() { return typeof LANG !== 'undefined' && LANG.cur === 'ro'; },
  // ---- painted scenes ----
  paint(cv, art) {
    const W = cv.width = 960, H = cv.height = 440, c = cv.getContext('2d', { willReadFrequently: true }), r = RNG(art.length * 131 + art.charCodeAt(0));
    const T = { bramble: ['#1a0e14', '#5a2a1a', '#e8904a', 'sun', '#2a1a12'], prism: ['#0a1622', '#2a4a6a', '#bfe6ff', 'moon', '#10202c'], stone: ['#0c0e12', '#3a4048', '#d8dce0', 'moon', '#14161a'],
      fire: ['#120604', '#5a1806', '#fff0c0', 'fire', '#1a0a06'], crown: ['#0e0806', '#3a2010', '#ffd890', 'fire', '#140a06'], dawn: ['#1a1428', '#e07a4a', '#fff2c8', 'sun', '#20141a'] }[art];
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, T[0]); g.addColorStop(0.72, T[1]); g.addColorStop(1, T[4]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // the light: sun, moon or fire glow
    const lx = art === 'dawn' ? W * 0.5 : art === 'fire' || art === 'crown' ? W * 0.5 : W * (0.25 + r() * 0.5), ly = art === 'dawn' ? H * 0.72 : T[3] === 'fire' ? H * 0.66 : H * 0.3;
    const gl = c.createRadialGradient(lx, ly, 4, lx, ly, T[3] === 'fire' ? 260 : 220); gl.addColorStop(0, T[2]); gl.addColorStop(0.08, T[2] + 'cc'); gl.addColorStop(0.35, T[2] + '33'); gl.addColorStop(1, T[2] + '00'); c.fillStyle = gl; c.fillRect(0, 0, W, H);
    if (T[3] === 'moon') { c.fillStyle = T[2]; c.beginPath(); c.arc(lx, ly, 26, 0, TAU); c.fill(); }
    if (T[3] === 'sun' && art !== 'dawn') { c.fillStyle = T[2]; c.globalAlpha = 0.9; c.beginPath(); c.arc(lx, ly + 40, 34, 0, TAU); c.fill(); c.globalAlpha = 1; }
    // far hills, then near ground
    const ridge = (y0, amp, col, rough) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); let y = y0; for (let x = 0; x <= W; x += 8) { y += (r() - 0.5) * rough; y = y0 + (y - y0) * 0.92 + Math.sin(x * 0.01 + y0) * amp * 0.05; c.lineTo(x, y); } c.lineTo(W, H); c.fill(); };
    ridge(H * 0.62, 30, 'rgba(0,0,0,0.35)', 10); ridge(H * 0.7, 20, 'rgba(0,0,0,0.55)', 8);
    c.fillStyle = 'rgba(0,0,0,0.85)';
    const tree = (x, y, h, dead) => { c.save(); c.translate(x, y); c.strokeStyle = 'rgba(0,0,0,0.9)'; c.lineCap = 'round'; const br = (len, w, ang, d) => { if (d > (dead ? 4 : 3) || len < 4) return; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -len); c.stroke(); c.save(); c.translate(0, -len); for (let i = 0; i < 2 + (r() < 0.4 ? 1 : 0); i++) { c.save(); c.rotate((r() - 0.5) * 1.4); br(len * (0.6 + r() * 0.2), w * 0.65, 0, d + 1); c.restore(); } c.restore(); }; br(h * 0.4, h * 0.06, 0, 0); c.restore(); };
    if (art === 'bramble') { for (let i = 0; i < 7; i++) tree(r() * W, H * 0.8 + r() * 30, 90 + r() * 90, true); c.strokeStyle = 'rgba(20,10,8,0.9)'; c.lineWidth = 3; for (let i = 0; i < 26; i++) { c.beginPath(); let x = r() * W, y = H; c.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 40; y -= 8 + r() * 12; c.lineTo(x, y); } c.stroke(); }
      c.fillStyle = '#ffb060'; c.beginPath(); c.moveTo(W * 0.5 - 14, H * 0.9); c.quadraticCurveTo(W * 0.5, H * 0.78, W * 0.5 + 14, H * 0.9); c.fill(); }
    if (art === 'prism') { c.save(); c.translate(W * 0.5, H * 0.86); c.fillStyle = 'rgba(180,230,255,0.25)'; c.strokeStyle = 'rgba(200,240,255,0.8)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-60, 0); c.lineTo(-40, -150); c.lineTo(-8, -190); c.lineTo(10, -120); c.lineTo(40, -170); c.lineTo(60, 0); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-8, -190); c.lineTo(5, -60); c.lineTo(-20, 0); c.stroke(); c.restore();
      for (let i = 0; i < 70; i++) { const x = W * 0.5 + (r() - 0.5) * W * 0.8, y = H * 0.75 + r() * H * 0.2, s = 2 + r() * 6; c.fillStyle = `rgba(${180 + r() * 60},${220 + r() * 35},255,${0.3 + r() * 0.6})`; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.6, y); c.lineTo(x, y + s * 0.4); c.lineTo(x - s * 0.6, y); c.fill(); }
      c.fillStyle = 'rgba(120,170,200,0.25)'; for (let y = H * 0.9; y < H; y += 6) c.fillRect(0, y, W, 2); }
    if (art === 'stone') { for (let i = 0; i < 9; i++) { const x = r() * W, h = 120 + r() * 140; c.fillStyle = `rgba(${60 + r() * 30},${64 + r() * 30},${70 + r() * 30},0.95)`; c.fillRect(x, H * 0.85 - h, 10 + r() * 14, h); c.beginPath(); c.arc(x + 10, H * 0.85 - h, 26 + r() * 30, 0, TAU); c.fill(); }
      c.fillStyle = '#2a2420'; c.beginPath(); c.ellipse(W * 0.5, H * 0.9, 70, 14, 0, 0, TAU); c.fill(); c.fillStyle = '#5a4a3a'; c.strokeStyle = '#a89070'; c.lineWidth = 2; c.beginPath(); const cx = W * 0.5, cy = H * 0.86;
      c.moveTo(cx - 34, cy); c.lineTo(cx - 38, cy - 26); c.lineTo(cx - 20, cy - 12); c.lineTo(cx - 6, cy - 34); c.lineTo(cx + 8, cy - 12); c.lineTo(cx + 24, cy - 30); c.lineTo(cx + 34, cy); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(120,200,110,0.9)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(r() * W, H * 0.8 - r() * 160, 4, 7, r() * 3, 0, TAU); c.fill(); } }
    if (art === 'fire' || art === 'crown') { const fx = W * 0.5, fy = H * 0.84; for (let k = 0; k < 3; k++) { const s = 1 - k * 0.28, f = c.createLinearGradient(0, fy - 200 * s, 0, fy); f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(0.3, k === 2 ? '#ffffff' : k === 1 ? '#fff0b0' : '#ff9a30'); f.addColorStop(1, k === 2 ? '#fff8e0' : '#ff5a10'); c.fillStyle = f;
        c.beginPath(); c.moveTo(fx - 70 * s, fy); c.bezierCurveTo(fx - 80 * s, fy - 90 * s, fx - 20 * s, fy - 120 * s, fx, fy - 220 * s); c.bezierCurveTo(fx + 20 * s, fy - 120 * s, fx + 80 * s, fy - 90 * s, fx + 70 * s, fy); c.fill(); }
      c.fillStyle = '#100806'; c.fillRect(fx - 110, fy, 220, 30); c.beginPath(); c.ellipse(fx, fy, 120, 16, 0, 0, TAU); c.fill();
      for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,${150 + r() * 100},${60 + r() * 60},${0.4 + r() * 0.6})`; c.beginPath(); c.arc(fx + (r() - 0.5) * 500, fy - r() * 360, 1 + r() * 2.4, 0, TAU); c.fill(); }
      if (art === 'crown') { const cx = fx + 190, cy = fy - 8; c.fillStyle = '#c89a3a'; c.strokeStyle = '#fff0b0'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 40, cy); c.lineTo(cx - 44, cy - 34); c.lineTo(cx - 22, cy - 16); c.lineTo(cx, cy - 44); c.lineTo(cx + 22, cy - 16); c.lineTo(cx + 44, cy - 34); c.lineTo(cx + 40, cy); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff3a2a'; c.beginPath(); c.arc(cx, cy - 14, 6, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,0.9)'; for (const s of [-1, 1]) { c.fillRect(W * 0.5 + s * 300 - 18, H * 0.35, 36, H * 0.5); c.fillRect(W * 0.5 + s * 300 - 28, H * 0.33, 56, 14); } }
    if (art === 'dawn') { for (let i = 0; i < 4; i++) { const x = W * (0.12 + i * 0.25) + (r() - 0.5) * 40, y = H * 0.83; c.fillStyle = 'rgba(0,0,0,0.9)'; c.fillRect(x - 30, y - 40, 60, 40); c.beginPath(); c.moveTo(x - 36, y - 40); c.lineTo(x, y - 70); c.lineTo(x + 36, y - 40); c.fill();
        c.fillStyle = '#ffb860'; c.fillRect(x - 6, y - 26, 8, 10); const fg = c.createRadialGradient(x, y - 4, 1, x, y - 4, 40); fg.addColorStop(0, 'rgba(255,170,80,0.7)'); fg.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = fg; c.fillRect(x - 40, y - 44, 80, 80); }
      c.strokeStyle = 'rgba(255,220,170,0.35)'; c.lineWidth = 1; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + Math.cos(-Math.PI * (0.1 + i * 0.16)) * 900, ly + Math.sin(-Math.PI * (0.1 + i * 0.16)) * 900); c.stroke(); } }
    // grain and vignette
    const vg = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.65); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.75)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    const im = c.getImageData(0, 0, W, H), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; } c.putImageData(im, 0, 0);
  },
  show(id, replay) {
    const pages = this.PAGES[id]; if (!pages) return; const ro = this.ro(); let i = 0; const wasPaused = G.paused; G.paused = true;
    let el = $('#story'); if (el) el.remove(); el = document.createElement('div'); el.id = 'story';
    el.innerHTML = `<div class="sbox"><div class="sh">${this.TITLE[id][ro ? 1 : 0]}</div><canvas></canvas><div class="st"></div><div class="sb"><button class="btn" data-a="skip">${ro ? 'Sari' : 'Skip'}</button><button class="btn sn" data-a="next"></button></div></div>`;
    ['mousedown', 'touchstart', 'pointerdown'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true }));
    document.body.appendChild(el); const cv = el.querySelector('canvas'), tx = el.querySelector('.st'), nb = el.querySelector('[data-a="next"]');
    const close = () => { el.remove(); G.paused = wasPaused; if (id === 'end') this.credits(replay); };
    const page = () => { const P = pages[i]; this.paint(cv, P.art); tx.innerHTML = (ro ? P.ro : P.en).map(l => `<p>${esc(l)}</p>`).join(''); tx.classList.remove('in'); void tx.offsetWidth; tx.classList.add('in'); nb.textContent = i < pages.length - 1 ? (ro ? 'Mai departe' : 'Continue') : (ro ? 'Închide' : 'Close'); };
    nb.onclick = () => { AudioSys.play('click'); if (++i >= pages.length) close(); else page(); }; el.querySelector('[data-a="skip"]').onclick = () => { AudioSys.play('click'); close(); };
    page(); try { AudioSys.play('quest', 0.7); } catch (e) { }
  },
  credits(replay) {
    const ro = this.ro(); let el = document.createElement('div'); el.id = 'story'; el.className = 'cred';
    const L = ro ? ['Hollowmarch: Cenușa Coroanei Scufundate', '', 'Un joc făcut de Adrian, împreună cu Claude', '', 'Eroi, monștri, orașe, obiecte și iconițe: făcute pentru joc în Blender', 'Alergarea eroilor: Mixamo; trupurile orășenilor: pornite din Meshy', 'Muzică: Flare, cynicmusic', '', 'Mulțumim că ai jucat.', '', 'Rifturile și dificultățile mai grele te așteaptă.']
      : ['Hollowmarch: Ashes of the Sunken Crown', '', 'A game made by Adrian, together with Claude', '', 'Heroes, monsters, towns, items and icons: made for the game in Blender', 'The heroes\' run: Mixamo; the town folk\'s bodies: begun in Meshy', 'Music: Flare, cynicmusic', '', 'Thank you for playing.', '', 'The rifts and the harder difficulties await.'];
    el.innerHTML = `<div class="roll">${L.map(l => `<div>${esc(l) || '&nbsp;'}</div>`).join('')}</div><button class="btn cx">${ro ? 'Închide' : 'Close'}</button>`;
    document.body.appendChild(el); const wp = G.paused; G.paused = true; const done = () => { el.remove(); G.paused = wp; }; el.querySelector('.cx').onclick = done; setTimeout(() => { if (el.parentNode) done(); }, 26000);
  },
};
killMonster = wrap(killMonster, function (orig, m, src) {
  const r = orig(m, src);
  try { const id = STORY.BOSS[m.kind], p = G.player; if (id && p && !(p.story && p.story[id])) { p.story = p.story || {}; p.story[id] = 1; const zid = G.zone && G.zone.id; setTimeout(() => { if (G.player === p && !inTitle && !p.dead) STORY.show(id); }, 4200); } } catch (e) { console.warn('story', e); }
  return r;
});
// replay from the Quest log
UI.renderQuest = wrap(UI.renderQuest, function (orig) { orig.call(this); const el = $('#pQuest'), p = G.player; if (!el || !p) return; const QK = { act1: 'matriarch', act2: 'regent', act3: 'king', end: 'sovereign' }, seen = STORY.ORDER.filter(k => (p.story && p.story[k]) || (p.quests && p.quests[QK[k]] >= 2)); if (!seen.length) return; const ro = STORY.ro();
  const d = document.createElement('div'); d.className = 'storyrow'; d.innerHTML = `<b>${ro ? 'Povestea' : 'Story'}:</b> ` + seen.map(k => `<button class="btn" data-st="${k}">${STORY.TITLE[k][ro ? 1 : 0]}</button>`).join(''); el.appendChild(d);
  d.querySelectorAll('[data-st]').forEach(b => b.onclick = () => STORY.show(b.dataset.st, true)); });
{ const st = document.createElement('style'); st.textContent = `#story{position:fixed;inset:0;z-index:80;background:rgba(4,3,2,.88);display:flex;align-items:center;justify-content:center;padding:10px;box-sizing:border-box;font-family:Grenze,Georgia,serif}
#story .sbox{width:min(900px,100%);max-height:100%;display:flex;flex-direction:column;gap:8px;align-items:center}
#story .sh{color:#d8b46a;font-size:clamp(16px,3.2vw,24px);letter-spacing:.08em;text-transform:uppercase}
#story canvas{width:100%;max-height:52vh;object-fit:cover;border:1px solid #5a4630;border-radius:4px;box-shadow:0 10px 40px #000}
#story .st{color:#e8dcc0;font-size:clamp(13px,2.4vw,17px);line-height:1.45;text-align:center;max-width:760px;min-height:4em}
#story .st p{margin:.2em 0}#story .st.in p{animation:stin 1.2s ease both}#story .st.in p:nth-child(2){animation-delay:.5s}#story .st.in p:nth-child(3){animation-delay:1s}
@keyframes stin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
#story .sb{display:flex;gap:12px}#story .btn{min-width:110px}
#story.cred{flex-direction:column;overflow:hidden;background:rgba(4,3,2,.97)}#story .roll{color:#e8dcc0;text-align:center;font-size:clamp(14px,2.6vw,20px);line-height:1.8;animation:roll 24s linear both}
#story .roll div:first-child{color:#d8b46a;font-size:1.4em}@keyframes roll{from{transform:translateY(60vh)}to{transform:translateY(-110%)}}
#story .cx{position:absolute;bottom:14px;right:14px}.storyrow{margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;color:#d8b46a}.storyrow .btn{padding:4px 10px;font-size:13px}`; document.head.appendChild(st); }
window.__STORY = STORY;
