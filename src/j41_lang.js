// ===================== v40: Romanian interface =====================
// A translation layer over the interface: menus, panels, stats, item properties, prompts and common messages.
// Names of places, people, monsters, items and skills stay as they are (they are proper names in the world).
// Language: Menu > Language; defaults to Romanian when the device language is Romanian.
const LANG = { cur: lsGet('hollowmarch_lang') || (/^ro\b/i.test(navigator.language || '') ? 'ro' : 'en') };
const RO_EXACT = {
  'Run': 'Fugă', 'Sound: on': 'Sunet: pornit', 'Sound: off': 'Sunet: oprit', 'Map': 'Hartă', 'Menu': 'Meniu',
  '← Back to your heroes': '← Înapoi la eroi', 'Begin the descent': 'Începe coborârea', 'Hardcore: one life only, death deletes the hero': 'Hardcore: o singură viață, moartea șterge eroul',
  'Melee fighter · heavy weapons, war cries, fury': 'Luptător corp la corp · arme grele, strigăte de luptă, furie',
  'You have fallen': 'Ai căzut', 'The Wardens drag you back to the fire. Some of your coin is lost in the mire.': 'Gardienii te târăsc înapoi la foc. O parte din bani s-au pierdut în mlaștină.',
  'Rise in Cinderwatch': 'Ridică-te în Cinderwatch', 'Respite': 'Pauză', 'Resume': 'Continuă', 'Save now': 'Salvează acum', 'Save and return to title': 'Salvează și ieși la meniu',
  'Display': 'Afișare', 'Brightness': 'Luminozitate', 'Full screen': 'Ecran complet', 'Graphics': 'Grafică', 'Auto (adapts to your device)': 'Auto (se adaptează la dispozitiv)',
  'Low': 'Scăzută', 'Medium': 'Medie', 'High': 'Ridicată', 'Show FPS': 'Arată FPS', 'Landscape on a phone held upright': 'Landscape pe telefon ținut vertical',
  'Animated 3D models (heroes, skeletons, wolves)': 'Modele 3D animate (eroi, schelete, lupi)', 'Painted icons (skills and items)': 'Iconițe pictate (skill-uri și obiecte)', 'Painted icons on': 'Iconițe pictate pornite', 'Classic icons on': 'Iconițe clasice pornite', 'Gameplay': 'Joc',
  'Always show loot names': 'Arată mereu numele drop-urilor', 'Loot': 'Drop-uri', 'Show every item': 'Arată toate itemele', 'Hide plain gear': 'Ascunde echipamentul simplu', 'Hide plain and magic gear': 'Ascunde echipamentul simplu și magic',
  'Drink mana potions automatically': 'Bea automat poțiuni de mana', 'Spell effects (Kenney particles)': 'Efecte de vrăji (particule Kenney)', 'Glow and vignette (bloom)': 'Strălucire și vignetă (bloom)',
  'Ambient particles and mist': 'Particule ambientale și ceață', 'Vibration (phone)': 'Vibrații (telefon)', 'Battery saver (30 FPS, fewer effects)': 'Economie baterie (30 FPS, mai puține efecte)', 'Zone music': 'Muzică pe zone',
  'Sound': 'Sunet', 'Recorded sound effects': 'Efecte sonore înregistrate', 'Orchestral boss music': 'Muzică orchestrală la boși', 'Master': 'General', 'Music': 'Muzică', 'Effects': 'Efecte',
  'Load sound pack…': 'Încarcă pachet de sunete…', 'Use built-in sounds': 'Folosește sunetele incluse', 'Abandon hero (delete save)': 'Renunță la erou (șterge salvarea)', 'Press again to really delete this hero.': 'Apasă din nou ca să ștergi eroul.',
  'Ready…': 'Gata…', 'Pet': 'Companion', 'Install as an app': 'Instalează ca aplicație', 'Language': 'Limbă',
  'Inventory': 'Inventar', 'Equipped': 'Echipat', 'Gold': 'Aur', 'Skip tip': 'Sari peste', 'End tutorial': 'Încheie tutorialul',
  'Class': 'Clasă', 'Level': 'Nivel', 'Experience': 'Experiență', 'Attributes': 'Atribute', 'Strength': 'Forță', 'Dexterity': 'Dexteritate', 'Vitality': 'Vitalitate', 'Energy': 'Energie',
  'Combat': 'Luptă', 'Damage': 'Daune', 'Attack rating': 'Precizie', 'Chance to hit': 'Șansă de lovire', 'Defense': 'Apărare', 'Block': 'Blocare', 'Life': 'Viață', 'Mana': 'Mana', 'Stamina': 'Rezistență',
  'Run / cast / attack speed': 'Viteză fugă / vrăji / atac', 'Life stolen': 'Viață furată', 'Magic find': 'Găsire magică', 'Resistances (cap 75%)': 'Rezistențe (maxim 75%)',
  'Fire': 'Foc', 'Cold': 'Gheață', 'Lightning': 'Fulger', 'Poison': 'Otravă', 'Might': 'Putere', 'Vigor': 'Vigoare', 'Insight': 'Pătrundere', 'Celerity': 'Iuțeală', 'Warding': 'Protecție',
  '(+1% damage each)': '(+1% daune fiecare)', '(+1% life each)': '(+1% viață fiecare)', '(+2% magic find and gold found each)': '(+2% găsire magică și aur fiecare)', '(+1% attack and cast speed each)': '(+1% viteză de atac și vrăji fiecare)', '(+1 to all resistances each)': '(+1 la toate rezistențele fiecare)',
  'Reset attributes and skills (first one is free)': 'Resetează atributele și skill-urile (prima dată gratis)', 'Tap again to confirm the reset': 'Apasă din nou pentru confirmare', 'Only in town.': 'Doar în oraș.',
  'Skills': 'Skill-uri', 'Aspects': 'Aspecte', 'Bend a learned skill into a variant. Variants open as you level; switching is free.': 'Transformă un skill învățat într-o variantă. Variantele se deblochează cu nivelul; schimbarea e gratuită.',
  'Click a glowing skill to spend a point. Bind actives by clicking the skill icons on the bar, or hover a skill there and press F1-F8.': 'Apasă pe un skill care strălucește ca să pui un punct. Leagă skill-urile active apăsând iconițele de pe bară sau ține cursorul pe ele și apasă F1-F8.',
  'Quests': 'Misiuni', 'Achievements': 'Realizări', 'Journal': 'Jurnal', 'Map rifts sealed:': 'Rift-uri de hartă închise:',
  'Wayshrines': 'Altare de drum', 'Touch a wayshrine to attune it.': 'Atinge un altar de drum ca să-l activezi.', 'Difficulty': 'Dificultate',
  'The march as you first knew it.': 'Ținutul așa cum l-ai cunoscut prima dată.', 'Foes are ten levels stronger. Your resistances suffer -25.': 'Dușmanii sunt cu zece niveluri mai puternici. Rezistențele tale scad cu 25.',
  'Foes are twenty levels stronger. Your resistances suffer -50.': 'Dușmanii sunt cu douăzeci de niveluri mai puternici. Rezistențele tale scad cu 50.',
  'Only on Blackfire. Each step: +50% monster life, +18% monster damage, +35% experience, +30% magic find and more unique drops.': 'Doar pe Blackfire. Fiecare treaptă: +50% viață și +18% daune pentru monștri, +35% experiență, +30% găsire magică și mai multe iteme unice.',
  'Off': 'Oprit', 'Controls': 'Control', 'Credits': 'Credite', 'Transmute': 'Transmută', 'Stash': 'Cufăr',
  'Ctrl-click moves items between your pack and the crucible.': 'Ctrl-click mută itemele între rucsac și creuzet.', 'Saved with your hero. Ctrl-click moves items between stash and pack.': 'Se salvează cu eroul. Ctrl-click mută itemele între cufăr și rucsac.',
  'The Hollow Rift': 'Rift-ul Hollow', 'Open a wandering rift': 'Deschide un rift rătăcitor', 'No timer, sized to your level. Its guardian always leaves a Rift Key.': 'Fără cronometru, pe măsura nivelului tău. Gardianul lui lasă mereu o Rift Key.',
  'Rift Keys:': 'Rift Keys:', '(each timed tier below costs one)': '(fiecare tier cu cronometru de mai jos costă una)', 'Highest tier sealed:': 'Cel mai mare tier închis:',
  'Fastest rifts': 'Cele mai rapide rift-uri', 'No rift sealed yet. Your times on this device show here.': 'Niciun rift închis încă. Timpii de pe acest dispozitiv apar aici.',
  'Weekly challenge': 'Provocarea săptămânii', 'Enter the weekly rift': 'Intră în rift-ul săptămânii', 'Completed this week ✓': 'Terminată săptămâna asta ✓', 'Uber bosses': 'Boși uber',
  'Blackfire only. 3 Rift Keys each. Guaranteed endgame uniques, with a much higher chance of Ancient and Primal.': 'Doar pe Blackfire. 3 Rift Keys fiecare. Uniques de endgame garantate, cu șanse mult mai mari de Ancient și Primal.',
  'Unlocked once you reach Blackfire difficulty.': 'Se deblochează când ajungi la dificultatea Blackfire.', 'Global leaderboard': 'Clasament global', "This week's challenge": 'Provocarea săptămânii',
  'Sign in with Google on the title screen to appear here.': 'Loghează-te cu Google în ecranul de start ca să apari aici.', 'No rifts sealed yet. Be the first.': 'Niciun rift închis încă. Fii primul.',
  'The global leaderboard is not switched on yet.': 'Clasamentul global nu e pornit încă.', 'The global leaderboard could not be reached.': 'Clasamentul global nu poate fi accesat.', 'Loading…': 'Se încarcă…',
  "Nobody has sealed this week's rift yet.": 'Nimeni n-a închis încă rift-ul săptămânii.', 'Equip': 'Echipează', 'Sell': 'Vinde', 'Buy': 'Cumpără', 'Repair': 'Repară', 'Repair all': 'Repară tot', 'Close': 'Închide',
  'Left-click the ground to walk there. Hold the button down to keep walking.': 'Apasă pe sol ca să mergi acolo. Ține apăsat ca să mergi în continuare.',
  'Speak with Elder Corvin by the fire. Press ? for controls.': 'Vorbește cu Elder Corvin lângă foc. Apasă ? pentru control.',
  'Speak with Elder Corvin in Cinderwatch.': 'Vorbește cu Elder Corvin în Cinderwatch.', 'Speak with Harbour-Reeve Odo in Saltreach.': 'Vorbește cu Harbour-Reeve Odo în Saltreach.', 'Speak with Abbot Ravel in Stillhold.': 'Vorbește cu Abbot Ravel în Stillhold.',
  'Unidentified': 'Neidentificat', 'Socketed': 'Cu socket-uri', 'Requires': 'Necesită', 'Durability': 'Durabilitate', 'One-hand damage': 'Daune cu o mână', 'Two-hand damage': 'Daune cu două mâini',
  'Your bag is full.': 'Rucsacul e plin.', 'Your pack is full.': 'Rucsacul e plin.', 'No room.': 'Nu e loc.', 'You cannot afford that.': 'Nu-ți permiți asta.', 'You do not meet the requirements for that.': 'Nu îndeplinești cerințele.',
  'Wayshrine attuned.': 'Altar de drum activat.', 'Your hero is saved.': 'Eroul tău e salvat.', 'The shrine is spent.': 'Altarul s-a consumat.', 'No corpse nearby.': 'Niciun cadavru în apropiere.',
  'A Rift Guardian tears through the veil!': 'Un Rift Guardian sfâșie vălul!', 'Welcome back to Cinderwatch.': 'Bine ai revenit în Cinderwatch.', 'Bounty abandoned.': 'Recompensă abandonată.',
  'Finish this rift before opening another.': 'Termină acest rift înainte să deschizi altul.', 'The rift will not open within the camp.': 'Rift-ul nu se deschide în tabără.',
  'You need a Rift Key. Seal a wandering rift to earn one.': 'Ai nevoie de o Rift Key. Închide un rift rătăcitor ca să primești una.', 'You have no Rift Scrolls. Sister Oriel sells them.': 'Nu ai Rift Scrolls. Le vinde Sister Oriel.',
  'You hear coins jingling somewhere nearby...': 'Auzi monede zornăind undeva în apropiere...', 'The crucible hisses. Nothing answers that combination.': 'Creuzetul șuieră. Nimic nu răspunde la combinația asta.',
  'Uber bosses only answer on Blackfire difficulty.': 'Boșii uber răspund doar pe dificultatea Blackfire.', 'You can only reset your points in town.': 'Poți reseta punctele doar în oraș.',
  'It is locked. You need an Iron Key.': 'E încuiat. Ai nevoie de o Iron Key.', 'Both hands are on your weapon.': 'Ambele mâini sunt pe armă.', 'Tap a free spot to place it, or tap the world to drop it.': 'Atinge un loc liber ca să-l pui sau atinge lumea ca să-l arunci.',
  'Mana potion drunk automatically (Menu to turn this off).': 'Poțiune de mana băută automat (o poți opri din Meniu).', 'Hollowmarch is installed. Open it from your home screen.': 'Hollowmarch e instalat. Deschide-l de pe ecranul principal.',
  'Endgame unique · Blackfire, rift tier 8+, uber bosses': 'Unique de endgame · Blackfire, rift tier 8+, boși uber', 'No errors recorded.': 'Nicio eroare înregistrată.',
};
const RO_PAT = [
  [/^\+(\d+)% enhanced damage$/, '+$1% daune sporite'], [/^\+(\d+)% attack rating$/, '+$1% precizie'], [/^\+(\d+) to attack rating$/, '+$1 la precizie'],
  [/^\+(\d+) poison damage over 3 seconds$/, '+$1 daune de otravă în 3 secunde'], [/^\+(\d+)% enhanced defense$/, '+$1% apărare sporită'], [/^\+(\d+) defense$/, '+$1 apărare'],
  [/^\+(\d+) to mana$/, '+$1 la mana'], [/^\+(\d+)% maximum mana$/, '+$1% mana maximă'], [/^\+(\d+) to life$/, '+$1 la viață'], [/^\+(\d+)% maximum life$/, '+$1% viață maximă'],
  [/^Fire resist \+(\d+)%$/, 'Rezistență la foc +$1%'], [/^Cold resist \+(\d+)%$/, 'Rezistență la gheață +$1%'], [/^Lightning resist \+(\d+)%$/, 'Rezistență la fulger +$1%'], [/^Poison resist \+(\d+)%$/, 'Rezistență la otravă +$1%'],
  [/^All resistances \+(\d+)$/, 'Toate rezistențele +$1'], [/^\+(\d+) to all skills$/, '+$1 la toate skill-urile'], [/^(\d+)% life stolen per hit$/, '$1% viață furată la lovitură'], [/^(\d+)% mana stolen per hit$/, '$1% mana furată la lovitură'],
  [/^\+(\d+)% faster run\/walk$/, '+$1% mers/fugă mai rapidă'], [/^\+(\d+)% increased attack speed$/, '+$1% viteză de atac'], [/^\+(\d+) to (energy|strength|dexterity|vitality)$/, (m, v, k) => `+${v} la ${{ energy: 'energie', strength: 'forță', dexterity: 'dexteritate', vitality: 'vitalitate' }[k]}`],
  [/^Replenish (\d+) life per second$/, 'Reface $1 viață pe secundă'], [/^Attacker takes (\d+) damage$/, 'Atacatorul primește $1 daune'], [/^(\d+)% extra gold from foes$/, '$1% aur în plus de la dușmani'],
  [/^(\d+)% better chance of finding magic items$/, '$1% șanse mai mari de iteme magice'], [/^\+(\d+) to maximum damage$/, '+$1 la daunele maxime'], [/^\+(\d+)% faster cast rate$/, '+$1% vrăji mai rapide'], [/^\+(\d+)% chance to block$/, '+$1% șansă de blocare'],
  [/^\+(\d+) maximum stamina$/, '+$1 rezistență maximă'], [/^\+(\d+)% to (fire|cold|bone|tide) skill damage$/, (m, v, k) => `+${v}% daune la skill-urile de ${{ fire: 'foc', cold: 'gheață', bone: 'os', tide: 'maree' }[k]}`],
  [/^Adds (\d+)-(\d+) (fire|cold|lightning) damage$/, (m, a, b, k) => `Adaugă ${a}-${b} daune de ${{ fire: 'foc', cold: 'gheață', lightning: 'fulger' }[k]}`],
  [/^Life: (\d+) \/ (\d+)$/, 'Viață: $1 / $2'], [/^Mana: (\d+) \/ (\d+)$/, 'Mana: $1 / $2'], [/^Fury: (\d+) \/ (\d+)$/, 'Furie: $1 / $2'], [/^Essence: (\d+) \/ (\d+)$/, 'Esență: $1 / $2'],
  [/^Tip (\d+) of (\d+)$/, 'Sfatul $1 din $2'], [/^(\d+) skill points? remaining$/, m => m.replace(/(\d+) skill points? remaining/, (x, n) => `${n} ${n === '1' ? 'punct' : 'puncte'} de skill rămase`)],
  [/^(\d+) points? to spend$/, '$1 puncte de folosit'], [/^Attributes · (\d+) to spend$/, 'Atribute · $1 de folosit'], [/^lvl (\d+)$/, 'nv $1'], [/^lvl (\d+) · passive$/, 'nv $1 · pasiv'],
  [/^(\d+)% vs\. a typical level (\d+) foe$/, '$1% față de un dușman tipic de nivel $2'], [/^(\d+) of (\d+) earned\.$/, '$1 din $2 obținute.'], [/^Named foes \((\d+)\/(\d+)\)$/, 'Dușmani cu nume ($1/$2)'],
  [/^Reward: (.+)$/, (m, x) => 'Recompensă: ' + LANGX.tr(x)], [/^Quest updated: (.+)$/, 'Misiune actualizată: $1'], [/^Quest complete: (.+)\. Return to (.+)\.$/, 'Misiune terminată: $1. Întoarce-te la $2.'],
  [/^Achievement: (.+)$/, 'Realizare: $1'], [/^You have reached level (\d+)\. 5 attribute points and 1 skill point to spend\.$/, 'Ai ajuns la nivelul $1. Ai 5 puncte de atribute și 1 punct de skill.'],
  [/^Not enough (.+)\.$/, (m, k) => `Nu ai destulă ${{ mana: 'mana', fury: 'furie', essence: 'esență' }[k] || k}.`], [/^(.+) returns in (\d+)s\.$/, '$1 revine în $2s.'],
  [/^Sold (.+) for (\d+) gold\.$/, 'Ai vândut $1 pentru $2 aur.'], [/^You lost (\d+) gold\.$/, 'Ai pierdut $1 aur.'], [/^Resetting costs (\d+) gold\.$/, 'Resetarea costă $1 aur.'],
  [/^Reset attributes and skills \((\d+) gold\)$/, 'Resetează atributele și skill-urile ($1 aur)'], [/^Your points are returned: (\d+) attribute and (\d+) skill points\.$/, 'Ți-au fost returnate punctele: $1 de atribute și $2 de skill.'],
  [/^(.+) stirs!$/, '$1 se trezește!'], [/^(.+) is slain!(.*)$/, (m, n, r) => `${n} a fost ucis!${r.replace(/\((\d+) of (\d+) named foes\)/, '($1 din $2 dușmani cu nume)')}`], [/^(.+) answers your call!$/, '$1 îți răspunde la chemare!'],
  [/^Rift Tier (\d+) sealed in (.+)$/, 'Rift tier $1 închis în $2'], [/^Wave (\d+) of (\d+)!$/, 'Valul $1 din $2!'], [/^Paragon (\d+)! Spend the point in the Character panel\.$/, 'Paragon $1! Folosește punctul în panoul personajului.'],
  [/^Paragon (\d+)$/, 'Paragon $1'], [/^Rift Keys: (\d+)$/, 'Rift Keys: $1'], [/^Tier (\d+)$/, 'Tier $1'], [/^Version (v\d+) ·$/, 'Versiunea $1 ·'], [/^Error log \((\d+)\)$/, 'Jurnal de erori ($1)'],
  [/^Seal it for an endgame unique, a set item, a high rune, gold and 3 Rift Keys\. No key needed\. Resets in (\d+)d (\d+)h\.$/, 'Închide-l pentru un unique de endgame, un item de set, o rună mare, aur și 3 Rift Keys. Nu cere cheie. Se resetează în $1z $2h.'],
  [/^(\d+) of 12 pages\. Next bonus at (\d+): (.+)$/, (m, a, b, x) => `${a} din 12 pagini. Următorul bonus la ${b}: ${LANGX.tr(x)}`], [/^(\d+) pages: (.+)$/, (m, n, x) => `${n} pagini: ${LANGX.tr(x)}`], [/^Required level: (\d+)$/, 'Nivel necesar: $1'], [/^Requires level (\d+)$/, 'Necesită nivelul $1'],
  [/^Required (strength|dexterity): (\d+)$/, (m, k, v) => `${k === 'strength' ? 'Forță' : 'Dexteritate'} necesară: ${v}`], [/^Sockets: (\d+)$/, 'Socket-uri: $1'], [/^Durability: (\d+) of (\d+)$/, 'Durabilitate: $1 din $2'],
  [/^(.+) · you are here$/, '$1 · ești aici'], [/^(.+) · current$/, '$1 · curentă'], [/^(\d+) error\(s\) copied to the clipboard\. Paste them to Claude\.$/, '$1 erori copiate. Lipește-le pentru Claude.'],
];
Object.assign(RO_EXACT, {
  'Ashes of the Sunken Crown': 'Cenușa Coroanei Scufundate', '18 skills in 3 branches': '18 skill-uri în 3 ramuri',
  'An oath-sworn keeper of the ember. Heavy steel, a war-hymn, and a spinning storm of blades.': 'Un păzitor al jarului, legat prin jurământ. Oțel greu, un imn de război și o furtună de lame care se rotesc.',
  'A kiln-born sorceress who bargains with fire and frost, and steps through the veil between places.': 'O vrăjitoare născută în cuptor, care se tocmește cu focul și gerul și pășește prin vălul dintre locuri.',
  'A grave-speaker who raises the slain as thralls, hurls lances of marrow and rots the flesh of foes.': 'Un vorbitor cu mormintele, care ridică morții ca slujitori, aruncă lănci de măduvă și putrezește carnea dușmanilor.',
  'A drowned priestess who walked back out of the sea. Harpoons of brine, curses of the deep, and a leviathan shape she wears like a cloak.': 'O preoteasă înecată care a ieșit înapoi din mare. Harpoane de saramură, blesteme din adânc și o formă de leviatan purtată ca o mantie.',
  'Seasonal hero: Season of Thorns. Melee attackers take all the damage they deal you. Finish its journey to unlock a pet coat.': 'Erou de sezon: Sezonul Spinilor. Cine te lovește de aproape primește înapoi toată dauna pe care ți-o face. Termină călătoria sezonului ca să deblochezi o blană pentru companion.',
  'Seasonal hero: Season of Embers. Every foe you slay bursts into flame. Finish its journey to unlock a pet coat.': 'Erou de sezon: Sezonul Jarului. Fiecare inamic ucis izbucnește în flăcări. Termină călătoria sezonului ca să deblochezi o blană pentru companion.',
  'Seasonal hero: Season of Tides. Health globes fall twice as often, heal twice as much and pull from afar. Finish its journey to unlock a pet coat.': 'Erou de sezon: Sezonul Mareelor. Globurile de viață cad de două ori mai des, vindecă dublu și se atrag de la distanță. Termină călătoria sezonului ca să deblochezi o blană pentru companion.',
  'An original dark-fantasy action RPG. Heroes and bosses made for Hollowmarch with Meshy, skeletons by KayKit (CC0), the rest is made in your browser. Click to move and attack, right-click to cast. Press ? in game for all controls.': 'Un RPG de acțiune dark-fantasy original. Eroii și bossii sunt făcuți pentru Hollowmarch cu Meshy, scheletele sunt de la KayKit (CC0), restul e generat în browser. Click ca să mergi și să ataci, click dreapta pentru vrăji. Apasă ? în joc pentru toate comenzile.',
  'Last fire of the Ember Wardens': 'Ultimul foc al Gardienilor Jarului',
  'Hit chance = 100 × AR/(AR+DR) × 2·Alvl/(Alvl+Dlvl), clamped to 5-95%. Strength adds 1% damage per point, Dexterity 5 attack rating and ¼ defense, Vitality 4 life, Energy 1 mana.': 'Șansa de lovire = 100 × AR/(AR+DR) × 2·Alvl/(Alvl+Dlvl), între 5 și 95%. Forța dă 1% daune pe punct, Dexteritatea 5 precizie și ¼ apărare, Vitalitatea 4 viață, Energia 1 mana.',
  'Costs 40% less.': 'Costă cu 40% mai puțin.', 'Deals 35% more damage, costs 25% more.': 'Face cu 35% mai multe daune, costă cu 25% mai mult.', 'All its damage turns to poison, 40% more over three seconds.': 'Toate daunele devin otravă, cu 40% mai mult în trei secunde.', 'All its damage turns to fire and burns 15% hotter.': 'Toate daunele devin foc și ard cu 15% mai tare.',
  ': Slay your first monster.': ': Ucide primul monstru.', ': Slay 500 monsters.': ': Ucide 500 de monștri.', ': Slay 3,000 monsters.': ': Ucide 3.000 de monștri.', ': Reach level 10.': ': Ajungi la nivelul 10.', ': Reach level 20.': ': Ajungi la nivelul 20.', ': Reach level 30.': ': Ajungi la nivelul 30.',
  ': Defeat Vharra in the Thorned Sanctum.': ': O învingi pe Vharra în Thorned Sanctum.', ': Defeat the Abbess of the Drowned Chapel.': ': O învingi pe stareța din Drowned Chapel.', ': Defeat Ozrael, the Glass Regent.': ': Îl învingi pe Ozrael, the Glass Regent.', ': Defeat the Hollow King.': ': Îl învingi pe Hollow King.',
  ': Defeat the Unwept Crown in its vault.': ': O învingi pe Unwept Crown în cripta ei.', ': Seal a tier 5 Hollow Rift.': ': Închizi un Hollow Rift de tier 5.', ': Seal a tier 10 Hollow Rift.': ': Închizi un Hollow Rift de tier 10.', ': Seal 5 map rifts.': ': Închizi 5 rift-uri de hartă.',
  ': Find 6 lore pages.': ': Găsești 6 pagini de poveste.', ': Find all 12 lore pages.': ': Găsești toate cele 12 pagini de poveste.', ': Complete 5 zone events.': ': Termini 5 evenimente de zonă.', ': Wear every piece of a set.': ': Porți toate piesele unui set.', ': Wear a runeword.': ': Porți un runeword.',
  ': Hire a mercenary.': ': Angajezi un mercenar.', ': Carry 100,000 gold.': ': Ai la tine 100.000 de aur.', ': Unlock the hardest difficulty.': ': Deblochezi cea mai grea dificultate.', ': Reach level 15 as a Hardcore hero.': ': Ajungi la nivelul 15 cu un erou Hardcore.',
  ': Complete 10 bounties.': ': Termini 10 recompense.', ': Win a unique or set item at the Games of Chance.': ': Câștigi un item unique sau de set la Games of Chance.',
  '50% extra gold from foes, 25% better chance of finding magic items': '50% aur în plus de la dușmani, 25% șanse mai mari de iteme magice',
  "Elder Corvin says a hexer named Skarrow the Kindler is stoking the ashlings into a warband in the Gloamfens.": 'Elder Corvin spune că un vrăjitor pe nume Skarrow the Kindler adună ashling-urile într-o ceată de război în Gloamfens.',
  'Skarrow is slain. Return to Elder Corvin in Cinderwatch.': 'Skarrow e mort. Întoarce-te la Elder Corvin în Cinderwatch.', 'You ended Skarrow. The fens are a little quieter.': 'L-ai terminat pe Skarrow. Mlaștinile sunt puțin mai liniștite.',
  'Find the Ossuary of Saint Imrel beyond the Gloamfens and descend to its second depth.': 'Găsește Ossuary of Saint Imrel dincolo de Gloamfens și coboară la al doilea nivel.', 'You reached the second depth. Tell Elder Corvin what you heard there.': 'Ai ajuns la al doilea nivel. Spune-i lui Elder Corvin ce ai auzit acolo.',
  'The choir of the dead sings below. You have heard it and lived.': 'Corul morților cântă dedesubt. L-ai auzit și ai trăit.',
  'Beneath the Ossuary lies the Thorned Sanctum, where Vharra feeds the bramble-blight. Slay her.': 'Sub Ossuary se află Thorned Sanctum, unde Vharra hrănește molima de mărăcini. Ucide-o.', 'Vharra has fallen. Bring word to Cinderwatch.': 'Vharra a căzut. Du vestea în Cinderwatch.',
  'The Thorn Matriarch is dead. The blight withers, for now.': 'Matriarhul Spinilor e mort. Molima se ofilește, deocamdată.',
  'Odo says a crone called Sorrel the Salt-Hag is crusting the caravan road with brine-curses. Find her in the Salt Barrens.': 'Odo spune că o babă pe nume Sorrel the Salt-Hag acoperă drumul caravanelor cu blesteme de saramură. Găsește-o în Salt Barrens.',
  'Sorrel is dead. Return to Harbour-Reeve Odo in Saltreach.': 'Sorrel e moartă. Întoarce-te la Harbour-Reeve Odo în Saltreach.', 'The salt road is open again.': 'Drumul sării e din nou deschis.',
  'Below the Vaults of the Glass Choir, Ozrael the Glass Regent sits on the Prism Throne and sings the sea dead. Shatter him.': 'Sub Vaults of the Glass Choir, Ozrael the Glass Regent stă pe Prism Throne și cântă marea până moare. Sfărâmă-l.',
  'The Regent is shattered. Bring word to Saltreach.': 'Regentul e sfărâmat. Du vestea în Saltreach.', 'The Prism Throne is empty. The sea is quiet.': 'Prism Throne e gol. Marea e liniștită.',
  'A chapel that sank with the Sunken Crown has surfaced in the Gloamfens. Its bells ring at dusk, and Abbess Morwen still leads the vespers. Silence her.': 'O capelă scufundată odată cu Sunken Crown a ieșit la suprafață în Gloamfens. Clopotele ei bat la amurg, iar stareța Morwen încă ține vecernia. Reduc-o la tăcere.',
  'Abbess Morwen is silent at last. Tell Elder Corvin.': 'Stareța Morwen tace, în sfârșit. Spune-i lui Elder Corvin.', 'The drowned chapel is quiet. Its bells no longer ring beneath the mire.': 'Capela înecată e liniștită. Clopotele ei nu mai bat sub mlaștină.',
  'Abbot Ravel says a lichen-seer called Thessaly herds basilisks through the Petrified Weald, and every pilgrim they catch becomes a statue on the road. End her.': 'Abbot Ravel spune că o văzătoare a lichenilor pe nume Thessaly mână basiliscii prin Petrified Weald, iar fiecare pelerin prins devine statuie pe drum. Termin-o.',
  'Thessaly is dead. Return to Abbot Ravel in Stillhold.': 'Thessaly e moartă. Întoarce-te la Abbot Ravel în Stillhold.', 'The Weald is quieter. The statues on the road no longer turn their heads.': 'Pădurea e mai liniștită. Statuile de pe drum nu mai întorc capul.',
  'When the Sunken Crown drowned, its king floated. He walked inland, and everything he passed turned to stone. He holds court at the Hollow Apex, above the Lichen Cloister. Break him.': 'Când Sunken Crown s-a înecat, regele ei a plutit. A pornit spre uscat și tot ce atingea în cale se prefăcea în piatră. Își ține curtea la Hollow Apex, deasupra Lichen Cloister. Zdrobește-l.',
  'The Hollow King is broken. Bring word to Stillhold.': 'Hollow King e zdrobit. Du vestea în Stillhold.', 'The Hollow King is dust. Whatever wore the Sunken Crown is gone, at last.': 'Hollow King s-a făcut praf. Ce purta Sunken Crown a dispărut, în sfârșit.',
  'Slay her.': 'Ucide-o.', 'On a phone': 'Pe telefon',
});
RO_PAT.push(
  [/^(\d+) pagini: (.+)$/, (m, n, x) => `${n} pagini: ${LANGX.tr(x)}`], [/^(\d+) din 12 pagini\. Următorul bonus la (\d+): (.+)$/, (m, a, b, x) => `${a} din 12 pagini. Următorul bonus la ${b}: ${LANGX.tr(x)}`],
  [/^(Slay|Open) (\d+) (.+?) (in the .+|anywhere)\. \((\d+) of (\d+)\)$/, (m, v, n, what, where, a, b) => `${v === 'Open' ? 'Deschide' : 'Ucide'} ${n} ${RO_WHAT[what] || what} ${RO_WHERE[where] || where}. (${a} din ${b})`],
  [/^Experience: (\d+) \/ (\d+) \(level (\d+)\)$/, 'Experiență: $1 / $2 (nivel $3)'],
);
const RO_WHAT = { 'ashlings or hexers': 'ashlings sau hexers', 'mire beasts (mirelurches, stalkers, spinehogs, bloats)': 'bestii de mlaștină (mirelurches, stalkers, spinehogs, bloats)', 'gravebound or lantern wraiths': 'gravebound sau lantern wraiths', chests: 'cufere', 'champion or unique monsters': 'monștri campioni sau unici', 'salt scuttlers': 'salt scuttlers', 'salt wights': 'salt wights', glasslings: 'glasslings', stonehusks: 'stonehusks', 'lichen-seers': 'lichen-seers', 'grey basilisks': 'basilisci gri', cinderhounds: 'cinderhounds', 'brine lurkers or prism shades': 'brine lurkers sau prism shades', 'hollow monks, root-callers or briar stags': 'hollow monks, root-callers sau briar stags' };
const RO_WHERE = { 'in the Gloamfens': 'în Gloamfens', 'in the Ossuary': 'în Ossuary', anywhere: 'oriunde', 'in the Salt Barrens': 'în Salt Barrens', 'in the Vaults of the Glass Choir': 'în Vaults of the Glass Choir', 'in the Petrified Weald': 'în Petrified Weald', 'in the Salt Barrens and the Vaults': 'în Salt Barrens și în Vaults', 'in the Weald and the Cloister': 'în Weald și în Cloister' };
// reward lines of quests
Object.assign(RO_EXACT, { 'A ring from the Warden armoury and 300 gold': 'Un inel din armureria Gardienilor și 300 aur', 'One skill point': 'Un punct de skill', 'Two skill points and the gratitude of the march': 'Două puncte de skill și recunoștința ținutului', 'A rare amulet and 800 gold': 'O amuletă rară și 800 aur', 'Two skill points and five attribute points': 'Două puncte de skill și cinci puncte de atribute', 'Five attribute points': 'Cinci puncte de atribute', '1500 gold and a Grand Charm': '1500 aur și un Grand Charm', 'Two skill points, five attribute points and the Annulus of the Hollow King': 'Două puncte de skill, cinci puncte de atribute și Annulus of the Hollow King' });

