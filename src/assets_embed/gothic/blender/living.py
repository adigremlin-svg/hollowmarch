"""v144: what was still drawn by code: fire, lava, sea, ice, danger marks, stains, beams, the blood orb, the map.
python living.py NAME [first last] -> /tmp/work/liv/NAME*.png ; living_pack.py OUT writes the game files"""
import bpy, sys, os, math, random, numpy as np
from mathutils import Vector
OUT='/tmp/work/liv'; os.makedirs(OUT,exist_ok=True); tau=math.tau; pi=math.pi
# ---- shader maths written like ordinary maths
class E:
    def __init__(s,nt,o): s.nt=nt; s.o=o
    def _(s,op,b=None,c=None,a=None):
        n=s.nt.nodes.new('ShaderNodeMath'); n.operation=op
        for i,v in enumerate((s if a is None else a,b,c)):
            if v is None: continue
            if isinstance(v,E): s.nt.links.new(v.o,n.inputs[i])
            else: n.inputs[i].default_value=v
        return E(s.nt,n.outputs[0])
    def __add__(s,b): return s._('ADD',b)
    __radd__=__add__
    def __mul__(s,b): return s._('MULTIPLY',b)
    __rmul__=__mul__
    def __sub__(s,b): return s._('SUBTRACT',b)
    def __rsub__(s,b): return s._('SUBTRACT',s,a=b)
    def __truediv__(s,b): return s._('DIVIDE',b)
    def __pow__(s,b): return s._('POWER',b)
    def abs(s): return s._('ABSOLUTE')
    def sin(s): return s._('SINE')
    def cos(s): return s._('COSINE')
    def sqrt(s): return s._('SQRT')
    def max(s,b): return s._('MAXIMUM',b)
    def min(s,b): return s._('MINIMUM',b)
    def map(s,a,b,c=0,d=1):
        n=s.nt.nodes.new('ShaderNodeMapRange'); s.nt.links.new(s.o,n.inputs[0]); [setattr(n.inputs[i+1],'default_value',v) for i,v in enumerate((a,b,c,d))]; return E(s.nt,n.outputs[0])
    def ramp(s,*st):
        n=s.nt.nodes.new('ShaderNodeValToRGB'); s.nt.links.new(s.o,n.inputs[0]); e=n.color_ramp.elements; e[0].position=st[0][0]; e[0].color=(*st[0][1],1); e[1].position=st[-1][0]; e[1].color=(*st[-1][1],1)
        for p,c in st[1:-1]: q=e.new(p); q.color=(*c,1)
        return n.outputs[0]
class NT:
    def __init__(s,name='m'): s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.nt=s.m.node_tree; s.nt.nodes.clear(); s.out=s.nt.nodes.new('ShaderNodeOutputMaterial'); g=s.nt.nodes.new('ShaderNodeNewGeometry'); p=s.nt.nodes.new('ShaderNodeSeparateXYZ'); s.L=s.nt.links.new; s.L(g.outputs['Position'],p.inputs[0]); s.x,s.y,s.z=(E(s.nt,p.outputs[i]) for i in range(3))
    def vec(s,x,y,z=0):
        n=s.nt.nodes.new('ShaderNodeCombineXYZ')
        for i,v in enumerate((x,y,z)):
            if isinstance(v,E): s.L(v.o,n.inputs[i])
            else: n.inputs[i].default_value=v
        return n.outputs[0]
    def noise(s,v,w=0,scale=3,detail=4,rough=.55,dist=0):
        n=s.nt.nodes.new('ShaderNodeTexNoise'); n.noise_dimensions='4D'; s.L(v,n.inputs['Vector'])
        for k,q in (('W',w),('Scale',scale),('Detail',detail),('Roughness',rough),('Distortion',dist)):
            if isinstance(q,E): s.L(q.o,n.inputs[k])
            else: n.inputs[k].default_value=q
        return E(s.nt,n.outputs[0])
    def add(s,col,k=1):  # light only, adds up over the sheets
        e=s.nt.nodes.new('ShaderNodeEmission'); s.L(col,e.inputs[0]); t=s.nt.nodes.new('ShaderNodeBsdfTransparent'); a=s.nt.nodes.new('ShaderNodeAddShader'); s.L(e.outputs[0],a.inputs[0]); s.L(t.outputs[0],a.inputs[1]); s.L(a.outputs[0],s.out.inputs[0])
        if isinstance(k,E): s.L(k.o,e.inputs[1])
        else: e.inputs[1].default_value=k
        return s.m
    def bsdf(s,col=None,**k):
        b=s.nt.nodes.new('ShaderNodeBsdfPrincipled'); s.L(b.outputs[0],s.out.inputs[0])
        if col is not None: s.L(col,b.inputs['Base Color']) if not isinstance(col,tuple) else setattr(b.inputs['Base Color'],'default_value',(*col,1))
        for q,v in k.items():
            i=b.inputs[q.replace('_',' ')]
            if isinstance(v,E): s.L(v.o,i)
            elif isinstance(v,bpy.types.NodeSocket): s.L(v,i)
            else: i.default_value=v
        s.b=b; return s.m
    def bump(s,h,st=.5,d=.05): n=s.nt.nodes.new('ShaderNodeBump'); s.L(h.o,n.inputs['Height']); n.inputs['Strength'].default_value=st; n.inputs['Distance'].default_value=d; s.L(n.outputs[0],s.b.inputs['Normal'])
