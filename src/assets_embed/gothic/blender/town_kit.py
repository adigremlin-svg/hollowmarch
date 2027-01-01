"""v138 building kit for the five towns: walls, roofs, windows, doors, towers. Metres, Z up, the front of a building looks to -Y.
Every piece carries its own texture coordinates (one picture = 3 m), a surface (see MAT) and a light or dark shade."""
import bpy, bmesh, math, random, json, struct, gzip
import numpy as np
from mathutils import Vector, Matrix, noise
MAT={k:i for i,k in enumerate(['masonry','plaster','planks','shingle','iron','cloth','thatch','window','snow','ashlar','gilt','bone','ember'])}
RX=lambda a:Matrix.Rotation(a,4,'X'); RY=lambda a:Matrix.Rotation(a,4,'Y'); RZ=lambda a:Matrix.Rotation(a,4,'Z'); TR=lambda x,y,z:Matrix.Translation((x,y,z))
MODELS={}; PQ=400  # positions in steps of 2.5 mm
def arch_pts(w,spring,n=4,k=1.0):  # pointed arch, left foot over the point to right foot; k: 0.5 round .. 1 pointed
    L=[(-w/2,0),(-w/2,spring)]; R=w*k; cx=-w/2+R; am=math.acos((R-w/2)/R)
    for i in range(1,n+1): a=i/n*am; L.append((cx-R*math.cos(a),spring+R*math.sin(a)))
    return L+[(-x,z) for x,z in L[:-1][::-1]]
