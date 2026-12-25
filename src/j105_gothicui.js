// ===================== v131: a carved, dark gothic interface =====================
// The HUD altar, window frames, buttons, slots and the logo are original pieces modelled and rendered in Blender for
// Hollowmarch (the two watchers and the skull are the game's own characters, turned to stone). Everything here is a skin:
// the layout, ids and handlers of the older interface files stay as they are.
const GOTH = { u: k => `url("${GOTHIC_DATA[k]}")` };
{ const st = document.createElement('style'); st.id = 'gothcss'; st.textContent = `
html{--W:1vw;--H:1vh}html.rot{--W:1vh;--H:1vw}
:root{--gold:#cdab6e;--gold2:#7d6238;--ink:#ddd4c4;--dim:#978d80;--panel:#0d0b0b;--panel2:#161313;--edge:#3a332c;--red:#a5121a;
--g-frame:${GOTH.u('frame')};--g-btn:${GOTH.u('btn')};--g-btnr:${GOTH.u('btnr')};--g-slot:${GOTH.u('slot')};--g-round:${GOTH.u('round')};--g-bar:${GOTH.u('bar')};--g-head:${GOTH.u('head')};--g-slate:${GOTH.u('slate')}}
/* ---- HUD altar ---- */
#hud .altar{display:none}
#hudart{position:absolute;left:-20px;bottom:0;width:900px;height:190px;background:${GOTH.u('hud')} 0 0/100% 100% no-repeat;pointer-events:none!important;z-index:1;filter:drop-shadow(0 -2px 8px rgba(0,0,0,.55))}
#hud .globe{z-index:0}#hud>.skslot,#hud>#belt,#hud>#hbtns,#hud>#xp{z-index:2}
#hud .globe:hover{z-index:3}
#xp{left:232px;right:232px;bottom:69px;height:5px;border:0;border-radius:0;background:#050404;box-shadow:0 0 0 1px #000,inset 0 1px 2px #000}
#xp i{background:linear-gradient(#ffdf9a,#b7772a 60%,#6d3a10);box-shadow:0 0 6px rgba(255,170,60,.55)}
.skslot{border:0;border-radius:0;box-shadow:inset 0 0 0 1px #000,inset 0 0 10px #000;background-origin:border-box;padding:0}
.skslot .k{border-color:#6b5535;background:#0c0908}
.bslot{border:0;border-radius:0;background:linear-gradient(#050404,#14100e);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #2f2924,inset 0 3px 8px #000}
.bslot:hover{box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px var(--gold2),inset 0 3px 8px #000}
.hb,body.touch .hb{border:0;border-radius:2px;background:linear-gradient(#25201d,#100d0c);box-shadow:inset 0 1px 0 rgba(255,235,205,.14),inset 0 0 0 1px #3b332b,0 0 0 1px #000;color:#bfae92}
.hb::before{background:#c4a673}.hb:hover{color:#ffe2a0;box-shadow:inset 0 1px 0 rgba(255,235,205,.2),inset 0 0 0 1px var(--gold2),0 0 0 1px #000,0 0 8px rgba(190,60,20,.4)}
/* ---- windows ---- */
.panel,#menu .box,#tsheet,#lobby,#cdetail{border:2px solid #000;border-radius:0;background:radial-gradient(ellipse at 50% 0,rgba(92,18,12,.20),transparent 58%),linear-gradient(rgba(0,0,0,.10),rgba(0,0,0,.62)),var(--g-slate) #0f0d0c;
 border-image:var(--g-frame) 180/54px/4px stretch;box-shadow:0 0 0 1px #000,0 18px 60px 8px rgba(0,0,0,.85),inset 0 0 40px rgba(0,0,0,.75)}
.panel{border-width:8px;padding:8px 8px 7px}#menu .box,#lobby,#cdetail,#tsheet{border-width:8px}
.panel h2,#menu .mhead{margin:-6px -6px 10px;padding:3px 30px 15px;border:0;border-radius:0;background:var(--g-head) center bottom/min(300px,88%) 26px no-repeat;letter-spacing:.09em;text-shadow:0 1px 0 #000,0 0 14px rgba(190,60,16,.55);color:#e2c48c}
#menu .mhead{padding:14px 50px 22px;background-size:min(460px,80%) 40px}
.panel .x,body.touch .panel .x,#menu .mx{border:0;border-radius:50%;background:var(--g-round) center/100% 100% no-repeat,radial-gradient(circle,#4a0d0a 0 40%,#140505 62%,transparent 64%);color:#e8c9a0;text-shadow:0 1px 2px #000;width:34px;height:34px;line-height:32px;top:-9px;right:-9px;font-size:19px;padding:0;z-index:3}
body.touch .panel .x{width:44px;height:44px;line-height:42px;font-size:23px;top:-11px;right:-11px}#menu .mx{width:44px;height:44px;right:-8px;top:-8px;margin:0}#menu .mx::before{display:none}
.panel .x:hover,#menu .mx:hover{color:#fff;filter:brightness(1.35)}
.sec{color:#b08c52;letter-spacing:.08em;text-transform:uppercase;font-size:11px;border-bottom:1px solid #2a2420;padding-bottom:3px}
.statrow{border-bottom:1px solid rgba(255,235,205,.06)}
.quest,.branch,#menu .msec{border:1px solid #000;border-radius:0;background:linear-gradient(rgba(0,0,0,.42),rgba(0,0,0,.24));box-shadow:inset 0 0 0 1px rgba(255,230,190,.07),0 1px 0 rgba(255,235,205,.05)}
#menu .msec h3{border-bottom-color:#2e2722;letter-spacing:.12em}
#scrim{background:radial-gradient(ellipse at center,rgba(0,0,0,.28),rgba(0,0,0,.72))}
/* ---- buttons ---- */
.btn,#menu .btn,#title .btn{border:0 solid transparent;border-radius:0;background:none;border-image:var(--g-btn) 40 50 fill/11px 14px/1px stretch;color:#d9bd87;text-shadow:0 1px 2px #000;padding:9px 16px;transition:filter .12s,color .12s}
.btn:hover,#menu .btn:hover,#title .btn:hover{color:#ffe9bd;filter:brightness(1.35)}.btn:active{filter:brightness(.8)}
.btn:disabled{filter:grayscale(1) brightness(.7);opacity:.6}
.btn.on{color:#ffe2a4!important;filter:brightness(1.55) sepia(.35);box-shadow:none!important}
.lplay,#bBegin,.btn.danger,#mResume,#title .lplay{border-image-source:var(--g-btnr)!important;background:none!important;color:#ffe3b4!important}
.ldel.arm{background:none!important;border-image-source:var(--g-btnr)!important}
.plus{border:0;border-radius:0;background:linear-gradient(#5a1510,#260806);box-shadow:inset 0 1px 0 rgba(255,220,180,.25),0 0 0 1px #000,0 0 0 2px #5d4a2e;color:#ffdca0}
.plus:disabled{background:#141110;box-shadow:0 0 0 1px #000}
.tb,body.touch .tb{border:0;border-radius:0;background:linear-gradient(#1c1816,#0a0808);border-image:var(--g-slot) 24/8px/2px stretch;color:#cbb48a;box-shadow:0 3px 10px rgba(0,0,0,.6)}
.tb:hover,.tb.on,#bMap.on{color:#ffe2a4;background:linear-gradient(#3d120d,#120605)}
/* ---- slots, bags, skills ---- */
.eq{border:0;background-color:#070505;background-image:radial-gradient(ellipse at 50% 40%,#1e1917,#050404 80%);border-image:var(--g-slot) 24/8px/5px stretch}
.eq:hover{filter:brightness(1.3)}.eqlbl{color:#7d6f5b}
.grid{background-color:#060505;border:1px solid #000;border-radius:0;background-image:linear-gradient(#26211d 1px,transparent 1px),linear-gradient(90deg,#26211d 1px,transparent 1px);box-shadow:0 0 0 1px #3b332b,0 0 0 3px #0a0808,0 0 0 4px #4d3f2c,inset 0 0 26px #000}
.it{border-radius:0}
.snode{border:0;border-image:var(--g-slot) 24/8px/5px stretch}.snode.can{box-shadow:0 0 14px 2px rgba(220,90,30,.55)}
.snode .lv{background:#0a0707;border-color:#5d4a2e;color:#f0d8a4}
.arrow{background:#4a3f33}.arrow:after{border-top-color:#4a3f33}
#skpick{border:0;border-image:var(--g-slot) 24/10px/6px stretch;background:#0b0908;box-shadow:0 10px 30px #000}
/* ---- tooltips, toasts, names ---- */
#tip,#tsheet{background:linear-gradient(rgba(20,16,15,.97),rgba(5,4,4,.97))}
#tip{border:0;border-image:var(--g-slot) 24/10px/5px stretch;box-shadow:0 10px 34px rgba(0,0,0,.85),inset 0 0 24px #000;padding:12px 16px}
#tip .n,#tsheet .n{letter-spacing:.03em;padding-bottom:6px;margin-bottom:5px;border-bottom:1px solid;border-image:linear-gradient(90deg,transparent,#7d6238,transparent) 1;text-shadow:0 0 10px currentColor,0 1px 2px #000}
.toast{border:0;background:linear-gradient(90deg,transparent,rgba(6,4,4,.86) 18% 82%,transparent);padding:5px 44px;text-shadow:0 1px 3px #000;border-image:linear-gradient(90deg,transparent,#6b5535,transparent) 1;border-width:1px 0;border-style:solid}
#zonename{letter-spacing:.12em;text-transform:uppercase;color:#e4c993;text-shadow:0 0 22px rgba(170,40,10,.8),0 2px 4px #000;padding-bottom:34px;background:var(--g-head) center bottom/min(420px,calc(var(--W)*80)) 36px no-repeat}
#zonename small{letter-spacing:.04em;text-transform:none;color:#b9ae9c}
.lbl{border:0;background:linear-gradient(90deg,transparent,rgba(4,3,3,.88) 12% 88%,transparent);padding:2px 14px;text-shadow:0 1px 2px #000}
.lbl:hover{background:linear-gradient(90deg,transparent,rgba(70,16,8,.92) 12% 88%,transparent)}
.dmg{text-shadow:0 0 4px #000,0 2px 2px #000,0 0 1px #000}
.buff{border-radius:0!important;border:1px solid #000!important;box-shadow:0 0 0 1px #6b5535,0 2px 8px #000!important}.buff i{border-radius:0}
.buff.shield{box-shadow:0 0 0 1px #9ad8ff,0 0 8px rgba(120,200,255,.55)!important}.buff.bad{box-shadow:0 0 0 1px #d2423a,0 0 8px rgba(210,66,58,.55)!important}
/* ---- target bar ---- */
#monbar{width:min(440px,calc(var(--W)*46));padding-top:4px}
#monbar .nm{letter-spacing:.06em;font-size:15px;text-shadow:0 0 8px #000,0 1px 2px #000}
#monbar .bar{border:0;height:13px;margin:17px 34px 9px;background:#080303;box-shadow:inset 0 0 6px #000;overflow:visible}
#monbar .bar::after{content:"";position:absolute;left:-21.43%;right:-21.43%;top:-185.7%;bottom:-107.2%;background:var(--g-bar) 0 0/100% 100% no-repeat;filter:drop-shadow(0 2px 4px #000)}
#monbar .bar i{background:linear-gradient(#e0342a,#8e0d0d 45%,#4a0505)}
#riftbar{border:0;border-image:var(--g-slot) 24/9px/4px stretch;background:linear-gradient(#140c1a,#070409)}
#minimap{border:0!important;box-shadow:0 0 0 2px #000,0 0 0 4px #2c2723,0 0 0 5px #7d6238,0 0 0 7px #0a0808,0 6px 18px 4px rgba(0,0,0,.7)!important}
/* ---- touch pad ---- */
.tbtn{border:0;box-shadow:0 3px 12px rgba(0,0,0,.75);background-origin:border-box}
.tbtn::before{content:"";position:absolute;inset:-12.5%;background:var(--g-round) center/100% 100% no-repeat;pointer-events:none;z-index:3}
.tbtn.dn{border:0}
#tjoy{border:0;background:var(--g-round) center/116% 116% no-repeat,radial-gradient(rgba(120,30,16,.16),rgba(0,0,0,.42) 70%);opacity:.86}
#tjoy i{border:0;background:radial-gradient(circle at 38% 32%,#6a625a,#241f1c 58%,#0c0a09);box-shadow:0 3px 10px #000,inset 0 0 0 2px #0a0808,inset 0 0 0 3px #7d6238}
/* ---- title, lobby, create ---- */
#title{background:radial-gradient(ellipse at 50% 46%,transparent 30%,rgba(0,0,0,.72) 95%)!important}
#title h1,body.creating #title h1{font-size:0!important;width:min(640px,calc(var(--W)*66),calc(calc(var(--H)*19) * 5.2));aspect-ratio:104/20;margin:0 auto;background:${GOTH.u('logo')} center/contain no-repeat;text-shadow:none;filter:drop-shadow(0 6px 18px #000)}
#title .sub{letter-spacing:.14em;color:#b5a78f;text-shadow:0 1px 4px #000;margin-top:-4px}
.card,.lrow{border:0;border-radius:0;background:linear-gradient(90deg,rgba(12,9,8,.94),rgba(12,9,8,.72));box-shadow:0 0 0 1px #000,inset 0 0 0 1px rgba(255,230,190,.09);transform:none!important}
.card:hover,.lrow:hover{background:linear-gradient(90deg,rgba(44,20,14,.94),rgba(16,10,8,.76))}
.card.sel,.lrow.sel{background:linear-gradient(90deg,rgba(104,20,12,.95),rgba(26,8,6,.8));box-shadow:0 0 0 1px #000,inset 3px 0 0 #d9a24e,inset 0 0 0 1px rgba(230,170,90,.38),0 0 22px rgba(160,30,10,.4)}
.lic{border-radius:0;box-shadow:0 0 0 1px #000,0 0 0 2px #5d4a2e}.lrows{padding:3px 5px}
.tform input{border:0;border-image:var(--g-slot) 24/8px/3px stretch;background:#070505;padding:10px 14px;color:#f0dcb0}
#loading .lb{border:1px solid #000;box-shadow:0 0 0 1px #6b5535;height:7px}#loading .lb i{background:linear-gradient(90deg,#4a0606,#c0221a 70%,#ffb060)}
#death{background:radial-gradient(rgba(70,0,0,.30),rgba(0,0,0,.93))}#death h2{letter-spacing:.14em;text-shadow:0 0 30px #7a0000,0 3px 4px #000}
.vol select,.panel select,.panel input:not([type=checkbox]):not([type=range]),#menu select{background:#0a0808!important;border:1px solid #000;box-shadow:0 0 0 1px #4d3f2c;border-radius:0;color:#dccfb4;padding:4px 6px}
input[type=range]{accent-color:#a5121a}
.vol input[type=checkbox]{border-radius:0;background:#0a0808;border-color:#4d3f2c}.vol input[type=checkbox]::after{border-radius:0;background:#6d6357;transform:rotate(45deg) scale(.86)}
.vol input[type=checkbox]:checked{background:#4a0d0a;border-color:#a07a44}.vol input[type=checkbox]:checked::after{background:#ffce82}
#vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 78% 82% at 50% 46%,transparent 42%,rgba(3,2,4,.24) 76%,rgba(2,1,3,.5) 100%)}
/* wide screens: the heroes stay in view, class list on the left, the class's page on the right */
body.wide.creating #title .tcol:nth-of-type(2){position:static}
body.wide.creating #cards{position:absolute;left:max(18px,calc(var(--W)*3),env(safe-area-inset-left,0px));top:50%;transform:translateY(-54%);width:min(210px,calc(var(--W)*24));display:flex;flex-direction:column;gap:9px}
body.wide.creating #cards .card h3{margin:0;font-size:clamp(15px,calc(var(--W)*1.5),20px)}
body.wide.creating #cdetail{position:absolute;right:max(26px,calc(var(--W)*3),env(safe-area-inset-right,0px));top:50%;transform:translateY(-54%);width:min(300px,calc(var(--W)*29));margin:0;padding:18px 20px}
body.wide.creating #cdetail .csk{flex-direction:column;gap:5px}
body.wide.creating #title{justify-content:space-between}
body.wide.creating #title .foot{display:none}body.wide.creating .tform{margin:auto auto 0;flex-wrap:nowrap;max-width:calc(var(--W)*40)}body.wide.creating .tform input{width:min(190px,calc(var(--W)*17))}#title #bBegin{padding:12px 20px;white-space:nowrap}body.wide.creating .hcl{max-width:calc(var(--W)*46);margin-left:auto;margin-right:auto}body.touch #cdetail .cmore{display:none}
body.wide.lobby #lobby{position:absolute;left:max(24px,calc(var(--W)*4),env(safe-area-inset-left,0px));top:50%;transform:translateY(-46%);width:min(390px,calc(var(--W)*42));padding:18px 20px}
#lobby h2{letter-spacing:.09em;color:#e2c48c;padding-bottom:16px;background:var(--g-head) center bottom/80% 24px no-repeat}
/* ---- small tabs, dialogs, floating windows ---- */
.snode .rq,.snode .lv,.skslot .k,.bslot .k,.bslot .c,.buff em,.buff span{font-family:'Alegreya Sans',sans-serif}.snode .rq{font-size:12px;letter-spacing:-.01em}
#tut{border:0;border-radius:0;border-image:var(--g-slot) 24/10px/5px stretch;background:linear-gradient(rgba(22,17,15,.95),rgba(6,4,4,.95));font-family:'Alegreya Sans',sans-serif;padding:14px 18px}#tut .tt{font-family:Cinzel,serif;color:#e2c48c;letter-spacing:.05em}#tut .btn{border-image-width:10px 11px;padding:8px 15px}
#tut:not([hidden])~#diffBadge,body:has(#tut:not([hidden])) #diffBadge{display:none}
.stabs .btn,[data-tor],[data-t].btn,.storyrow .btn{border-image-width:9px 9px!important;padding:7px 11px!important;min-width:0}
.dlg .who{letter-spacing:.07em;color:#e2c48c!important;padding:0 26px 16px 0;background:var(--g-head) left bottom/220px 20px no-repeat}
.party-modal{border:8px solid #000;border-radius:0;background:radial-gradient(ellipse at 50% 0,rgba(92,18,12,.24),transparent 58%),linear-gradient(rgba(0,0,0,.14),rgba(0,0,0,.66)),var(--g-slate) #0f0d0c;border-image:var(--g-frame) 180/54px/4px stretch;box-shadow:0 0 0 1px #000,0 18px 60px 8px rgba(0,0,0,.85),inset 0 0 40px rgba(0,0,0,.75);font-family:'Alegreya Sans',sans-serif;color:#ddd4c4}
.party-modal h2{margin:-4px 30px 12px;padding:3px 0 17px;font-family:Cinzel,serif;font-weight:700;letter-spacing:.09em;color:#e2c48c;text-shadow:0 1px 0 #000,0 0 14px rgba(190,60,16,.55);background:var(--g-head) center bottom/min(260px,96%) 24px no-repeat}
.party-modal .x{border:0;border-radius:50%;background:var(--g-round) center/100% 100% no-repeat,radial-gradient(circle,#4a0d0a 0 40%,#140505 62%,transparent 64%);color:#e8c9a0;width:40px;height:40px;line-height:38px;font-size:21px;padding:0;right:0;top:-2px;cursor:pointer}
.party-modal input,#pWorld .win input,#pWorld .wchat{border:0!important;border-radius:0!important;background:#070505!important;box-shadow:0 0 0 1px #000,0 0 0 2px #4d3f2c;font-family:'Alegreya Sans',sans-serif}
.party-modal .prow,#pWorld .wrow{border:1px solid #000!important;border-radius:0!important;background:linear-gradient(rgba(0,0,0,.42),rgba(0,0,0,.24))!important;box-shadow:inset 0 0 0 1px rgba(255,230,190,.07)}
#partyHud{font-family:'Alegreya Sans',sans-serif}#partyHud .ph-t{font-family:Cinzel,serif}#partyHud .ph-r{border:0;border-radius:0;background:rgba(6,4,4,.78);box-shadow:0 0 0 1px #000,0 0 0 2px #4d3f2c}#partyHud i{height:6px;box-shadow:0 0 0 1px #000}#partyHud i b{background:linear-gradient(#e0342a,#6d0808)}
#story{font-family:'Alegreya Sans',sans-serif!important}#story .sh,#story .roll div:first-child{font-family:Cinzel,serif;color:#e2c48c}#story canvas{border:0!important;border-radius:0!important;border-image:none;box-shadow:0 0 0 1px #000,0 0 0 3px #5d4a2e,0 0 0 5px #0a0808,0 14px 50px #000!important}
#diffBadge{border:0!important;border-radius:0!important;background:rgba(8,6,6,.82)!important;box-shadow:0 0 0 1px #000,0 0 0 2px #4d3f2c;font-family:Cinzel,serif!important;letter-spacing:.06em!important;color:#d9bd87;padding:3px 10px!important}
body.short #title h1,body.short.creating #title h1{width:min(calc(var(--W)*66),calc(calc(var(--H)*15) * 5.2))}body.short.wide.creating #cdetail{transform:translateY(-46%);width:calc(var(--W)*27);padding:12px 14px;font-size:13px}body.short.wide.creating .tform input{width:calc(var(--W)*13)!important}body.short.wide.creating .hcl{max-width:calc(var(--W)*40);font-size:11px}
@media (prefers-reduced-motion:no-preference){.snode.can{animation:gcan 1.8s ease-in-out infinite alternate}@keyframes gcan{to{box-shadow:0 0 6px 0 rgba(220,90,30,.3)}}}
`; document.head.appendChild(st);
  const hud = $('#hud'); if (hud) { const a = document.createElement('div'); a.id = 'hudart'; hud.insertBefore(a, hud.firstChild); }
  // the vignette lies over the 3D picture and under every label and window
  const app = $('#app'), v = document.createElement('div'); v.id = 'vig'; app.insertBefore(v, app.firstChild);
  const under = () => { const gl = app.querySelector('canvas.gl'); if (gl && gl.nextSibling !== v) gl.after(v); return !!gl; }; if (!under()) { const t = setInterval(() => { if (under()) clearInterval(t); }, 200); }
  const wide = () => { document.body.classList.toggle('wide', VW() >= 640 && VW() > VH() * 1.25); document.body.classList.toggle('short', VH() <= 480); }; wide(); addEventListener('resize', () => setTimeout(wide, 60)); setInterval(wide, 1500);
}
// ---- the two vessels: slow, smoky liquid behind dark glass; the iron ring is part of the altar picture ----
GOTH.swirl = (() => { // seamless grey smoke, drawn once
  const N = 192, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), im = c.createImageData(N, N), r = RNG(4242), W = [];
  for (let i = 0; i < 26; i++) { const f = 1 + Math.floor(r() * r() * 9); W.push([Math.round((r() - 0.5) * 2 * f), Math.round((r() - 0.5) * 2 * f), r() * TAU, 1 / f]); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * TAU, v = y / N * TAU, wx = Math.sin(v * 2 + Math.sin(u)) * 0.6, wy = Math.cos(u * 2 + Math.sin(v)) * 0.6; let s = 0, a = 0; for (const w of W) { s += Math.sin((u + wx) * w[0] + (v + wy) * w[1] + w[2]) * w[3]; a += w[3]; }
    const k = 1 - Math.min(1, Math.abs(s / a) * 4.2), o = (y * N + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = 255; im.data[o + 3] = Math.pow(k, 2.2) * 255; }
  c.putImageData(im, 0, 0); return cv; })();
