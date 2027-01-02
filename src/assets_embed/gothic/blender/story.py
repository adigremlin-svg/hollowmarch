"""v144: the pictures of the story, built in Blender from the game's own models. python story.py SCENE [WIDTH SAMPLES] -> /tmp/work/liv/st_SCENE.png
scenes: bramble prism stone fire crown dawn maelis"""
import sys,os; H_=os.path.dirname(os.path.abspath(__file__)); NM=sys.argv[1]; W_=int(sys.argv[2]) if len(sys.argv)>2 else 960; SM=int(sys.argv[3]) if len(sys.argv)>3 else 48; sys.argv=['x','none']; exec(open(H_+'/relic_build.py').read().split('NAMES=')[0]); import random, town_models as TM
from living import NT,E
from mathutils import noise as mn
pi=math.pi; tau=math.tau; sc=scene(); r=random.Random(4); lib={}; MM={}
def put(n,x,y,z=0,rz=0,s=1,t='x',rx=0,ry=0):
    if (n,t) not in lib:
        if t not in MM: MM[t]=mats(t)
        o=build(getattr(RM if hasattr(RM,n) else TM,n)()); dress(o,MM[t]); lib[n,t]=o.data
    else: o=bpy.data.objects.new(n,lib[n,t]); sc.collection.objects.link(o)
    o.location=(x,y,z); o.rotation_euler=(rx,ry,rz); o.scale=(s,)*3; return o
def lamp(x,y,z,e,c=(1,.48,.18),s=.12): l=bpy.data.lights.new('l','POINT'); l.energy=e; l.color=c; l.shadow_soft_size=s; o=bpy.data.objects.new('l',l); o.location=(x,y,z); sc.collection.objects.link(o)
def sun(d,e,c,a=.05): l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=c; l.angle=a; o=bpy.data.objects.new('s',l); o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler(); sc.collection.objects.link(o)
def fire(x,y,z,h,n=3,k=3.2,w=None,tint=(1,1,1)):
    """the game's own flame, one picture of it, standing toward the camera"""
    m=bpy.data.materials.new('fl'); m.use_nodes=True; T=m.node_tree; T.nodes.clear(); im=T.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(f'/tmp/work/liv/flame_{n:02d}.png',check_existing=True); mu=T.nodes.new('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs[0].default_value=1; mu.inputs[7].default_value=(*tint,1); T.links.new(im.outputs[0],mu.inputs[6]); e=T.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value=k*.55; T.links.new(mu.outputs[2],e.inputs[0]); t=T.nodes.new('ShaderNodeBsdfTransparent'); a=T.nodes.new('ShaderNodeAddShader'); o=T.nodes.new('ShaderNodeOutputMaterial'); T.links.new(e.outputs[0],a.inputs[0]); T.links.new(t.outputs[0],a.inputs[1]); T.links.new(a.outputs[0],o.inputs[0])
    w=w or h/2; me=bpy.data.meshes.new('f'); me.from_pydata([(-w/2,0,-h*.04),(w/2,0,-h*.04),(w/2,0,h*.96),(-w/2,0,h*.96)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); [setattr(uv.data[i],'uv',q) for i,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]; me.materials.append(m); ob=bpy.data.objects.new('f',me); ob.location=(x,y,z); d=CAM-ob.location; ob.rotation_euler=(0,0,math.atan2(d.x,-d.y)*1.0); sc.collection.objects.link(ob); ob.visible_shadow=False; ob.visible_diffuse=False
def sparks(n,cx,cy,z0,z1,w,col=(1,.45,.1),k=14,s=.012):
    V=[];F=[]
    for _ in range(n):
        t=r.random()**1.4; x,y,z=cx+r.gauss(0,w*(.35+t)),cy+r.gauss(0,w*.6),z0+(z1-z0)*t; q=s*.55*r.uniform(.4,1.5); b=len(V); V+=[(x+q,y,z),(x,y+q,z),(x-q,y,z),(x,y-q,z),(x,y,z+q*r.uniform(1,3)),(x,y,z-q)]; F+=[(b+a,b+(a+1)%4,b+4) for a in range(4)]+[(b+(a+1)%4,b+a,b+5) for a in range(4)]
    me=bpy.data.meshes.new('s'); me.from_pydata(V,[],F); me.materials.append(glow(col,k)); o=bpy.data.objects.new('s',me); sc.collection.objects.link(o); o.visible_shadow=False
def glow(c,k): m=NT('glow'); w=m.nt.nodes.new('ShaderNodeEmission'); w.inputs[0].default_value=(*c,1); w.inputs[1].default_value=k; m.L(w.outputs[0],m.out.inputs[0]); return m.m
def stuff(c0,c1,s=3,rough=.9,bump=.6,tex=None,ts=.3,**k):
    m=NT('st'); n=m.noise(m.vec(m.x,m.y,m.z),0,s,8,.65); col=n.ramp((.32,c0),(.68,c1))
    if tex: im=m.nt.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(tex,check_existing=True); m.L(m.vec(m.x*ts,m.y*ts,0),im.inputs[0]); mx=m.nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.clamp_result=False; m.L(im.outputs[0],mx.inputs[6]); m.L(col,mx.inputs[7]); col=mx.outputs[2]
    M_=m.bsdf(col,Roughness=rough,**k); m.bump(n,bump,.08); return M_
def land(f,m,x0=-60,x1=60,y0=-14,y1=130,n=220):
    xs=np.linspace(-1,1,n); xs=np.sign(xs)*np.abs(xs)**1.8*(x1-x0)/2+(x0+x1)/2; ys=y0+(y1-y0)*np.linspace(0,1,n)**2; V=[(x,y,f(x,y)) for y in ys for x in xs]; F=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)]; me=bpy.data.meshes.new('l'); me.from_pydata(V,[],F); [setattr(p,'use_smooth',True) for p in me.polygons]; me.materials.append(m); o=bpy.data.objects.new('l',me); sc.collection.objects.link(o); return o
