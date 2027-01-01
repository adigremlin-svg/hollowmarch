"""v139 character kit: shapes for armour, clothes and gear, fitted on a figure and baked with it into one picture.
Work space: 1 unit = 1/20 of the raw model (a person is about 19 units tall), Z up, the figure looks to -Y."""
import bpy, bmesh, math, random, sys, os, json
import numpy as np
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(HERE,'..','..','gothic','blender'))
import lib
U=20.0; R=random.Random(7)
C=dict(steel=((.13,.14,.165),(.95,.93,.88),.7,.40),dark=((.075,.075,.088),(.55,.52,.50),.75,.42),black=((.030,.028,.033),(.42,.36,.33),.7,.42),gold=((.50,.27,.07),(1,.80,.42),.8,.36),bronze=((.26,.145,.06),(.85,.58,.28),.8,.42),copper=((.33,.13,.07),(.95,.55,.35),.8,.42),rust=((.20,.085,.04),(.60,.42,.30),.5,.6),
 salt=((.50,.55,.60),(.95,.97,1),.15,.5),ice=((.22,.42,.60),(.90,.97,1),.2,.3),sea=((.05,.20,.24),(.45,.80,.78),.5,.45),coral=((.46,.085,.06),(.95,.42,.32),0,.6),blood=((.26,.018,.014),(.75,.20,.12),.4,.5),
 leather=((.15,.070,.032),(.46,.28,.15),0,.6),hide=((.26,.15,.075),(.55,.38,.22),0,.7),bleather=((.045,.034,.030),(.26,.20,.16),0,.6),cloth=((.22,.19,.155),(.46,.41,.34),0,.9),red=((.25,.022,.018),(.55,.13,.09),0,.85),crimson=((.13,.012,.014),(.42,.08,.07),0,.85),
 green=((.050,.11,.048),(.20,.32,.15),0,.85),olive=((.10,.105,.045),(.32,.32,.16),0,.85),blue=((.035,.06,.16),(.18,.27,.48),0,.85),teal=((.020,.13,.14),(.16,.42,.42),0,.85),violet=((.11,.035,.17),(.36,.18,.48),0,.85),ash=((.12,.115,.12),(.38,.37,.38),0,.9),white=((.52,.49,.44),(.85,.83,.78),0,.85),snow=((.60,.64,.70),(.95,.97,1),0,.8),
 plum=((.075,.050,.085),(.34,.27,.36),0,.85),swamp=((.060,.058,.040),(.28,.27,.19),0,.9),
 bone=((.47,.37,.24),(.92,.84,.66),0,.6),fur=((.16,.115,.075),(.50,.40,.28),0,1),gfur=((.20,.19,.18),(.62,.60,.56),0,1),wfur=((.50,.49,.47),(.95,.94,.92),0,1),bfur=((.040,.034,.032),(.22,.19,.17),0,1),hair=((.035,.045,.075),(.16,.20,.30),0,.6),grey=((.34,.33,.32),(.75,.74,.72),0,.8),
 wood=((.15,.075,.034),(.42,.26,.13),0,.7),ashwood=((.30,.22,.14),(.60,.48,.33),0,.7),bwood=((.05,.036,.03),(.24,.17,.12),0,.65),stone=((.17,.16,.155),(.46,.43,.40),0,.9),parch=((.50,.38,.21),(.78,.65,.42),0,.9),skin=((.42,.23,.15),(.70,.45,.32),0,.7),hole=((.008,.007,.007),(.02,.018,.016),0,1))
HEX=dict(red='ff2a18',fire='ff6a18',gold='ffc040',cyan='58d8ff',ice='a8e8ff',green='7dff58',violet='b868ff',white='fff4dc',blue='3a78ff')
def rgb(h): return tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))
_M={}
SC=1.0
def K(n):
    """material by name; '*fire' glows (also in the emission picture)"""
    if not isinstance(n,str): return n
    if n in _M:
        try: _M[n].name; return _M[n]
        except ReferenceError: pass
    if n[0]=='*':
        h=HEX.get(n[1:],n[1:]); m=bpy.data.materials.new('glow_'+n[1:]); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; c=rgb(h); b.inputs['Base Color'].default_value=(*c,1); b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=.8; m['glow']=list(c)
    else:
        b,e,me,r=C[n]; f=me<.1; m=lib.mat(n,b,e,metal=me,rough=r,scale=(1.0 if f else .8)*SC,bump=.4 if f else .2,fine=.5 if f else .15,wear=.55 if f else .8,radius=(.10 if f else .13)/SC,grime=.5 if f else .68)
    _M[n]=m; return m