UI.drawGlobe = function (c, ratio, hi, lo, deep, dt, off) {
  c._f = (c._f || 0) + 1; if (c._f % 2 && c._r === ratio) return; c._r = ratio;
  ratio = clamp(ratio, 0, 1); const W = 284, R = 119, cx = 142, cy = 142, t = G.time + off; c.clearRect(0, 0, W, W); c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
  c.fillStyle = '#050305'; c.fillRect(0, 0, W, W); const top = cy + R - ratio * 2 * R, wave = x => top + (ratio > 0 && ratio < 1 ? Math.sin(x * 0.04 + t * 1.8) * 3 + Math.sin(x * 0.09 - t * 2.6) * 1.8 : 0);
  if (ratio > 0) {
    c.save(); c.beginPath(); c.moveTo(0, W); for (let x = 0; x <= W; x += 8) c.lineTo(x, wave(x)); c.lineTo(W, W); c.closePath(); c.clip();
    const g = c.createRadialGradient(cx - 10, cy + 6, 10, cx, cy, R); g.addColorStop(0, hi); g.addColorStop(0.45, lo); g.addColorStop(1, deep); c.fillStyle = g; c.fillRect(0, 0, W, W);
    const S = this._sw || (this._sw = GOTH.swirl); c.globalCompositeOperation = 'overlay';
    for (const [sp, sc, al] of [[9, 1.5, 0.75], [-14, 1, 0.5]]) { const s = 192 * sc, ox = ((t * sp) % s + s) % s, oy = ((-t * Math.abs(sp) * 0.8) % s + s) % s; c.globalAlpha = al; for (let x = ox - s; x < W; x += s) for (let y = oy - s; y < W; y += s) c.drawImage(S, x, y, s, s); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.restore();
    if (ratio < 0.995) { c.strokeStyle = hi; c.globalAlpha = 0.8; c.lineWidth = 2.5; c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, wave(x)); c.stroke(); c.globalAlpha = 1; }
  }
  const sh = c.createRadialGradient(cx, cy - 8, R * 0.45, cx, cy, R); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.75, 'rgba(0,0,0,.35)'); sh.addColorStop(1, 'rgba(0,0,0,.92)'); c.fillStyle = sh; c.fillRect(0, 0, W, W);
  const gl = c.createRadialGradient(cx - 38, cy - 62, 2, cx - 34, cy - 54, 52); gl.addColorStop(0, 'rgba(255,245,235,.42)'); gl.addColorStop(0.35, 'rgba(255,245,235,.12)'); gl.addColorStop(1, 'rgba(255,245,235,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, W);
  const rim = c.createRadialGradient(cx + 6, cy - 8, R * 0.86, cx, cy, R); rim.addColorStop(0, 'rgba(255,220,190,0)'); rim.addColorStop(0.6, 'rgba(255,220,190,.10)'); rim.addColorStop(1, 'rgba(255,220,190,0)'); c.fillStyle = rim; c.fillRect(0, cy, W, W / 2);
  c.restore();
};
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred131) { h.dataset.cred131 = 1; h.insertAdjacentHTML('beforeend', ' Gothic interface and ruins modelled for Hollowmarch in <b>Blender</b>.'); } });
window.__GOTH = GOTH;
// ---- the hall of heroes: a cool moon rim and a warm fill, so the heroes read against the fire ----
buildTitle = wrap(buildTitle, function (orig, ...a) { const r = orig.apply(this, a); try {
  const key = new THREE.DirectionalLight(0xffd9b0, 1.15); key.position.set(2.5, 5, 9); titleScene.add(key);
  const rim = new THREE.DirectionalLight(0x7f9cff, 1.1); rim.position.set(-7, 6, -6); titleScene.add(rim);
} catch (e) { } return r; });