nz=lambda x,y,s,o=0: mn.fractal(Vector((x*s+o,y*s-o,o*.7)),1,2,5)
def peaks(y,h,w,seed,m,step=1.2,z=-2,dep=26):
    """a range of mountains across the whole view"""
    f=lambda x,yy: z+h*(1-abs(yy-y)/dep)*(max(.05,.45+.9*(1-abs(mn.fractal(Vector((x/w+seed,yy/w,seed)),.9,2.1,6))))**1.5-.35)
    nx,ny=int(300/step),int(2*dep/step); V=[(-150+i*step,y-dep+j*step,f(-150+i*step,y-dep+j*step)) for j in range(ny) for i in range(nx)]; F=[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]; me=bpy.data.meshes.new('p'); me.from_pydata(V,[],F); me.materials.append(m); o=bpy.data.objects.new('p',me); sc.collection.objects.link(o)
def tube(P,m,res=3):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=res-1; c.use_fill_caps=True
    for L in P:
        s=c.splines.new('POLY'); s.points.add(len(L)-1)
        for p,(v,rad) in zip(s.points,L): p.co=(*v,1); p.radius=rad
    c.materials.append(m); o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); return o
def tree(x,y,z,h,m,seed,lean=0,bare=1,spread=1):
    q=random.Random(seed); P=[]
    def limb(p,d,l,rad,dep):
        n=6; L=[(p.copy(),rad)]
        for i in range(n): d=(d+Vector((q.uniform(-.3,.3),q.uniform(-.3,.3),q.uniform(-.12,.2)))*(.9 if dep else .45)).normalized(); p=p+d*l/n; L.append((p.copy(),rad*(1-.72*(i+1)/n)))
        P.append(L)
        if dep<4:
            for i in range(2,n+1):
                if i<n and q.random()<(.45 if dep==0 and i<3 else .12): continue
                s=Vector((q.uniform(-1,1)*spread,q.uniform(-1,1)*spread,q.uniform(.05,.8))).normalized(); limb(L[i][0],(d*.45+s).normalized(),l*q.uniform(.42,.66),L[i][1]*.72,dep+1)
    limb(Vector((x,y,z-.1)),Vector((lean,0,1)),h*.62,h*.040,0)
    for i in range(5): a=i/5*tau+q.random(); P.append([(Vector((x,y,z+h*.05)),h*.035),(Vector((x+math.cos(a)*h*.07,y+math.sin(a)*h*.07,z+.01)),h*.018),(Vector((x+math.cos(a)*h*.15,y+math.sin(a)*h*.15,z-.06)),h*.006)])
    return tube(P,m)
def brambles(n,f,m,zf,lo=.6,hi=1.8,rad=.035):
    P=[]; V=[];F=[]
    for k in range(n):
        x,y=f(); a=r.uniform(0,tau); l=r.uniform(lo,hi); h=l*r.uniform(.3,.7); N=14; L=[]; w=r.uniform(-1.2,1.2)
        for i in range(N+1): t=i/N; b=a+w*t; L.append((Vector((x+math.cos(b)*l*t,y+math.sin(b)*l*t,zf(x+math.cos(b)*l*t,y+math.sin(b)*l*t)-.03+h*math.sin(t*pi)**.8+.04*math.sin(t*17+k))),rad*r.uniform(.8,1.1)*(1-.6*t)))
        P.append(L)
        for (p,ra),(p2,_) in zip(L,L[1:]):
            d=(p2-p).normalized(); u=Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(-.3,1))); u=(u-d*(u@d)).normalized(); b=len(V); V+=[p+d*ra*1.6,p-d*ra*1.6,p+d.cross(u)*ra*.9,p+u*ra*5.5-d*ra*2]; F+=[(b,b+1,b+3),(b+1,b+2,b+3),(b+2,b,b+3)]
    tube(P,m); me=bpy.data.meshes.new('th'); me.from_pydata([v[:] for v in V],[],F); me.materials.append(m); o=bpy.data.objects.new('th',me); sc.collection.objects.link(o)
