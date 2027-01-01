"""v141: nine seamless ground textures for Hollowmarch, modelled and rendered in Blender (3 m square, 1024 px).
Run: python ground_tex.py [names...] -> /tmp/work/gnd/NAME.png ; ground_pack.py tones them and writes the webp files"""
import sys, os, math, random, numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); _a=sys.argv; exec(open(HERE+'/town_tex.py').read().split('\nfor n in sys.argv[1:]')[0])
from scipy.spatial import Voronoi
N=1024; GND=['moss','salt','mud','basalt','frost','cobble','crypt','cave','glass']
def noise(n,lo,hi,seed,ax=1,ay=1):
    """smooth noise that wraps: waves between lo and hi cycles per picture, 0..1"""
    g=np.random.default_rng(seed); f=np.fft.fft2(g.normal(size=(n,n))); k=np.fft.fftfreq(n)*n; kx,ky=np.meshgrid(k*ax,k*ay); r=np.hypot(kx,ky); w=np.where((r>=lo)&(r<=hi),1/np.maximum(r,1)**1.3,0); h=np.fft.ifft2(f*w).real; h-=h.min(); return h/h.max()
def at(h,x,y): n=len(h); return h[int(y/S*n)%n,int(x/S*n)%n]
def relief(h,m,z0,amp,shade=None,sub=True):
    """a height field as a mesh, one border cell more on every side"""
    n=len(h); e=n//10; i=np.arange(-e,n+e+1); X,Y=np.meshgrid(i*S/n,i*S/n); Z=z0+amp*h[np.ix_(i%n,i%n)]; w=len(i); V=np.stack([X,Y,Z],-1).reshape(-1,3); a=(np.arange(w-1)[:,None]*w+np.arange(w-1)).reshape(-1); F=np.stack([a,a+1,a+w+1,a+w],1)
    me=bpy.data.meshes.new('r'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(len(F)*4); me.loops.foreach_set('vertex_index',F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(len(F))*4); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
    s=(shade if shade is not None else h)[np.ix_(i[:-1]%n,i[:-1]%n)].reshape(-1); t=me.attributes.new('v','FLOAT','FACE'); t.data.foreach_set('value',s.astype('f')); me.materials.append(m); o=bpy.data.objects.new('r',me); bpy.context.scene.collection.objects.link(o); return o
def cells(r,nx,ny,jit=.38,drop=0):
    P=[((i+.5+(j%2)*.5+r.uniform(-jit,jit))*S/nx,(j+.5+r.uniform(-jit,jit))*S/ny) for j in range(ny) for i in range(nx)]; Q=[(x+a*S,y+b*S) for a in (0,-1,1) for b in (0,-1,1) for x,y in P]; v=Voronoi(Q); out=[]
    for k in range(len(P)):
        if r.random()<drop: continue
        c=np.array(Q[k]); p=v.vertices[v.regions[v.point_region[k]]]; a=np.arctan2(p[:,1]-c[1],p[:,0]-c[0]); p=p[np.argsort(a)]; out.append(p)
    return out
def soft(p,k=2):
    for _ in range(k): q=np.roll(p,-1,0); p=np.stack([p*.75+q*.25,p*.25+q*.75],1).reshape(-1,2)
    return p
def inset(p,d):
    c=p.mean(0); v=p-c; l=np.linalg.norm(v,axis=1,keepdims=True); return c+v*np.maximum(.25,1-d/np.maximum(l,1e-6))
def rough(p,r,a):  # a chipped outline
    q=[]; n=len(p)
    for i in range(n):
        u,w=p[i],p[(i+1)%n]; L=np.linalg.norm(w-u); k=max(1,int(L/.09))
        for j in range(k): q.append(u+(w-u)*j/k+np.array([r.uniform(-a,a),r.uniform(-a,a)]))
    return np.array(q)
def stone(p,h,r,top=.05,tilt=.06,bot=-.1,v=None):
    t=inset(p,top); a,b=r.uniform(-tilt,tilt),r.uniform(-tilt,tilt); c=p.mean(0); return ([(*q,bot) for q in p],[(*q,h+a*(q[0]-c[0])+b*(q[1]-c[1])) for q in t],r.random() if v is None else v)
def domed(L,m,bev=.03,seg=3): o=mesh(L,m,bev,seg); [setattr(f,'use_smooth',True) for f in o.data.polygons]; return o
def pebbles(r,n,m,z,lo=.012,hi=.035,mask=None):
    I=[]
    while len(I)<n:
        x,y,k=r.uniform(0,S),r.uniform(0,S),r.uniform(lo,hi)
        if mask and not mask(x,y): continue
        s=r.randint(5,7); a0=r.uniform(0,6); P=[(x+k*r.uniform(.7,1.1)*math.cos(a0+i/s*math.tau),y+k*r.uniform(.7,1.1)*math.sin(a0+i/s*math.tau)) for i in range(s)]; zz=z(x,y) if callable(z) else z
        I.append(([(u,v,zz-.05) for u,v in P],[(x+(u-x)*.6,y+(v-y)*.6,zz+k*.7) for u,v in P],r.random()))
    return mesh(I,m,0)
def strip(pts,w,z,v):  # a twig or a root: a ridge along a line
    I=[]
    for (x,y,q),(x2,y2,q2) in zip(pts,pts[1:]):
        a=math.atan2(y2-y,x2-x); nx,ny=-math.sin(a),math.cos(a); I.append(([(x-nx*w*q,y-ny*w*q,z-.03),(x2-nx*w*q2,y2-ny*w*q2,z-.03),(x2+nx*w*q2,y2+ny*w*q2,z-.03),(x+nx*w*q,y+ny*w*q,z-.03)],[(x-nx*w*q*.4,y-ny*w*q*.4,z+w*1.1*q),(x2-nx*w*q2*.4,y2-ny*w*q2*.4,z+w*1.1*q2),(x2+nx*w*q2*.4,y2+ny*w*q2*.4,z+w*1.1*q2),(x+nx*w*q*.4,y+ny*w*q*.4,z+w*1.1*q)],v))
    return I
def walkline(r,l,k=8,bend=.35):
    x,y,a=r.uniform(0,S),r.uniform(0,S),r.uniform(0,6.3); P=[(x,y,1)]
    for i in range(k): a+=r.uniform(-bend,bend); x+=math.cos(a)*l/k; y+=math.sin(a)*l/k; P.append((x,y,1-.7*(i+1)/k))
    return P
def sheets(tris,m):  # loose flat things given as (points with z, v), copied over the border
    V=[];F=[];A=[]
    for P,v in tris:
        xs=[p[0] for p in P]; ys=[p[1] for p in P]
        for ox in (-S,0,S):
            for oy in (-S,0,S):
                if max(xs)+ox<-.1 or min(xs)+ox>S+.1 or max(ys)+oy<-.1 or min(ys)+oy>S+.1: continue
                b=len(V); V+=[(x+ox,y+oy,z) for x,y,z in P]; F.append(tuple(range(b,b+len(P)))); A.append(v)
    me=bpy.data.meshes.new('s'); me.from_pydata(V,[],F); t=me.attributes.new('v','FLOAT','FACE'); t.data.foreach_set('value',A); me.materials.append(m); o=bpy.data.objects.new('s',me); bpy.context.scene.collection.objects.link(o); return o
def grass(r,n,mask,z,m,lo=.05,hi=.13,w=.006,lean=.8):
    T=[]
    while len(T)<n:
        x,y=r.uniform(0,S),r.uniform(0,S)
        if not mask(x,y): continue
        a,l=r.uniform(0,6.3),r.uniform(lo,hi); zz=z(x,y); dx,dy=math.cos(a),math.sin(a); nx,ny=-dy*w,dx*w; h=l*r.uniform(.3,1)
        T.append(([(x-nx,y-ny,zz-.01),(x+nx,y+ny,zz-.01),(x+dx*l*.5*lean+nx*.7,y+dy*l*.5*lean+ny*.7,zz+h*.8),(x+dx*l*lean,y+dy*l*lean,zz+h),(x+dx*l*.5*lean-nx*.7,y+dy*l*.5*lean-ny*.7,zz+h*.8)],r.random()))
    return sheets(T,m)
def leaves(r,n,mats_,z,mask=lambda x,y:True):
    B=[[] for _ in mats_]
    k=0
    while k<n:
        x,y=r.uniform(0,S),r.uniform(0,S)
        if not mask(x,y): continue
        k+=1; a,l=r.uniform(0,6.3),r.uniform(.07,.15); w=l*r.uniform(.28,.42); zz=z(x,y)+r.uniform(.01,.05); tx,ty=r.uniform(-.35,.35),r.uniform(-.35,.35); up=r.uniform(.0,.25); O=[(-.5,0),(-.3,.55),(0,.95),(.28,.6),(.5,0)]
        def q(u,v): X,Y=u*l,v*w; return (x+X*math.cos(a)-Y*math.sin(a),y+X*math.sin(a)+Y*math.cos(a),zz+X*tx+Y*ty+abs(Y)*up)
        b=r.choice(B); v=r.random()
        for s in (1,-1): P=[q(u,t*s) for u,t in O]; b.append((P if s<0 else P[::-1],min(1,v+(.18 if s>0 else 0))))
        b.append(([q(-.62,-.03),q(.45,-.02),q(.45,.02),q(-.62,.03)],0)) if l>.1 else None
    for b,m in zip(B,mats_): sheets(b,m)
def moss(r):
    h=noise(320,1,26,3); wet=noise(128,2,9,12); mk=lambda x,y:at(wet,x,y)>.61; z=lambda x,y:-.06+.14*at(h,x,y)
    relief(h,mat((.035,.022,.014),(.17,.105,.062),1.8,fine=12,bump=.9,vary=.45),-.06,.14); pebbles(r,260,mat((.09,.08,.07),(.25,.23,.2)),z,.01,.03)
    for c,n in (((.07,.11,.018),7000),((.17,.22,.045),7000)): grass(r,n,mk,lambda x,y:z(x,y)+.10*min(1,(at(wet,x,y)-.6)*9),mat(tuple(q*.5 for q in c),c,3,vary=.45,bump=0),.03,.075,.008,.7)
    hump=np.clip((noise(128,2,9,12)-.58)*9,0,1); relief(np.kron(hump,np.ones((2,2))),mat((.025,.04,.007),(.09,.125,.025),4,fine=18,bump=1),-.05,.13)
    I=[]; [I.extend(strip(walkline(r,r.uniform(.5,1.3),9,.5),r.uniform(.008,.02),.03+.06*r.random(),r.random())) for _ in range(75)]; mesh(I,mat((.05,.034,.022),(.22,.15,.10),3,fine=14),.003,1)
    leaves(r,430,[mat(a,b,3,vary=.4,bump=.2) for a,b in (((.14,.06,.02),(.42,.20,.06)),((.12,.07,.03),(.34,.21,.09)),((.09,.04,.02),(.24,.11,.05)),((.20,.13,.04),(.5,.33,.10)))],z,lambda x,y:at(wet,x,y)<.66)
def salt(r):
    w=noise(128,1,4,7); m1=mat((.50,.40,.25),(.80,.68,.47),1.2,fine=9,bump=.55,vary=.13,spots=(1.1,.52,.62,(.86,.82,.72))); plane(-.10,mat((.14,.09,.05),(.26,.18,.11))); I=[]
    for p in cells(r,7,7,.48):
        c=p.mean(0); big=rough(inset(p,r.uniform(.004,.016)),r,.012)
        if at(w,*c)>.45: # a broken plate: cut by one to three ragged lines
            L_=[big]
            for _ in range(r.randint(1,3)):
                q=max(L_,key=len); n=len(q)
                if n<8: break
                L_.remove(q) if 0 else None; L_=[k for k in L_ if k is not q]; a=r.randint(0,n-1); b=a+n//2+r.randint(-n//8,n//8); q=np.roll(q,-a,0); b-=a; u,v_=q[0],q[b]; M=[u+(v_-u)*t+np.array([r.uniform(-.035,.035),r.uniform(-.035,.035)]) for t in (.25,.5,.75)]; L_+=[np.array(list(q[:b+1])+M[::-1]),np.array(list(q[b:])+[q[0]]+M)]
            for q in L_: I.append(stone(inset(q,.006),r.uniform(-.01,.035),r,.007,.10))
        else: I.append(stone(big,r.uniform(.0,.03),r,.010,.05))
    mesh(I,m1,.008,2); T=[]
    for _ in range(90):
        x,y=r.uniform(0,S),r.uniform(0,S); a,l=r.uniform(0,6.3),r.uniform(.015,.04); dx,dy=math.cos(a)*l,math.sin(a)*l; b=.25; T.append(([(x-dx,y-dy,.03),(x-dy*b,y+dx*b,.03)],[(x+dx*.9,y+dy*.9,.05)],1)) if 0 else T.append(([(x-dx,y-dy,0),(x+dy*b,y-dx*b,0),(x+dx,y+dy,0),(x-dy*b,y+dx*b,0)],[(x-dx*.8,y-dy*.8,.05),(x+dy*b*.3,y-dx*b*.3,.06),(x+dx*.8,y+dy*.8,.05),(x-dy*b*.3,y+dx*b*.3,.06)],r.random()))
    mesh(T,mat((.6,.66,.66),(.9,.93,.92)),0); pebbles(r,160,mat((.38,.30,.2),(.7,.6,.45)),.02,.008,.022)
def mud(r):
    a=noise(440,2,15,5,.55,1.7); b=noise(440,1,4,9); d=noise(440,14,90,6); h=(1-np.abs(a-.5)*2)**2.2*.42+b*.55+d*.16; h=(h-h.min())/(h.max()-h.min()); z=lambda x,y:-.10+.42*at(h,x,y)
    m=mat((.03,.024,.015),(.15,.118,.072),1.7,1,2.4,fine=13,bump=.9,vary=.5); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.42; m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.5; relief(h,m,-.10,.42)
    lev=float(np.quantile(h,.13))*.42-.10; w=mat((.055,.06,.045),(.10,.105,.085),1,fine=3,bump=.05); q=w.node_tree.nodes['Principled BSDF'].inputs; q['Roughness'].default_value=.06; q['Specular IOR Level'].default_value=.9; plane(lev,w)
    t=noise(128,3,14,21); mk=lambda x,y:at(t,x,y)>.66 and z(x,y)>lev+.02
    grass(r,2600,mk,z,mat((.08,.095,.025),(.24,.25,.08),3,vary=.5,bump=0),.07,.19,.006); grass(r,1500,mk,z,mat((.20,.155,.05),(.46,.37,.15),3,vary=.5,bump=0),.07,.2,.005); pebbles(r,150,mat((.07,.065,.05),(.2,.19,.16)),z,.01,.03)
def basalt(r):
    g=noise(256,1,18,2); m=bpy.data.materials.new('lava'); m.use_nodes=True; T=m.node_tree; N_,L=T.nodes,T.links; b=N_['Principled BSDF']; n=torus(N_,L,1.5,6,.62); q=N_.new('ShaderNodeValToRGB'); e=q.color_ramp.elements; e[0].position=.42; e[0].color=(.035,.004,.001,1); e[1].position=.80; e[1].color=(1,.30,.035,1); c=e.new(.60); c.color=(.36,.035,.004,1); L.new(n,q.inputs[0]); L.new(q.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.9; b.inputs['Base Color'].default_value=(.02,.01,.008,1); relief(g,m,-.13,.06)
    I=[];J=[]
    for p in cells(r,6,6,.48):
        k=r.uniform(.012,.055); q=rough(inset(p,k),r,.022); I.append(stone(q,r.uniform(.05,.16),r,.05,.18))
        if r.random()<.75: c=q.mean(0); t=c+(q-c)*r.uniform(.4,.65)+np.array([r.uniform(-.04,.04),r.uniform(-.04,.04)]); I.append(stone(rough(t,r,.02),r.uniform(.17,.24),r,.05,.25,0))
    for p in cells(r,11,11,.5,.55): J.append(stone(rough(inset(p,r.uniform(.05,.09)),r,.01),r.uniform(-.08,-.02),r,.03,.3))
    s=mat((.014,.013,.014),(.13,.12,.12),2.2,fine=11,bump=1,vary=.4); mesh(I,s,.014,2); mesh(J,s,.006,1); pebbles(r,420,s,lambda x,y:-.10,.008,.026)
def frost(r):
    plane(-.06,mat((.05,.06,.08),(.12,.14,.17))); I=[];J=[]
    for p in cells(r,8,8,.34): (J if r.random()<.3 else I).append(stone(soft(rough(inset(p,r.uniform(.015,.035)),r,.008),1),r.uniform(.03,.10),r,.035,.10))
    domed(I,mat((.075,.09,.115),(.21,.235,.28),1.8,fine=11,bump=.7,vary=.3),.02); domed(J,mat((.16,.21,.27),(.36,.44,.52),1.3,fine=6,bump=.3,vary=.2),.02)
    h=noise(320,1,14,17)*.75+noise(320,10,60,18)*.25; relief((h-h.min())/(h.max()-h.min()),mat((.40,.45,.52),(.62,.67,.74),1.2,fine=9,bump=.35,vary=.08),-.075,.235)
def cobble(r):
    h=noise(256,2,30,4); relief(h,mat((.05,.038,.026),(.16,.125,.09),2,fine=14,bump=.9,vary=.3),-.05,.06); A=[[],[],[]]
    for p in cells(r,8,8,.33): A[r.choice((0,0,0,1,1,2))].append(stone(soft(rough(inset(p,r.uniform(.014,.032)),r,.007),1),r.uniform(.05,.11),r,.035,.10))
    for L_,a,b in zip(A,((.07,.085,.10),(.11,.105,.10),(.20,.175,.145)),((.19,.215,.24),(.27,.255,.24),(.42,.37,.31))): domed(L_,mat(a,b,1.8,fine=12,bump=.75,vary=.28,spots=(1.2,.58,.68,(.06,.065,.045))),.022)
    pebbles(r,900,mat((.10,.085,.065),(.34,.29,.23)),lambda x,y:-.03+.04*at(h,x,y),.008,.022)
def crypt(r):
    plane(-.03,mat((.03,.026,.022),(.10,.088,.072),2,fine=14)); K=8; c=S/K; g=-np.ones((K,K),int); R=[]  # slabs of one, two and four cells
    for j in range(K):
        for i in range(K):
            if g[j,i]>=0: continue
            for w,hh in r.sample([(2,2),(2,1),(1,2),(2,2),(1,1)],5)+[(1,1)]:
                C=[((j+b)%K,(i+a)%K) for a in range(w) for b in range(hh)]
                if all(g[q]<0 for q in C):
                    for q in C: g[q]=len(R)
                    R.append((i,j,w,hh)); break
    I=[]
    for i,j,w,hh in R:
        x0,y0,x1,y1=i*c+.011,j*c+.011,(i+w)*c-.011,(j+hh)*c-.011; P=[]; k=[r.uniform(.02,.09) if r.random()<.3 else .008 for _ in range(4)]
        P=np.array([(x0+k[0],y0),(x1-k[1],y0),(x1,y0+k[1]),(x1,y1-k[2]),(x1-k[2],y1),(x0+k[3],y1),(x0,y1-k[3]),(x0,y0+k[0])])
        if r.random()<.28: # cracked through
            a=r.randint(0,7); q=np.roll(P,-a,0); m=(q[0]+q[1])/2; e=(q[4]+q[5])/2; n=[m+(e-m)*t+np.array([r.uniform(-.03,.03),r.uniform(-.03,.03)]) for t in (.3,.5,.7)]; A_=np.array([m]+list(q[1:5])+[e]+n[::-1]); B_=np.array([e]+list(q[5:])+[q[0],m]+n); I+=[stone(A_,r.uniform(.03,.06),r,.004,.05),stone(B_,r.uniform(.02,.05),r,.004,.05)]
        else: I.append(stone(P,r.uniform(.03,.065),r,.006,.035))
    mesh(I,mat((.115,.11,.105),(.285,.272,.255),1.4,fine=15,bump=.85,vary=.25,spots=(1.1,.57,.70,(.07,.065,.055))),.012,2); pebbles(r,420,mat((.09,.08,.07),(.28,.25,.21)),.0,.006,.018)
def cave(r):
    h=noise(360,2,40,8); relief(h,mat((.04,.032,.025),(.15,.12,.095),2,fine=15,bump=1,vary=.4),-.06,.12); w=noise(128,1,4,31); I=[];J=[]
    for p in cells(r,6,6,.5,.45): q=rough(inset(p,r.uniform(.04,.10)),r,.025); I.append(stone(q,r.uniform(.05,.13),r,.07,.25)); c=q.mean(0); I.append(stone(rough(c+(q-c)*.55,r,.02),r.uniform(.13,.2),r,.05,.3,0))
    for p in cells(r,13,13,.5,.4): J.append(stone(rough(inset(p,r.uniform(.04,.08)),r,.01),r.uniform(.02,.07),r,.03,.35))
    s=mat((.055,.055,.06),(.20,.195,.20),2,fine=12,bump=1,vary=.35); mesh(I,s,.014,2); mesh(J,s,.007,1); pebbles(r,1900,mat((.06,.052,.045),(.24,.21,.185),vary=.5),lambda x,y:-.05+.12*at(h,x,y),.008,.03)
def glass(r):
    d=mat((.022,.021,.03),(.075,.07,.095),1.6,fine=7,bump=.15,vary=.2); pale=mat((.34,.325,.31),(.60,.58,.555),.9,fine=8,bump=.35,vary=.14,spots=(1.2,.58,.64,(.26,.245,.24))); blue=mat((.05,.045,.10),(.15,.13,.28),1.5,vary=.3); gold=mat((.25,.16,.06),(.6,.43,.2),2,vary=.2); plane(-.012,d); A=[];B_=[];G=[]; c=S/2
    def poly(P,h=.012,v=None): return ([(x,y,-.1) for x,y in P],[(x,y,h+r.uniform(-.003,.003)) for x,y in P],r.random() if v is None else v)
    def ang(cx,cy,R0,a): return (cx+R0*math.cos(a),cy+R0*math.sin(a))
    for i in range(2):
        for j in range(2):
            x,y=(i+.5)*c,(j+.5)*c; e=c/2-.055; k=.26
            for q in range(4):  # four pale quarters with a cut corner and a round bite where the medallion stands
                a=q*math.pi/2; co,si=math.cos(a),math.sin(a); R=lambda u,v:(x+u*co-v*si,y+u*si+v*co); ri=.345; P=[(.035,e),(.035,ri)]+[(ri*math.sin(t),ri*math.cos(t)) for t in [math.asin(.035/ri)+m*(math.pi/2-2*math.asin(.035/ri))/6 for m in range(1,6)]]+[(ri,.035),(e,.035),(e,e-k),(e-k,e)]; A.append(poly([R(*p) for p in P][::-1]))
                T=[(e,e-k+.055),(e,e),(e-k+.055,e)]; B_.append(poly([R(*p) for p in T]))
                t0=a+.09; t1=a+math.pi/2-.09; n=7; ring=[ang(x,y,.315,t0+(t1-t0)*m/n) for m in range(n+1)]+[ang(x,y,.235,t1-(t1-t0)*m/n) for m in range(n+1)]; B_.append(poly(ring))
            S8=[ang(x,y,.20 if m%2==0 else .075,m*math.pi/4) for m in range(8)]; A.append(poly(S8,.016)); G.append(poly([ang(x,y,.045,m*math.pi/4) for m in range(8)],.024))
            for m in range(4): a=(m+.5)*math.pi/2; G.append(poly([ang(x,y,.275,a-.10),ang(x,y,.30,a),ang(x,y,.275,a+.10),ang(x,y,.25,a)],.02))
            X,Y=i*c,j*c; D=lambda R0:[(X+R0,Y),(X,Y+R0),(X-R0,Y),(X,Y-R0)]; A.append(poly(D(.17),.014)); B_.append(poly(D(.105),.02)); G.append(poly(D(.04),.026))
    mesh(A,pale,.006,2); mesh(B_,blue,.005,1); mesh(G,gold,.005,1); K=[]
    for _ in range(6): K+=strip([(a,b,.6) for a,b,_ in walkline(r,r.uniform(.3,.7),7,.7)],.004,.016,0)
    mesh(K,mat((.03,.028,.03),(.06,.055,.06)),0)
if __name__=='__main__':
    os.makedirs('/tmp/work/gnd',exist_ok=True)
    for n in _a[1:] or GND:
        sc=scene(); sc.cycles.samples=int(os.environ.get('SMP','20')); sc.cycles.use_denoising=True; sc.render.resolution_percentage=int(os.environ.get('PCT','100')); globals()[n](random.Random(GND.index(n)*13+3)); sc.render.filepath=f'/tmp/work/gnd/{n}.png'; bpy.ops.render.render(write_still=True); print('OK',n,flush=True)
