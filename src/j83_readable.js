// ---- v91: readable windows on phones, and a chat that keeps the keyboard open.
// 1. Chat: the online window was rebuilt every time the player list arrived (about once a second), which destroyed
//    the text box under the finger and closed the phone keyboard. While you type, only the chat lines update.
worldRender = wrap(worldRender, function (orig, ...a) {
  try { const ae = document.activeElement; if (ae && ae.id === 'wMsg' && document.getElementById('pWorld') && !$('#pWorld').hidden) { READ.pend = true; return; } } catch (e) { }
  return orig(...a);
});
document.addEventListener('focusout', e => { if (e.target && e.target.id === 'wMsg' && READ.pend) { READ.pend = false; setTimeout(() => { try { if (document.activeElement && document.activeElement.id === 'wMsg') return; worldRender(); } catch (er) { } }, 250); } }, true);
tradeRender = wrap(tradeRender, function (orig, ...a) { try { const ae = document.activeElement; if (ae && ae.id === 'tGold') { READ.pendT = true; return; } } catch (e) { } return orig(...a); });
document.addEventListener('focusout', e => { if (e.target && e.target.id === 'tGold' && READ.pendT) { READ.pendT = false; setTimeout(() => { try { tradeRender(); } catch (er) { } }, 250); } }, true);
// 2. Text size. On a phone windows used to shrink until everything fit (down to 44%). Now they stay readable and scroll.
const READ = { pend: false, pref: lsGet('hollowmarch_text') || 'normal', K: { normal: 0.92, large: 1.08, xl: 1.22 }, MK: { normal: 1, large: 1.12, xl: 1.25 } };
READ.want = () => { const touch = document.body.classList.contains('touch'); const k = READ.K[READ.pref] || 0.92; return touch ? k : READ.pref === 'normal' ? 0 : k; };
fitPanel = wrap(fitPanel, function (orig, el) {
  orig(el);
  try { const want = READ.want(); if (!want) return; const k0 = +el.dataset.k || 1; if (k0 >= want - 0.001) return;
    const s = el.style; s.transform = ''; s.columnCount = ''; s.width = ''; el.classList.remove('cols');
    const A = panelArea(el), w0 = el.offsetWidth; if (!w0) return; const k = Math.max(0.6, Math.min(want, A.w / w0));
    s.transformOrigin = A.stacked && el.classList.contains('right') ? 'bottom center' : el.classList.contains('right') ? 'top right' : 'top left';
    if (Math.abs(k - 1) > 0.001) s.transform = `scale(${k})`; s.setProperty('max-height', Math.floor(A.h / k) + 'px', 'important'); s.setProperty('overflow-y', 'auto', 'important'); s.setProperty('overflow-x', 'hidden', 'important'); el.dataset.k = k.toFixed(3); el.classList.add('rd');
  } catch (e) { }
});
fitMenu = wrap(fitMenu, function (orig) {
  orig();
  try { const want0 = READ.want(); if (!want0) return; const want = document.body.classList.contains('touch') ? (READ.MK[READ.pref] || 1) : want0; const m = $('#menu'), box = m && m.querySelector('.box'); if (!box || m.hidden) return;
    const k0 = (/scale\(([\d.]+)\)/.exec(box.style.transform) || [0, 1])[1]; if (+k0 >= want - 0.001) return;
    box.style.transform = ''; const k = Math.max(0.6, Math.min(want, (VW() - 12) / box.offsetWidth)); box.style.transform = `scale(${k})`; box.style.maxHeight = Math.floor((VH() - 12) / k) + 'px'; box.style.overflowY = 'auto';
  } catch (e) { }
});
READ.apply = () => { try { document.body.dataset.text = READ.pref; fitPanels(); fitMenu(); } catch (e) { } };
{ const st = document.createElement('style'); st.textContent = `.panel.rd{-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:thin}
body.touch .snode .rq,body.touch .eqlbl{font-size:11px}body.touch .sec{font-size:13px}body.touch #help{font-size:14px}body.touch .quest p{font-size:15px}body.touch .kv{font-size:15px}
body[data-text=large] .party-modal,body[data-text=large] #pLadder,body[data-text=large] #tsheet,body[data-text=large] #skbar{font-size:16px}
body[data-text=xl] .party-modal,body[data-text=xl] #pLadder,body[data-text=xl] #tsheet,body[data-text=xl] #skbar{font-size:18px}
body.touch .party-modal .wchat{font-size:15px}body.touch .party-modal input{font-size:16px}
/* v92: bigger small print on phones (menu, artisan bench, every window) */
body.touch .panel [style*="font-size:10px"],body.touch .panel [style*="font-size: 10px"],body.touch #menu [style*="font-size:10px"]{font-size:12px!important}
body.touch .panel [style*="font-size:11px"],body.touch .panel [style*="font-size:12px"],body.touch .panel [style*="font-size:13px"],body.touch .panel [style*="font-size: 11px"],body.touch .panel [style*="font-size: 12px"],body.touch .panel [style*="font-size: 13px"],body.touch #menu [style*="font-size:11px"],body.touch #menu [style*="font-size:12px"],body.touch #menu [style*="font-size:13px"],body.touch .party-modal [style*="font-size:12px"],body.touch .party-modal [style*="font-size:13px"]{font-size:15px!important}
body.touch .panel .btn{font-size:14px}body.touch .panel p{font-size:15px}
body.touch #menu .vol,body.touch #menu label.vol{font-size:16px}body.touch #menu .msec .btn{font-size:14px;padding:8px 10px}body.touch #menu .msec h3{font-size:15px}body.touch #menu .btn{font-size:15px}body.touch #menu .vol select{font-size:15px;padding:5px}
body.touch #menu .vol input[type=checkbox]{flex:0 0 40px!important;width:40px;height:22px;border-radius:11px}body.touch #menu .vol input[type=checkbox]::after{width:16px;height:16px}body.touch #menu .vol input[type=checkbox]:checked::after{left:20px}
body.touch .party-modal,body.touch #pLadder{font-size:15px}`; document.head.appendChild(st); }
boot = wrap(boot, async function (orig, data) { const r = await orig(data);
  try { document.body.dataset.text = READ.pref; const sec = [...document.querySelectorAll('#menu .msec')].find(s => s.querySelector('h3')?.textContent === 'Display' || s.querySelector('h3')?.textContent === 'Afișare');
    if (sec && !$('#textSel')) { const l = document.createElement('label'); l.className = 'vol'; const tr = s => { try { return LANGX.tr(s); } catch (e) { return s; } };
      l.innerHTML = `${tr('Text size')}<select id="textSel">${[['normal', 'Normal'], ['large', 'Large'], ['xl', 'Very large']].map(([k, n]) => `<option value="${k}"${READ.pref === k ? ' selected' : ''}>${tr(n)}</option>`).join('')}</select>`; sec.insertBefore(l, sec.children[1] || null);
      l.querySelector('select').onchange = e => { READ.pref = e.target.value; lsSet('hollowmarch_text', READ.pref); READ.apply(); }; } } catch (e) { console.warn('textsize', e); }
  return r; });
try { for (const [a, b] of [['Text size', 'Mărimea textului'], ['Large', 'Mare'], ['Very large', 'Foarte mare']]) LANGX.map.set(a, b); } catch (e) { }
READ.wr = () => worldRender(); window.__READ = READ;