def crystal(x,y,z,h,rad,m,rx=0,ry=0,rz=0,seed=1,cut=None):
    q=random.Random(seed); n=6; L=[(-.06,.8),(.5,1),(.80,.9),(1,.06)]; k=[q.uniform(.75,1.15) for _ in range(n)]; V=[((rad*t*k[j]*math.cos(j/n*tau)),(rad*t*k[j]*math.sin(j/n*tau)),h*(u+(q.uniform(-.06,.06) if 0<i<3 else 0))) for i,(u,t) in enumerate(L) for j in range(n)]; F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(3) for j in range(n)]+[tuple(range(n))[::-1],tuple(range(3*n,4*n))]; me=bpy.data.meshes.new('c'); me.from_pydata(V,[],F); me.materials.append(m); o=bpy.data.objects.new('c',me); o.location=(x,y,z); o.rotation_euler=(rx,ry,rz); sc.collection.objects.link(o); b=o.modifiers.new('b','BEVEL'); b.width=rad*.035; return o
def crown(x,y,z,s=1,rz=0,rx=0,m=None,gem=(.9,.02,.01)):
    """the Sunken Crown: a band, eight points, stones"""
    g=m or NT('g').bsdf((.72,.46,.15),Metallic=.95,Roughness=.30); n=48; V=[];F=[]; top=lambda a: .17+.17*max(0,math.cos(a*8))**1.6*(1.15 if math.cos(a*4)>0 else .72)
    for i in range(n*2):
        a=i/(n*2)*tau
        for R,z_ in ((.285,0),(.305,0),(.315,.05),(.300,.065),(.318,top(a)),(.298,top(a))): V.append((R*math.cos(a),R*math.sin(a),z_))
    N=n*2
    for i in range(N):
        j=(i+1)%N
        for k in range(6): F.append((i*6+k,j*6+k,j*6+(k+1)%6,i*6+(k+1)%6))
    em=bpy.data.objects.new('cr',None); em.location=(x,y,z); em.rotation_euler=(rx,0,rz); em.scale=(s,)*3; sc.collection.objects.link(em); me=bpy.data.meshes.new('cr'); me.from_pydata(V,[],F); me.materials.append(g); o=bpy.data.objects.new('cr',me); o.parent=em; sc.collection.objects.link(o); jm=NT('j').bsdf(gem,Roughness=.1,Emission_Color=(*gem,1),Emission_Strength=.5)
    for i in range(8):
        a=i/8*tau
        for R,z_,q,mt in ((.318,.105,.030,jm),(.308,top(a)+.012,.022,g)): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=q,location=(R*math.cos(a),R*math.sin(a),z_)); o=bpy.context.object; o.data.materials.append(mt); o.parent=em
def figure(k,x,y,z,rz=0,s=1,pose={}):
    """one of the game's people, from its own .blend, with the arms let down"""
    f=f'/mnt/project-files/hollowmarch/blender/foes/blend/{k}.blend'
    with bpy.data.libraries.load(f) as (a,b): b.objects=[n for n in a.objects if n in (k,k+'_rig')]
    L=[o for o in b.objects if o]; [sc.collection.objects.link(o) for o in L]; rig=next(o for o in L if o.type=='ARMATURE'); ob=next(o for o in L if o.type=='MESH'); rig.location=(x,y,z); rig.rotation_euler=(0,0,rz); rig.scale=(s,)*3; ob.hide_render=False
    for bn,(ax,deg) in pose.items():
        pb=rig.pose.bones.get(bn)
        if pb: m=pb.bone.matrix_local.to_3x3(); v=m.inverted()@Vector(ax); pb.rotation_mode='QUATERNION'; from mathutils import Quaternion; pb.rotation_quaternion=Quaternion(v.normalized(),math.radians(deg))
    return rig