def scene(w,h,px,spp=16,cx=0,cy=0,view='Standard',clear=True,world=(1,1,1),ws=0,rgb=False,denoise=False):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; r=sc.render; r.engine='CYCLES'; sc.cycles.samples=spp; sc.cycles.use_denoising=denoise; sc.cycles.max_bounces=3; sc.cycles.transparent_max_bounces=40; r.resolution_x=round(w*px); r.resolution_y=round(h*px); r.film_transparent=clear; r.image_settings.color_mode='RGB' if rgb else 'RGBA'; sc.view_settings.view_transform=view
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=max(w,h); o=bpy.data.objects.new('c',c); o.location=(cx,cy,30); sc.collection.objects.link(o); sc.camera=o; W=bpy.data.worlds.new('w'); sc.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background'].inputs; b[0].default_value=(*world,1); b[1].default_value=ws; return sc
def sun(d,e,c=(1,1,1),a=.15): l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=c; l.angle=a; o=bpy.data.objects.new('s',l); o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler(); bpy.context.collection.objects.link(o)
def sheet(x0,y0,x1,y1,z,m): me=bpy.data.meshes.new('p'); me.from_pydata([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[],[(0,1,2,3)]); me.materials.append(m); o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o); return o
def solid(V,F,m,smooth=False):
    me=bpy.data.meshes.new('s'); me.from_pydata([tuple(v) for v in V],[],[tuple(f) for f in F]); me.materials.append(m); [setattr(p,'use_smooth',smooth) for p in me.polygons]; o=bpy.data.objects.new('s',me); bpy.context.collection.objects.link(o); return o
def save(n): bpy.context.scene.render.filepath=f'{OUT}/{n}.png'; bpy.ops.render.render(write_still=True)
S=3.0
# ---- fire: five thin sheets through one rising cloud, 22 pictures of which the last six melt into the first
def flame(a=0,b=22):
    for f in range(a,b):
        sc=scene(1.2,2.4,80,6,0,1.1,rgb=True,clear=False); t=f/16
        for q in range(5):
            m=NT(); d=(q-2)*.16; up=m.y*.9-t*1.75  # one turn of the loop climbs 1.75 units of cloud
            wob=(m.noise(m.vec(m.x*.9,up,d),t*.5,1.7,2)-.5)*(m.y*.62+.03)*1.25; lick=m.noise(m.vec(m.x*1.9,up*1.15,d*2),t*.9+3,2.3,4,.6)
            X=m.x+wob; h=m.y/2.05; w=((h+.07).max(0)**.5)*((1-h).max(0)**1.6)*1.02*math.sqrt(1-(d/.5)**2); e=1-X.abs()/(w+.03); e=(e.max(-.6)+(lick-.5)*(.45+h*1.9)-h*.22)*h.map(.72,1,1,0)
            core=e.map(.0,.95); foot=m.y.map(-.06,.14)
            sheet(-.7,-.2,.7,2.4,d,m.add(core.ramp((0,(0,0,0)),(.12,(.10,.006,0)),(.34,(.75,.095,.004)),(.62,(1,.36,.035)),(.86,(1,.66,.18)),(1,(1,.86,.5))),foot*.42))
        save(f'flame_{f:02d}')
