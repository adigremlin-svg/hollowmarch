"""v138: nine tiling building surfaces for the towns (3 m square each), modelled and rendered in Blender.
Run: python town_tex.py [names...]  ->  /tmp/work/tex/NAME.png ; town_pack.py joins them into towntex.webp"""
import bpy, sys, math, random
import os
N=512; S=3.0; MARG=.0
ALL=['masonry','plaster','planks','shingle','iron','cloth','thatch','window','snow','ashlar','gilt','bone','ember']
def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; r=sc.render; r.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=False; sc.cycles.max_bounces=2
    r.resolution_x=r.resolution_y=N; sc.view_settings.view_transform='Standard'; r.image_settings.color_mode='RGB'
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=S; o=bpy.data.objects.new('c',c); o.location=(S/2,S/2,20); sc.collection.objects.link(o); sc.camera=o
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=.75; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
    l=bpy.data.lights.new('s','SUN'); l.energy=1.6; l.angle=.3; q=bpy.data.objects.new('s',l); q.rotation_euler=(-.75,-.35,0); sc.collection.objects.link(q); return sc
def torus(N_,L,scale,detail=6,rough=.6,sx=1,sy=1):
    """noise that repeats every S in x and y: the plane is wrapped on a torus in four dimensions"""
    g=N_.new('ShaderNodeNewGeometry'); sp=N_.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],sp.inputs[0])
    def m(op,a,b=None):
        n=N_.new('ShaderNodeMath'); n.operation=op
        for i,v in enumerate((a,b)):
            if v is None: continue
            if isinstance(v,(int,float)): n.inputs[i].default_value=v
            else: L.new(v,n.inputs[i])
        return n.outputs[0]
    R=S/math.tau; u=m('MULTIPLY',sp.outputs[0],math.tau/S); v=m('MULTIPLY',sp.outputs[1],math.tau/S); cb=N_.new('ShaderNodeCombineXYZ')
    L.new(m('MULTIPLY',m('COSINE',u),R*sx),cb.inputs[0]); L.new(m('MULTIPLY',m('SINE',u),R*sx),cb.inputs[1]); L.new(m('MULTIPLY',m('COSINE',v),R*sy),cb.inputs[2]); w=m('MULTIPLY',m('SINE',v),R*sy)
    n=N_.new('ShaderNodeTexNoise'); n.noise_dimensions='4D'; n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail; n.inputs['Roughness'].default_value=rough; L.new(cb.outputs[0],n.inputs['Vector']); L.new(w,n.inputs['W']); return n.outputs[0]