def sky(S,near,far,zen,disc=None,size=.03,stars=0,clouds=.5,cl=(0,0,0),p=5,k=60,night=0):
    """one air for the whole picture: what is far takes the colour of the sky behind it. near = colour toward the light S"""
    S=Vector(S).normalized()
    def air(nt,x):  # colour of the haze in the direction one looks
        g=nt.nodes.new('ShaderNodeNewGeometry'); d=nt.nodes.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; d.inputs[1].default_value=tuple(-S); nt.links.new(g.outputs['Incoming'],d.inputs[0]); q=E(nt,d.outputs['Value']).max(0)**p; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*far,1); mx.inputs[7].default_value=(*near,1); nt.links.new(q.o,mx.inputs[0]); return mx.outputs[2],E(nt,d.outputs['Value']),g
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; col,dot,g=air(nt,0); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Incoming'],sp.inputs[0]); el=E(nt,sp.outputs[2])*-1
    def mix(f,a,b,mode='MIX'):
        m=nt.nodes.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type=mode; m.clamp_result=False
        for i,v in ((0,f),(6,a),(7,b)):
            if isinstance(v,E): nt.links.new(v.o,m.inputs[i])
            elif isinstance(v,tuple): m.inputs[i].default_value=(*v,1)
            elif isinstance(v,(int,float)): m.inputs[i].default_value=v
            else: nt.links.new(v,m.inputs[i])
        return m.outputs[2]
    c=mix(el.map(.0,.55)**.75,col,zen)
    if stars: v=nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=130; nt.links.new(g.outputs['Incoming'],v.inputs['Vector']); st=E(nt,v.outputs['Distance']).map(.0,.10,1,0)**3*el.map(.08,.4)*stars; c=mix(1,c,mix(st,(0,0,0),(1,1,1)),'ADD')
    if disc: c=mix(1,c,mix(dot.map(math.cos(size*1.12),math.cos(size)),(0,0,0),disc),'ADD')
    if clouds:
        vm=nt.nodes.new('ShaderNodeVectorMath'); vm.operation='MULTIPLY'; vm.inputs[1].default_value=(1,1,5.5); nt.links.new(g.outputs['Incoming'],vm.inputs[0]); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.6; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.6; n.inputs['Distortion'].default_value=.6; nt.links.new(vm.outputs[0],n.inputs['Vector']); q=E(nt,n.outputs[0]).map(.50,.70)*clouds*el.map(.02,.14); c=mix(q,c,mix(.45,cl,col))
    nt.links.new(c,nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=1
    def haze():
        for m in bpy.data.materials:
            if m.name.startswith(('fl','glow')) or not m.node_tree: continue
            t=m.node_tree; out=next((n for n in t.nodes if n.type=='OUTPUT_MATERIAL'),None)
            if not out or not out.inputs[0].links: continue
            a=out.inputs[0].links[0].from_socket; cc,_,_g=air(t,0); e=t.nodes.new('ShaderNodeEmission'); t.links.new(cc,e.inputs[0]); cd=t.nodes.new('ShaderNodeCameraData'); ds=E(t,cd.outputs['View Distance']); f=1-E(t,ds.o)._('DIVIDE',-k)._('EXPONENT'); lp=t.nodes.new('ShaderNodeLightPath'); f=f*E(t,lp.outputs['Is Camera Ray']); mx=t.nodes.new('ShaderNodeMixShader'); t.links.new(f.o,mx.inputs[0]); t.links.new(a,mx.inputs[1]); t.links.new(e.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],out.inputs[0])
    return haze
def camera(p,t,lens=35):
    global CAM; CAM=Vector(p); c=bpy.data.cameras.new('c'); c.lens=lens; c.clip_end=900; o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-CAM).to_track_quat('-Z','Y').to_euler(); sc.camera=o
def bramble():
    camera((0,-9,1.6),(.3,10,2.5),30); hz=sky((-.10,1,.13),(.95,.22,.05),(.050,.018,.020),(.016,.008,.016),(9,2.2,.5),.034,clouds=.8,cl=(.05,.016,.014),p=11,k=46); f=lambda x,y:.35*nz(x,y,.16)+max(0,abs(x-.4*math.sin(y*.3))-2.2)*.10
    land(f,stuff((.25,.2,.2),(1,.9,.85),2,.95,.6,'/tmp/work/gnd/moss.png',.28)); bk=stuff((.018,.012,.010),(.10,.075,.065),6,.9,1); th=stuff((.05,.035,.032),(.22,.18,.165),9,.85,.6)
    for i,(x,y,h) in enumerate(((-3.9,1.5,6.0),(4.6,.5,6.6),(-6.5,7,7),(6.2,8,7.5),(-2.6,13,6),(3.4,15,6.5),(-9,15,8),(9.5,16,8),(-5,22,7),(1.0,26,6),(6.5,27,7.5),(-12,27,8),(13,28,8),(-2,38,7),(9,40,8),(-9,42,8),(3,50,8))): tree(x,y,f(x,y),h,bk,i*7+3,r.uniform(-.25,.25))
    brambles(150,lambda:(lambda y:(r.choice((-1,1))*r.uniform(1.6,7)+.3*math.sin(y*.3),y))(r.uniform(-6,16)),th,f,.9,2.8,.045); brambles(40,lambda:(r.uniform(-2,2.4),r.uniform(-5,9)),th,f,.4,1.1,.022)
    put('x_gate',.6,20,f(.6,20),0,1.3); put('q_fire',.75,1.2,f(.75,1.2),.3,1.05); fire(.75,1.1,f(.75,1.1)+.22,1.0,4,3.5); lamp(.75,.8,f(.75,1)+.75,75); sparks(60,.75,1.1,.7,3.6,.22); put('d_bones',-1.1,-2.2,f(-1.1,-2.2),1,1.1); put('d_rocks',2.3,-2.6,f(2.3,-2.6),2,1)
    sun((-.10,1,.13),1.6,(1,.36,.12),.06); sun((.4,-1,.8),.12,(.5,.5,.8)); return hz