# ---- liquids, seamless 3 m squares
def ground(): sys.argv=['x']; exec(open(os.path.dirname(os.path.abspath(__file__))+'/ground_tex.py').read().split("\nif __name__")[0].replace('__file__',repr(os.path.abspath(__file__))),globals())
def lava():
    ground(); sc=globals()['scene'](); r=random.Random(5); sc.render.resolution_x=sc.render.resolution_y=768; sc.cycles.samples=24; sc.cycles.use_denoising=True
    sc.world.node_tree.nodes['Background'].inputs[1].default_value=.35
    m=bpy.data.materials.new('l'); m.use_nodes=True; T=m.node_tree; b=T.nodes['Principled BSDF']; n=torus(T.nodes,T.links,1.1,7,.62); q=T.nodes.new('ShaderNodeValToRGB'); e=q.color_ramp.elements; e[0].position=.30; e[0].color=(.34,.018,.001,1); e[1].position=.72; e[1].color=(1,.62,.12,1); c=e.new(.46); c.color=(.85,.085,.004,1); c=e.new(.58); c.color=(1,.24,.015,1)
    T.links.new(n,q.inputs[0]); T.links.new(q.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.0; b.inputs['Base Color'].default_value=(0,0,0,1)
    h=noise(256,1,10,3); relief(h,m,-.05,.10)
    # cooled skin: broken plates drift on it, thick in some places and torn open in others
    w=noise(128,1,4,9); I=[];J=[]
    for p in cells(r,8,8,.5):
        c=p.mean(0); k=at(w,c[0]%S,c[1]%S)
        if k<.40: continue
        q=soft(rough(inset(p,.03+.09*max(0,.62-k)*3+r.uniform(0,.02)),r,.03),1); I.append(stone(q,r.uniform(.05,.10),r,.06,.14))
        if r.random()<.6: t=c+(q-c)*r.uniform(.35,.6)+np.array([r.uniform(-.04,.04),r.uniform(-.04,.04)]); J.append(stone(rough(t,r,.02),r.uniform(.10,.15),r,.045,.22,0))
    for p in cells(r,17,17,.5,.62): J.append(stone(rough(inset(p,r.uniform(.03,.06)),r,.01),r.uniform(.045,.075),r,.03,.3))
    s=mat((.010,.008,.008),(.085,.060,.052),2.4,fine=12,bump=1.2,vary=.45); mesh(I,s,.02,2); mesh(J,s,.010,1); sc.render.filepath=OUT+'/lava.png'; bpy.ops.render.render(write_still=True)
def waves(n=512,seed=3):
    g=globals()['noise']; a=g(n,2,7,seed,1,1.5); b=g(n,5,22,seed+1,1,1.3); c=g(n,18,90,seed+2); rid=lambda x:(1-np.abs(x-.5)*2)**2.2; h=rid(a)*.58+rid(b)*.30+c*.14; return (h-h.min())/(h.max()-h.min())
def sea(kind='col'):
    ground(); sc=globals()['scene'](); h=waves(); sc.render.resolution_x=sc.render.resolution_y=768; sc.cycles.samples=16; sc.cycles.use_denoising=True
    m=NT()
    if kind=='nor':  # the lie of the surface, as the game's lights want it
        g=m.nt.nodes.new('ShaderNodeNewGeometry'); v=m.nt.nodes.new('ShaderNodeVectorMath'); v.operation='MULTIPLY_ADD'; v.inputs[1].default_value=(.5,.5,.5); v.inputs[2].default_value=(.5,.5,.5); m.L(g.outputs['Normal'],v.inputs[0]); e=m.nt.nodes.new('ShaderNodeEmission'); m.L(v.outputs[0],e.inputs[0]); m.L(e.outputs[0],m.out.inputs[0]); sc.view_settings.view_transform='Raw'; sc.cycles.samples=4; sc.cycles.use_denoising=False
        relief(h,m.m,0,.20); sc.render.filepath=OUT+'/sea_n.png'; bpy.ops.render.render(write_still=True); return
    col=m.z.ramp((0,(.004,.020,.032)),(.35,(.012,.070,.088)),(.62,(.045,.19,.20)),(1,(.22,.46,.44))) if 0 else (m.z/.34).ramp((.05,(.006,.026,.040)),(.40,(.014,.075,.095)),(.72,(.04,.17,.185)),(1,(.16,.38,.37)))
    M_=m.bsdf(col,Roughness=.14,Specular_IOR_Level=.8); w=sc.world.node_tree; w.nodes['Background'].inputs[1].default_value=.55; w.nodes['Background'].inputs[0].default_value=(.55,.72,.85,1); relief(h,M_,0,.34)
    # foam: torn lace on the crests
    f=NT(); H=globals()['noise'](512,6,40,21); L=globals()['noise'](512,2,8,22); lace=np.clip((1-np.abs(H-.5)*9),0,1)*np.clip((h-.56)*6,0,1)*np.clip((L-.42)*6,0,1)+np.clip((h-.83)*9,0,1)*.6
    fm=relief(h,NT().bsdf((.85,.93,.93),Roughness=.9),.004,.34); d=np.clip(lace,0,1); n=len(h); e=n//10; i=np.arange(-e,n+e); s=d[np.ix_(i%n,i%n)].reshape(-1)
    bm=fm.data; keep=s>.32; import bmesh; B=bmesh.new(); B.from_mesh(bm); B.faces.ensure_lookup_table(); bmesh.ops.delete(B,geom=[q for q,k in zip(B.faces,keep) if not k],context='FACES'); B.to_mesh(bm); B.free()
    sc.render.filepath=OUT+'/sea.png'; bpy.ops.render.render(write_still=True)
def foam():
    """lace of foam alone, white on nothing: it runs up the beach and breaks round the piers"""
    ground(); sc=globals()['scene'](); N_=512; H=globals()['noise'](N_,5,34,31); H2=globals()['noise'](N_,12,70,32); L=globals()['noise'](N_,1,6,33); d=np.clip(1-np.abs(H-.5)*7.5,0,1)**1.2+.55*np.clip(1-np.abs(H2-.5)*7,0,1); d=np.clip(d*(.55+.9*L),0,1); sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'; sc.cycles.samples=12
    o=relief(d,NT().bsdf((.86,.94,.95),Roughness=.8),0,.05); n=N_; e=n//10; i=np.arange(-e,n+e); s=d[np.ix_(i%n,i%n)].reshape(-1); import bmesh; B=bmesh.new(); B.from_mesh(o.data); B.faces.ensure_lookup_table(); bmesh.ops.delete(B,geom=[q for q,k in zip(B.faces,s>.72) if not k],context='FACES'); B.to_mesh(o.data); B.free(); sc.render.filepath=OUT+'/foam.png'; bpy.ops.render.render(write_still=True)
def ice():
    ground(); sc=globals()['scene'](); r=random.Random(8); sc.render.resolution_x=sc.render.resolution_y=1024; sc.cycles.samples=20; sc.cycles.use_denoising=True; n_=globals()['noise']
    deep=mat((.030,.085,.125),(.16,.31,.39),.8,fine=3.2,bump=.12,vary=.1); b=deep.node_tree.nodes['Principled BSDF'].inputs; b['Roughness'].default_value=.12; b['Specular IOR Level'].default_value=.6; relief(n_(256,1,6,4),deep,-.06,.05)
    # cracks: white veins that run and branch, and bubbles caught on their way up
    I=[]
    def vein(x,y,a,l,w,d):
        P=[(x,y,1)]; k=max(4,int(l/.11))
        for i in range(k): a+=r.uniform(-.32,.32); x+=math.cos(a)*l/k; y+=math.sin(a)*l/k; P.append((x,y,1-.85*(i+1)/k)); (d and r.random()<.22) and vein(x,y,a+r.choice((-1,1))*r.uniform(.5,1.2),l*r.uniform(.25,.5),w*.55,d-1)
        I.extend(strip(P,w,.0,r.random()))
    for _ in range(9): vein(r.uniform(0,S),r.uniform(0,S),r.uniform(0,tau),r.uniform(1.2,2.6),.010,2)
    for _ in range(26): vein(r.uniform(0,S),r.uniform(0,S),r.uniform(0,tau),r.uniform(.2,.7),.004,1)
    mesh(I,mat((.34,.52,.60),(.72,.86,.92),2,fine=9,bump=.3,vary=.25),0)
    pebbles(r,240,mat((.25,.42,.50),(.55,.72,.80),2,bump=.1),-.015,.005,.016,lambda x,y:at(n_(64,1,5,77),x,y)>.55)
    # wind-laid snow
    h=n_(384,1,7,17)*.8+n_(384,8,50,18,1,2)*.2; relief((h-h.min())/(h.max()-h.min()),mat((.50,.57,.65),(.72,.78,.85),1.3,fine=8,bump=.3,vary=.06),-.13,.26); sc.render.filepath=OUT+'/ice.png'; bpy.ops.render.render(write_still=True)
# ---- stains: drops and a pool of thick liquid, seen from above
def stain(kind='blood',seed=1):
    r=random.Random(seed*7+len(kind)); sc=scene(2,2,160,24,ws=.28,world=(.7,.75,.85),denoise=True); sun((-.6,.5,1.2),3.2,(1,.93,.85))
    if kind=='scorch':
        m=NT(); R=(m.x*m.x+m.y*m.y).sqrt(); n=m.noise(m.vec(m.x,m.y,seed),0,5,7,.68); M_=m.bsdf(n.ramp((.3,(.004,.003,.003)),(.62,(.030,.022,.018)),(.8,(.10,.085,.075))),Roughness=.95); m.bump(n,1,.1); V=[];F=[]
        for k in range(46): a=r.uniform(0,tau); l=r.uniform(.35,.93); w=r.uniform(.03,.10); c,s=math.cos(a),math.sin(a); b=len(V); V+=[(-s*w,c*w,k*.0006),(s*w,-c*w,k*.0006),(c*l,s*l,k*.0006)]; F.append((b,b+1,b+2))
        P=[(.40*r.uniform(.8,1.2)*math.cos(i/22*tau),.40*r.uniform(.8,1.2)*math.sin(i/22*tau),.05) for i in range(22)]; b=len(V); V+=P; F.append(tuple(range(b,b+22))); solid(V,F,M_); [solid(*rock(r,(r.gauss(0,.3),r.gauss(0,.3)),r.uniform(.012,.05)),M_) for _ in range(40)]; save(f'scorch_{seed}'); return
    c0,c1=((.020,.0004,.0004),(.15,.003,.003)) if kind=='blood' else ((.010,.032,.003),(.085,.20,.020)); m=NT(); M_=m.bsdf(m.noise(m.vec(m.x,m.y,1),0,4,5).ramp((.35,c0),(.7,c1)),Roughness=.16,Specular_IOR_Level=.6,Coat_Weight=.5); mb=bpy.data.metaballs.new('m'); mb.resolution=mb.render_resolution=.018; mb.threshold=.35; o=bpy.data.objects.new('m',mb); bpy.context.collection.objects.link(o); mb.materials.append(M_); o.scale=(1,1,.11)
    def d(x,y,q): e=mb.elements.new(); e.co=(x,y,0); e.radius=q*1.75
    n=[13,5,8][seed%3]; cx,cy=[(0,0),(-.35,.2),(.1,-.1)][seed%3]
    for _ in range(n): a=r.uniform(0,tau); q=r.uniform(0,.36); d(cx+q*math.cos(a),cy+q*math.sin(a),r.uniform(.07,.21)*(1.15 if seed%3!=1 else .85))
    dr=r.uniform(0,tau)
    for _ in range(30):  # thrown drops with a tail
        a=dr+r.gauss(0,.55) if seed%3==1 else r.uniform(0,tau); q=r.uniform(.34,.90); s=r.uniform(.014,.055)*(1.25-q*.6)
        for k in range(r.choice((1,1,3,4))): d(cx*.8+(q-.045*k)*math.cos(a),cy*.8+(q-.045*k)*math.sin(a),s*(1-.2*k))
    save(f'{kind}_{seed}')
def rock(r,c,k): V=[(c[0]+k*r.uniform(.6,1.1)*x,c[1]+k*r.uniform(.6,1.1)*y,.06+k*z*r.uniform(.7,1.1)) for x,y,z in ((1,0,0),(.3,.95,0),(-.8,.6,0),(-.8,-.6,0),(.3,-.95,0),(0,0,1))]; return V,[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)]
# ---- danger on the ground: a cracked, smouldering floor and a rim of thorns; grey, the game tints them
def tele(kind='disc'):
    r=random.Random(6); sc=scene(2,2,192,20,rgb=True,clear=False,denoise=True)
    if kind=='disc':
        m=NT(); R=(m.x*m.x+m.y*m.y).sqrt(); v=m.nt.nodes.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=4.6; wob=m.noise(m.vec(m.x,m.y,2),0,4,4); m.L(m.vec(m.x+(wob-.5)*.25,m.y+(wob-.5)*.25,0),v.inputs['Vector']); cr=E(m.nt,v.outputs['Distance']).map(.0,.055,1,0); ha=E(m.nt,v.outputs['Distance']).map(.0,.22,1,0); smo=m.noise(m.vec(m.x,m.y,9),0,2.6,7,.62)
        k=(cr**1.5*.75+ha**2*.28)*R.map(.05,.9,.45,1.1)+smo.map(.38,.75)*.34*R.map(0,1,.55,1); edge=R.map(.965,.985,1,0); rim=R.map(.62,.97)**3*.42; w=m.nt.nodes.new('ShaderNodeRGB'); w.outputs[0].default_value=(1,1,1,1); sheet(-1,-1,1,1,0,m.add(w.outputs[0],(k+rim+.07)*edge))
    else:  # the rim: two iron-thin lines, thorns that point inward, and a rune between every pair
        m=NT(); w=m.nt.nodes.new('ShaderNodeRGB'); w.outputs[0].default_value=(1,1,1,1); M_=m.add(w.outputs[0],.95); V=[];F=[]
        def P(q): b=len(V); V.extend((x,y,0) for x,y in q); F.append(tuple(range(b,b+len(q))))
        def arc(R,t,a0=0,a1=tau,n=96):
            for i in range(n): a,b=a0+(a1-a0)*i/n,a0+(a1-a0)*(i+1)/n; P([(R*math.cos(a),R*math.sin(a)),(R*math.cos(b),R*math.sin(b)),((R+t)*math.cos(b),(R+t)*math.sin(b)),((R+t)*math.cos(a),(R+t)*math.sin(a))][::1])
        arc(.925,.030); arc(.885,.008); n=28
        for i in range(n):
            a=i/n*tau; l=.17 if i%2==0 else .085; w_=.045 if i%2==0 else .028; lean=.10; P([(.93*math.cos(a-w_),.93*math.sin(a-w_)),(.93*math.cos(a+w_),.93*math.sin(a+w_)),((.93-l)*math.cos(a+lean),(.93-l)*math.sin(a+lean))])
        solid(V,F,M_)
    save('tele_'+kind)
