"""v139 weapons and shields in the hand: the same designs as the v137 item pictures (gothic/blender/icons.py), rebuilt light
enough for play. python gear.py [only,names] -> /tmp/work/gear.json + pictures"""
from build import *
import kit
ICO=os.path.join(HERE,'..','..','gothic','blender'); src=open(os.path.join(ICO,'icons.py')).read()
N={'__file__':os.path.join(ICO,'icons.py'),'__name__':'ic'}; exec("import sys,os,math,random,bpy,bmesh\nimport numpy as np\nfrom mathutils import Vector,Matrix\nfrom lib import *\nR=random.Random(1)\n"+src[src.index('# ---------------------------------------------------------------- materials'):src.index("exec(open(")],N)
NAMES=dict(black_leather='bleather',blackwood='bwood',moss='green',ember='copper',shell='coral',snow='white',fur='fur',violet='violet')
def KK_(m):
    if not isinstance(m,str): return m
    if m[0]=='~': m='*'+m[1:]
    return kit.K(NAMES.get(m,m) if m[0]!='*' else ('*'+{'pink':'ff70b0','dark':'401018'}.get(m[1:],m[1:])))
def T(o): return o
def rod(p,r,m,radii=None,cyc=False,smooth=True,res=6,**k):
    p=[Vector(q) for q in p]; n=4 if r<.3 else 5
    if r<.13 and not isinstance(m,str): n=3
    if radii is None: radii=[1]*len(p)
    if len(p)>24: st=max(1,len(p)//(14 if not cyc else 16)); p=p[::st]; radii=radii[::st]
    elif smooth and 3<=len(p)<=6 and not cyc:
        q=curve(p,2); radii=[radii[i//2]*(1-(i%2)/2)+radii[min(len(p)-1,i//2+1)]*(i%2)/2 for i in range(len(q))]; p=q
    return kit.tube(p,r,KK_(m),n,[max(.04,v) for v in radii],cyc=cyc)
def poly_(P,z0,z1,m,bw=.1,holes=()):
    c=bpy.data.curves.new('p','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'
    for Q in (P,*holes): s=c.splines.new('POLY'); s.points.add(len(Q)-1); s.use_cyclic_u=True; [setattr(s.points[i],'co',(x,y,0,1)) for i,(x,y) in enumerate(Q)]
    c.extrude=max(.001,(z1-z0)/2-bw); c.bevel_depth=bw; c.bevel_resolution=0; o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    return kit.mesh([(v.co.x,v.co.y,v.co.z+(z0+z1)/2) for v in me.vertices],[tuple(p.vertices) for p in me.polygons],KK_(m),.5)
def orb(x,y,z,r,m,flat=1): 
    o=kit.ball(0,0,0,r,KK_(m),1,1,flat,7,5); o.location=(x,y,z); return o
def lathe_view(cx,cy,prof,m,seg=12):
    n=min(seg,12 if max(p[0] for p in prof)<3 else 18); return kit.grid(lambda u,v:(cx+prof[round(v*(len(prof)-1))][0]*math.cos(u*math.tau),cy+prof[round(v*(len(prof)-1))][0]*math.sin(u*math.tau),prof[round(v*(len(prof)-1))][1]),n,len(prof)-1,KK_(m),True)
def turn(P,m,x=0,y=0,z=0,seg=40,flat=1,smooth=True):
    n=7 if max(p[0] for p in P)<1.6 else 9; return kit.grid(lambda u,v:(x+P[round(v*(len(P)-1))][0]*math.cos(u*math.tau),y+P[round(v*(len(P)-1))][1],z+P[round(v*(len(P)-1))][0]*math.sin(u*math.tau)*flat),n,len(P)-1,KK_(m),True)
def shell(fn,m,nu=48,nv=36,smooth=True,back=False): return kit.grid(fn,min(nu,12),min(nv,6),KK_(m),thick=.3)
def mesh_(v,f,m,smooth=False,name='m',fix=True): return kit.mesh(v,f,KK_(m),.7 if smooth else .35)
def blade(S,m,fuller=.35,z=0):
    if len(S)>12: k=(len(S)-1)/9; S=[S[round(i*k)] for i in range(10)]
    v=[];f=[]
    for x,y,w,t,*a in S:
        c,s=(math.cos(a[0]),math.sin(a[0])) if a else (1,0); v+=[(x-w*c,y-w*s,z),(x,y,z+t),(x+w*c,y+w*s,z),(x,y,z-t)]
    n=len(S)
    for i in range(n-1): f+=[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for j in range(4)]
    return kit.mesh(v,f+[(0,1,2,3),tuple(range(4*n-4,4*n))],KK_(m),.35)
def wrap_grip(x,y0,y1,r,m,wire=None,n=None): kit.tube([(x,y0,0),(x,(y0+y1)/2,0),(x,y1,0)],r*1.12,KK_(m),6,[.95,1.12,1]); [turn([(r*1.05,-.14),(r*1.42,0),(r*1.05,.14)],wire or m,x,y0+(y1-y0)*t) for t in (.04,.96)]
def skull(x,y,z,s,m='bone',eye=None):
    with kit.at(x,y,z,rx=-math.pi/2,s=s*.95): kit.skull(0,0,0,1,m,eye if eye and eye[0]=='*' else 'hole')
def rivets(P,z,r,m): 
    for x,y in P[::2]: orb(x,y,z,r*1.2,m,.6)
def glyphs(P,z,m,r=.16):
    for L in P: kit.tube([(x,y,z) for x,y in L],max(r,.17),KK_(m),3)
def ring_y(x,y,r,m,h=.4,z=0): turn([(r*.9,-h*.7),(r*1.2,0),(r*.9,h*.7)],m,x,y,z)
def spike(x,y,ang,l,w,z,m): 
    dx,dy=math.cos(ang),math.sin(ang); return kit.mesh([(x-dy*w/2,y+dx*w/2,z),(x+dy*w/2,y-dx*w/2,z),(x+dx*l,y+dy*l,z),(x+dx*l*.3,y+dy*l*.3,z+.35),(x+dx*l*.3,y+dy*l*.3,z-.35)],[(0,2,3),(2,1,3),(1,0,3),(2,0,4),(1,2,4),(0,1,4)],KK_(m),.3)
N.update(K=KK_,rod=rod,poly=poly_,orb=orb,ring=lambda cx,cy,prof,m,seg=12:lathe_view(cx,cy,prof,m),turn=turn,shell=shell,mesh=mesh_,blade=blade,wrap_grip=wrap_grip,skull=skull,rivets=rivets,glyphs=glyphs,ring_y=ring_y,spike=spike,gem=lambda h,s=.55,rough=.06:KK_('*'+h),glow=lambda h,s=3:KK_('*'+h),DARK=lambda **k:KK_('hole'),tube=lambda p,r,m,radii=None,**k:rod(p,r,m,radii,**k),ball=lambda x,y,z,r,m,flat=1:orb(x,y,z,r,m,flat))
exec(open(os.path.join(ICO,'icon_list.py')).read(),N)
C.update(steel=((.30,.31,.34),(1,.98,.94),.6,.42),dark=((.13,.13,.15),(.70,.67,.64),.6,.44),black=((.055,.05,.06),(.55,.48,.44),.6,.44))
KIND={}
ONLY=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else None
# metres per unit, and where the hand holds it
SIZE=dict(sword=(.0385,-10.4),axe=(.037,-9.4),mace=(.036,-9.6),pole=(.053,-5.5),bow=(.037,0),staff=(.050,-3.4),wand=(.034,-4.2),shield=(.044,0))
src_list=open(os.path.join(ICO,'icon_list.py')).read()
import re
def kinds():
    """name -> function, read from the list itself"""
    d={}
    for n,f in re.findall(r"[WP]\('(\w+)',\s*(\w+)",src_list): d[n]=f
    for n in re.findall(r"\bD\('(\w+)'",src_list): d[n]='wand'
    for n in re.findall(r"\bS\('(\w+)'",src_list): d[n]='shield'
    return d
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); KD=kinds(); L=[(n,fn) for n,w,h,fn in N['LIST'] if n in KD and (not ONLY or n in ONLY)]; META=[]; N['place']=lambda *a,**k:None
    kit.BONE.append('gear')
    for i,(n,fn) in enumerate(L):
        N['R'].seed(5); kit.R.seed(5); b=len(kit.PARTS); fn(); k=KD[n]; off=Vector((i%10*16-72,(i//10)*16,0)); s,g=SIZE[k]; gx=0
        if k=='bow': gx=-1.9 if "style" not in src_list[src_list.index(f"'{n}'"):][:60] else -1.6
        M=Matrix.Translation(off)@Matrix.Rotation(math.pi/2,4,'X')
        for o,_ in kit.PARTS[b:]:
            o.data.transform(M@Matrix.LocRotScale(o.location,o.rotation_euler,o.scale) if o.matrix_basis.is_identity is False and o.rotation_mode and False else M@o.matrix_basis); o.matrix_basis=Matrix.Identity(4); o['pid']=i
        META.append(dict(n=n,k=k,off=list(off),s=s,g=g,gx=gx,tris=sum(len(p.vertices)-2 for o,_ in kit.PARTS[b:] for p in o.data.polygons)))
    print('items',len(META),'tris',sum(m['tris'] for m in META),sorted([(m['tris'],m['n']) for m in META])[-6:])
    cull(None,keep=2.5,n=14); finish(None,'/tmp/work/gear',int(sys.argv[2]) if len(sys.argv)>2 else 1024,static=True,docull=False,gain=1.35,esize=512); json.dump(META,open('/tmp/work/gear_meta.json','w'))
    if os.environ.get('SHEET'):
        ob=bpy.context.object; m=bpy.data.materials.new('v'); m.use_nodes=True; t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load('/tmp/work/gear_c.png'); u=m.node_tree.nodes.new('ShaderNodeUVMap'); u.uv_map='new'; m.node_tree.links.new(u.outputs[0],t.inputs[0]); m.node_tree.links.new(t.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.8
        ob.data.materials.clear(); ob.data.materials.append(m)
        for p in ob.data.polygons: p.material_index=0
        co=ob.data.vertices; rows=(len(META)+9)//10
        for a in ob.data.vertices:
            r=round(a.co.y/16); a.co.z+=(rows-1-r)*42; a.co.y-=r*16
        S=bpy.context.scene; cd=bpy.data.cameras.new('c'); cd.type='ORTHO'; c=bpy.data.objects.new('c',cd); S.collection.objects.link(c); S.camera=c; W_=165; H_=rows*42+4; cd.ortho_scale=max(W_,H_); c.location=(0,-200,(rows-1)*21); c.rotation_euler=(math.pi/2,0,0); S.render.resolution_x=1650; S.render.resolution_y=int(H_*10); cd.clip_end=900
        l=bpy.data.lights.new('s','SUN'); l.energy=3; lo=bpy.data.objects.new('s',l); lo.rotation_euler=(.9,.3,.3); S.collection.objects.link(lo); S.world.node_tree.nodes['Background'].inputs[1].default_value=.7; S.cycles.samples=8; S.cycles.use_denoising=True; S.render.filepath=os.environ['SHEET']; bpy.ops.render.render(write_still=True)