def glassm(c=(.16,.40,.55),e=.10): return NT('gl').bsdf(c,Roughness=.06,Specular_IOR_Level=.9,Transmission_Weight=.75,IOR=1.25,Emission_Color=(*c,1),Emission_Strength=e)
def prism():
    camera((-.3,-9.5,1.7),(.35,10,3.1),30); hz=sky((-.36,1,.235),(.17,.30,.44),(.016,.036,.062),(.008,.018,.040),(2.6,3.0,3.3),.030,stars=1.2,clouds=.65,cl=(.05,.085,.12),p=14,k=95)
    sea=NT('sea'); n=sea.noise(sea.vec(sea.x*.8,sea.y*2.2,0),0,1.1,8,.6); sea.bsdf((.010,.028,.040),Roughness=.20,Specular_IOR_Level=.7); sea.bump(n,.9,.30); land(lambda x,y:0,sea.m,-160,160,-16,400,60)
    st=stuff((.10,.12,.14),(.36,.40,.44),2,.7,1); rk=lambda x,y,s:crystal(x,y,-.5,s*1.1,s*.95,st,r.uniform(-.3,.3),r.uniform(-.3,.3),r.uniform(0,6),int(x*9+y*7)); [rk(r.uniform(-4,4.5),r.uniform(1.5,6.5),r.uniform(.45,.95)) for _ in range(46)]; [rk(x,y,s) for x,y,s in ((-11,19,1.5),(-13,22,2.4),(11,24,2.0),(15,27,3.2),(-4.3,-3.8,.6),(4.2,-4.6,.7),(3.6,-4.9,.45))]
    g=glassm(); g2=glassm((.34,.60,.74),.22)
    # the throne: two halves that lean away from the crack, a seat, broken tall pipes behind it
    for i,(x,h,rad,ry) in enumerate(((-.62,5.2,.50,-.10),(-1.42,4.1,.42,-.20),(-2.15,2.8,.36,-.33),(-2.7,1.7,.30,-.5),(.72,4.6,.50,.17),(1.55,3.6,.42,.27),(2.3,2.5,.36,.42),(2.85,1.4,.28,.6))): crystal(x,4.4+.12*abs(x),.1,h,rad,g if i%3 else g2,-.04,ry,i*.7,i+5)
    for q in(-1,1): crystal(q*1.25,3.0,.1,1.25,.26,g2,0,q*.10,q,20+q)
    put('wg_niche',0,6.8,-.2,0,1.0) if 0 else None; o=crystal(-.55,3.1,.25,1.35,.55,g,0,pi/2-.1,.1,31); o=crystal(.55,3.3,.15,1.3,.5,g,0,-pi/2+.28,-.1,32)
    for _ in range(95): x,y=r.gauss(0,2.4),r.uniform(-3.4,4); s=r.uniform(.05,.24); crystal(x,y,.02,s*2.4,s,r.choice((g,g2)),r.uniform(-1.6,1.6),r.uniform(-1.6,1.6),r.uniform(0,6),r.randint(0,999))
    put('x_boat',-4.6,1.4,-.12,1.1,.9); put('b_beacon',16,60,0,0,1.6,'b') ; lamp(16,58,17,4000,(1,.8,.45),.6)
    lamp(0,4.2,1.1,260,(.35,.75,1),.4); lamp(.05,5.6,3.4,160,(.6,.85,1),.3); sparks(90,0,3.4,.4,6.5,1.1,(.55,.85,1),6,.014); sun((-.36,1,.235),.9,(.72,.86,1),.04); sun((.5,-1,.9),.35,(.45,.62,.95)); return hz
def stone():
    camera((.2,-7.6,1.55),(.0,10,2.3),30); hz=sky((.10,1,.245),(.22,.25,.30),(.030,.036,.046),(.013,.016,.024),(2.6,2.7,2.8),.034,stars=.8,clouds=.6,cl=(.07,.075,.085),p=10,k=38); f=lambda x,y:.22*nz(x,y,.2,3)+max(0,abs(x)-3)*.07
    land(f,stuff((.5,.5,.5),(1.3,1.3,1.3),2,.95,.6,'/tmp/work/gnd/cave.png',.3)); m=stuff((.09,.09,.095),(.33,.33,.34),5,.9,1.3)
    for i,(x,y,h) in enumerate(((-4.2,1,6.4),(4.5,2.2,7.2),(-6.3,8,8),(6.9,9,8.5),(-2.7,13,7),(3.1,15,7.4),(-10,16,9),(10.5,17,9),(-5.5,24,8),(.9,27,8),(6.4,28,8.5),(-13,29,9),(14,30,9),(-1.5,40,9),(8,42,9),(-8,44,9))): tree(x,y,f(x,y),h,m,i*5+2,r.uniform(-.2,.2),spread=1.1)
    # the king, broken where he stood
    K=figure('hollowking',-.55,1.9,f(-.55,1.9)-.80,.3,1.3,{'LeftArm':((0,1,0),62),'RightArm':((0,1,0),-70),'Head':((1,0,0),24),'Neck':((1,0,0),14),'Spine1':((1,0,0),12)}); sm=stuff((.12,.12,.125),(.40,.40,.41),4,.9,1.2)
    for o in bpy.data.objects:
        if o.name.startswith('hollowking') and o.type=='MESH': o.data.materials.clear(); o.data.materials.append(sm)
    for _ in range(85): x,y=r.gauss(-.4,1.7),r.uniform(-.6,3.4); s=(abs(r.gauss(0,.13))+.05)*(.3 if abs(x-1.75)<.9 and y<1 else 1); o=crystal(x,y,f(x,y)-.02,s*1.5,s,sm,r.uniform(-1.5,1.5),r.uniform(-1.5,1.5),r.uniform(0,6),r.randint(0,999))
    crown(1.75,-.55,f(1.75,-.55)+.13,1.7,.5,-.34); crystal(1.75,-.35,f(1.75,-.35)-.35,.5,.85,sm,.1,.1,.4,77); put('l_sword',-1.15,-2.5,f(-1.15,-2.5)+.05,.7,1.5); 
    lf=NT('lf').bsdf((.10,.42,.05),Roughness=.5,Emission_Color=(.10,.5,.05,1),Emission_Strength=.25); V=[];F=[]  # the first green leaves
    for _ in range(230):
        c=r.choice(((-1.9,-1.9,.0,.35),(2.2,-.9,.0,.4),(-3.6,.7,2.4,.9),(4.1,1.7,2.9,1.0),(3.6,1.5,1.5,.5))); x,y,z=c[0]+r.gauss(0,c[3]*.6),c[1]+r.gauss(0,c[3]*.5),c[2]+abs(r.gauss(0,c[3]*.5)); z+=f(x,y) if c[2]==0 else 0; a,b=r.uniform(0,tau),r.uniform(-.6,.9); l=r.uniform(.05,.10); d=Vector((math.cos(a),math.sin(a),b)).normalized(); u=d.cross(Vector((0,0,1))).normalized()*l*.35; p=Vector((x,y,z)); q=len(V); V+=[p,p+d*l*.5+u,p+d*l,p+d*l*.5-u]; F.append((q,q+1,q+2,q+3))
    me=bpy.data.meshes.new('lf'); me.from_pydata([v[:] for v in V],[],F); me.materials.append(lf); o=bpy.data.objects.new('lf',me); sc.collection.objects.link(o)
    lamp(1.5,-2.2,1.3,34,(1,.75,.4),.3); sun((.10,1,.245),2.6,(.80,.88,1),.05); sun((-.9,-.5,1.1),.75,(.62,.72,.95),.2); return hz