# ---- a shaft of light with drifting veils; seamless to both sides and upward
def beam():
    sc=scene(2,2,128,8,rgb=True,clear=False)
    for q in range(4):
        m=NT(); u=m.x*pi; v=m.y*pi; n=m.noise(m.vec(u.cos()*.9+q*7,u.sin()*.9,v.cos()*.42),v.sin()*.42,1.5+q*.6,5,.6); s=m.noise(m.vec(u.cos()*3.2+q*3,u.sin()*3.2,0),0,1.4,3); w=m.nt.nodes.new('ShaderNodeRGB'); w.outputs[0].default_value=(1,1,1,1); sheet(-1,-1,1,1,q*.1,m.add(w.outputs[0],(n.map(.44,.74)**1.5*.55+s.map(.48,.78)**2*.5)*.55+.035))
    save('beam')
# ---- the circle under shrines, gates and heroes
def circle():
    r=random.Random(12); sc=scene(2,2,192,16,rgb=True,clear=False,denoise=False); m=NT(); w=m.nt.nodes.new('ShaderNodeRGB'); w.outputs[0].default_value=(1,1,1,1); M_=m.add(w.outputs[0],.95); V=[];F=[]; Q=lambda R,a:(R*math.cos(a),R*math.sin(a))
    def P(q): b=len(V); V.extend((x,y,0) for x,y in q); F.append(tuple(range(b,b+len(q))))
    def arc(R,t,a0=0,a1=tau,n=96,c=(0,0)):
        for i in range(n): a,b=a0+(a1-a0)*i/n,a0+(a1-a0)*(i+1)/n; P([(c[0]+x,c[1]+y) for x,y in (Q(R,a),Q(R,b),Q(R+t,b),Q(R+t,a))])
    def ln(a,b,t): d=math.atan2(b[1]-a[1],b[0]-a[0]); nx,ny=-math.sin(d)*t/2,math.cos(d)*t/2; P([(a[0]-nx,a[1]-ny),(b[0]-nx,b[1]-ny),(b[0]+nx,b[1]+ny),(a[0]+nx,a[1]+ny)])
    arc(.90,.022); arc(.865,.008); arc(.655,.012); arc(.30,.010); arc(.20,.006)
    for i in range(3):  # three pointed arches woven into a star
        for j in range(2): a=i/3*tau+j*pi/3+pi/2; c=Q(.33,a); arc(.322,.011,a-2.1,a+2.1,40,c)
    for i in range(12):
        a=i/12*tau+pi/12; ln(Q(.665,a),Q(.865,a),.008); k=a+pi/12; c=Q(.765,k); co,si=math.cos(k-pi/2),math.sin(k-pi/2); G=r.choice([[(0,-1,0,1),(0,1,.6,.4),(0,.1,.6,-.4)],[(-.5,-1,-.5,1),(.5,-1,.5,1),(-.5,.3,.5,-.3)],[(0,-1,0,1),(-.6,.4,0,1),(.6,.4,0,1)],[(-.5,-1,0,1),(.5,-1,0,1),(-.25,0,.25,0)],[(-.4,1,.4,.3),(.4,.3,-.4,-.3),(-.4,-.3,.4,-1)],[(0,-1,0,1),(-.5,-.4,.5,.4)]])
        for x,y,u,v in G: T=lambda p,q:(c[0]+.062*(p*co-q*si),c[1]+.062*(p*si+q*co)); ln(T(x,y),T(u,v),.014)
    for i in range(6): a=i/6*tau; c=Q(.883,a+pi/12*0); arc(0,.030,0,tau,12,c)
    solid(V,F,M_); save('circle')