RO_PAT.push(
  [/^Drag the stick at the bottom left to walk, or tap the ground to walk there\.$/, 'Trage de joystick-ul din stânga jos ca să mergi sau atinge solul unde vrei să ajungi.'],
  [/^Speak with the elder by the fire: (tap|click) them\. They have your first task\.$/, (m, a) => `Vorbește cu bătrânul de lângă foc: ${a === 'tap' ? 'atinge-l' : 'dă click pe el'}. Are prima ta misiune.`],
  [/^Leave camp along the road\. The map \((.+)\) marks exits in yellow\.$/, (m, k) => `Ieși din tabără pe drum. Harta (${k === 'Map button' ? 'butonul Hartă' : k}) arată ieșirile cu galben.`],
  [/^Open your pack \((.+)\)\. Tooltips compare new gear with what you wear: ▲ is better, ▼ is worse\.$/, (m, k) => `Deschide rucsacul (${k.replace('the I button', 'butonul I')}). Descrierile compară echipamentul nou cu ce porți: ▲ e mai bun, ▼ e mai slab.`],
  [/^When you level up, spend attribute points \((.+)\) and skill points \((.+)\)\.$/, (m, a, b) => `Când crești în nivel, folosește punctele de atribute (${a.replace(' button', '')}) și de skill (${b.replace(' button', '')}).`],
  [/^Potions sit in your belt\. (.+) A Rift Scroll \((.+)\) takes you back to town\.$/, (m, a, b) => `Poțiunile stau la centură. ${a === 'The red button drinks a healing potion.' ? 'Butonul roșu bea o poțiune de viață.' : 'Tastele 1-4 beau poțiunile.'} Un Rift Scroll te duce înapoi în oraș.`],
  [/^That is the basics\. (.+) lists every control\. Good hunting\.$/, (m, a) => `Asta e tot ce trebuie să știi. ${a === 'The ? key' ? 'Tasta ?' : 'Meniu, apoi Ajutor,'} arată toate comenzile. Vânătoare plăcută.`],
  [/^Tap a monster or hold the big attack button\. The round buttons beside it cast your skills at the nearest foe\.$/, 'Atinge un monstru sau ține apăsat butonul mare de atac. Butoanele rotunde de lângă el aruncă skill-urile spre cel mai apropiat dușman.'],
  [/^Left-click monsters to attack\. Right-click uses your right-hand skill toward the cursor\.$/, 'Click pe monștri ca să ataci. Click dreapta folosește skill-ul din dreapta spre cursor.'],
  [/^Left-click the ground to walk there\. Hold the button down to keep walking\.$/, 'Apasă pe sol ca să mergi acolo. Ține apăsat ca să mergi în continuare.'],
);
const LANGX = {
  map: new Map(Object.entries(RO_EXACT)), done: new WeakMap(),
  tr(s) { if (LANG.cur !== 'ro' || !s) return s; const t = s.trim(); if (!t || !/[A-Za-z]/.test(t)) return s; let o = this.map.get(t);
    if (o === undefined) { for (const [re, rep] of RO_PAT) { if (re.test(t)) { o = t.replace(re, rep); break; } } }
    if (o === undefined && /[.:]$/.test(t) && t.length > 2) { const b = this.tr(t.slice(0, -1)); if (b !== t.slice(0, -1)) o = b + t.slice(-1); }
    if (o === undefined) return s; return s.replace(t, () => o); },
  node(n) { const v = n.nodeValue; if (this.done.get(n) === v) return; const o = this.tr(v); if (o !== v) n.nodeValue = o; this.done.set(n, n.nodeValue); },
  walk(root) { if (LANG.cur !== 'ro' || !root) return; if (root.nodeType === 3) return this.node(root); if (root.nodeType !== 1 || root.closest && root.closest('#labels,#floats,script,style')) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const p = n.parentElement; if (p && (p.closest('#labels,#floats,script,style'))) continue; this.node(n); }
    if (root.querySelectorAll) root.querySelectorAll('[title],[placeholder]').forEach(e => { if (e.title) { const t = this.tr(e.title); if (t !== e.title) e.title = t; } if (e.placeholder === 'Name your hero') e.placeholder = 'Numele eroului'; }); },
  obs: null,
  start() { if (this.obs) return; this.obs = new MutationObserver(ms => { if (LANG.cur !== 'ro') return; for (const m of ms) { if (m.type === 'characterData') this.node(m.target); else m.addedNodes.forEach(n => this.walk(n)); } });
    this.obs.observe(document.body, { childList: true, subtree: true, characterData: true }); this.walk(document.body); },
};
// toasts are short-lived: translate before they are shown
toast = wrap(toast, function (orig, msg, col) { return orig(LANGX.tr(msg), col); });
LANGX.start();
{ const prev = assetMenuHTML; assetMenuHTML = function () { return prev() + `<label class="vol" style="gap:8px"><span style="flex:0 0 auto">Language</span><select id="langSel" style="flex:1"><option value="en"${LANG.cur === 'en' ? ' selected' : ''}>English</option><option value="ro"${LANG.cur === 'ro' ? ' selected' : ''}>Română</option></select></label>`; };
  document.addEventListener('change', e => { if (!e.target || e.target.id !== 'langSel') return; LANG.cur = e.target.value; lsSet('hollowmarch_lang', LANG.cur); toast(LANG.cur === 'ro' ? 'Limba: română. Unele texte se schimbă după reîncărcare.' : 'Language: English. Reloading…', '#c9a463'); if (LANG.cur === 'en') { try { saveGame(); } catch (er) { } setTimeout(() => location.reload(), 600); } else LANGX.walk(document.body); }); }
window.__L = { LANG, LANGX, tip: (it) => itemTipHTML(it) };
