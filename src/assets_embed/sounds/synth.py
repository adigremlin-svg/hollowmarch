"""v142: every sound effect of the game, worked out from scratch (no recordings): struck bodies as sums of fading partials,
air and cloth as shaped noise, grit as showers of tiny grains, voices as a pulse train through a throat.
python synth.py OUTDIR [name..]  -> NAME_i.wav (22.05 kHz mono) ; encode.sh turns them into ogg ; gen_sounds.py packs them"""
import sys,os,wave,zlib,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
SR=22050; pi=np.pi; BANK={}
class K:
    def __init__(s,name,i): s.r=np.random.default_rng(zlib.crc32(f'{name}{i}'.encode())); s.i=i
    def u(s,a,b): return a+(b-a)*s.r.random()
def T(d): return np.arange(int(d*SR))/SR
def env(t,a,d,c=1.0): return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d)**c
def seg(t,*P): return np.interp(t,[p[0] for p in P],[p[1] for p in P])
def bp(x,lo,hi,o=2): lo=max(20,lo); hi=min(SR*.48,hi); return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,min(f,SR*.48),'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def noise(k,n,col=0): # col 1 = pink-ish, 2 = brown-ish
    x=k.r.normal(size=n); 
    if col: F=np.fft.rfft(x); f=np.fft.rfftfreq(n,1/SR); F/=np.maximum(f,30)**(col/2); x=np.fft.irfft(F,n); x/=x.std()+1e-9
    return x