# ---- the orb of blood that monsters let fall: dark glass, a slow storm inside, four claws of old gold
def orb(a=0,b=16):
    for f in range(a,b):
        sc=scene(2.2,2.2,64,20,ws=.35,world=(.5,.55,.7),denoise=True); t=f/16*tau; sun((-.7,.9,1),2.6,(1,.92,.8)); sun((.8,-.5,.3),1.0,(1,.35,.2))
        m=NT(); R=(m.x*m.x+m.y*m.y).sqrt(); c,s=math.cos(t),math.sin(t); n=m.noise(m.vec(m.x*1.0,m.y*1.0,c*.45),s*.45,1.7,5,.6,.9); lw=m.nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; fr=E(m.nt,lw.outputs['Facing'])
        M_=m.bsdf((.05,.002,.002),Roughness=.06,Specular_IOR_Level=.7,Coat_Weight=1,Emission_Color=(n+(1-R)*.10).ramp((.30,(.045,.0,.0)),(.50,(.42,.006,.004)),(.64,(1,.06,.02)),(.76,(1,.34,.16))),Emission_Strength=(1-fr*.8)*.72)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=.80); o=bpy.context.object; o.data.materials.append(M_); [setattr(p,'use_smooth',True) for p in o.data.polygons]
        g=NT().bsdf((.42,.25,.09),Metallic=.9,Roughness=.35)
        for i in range(4):
            k=i/4*tau+pi/4; V=[];F=[]; n_=9
            for j in range(n_):
                q=j/(n_-1); el=.0+q*1.02; rr=.86; w=.13*(1-q)**.7+.006; d=Vector((math.cos(k)*math.cos(el),math.sin(k)*math.cos(el),math.sin(el))); sd=Vector((-math.sin(k),math.cos(k),0)); V+=[d*(rr-.03)-sd*w,d*(rr+.07)-sd*w*.3,d*(rr+.07)+sd*w*.3,d*(rr-.03)+sd*w]
                if j: F+=[(4*j-4+i_,4*j-3+i_,4*j+1+i_,4*j+i_) for i_ in range(3)]
            solid(V,F,g)
        bpy.ops.mesh.primitive_torus_add(major_radius=.87,minor_radius=.055,major_segments=48,minor_segments=10); o=bpy.context.object; o.data.materials.append(g); [setattr(p,'use_smooth',True) for p in o.data.polygons]; save(f'orb_{f:02d}')