def hall(broken=0):
    fl=stuff((.5,.45,.42),(1.1,1,.95),2,.45,.35,'/tmp/work/gnd/crypt.png',.24); land(lambda x,y:0,fl,-30,30,-14,60,40)
    for k in range(6):
        for s in(-1,1): x,y=s*(4.6+.15*k),k*4.2-3; put('q_pillar',x,y,0,0,1.5); put('q_pillar',x,y,2.6 if 0 else 0,0,1.5) if 0 else None
def fire_():
    camera((0,-10.5,1.7),(0,10,3.5),30); hz=sky((0,1,.10),(.42,.085,.020),(.030,.010,.009),(.014,.006,.008),None,clouds=.9,cl=(.10,.022,.010),p=5,k=48)
    land(lambda x,y:.0 if y<10 else .5*nz(x,y,.12),stuff((.6,.5,.48),(1.3,1.1,1.05),2,.55,.4,'/tmp/work/gnd/basalt.png',.20)); bs=stuff((.030,.024,.024),(.15,.12,.115),4,.8,1)
    for i,(x,h) in enumerate(((-4.6,5.5),(4.7,6.2),(-6.8,7.5),(7.0,7),(-9.5,9),(9.8,8.6))):  # broken basalt columns of the throne
        for k in range(7): a=k/7*tau; crystal(x+.62*math.cos(a),4+i*1.6+.62*math.sin(a),-.2,h*r.uniform(.6,1.05),.42,bs,r.uniform(-.03,.03),r.uniform(-.03,.03),r.uniform(0,1),k+i*9)
    for i in range(3): R=3.0-.75*i; b=B(f's{i}',(6,6)); b.lathe([(R,0),(R,.24),(R-.05,.28)],28,'ashlar',.45); o=build(b); dress(o,MM.setdefault('d',mats('d'))); o.location=(0,4,.27*i)
    o=put('q_altar',0,4,.80,0,.01); b=B('bowl',(3,3)); b.lathe([(.35,0),(.42,.18),(.28,.34),(.95,.85),(1.15,1.02),(1.10,1.10),(.9,.98),(.1,.72)],20,'iron',.55); [b.spike(1.12*math.cos(a),1.12*math.sin(a),1.0,.5,.07,'iron',.7) for a in [i/8*tau for i in range(8)]]; o=build(b); dress(o,MM['d']); o.location=(0,4,.80)
    for x,y,h,n,w in ((0,4.1,5.2,3,2.5),(-.42,3.9,3.6,9,1.8),(.45,3.95,3.9,13,1.9),(.05,3.7,2.9,6,1.6)): fire(x,y,1.72,h,n,2.2,w,(1,.92,.80))
    lamp(0,3.2,3.3,1500,(1,.55,.22),.6); lamp(0,5.5,4.2,900,(1,.5,.2),.6); sparks(420,0,4,2,9.5,1.5,(1,.42,.08),16,.018)
    for x,y,n,a,s in ((-2.9,-.9,'d_rocks',1,1.6),(3.1,-1.8,'d_rocks',2,1.4),(-4,1.2,'x_bones',0,1.4),(2.6,.9,'d_bones',1,1.2)): put(n,x,y,0,a,s,'d')
    for s in(-1,1): put('q_stand',s*2.9,1.0,0,0,1.25,'d'); fire(s*2.9,.9,2.05,.9,5,2.6); lamp(s*2.9,.6,2.6,70)
    return hz
