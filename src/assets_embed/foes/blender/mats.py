"""Surfaces. Palette kept a little bright: the game's zones are dark and the figures must read on a phone."""
import numpy as np
from foe_kit import noise,fbm
def V(b,**k): d=dict(B[b]); d.update(k); return d
B=dict(
 dark=dict(c0='#050303',c1='#0d0807',bump=.1,cav=0), eye=dict(c0='#ffb040',c1='#ffd070',glow=('#ffb030',3.0,0),cav=0),
 claw=dict(c0='#2a211a',c1='#a8967a',s=22,st=(1,.25,1),bump=.4,rough=.5,edge='#d8c8a8'),
 bone=dict(c0='#6e5a3e',c1='#cdbb92',c2='#8a6a44',s=16,bump=.55,edge='#efe2c0',es=.6,rough=.7),
 rust=dict(c0='#3a2a22',c1='#7a6a5e',c2='#8a4a24',pt=.5,s=18,bump=.6,metal=.45,rough=.5,edge='#c8b8a0'),
 iron=dict(c0='#2c2b2e',c1='#6a676a',c2='#4a3a30',s=12,bump=.35,metal=.55,rough=.4,edge='#cfc8bc',es=.9),
 steel=dict(c0='#55565a',c1='#a8a8a8',c2='#6e5a4a',s=16,bump=.3,metal=.5,rough=.35,edge='#f0ece0'),
 gold=dict(c0='#5a3a14',c1='#c8943c',s=16,bump=.3,metal=.5,rough=.35,edge='#ffe098'),
 leather=dict(c0='#2c1c12',c1='#6a4630',s=20,bump=.6,rough=.7,edge='#9a7450',es=.5),
 wood=dict(c0='#332215',c1='#7a5a3a',s=16,st=(1,1,.2),bump=.7,edge='#a88a60',es=.5),
 cloth=dict(c0='#2a2024',c1='#5a4a4c',s=26,st=(1,.3,1),bump=.6,rough=.95,edge='#7a6a66',es=.35),
 fur=dict(c0='#2c241e',c1='#8a7864',s=34,st=(1,.22,1),bump=1.0,rough=.95,edge='#b8a890',es=.5),
 skin=dict(c0='#7a5648',c1='#b88a70',c2='#8a4a40',s=12,bump=.5,rough=.6),
 rot=dict(c0='#4a5236',c1='#95986a',c2='#6a3a34',pt=.56,s=11,bump=.8,rough=.55,vor=(9,.25)),
 stone=dict(c0='#4a4844',c1='#96928a',c2='#5e6a48',s=8,bump=.9,rough=.9,vor=(6,.8),edge='#c8c4b8',es=.8),
 bark=dict(c0='#2c2016',c1='#7a6248',c2='#54603a',s=14,st=(1,.22,1),bump=1.0,rough=.95,edge='#a89070',es=.6),
 ice=dict(c0='#26485c',c1='#86b4c4',c2='#d8ecf0',s=7,vor=(5,.3),bump=.45,rough=.2,edge='#f4fdff',es=1,cav=.5),
 chitin=dict(c0='#2c1a14',c1='#7a4a30',s=14,bump=.5,rough=.35,edge='#d09a6a',es=.8),
 scale=dict(c0='#3c4a34',c1='#8a9a6a',s=12,bump=.6,rough=.5,vor=(26,.7),edge='#c0c890',es=.5),
 crust=dict(c0='#1c1614',c1='#4c4038',s=9,bump=.9,rough=.9,edge='#8a7464',es=.6,glow=('#ff5a10',2.6,7,.06,.62)),
 lava=dict(c0='#c03808',c1='#ff8a20',s=6,bump=.4,glow=('#ff6a14',1.3,0),cav=0),
)
D=dict(rot=lambda a=.008,f=9:(lambda P:a*fbm(P,f)),rock=lambda a=.02,f=4:(lambda P:a*(np.abs(noise(P,f))-.6)+a*.35*noise(P,f*3)),fur=lambda a=.01:(lambda P:a*noise(P*np.array([1,.3,1]),24)+a*.6*noise(P,10)),bark=lambda a=.014:(lambda P:a*noise(P*np.array([1,.22,1]),16)))