# ---- the map: worn vellum for the floors one has walked, and enamel tokens for who stands where
def vellum():
    ground(); sc=globals()['scene'](); n_=globals()['noise']; h=n_(384,2,24,51)*.7+n_(384,20,120,52)*.3; sc.cycles.samples=16; m=mat((.19,.115,.055),(.40,.275,.145),1.0,fine=14,bump=.5,vary=.1,spots=(.9,.55,.68,(.15,.085,.04))); relief(h,m,0,.10); r=random.Random(3); I=[]
    for _ in range(26): I.extend(strip(walkline(r,r.uniform(.3,1.2),8,.5),.004,.055,0))
    mesh(I,mat((.07,.04,.02),(.13,.08,.04)),0); sc.render.filepath=OUT+'/vellum.png'; bpy.ops.render.render(write_still=True)
TOK=dict(mon=((.50,.012,.010),None,'iron'),champ=((.03,.16,.62),'star','steel'),uniq=((.62,.30,.02),'crown','gold'),boss=((.42,.004,.004),'skull','gold'),ally=((.05,.36,.06),None,'steel'),npc=((.06,.33,.08),'bust','gold'),pet=((.60,.20,.03),'paw','gold'),party=((.01,.42,.55),'shield','gold'),online=((.10,.17,.60),'shield','steel'),dead=((.05,.05,.05),'skull','iron'),you=((.70,.10,.03),'arrow','gold'))
def marks():
    """one sheet, a token per square"""
    K=list(TOK); n=len(K); sc=scene(2*n,2,80,32,ws=.5,world=(.7,.75,.9),denoise=True); sun((-.7,.8,1.1),3.4,(1,.93,.82)); sun((.8,-.4,.5),.8,(.6,.7,1)); ME={k:NT().bsdf(c,Metallic=.9,Roughness=.32) for k,c in (('gold',(.80,.50,.16)),('steel',(.55,.60,.68)),('iron',(.10,.095,.095)))}
    def poly(P,z0,z1,m,cx):
        k=len(P); V=[(cx+x,y,z) for z in (z0,z1) for x,y in P]; A=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1])); f=list(range(k)); f=f if A>0 else f[::-1]; F=[[q+k for q in f]]+[(a,b,b+k,a+k) for a,b in zip(f,f[1:]+f[:1])]; o=solid(V,F,m); b=o.modifiers.new('b','BEVEL'); b.width=.035; b.segments=2; return o
    circ=lambda x,y,r,r2=None,q=20:[(x+r*math.cos(i/q*tau),y+(r2 or r)*math.sin(i/q*tau)) for i in range(q)]
    for i,k in enumerate(K):
        col,em,me=TOK[k]; cx=-n+1+2*i; en=NT().bsdf(col,Roughness=.18,Coat_Weight=1,Emission_Color=(*col,1),Emission_Strength=.55); lt=NT().bsdf((.95,.88,.74),Roughness=.4,Emission_Color=(.95,.88,.74,1),Emission_Strength=.35)
        if k=='you':  # an arrowhead that shows where you look
            A=[(0,.96),(.66,-.74),(0,-.36),(-.66,-.74)]; poly([(x*1.0,y) for x,y in A],0,.16,ME['gold'],cx); poly([(x*.66,y*.66-.02) for x,y in A],.1,.34,en,cx); continue
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=16,radius=.74,location=(cx,0,0)); o=bpy.context.object; o.scale=(1,1,.42); o.data.materials.append(en); [setattr(p,'use_smooth',True) for p in o.data.polygons]
        bpy.ops.mesh.primitive_torus_add(major_radius=.78,minor_radius=.15,major_segments=40,minor_segments=10,location=(cx,0,.02)); o=bpy.context.object; o.data.materials.append(ME[me]); [setattr(p,'use_smooth',True) for p in o.data.polygons]
        z0,z1=.1,.40
        if em=='star': poly([((.52 if j%2==0 else .17)*math.cos(j/8*tau+pi/2),(.52 if j%2==0 else .17)*math.sin(j/8*tau+pi/2)) for j in range(8)],z0,z1,lt,cx)
        if em=='crown': poly([(-.44,-.30),(.44,-.30),(.50,.30),(.22,.02),(0,.44),(-.22,.02),(-.50,.30)],z0,z1,lt,cx)
        if em=='shield': poly([(-.38,.40),(.38,.40),(.38,.02),(.22,-.30),(0,-.48),(-.22,-.30),(-.38,.02)],z0,z1,lt,cx)
        if em=='bust': poly(circ(0,.20,.21),z0,z1,lt,cx); poly([(-.38,-.42),(.38,-.42),(.30,-.14),(.12,-.04),(-.12,-.04),(-.30,-.14)],z0,z1,lt,cx)
        if em=='paw': poly(circ(0,-.16,.26,.21),z0,z1,lt,cx); [poly(circ(x,y,.105,.13,14),z0,z1,lt,cx) for x,y in ((-.36,.10),(-.14,.32),(.14,.32),(.36,.10))]
        if em=='skull':
            bl=NT().bsdf((.01,.005,.005),Roughness=.9); poly([(-.30,-.02),(-.34,.18),(-.20,.38),(0,.44),(.20,.38),(.34,.18),(.30,-.02),(.18,-.14),(.17,-.40),(-.17,-.40),(-.18,-.14)],z0,z1+.04,lt,cx); [poly(circ(q*.145,.10,.095,.11,12),z1,z1+.07,bl,cx) for q in (1,-1)]; [poly([(x-.018,-.40),(x+.018,-.40),(x+.018,-.24),(x-.018,-.24)],z1,z1+.07,bl,cx) for x in (-.07,.07)]
            if k=='boss': [poly([(q*.24,.30),(q*.50,.44),(q*.60,.86),(q*.70,.38),(q*.34,.12)][::q],z0,z1,ME['gold'],cx) for q in (1,-1)]
    save('marks')
if __name__=='__main__':
    n,*a=sys.argv[1:]; globals()[n](*[int(x) if x.isdigit() else x for x in a]); print('OK',n)