class B:
    def __init__(s,name,foot,seed=0,**k): s.name=name; s.foot=foot; s.r=random.Random(seed or sum(map(ord,name))); s.V=[];s.F=[];s.U=[];s.M=[]; s.X=[Matrix.Identity(4)]; s.k=k; MODELS[name]=s
    def push(s,m): s.X.append(s.X[-1]@m); return s
    def __enter__(s): return s
    def __exit__(s,*a): s.X.pop()
    def at(s,x=0,y=0,z=0,rz=0,rx=0,ry=0): return s.push(TR(x,y,z)@RZ(rz)@RY(ry)@RX(rx))
    def on(s,side,w,d): return s.push({'f':TR(0,-d/2,0),'b':TR(0,d/2,0)@RZ(math.pi),'l':TR(-w/2,0,0)@RZ(-math.pi/2),'r':TR(w/2,0,0)@RZ(math.pi/2)}[side])
    def raw(s,V,F,mat,sh=None,uv=None,off=False):
        """V local points, F faces; without uv each face is mapped flat from its own side"""
        X=s.X[-1]; b=len(s.V); V=[Vector(v) for v in V]; s.V+=[X@v for v in V]; sh=s.r.uniform(.35,.65) if sh is None else sh; ox,oy=(s.r.random(),s.r.random()) if off else (0,0)
        for i,f in enumerate(F):
            s.F.append([b+j for j in f]); s.M.append(MAT[mat]*16+max(0,min(15,round(sh*15))))
            if uv: s.U.append([uv[j] if not isinstance(uv[0],list) else uv[i][n] for n,j in enumerate(f)]); continue
            n=Vector((0,0,0)); P=[V[j] for j in f]
            for a,c in zip(P,P[1:]+P[:1]): n+=Vector(((a.y-c.y)*(a.z+c.z),(a.z-c.z)*(a.x+c.x),(a.x-c.x)*(a.y+c.y)))
            k=max(range(3),key=lambda q:abs(n[q])); s.U.append([((p.x if k!=0 else p.y)/3+ox,(p.y if k==2 else p.z)/3+oy) for p in P])
        return s
    def box(s,x,y,z,w,d,h,mat,sh=None,rz=0,rx=0,ry=0,tp=1,bev=0,off=None,tx=None):
        """base centre x,y,z; tp narrows the top"""
        tx=tp if tx is None else tx; a,c=w/2,d/2; off=(mat in('planks','iron','plaster','cloth')) if off is None else off
        with s.at(x,y,z,rz,rx,ry):
            if bev:  # chamfered top and corners: 8-sided block
                e=min(bev,a*.6,c*.6); o=lambda A,C,E,Z:[(-A+E,-C,Z),(A-E,-C,Z),(A,-C+E,Z),(A,C-E,Z),(A-E,C,Z),(-A+E,C,Z),(-A,C-E,Z),(-A,-C+E,Z)]
                V=o(a,c,e,0)+o(a*tx,c*tp,e,h-e)+o(a*tx-e,c*tp-e,e*.4,h); F=[tuple(range(16,24))]+[(k*8+i,k*8+(i+1)%8,k*8+8+(i+1)%8,k*8+8+i) for k in(0,1) for i in range(8)]; return s.raw(V,F,mat,sh,off=off)
            V=[(-a,-c,0),(a,-c,0),(a,c,0),(-a,c,0),(-a*tx,-c*tp,h),(a*tx,-c*tp,h),(a*tx,c*tp,h),(-a*tx,c*tp,h)]
            F=[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]+([(3,2,1,0)] if s.X[-1].translation.z>.3 else []); return s.raw(V,F,mat,sh,off=off)
    def beam(s,p,q,w=.2,d=None,mat='planks',sh=.25,roll=0):
        p,q=Vector(p),Vector(q); v=q-p; L=v.length; m=v.to_track_quat('Z','Y').to_matrix().to_4x4() if L>1e-6 else Matrix.Identity(4)
        with s.push(TR(*p)@m@RZ(roll)): return s.box(0,0,0,w,d or w,L,mat,sh)
    def prism(s,P,y0,y1,mat,sh=None,caps=(1,1),off=False):
        """outline P in XZ pushed from y0 (front) to y1"""
        n=len(P); V=[(x,y0,z) for x,z in P]+[(x,y1,z) for x,z in P]; A=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1])); f=tuple(range(n)); F=[]
        if caps[0]: F.append(f if A>0 else f[::-1])
        if caps[1]: F.append(tuple(i+n for i in (f[::-1] if A>0 else f)))
        for i in range(n): j=(i+1)%n; F.append((i,i+n,j+n,j) if A>0 else (j,j+n,i+n,i))
        return s.raw(V,F,mat,sh,off=off)
    def ring(s,I,O,y0,y1,mat,sh=None):
        """an open band between two outlines, such as an arch moulding"""
        n=len(I); V=[(x,y,z) for y in (y0,y1) for Q in (I,O) for x,z in Q]; F=[]
        for i in range(n-1): F+=[(i,i+1,n+i+1,n+i),(2*n+i,2*n+i+1,i+1,i),(n+i,n+i+1,3*n+i+1,3*n+i)]
        F+=[(0,n,3*n,2*n),(n-1,3*n-1,4*n-1,2*n-1)]; return s.raw(V,F,mat,sh)
    def lathe(s,P,seg,mat,sh=None,x=0,y=0,z=0,ph=None,cap=True,um=None):
        ph=math.pi/seg if ph is None else ph; V=[];F=[];U=[]; n=len(P); R=max(p[0] for p in P); um=um or max(1,round(math.tau*R/3*2)/2); v=[0]
        for a,b in zip(P,P[1:]): v.append(v[-1]+math.hypot(a[0]-b[0],a[1]-b[1])/3)
        for r,h in P: V+=[(x+r*math.cos(ph+i/seg*math.tau),y+r*math.sin(ph+i/seg*math.tau),z+h) for i in range(seg)]
        for k in range(n-1):
            for i in range(seg):
                j=(i+1)%seg
                if P[k+1][0]<.02: F.append((k*seg+i,k*seg+j,k*seg+seg+i)); U.append([(i/seg*um,v[k]),((i+1)/seg*um,v[k]),((i+.5)/seg*um,v[k+1])])
                else: F.append((k*seg+i,k*seg+j,k*seg+seg+j,k*seg+seg+i)); U.append([(i/seg*um,v[k]),((i+1)/seg*um,v[k]),((i+1)/seg*um,v[k+1]),(i/seg*um,v[k+1])])
        if cap and P[-1][0]>=.02: f=tuple((n-1)*seg+i for i in range(seg)); F.append(f); U.append([(V[i][0]/3,V[i][1]/3) for i in f])
        return s.raw(V,F,mat,sh,uv=U)
    def cone(s,r,h,seg,mat,sh=None,x=0,y=0,z=0,rows=4,flare=.12,ph=None,tip=0):
        """a pointed roof in overlapping courses"""
        P=[]; e=lambda t:(r-tip)*(1-t)**(1+flare*2)+tip
        for i in range(rows): a,b=i/rows,(i+1)/rows; P+=[(e(a)+(.07 if i else .0),h*a-(.03 if i else 0)),(max(0,e(b)),h*b)]
        return s.lathe(P,seg,mat,sh,x,y,z,ph)
    # ---- roofs
    def slope(s,L,d,mat,rows=6,th=.08,sh=.5,jag=.10,x0=0):
        """courses from the eave (z=0) up to L in the plane XZ, lying against y=0, seen from -y"""
        n=rows; h=L/n
        for i in range(n):
            j=lambda q=jag:s.r.uniform(-q,q); a,c=-d/2+j(),d/2+j(); z0,z1=i*h-(.10 if i else .0),(i+1)*h+.02; t=th; V=[(a,-t,z0+j(.03)),((a+c)/2,-t-.01,z0+j(.04)),(c,-t,z0+j(.03)),(c,-t*.35,z1),((a+c)/2,-t*.35,z1),(a,-t*.35,z1),(a,.03,z0),(c,.03,z0),(a,.03,z1),(c,.03,z1)]
            s.raw(V,[(0,1,4,5),(1,2,3,4),(0,6,7,2,1),(0,5,8,6),(2,7,9,3)],mat,sh+s.r.uniform(-.12,.12))
    def gable(s,w,d,z,rise,mat='shingle',rows=6,over=.45,eave=.4,sh=.5,barge='planks',ridge='planks',end=None,endsh=.5,th=.09,jag=.10,flip=False,cross=False,endin=0):
        """pitched roof over a w x d plan, ridge along Y (or X with flip); end: surface of the gable walls"""
        with s.at(rz=math.pi/2 if flip else 0):
            if flip: w,d=d,w
            a=math.atan2(rise,w/2); ex=eave/math.cos(a)*1.0; L=math.hypot(w/2,rise)+eave; 
            for q in (-1,1):
                with s.push(TR(q*(w/2+eave*math.cos(a)),0,z-eave*math.sin(a))@RZ(q*math.pi/2)@RX(-(math.pi/2-a))): s.slope(L,d+2*over,mat,rows,th,sh,jag)
            if end:
                for q in (-1,1): y=q*(d/2-endin); s.prism([(-w/2,z),(w/2,z),(0,z+rise)],min(y,y-q*.12),max(y,y-q*.12),end,endsh)
            top=z+rise
            if ridge: s.box(0,0,top-.10,.26,d+2*over+.12,.22,ridge,.3)
            if barge:
                for q in (-1,1):
                    y=q*(d/2+over)
                    for e in (-1,1): 
                        lo=(e*(w/2+eave*math.cos(a)+.03),y,z-eave*math.sin(a)-.06); hi=(-e*(.28 if cross else 0),y,top+(.36 if cross else -.02)); s.beam(lo,hi,.10,.20,barge,.22)
            return top
    def hip(s,w,d,z,rise,mat='shingle',rows=5,eave=.4,sh=.5,ridge='planks'):
        """four slopes; the ridge runs along the longer side"""
        lx=max(0,(w-d)/2); ly=max(0,(d-w)/2); a,b=w/2+eave,d/2+eave
        for i in range(rows):
            f=lambda t:(a+(lx-a)*t,b+(ly-b)*t); (x0,y0),(x1,y1)=f(i/rows),f((i+1)/rows); z0,z1=z+rise*i/rows-(.05 if i else 0),z+rise*(i+1)/rows; o=.06 if i else 0; x0+=o;y0+=o
            c=[(-x0,-y0,z0),(x0,-y0,z0),(x0,y0,z0),(-x0,y0,z0),(-x1,-y1,z1),(x1,-y1,z1),(x1,y1,z1),(-x1,y1,z1)]; F=[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]; U=[]; k=math.hypot(rise,b if ly<=0 else a)/3/rows
            for f_ in F: ax=0 if f_ in (F[0],F[2]) else 1; U.append([(c[j][ax]/3,(i if n<2 else i+1)*k) for n,j in enumerate(f_)])
            s.raw(c,F,mat,sh+s.r.uniform(-.08,.08),uv=U)
        s.box(0,0,z-.12,2*a-.05,2*b-.05,.13,'planks',.15)
        if ridge and (lx or ly): s.box(0,0,z+rise-.08,2*lx+.25 if lx else .22,2*ly+.25 if ly else .22,.18,ridge,.3)
    # ---- openings; call inside on(side): wall face is y=0, outward is -y
    def win(s,x,z,w=.7,h=1.1,k=1.0,lit=.75,fr='masonry',fsh=.75,mull=True,shut=None,sill=True,th=.12,flat=False,awn=False):
        with s.at(x,0,z):
            P=[(-w/2,0),(-w/2,h),(w/2,h),(w/2,0)] if flat else arch_pts(w,h*.62,3,k); H=max(p[1] for p in P); O=[(-w/2-th,0),(-w/2-th,h+th),(w/2+th,h+th),(w/2+th,0)] if flat else arch_pts(w+2*th,h*.62,3,k)
            s.prism(P,-.035,.02,'window',lit,caps=(1,0)); s.ring(P,O,-.13,.03,fr,fsh)
            if mull: s.box(0,-.05,0,.05,.05,H-.02,'iron',.2); s.box(0,-.05,h*.5,w,.05,.05,'iron',.2)
            if sill: s.box(0,-.10,-.12,w+2*th+.12,.26,.13,fr,fsh)
            if shut:
                for q in (-1,1): s.box(q*(w/2+th+w*.27),-.07,0,w*.5,.06,h,'planks',shut,rz=q*s.r.uniform(.05,.35))
            if awn: s.box(0,-.30,H+.10,w+.6,.7,.06,'planks',.3,rx=.5)
    def door(s,x=0,z=0,w=1.15,h=2.1,k=1.0,fr='masonry',fsh=.7,sh=.35,step=True,flat=False,double=False,lamp=True,th=.2):
        with s.at(x,0,z):
            P=[(-w/2,0),(-w/2,h),(w/2,h),(w/2,0)] if flat else arch_pts(w,h*.62,4,k); H=max(p[1] for p in P); O=[(-w/2-th,0),(-w/2-th,h+th),(w/2+th,h+th),(w/2+th,0)] if flat else arch_pts(w+2*th,h*.62,4,k)
            s.prism(P,-.05,.02,'planks',sh,caps=(1,0)); s.ring(P,O,-.22,.03,fr,fsh)
            for q in (.45,h*.62): s.box(0,-.07,q,w*.94,.05,.11,'iron',.3)
            if double: s.box(0,-.08,0,.07,.06,H-.05,'iron',.15)
            else: s.box(w*.3,-.11,h*.45,.09,.08,.16,'iron',.6)
            if step: s.box(0,-.35,-.02,w+.7,.75,.14,'masonry',.6,bev=.04); s.box(0,-.65,-.02,w+1.1,.7,.07,'masonry',.55)
            if lamp: s.lamp(w/2+th+.22,-.22,h*.86)
    def lamp(s,x,y,z):
        s.beam((x,.05,z+.28),(x,y-.04,z+.28),.05,None,'iron',.3); s.box(x,y,z,.15,.15,.22,'window',1); s.lathe([(.15,0),(.02,.12)],4,'iron',.3,x,y,z+.21); s.box(x,y,z-.04,.19,.19,.05,'iron',.3)
    def frame(s,L,z0,z1,n=3,mat='planks',sh=.22,w=.17,brace=True,mid=True):
        """timber framing on one wall face, L long"""
        for i in range(n+1): s.box(-L/2+L*i/n,-.02,z0,w,w,z1-z0,mat,sh+s.r.uniform(-.06,.06),ry=s.r.uniform(-.015,.015))
        for z in (z0,z1-w): s.beam((-L/2-.05,-.03,z+w/2),(L/2+.05,-.03,z+w/2),w,None,mat,sh)
        if mid: s.beam((-L/2,-.015,(z0+z1)/2),(L/2,-.015,(z0+z1)/2),w*.8,None,mat,sh)
        if brace:
            for q in (-1,1): s.beam((q*(L/2-.08),-.015,z0+.1),(q*(L/2-L/n+.05),-.015,(z0+z1)/2 if mid else z1-.1),w*.8,None,mat,sh)
    def quoins(s,w,d,z0,z1,mat='masonry',sh=.8,q=.42,h=.36):
        n=max(1,int((z1-z0)/h))
        for X in (-1,1):
            for Y in (-1,1):
                for i in range(n): a,b=(q,q*.62) if i%2 else (q*.62,q); s.box(X*(w/2-a/2+.05),Y*(d/2-b/2+.05),z0+i*(z1-z0)/n,a,b,(z1-z0)/n-.02,mat,sh+s.r.uniform(-.12,.12))
    def butt(s,x,h,w=.5,d=.7,mat='masonry',sh=.55,cap=True):
        """stepped buttress against a wall face"""
        s.box(x,-d/2,0,w,d,h*.55,mat,sh); s.prism_side(x,w,[(0,h*.55),(-d,h*.55),(-d*.55,h*.70),(0,h*.70)],mat,sh+.12); s.box(x,-d*.275,h*.68,w*.85,d*.55,h*.24,mat,sh); s.prism_side(x,w*.9,[(0,h*.92),(-d*.6,h*.92),(0,h*1.06)],mat,sh+.12)
    def prism_side(s,x,w,P,mat,sh=None):  # outline in YZ
        with s.push(TR(x,0,0)@RZ(math.pi/2)): s.prism([(p,q) for p,q in P],-w/2,w/2,mat,sh)
    def chimney(s,x,y,z0,z1,w=.8,d=.7,mat='masonry',sh=.45,pots=2):
        s.box(x,y,z0,w,d,z1-z0,mat,sh,tp=.86); s.box(x,y,z1-.02,w*1.05,d*1.08,.16,mat,sh+.15)
        for i in range(pots): s.lathe([(.13,0),(.10,.34),(.13,.36)],6,'masonry',.3,x+(i-(pots-1)/2)*.32,y,z1+.12)
        s.smoke=getattr(s,'smoke',[])+[tuple(s.X[-1]@Vector((x,y,z1+.6)))]
    def spike(s,x,y,z,h=.8,r=.09,mat='iron',sh=.35,ball=True): s.lathe([(r*.5,0),(r*1.4,h*.16),(r*.7,h*.28),(0,h)] if ball else [(r,0),(0,h)],5,mat,sh,x,y,z)
    def crenels(s,L,z,w=.55,h=.6,d=.4,gap=.45,mat='masonry',sh=.6,y=.2):
        n=max(2,int(round((L+gap)/(w+gap)))); st=(L-w)/(n-1) if n>1 else 0
        for i in range(n): s.box(-L/2+w/2+i*st,y,z,w,d,h+s.r.uniform(-.05,.05),mat,sh+s.r.uniform(-.1,.1),bev=.05)
    def stairs(s,x,y,z,w,n,mat='planks',sh=.4,rise=.24,run=.28,dirx=1,rail=True,solid=False):
        """straight flight climbing along +x (dirx=1) from the ground to z=n*rise"""
        for i in range(n): X=x+dirx*(i+.5)*run; s.box(X,y,z+(0 if solid else i*rise+rise-.07),run+.04,w,(i+1)*rise if solid else .08,mat,sh+s.r.uniform(-.08,.08))
        if not solid:
            for q in (-1,1): s.beam((x,y+q*w/2,z),(x+dirx*n*run,y+q*w/2,z+n*rise),.08,.2,mat,.25)
        if rail:
            s.beam((x+dirx*.1,y-w/2,z+1.0),(x+dirx*n*run,y-w/2,z+n*rise+.95),.08,None,mat,.25)
            for i in range(0,n+1,3): X=x+dirx*i*run; s.box(X,y-w/2,z+i*rise,.08,.08,1.0,mat,.25)
    def rocks(s,n,w,d,lo=.2,hi=.5,mat='masonry',sh=.4,z=0):
        for _ in range(n): s.box(s.r.uniform(-w,w),s.r.uniform(-d,d),z,s.r.uniform(lo,hi),s.r.uniform(lo,hi*.8),s.r.uniform(lo*.6,hi*.6),mat,sh+s.r.uniform(-.15,.15),rz=s.r.uniform(0,6),rx=s.r.uniform(-.2,.2),bev=.05)
    def skull(s,x,y,z,k=1,horn=0,rx=0):
        with s.at(x,y,z,rx=rx):
            s.lathe([(.04*k,0),(.10*k,.03*k),(.12*k,.12*k),(.15*k,.22*k),(.10*k,.33*k),(.0,.36*k)],7,'plaster',.95)
            for q in (-1,1):
                s.box(q*.055*k,-.13*k,.17*k,.06*k,.04,.06*k,'planks',0)
                if horn: s.beam((q*.12*k,0,.26*k),(q*.42*k,0,.36*k),.08*k,None,'plaster',.75); s.beam((q*.42*k,0,.36*k),(q*.56*k,0,.72*k),.05*k,None,'plaster',.85)
    def banner(s,x,y,z,w=.8,h=2.0,sh=.5):
        s.beam((x-w/2-.12,y-.04,z),(x+w/2+.12,y-.04,z),.07,None,'planks',.2); V=[];F=[];U=[]; n=5
        for i in range(n+1): t=i/n; o=-.06-.07*math.sin(t*5); V+=[(x-w/2,y+o,z-h*t*.93),(x,y+o-.05,z-h*t*(1.0 if i<n else 1.07)),(x+w/2,y+o,z-h*t*.93)]
        for i in range(n):
            for j in (0,1): a=i*3+j; F+=[(a,a+3,a+4,a+1),(a+1,a+4,a+3,a)]
        s.raw(V,F,'cloth',sh)
    # ---- finish
    def lean(s,ax=0,ay=0,sag=0,span=6,z0=2.2,wob=.03,scale=.8):
        """old buildings are never straight: a lean, a sagging ridge and a little waviness"""
        for v in s.V:
            h=max(0,v.z); k=noise.noise_vector(v*scale+Vector((len(s.name),3,7)))*wob*min(1,h/1.0)
            v.x+=ax*h+k.x; v.y+=ay*h+k.y; v.z+=k.z
            if v.z>z0 and sag: v.z-=sag*max(0,1-(v.y/(span/2))**2)*min(1,(v.z-z0)/2)
        return s
