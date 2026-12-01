// ===================== v58: a sterner start, and test hooks for performance =====================
// On Kindled the first levels were a stroll. Foes up to about level 16 now have more life and hit harder; the extra
// fades out by level 16 so the later acts, Smouldering and Blackfire keep their tuning. Bosses get a smaller share.
const EARLY = { life: 0.3, dmg: 0.2, until: 16, from: 6 };
function earlyBoost(lvl) { if (lvl >= EARLY.until) return 0; return lvl <= EARLY.from ? 1 : (EARLY.until - lvl) / (EARLY.until - EARLY.from); }
monsterStats = wrap(monsterStats, function (orig, kind, lvl) {
  const s = orig(kind, lvl); const p = G.player; if (!p || (p.difficulty || 0) !== 0 || G.rift) return s;
  const e = earlyBoost(lvl), k = MONSTERS[kind] && MONSTERS[kind].boss ? 0.5 : 1, b = e * k;
  const lm = (EARLY.life * e + (EARLY.floorLife || 0) * (1 - e)) * k, dm = (EARLY.dmg * e + (EARLY.floorDmg || 0) * (1 - e)) * k; if (!lm && !dm) return s;
  s.life = Math.round(s.life * (1 + lm)); s.dmg = s.dmg.map(v => Math.max(1, Math.round(v * (1 + dm)))); s.ar = Math.round(s.ar * (1 + 0.15 * b)); s.xp = Math.round(s.xp * (1 + 0.15 * b));
  return s;
});
window.__R = () => renderer; window.__EARLY = EARLY;
// Phones with 90/120 Hz screens drew every refresh, which heats the phone and drains the battery for no visible gain:
// frames closer than 9.5 ms are skipped, so 120 Hz screens run at 60 FPS while 60 and 90 Hz screens are unchanged.
const FCAP = { last: 0, gap: 9.5 };
loop = wrap(loop, function (orig, now) { if (!ECO.on && now - FCAP.last < FCAP.gap) { requestAnimationFrame(loop); return; } FCAP.last = now; return orig(now); });
// v59: sign-in messages in Romanian
Object.assign(RO_EXACT, {
  'The browser blocked the Google sign-in window. Allow pop-ups for this site, then press the button again.': 'Browserul a blocat fereastra de logare Google. Permite ferestrele pop-up pentru acest site, apoi apasă din nou butonul.',
  'This browser blocks the Google sign-in. Turn off strict tracking protection or private mode for this site and try again.': 'Browserul blochează logarea Google. Oprește protecția strictă la urmărire sau modul privat pentru acest site și încearcă din nou.',
});
