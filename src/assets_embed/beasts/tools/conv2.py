import subprocess,os
from concurrent.futures import ThreadPoolExecutor
T='/home/user/OpenDungeons/opendungeons/materials/textures/';S='/home/user/paroj/sumwars/share/resources/materials/textures/'
HM='/home/user/paroj/sumwars/share/resources/models/character/models/humanMale.skeleton'
os.makedirs('/tmp/w/raw',exist_ok=True)
if not os.path.exists('/tmp/w/hm.xml'): subprocess.run(['OgreXMLConverter','-q',HM,'/tmp/w/hm.xml'],stdout=subprocess.DEVNULL,cwd='/tmp/w')
od={'NatureMonster':'NatureMonster=forest-monster-skin1.png','Goblin':'GoblinBody=Goblin.png,GoblinNormal.png;GoblinKnife=GoblinKnife.png','Troll':'Troll=Troll.png,TrollNormal.png','Wyvern':'Wyvern=Wyvern.png,WyvernNormal.png;ReflMetal=EnvmapMetal.png','Spider':'Spider=Spider.png,SpiderNormal.png','CaveHornet':'CaveHornetBody=Cavehornet.png,CavehornetNormal.png;CavehornetWings=Cavehornet.png','lich':'undead=undead_color.png','skeleton':'undead=undead_color.png','Lizardman':'Lizardman=Lizardman.png,LizardmanNormal.png','Rat':'RatBody=RatBody.png,RatBodyNorm.png;RatHead=RatHead.png,RatHeadNorm.png;RatTeeth=RatHead.png','Kreatur':'Kreatur=Kreatur.png,KreaturNormal.png','PitDemon':'PitDemon=PitDemon.png,PitDemonNormal.png','Cultist':'Cultist=Cultist.png,CultistNormal.png','Orc':'Orc=Orc.png,OrcNormal.png','LavaSpawn':'LavaSpawn=LavaSpawn.png,LavaSpawnNormal.png','Roach':'Roach=Roach.png,RoachNormal.png','Scarab':'Scarab=Scarab.png,ScarabNormal.png','TentacleGreen':'TentacleGreen=TentacleGreen.png,TentacleNormal.png','Wizard':'Wizard=Wizard.png','Monk':'MonkBody=MonkBody.png,MonkBodyNormal.png;MonkHair=MonkHair.png;MonkHead=MonkHead.png,MonkHeadNormal.png','Defender':'Defender=Defender.png,DefenderNormal.png;DefenderWeapon=DefenderWeapon.png','FlyingSkull':'FlyingSkull=FlyingSkull.png,FlyingSkullNormal.png','DarkElf':'DarkElfCloth=DarkElfCloth.png;DarkElfSkin=DarkElfSkin.png;DarkElfHorns=DarkElfHorns.png;DarkElfHair=DarkElfHair.png','Dragon':'Dragon=Dragon.png,DragonNormal.png','Kobold':'Kobold=Kobold.png'}
sw={'bat':'cave_monsters.png','spider':'cave_monsters.png','goblin':'Goblin.png','gobDog':'Goblin.png','bloodbeak':'Goblin.png','infernoBehemoth':'konzil_monsters.png','fireElemSmall':'konzil_monsters.png','fire_slug':'konzil_monsters.png','fireLouse':'konzil_monsters.png','zombie_norm':'undead_color.png'}
mat={'bat':'cave_monsters','spider':'cave_monsters','goblin':'Monster_Aisen','gobDog':'Monster_Aisen','bloodbeak':'Monster_Aisen','zombie_norm':'undead'}
import json,sys
def tx(b,s): return ';'.join(p.split('=')[0]+'='+','.join(b+x for x in p.split('=')[1].split(',')) for p in s.split(';'))
ICE=[[.02,.07,.13],[.20,.42,.58],[.80,.95,1]]
J=[]
def O(n,k,opt={}): J.append([f'/tmp/w/od/{k}/{k}.mesh.xml',f'/tmp/w/od/{k}/{k}.skeleton.xml',f'/tmp/w/raw/b_{n}.glb',tx(T,od[k]),'',json.dumps(opt)])
def Q(n,k,opt={}):
    d=f'/tmp/w/sw/{k}/{k}'; J.append([d+'.mesh.xml','/tmp/w/hm.xml' if k=='zombie_norm' else d+'.skeleton.xml',f'/tmp/w/raw/b_{n}.glb',mat.get(k,'council_monsters')+'='+S+sw[k],'',json.dumps(opt)])
O('rat','Rat',dict(quills=90,up=[0,0,1],back=[0,1,0],len=.17,sat=.6));O('lich','lich',dict(sat=.7));O('troll','Troll',dict(sat=.7,con=1.3));O('skull','FlyingSkull');O('lizard','Lizardman',dict(duo=[[.05,.06,.05],[.33,.35,.28],[.72,.70,.58]]));O('kreatur','Kreatur',dict(duo=[[.02,.05,.06],[.16,.30,.31],[.62,.66,.52]]));O('cultist','Cultist',dict(con=1.2));O('orc','Orc');O('lava','LavaSpawn',dict(con=1.25));O('goblin','Goblin',dict(con=1.2));O('forest','NatureMonster',dict(sat=.7));O('monk','Monk')
Q('zombie','zombie_norm',dict(sat=.65));Q('bloat','zombie_norm',dict(sat=.65,bloat=[.9,.12]));Q('imp','goblin',dict(duo=[[.07,.015,.01],[.50,.15,.07],[.92,.66,.42]]));Q('hound','gobDog',dict(sat=.7,con=1.2));Q('louse','fireLouse',dict(con=1.2));Q('glass','fireElemSmall',dict(duo=ICE,con=1.25))
if len(sys.argv)>1: J=[j for j in J if j[2].split('b_')[1][:-4] in sys.argv[1:]]
def run(j):
    r=subprocess.run(['python3','-I','/tmp/w/o2g.py']+j,capture_output=True,text=True); return (r.stdout[:900]+r.stderr[-300:]).strip()
for o in ThreadPoolExecutor(4).map(run,J): print(o)