def sweep(k,t,fc,q=1.2,col=0): # noise through a band whose centre moves: an overlapped set of short filtered blocks
    n=len(t); N=512; h=N//4; x=np.concatenate([noise(k,n+2*N,col)]); w=np.hanning(N+1)[:-1]; y=np.zeros(n+2*N); f=np.fft.rfftfreq(N,1/SR)
    for s in range(0,n+N,h): c=fc[min(n-1,s)]; G=1/(1+(q*(np.maximum(f,1)/c-c/np.maximum(f,1)))**2); y[s:s+N]+=np.fft.irfft(np.fft.rfft(x[s:s+N]*w)*G,N)*w
    y=y[N//2:N//2+n]; return y/(np.abs(y).max()+1e-9)
def modal(k,t,F,D,A,jit=.004): return sum(a*np.exp(-t/d)*np.sin(2*pi*f*(1+k.u(-jit,jit))*t+k.u(0,6.28)) for f,d,a in zip(F,D,A))
def thump(t,f0,f1,d,c=.03): return np.sin(2*pi*np.cumsum(f1+(f0-f1)*np.exp(-t/c))/SR)*np.exp(-t/d)
def click(k,t,d=.0015,lo=800,hi=9000): return bp(noise(k,len(t))*np.exp(-t/d),lo,hi)*1.6
def grains(k,t,rate,lo,hi,d=.002,shape=None): # rate per second; shape(t) 0..1
    n=len(t); y=np.zeros(n); m=int(rate*n/SR); g=np.arange(int(d*8*SR))
    for _ in range(m):
        p=int(k.u(0,n-1)); a=k.r.exponential(.5)*(shape(p/SR) if shape else 1)
        if a<.02: continue
        f=np.exp(k.u(np.log(lo),np.log(hi))); q=np.sin(2*pi*f*g/SR+k.u(0,6))*np.exp(-g/SR/(d*k.u(.6,1.6))); e=min(n,p+len(g)); y[p:e]+=a*q[:e-p]
    return y
def room(k,x,d=.25,mix=.18,tail=.3,dark=3500): h=T(d*2.2); I=lp(noise(k,len(h)),dark)*np.exp(-h/(d*.45)); I/=np.sqrt((I**2).sum()); x=np.concatenate([x,np.zeros(int(tail*SR))]); return x+mix*fftconvolve(x,I)[:len(x)]*1.0
def add(x,y,at=0,g=1): p=int(at*SR); n=max(len(x),p+len(y)); z=np.zeros(n); z[:len(x)]+=x; z[p:p+len(y)]+=y*g; return z
def drive(x,a=2): return np.tanh(x*a)/np.tanh(a)
METAL=(1,1.483,2.09,2.756,3.37,4.17,5.40,6.63,8.11)
def metal(k,t,f,d,bright=1): n=len(METAL); return modal(k,t,[f*m*k.u(.985,1.015) for m in METAL],[d/(1+.35*i) for i in range(n)],[bright**i*k.u(.5,1)/(1+.25*i) for i in range(n)])
def wood(k,t,f,d=.05): return modal(k,t,[f,f*1.58,f*2.24,f*2.92,f*3.9],[d,d*.7,d*.5,d*.4,d*.25],[1,.7,.5,.35,.25],.02)
def whoosh(k,d,f0,f1,f2,q=1.1,pk=.45,col=0): t=T(d); fc=seg(t,(0,f0),(d*pk,f1),(d,f2)); return sweep(k,t,fc,q,col)*np.sin(pi*np.clip(t/d,0,1)**(np.log(.5)/np.log(pk)))**2.2
# ---- a throat: pulses through moving formants, with breath, shake and growl
def voice(k,d,f0,F,breath=.15,growl=0,jit=.02,rough=0,tilt=1.0,env_=None,bw=(80,100,140,200)):
    """f0: [(u,Hz)]; F: [(u,(F1,F2,F3,F4))]; u runs 0..1"""
    t=T(d); n=len(t); u=t/d; f=seg(u,*f0)*(1+jit*lp(noise(k,n),18)*4+jit*.5*np.sin(2*pi*k.u(4.5,6.5)*t)); ph=np.cumsum(f)/SR; fr=ph%1
    g=np.where(fr<.6,np.sin(pi*fr/.6)**2,0); g=np.diff(g,prepend=0)*SR/np.maximum(f,20)/6; g=lp(g,2600/tilt,1)
    if growl: s=np.floor(ph); a=k.r.random(int(s[-1])+3); g*=1-growl*a[s.astype(int)]*(.6+.4*(s%2))
    x=g+breath*noise(k,n)*(.35+.65*(fr<.5)); 
    if rough: x=x*(1+rough*lp(noise(k,n),70)*6)
    y=np.zeros(n); N=512; h=128; w=np.hanning(N+1)[:-1]; q=np.fft.rfftfreq(N,1/SR); xp=np.concatenate([np.zeros(N//2),x,np.zeros(N)]); yy=np.zeros(len(xp)); us=[p[0] for p in F]
    for s in range(0,n+N//2,h):
        uu=min(1,max(0,s)/n); G=np.zeros(len(q),complex)
        for i in range(4): fc=np.interp(uu,us,[p[1][i] for p in F]); b=bw[i]; G+=((1,.63,.4,.25)[i]*(-1)**i)*(fc*b*1j)/(fc*fc-q*q+1j*q*b)*(q/fc+.08)
        yy[s:s+N]+=np.fft.irfft(np.fft.rfft(xp[s:s+N]*w)*G,N)*w
    y=yy[N//2:N//2+n]; e=seg(u,*(env_ or [(0,0),(.06,1),(.5,.8),(1,0)])); y=y*e; return y/(np.abs(y).max()+1e-9)
AH=(760,1250,2550,3500); EH=(560,1750,2500,3500); OH=(480,880,2450,3300); UH=(620,1180,2400,3300); OO=(330,760,2250,3200); EE=(300,2250,2950,3600); ER=(480,1300,1650,3200)
sc=lambda F,s: tuple(f*s for f in F)
def snd(n=1,g=.5,layer=0):
    def w(f): BANK[f.__name__]=(f,n,g,layer); return f
    return w
# ================================================================ blows
@snd(6,.55,1)
def hit(k): t=T(.24); x=thump(t,k.u(150,210),k.u(52,70),.055)*1.1+lp(noise(k,len(t)),k.u(900,1600))*np.exp(-t/.022)*.5+click(k,t,.002,600,5000)*.5; x+=grains(k,t,900,500,2600,.0016,lambda p:np.exp(-p/.03))*.18; return drive(x,1.6)
@snd(4,.5)
def block(k): t=T(.5); f=k.u(620,980); x=metal(k,t,f,k.u(.10,.17),.86)*.5+metal(k,t,f*k.u(1.3,1.5),.07,.8)*.25+thump(t,260,120,.03)*.7+click(k,t,.0012,2000,10000)*.9; return room(k,drive(x,1.4),.16,.12,.05)
@snd(6,.42)
def swing(k): d=k.u(.20,.28); return whoosh(k,d,k.u(260,420),k.u(1100,1700),k.u(420,620),1.0,.48)+.25*whoosh(k,d,900,k.u(3200,4600),1200,1.6,.5)
@snd(3,.32)
def miss(k): d=k.u(.16,.22); return whoosh(k,d,500,k.u(2000,2900),900,1.3,.42)
@snd(4,.85,1)
def slam(k): t=T(.75); x=thump(t,130,k.u(34,42),.20,.05)*1.3+lp(noise(k,len(t),1),420)*np.exp(-t/.10)*.5+click(k,t,.004,200,3000)*.5; x+=grains(k,t,240,300,2200,.003,lambda p:np.exp(-p/.22)*(p>.03))*.35; return room(k,drive(x,2),.4,.22,.3,1800)
@snd(3,.8,1)
def boom(k): t=T(1.15); x=thump(t,160,k.u(30,38),.32,.06)*1.2+lp(noise(k,len(t),1),900)*env(t,.006,.16)*.8+sweep(k,t,seg(t,(0,1400),(.25,320),(1.15,110)),.8,1)*np.exp(-t/.34)*.8+grains(k,t,160,200,1500,.004,lambda p:np.exp(-p/.4))*.3; return room(k,drive(x,2.2),.5,.25,.35,1500)
@snd(4,.45)
def bone(k): t=T(.22); x=wood(k,t,k.u(620,1050),.022)*.8+click(k,t,.0015,1200,8000)*.7; x=add(x,wood(k,T(.12),k.u(900,1500),.016),k.u(.03,.07),.5); return add(x,grains(k,T(.16),260,1400,5200,.0016,lambda p:np.exp(-p/.05)),.01,.35)
# ================================================================ steps
@snd(5,.2)
def step_dirt(k): t=T(.17); return lp(noise(k,len(t),1),700)*env(t,.008,.030)*.6+grains(k,t,700,900,5200,.0013,lambda p:np.exp(-((p-.05)/.035)**2))*.28+thump(t,110,62,.022)*.5
@snd(5,.2)
def step_stone(k): t=T(.15); x=thump(t,190,95,.016)*.6+click(k,t,.0016,900,6500)*.75+wood(k,t,k.u(420,560),.012)*.3; return add(x,grains(k,T(.09),420,1500,6000,.0012,lambda p:np.exp(-p/.03)),.035,.16)
@snd(4,.22)
def step_mud(k): t=T(.21); f=seg(t,(0,380),(.07,760),(.21,420)); return sweep(k,t,f,1.4,1)*env(t,.015,.05)*.8+thump(t,95,55,.03)*.5+sweep(k,t,f*2.4,3)*np.exp(-((t-.10)/.022)**2)*.35
# ================================================================ things
@snd(3,.6)
def chest(k): # a hinge that sticks and slips, then the lid
    d=.62; t=T(d); f=seg(t,(0,k.u(95,120)),(.3,k.u(150,190)),(d,k.u(85,110))); ph=np.cumsum(f*(1+.08*lp(noise(k,len(t)),30)*3))/SR; p=np.diff(np.floor(ph),prepend=0); x=sum(bp(p,c*.9,c*1.1)*a for c,a in ((k.u(520,600),1),(k.u(1150,1300),.8),(k.u(2150,2500),.5)))*seg(t,(0,0),(.05,1),(.45,.8),(d,0)); x/=np.abs(x).max(); y=T(.3); return room(k,add(x*.55,wood(k,y,k.u(150,190),.05)*.9+thump(y,120,70,.05)*.6+click(k,y,.003,300,3500)*.4,d-.06),.3,.14,.1,2200)
@snd(4,.6)
def barrel(k): 
    t=T(.55); x=wood(k,t,k.u(170,240),.05)+click(k,t,.004,500,6000)*.8+thump(t,140,75,.05)*.7
    for _ in range(7): x=add(x,wood(k,T(.16),k.u(320,900),.022)+click(k,T(.16),.0015,900,7000)*.3,k.u(.02,.32),k.u(.15,.5))
    return room(k,drive(x,1.5),.2,.1,.05)
@snd(4,.45)
def drop(k): t=T(.24); return thump(t,150,80,.03)*.8+lp(noise(k,len(t)),1400)*np.exp(-t/.018)*.5+add(np.zeros(len(t)),metal(k,T(.16),k.u(900,1500),.03,.7),.018,.22)
@snd(5,.5)
def pickup(k): # cloth and a buckle
    t=T(.24); x=bp(noise(k,len(t)),700,5200)*(np.exp(-((t-.05)/.030)**2)+.7*np.exp(-((t-.13)/.035)**2))*(.6+.4*np.abs(lp(noise(k,len(t)),60))*5)*.35; return add(x,metal(k,T(.14),k.u(1900,2900),.022,.75),k.u(.07,.12),.28)
@snd(4,.5)
def gold(k):
    x=np.zeros(int(.1*SR)); p=0
    for i in range(int(k.u(5,8))): x=add(x,metal(k,T(.20),k.u(2500,4100),k.u(.025,.055),.8)+click(k,T(.20),.0008,3000,10000)*.5,p,k.u(.4,1)*(.92**i)); p+=k.u(.018,.055)
    return x
@snd(3,.55)
def book(k): d=k.u(.24,.34); t=T(d); return sweep(k,t,seg(t,(0,1500),(d*.5,k.u(3200,4200)),(d,2000)),.7)*np.sin(pi*t/d)**1.4*(.5+.5*np.abs(lp(noise(k,len(t)),90))*5)*.7+add(np.zeros(len(t)),lp(noise(k,int(.05*SR)),1200)*np.exp(-T(.05)/.010),d-.06,.5)
@snd(3,.6)
def potion(k): # the cork, then three gulps
    t=T(.10); x=thump(t,k.u(380,460),k.u(700,820),.014,.02)*.8+click(k,t,.002,500,4000)*.6
    for i in range(3): d=.11; q=T(d); f=seg(q,(0,k.u(210,260)),(d,k.u(430,520))); x=add(x,np.sin(2*pi*np.cumsum(f)/SR)*np.sin(pi*q/d)**2+.25*sweep(k,q,f*2.2,2)*np.sin(pi*q/d)**2,.15+.14*i,.8-.12*i)
    return x
@snd(3,.28)
def click_(k): t=T(.06); return wood(k,t,k.u(1150,1400),.007)*.8+click(k,t,.0008,1500,8000)*.5+thump(t,300,180,.008)*.4
@snd(2,.35)
def error(k): t=T(.24); g=lambda f:np.sin(2*pi*f*t)+.5*np.sin(4*pi*f*t)+.25*np.sin(6*pi*f*t); return add(lp(g(k.u(150,160)),900)*env(t,.006,.05),lp(g(k.u(112,120)),800)*env(t,.006,.07),.10)
@snd(3,.5)
def arrow(k): t=T(.34); f=k.u(125,150); x=sum(np.sin(2*pi*f*m*t*(1-.02*t))*np.exp(-t/(.07/m**.5))/m for m in range(1,7))*.5+click(k,t,.0015,900,6000)*.6; return add(x,whoosh(k,.30,1500,3600,1700,1.6,.25),.012,.5)
# ================================================================ spells
@snd(3,.55)
def fire(k): d=.72; t=T(d); x=sweep(k,t,seg(t,(0,300),(.10,1500),(.3,800),(d,260)),.7,1)*seg(t,(0,0),(.05,1),(.25,.6),(d,0)); x*=1+.35*lp(noise(k,len(t)),28)*4; x+=grains(k,t,120,900,5000,.0022,lambda p:np.exp(-p/.35))*.4+thump(t,130,55,.09)*.7; return drive(x,1.5)
@snd(3,.55)
def frost(k): 
    d=.85; t=T(d); x=hp(sweep(k,t,seg(t,(0,2600),(.2,6200),(d,3600)),1.0),1500)*seg(t,(0,0),(.04,1),(.3,.4),(d,0))*.45
    for i in range(16): x=add(x,modal(k,T(.28),[k.u(2200,6800),k.u(3800,8800)],[k.u(.02,.08)]*2,[1,.5]),abs(k.r.normal(0,.22)),k.u(.06,.26))
    return room(k,add(x,bone(k),.02,.35),.4,.2,.25,7000)
@snd(2,.55)
def tele(k): d=.62; t=T(d); f=seg(t,(0,180),(.38,1500),(d,260)); x=np.sin(2*pi*np.cumsum(f)/SR)*.22+np.sin(2*pi*np.cumsum(f*1.504)/SR)*.15; x=x*np.sin(pi*t/d)**1.3+sweep(k,t,f*2.2,1.4)*np.sin(pi*t/d)**2*.7; x=add(x,thump(T(.25),150,48,.07),.36,.7); return room(k,x,.45,.25,.3,4500)
@snd(1,.5)
def blink(k): return tele(k)
@snd(4,.5)
def zap(k): d=.38; t=T(d); n=len(t); g=(lp(noise(k,n),240)*5>k.u(.15,.35)).astype(float); x=hp(noise(k,n),1400)*(.15+lp(g,900))*np.exp(-t/.11)*.6; f=k.u(95,120); x+=np.sign(np.sin(2*pi*f*t+2*np.sin(2*pi*31*t)))*np.exp(-t/.10)*.22; return drive(x+click(k,t,.002,1500,10000)*1.1+thump(t,220,70,.04)*.5,1.8)
@snd(3,.3)
def spark(k): t=T(.16); return hp(noise(k,len(t)),2500)*np.exp(-t/.018)*.5+grains(k,t,420,2500,9000,.0009,lambda p:np.exp(-p/.05))*.6
@snd(2,.55)
def hymn(k): # three men and a drum
    d=1.25; x=np.zeros(int(d*SR))
    for f,g in ((98,1),(147,.8),(196,.55)): x=add(x,voice(k,d,[(0,f*.94),(.12,f),(1,f*.985)],[(0,OO),(.25,OH),(.6,AH),(1,OH)],.05,0,.012,env_=[(0,0),(.10,.9),(.6,1),(1,0)]),k.u(0,.02),g*.5)
    return room(k,add(x,thump(T(.5),110,46,.14),0,.8),.7,.35,.5,2600)
@snd(2,.55)
def portal(k): d=1.3; t=T(d); w=seg(t,(0,70),(.9,150),(d,120)); x=(np.sin(2*pi*np.cumsum(w)/SR)+.6*np.sin(2*pi*np.cumsum(w*1.498)/SR)+.35*np.sin(2*pi*np.cumsum(w*2.99)/SR))*.28*(1+.4*np.sin(2*pi*seg(t,(0,5),(d,11))*t)); return room(k,(x+sweep(k,t,seg(t,(0,350),(.8,1900),(d,700)),1.3)*.6)*np.sin(pi*t/d)**1.1,.6,.3,.4,3500)
@snd(1,.6)
def rune(k): t=T(1.0); f=k.u(620,660); return room(k,modal(k,t,[f,f*2.01,f*2.76,f*5.4,f*1.5],[.45,.28,.2,.1,.5],[1,.5,.35,.2,.4])*.5+click(k,t,.001,2500,9000)*.5,.5,.25,.3)
@snd(1,.55)
def level(k): 
    x=np.zeros(int(.2*SR))
    for i,f in enumerate((196,246.9,293.7,392)): q=T(1.5-.14*i); x=add(x,sum(np.sin(2*pi*f*m*q*(1+.0008*m))*np.exp(-q/(.75/m**.6))/m**1.25 for m in range(1,8))*np.minimum(1,q/.012),.14*i,.42)
    return room(k,add(x,hymn.__wrapped__(k) if hasattr(hymn,'__wrapped__') else hymn(k),.28,.45),.7,.3,.5,4200)
@snd(1,.5)
def quest(k):
    x=np.zeros(int(.2*SR))
    for i,f in enumerate((293.7,440,587.3)): x=add(x,modal(k,T(1.2),[f,f*2.0,f*3.01,f*4.2],[.55,.3,.18,.1],[1,.45,.25,.12],.001),.13*i,.4)
    return room(k,x,.6,.28,.4,4000)
@snd(1,.55)
def shrine(k): t=T(1.5); f=174.6; x=modal(k,t,[f,f*1.5,f*2,f*2.67,f*4.02],[.9,.7,.6,.4,.25],[1,.6,.55,.35,.2],.001)*np.minimum(1,t/.05)*.45; return room(k,x+sweep(k,t,seg(t,(0,700),(.7,3200),(1.5,1500)),2)*np.sin(pi*t/1.5)**2*.3,.8,.35,.5)
@snd(1,.55)
def bell(k): t=T(2.2); f=146; return room(k,modal(k,t,[f*.5,f,f*1.19,f*1.5,f*2,f*2.67,f*3.01,f*4.1],[1.4,1.0,.8,.6,.55,.3,.25,.15],[.5,1,.7,.4,.7,.4,.3,.25],.001)*.4+click(k,t,.002,800,5000)*.5,.8,.25,.4,3000)
@snd(2,.5)
def hex(k): d=.95; t=T(d); x=voice(k,d,[(0,82),(.5,64),(1,58)],[(0,OO),(.4,ER),(1,OO)],.5,.5,.05,.4,env_=[(0,0),(.2,1),(.7,.7),(1,0)]); y=x+np.interp(t*1.06,t,x)*.6; return room(k,y*.6+sweep(k,t,seg(t,(0,900),(d,240)),2)*np.sin(pi*t/d)*.3,.6,.35,.4,2200)
@snd(2,.45)
def poison(k):
    t=T(.75); x=hp(noise(k,len(t)),2600)*np.sin(pi*t/.75)**1.5*.16
    for i in range(9): d=k.u(.03,.07); q=T(d); f=k.u(260,620); x=add(x,np.sin(2*pi*np.cumsum(seg(q,(0,f),(d,f*1.9)))/SR)*np.sin(pi*q/d),k.u(0,.6),k.u(.25,.7))
    return x
@snd(3,.55,1)
def raise_(k): # earth parts, something draws breath
    d=.9; t=T(d); x=grains(k,t,330,250,2400,.003,lambda p:np.sin(pi*min(1,p/d))**1.2)*.35+lp(noise(k,len(t),1),300)*np.sin(pi*t/d)*.5; return room(k,add(x,zomb(k,'phys'),.25,.55),.3,.18,.15,2000)
@snd(3,.8,1)
def roar(k): return big(k,'phys',1.15)
# ================================================================ voices
def man(k,d,f,F,**a): return voice(k,d,f,F,**{**dict(breath=.16,jit=.03,rough=.12),**a})
@snd(4,.5)
def vhurt_m(k): d=k.u(.24,.34); f=k.u(150,185); F=[AH,UH,EH,OH][k.i%4]; return man(k,d,[(0,f*1.05),(.2,f*1.25),(1,f*.72)],[(0,UH),(.25,F),(1,UH)],growl=.25,env_=[(0,.3),(.07,1),(.35,.75),(1,0)])
@snd(4,.5)
def vhurt_f(k): d=k.u(.22,.32); f=k.u(290,345); F=[AH,EH,UH,AH][k.i%4]; return voice(k,d,[(0,f),(.2,f*1.28),(1,f*.76)],[(0,sc(UH,1.17)),(.25,sc(F,1.17)),(1,sc(UH,1.17))],.18,.10,.03,.08,.8,env_=[(0,.3),(.07,1),(.35,.7),(1,0)],bw=(95,120,160,220))
@snd(2,.7)
def vdie_m(k): d=1.05; f=k.u(150,170); return room(k,man(k,d,[(0,f*1.1),(.15,f*1.4),(.5,f),(1,f*.5)],[(0,UH),(.15,AH),(.6,OH),(1,OO)],growl=.3,breath=.22,env_=[(0,.2),(.06,1),(.45,.7),(.8,.25),(1,0)]),.4,.15,.2)
@snd(2,.7)
def vdie_f(k): d=1.0; f=k.u(290,330); return room(k,voice(k,d,[(0,f*1.05),(.15,f*1.45),(.5,f),(1,f*.6)],[(0,sc(UH,1.17)),(.15,sc(AH,1.17)),(.6,sc(EH,1.15)),(1,sc(UH,1.15))],.22,.12,.03,.1,.8,env_=[(0,.2),(.06,1),(.45,.65),(.8,.25),(1,0)],bw=(95,120,160,220)),.4,.15,.2)
@snd(3,.5)
def phurt(k): t=T(.2); return add(drive(thump(t,170,70,.045)+lp(noise(k,len(t)),1100)*np.exp(-t/.02)*.6,1.5),pickup(k),.01,.3)
# ---- monsters: each family with its blow taken (hit), its blow given (phys) and its end (die)
def skel(k,w): # no lungs: a dry rattle and a hollow rasp
    if w=='hit': return add(bone(k),grains(k,T(.2),300,900,3800,.002,lambda p:np.exp(-p/.07)),.02,.5)
    if w=='phys': d=.42; return add(voice(k,d,[(0,95),(1,70)],[(0,sc(UH,1.1)),(1,sc(EH,1.1))],1.3,.7,.06,.5,env_=[(0,0),(.15,1),(.6,.5),(1,0)])*.6,bone(k),.06,.5)
    x=bone(k)
    for i in range(13): x=add(x,wood(k,T(.1),k.u(600,1500),.014)+click(k,T(.1),.001,1500,8000)*.3,.03+.5*k.r.random()**1.5,k.u(.2,.75))
    return room(k,x,.25,.12,.1)
def zomb(k,w):
    if w=='hit': d=.34; return voice(k,d,[(0,105),(.3,125),(1,78)],[(0,OH),(.4,UH),(1,OO)],.35,.55,.05,.35,env_=[(0,.2),(.1,1),(.5,.6),(1,0)])
    if w=='phys': d=.62; return voice(k,d,[(0,74),(.35,112),(1,70)],[(0,OO),(.4,AH),(1,OH)],.35,.6,.06,.45,env_=[(0,0),(.3,1),(.6,.8),(1,0)])
    d=1.15; return room(k,voice(k,d,[(0,110),(.2,122),(.6,82),(1,48)],[(0,UH),(.25,AH),(.7,OH),(1,OO)],.5,.65,.06,.5,env_=[(0,.1),(.08,1),(.5,.6),(.85,.25),(1,0)]),.35,.15,.15)
def beast(k,w): # a big dog's throat, longer than a man's
    F=lambda *a:[(u,sc(v,.80)) for u,v in a]
    if w=='hit': d=.28; return voice(k,d,[(0,240),(.25,330),(1,150)],F((0,OH),(.3,AH),(1,UH)),.3,.35,.04,.25,env_=[(0,.3),(.08,1),(.4,.6),(1,0)])
    if w=='phys': d=.50; return drive(voice(k,d,[(0,88),(.3,135),(1,76)],F((0,OO),(.35,AH),(1,UH)),.45,.8,.06,.8,env_=[(0,0),(.18,1),(.6,.75),(1,0)]),2.2)
    d=1.0; return room(k,voice(k,d,[(0,260),(.12,350),(.5,190),(1,90)],F((0,OH),(.15,AH),(.6,OH),(1,OO)),.35,.4,.05,.3,env_=[(0,.2),(.06,1),(.4,.65),(.8,.2),(1,0)]),.35,.14,.15)
def small(k,w): # clicking jaws and a hiss
    d,rate={'hit':(.22,46),'phys':(.34,38),'die':(.75,30)}[w]; x=np.zeros(int(d*SR)); p=0; f=k.u(1700,2500)
    while p<d*.9: x=add(x,modal(k,T(.03),[f*k.u(.9,1.1),f*1.7],[.005,.003],[1,.6]),p,1-.7*p/d); p+=k.u(.7,1.3)/rate*(1+(1.6*p/d if w=='die' else 0))
    t=np.arange(len(x))/SR; h=hp(noise(k,len(x)),2400)*np.sin(pi*np.clip(t/d,0,1))**1.3*.35; s=seg(t/d,(0,1500),(.2,2100),(1,700)); return x+h+np.sin(2*pi*np.cumsum(s)/SR+3*np.sin(2*pi*88*t))*np.exp(-t/(d*.4))*.22
def big(k,w,L=1): # a chest like a barrel
    F=lambda *a:[(u,sc(v,.60)) for u,v in a]
    if w=='hit': d=.42; return drive(voice(k,d,[(0,78),(.25,96),(1,56)],F((0,OH),(.3,AH),(1,OO)),.4,.6,.05,.5,env_=[(0,.2),(.1,1),(.5,.6),(1,0)]),2)
    if w=='phys': d=.85*L; return room(k,drive(voice(k,d,[(0,58),(.3,92),(.7,80),(1,46)],F((0,OO),(.3,AH),(.7,AH),(1,OH)),.55,.75,.06,.8,env_=[(0,0),(.16,1),(.65,.9),(1,0)]),2.6),.45,.2,.2,2200)
    d=1.5; return room(k,add(drive(voice(k,d,[(0,80),(.15,104),(.5,66),(1,34)],F((0,UH),(.2,AH),(.6,OH),(1,OO)),.55,.75,.06,.8,env_=[(0,.1),(.07,1),(.5,.75),(.85,.25),(1,0)]),2.4),slam(k),1.0,.55),.5,.2,.1,2200)
def demon(k,w): # two throats at once, a fifth apart
    F=lambda *a:[(u,sc(v,1.12)) for u,v in a]; two=lambda d,f,V,**a: (lambda q:voice(k,d,f,V,**a)+.7*voice(k,d,[(u,h*q) for u,h in f],V,**a))(1.5)*.6
    if w=='hit': return two(.26,[(0,210),(.25,290),(1,150)],F((0,EH),(.3,EE),(1,EH)),breath=.3,growl=.5,rough=.4,env_=[(0,.3),(.08,1),(.45,.6),(1,0)])
    if w=='phys': return drive(two(.46,[(0,130),(.3,195),(1,120)],F((0,UH),(.35,EH),(1,ER)),breath=.35,growl=.7,rough=.6,env_=[(0,0),(.15,1),(.6,.7),(1,0)]),1.8)
    return room(k,two(1.0,[(0,240),(.12,330),(.5,190),(1,80)],F((0,EH),(.15,EE),(.5,EH),(1,UH)),breath=.35,growl=.55,rough=.5,env_=[(0,.2),(.06,1),(.45,.7),(.85,.2),(1,0)]),.35,.16,.15)
GAIN={'hit':.45,'atk':.45,'die':.6}
for fam in (skel,zomb,beast,small,big,demon):
    for w,q in (('hit','hit'),('atk','phys'),('die','die')): BANK[f'm_{fam.__name__}_{w}']=((lambda k,f=fam,q=q:f(k,q)),3 if w!='die' else 2,GAIN[w],0)
def finish(x):
    x=x-np.mean(x); x=hp(x,32); H=hp(x,320); rh,ra=(H**2).sum(),(x**2).sum() # a phone's speaker is deaf under 300 Hz: keep a third of every sound above it
    if rh/ra<.36: x=x-H+H*min(4,np.sqrt(.36*(ra-rh)/(.64*rh+1e-12)))
    a=np.abs(x); n=len(x); e=np.nonzero(a>a.max()*.004)[0]; x=x[:min(n,e[-1]+200)]; f=int(.008*SR); x[-f:]*=np.linspace(1,0,f); x[:12]*=np.linspace(0,1,12); w=int(.05*SR); r=np.sqrt(np.convolve(x*x,np.ones(w)/w,'same').max()); return x*min(.68/np.abs(x).max(),.30/r)
if __name__=='__main__':
    o=sys.argv[1]; os.makedirs(o,exist_ok=True); pick=sys.argv[2:]
    for n,(f,c,g,l) in BANK.items():
        m=n.rstrip('_')
        if pick and m not in pick: continue
        for i in range(c):
            x=finish(f(K(m,i)))
            with wave.open(f'{o}/{m}_{i}.wav','wb') as W: W.setnchannels(1); W.setsampwidth(2); W.setframerate(SR); W.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
    import json; json.dump({n.rstrip('_'):[g,l,c] for n,(f,c,g,l) in BANK.items()},open(o+'/bank.json','w')); print(len(BANK),sum(b[1] for b in BANK.values()))
