import json,sys
d=json.load(open(sys.argv[1])); ic=d['icons']
M=dict(attack='crossed-swords',portal='magic-portal',cleave='axe-swing',tempest='whirlwind',warhymn='mighty-horn',ironskin='armor-vest',blademastery='broadsword',unbroken='heart-shield',
shatter='earth-crack',dreadroar='shouting',bloodrage='enrage',
cinder='fireball',pyrelore='flame',rime='ice-bomb',winterheart='frozen-orb',wellspring='water-drop',veilstep='teleport',emberrain='heavy-rain',glacial='ice-spear',arclattice='lightning-arc',
marrowlance='bone-knife',osseinmastery='skull-crossed-bones',gravecall='raise-skeleton',gravelore='tombstone',hexrot='evil-eyes',dreadlore='death-skull',corpseburst='goo-explosion',gravegolem='rock-golem',withering='dead-wood',
ossuaryward='backbone-shell',marrowrot='poison-bottle',ribcage='ribcage',gravechanter='wizard-staff',golemforge='anvil-impact',borrowedgrave='raise-zombie',hexdread='dread',hexleech='leeching-worm',nightofgraves='skeletal-hand',
tidelance='trident',surgewave='big-wave',maelstrom='vortex',drowningcurse='drowning',brinehide='scale-mail',leviathanform='sea-serpent',tidemastery='water-splash',riptidestep='wave-surfer',deepcall='tentacle-strike',
skyfall='jump-across',rendingedge='bleeding-wound',earthsplitter='ground-sprout',rallybanner='flying-flag',oathguard='checked-shield',ironchallenge='shield-bash',executioner='executioner-hood',bladeflurry='sword-spin',emberavatar='flaming-claw',
flamewall='fire-wave',kindling='burning-embers',meteor='meteor-impact',rimeguard='ice-shield',shatterpoint='shattered-glass',blizzard='snowing',starmote='orb-wand',veilward='magic-shield',cometstorm='comet-spark',
geyser='fountain',undertow='low-tide',tsunami='wave-crest',brinebarrier='bubble-field',crushingdepths='anchor',abyssalwrath='kraken-tentacle',sirensong='mermaid',tidalbond='linked-rings',brood='fish-monster')
miss=[v for v in M.values() if v not in ic]
assert not miss, miss
W=d.get('width',512)
out={k:ic[v]['body'] for k,v in M.items()}
open(sys.argv[2],'w').write('// Skill icons from game-icons.net (CC BY 3.0, Lorc, Delapouite and contributors), via @iconify-json/game-icons\nconst SKILL_GI = '+json.dumps(out)+';\nconst SKILL_GI_NAMES = '+json.dumps(M)+';\n')
print(len(out), W, set(ic[v].get('width',W) for v in M.values()))