def crown_():
    camera((-.45,-4.6,1.75),(.10,6,1.32),40); hz=sky((.1,1,.12),(.085,.028,.012),(.016,.009,.009),(.010,.006,.008),None,clouds=0,p=4,k=42); hall(); T='x'
    for k in range(7): put('wc_arch' if k%2 else 'wc_niche',-12+4*k,16,0,0,1.25); put('wc_wall',-12+4*k,16,4.2,0,1.25)
    b=B('plinth',(2.6,1.2)); b.box(0,0,0,2.5,1.05,.16,'ashlar',.45,bev=.03); b.box(0,0,.16,2.25,.85,.62,'ashlar',.55,bev=.03); b.box(0,0,.78,2.55,1.05,.14,'ashlar',.65,bev=.04); [b.box(x,-.45,.24,.34,.06,.46,'ashlar',.4,bev=.02) for x in(-.75,-.25,.25,.75)]; b.banner(0,-.535,.93,.9,.62,.3); o=build(b); dress(o,MM[T])
    crown(.55,-.06,.94,.98,.35); b=B('cush',(1,1)); b.lathe([(.30,0),(.40,.05),(.40,.10),(.30,.14)],20,'cloth',.6); o=build(b); dress(o,MM[T]); o.location=(.55,-.06,.84)
    b=B('bw',(1,1)); b.lathe([(.16,0),(.18,.05),(.07,.12),(.07,.22),(.30,.38),(.34,.44),(.30,.43),(.04,.33)],18,'gilt',.5); o=build(b); dress(o,MM[T]); o.location=(-.55,0,.92); fire(-.55,-.02,1.28,1.15,3,2.6); fire(-.50,-.05,1.28,.8,9,2.0); lamp(-.5,-.25,1.72,62,(1,.56,.22),.10); lamp(-.45,.35,1.9,26,(1,.5,.2),.1); sparks(70,-.55,0,1.7,3.4,.16,(1,.45,.1),12,.006)
    for x,y in ((1.15,.1),(.98,-.28),(-1.1,-.22)): put('d_candles',x,y,.92,x,.8); fire(x,y-.02,1.28,.22,6,2); lamp(x,y-.15,1.45,2.0)
    for s in(-1,1): put('q_stand',s*3.3,5,0,0,1.25); fire(s*3.3,4.9,2.05,.9,5,2.6); lamp(s*3.3,4.5,2.6,110)
    sun((.5,1,1.2),.5,(.35,.5,1),.1); return hz
def dawn():
    camera((-4,-33,11.5),(3.0,20,8.6),34); hz=sky((.10,1,.052),(1.05,.36,.12),(.085,.060,.100),(.05,.07,.16),(14,7,2.6),.030,clouds=.7,cl=(.55,.24,.19),p=9,k=190); f=lambda x,y:.55*nz(x,y,.07,2)+.0016*x*x*(1 if y>0 else .5)-max(0,y-24)*.06-max(0,-y-12)*.10
    land(f,stuff((.55,.6,.45),(1.5,1.5,1.2),1.2,.95,.7,'/tmp/work/gnd/moss.png',.22),-90,90,-22,170); pm=stuff((.06,.06,.075),(.24,.21,.22),.25,.95,.4); peaks(118,15,26,3,pm); peaks(175,26,38,9,pm,1.6)
    G=[('a_church',5.4,11,-.35),('a_tavern',-4.4,6.5,.35),('a_home_a',1.3,15.5,.1),('a_home_b',-9.6,10.5,.7),('a_home_a',11.5,5.2,-.75),('a_smithy',-3.0,16,.3),('a_barracks',13.5,15,-.5),('a_home_b',-14,18,.5),('a_home_b',7.0,21,-.2),('a_watch',-8.4,19.5,0),('a_home_a',-1,24,.1)]
    for n,x,y,a in [(n,x*1.5+(2.5 if x>0 else -2.5),y*1.45-4,a) for n,x,y,a in G]: z=f(x,y)-.12; put(n,x,y,z,a,1,'a'); lamp(x-.4,y-4.0,z+1.7,55,(1,.55,.2),.3); [(lambda m:[sparks(0,0,0,0,0,0)] if 0 else None)(0)]
    sm=NT('fl_smoke') if 0 else None; pt=stuff((.16,.11,.075),(.42,.31,.21),1.5,.95,.5); P=[(-3.4+.9*math.sin(t*.4)+t*.14,-30+t*1.7) for t in range(30)]; V=[];F=[]
    for i,(x,y) in enumerate(P): w=1.1-.02*i; V+=[(x-w,y,f(x-w,y)+.05),(x,y,f(x,y)+.07),(x+w,y,f(x+w,y)+.05)]; F+=[(3*i-3,3*i-2,3*i+1,3*i),(3*i-2,3*i-1,3*i+2,3*i+1)] if i else []
    me=bpy.data.meshes.new('path'); me.from_pydata(V,[],F); me.materials.append(pt); o=bpy.data.objects.new('path',me); sc.collection.objects.link(o)
    bk=stuff((.05,.035,.025),(.19,.14,.10),6,.9,1); lm=NT('lm').bsdf((.16,.20,.05),Roughness=.7); V=[];F=[]
    for i,(x,y,h) in enumerate(((-14.5,-12.5,7.5),(15,-11,7.0),(16,10,6.5),(-17,9,7),(-7,27,6),(12,27,6),(4,31,6),(-16,30,7),(20,24,7))):
        t=tree(x,y,f(x,y),h,bk,i*3+11,0)
        for s in t.data.splines:
            e=s.points[-1]
            if s.points[0].radius<h*.014:
                for _ in range(5): p=Vector(e.co[:3])+Vector((r.gauss(0,.12),r.gauss(0,.12),r.gauss(0,.10))); a=r.uniform(0,tau); d=Vector((math.cos(a),math.sin(a),r.uniform(-.7,.4)))*.13; u=d.cross(Vector((0,0,1))).normalized()*.045; q=len(V); V+=[p,p+d*.5+u,p+d,p+d*.5-u]; F.append((q,q+1,q+2,q+3))
    me=bpy.data.meshes.new('lv'); me.from_pydata([v[:] for v in V],[],F); me.materials.append(lm); o=bpy.data.objects.new('lv',me); sc.collection.objects.link(o)
    for i in range(7): put('a_palisade' if 0 else 'd_rocks',r.uniform(-9,9),r.uniform(-9,2),0,r.uniform(0,6),1.1) if 0 else None
    put('q_cart',2.4,-4.2,f(2.4,-4.2),.6,1.25); put('d_barrels',4.0,-3.2,f(4,-3.2),.4,1.1); put('q_fire',-.4,-3.8,f(-.4,-3.8),0,1.4); fire(-.4,-3.9,f(-.4,-3.9)+.25,1.7,4,2.4); lamp(-.4,-4.3,f(-.4,-4.3)+1.2,160)
    sun((.10,1,.085),3.2,(1,.66,.38),.04); sun((-.7,-.8,1.2),.55,(.62,.72,1),.3); return hz