# ---------------------------------------------------------------- the list of parts
PARTS=[]; X=[Matrix.Identity(4)]; BONE=['body']
class at:
    """with at(x,y,z,rz=..): shapes inside are placed there"""
    def __init__(self,x=0,y=0,z=0,rz=0,rx=0,ry=0,s=1,m=None):
        sc=Matrix.Diagonal((*(s if isinstance(s,(tuple,list)) else (s,)*3),1)); self.m=m or Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X')@sc
    def __enter__(s): X.append(X[-1]@s.m)
    def __exit__(s,*a): X.pop()
class on:
    """with on('Head'): shapes inside follow that bone ('body': the weights of the closest skin; a dict: a fixed blend)"""
    def __init__(s,b): s.b=b
    def __enter__(s): BONE.append(s.b)
    def __exit__(s,*a): BONE.pop()
def mesh(v,f,m,smooth=.7,thick=0,fix=True,bev=0):
    me=bpy.data.meshes.new('p'); me.from_pydata([tuple(X[-1]@Vector(p)) for p in v],[],f); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4)
    if thick: 
        bm.normal_update(); g=bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=thick)
    if fix: bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if bev: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>.6],offset=bev,segments=1,affect='EDGES')
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=bool(smooth)
    if smooth: me.set_sharp_from_angle(angle=smooth)
    o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o); me.materials.append(K(m)); PARTS.append((o,BONE[-1])); return o
def grid(fn,nu,nv,m,wrap=False,thick=0,smooth=.8,fix=True):
    """a sheet fn(u,v), u and v in 0..1"""
    w=nu if wrap else nu+1; v=[fn(i/nu,j/nv) for j in range(nv+1) for i in range(w)]
    f=[(j*w+i,j*w+(i+1)%w,(j+1)*w+(i+1)%w,(j+1)*w+i) for j in range(nv) for i in range(nu)]; return mesh(v,f,m,smooth,thick,fix)
def lathe(P,m,seg=14,sx=1,sy=1,a0=0,a1=math.tau,thick=0,smooth=.8,warp=None,cap=False):
    """profile (radius, z) turned around Z; a=0 is the front (-Y)"""
    full=abs(a1-a0-math.tau)<1e-6; n=len(P)-1
    def fn(u,v):
        a=a0+(a1-a0)*u; r,z=P[round(v*n)]; p=Vector((r*sx*math.sin(a),-r*sy*math.cos(a),z)); return warp(p,a,v) if warp else p
    o=grid(fn,seg,n,m,full,thick,smooth); return o
def tube(P,r,m,n=6,radii=None,cap=True,cyc=False,smooth=1.2,flat=1):
    P=[Vector(p) for p in P]; k=len(P); v=[];f=[]; q=None
    for i,p in enumerate(P):
        t=(P[(i+1)%k]-P[i-1]) if cyc else (P[min(k-1,i+1)]-P[max(0,i-1)]); t.normalize()
        a=(q-t*q.dot(t)) if q else t.orthogonal()
        if a.length<1e-5: a=t.orthogonal()
        a.normalize(); q=a; b=t.cross(a); rr=r*(radii[i] if radii else 1); v+=[p+(a*math.cos(j/n*math.tau)+b*math.sin(j/n*math.tau)*flat)*rr for j in range(n)]
    for i in range(k if cyc else k-1): f+=[(i*n+j,i*n+(j+1)%n,((i+1)%k)*n+(j+1)%n,((i+1)%k)*n+j) for j in range(n)]
    if cap and not cyc: f+=[tuple(range(n)),tuple(range((k-1)*n,k*n))]
    return mesh(v,f,m,smooth)
def curve(P,n=8):
    """smooth points through P"""
    P=[Vector(p) for p in P]; out=[]; k=len(P)-1
    for i in range(k):
        a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(k,i+2)]
        for j in range(n): t=j/n; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out+[P[-1]]
