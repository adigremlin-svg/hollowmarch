// v24: web build only (window.HM_FIREBASE is injected by build_web.sh). Google sign-in through Firebase; the save follows the Google account.
const GSIGN = { auth: null, fb: null, user: null };
async function googleInit() {
  const cfg = window.HM_FIREBASE; if (!cfg || !cfg.apiKey) return;
  const V = '10.12.2', base = `https://www.gstatic.com/firebasejs/${V}/`;
  try {
    const [app, auth, fs] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
    const a = app.initializeApp(cfg); GSIGN.fb = { auth, fs, db: fs.getFirestore(a) }; GSIGN.auth = auth.getAuth(a);
    try { await auth.getRedirectResult(GSIGN.auth); } catch (e) { }
    auth.onAuthStateChanged(GSIGN.auth, u => { GSIGN.user = u; renderGoogleBar(); if (u) { const ref = fs.doc(GSIGN.fb.db, 'saves', u.uid); CLOUD.label = 'Google'; cloudAttach({ get: async () => { const s = await fs.getDoc(ref); return { exists: s.exists(), data: () => s.data() }; }, set: d => fs.setDoc(ref, d) }); } else { CLOUD.ref = null; CLOUD.status = 'off'; } });
  } catch (e) { console.warn('google sign-in unavailable', e && e.message); GSIGN.failed = true; }
  renderGoogleBar();
}
async function googleSignIn() {
  if (!GSIGN.auth) return; const { auth } = GSIGN.fb, prov = new auth.GoogleAuthProvider();
  // v59: the sign-in window must open straight from the tap. Full screen is never requested by this tap (it would use up
  // the browser's permission for the window), and there is no fallback to a page redirect: on github.io the redirect
  // comes back signed out in Chrome and Edge because the login page lives on another domain.
  try { prov.setCustomParameters({ prompt: 'select_account' }); await auth.signInWithPopup(GSIGN.auth, prov); }
  catch (e) { if (e && /popup-blocked/.test(e.code || '')) toast('The browser blocked the Google sign-in window. Allow pop-ups for this site, then press the button again.', '#d2423a');
    else if (e && /operation-not-supported|web-storage-unsupported/.test(e.code || '')) toast('This browser blocks the Google sign-in. Turn off strict tracking protection or private mode for this site and try again.', '#d2423a'); else if (!/popup-closed|cancelled-popup/.test((e && e.code) || '')) toast('Google sign-in failed: ' + ((e && e.code) || 'error'), '#d2423a'); }
}
async function googleSignOut() { if (!GSIGN.auth) return; if (G.player && !inTitle) { saveGame(); await cloudPush(true); } await GSIGN.fb.auth.signOut(GSIGN.auth); }
function renderGoogleBar() {
  if (!window.HM_FIREBASE) return; let bar = $('#gbar'); if (GSIGN.failed) { if (bar) bar.remove(); return; } const t = $('#title'); if (!t) return;
  if (!bar) { bar = document.createElement('div'); bar.id = 'gbar'; t.appendChild(bar); }
  const u = GSIGN.user; bar.innerHTML = '';
  const b = document.createElement('button'); b.className = 'btn';
  if (u) { const s = document.createElement('span'); s.textContent = 'Signed in as ' + (u.displayName || u.email || 'player') + ' '; bar.appendChild(s); b.textContent = 'Sign out'; b.onclick = googleSignOut; }
  else { b.innerHTML = '<svg viewBox="0 0 48 48" width="16" height="16" style="vertical-align:-3px;margin-right:6px"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Sign in with Google'; b.onclick = googleSignIn;
    const s = document.createElement('span'); s.textContent = GSIGN.auth ? 'Keep your hero on every device ' : ''; bar.appendChild(s); }
  bar.appendChild(b);
}
{ const st = document.createElement('style'); st.textContent = '#gbar{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));right:calc(12px + env(safe-area-inset-right,0px));display:flex;gap:8px;align-items:center;font:13px Grenze,Georgia,serif;color:#c8b088;z-index:5}#gbar .btn{padding:6px 12px;font-size:13px;background:#f4ead8;color:#2a1a08;border-radius:6px}'; document.head.appendChild(st); }
boot = wrap(boot, async function (orig, data) { const r = await orig(data); googleInit(); return r; });
showTitle = wrap(showTitle, function (orig, ...a) { const r = orig(...a); renderGoogleBar(); return r; });