def mat(lo,hi,scale=1.5,sx=1,sy=1,fine=9,bump=.5,vary=.35,spots=None,emit=0):
    m=bpy.data.materials.new('m'); m.use_nodes=True; T=m.node_tree; N_,L=T.nodes,T.links; b=N_['Principled BSDF']; b.inputs['Roughness'].default_value=.9; b.inputs['Specular IOR Level'].default_value=.15
    a=torus(N_,L,scale,sx=sx,sy=sy); f=torus(N_,L,fine,4,.7,sx,sy); mx=N_.new('ShaderNodeMath'); mx.operation='MULTIPLY_ADD'; mx.inputs[1].default_value=.45; L.new(f,mx.inputs[0]); ad=N_.new('ShaderNodeMath'); ad.operation='MULTIPLY'; ad.inputs[1].default_value=.55; L.new(a,ad.inputs[0]); L.new(ad.outputs[0],mx.inputs[2])
    rr=N_.new('ShaderNodeMapRange'); rr.inputs[1].default_value=.32; rr.inputs[2].default_value=.68; L.new(mx.outputs[0],rr.inputs[0])
    mi=N_.new('ShaderNodeMix'); mi.data_type='RGBA'; mi.inputs[6].default_value=(*lo,1); mi.inputs[7].default_value=(*hi,1); L.new(rr.outputs[0],mi.inputs[0]); col=mi.outputs[2]
    oi=N_.new('ShaderNodeAttribute'); oi.attribute_name='v'; vr=N_.new('ShaderNodeMapRange'); vr.inputs[3].default_value=1-vary; vr.inputs[4].default_value=1+vary; L.new(oi.outputs['Fac'],vr.inputs[0]); mu=N_.new('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs[0].default_value=1; L.new(col,mu.inputs[6]); L.new(vr.outputs[0],mu.inputs[7]); col=mu.outputs[2]
    if spots:  # stains where a broad noise passes a level
        n=torus(N_,L,spots[0],7,.65); q=N_.new('ShaderNodeMapRange'); q.inputs[1].default_value=spots[1]; q.inputs[2].default_value=spots[2]; L.new(n,q.inputs[0]); w=N_.new('ShaderNodeMix'); w.data_type='RGBA'; L.new(q.outputs[0],w.inputs[0]); L.new(col,w.inputs[6]); w.inputs[7].default_value=(*spots[3],1); col=w.outputs[2]
    L.new(col,b.inputs['Base Color'])
    bp=N_.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.06; L.new(mx.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    if emit: b.inputs['Emission Strength'].default_value=emit; L.new(col,b.inputs['Emission Color'])
    return m
def mesh(items,m,bev=.02,seg=2):
    """items: (corner list bottom, corner list top, v) blocks; every one is copied over the border so the picture repeats"""
    V=[];F=[];A=[]
    for bot,top,v in items:
        n=len(bot); xs=[p[0] for p in bot+top]; ys=[p[1] for p in bot+top]
        for ox in (-S,0,S):
            for oy in (-S,0,S):
                if max(xs)+ox<-.3 or min(xs)+ox>S+.3 or max(ys)+oy<-.3 or min(ys)+oy>S+.3: continue
                b=len(V); V+=[(x+ox,y+oy,z) for x,y,z in bot+top]; q=[tuple(range(b+n,b+2*n))]+[(b+i,b+(i+1)%n,b+n+(i+1)%n,b+n+i) for i in range(n)]; F+=q; A+=[v]*len(q)
    me=bpy.data.meshes.new('m'); me.from_pydata(V,[],F); at=me.attributes.new('v','FLOAT','FACE'); at.data.foreach_set('value',A); me.materials.append(m); o=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(o)
    if bev: x=o.modifiers.new('b','BEVEL'); x.width=bev; x.segments=seg; x.limit_method='ANGLE'; x.angle_limit=.9
    return o
def plane(z,m):
    me=bpy.data.meshes.new('p'); me.from_pydata([(-9,-9,z),(12,-9,z),(12,12,z),(-9,12,z)],[],[(0,1,2,3)]); at=me.attributes.new('v','FLOAT','FACE'); at.data[0].value=.5; me.materials.append(m); o=bpy.data.objects.new('p',me); bpy.context.scene.collection.objects.link(o); return o
def quad(x0,y0,x1,y1,h,j,r,v=None,tilt=0,bot=-.1):
    P=[(x0+r.uniform(0,j),y0+r.uniform(0,j)),(x1-r.uniform(0,j),y0+r.uniform(0,j)),(x1-r.uniform(0,j),y1-r.uniform(0,j)),(x0+r.uniform(0,j),y1-r.uniform(0,j))]
    a,b=r.uniform(-tilt,tilt),r.uniform(-tilt,tilt); return ([(x,y,bot) for x,y in P],[(x,y,h+a*(x-x0)+b*(y-y0)) for x,y in P],r.random() if v is None else v)
def masonry(r):
    plane(-.02,mat((.03,.028,.026),(.09,.085,.08))); I=[]; y=0; H=[.36,.27,.33,.24,.38,.30,.26,.33,.28,.25]; k=S/sum(H)
    for h in H:
        h*=k; x=r.uniform(0,.5); x0=x
        while x<x0+S-.01:
            w=r.uniform(.32,.72); 
            if x0+S-(x+w)<.3: w=x0+S-x
            I.append(quad(x+.012,y+.012,x+w-.012,y+h-.012,r.uniform(.05,.10),.02,r,tilt=.09)); x+=w
        y+=h
    mesh(I,mat((.13,.125,.12),(.40,.385,.36),1.6,fine=10,bump=.9,vary=.42,spots=(1.1,.56,.66,(.10,.10,.085))),.03,2)
def plaster(r):
    m=mat((.33,.31,.275),(.52,.49,.44),.9,fine=7,bump=.45,vary=0,spots=(1.3,.57,.64,(.20,.18,.155))); o=plane(0,m)
    # streaks of rain and soot
    T=m.node_tree; N_,L=T.nodes,T.links; b=N_['Principled BSDF']; src=b.inputs['Base Color'].links[0].from_socket; n=torus(N_,L,2.4,4,.6,2.2,.12); q=N_.new('ShaderNodeMapRange'); q.inputs[1].default_value=.42; q.inputs[2].default_value=.72; q.inputs[3].default_value=1; q.inputs[4].default_value=.42; L.new(n,q.inputs[0]); w=N_.new('ShaderNodeMix'); w.data_type='RGBA'; w.blend_type='MULTIPLY'; w.inputs[0].default_value=1; L.new(src,w.inputs[6]); L.new(q.outputs[0],w.inputs[7]); L.new(w.outputs[2],b.inputs['Base Color'])
    # cracks: thin dark gullies
    K=[]
    for _ in range(9):
        x,y=r.uniform(0,S),r.uniform(0,S); a=r.uniform(0,6.3)
        for _ in range(r.randint(5,11)):
            a+=r.uniform(-.8,.8); l=r.uniform(.08,.2); x2,y2=x+math.cos(a)*l,y+math.sin(a)*l; nx,ny=-math.sin(a)*.005,math.cos(a)*.005; P=[(x+nx,y+ny),(x-nx,y-ny),(x2-nx,y2-ny),(x2+nx,y2+ny)]; K.append(([(u,v,-.1) for u,v in P],[(u,v,.002) for u,v in P],.5)); x,y=x2,y2
    mesh(K,mat((.07,.06,.05),(.12,.11,.09)),0)
    I=[] # a patch where the plaster fell and the stones show
    for cx,cy in ((.7,.6),(2.2,2.1)):
        for i in range(-2,3):
            for j in range(-2,3):
                if math.hypot(i*.9,j)<2.1*r.uniform(.6,1): I.append(quad(cx+i*.2+(j%2)*.1,cy+j*.13,cx+i*.2+(j%2)*.1+.185,cy+j*.13+.115,.012,.012,r))
    mesh(I,mat((.14,.12,.105),(.30,.27,.24),2,fine=10,vary=.3),.012)
def planks(r):
    plane(-.03,mat((.015,.012,.01),(.03,.025,.02))); I=[]; x=0; W=[.24,.2,.27,.22,.25,.19,.26,.23,.21,.28,.22,.24]; k=S/sum(W); Z=[]
    for w in W:
        w*=k; y=y0=r.uniform(0,S)
        while y<y0+S-.01:
            l=r.uniform(1.0,1.9)
            if y0+S-(y+l)<.7: l=y0+S-y
            h=r.uniform(.03,.06); v=r.random(); I.append(quad(x+.008,y+.006,x+w-.008,y+l-.006,h,.01,r,v))
            for e in (.06,l-.06): Z+=[quad(x+w*q-.012,y+e-.012,x+w*q+.012,y+e+.012,h+.012,0,r) for q in (.25,.75)]
            y+=l
        x+=w
    mesh(I,mat((.075,.055,.042),(.36,.29,.23),2.6,3.2,.16,14,.9,.38),.012); mesh(Z,mat((.05,.045,.04),(.12,.1,.09)),0)
def shingle(r):
    plane(-.05,mat((.02,.02,.02),(.04,.04,.04))); I=[]; R=12; h=S/R
    for j in range(R):
        x=x0=r.uniform(0,.2)
        while x<x0+S-.01:
            w=r.uniform(.17,.29)
            if x0+S-(x+w)<.16: w=x0+S-x
            y=j*h+r.uniform(-.03,.03); L_=h*1.35; c=r.uniform(.0,.05); g=.008; P=[(x+g,y+c),(x+w*.5,y-r.uniform(0,.02)),(x+w-g,y+r.uniform(0,.05)),(x+w-g,y+L_),(x+g,y+L_)]
            I.append(([(u,v,-.1) for u,v in P],[(u,v,.075-.20*(v-y)+r.uniform(-.004,.004)) for u,v in P],r.random())); x+=w
    mesh(I,mat((.12,.12,.125),(.34,.335,.33),2.2,1.6,.7,11,.7,.45,spots=(1.2,.58,.66,(.13,.145,.10))),.006,1)
def iron(r):
    plane(-.02,mat((.03,.03,.03),(.06,.055,.05))); I=[]; Z=[]; n=3; c=S/n
    for i in range(n):
        for j in range(n*2):
            x,y=i*c+(j%2)*.5*c,j*c/2; h=r.uniform(.03,.06); I.append(quad(x+.005,y+.005,x+c-.005,y+c/2-.005,h,.01,r,tilt=.01))
            for a in range(5):
                for b in (.05,c/2-.05): q=x+.07+a*(c-.14)/4; Z.append(([(q+.022*math.cos(k*1.047),y+b+.022*math.sin(k*1.047),0) for k in range(6)],[(q+.014*math.cos(k*1.047),y+b+.014*math.sin(k*1.047),h+.02) for k in range(6)],.7))
    mesh(I,mat((.09,.085,.085),(.30,.285,.275),1.8,fine=8,bump=.6,vary=.22,spots=(1.5,.56,.68,(.26,.13,.065))),.01); mesh(Z,mat((.2,.19,.18),(.4,.37,.34)),.004,1)
def cloth(r):
    plane(0,mat((.22,.21,.20),(.50,.48,.45),.9,2.4,.35,16,.8,0,spots=(1.2,.56,.70,(.17,.145,.12))))
    mesh([quad(x-.012,-.2,x+.012,S+.2,.014,.006,r) for x in (.02,1.02,2.02)],mat((.14,.12,.1),(.25,.22,.2)),0)
def thatch(r):
    plane(-.12,mat((.02,.017,.012),(.05,.04,.03))); I=[]
    for j in range(7):
        for _ in range(560):
            x=r.uniform(0,S); y=j*S/7+r.uniform(-.05,.10); l=r.uniform(.4,.62); a=r.gauss(0,.10); w=.0065; h=r.uniform(.02,.09); X=x+l*math.sin(a); P=[(x-w,y),(x+w,y),(X+w,y+l),(X-w,y+l)]; I.append(([(u,v,-.2) for u,v in P],[(P[0][0],P[0][1],h),(P[1][0],P[1][1],h),(P[2][0],P[2][1],h-.13),(P[3][0],P[3][1],h-.13)],r.random()))
    mesh(I,mat((.15,.125,.085),(.40,.34,.24),1.4,vary=.45,fine=5,bump=.1),0)
def window(r):  # leaded lights: warm glass, dark cames. One picture is 3 m, so a pane is about 19 cm
    m=mat((.55,.20,.035),(1.0,.60,.20),1.4,fine=5,bump=.0,vary=.35,emit=.55); I=[]; n=16; c=S/n
    for i in range(n):
        for j in range(n):
            x,y=(i+.5*(j%2))*c,j*c/1; g=.0; P=[(x,y-c),(x+c/2,y),(x,y+c),(x-c/2,y)]; I.append(([(u,v,-.1) for u,v in P],[(u,v,0) for u,v in P],r.random()))
    mesh(I,m,0); K=[]
    for i in range(-n,2*n):
        for s in (1,-1): 
            a=(i*c,-c*1); X=S/2/1+0; L_=S+2*c; dx=s*L_/2; P=[(a[0]-.013,a[1]),(a[0]+.013,a[1]),(a[0]+dx+.013,a[1]+L_),(a[0]+dx-.013,a[1]+L_)]; K.append(([(u,v,-.1) for u,v in P],[(u,v,.02) for u,v in P],.5))
    mesh(K,mat((.012,.011,.010),(.03,.027,.024)),0)
def ashlar(r):  # v141 dungeons: big dressed blocks, worn edges, chisel marks
    plane(-.03,mat((.02,.019,.018),(.05,.047,.043))); I=[]; y=0
    for j,h in enumerate([.62,.46,.56,.44,.52,.40]):
        x=x0=.35*j%1; 
        while x<x0+S-.01:
            w=r.uniform(.62,1.05)
            if x0+S-(x+w)<.5: w=x0+S-x
            c=[r.uniform(.01,.06) if r.random()<.35 else .006 for _ in range(4)]; g=.010; X0,X1,Y0,Y1=x+g,x+w-g,y+g,y+h-g; z=r.uniform(.05,.085); a,b=r.uniform(-.03,.03),r.uniform(-.03,.03)
            P=[(X0+c[0],Y0),(X1-c[1],Y0),(X1,Y0+c[1]),(X1,Y1-c[2]),(X1-c[2],Y1),(X0+c[3],Y1),(X0,Y1-c[3]),(X0,Y0+c[0])]; I.append(([(u,v,-.1) for u,v in P],[(u,v,z+a*(u-x)+b*(v-y)) for u,v in P],r.random())); x+=w
        y+=h
    mesh(I,mat((.15,.143,.135),(.37,.355,.335),1.3,fine=13,bump=.75,vary=.26,spots=(1.0,.57,.68,(.09,.088,.078))),.022,3)
    K=[]
    for _ in range(7):
        x,y=r.uniform(0,S),r.uniform(0,S); a=r.uniform(0,6.3)
        for _ in range(r.randint(4,8)):
            a+=r.uniform(-.7,.7); l=r.uniform(.06,.16); x2,y2=x+math.cos(a)*l,y+math.sin(a)*l; nx,ny=-math.sin(a)*.005,math.cos(a)*.005; P=[(x+nx,y+ny),(x-nx,y-ny),(x2-nx,y2-ny),(x2+nx,y2+ny)]; K.append(([(u,v,-.1) for u,v in P],[(u,v,.095) for u,v in P],.5)); x,y=x2,y2
    mesh(K,mat((.03,.028,.025),(.06,.055,.05)),0)
def gilt(r):  # old gold with an engraved lattice
    plane(0,mat((.20,.115,.03),(.66,.45,.17),1.7,fine=9,bump=.55,vary=0,spots=(1.5,.56,.70,(.11,.07,.03)))); I=[]; n=12; c=S/n
    for i in range(n):
        for j in range(n):
            x,y=(i+.5)*c,(j+.5)*c; q=c*.30; P=[(x,y-q),(x+q,y),(x,y+q),(x-q,y)]; p=c*.12; I.append(([(u,v,-.1) for u,v in P],[(x,y-p,.03),(x+p,y,.03),(x,y+p,.03),(x-p,y,.03)],r.random()))
    mesh(I,mat((.30,.18,.05),(.85,.62,.27),2,fine=9,bump=.3,vary=.3),.008)
def bone(r): plane(0,mat((.30,.255,.18),(.66,.60,.47),1.6,1.0,2.6,10,.55,0,spots=(1.3,.55,.70,(.20,.155,.10))))
def ember(r):  # molten or enchanted: a bright body with darker drifting veins; the game gives it its colour
    plane(0,mat((.30,.07,.01),(1.0,.62,.22),1.3,fine=4,bump=.1,vary=0,emit=.5))
def snow(r): plane(0,mat((.60,.63,.68),(.86,.88,.90),.8,fine=5,bump=.5,vary=0))
for n in sys.argv[1:] or ALL:
    sc=scene(); globals()[n](random.Random(ALL.index(n)*7+5)); sc.render.filepath=f'/tmp/work/tex/{n}.png'; bpy.ops.render.render(write_still=True); print('OK',n,flush=True)