def horn(P,r,m,n=6,seg=3,tip=.04,ridges=0):
    Q=curve(P,seg); k=len(Q)-1; return tube(Q,r,m,n,[max(tip,(1-i/k)**.75)*(1+(ridges if i%2 else 0)) for i in range(k+1)])
def ball(x,y,z,r,m,sx=1,sy=1,sz=1,seg=10,rings=6):
    with at(x,y,z): return grid(lambda u,v:(r*sx*math.sin(v*math.pi)*math.cos(u*math.tau),r*sy*math.sin(v*math.pi)*math.sin(u*math.tau),r*sz*math.cos(v*math.pi)),seg,rings,m,True,smooth=2)
def box(x,y,z,w,d,h,m,bev=.08,tp=1,**k):
    a,c=w/2,d/2; v=[(-a,-c,-h/2),(a,-c,-h/2),(a,c,-h/2),(-a,c,-h/2),(-a*tp,-c*tp,h/2),(a*tp,-c*tp,h/2),(a*tp,c*tp,h/2),(-a*tp,c*tp,h/2)]
    with at(x,y,z,**k): return mesh(v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,.5,0,True,bev)
def plate(P,t,m,bev=.06,bend=0,smooth=.5):
    """outline (x,z) as a plate facing -Y, t thick; bend curls its sides back"""
    n=len(P); b=lambda x:bend*x*x; v=[(x,b(x)-t/2,z) for x,z in P]+[(x,b(x)+t/2,z) for x,z in P]; cx=sum(p[0] for p in P)/n; cz=sum(p[1] for p in P)/n
    v+=[(cx,b(cx)-t/2,cz),(cx,b(cx)+t/2,cz)]; f=[(i,(i+1)%n,2*n) for i in range(n)]+[((i+1)%n+n,i+n,2*n+1) for i in range(n)]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]; return mesh(v,f,m,smooth,0,True,bev)
def mir(P): return P+[(-x,y) for x,y in P[::-1] if abs(x)>1e-6]
def blade(S,m):
    """(x, z, half width, half thickness): diamond section from guard to point, lying in XZ"""
    v=[];f=[]; n=len(S)
    for x,z,w,t in S: v+=[(x-w,0,z),(x,-t,z),(x+w,0,z),(x,t,z)]
    for i in range(n-1): f+=[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for j in range(4)]
    return mesh(v,f+[(0,1,2,3),tuple(range(n*4-4,n*4))],m,.35)
def gem(x,y,z,r,m,sx=1,sz=1,rx=0,rz=0):
    with at(x,y,z,rx=rx,rz=rz): return grid(lambda u,v:(r*sx*[0,.62,1,.9][round(v*3)]*math.cos(u*math.tau),-r*[.62,.55,.12,-.2][round(v*3)],r*sz*[0,.62,1,.9][round(v*3)]*math.sin(u*math.tau)),8,3,m,True,smooth=.3)
def skull(x,y,z,s,m='bone',eye='hole',jaw=True,rz=0,rx=0):
    with at(x,y,z,rz=rz,rx=rx,s=s):
        ball(0,.25,.25,1,m,.92,1.08,.95,10,7); 
        mesh([(-.62,-.55,-.1),(.62,-.55,-.1),(.5,-.85,-.55),(-.5,-.85,-.55),(-.42,-.82,-.85),(.42,-.82,-.85),(-.7,.3,-.2),(.7,.3,-.2),(-.45,.2,-.75),(.45,.2,-.75)],[(0,1,2,3),(3,2,5,4),(1,7,9,5,2),(0,3,4,8,6),(4,5,9,8)],m,.6)
        for q in (-1,1): ball(q*.36,-.68,.08,.27,eye,1,.6,1,7,4)
        mesh([(-.11,-.90,-.32),(.11,-.90,-.32),(0,-.86,-.08),(0,-.7,-.2)],[(0,1,2),(0,3,1),(1,3,2),(0,2,3)],'hole',0)
        if jaw: plate([(-.42,-.92),(.42,-.92),(.34,-1.25),(-.34,-1.25)],.5,m,.05).data.transform(Matrix.Identity(4))