def maelis():
    camera((.9,-7.2,1.15),(-.2,10,2.55),32); hz=sky((.30,1,.10),(.26,.20,.24),(.040,.052,.082),(.016,.022,.045),None,clouds=.8,cl=(.10,.11,.15),p=6,k=120); f=lambda x,y:.25*nz(x,y,.14,5)-max(0,y-5)*.35
    land(f,stuff((.45,.5,.6),(1.2,1.25,1.4),2,.9,.5,'/tmp/work/gnd/frost.png',.25)); pm=stuff((.05,.055,.075),(.30,.32,.38),.25,.95,.4); peaks(100,15,30,3,pm,z=-5); peaks(165,26,52,9,pm,1.6,z=-5)
    figure('maelis',-.35,1.2,f(-.35,1.2),pi+.45,1.15,{'LeftArm':((0,1,0),66),'RightArm':((0,1,0),-58),'RightForeArm':((1,0,0),-50),'Head':((1,0,0),8)})
    st=stuff((.08,.08,.09),(.30,.30,.33),4,.9,1); [crystal(x,y,f(x,y)-.3,h,w,st,r.uniform(-.1,.1),r.uniform(-.12,.12),x,int(x*7)) for x,y,h,w in ((-3.4,2.6,2.7,.46),(3.1,3.0,3.2,.5),(-5.0,1.2,2.0,.45),(4.9,1.4,2.2,.5),(-2.2,4.2,2.0,.36),(2.0,4.8,2.4,.4))]
    e=glow((.35,.65,1),5); crystal(1.25,.4,f(1.25,.4)-.05,.55,.10,NT('sl').bsdf((.1,.25,.5),Roughness=.1,Emission_Color=(.3,.6,1,1),Emission_Strength=3.5),0,.15,0,4); lamp(1.2,.0,.75,26,(.4,.7,1),.2); [put('d_rocks',x,y,f(x,y),x,1.2) for x,y in((-2.4,-1.8),(2.6,-2.6),(1.6,.9))]; put('q_stand',-1.75,1.5,f(-1.75,1.5),0,1.0); fire(-1.75,1.4,f(-1.75,1.5)+1.64,.75,5,2.6); lamp(-1.75,1.0,2.3,70)
    sparks(260,0,2,0,5,3.5,(.75,.85,1),1.4,.011); sun((.30,1,.16),1.5,(.85,.72,.70),.08); sun((-.5,-1,1.2),.4,(.5,.62,1),.3); return hz
EXP=dict(bramble=-.55,fire=-.55,crown=.0,dawn=-.55,prism=.0,stone=.15,maelis=.1); hz=dict(bramble=bramble,prism=prism,stone=stone,fire=fire_,crown=crown_,dawn=dawn,maelis=maelis)[NM](); hz()
R=sc.render; R.engine='CYCLES'; sc.cycles.samples=SM; sc.cycles.use_denoising=True; sc.cycles.max_bounces=3; sc.cycles.transparent_max_bounces=12; sc.cycles.sample_clamp_indirect=3; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=EXP.get(NM,-.3); R.resolution_x=W_; R.resolution_y=round(W_*440/960); R.image_settings.color_mode='RGB'; R.filepath=f'/tmp/work/liv/st_{NM}.png'; bpy.ops.render.render(write_still=True); print('OK',NM)