def build(b):
    me=bpy.data.meshes.new(b.name); me.from_pydata([v[:] for v in b.V],[],b.F); uv=me.uv_layers.new(name='u'); at=me.attributes.new('m','INT','FACE'); at.data.foreach_set('value',b.M)
    uv.data.foreach_set('uv',[c for f in b.U for p in f for c in p]); o=bpy.data.objects.new(b.name,me); bpy.context.scene.collection.objects.link(o)
    # split long edges so the baked shade has points to live on
    bm=bmesh.new(); bm.from_mesh(me)
    for _ in range(2):
        E=[e for e in bm.edges if e.calc_length()>b.k.get('cut',2.3)]
        if not E: break
        bmesh.ops.subdivide_edges(bm,edges=E,cuts=1,use_grid_fill=True)
    bmesh.ops.triangulate(bm,faces=bm.faces); D=[f for f in bm.faces if f.calc_area()<1e-6 or f.calc_center_median().z<-.03]; bmesh.ops.delete(bm,geom=D,context='FACES'); bm.to_mesh(me); bm.free(); return o
def bake(names,out,soft=0):
    """occlusion per corner, then the packed file: int16 position, int16 uv, int8 normal, uint8 shade, uint8 surface; gzip. Read by TH.read in j113_towns3d.js"""
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=40; w=bpy.data.worlds.new('w'); sc.world=w; w.light_settings.distance=2.4
    man={}; blob=b''; T=0
    gm=bpy.data.meshes.new('g'); gm.from_pydata([(-30,-30,0),(3000,-30,0),(3000,30,0),(-30,30,0)],[],[(0,1,2,3)]); g=bpy.data.objects.new('g',gm); sc.collection.objects.link(g); mt=bpy.data.materials.new('m')
    for i,n in enumerate(names):
        b=MODELS[n]; o=build(b); o.location=(i*40,0,0); me=o.data; me.materials.append(mt); ca=me.color_attributes.new('ao','FLOAT_COLOR','CORNER'); me.color_attributes.active_color=ca
        for x in sc.collection.objects: x.select_set(False)
        o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.context.view_layer.update(); bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
        L=len(me.loops); ao=np.empty(L*4,'f'); me.color_attributes['ao'].data.foreach_get('color',ao); ao=ao.reshape(-1,4)[:,0]; lv=np.empty(L,'i'); me.loops.foreach_get('vertex_index',lv); co=np.empty(len(me.vertices)*3,'f'); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)[lv]
        uv=np.empty(L*2,'f'); me.uv_layers['u'].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); fn=np.empty(len(me.polygons)*3,'f'); me.polygons.foreach_get('normal',fn); fn=np.repeat(fn.reshape(-1,3),3,0); mi=np.empty(len(me.polygons),'i'); me.attributes['m'].data.foreach_get('value',mi); mi=np.repeat(mi,3)
        if soft:
            by={}; fs=fn.copy(); tri=np.empty(len(me.polygons),'f'); me.polygons.foreach_get('area',tri); wt=np.repeat(tri,3)
            for j,k in enumerate(map(tuple,np.round(co*500).astype(int))): by.setdefault(k,[]).append(j)
            for L_ in by.values(): A=fn[L_]; W=((A@A.T>soft)*wt[L_])@A; fs[L_]=W/np.maximum(np.linalg.norm(W,axis=1,keepdims=True),1e-9)
            fn=fs
        ci=np.flatnonzero(mi//16==MAT['cloth'])  # cloth is lit as one soft sheet: normals averaged over faces that meet and look the same way
        if len(ci):
            by={}
            for j,k in zip(ci,map(tuple,np.round(co[ci]*200).astype(int))): by.setdefault(k,[]).append(j)
            fs=fn.copy()
            for L_ in by.values(): ao[L_]=ao[L_].max()  # both sides of the sheet lie in one plane, so the bake shades some triangles black
            for L_ in by.values():
                A=fn[L_]; W=(A@A.T>.2)@A; fs[L_]=W/np.maximum(np.linalg.norm(W,axis=1,keepdims=True),1e-6)
            fn=fs
            co=co.copy(); co[ci]+=fn[ci]*.02  # and the sides are drawn 4 cm apart, or each would throw its shadow on the other
        s=np.zeros(len(me.vertices)); c=np.zeros(len(me.vertices)); np.add.at(s,lv,ao); np.add.at(c,lv,1); av=(s/np.maximum(c,1))[lv]*.35+ao*.65
        gr=np.clip(co[:,2]/.9,0,1)*.3+.7; v=np.clip((.20+.85*av)*gr,0,1); o_=np.floor(uv.reshape(-1,3,2).min(1)); uv=uv-np.repeat(o_,3,0)
        P=np.stack([co[:,0],co[:,2],-co[:,1]],1); N=np.stack([fn[:,0],fn[:,2],-fn[:,1]],1); 
        rec=np.concatenate([np.round(P*PQ),np.round(np.clip(uv,-15,15)*512),np.round(N*31),np.round(v*31)[:,None]*8,mi[:,None]],1).astype(np.int32); u,first,inv=np.unique(rec,axis=0,return_index=True,return_inverse=True); od=np.argsort(first); rk=np.empty_like(od); rk[od]=np.arange(len(od)); u=u[od]; inv=rk[inv.reshape(-1)]
        # every channel as differences, low bytes and high bytes apart: that is what makes gzip bite
        def planes(x): d=np.diff(np.concatenate([[0],x])).astype('<i2').view('u1').reshape(-1,2); return d[:,0].tobytes()+d[:,1].tobytes()
        q=b''.join(planes(u[:,k]) for k in range(5))+b''.join(u[:,k].astype('i1').tobytes() for k in (5,6,7))+u[:,8].astype('u1').tobytes()+u[:,9].astype('u1').tobytes()+planes(inv); assert len(u)<32000,n
        man[n]=dict(o=len(blob),n=len(u),i=len(inv),f=[round(x,2) for x in b.foot],h=round(float(P[:,1].max()),2)); 
        if getattr(b,'smoke',None): man[n]['c']=[[round(p[0],2),round(p[2],2),round(-p[1],2)] for p in b.smoke]
        if getattr(b,'mark',None) is not None: man[n]['y']=b.mark
        blob+=q; T+=len(inv)//3; print(f'{n:14} tris {len(inv)//3:5} verts {len(u):5}  {b.foot} h {man[n]["h"]}',flush=True)
    head=json.dumps(man,separators=(',',':')).encode(); head+=b' '*(-(len(head)+4)%4); z=gzip.compress(struct.pack('<I',len(head))+head+blob,9,mtime=0); open(out,'wb').write(z); print('models',len(man),'tris',T,'raw',len(blob),'gzip',len(z))
    return man