def chain(P,r,m,step=.45):
    Q=curve(P,10); L=[0]
    for a,b in zip(Q,Q[1:]): L.append(L[-1]+(b-a).length)
    n=max(1,int(L[-1]/step)); j=0
    for i in range(n):
        t=(i+.5)*L[-1]/n
        while L[j+1]<t: j+=1
        p=Q[j].lerp(Q[j+1],(t-L[j])/max(1e-6,L[j+1]-L[j])); d=(Q[j+1]-Q[j]).normalized(); a=d.orthogonal().normalized(); b=d.cross(a)
        if i%2: a=b
        tube([p+d*r*1.5*math.cos(k/6*math.tau)+a*r*math.sin(k/6*math.tau) for k in range(6)],r*.33,m,3,cyc=True)
# ---------------------------------------------------------------- shapes that lie on the figure
class Fit:
    """the figure as a surface that clothes are laid on"""
    def __init__(s,V,F): s.t=BVHTree.FromPolygons([Vector(v) for v in V],[list(f) for f in F])
    def r(s,a,z,cx=0,cy=0,far=12):
        d=Vector((math.sin(a),-math.cos(a),0)); o=Vector((cx,cy,z))+d*far; h=s.t.ray_cast(o,-d,far); return (far-h[3]) if h[0] else 0
    def near(s,p): return s.t.find_nearest(Vector(p))
    def sheet(s,m,prof,seg=18,a0=-math.pi,a1=math.pi,cx=0,cy=0,off=.25,sm=3,thick=.12,warp=None,sx=1):
        """prof: (z, least radius) from top to bottom, never inside the body; radii are smoothed, the lower rows never narrower than gravity allows"""
        full=abs(a1-a0-math.tau)<1e-6; n=seg if full else seg+1; A=[a0+(a1-a0)*i/seg for i in range(n)]; G=[]
        for z,r0 in prof: G.append([max(r0*math.hypot(math.sin(a)*sx,math.cos(a)),s.r(a,z,cx,cy)+off) for a in A])
        for _ in range(sm): G=[[max(g[i],(g[(i-1)%n if full else max(0,i-1)]+g[i]+g[(i+1)%n if full else min(n-1,i+1)])/3) for i in range(n)] for g in G]
        def fn(u,v):
            i=round(u*seg)%n if full else round(u*seg); j=round(v*(len(prof)-1)); a=a0+(a1-a0)*u; r=G[j][i]; p=Vector((cx+r*math.sin(a),cy-r*math.cos(a),prof[j][0])); return warp(p,a,u,v) if warp else p
        return grid(fn,seg,len(prof)-1,m,full,thick,1.0),fn
def fur(pts,m,l=.9,r=.34,down=.5,jit=.35,n=4):
    """tufts on (point, outward normal) pairs"""
    for p,d in pts:
        p=Vector(p); d=Vector(d).normalized(); e=(d+Vector((R.uniform(-jit,jit),R.uniform(-jit,jit),R.uniform(-jit,jit)-down))).normalized(); L=l*R.uniform(.7,1.25); c=p+d*L*.35+e*L*.25
        tube([p-d*r*.5,c,p+d*L*.3+e*L],r,m,n,[1,.85,.05],cap=False,smooth=2)
def tatters(top,drop,m,w=.5,cut=.35,thick=.07,seg=3,sway=.12):
    """torn strips hanging from the line of points top; drop: length, a number or a function of 0..1"""
    n=len(top)-1
    for i in range(n):
        a,b=Vector(top[i]),Vector(top[i+1]); t=i/max(1,n-1); L=(drop(t) if callable(drop) else drop)*R.uniform(1-cut,1+cut*.5); o=(b-a).cross(Vector((0,0,1))); o=o.normalized() if o.length>1e-5 else Vector((0,-1,0)); s=R.uniform(-sway,sway)*L
        v=[];f=[]
        for j in range(seg+1):
            q=j/seg; k=1-.75*q**2.2; c=(a+b)/2+Vector((0,0,-L*q))+(b-a)*s*q*q+o*(.10*L*math.sin(q*3+i)*.5+.02*L*q); h=(b-a)*.54*k; v+=[c-h,c+h]
        v.append((a+b)/2+Vector((0,0,-L*1.12))+(b-a)*s*1.2)
        f=[(2*j,2*j+1,2*j+3,2*j+2) for j in range(seg)]+[(2*seg,2*seg+1,2*seg+2)]; mesh(v,f,m,1.5,thick)
