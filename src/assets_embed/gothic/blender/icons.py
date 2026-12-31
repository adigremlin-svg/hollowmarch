"""v137 item pictures for Hollowmarch: every weapon, armour piece, jewel, potion, rune and shard, modelled in code and
rendered with one light set. One inventory cell = 10 units. Run: python icons.py OUT_DIR [part/parts] [name filter]"""
import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import *
import bmesh, numpy as np
OUT=sys.argv[1]; PART=[int(v) for v in (sys.argv[2] if len(sys.argv)>2 else '0/1').split('/')]; ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else None
PPU=float(os.environ.get('PPU','12')); R=random.Random(1)
# ---------------------------------------------------------------- materials
C=dict(steel=((.30,.31,.34),(.95,.93,.88),.92,.30),dark=((.085,.085,.095),(.62,.58,.54),.9,.34),black=((.035,.032,.036),(.40,.36,.34),.85,.36),gold=((.62,.34,.09),(1,.80,.42),.95,.28),bronze=((.30,.17,.07),(.85,.58,.28),.92,.36),
 copper=((.40,.15,.07),(.95,.55,.35),.92,.34),salt=((.55,.60,.64),(.95,.97,1),.25,.30),ice=((.22,.42,.60),(.85,.95,1),.35,.18),sea=((.05,.20,.24),(.45,.80,.78),.7,.34),moss=((.10,.16,.06),(.45,.55,.25),.2,.6),blood=((.26,.018,.014),(.75,.20,.12),.6,.36),
 ember=((.20,.05,.02),(1,.45,.15),.7,.4),leather=((.17,.075,.032),(.46,.27,.14),0,.55),hide=((.26,.15,.075),(.55,.38,.22),0,.65),black_leather=((.045,.032,.028),(.24,.18,.14),.05,.5),cloth=((.20,.17,.14),(.42,.37,.31),0,.85),red=((.24,.022,.018),(.50,.10,.07),0,.8),
 green=((.045,.11,.05),(.18,.30,.14),0,.8),blue=((.035,.06,.16),(.16,.24,.45),0,.8),violet=((.11,.035,.17),(.36,.18,.48),0,.8),ash=((.13,.125,.13),(.36,.35,.36),0,.85),white=((.52,.50,.46),(.80,.78,.72),0,.8),bone=((.50,.40,.26),(.92,.84,.66),0,.5),
 wood=((.15,.075,.034),(.42,.26,.13),0,.6),ashwood=((.30,.22,.14),(.60,.48,.33),0,.6),blackwood=((.05,.036,.03),(.24,.17,.12),0,.55),stone=((.17,.16,.155),(.46,.43,.40),0,.8),parch=((.50,.38,.21),(.78,.65,.42),0,.8),shell=((.62,.52,.50),(.98,.90,.86),.15,.25))
def K(n):
    if not isinstance(n,str): return n
    if n[0]=='*': return glow(HEX.get(n[1:],n[1:]))
    if n[0]=='~': return gem(HEX.get(n[1:],n[1:]))
    b,e,m,r=C[n]; f=n in('leather','hide','black_leather','cloth','red','green','blue','violet','ash','white','parch','stone','bone')
    return mat(n,b,e,metal=m,rough=r,scale=1.3 if f else .9,bump=.45 if f else .2,fine=.5 if f else .15,wear=.7,radius=.16,grime=.55)
HEX=dict(red='ff2a18',fire='ff6a18',gold='ffc040',cyan='58d8ff',ice='a8e8ff',green='7dff58',violet='b868ff',white='fff4dc',pink='ff70b0',blue='3a78ff',dark='401018')
def rgb(h): return tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))
def glow(h,s=3.0):
    m=bpy.data.materials.new('glow'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; c=rgb(h); b.inputs['Base Color'].default_value=(*c,1); b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=s; b.inputs['Roughness'].default_value=.4; return m
def gem(h,s=.55,rough=.06):
    """a cut stone: dark in the depth, bright where it faces the light"""
    m=bpy.data.materials.new('gem'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; c=rgb(h); L=nt.links
    lw=nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.62; cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(*[min(1,v*.85+.05) for v in c],1); cr.color_ramp.elements[1].color=(*[v*.05 for v in c],1); 
    g=nt.nodes.new('ShaderNodeNewGeometry'); d=nt.nodes.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; d.inputs[1].default_value=(-.62,.62,.48); L.new(g.outputs['Normal'],d.inputs[0]); q=nt.nodes.new('ShaderNodeMapRange'); q.inputs[1].default_value=-.2; q.inputs[2].default_value=.95; q.inputs[3].default_value=.62; q.inputs[4].default_value=-.42; L.new(d.outputs['Value'],q.inputs[0])
    ad=nt.nodes.new('ShaderNodeMath'); ad.operation='ADD'; ad.use_clamp=True; L.new(lw.outputs['Facing'],ad.inputs[0]); L.new(q.outputs[0],ad.inputs[1]); L.new(ad.outputs[0],cr.inputs[0])
    L.new(cr.outputs[0],b.inputs['Base Color']); L.new(cr.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=s; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=.55; b.inputs['Coat Weight'].default_value=.45; b.inputs['Coat Roughness'].default_value=.03; return m
def glass(h):
    m=bpy.data.materials.new('glass'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*[.5+.5*v for v in rgb(h)],1); b.inputs['Transmission Weight'].default_value=1; b.inputs['Roughness'].default_value=.04; b.inputs['IOR'].default_value=1.25; return m
# ---------------------------------------------------------------- shapes
def mesh(v,f,m,smooth=False,name='m',fix=True):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f)
    if fix: bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=smooth
    o=link(name,me,K(m)); 
    if smooth and hasattr(me,'shade_smooth_by_angle'): me.shade_smooth_by_angle(angle=.7)
    return o
def ccw(P):
    a=sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))); return P if a>0 else P[::-1]
def plate(P,z0,z1,m,bw=.25,holes=()): return poly(ccw(P),z0,z1,K(m),bw,[ccw(h) for h in holes])
def mir(P): return P+[(-x,y) for x,y in P[::-1]]
def rod(p,r,m,radii=None,**k): return tube(p,r,K(m),radii,**k)
def orb(x,y,z,r,m,flat=1): return ball(x,y,z,r,K(m),flat)
def blade(S,m,fuller=.35,z=0):
    """S: (x, y, half width, thickness, edge angle) from guard to point; diamond section with a shallow groove"""
    v=[];f=[]
    for x,y,w,t,*a in S:
        c,s=(math.cos(a[0]),math.sin(a[0])) if a else (1,0)
        for u,h in ((-1,0),(-.42,1),(0,1-fuller),(.42,1),(1,0),(0,-.5)): v.append((x+u*w*c,y+u*w*s,z+h*t))
    n=len(S)
    for i in range(n-1):
        for j in range(6): a=i*6+j; b=i*6+(j+1)%6; f.append((a,b,b+6,a+6))
    f+=[tuple(range(6)),tuple(range((n-1)*6,n*6))]; return mesh(v,f,m)
def turn(P,m,x=0,y=0,z=0,seg=40,flat=1,smooth=True):
    """lathe about the upright axis; P: (radius, height)"""
    v=[];f=[];n=len(P)
    for i in range(seg):
        a=i/seg*math.tau
        for r,h in P: v.append((x+r*math.cos(a),y+h,z+r*math.sin(a)*flat))
    for i in range(seg):
        for j in range(n-1): a=i*n+j; b=((i+1)%seg)*n+j; f.append((a,b,b+1,a+1))
    return mesh(v,f,m,smooth)
def shell(fn,m,nu=48,nv=36,smooth=True,back=False):
    """a curved sheet from fn(u,v) with u,v in 0..1"""
    v=[Vector(fn(i/nu,j/nv)) for j in range(nv+1) for i in range(nu+1)]; w=nu+1; f=[(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i) for j in range(nv) for i in range(nu)]
    o=mesh(v,f,m,smooth); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.35; s.offset=-1; return o
def cut(x,y,z,r,m,n=8,h=.6,sx=1,sy=1,table=.55,rot=.39):
    """a faceted stone seen from above"""
    v=[(x,y,z+h*r)];A=[]
    for k,(q,hh,off) in enumerate(((table,h,0),((table+1)/2+.06,h*.62,.5),(1,h*.15,0),(1,-.1,0))):
        A.append(len(v)); v+=[(x+q*r*sx*math.cos((i+off)/n*math.tau+rot),y+q*r*sy*math.sin((i+off)/n*math.tau+rot),z+hh*r) for i in range(n)]
    f=[(0,A[0]+i,A[0]+(i+1)%n) for i in range(n)]
    f+=[(A[0]+i,A[1]+i,A[0]+(i+1)%n) for i in range(n)]+[(A[0]+(i+1)%n,A[1]+i,A[1]+(i+1)%n) for i in range(n)]
    f+=[(A[1]+i,A[2]+(i+1)%n,A[1]+(i+1)%n) for i in range(n)]+[(A[1]+i,A[2]+i,A[2]+(i+1)%n) for i in range(n)]+[(A[2]+i,A[3]+i,A[3]+(i+1)%n,A[2]+(i+1)%n) for i in range(n)]
    return mesh(v,f,m)
def crystal(x,y,z,l,r,ang,m,lean=.25,n=6):
    d=Vector((math.cos(ang)*math.cos(lean),math.sin(ang)*math.cos(lean),math.sin(lean))); a=d.orthogonal().normalized(); b=d.cross(a); o=Vector((x,y,z)); v=[];f=[]
    for t,q in ((0,.75),(.68,1),(1,.04)): v+=[tuple(o+d*l*t+(a*math.cos(i/n*math.tau)+b*math.sin(i/n*math.tau))*r*q) for i in range(n)]
    for j in range(2): f+=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n)]
    f+=[tuple(range(n)),tuple(range(2*n,3*n))]; return mesh(v,f,m)
def bezel(x,y,z,r,g,m='gold',**k): ring(x,y,[(r*.8,z-.4),(r*.86,z+.25*r),(r*1.08,z+.32*r),(r*1.3,z+.1*r),(r*1.36,z-.5)],K(m),48); cut(x,y,z,r*.9,g,**k)
def skull(x,y,z,s,m='bone',eye=None):
    o=orb(x,y,z,s,m); o.scale=(1,1.02,.95); j=plate([(x-s*.62,y-s*.55),(x-s*.5,y-s*1.35),(x+s*.5,y-s*1.35),(x+s*.62,y-s*.55)],z-.1*s,z+.62*s,m,.18*s)
    for q in (-1,1): e=orb(x+q*s*.40,y-s*.12,z+s*.74,s*.29,eye or DARK()); e.scale=(1,1,.8)
    orb(x,y-s*.52,z+s*.86,s*.13,DARK())
    for k in range(-2,3): rod([(x+k*s*.18,y-s*.92,z+s*.66),(x+k*s*.18,y-s*1.34,z+s*.62)],s*.035,DARK())
def wrap_grip(x,y0,y1,r,m,wire=None,n=None):
    rod([(x,y0,0),(x,(y0+y1)/2,0),(x,y1,0)],r,m,[.9,1.12,.95]); n=n or max(4,int((y1-y0)/.95))
    P=[(x+r*1.1*math.cos(t),y0+(y1-y0)*(t/(n*math.tau)),r*1.1*math.sin(t)) for t in [i/14*math.tau for i in range(n*14+1)]]; rod(P,.14,wire or m,res=2)
def rivets(P,z,r,m): 
    for x,y in P: orb(x,y,z,r,m,.6)
def cord(P,r,m): rod(P,r,m)
def place(rz=0,ry=0,rx=0,s=1,dx=0,dy=0):
    M=Matrix.Translation((dx,dy,0))@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(s,4)
    for o in bpy.data.objects:
        if o.type not in('CAMERA','LIGHT') and not o.get('k'): o.matrix_world=M@o.matrix_basis; o['k']=1
def fit(w,h,m=.45):
    """centres the piece and makes it fill its cells"""
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); P=[]; O=[o for o in bpy.data.objects if o.type not in('CAMERA','LIGHT')]
    for o in O:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); c=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',c); c=c.reshape(-1,3)
        if len(c): W=np.array(o.matrix_world); P.append((c@W[:3,:3].T+W[:3,3])[:,:2])
        bpy.data.meshes.remove(me)
    P=np.concatenate(P); lo,hi=P.min(0),P.max(0); s=min((w*10-2*m)/(hi[0]-lo[0]),(h*10-2*m)/(hi[1]-lo[1]),1.45); c=(lo+hi)/2; M=Matrix.Scale(s,4)@Matrix.Translation((-c[0],-c[1],0))
    for o in O: o.matrix_world=M@o.matrix_world
def glyphs(P,z,m,r=.16):
    for L in P: rod([(x,y,z) for x,y in L],r,m,smooth=False)
# ---------------------------------------------------------------- weapons (upright, 10 wide)
def sword(L=19,w=1.45,m='steel',g='bronze',grip='leather',stone='~red',style='cross',curve=0,barb=0,runes=None,taper=.72,point=2.6,saw=0,flame=0,H=30,fuller=.4,two=False,wide=0):
    gl=7.6 if two else 5.6; y0=-H/2+1.1+gl+1.5; top=min(H/2-.6,y0+L); n=26; S=[]
    for i in range(n+1):
        t=i/n; y=y0+(top-y0)*t; ww=w*(1-(1-taper)*t)*(1+wide*math.sin(t*math.pi)); tip=(top-y)/point; ww*=min(1,max(.02,tip)**.8); x=curve*(t*t-.18)*3; ww*=1+flame*math.sin(t*22)*.22; ww*=1+(saw*.24 if i%2 else 0); S.append((x+flame*math.sin(t*11)*.35,y,ww,.55*(1-.4*t)))
    blade(S,m,fuller)
    if runes:
        for k in range(5): y=y0+3+k*(top-y0-7)/4.6; t=(y-y0)/(top-y0); x=curve*(t*t-.18)*3; glyphs([[(x-.35,y-.6),(x,y+.6),(x+.35,y-.6)],[(x,y+.6),(x,y-.9)]] if k%2 else [[(x-.35,y),(x+.35,y+.5)],[(x,y-.8),(x,y+.9)]],.52,runes,.12)
    for k in range(barb):
        for s in (-1,1): y=y0+2+k*3.6; t=(y-y0)/(top-y0); plate([(s*w*.7,y),(s*(w+1.5),y+2.2),(s*w*.7,y+1.7)],-.2,.25,m,.12)
    if style=='cross': plate(mir([(0,y0-1.0),(2.6,y0-.8),(4.3,y0-.2),(4.5,y0+.7),(2.4,y0+.35),(0,y0+.7)]),-.6,.75,g,.25)
    elif style=='horn': 
        for s in (-1,1): rod([(0,y0-.3,.1),(s*2.2,y0-.6,.2),(s*3.9,y0+.5,.3),(s*4.2,y0+2.7,.2)],.75,g,[1.2,1.1,.8,.08])
    elif style=='wing':
        for s in (-1,1):
            for k in range(3): rod([(0,y0-.2-k*.3,.2),(s*2.4,y0-.4-k*.55,.4),(s*(4.4-k*.6),y0+1.7-k*1.4,.2)],.5,g,[1.2,1,.1])
    elif style=='down':
        for s in (-1,1): rod([(0,y0+.1,.1),(s*2.4,y0+.2,.2),(s*3.9,y0-1.0,.2),(s*3.5,y0-2.2,.2)],.62,g,[1.2,1,.9,.35])
    elif style=='skull': plate(mir([(0,y0-.9),(3.6,y0-1.2),(4.4,y0+.4),(2.6,y0+.2),(0,y0+.8)]),-.6,.5,g,.25); skull(0,y0+.3,.8,1.35,'bone','*fire')
    if style!='skull' and stone: cut(0,y0-.12,.7,.95,stone,8,.55)
    wrap_grip(0,y0-1-gl,y0-.9,.62,grip,g); orb(0,y0-1.7-gl,0,1.05,g,.8)
    if stone: cut(0,y0-1.7-gl,.65,.55,stone,6)
def axe(m='steel',g='bronze',haft='wood',stone=None,double=False,size=1,spike=True,notch=0,H=30,glowe=None,hook=False):
    rod([(0,-H/2+1,0),(.1,0,0),(0,H/2-3,0)],.68,haft,[1.05,.95,1.05]); wrap_grip(0,-H/2+2,-H/2+8,.72,'black_leather',g); orb(0,-H/2+1,0,.95,g); y=H/2-6.3
    q=size
    for s in ((1,-1) if double else (1,)):
        o=[(s*.4,y-1.4),(s*1.7*q,y-1.7),(s*3.1*q,y-4.6*q),(s*4.3*q,y-2.4*q),(s*4.7*q,y),(s*4.3*q,y+2.5*q),(s*3.0*q,y+4.4*q),(s*1.7*q,y+1.8),(s*.4,y+1.5)]
        plate(o,-.5,.75,m,.46); plate([(s*.5,y-.9),(s*1.9*q,y-1.0),(s*2.8*q,y-2.6*q),(s*3.2*q,y),(s*2.8*q,y+2.5*q),(s*1.9*q,y+1.1),(s*.5,y+1.0)],.6,.95,g if not glowe else 'black',.16)
        if glowe: glyphs([[(s*1.6*q,y-.5),(s*2.4*q,y),(s*1.6*q,y+.6)],[(s*2.6*q,y-1.4),(s*2.7*q,y+1.4)]],1.0,glowe,.14)
    if not double:
        if hook: rod([(-.3,y,.1),(-2.4,y+.4,.1),(-3.6,y-1.6,.1)],.75,m,[1.1,.9,.06])
        else: plate([(-.4,y-1.0),(-1.6,y-1.2),(-3.7,y),(-1.6,y+1.2),(-.4,y+1.0)],-.4,.5,m,.3)
    ring(0,y,[(0,.98),(.75,.98),(1.15,.6),(1.2,-.4)],K(g),32); 
    if stone: cut(0,y,1.0,.75,stone)
    if spike: blade([(0,y+1.5,.75,.6),(0,y+3,.62,.5),(0,H/2-.6,.04,.1)],m)
    for k in range(2): ring_y(0,y-2.6-k*1.0,.82,g)
def ring_y(x,y,r,m,h=.4,z=0): turn([(r*.8,-h/2),(r*1.12,-h/2),(r*1.2,0),(r*1.12,h/2),(r*.8,h/2)],m,x,y,z,24)
def mace(m='steel',g='bronze',haft='wood',stone=None,style='flange',H=30,glowe=None,size=1):
    rod([(0,-H/2+1,0),(0,0,0),(0,H/2-5,0)],.7,haft,[1.05,.95,1.1]); wrap_grip(0,-H/2+2,-H/2+8,.75,'black_leather',g); orb(0,-H/2+1,0,1,g); y=H/2-5.2; q=size
    if style=='flange':
        turn([(.6,-3.6),(1.2,-3.2),(1.3,2.9),(.7,3.5),(0,4.6)],g,0,y)
        for i in range(7):
            a=i/7*math.tau+.35; o=plate([(1.0,-2.9),(2.3,-2.0),(3.6*q,.2),(2.6,2.1),(1.0,3.0)],-.22,.22,m,.16); o.matrix_basis=Matrix.Translation((0,y,0))@Matrix.Rotation(a,4,'Y')
    elif style=='hammer':
        plate([(-4.4*q,-2.3),(4.4*q,-2.3),(4.4*q,2.3),(-4.4*q,2.3)],-2,2,m,.55).location.y+=y
        for s in (-1,1): plate([(s*3.0*q,-2.7),(s*4.7*q,-2.7),(s*4.7*q,2.7),(s*3.0*q,2.7)],-2.4,2.4,g,.4).location.y+=y
        ring(0,y,[(0,2.4),(1.3,2.4),(1.6,1.9)],K(g),32); turn([(1,0),(1.2,.4),(.2,2.2)],g,0,y+2.1)
        if glowe: glyphs([[(-2.4,y-1),(-1.9,y+1)],[(-2.6,y+.2),(-1.6,y+.4)],[(2.4,y-1),(1.9,y+1)],[(2.6,y+.2),(1.6,y+.4)]],2.05,glowe,.16)
    elif style=='star':
        orb(0,y,0,2.5*q,m)
        for a,b in [(i/8*math.tau,0) for i in range(8)]+[(i/5*math.tau+.3,.85) for i in range(5)]+[(0,1.57)]: d=Vector((math.cos(a)*math.cos(b),math.sin(a)*math.cos(b),math.sin(b))); o=Vector((0,y,0)); rod([o+d*2.1*q,o+d*3.2*q,o+d*4.3*q],.7,g,[1,.6,.05])
    elif style=='spade': blade([(0,y-3.2,2.0,.5),(0,y-2.6,3.0,.6),(0,y+1,2.9,.6),(0,y+3,2.0,.5),(0,y+4.6,.2,.2)],m,.7); rod([(0,y-6,0),(0,y-2,.4)],.95,g,[1,1.3])
    elif style=='bell': turn([(2.9*q,-3.6),(3.1*q,-3.3),(2.4*q,-1.2),(2.1*q,1.6),(1.2,2.9),(.5,3.2),(.5,4.0)],m,0,y); ring_y(0,y-2.6,2.72*q,g); ring_y(0,y+1.6,2.05*q,g); orb(0,y-3.7,.4,1,g)
    elif style=='club':
        turn([(.7,-6.5),(1.3,-4),(2.3,-.5),(2.5,2.4),(1.7,4.1),(0,4.4)],haft,0,y,seg=9,smooth=False)
        for k in range(3): ring_y(0,y-2.6+k*2.5,1.95+k*.35,m,.7)
        for a in range(9): 
            for k in range(2): t=a/9*math.tau+k*.35; d=Vector((math.cos(t),0,math.sin(t))); o=Vector((0,y-1.4+k*2.5,0)); rod([o+d*1.9,o+d*3.3],.32,m,[1,.05])
    if stone: cut(0,y,2.45 if style!='flange' else 1.2,.95,stone)
def pole(m='steel',g='bronze',haft='wood',style='glaive',stone=None,H=40,tassel='red',glowe=None):
    top=H/2-.6; y=top-14
    rod([(0,-H/2+.8,0),(0,0,0),(0,y+1,0)],.62,haft); blade([(0,-H/2+3,.6,.5),(0,-H/2+.5,.05,.1)],m)
    for k in (0,5.5,11): ring_y(0,-H/2+4+k,.78,g)
    if style=='bill': blade([(0,y,.8,.6),(.1,y+5,1.1,.5),(0,y+9,.8,.45),(0,top,.05,.1)],m); rod([(.6,y+3,.1),(3.1,y+4.2,.1),(3.9,y+7.6,.1),(2.2,y+9.4,.1)],.95,m,[1.2,1.1,.8,.06]); plate([(-.6,y+3),(-3.4,y+5),(-.6,y+5.6)],-.25,.3,m,.2)
    elif style=='glaive': blade([(0,y,1.0,.6),(.5,y+3,1.9,.6),(.9,y+7,2.3,.5),(.5,y+10.5,1.9,.4),(-.6,top-1,.7,.3),(-1.4,top,.04,.1)],m,.3); plate([(-.5,y+3.4),(-2.8,y+5.4),(-.7,y+5.6)],-.2,.3,m,.16)
    elif style=='halberd':
        blade([(0,y+4,.7,.6),(0,y+9,.7,.5),(0,top,.04,.1)],m); u=y+4.2; plate([(.4,u-1.4),(1.8,u-1.6),(3.4,u-3.9),(4.5,u),(3.4,u+3.7),(1.8,u+1.7),(.4,u+1.5)],-.45,.7,m,.42); plate([(-.4,u-1),(-2.2,u-.4),(-4.2,u-2),(-2.6,u+1.5),(-.4,u+1.2)],-.35,.5,m,.28); ring(0,u,[(0,.95),(.7,.95),(1.1,.5)],K(g),24)
    elif style=='harpoon':
        blade([(0,y+2,.5,.5),(0,y+8,.6,.5),(0,top-3,.95,.5),(0,top,.04,.1)],m)
        for k,s in enumerate((1,-1,1,-1)): rod([(0,top-4.2-k*1.7,.1),(s*1.4,top-5-k*1.7,.1),(s*2.9,top-7-k*1.7,.1)],.45,m,[1.2,1,.05])
        rod([(.6,y+1,.3),(1.8,y-2,.4),(.2,y-5,.8),(-1.7,y-8,.4),(.3,y-11,.7)],.28,'hide')
    elif style=='trident':
        blade([(0,y+3,.7,.6),(0,top-4,.8,.5),(0,top,.04,.1)],m)
        for s in (-1,1): rod([(0,y+3.4,.1),(s*2.4,y+4,.1),(s*3.4,y+6.4,.1),(s*3.0,y+11.6,.1)],.7,m,[1.2,1.1,.95,.04])
    elif style=='rib':
        for s in (-1,1): rod([(0,y+1,.1),(s*1.8,y+4.5,.2),(s*2.5,y+9,.1),(s*.7,top-.2,.1)],.8,m,[1.2,1.1,.85,.05])
        blade([(0,y+2,.5,.5),(0,y+9,.5,.4),(0,y+11,.04,.1)],m)
    turn([(.7,0),(1.25,.6),(1.0,1.6),(1.2,2.4),(.8,3)],g,0,y-.6)
    if tassel: 
        for k in range(9): x=(k-4)*.32; rod([(x*.4,y-.7,.7),(x,y-2.4,1.0),(x*1.3,y-4.6,.6)],.24,tassel,[1,1,.3])
    if stone: cut(0,y+.6,1.15,.85,stone)
    if glowe: glyphs([[(0,y+4),(0,y+8)],[(-.5,y+5),(.5,y+6)],[(-.4,y+7.4),(.5,y+6.8)]],.72,glowe,.16)
def bow(m='wood',g='bronze',style='long',string='white',stone=None,H=40,glowe=None):
    a=H/2-1.2
    if style=='long': P=[(1.6,-a),(-.4,-a*.72),(-2.4,-a*.38),(-2.7,0),(-2.4,a*.38),(-.4,a*.72),(1.6,a)]
    else: P=[(2.7,-a),(3.2,-a*.86),(.6,-a*.68),(-2.6,-a*.36),(-2.0,0),(-2.6,a*.36),(.6,a*.68),(3.2,a*.86),(2.7,a)]
    r=[.45]+[1.0]*(len(P)-2)+[.45]; r[len(P)//2]=1.35; rod([(x+.4,y,0) for x,y in P],.72,m,r); e=P[0][0]+.4
    rod([(e,-a+.4,.1),(e+.1,0,.1),(e,a-.4,.1)],.13,string if not glowe else glowe)
    wrap_grip(P[len(P)//2][0]+.35,-2.6,2.6,.98,'black_leather',g)
    for s in (-1,1):
        ring_y(P[len(P)//2][0]+.4,s*2.9,1.05,g,.6)
        if style=='horn': rod([(-2.2,s*a*.36,.2),(-4.0,s*a*.46,.3),(-3.8,s*a*.62,.2)],.55,g,[1.2,.9,.05])
        if style=='wyrm':
            for k in range(5): y=s*(3.6+k*2.1); rod([(-2.0+k*.12,y,.3),(-3.7+k*.2,y+s*.9,.3)],.42,'bone',[1,.05])
        if style=='storm': crystal(-1.6,s*a*.40,.4,3.4,.62,math.pi-s*.6,'~cyan',.2); crystal(-.6,s*a*.55,.4,2.4,.5,math.pi-s*.4,'~cyan',.2)
    if stone: cut(P[len(P)//2][0]+.35,0,1.1,.8,stone)
def staff(m='wood',g='bronze',head='flame',stone='~fire',H=40,twist=0):
    top=H/2-1; y=top-7
    rod([(0,-H/2+.8,0),(.25*(1+twist),-H/4,0),(-.2*(1+twist),0,.1),(.15,H/5,0),(0,y-.5,0)],.66,m,[.8,1,.95,1.05,1.25]); turn([(.2,-.9),(.9,0),(.7,1.6)],g,0,-H/2+1.2)
    for v in (-6,-1.5): ring_y(0,v,.86,g)
    wrap_grip(0,-5,-2.2,.8,'black_leather',g)
    if head=='flame':
        for s in (-1,1): rod([(0,y-.8,.1),(s*2.6,y+.6,.3),(s*3.1,y+3.8,.2),(s*1.5,y+6.4,.1)],.62,m,[1.3,1.1,.8,.06])
        rod([(0,y-.6,-.5),(0,y+1.4,-1),(.3,y+2,-.8)],.5,m); orb(0,y+2.7,.2,1.75,stone if stone[0]!='~' else gem(HEX.get(stone[1:],stone[1:]),1.4,.2)); ring_y(0,y-.9,1.15,g,.7)
    elif head=='sigil': ring(0,y+2.6,[(2.8,-.4),(2.8,.35),(3.2,.55),(3.7,.3),(3.75,-.5)],K(g)); glyphs([[(-2.3,y+1.2),(2.3,y+1.2),(0,y+5.2),(-2.3,y+1.2)]],.2,g,.24); cut(0,y+2.6,.4,1.25,stone); [spike(3.6*math.cos(t),y+2.6+3.6*math.sin(t),t,1.4,1,.1,K(g)) for t in (0,.78,1.57,2.36,3.14)]
    elif head=='glass':
        turn([(.9,-1.4),(1.5,0),(1.1,.7)],g,0,y)
        for l,r_,a,ln in ((7.4,1.15,1.57,.1),(5.2,.85,2.1,.2),(5.0,.85,1.0,.2),(3.4,.65,2.6,.3),(3.2,.65,.5,.3)): crystal(0,y+.2,.2,l,r_,a,stone,ln)
    elif head=='star':
        orb(0,y+3,.2,1.5,gem(HEX.get(stone[1:],stone[1:]),2.2,.2))
        for k in range(8): t=k/8*math.tau+math.pi/8*0; spike(1.7*math.cos(t),y+3+1.7*math.sin(t),t,2.4 if k%2==0 else 1.4,.9,.1,K(g))
        ring(0,y+3,[(2.0,-.2),(2.05,.3),(2.35,.3),(2.4,-.2)],K(g)); ring_y(0,y-1,1.1,g,.7)
    elif head=='crook': rod([(0,y-1,0),(-.3,y+3,.1),(1.0,y+6.6,.2),(3.6,y+5.8,.2),(3.5,y+3,.2),(1.7,y+2.7,.3)],.72,m,[1.2,1.1,1.05,.9,.75,.3]); orb(1.95,y+4.4,.4,1.0,stone if stone[0]!='~' else gem(HEX.get(stone[1:],stone[1:]),1.4,.2))
    elif head=='crozier':
        P=[(3.0*(1-.13*t)*math.cos(math.pi-t),y+3.2+3.0*(1-.13*t)*math.sin(math.pi-t),.1) for t in [i*.32 for i in range(19)]]; rod([(0,y-1,0),(-2.4,y+1,.1)]+P[1:],.62,g,None); cut(0,y+3.2,.4,.95,stone)
    elif head=='lantern':
        turn([(1.9,-.1),(2.0,.4),(1.6,.6)],g,0,y+.4); turn([(1.6,0),(2.1,.4),(1.0,1.6),(.2,2.2)],g,0,y+4.6); orb(0,y+2.9,0,1.3,glow(HEX.get(stone[1:],stone[1:]),4))
        for k in range(6): a=k/6*math.tau+.3; rod([(1.75*math.cos(a),y+.8,1.75*math.sin(a)),(1.75*math.cos(a),y+4.8,1.75*math.sin(a))],.2,g)
def wand(m='bone',g='bronze',stone='~green',style='bone',H=20):
    y=H/2-5
    if style=='bone': rod([(-.4,-H/2+1,0),(.3,-3,0),(-.1,y,0)],.72,m,[1,.85,1]); [orb(x,-H/2+1.3,0,.85,m) for x in (-.9,.2)]; [rod([(0,y-.4,.1),(s*1.5,y+1,.3),(s*1.3,y+3.6,.2)],.5,m,[1.2,1,.06]) for s in (-1,1)]; orb(0,y+1.7,.3,1.2,stone if stone[0]!='~' else gem(HEX.get(stone[1:],stone[1:]),1.2,.15)); wrap_grip(0,-5.6,-2,.85,'black_leather',g)
    elif style=='skull': rod([(0,-H/2+1,0),(.1,0,0),(0,y,0)],.66,m,[.7,1,1.1]); skull(0,y+1.9,.2,2.0,'bone','*'+stone[1:]); wrap_grip(0,-6.4,-2.4,.85,'black_leather',g); ring_y(0,y-.6,1.0,g,.7); orb(0,-H/2+1,0,.85,g)
    elif style=='glass': rod([(0,-H/2+1,0),(0,y,0)],.55,g); wrap_grip(0,-6.4,-2,.8,'black_leather',g); crystal(0,y-.6,.1,6.2,1.05,1.57,stone,.1); [crystal(0,y-.6,.1,3.2,.65,a,stone,.2) for a in (.75,2.4)]; ring_y(0,y-.5,1.2,g,.8); cut(0,-H/2+1.5,.3,.9,stone)
    elif style=='hand':
        rod([(0,-H/2+1,0),(0,-1,0),(0,y-1.2,0)],.7,m,[.8,1,1.3]); orb(0,y-.2,0,1.35,m,.7); wrap_grip(0,-6.4,-2.4,.9,'black_leather',g)
        for k,(x,l) in enumerate(((-1.5,3.0),(-.6,4.4),(.45,4.6),(1.4,3.6))): rod([(x*.7,y,.2),(x*1.25,y+l*.5,.9),(x*.8,y+l,.9)],.36,m,[1.2,1,.5])
        rod([(1.0,y-.6,.3),(2.6,y+.6,.9),(2.0,y+2.0,1.4)],.36,m,[1.2,1,.4]); orb(0,y+2.1,1.0,1.1,gem(HEX.get(stone[1:],stone[1:]),2,.15))
    elif style=='bell': rod([(0,-H/2+1,0),(0,y-2,0)],.6,m); wrap_grip(0,-7,-2,.8,'black_leather',g); turn([(3.1,-3.0),(3.3,-2.7),(2.5,-.6),(2.2,1.9),(1.2,3.1),(.4,3.4),(.35,4.4)],g,0,y); orb(0,y-3.0,.4,.9,'*'+stone[1:]); ring_y(0,y-1.6,2.85,m)
# ---------------------------------------------------------------- armour
def body(m,trim='gold',style='plate',pauldron=True,stone=None,cloth='red',spikes=0,glowe=None,tex=None):
    """a breastplate on a 20 x 30 field"""
    hw=lambda v:(5.3+2.3*v**1.6-1.0*math.sin(v*math.pi)*.9) if v<.86 else (7.6-(v-.86)/.14*3.6)
    def f(u,v,ex=0):
        y=-9+18.5*v; a=(u-.5)*math.pi*.98; w=hw(v)+ex; x=w*math.sin(a); z=(4.0+ex)*math.cos(a)
        ch=math.exp(-((v-.66)/.17)**2)*math.exp(-((abs(x)-3.0)/2.3)**2)*1.15; ab=0
        if style in('plate','salt'): z+=ch+.55*max(0,1-abs(x)/1.1)*(v>.18)
        if style=='robe': z+=.42*math.sin(x*2.6+math.sin(y*.35)*1.6)*(1-v*.6)+ch*.5
        if style=='padded': z+=.34*abs(math.cos(x*1.15))**.5+ch*.5; z-=.22*(abs(((y+30)%2.6)-1.3)<.16)
        if style=='mail': z+=.17*(math.sin(x*5.2+(int((y+40)/.55)%2)*math.pi)+math.cos((y)*math.tau/.55))+ch*.7
        if style=='scale': r=int((y+40)/1.15); q=((y+40)/1.15)%1; p=((x/1.35+(r%2)*.5)%1)-.5; z+=.5*(1-q)*(1 if abs(p)<.5*math.sqrt(max(0,q+.25)) else .55)+ch*.7
        if style=='ribs': z+=.9*max(0,math.sin((y-abs(x)*.42)*2.05))*(v>.12)*(v<.80)*min(1,abs(x)/1.1)+.8*max(0,1-abs(x)/.8)+ch*.3
        return (x,y,z)
    fine=style in('mail','scale'); shell(f,m,200 if fine else 96,240 if fine else 90)
    # neck, waist, tassets
    P=[(3.9*math.sin(a),9.2+.9*math.sin(a)**2-(1.9*(1 if style!='robe' else 1.7) if math.cos(a)>0 else .25)*math.cos(a)-(1.1 if math.cos(a)<0 else 1.1)+1.1*0,4.9*math.cos(a)-.3) for a in [i/32*math.tau for i in range(32)]]; rod(P,.72,trim if style!='padded' else 'black_leather',cyc=True)
    waist=[(f(i/20,.12,.5)) for i in range(21)]; rod(waist,.75,'black_leather' if style!='robe' else trim); plate([(-1.4,-8.3),(1.4,-8.3),(1.4,-5.5),(-1.4,-5.5)],4.3,5.0,trim,.25); 
    if stone: cut(0,-6.9,5.0,.95,stone)
    if style in('plate','salt','ribs'):
        for k,(x,w) in enumerate(((-4.6,2.0),(-1.6,1.7),(1.6,1.7),(4.6,2.0))): o=plate([(-w,0),(w,0),(w*1.12,-4.6),(0,-6.0),(-w*1.12,-4.6)],-.3,.35,m,.22); o.matrix_basis=Matrix.Translation((x,-8.3,3.4-abs(x)*.42))@Matrix.Rotation(x*.10,4,'Y')@Matrix.Rotation(-.12,4,'X')
    else:
        def sk(u,v): a=(u-.5)*math.pi*.98; y=-8.6-5.6*v; w=5.6+1.7*v; return (w*math.sin(a),y-(.0 if style!='robe' else .5*math.sin(u*31)*v),(4.1+.8*v)*math.cos(a)+.38*math.sin(u*(46 if style=='robe' else 30))*v)
        shell(sk,cloth if style in('mail','scale') else m,120,20)
    # shoulders
    for s in (-1,1):
        if pauldron:
            for k in range(3):
                def pd(u,v,k=k): a=(u-.5)*math.pi*1.1; b=v*math.pi*.52; r=3.25-.12*k; return (s*(6.6+k*.55)+r*math.sin(a)*math.sin(b)*1.05,6.6-k*1.45+r*.92*math.cos(b),.9+r*math.cos(a)*math.sin(b)*1.05)
                shell(pd,m if k%2==0 or style=='plate' else trim,24,12)
                rod([pd(i/14,1) for i in range(15)],.24,trim)
            for q in range(spikes): a=.4+q*.75; rod([(s*(6.4+1.8*math.cos(a)),7+2.2*math.sin(a),2),(s*(6.8+3.2*math.cos(a)),7+4.4*math.sin(a),2.4)],.62,trim if spikes<3 else 'bone',[1.1,.05])
        else:
            def sl(u,v): a=u*math.tau; c=Vector((s*(4.9+3.9*v),7.0-7.4*v,.1)); r=2.9-.25*v; w=.22*math.sin(v*17)*(style in('padded','robe'))+(.13*(math.sin(a*14+(int(v*13)%2)*math.pi)+math.cos(v*13*math.tau)) if style=='mail' else 0); e=(r+w)*math.cos(a); return (c.x+e*.885,c.y+e*s*.466,c.z+(r+w)*math.sin(a))
            shell(sl,m,120 if style=='mail' else 40,110 if style=='mail' else 40); rod([sl(i/20,1) for i in range(21)],.35,trim)
    if style=='plate' or style=='salt':
        for v in (.2,.27,.34): rod([f(i/24,v,.12) for i in range(3,22)],.16,trim if v==.27 else m)
        if glowe: glyphs([[(0,5.4),(0,-1.6)],[(-1.7,3.8),(0,5.4),(1.7,3.8)],[(-1.3,1),(1.3,1)]],6.05,glowe,.24)
        elif trim=='gold': plate(mir([(0,-.6),(1.0,1.4),(.5,2.2),(2.3,3.7),(.7,3.9),(0,5.6)]),5.3,6.35,trim,.2)
    if style=='salt':
        for x,y,l,a in ((-5.0,7.9,3.4,2.2),(-6.8,7.6,2.5,2.7),(5.0,7.9,3.4,.9),(6.8,7.6,2.5,.4),(-3.2,-4.6,2,2.4),(3.4,-4.4,1.7,.8)): crystal(x,y,2.6,l,.6,a,'~ice' if m!='sea' else '~cyan',.5)
    if style=='ribs' : skull(0,6.3,4.4,1.5,'bone',glowe)
def helm(m='steel',trim='bronze',style='nasal',stone=None,eye=None,horn=None,plume=None,crownm=None):
    if style=='cap':
        shell(lambda u,v:(6.6*math.sin((u-.5)*math.pi*1.04)*math.sin(.12+v*1.5),-3.4+9.8*math.cos(.05+v*1.5),6.2*math.cos((u-.5)*math.pi*1.04)*math.sin(.12+v*1.5)),m,80,40)
        for a in (-.9,0,.9): rod([(6.7*math.sin(a*math.sin(t)) if 0 else 6.75*math.sin(a)*math.sin(t),-3.4+9.95*math.cos(t),6.35*math.cos(a)*math.sin(t)) for t in [.05+i*.15 for i in range(11)]],.2,trim)
        rod([(6.9*math.sin(a),-3.2-.25*math.cos(a),6.6*math.cos(a)) for a in [(-.52+i/20*1.04)*math.pi for i in range(21)]],.85,trim)
        for s in (-1,1): plate([(s*4.4,-3),(s*6.6,-3),(s*6.0,-7.6),(s*4.6,-8.4),(s*3.9,-6)],1.2,1.9,m,.25)
        if stone: bezel(0,-3.2,6.9,1.25,stone,trim)
        if eye: [bezel(s*2.6,-3.4,6.3,1.35,gem(HEX.get(eye[1:],eye[1:]),1.6),trim) for s in (-1,1)]
        return
    if style=='crown':
        n=9; R0=6.3
        for z in (-1,1):
            def bd(u,v): a=(u-.5)*math.pi*(1.02 if z>0 else -1.02)+(0 if z>0 else math.pi); return ((R0+.35*v)*math.sin(a),-5+3.6*v,(R0*.6)*math.cos(a))
            shell(bd,trim,60,6); [rod([bd(i/30,v) for i in range(31)],.36,trim) for v in (0,1)]
        for k in range(n):
            a=(k/(n-1)-.5)*math.pi*.98; x=R0*1.04*math.sin(a); z=R0*.62*math.cos(a); l=8.6-abs(k-4)*1.05
            if crownm in(None,'gold','bone','black','bronze'): blade([(x*1.0,-1.6,.95,.4),(x*1.06,-1.6+l*.55,.7,.35),(x*1.12,-1.6+l,.04,.1)],crownm or trim,.3,z)
            else: crystal(x,-2,z,l,.85,1.57-(x/R0)*.28,crownm,.05)
        for k in (-2,-1,0,1,2): a=k*.52; cut(R0*1.03*math.sin(a),-3.2,R0*.62*math.cos(a)+.2,1.15 if k==0 else .75,stone or '~red')
        return
    # closed helms
    dome=lambda u,v:(5.7*math.sin((u-.5)*math.pi*1.04)*min(1,math.sin(.1+v*2.2) if v<.62 else 1)*(1 if v<.62 else 1-(v-.62)*.35),(8.2*math.cos(.05+v*2.45) if v<.62 else 8.2*math.cos(.05+.62*2.45)-(v-.62)*22),(6.1*math.cos((u-.5)*math.pi*1.04)*min(1,math.sin(.1+v*2.2) if v<.62 else 1)+(1.7*max(0,1-abs(u-.5)*5)*max(0,v-.45) if style!='nasal' else 0)))
    if style=='nasal':
        shell(lambda u,v:(5.9*math.sin((u-.5)*math.pi*1.04)*math.sin(.08+v*1.5),-1.8+9.6*math.cos(.08+v*1.5)+1.0*max(0,.3-v),6*math.cos((u-.5)*math.pi*1.04)*math.sin(.08+v*1.5)),m,80,40)
        rod([(6.1*math.sin(a),-1.4,6.2*math.cos(a)) for a in [(-.52+i/20*1.04)*math.pi for i in range(21)]],.8,trim); rod([(0,8,.8),(0,6.4,4),(0,2,6.1),(0,-1.4,6.6)],.5,trim)
        plate([(-.95,-1),(.95,-1),(1.2,-6.6),(0,-7.6),(-1.2,-6.6)],6.2,6.9,trim,.2)
        for s in (-1,1): plate([(s*3.0,-2),(s*6.0,-2),(s*5.6,-7.4),(s*3.6,-9.2),(s*2.4,-6.6),(s*3.4,-4.6)],2.4,3.3,m,.3); rivets([(s*4.6,-3),(s*4.4,-6.8)],3.4,.35,trim)
        rivets([(6.1*math.sin(a),-1.4) for a in (-1,-.6,.6,1)],5.2,.38,'gold')
        shell(lambda u,v:(5.2*math.sin((u-.5)*math.pi),-2-7*v,-3+2*math.cos((u-.5)*math.pi)),'black',20,6)
    else:
        shell(dome,m,90,70); sl=DARK()
        if style=='visor':
            for s in (-1,1): rod([dome(.5+s*(.055+i*.034),.615-.004*i) for i in range(9)],.50,sl if not eye else eye,[.5]+[1]*7+[.4])
            plate(mir([(0,-1.6),(.55,-1.4),(.7,1.6),(1.3,3.2),(0,4.2)]),5.6,7.4,trim,.2); [rod([(0,8.3,.6),(0,6.9,3.6),(0,3.4,6.2)],.5,trim)]
            for s in (-1,1):
                for r in range(3):
                    for q in range(3): orb(s*(1.5+q*1.0),-3.2-r*1.25,6.05-q*.45,.30,sl,.5)
        elif style=='hollow':
            for s in (-1,1): rod([dome(.5+s*(.06+i*.034),.655-.011*i) for i in range(8)],.72,eye or '*fire',[.3,.9,1.1,1.1,1,.9,.7,.3]); rod([[c*q for c,q in zip(dome(.5+s*(.02+i*.036),.617-.013*i),(1.03,1,1.05))] for i in range(10)],.62,trim,[1.2]+[1.1]*8+[.4])
            for k in range(5): x=(k-2)*1.15; rod([(x,-3.4+.2*abs(k-2),6.5-abs(x)*.4),(x*1.05,-7.8+.5*abs(k-2),6.0-abs(x)*.4)],.42,trim,[1,.4])
            rod([(0,8.4,.4),(0,6.8,4),(0,3,6.6)],.62,trim)
        rod([dome(i/24,1) for i in range(25)],.55,trim); rod([dome(i/24,.62) for i in range(2,23)],.28,trim); rivets([dome(i/8,.98)[:2] for i in range(1,8)],5.4,.3,trim)
    if stone: bezel(0,3.4 if style!='nasal' else 2.2,6.6 if style!='nasal' else 5.9,1.15,stone,trim)
    if horn:
        for s in (-1,1): rod([(s*5.0,3.4,1),(s*7.8,4.2,1.2),(s*9.0,7.0,1.2),(s*7.8,9.6,1.2)],1.25,horn,[1.15,1,.65,.05])
    if plume:
        for k in range(16): t=k/15; rod([(0,8.2,.2),((t-.5)*6,9.4-abs(t-.5)*2,1+t),((t-.5)*13,7.4-abs(t-.5)*8,1.5)],.5,plume,[1,1,.1])
def weld(L,m,size,it=2):
    """melts several overlapping shapes into one skin"""
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); bm=bmesh.new()
    for o in L: me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_basis); bm.from_mesh(me)
    for o in L: bpy.data.objects.remove(o)
    me=bpy.data.meshes.new('w'); bm.to_mesh(me); bm.free(); me.materials.clear(); o=link('w',me,K(m)); q=o.modifiers.new('r','REMESH'); q.mode='VOXEL'; q.voxel_size=size; q.use_smooth_shade=True; q=o.modifiers.new('s','SMOOTH'); q.iterations=it; q.factor=.6; return o
def gloves(m='leather',trim='bronze',style='soft',stone=None,cuff=None,spikes=False):
    for s in (-1,1):
        before=set(bpy.data.objects); skin=[]
        def cf(u,v): a=u*math.tau; w=2.75-1.0*v+(.10*math.sin(v*17+math.sin(a*2)) if style=='soft' else 0); return (w*math.cos(a),-7.6+6.0*v,w*.8*math.sin(a))
        shell(cf,cuff or m,40,24); rod([cf(i/24,0) for i in range(25)],.38,trim); rod([cf(i/24,1) for i in range(25)],.32,trim)
        o=orb(0,.6,0,2.35,m); o.scale=(1,1.3,.62); skin.append(o)
        for k,(x,l) in enumerate(((-1.75,4.6),(-.6,5.7),(.6,5.6),(1.7,4.5))):
            P=[(x*.95,1.4,.2),(x*1.04,2+l*.36,.8),(x*.98,2+l*.68,1.1),(x*.88,2+l*.86,.6)]; skin.append(rod(P,.78,m,[1.05,1,.95,.72]))
            if style!='soft':
                for q in range(3): t=.12+q*.32; ring_y(x*1.03,1.9+l*t*.85,.92,trim if q==0 else m,.9,.35+t*.8)
        skin.append(rod([(1.5,-1.2,.2),(2.9,.6,.8),(2.7,2.7,1.5)],.86,m,[1.2,1,.7]))
        weld(skin,m,.17,3)
        if style=='soft':
            for x in (-1.1,0,1.1): rod([(x*.9,-1.6,1.45),(x,.6,1.75),(x*1.02,2.2,1.5)],.13,'black_leather')
            rod([cf(i/24,.86) for i in range(25)],.42,'black_leather'); plate([(-.7,-3.4),(.7,-3.4),(.7,-1.9),(-.7,-1.9)],1.6,2.1,trim,.16)
        if style=='plate':
            for q in range(3): plate([(-2.2,-1.4+q*1.35),(2.2,-1.4+q*1.35),(2.0,.2+q*1.35),(-2.0,.2+q*1.35)],1.1+.1*q,1.65+.1*q,m,.2)
            for v in (.25,.6): rod([cf(i/24,v) for i in range(25)],.3,m)
        if style=='mail': shell(lambda u,v:(2.3*math.cos(u*math.pi)*(1+.0*v),-1.6+4.2*v,1.05+.55*math.sin(u*math.pi)+.13*(math.sin(u*46+(int(v*9)%2)*math.pi)+math.cos(v*9*math.tau))),'steel',100,60)
        if spikes: [rod([((k-1.5)*1.15,2.0,1.3),((k-1.5)*1.25,2.7,2.7)],.45,trim,[1,.05]) for k in range(4)]
        if stone: bezel(0,.5,1.8 if style!='soft' else 1.35,.95,stone,trim)
        bpy.context.view_layer.update(); M=Matrix.Translation((s*4.6,0,0 if s<0 else 1.2))@Matrix.Rotation(-s*.16,4,'Z')@Matrix.Diagonal((-s,1,1,1))
        for o in set(bpy.data.objects)-before: o.matrix_world=M@o.matrix_basis; o['g']=1
def boots(m='leather',trim='bronze',style='soft',stone=None,fur=None,wing=None):
    for i,(dx,dy,dz) in enumerate(((2.9,1.0,-4),(-2.6,-.6,2))):
        before=set(bpy.data.objects)
        S=[(-2.3,7.4,2.75),(-2.3,3.5,2.45),(-2.2,-.5,2.05),(-2.0,-3.6,2.15),(-.6,-5.6,2.05),(2.0,-6.4,1.75),(4.6,-6.7,1.35),(6.0,-6.9,.75)]; rod([(x,y,0) for x,y,r in S],1,m,[r for *_,r in S],res=8)
        plate([(-3.9,-8.1),(5.9,-8.1),(6.5,-7.7),(6.4,-7.2),(-3.8,-7.2)],-1.5,1.7,'black_leather',.25); plate([(-3.9,-8.9),(-1.4,-8.9),(-1.4,-7.9),(-3.9,-7.9)],-1.4,1.6,'black_leather',.2)
        turn([(2.4,-.5),(3.05,-.3),(3.1,.5),(2.6,.7)],trim if not fur else fur,-2.3,7.2)
        if fur: [rod([(-2.3+2.9*math.cos(a),7.4,2.9*math.sin(a)),(-2.3+3.5*math.cos(a),6.0-.4*(k%2),3.4*math.sin(a))],.5,fur,[1,.15]) for k,a in enumerate([j/26*math.tau for j in range(26)])]
        if style=='soft':
            for k in range(6): y=5.6-k*1.75; ring_y(-2.25+.02*k,y,2.72-.1*k if k<4 else 2.35,trim if k%2 else 'hide',.55)
        else:
            shell(lambda u,v:(-2.3+(3.0-.62*v)*math.cos((u-.5)*3.4)+.35*max(0,1-abs(u-.5)*6),6.4-8.6*v,(3.0-.62*v)*math.sin((u-.5)*3.4)),m,40,16); 
            for k in range(6): x=-.9+k*1.15; r_=2.42-k*.2; o=turn([(r_*.93,-.7),(r_*1.06,-.55),(r_*1.0,.7)],m if k%5 else trim,0,0); o.matrix_basis=Matrix.Translation((x,-5.15-.27*k,0))@Matrix.Rotation(-1.0-.09*k,4,'Z')
            orb(.55,6.6,0,1.15,trim); [rod([(-2.2+2.7*math.cos(a),y,2.7*math.sin(a)) for a in [j/20*math.pi*2 for j in range(21)]],.3,trim) for y in (1.6,-2)]
        if stone: bezel(-1.4,4.6,2.6,1.0,stone,trim)
        if wing: [rod([(-3.6,3+k*1.2,1.6),(-6.0,5+k*1.6,1.6),(-7.6+k*.4,6.6+k*1.5,1.2)],.5,wing,[1.2,1,.06]) for k in range(3)]
        bpy.context.view_layer.update()
        for o in set(bpy.data.objects)-before: o.matrix_world=Matrix.Translation((dx,dy,dz))@Matrix.Scale(.93,4)@o.matrix_basis; o['g']=1
def belt(m='leather',trim='bronze',style='sash',stone=None):
    f=lambda u,v,e=0:((8.9+e)*math.sin(u*math.tau),(2.1 if style!='sash' else 1.8)*(v-.5)*1.7-2.4*math.cos(u*math.tau)*.55+.2,(4.6+e)*math.cos(u*math.tau))
    shell(f,m,120,10); [rod([f(i/60,v,.1) for i in range(61)],.25,trim if style!='sash' else m) for v in (0,1)]
    if style=='sash': rod([(0,-1.2,5),(1.6,-3,5.4),(1.2,-4.8,5)],1.0,m,[1,1.2,.5]); rod([(0,-1.2,5),(-1.2,-3,5.6),(-2.4,-4.6,5)],.9,m,[1,1.2,.5]); orb(0,-1.1,5.4,1.35,m)
    else:
        for k in range(-7,8): 
            if abs(k)<2: continue
            x,y,z=f(k/40+0,.5,.2); (orb(x,y,z,.62,trim,.7) if style=='stud' else None)
        if style=='plate':
            for k in range(-4,5):
                if k==0: continue
                x,y,z=f(k/21,.5,.35); o=plate([(-1.0,-1.9),(1.0,-1.9),(1.15,0),(1.0,1.9),(-1.0,1.9),(-1.15,0)],-.25,.3,trim if k%2 else m,.2); o.matrix_basis=Matrix.Translation((x,y,z))@Matrix.Rotation(k/21*math.tau,4,'Y')
        y=f(0,.5)[1]; plate([(-2.5,y-2.2),(2.5,y-2.2),(2.8,y),(2.5,y+2.2),(-2.5,y+2.2),(-2.8,y)],4.8,5.7,trim,.3); 
        if stone=='skull': skull(0,y+.35,5.8,1.5)
        elif stone: cut(0,y,5.7,1.45,stone)
        else: plate([(-1.4,y-1.1),(1.4,y-1.1),(1.4,y+1.1),(-1.4,y+1.1)],5.5,5.8,DARK(),.1); rod([(-1.5,y,5.9),(1.9,y,6)],.24,trim)
def shield(m='steel',trim='bronze',style='kite',face='red',stone=None,emblem='cross',spikes=0,glowe=None):
    if style=='round': O=[(8.4*math.cos(a),8.4*math.sin(a)) for a in [i/64*math.tau for i in range(64)]]
    elif style=='tower': O=mir([(0,-9.4),(3.6,-8.6),(6.4,-6.6),(6.9,-2),(6.9,6.6),(5.6,8.4),(2.6,8.9),(0,9.6)][::1])
    elif style=='aegis': O=mir([(0,-9.6),(2.6,-7.8),(5.6,-4.2),(7.6,.6),(8.8,5.4),(6.0,6.0),(4.6,8.8),(1.9,7.2),(0,9.2)])
    else: O=mir([(0,-9.6),(2.4,-7.4),(5.2,-3.2),(6.8,1.4),(7.2,6.2),(5.0,7.7),(2.4,8.5),(0,8.8)])
    c=(0,0) if style=='round' else (0,.8); n=len(O); L=10; v=[];f=[]
    ins=lambda t:[(c[0]+(x-c[0])*t,c[1]+(y-c[1])*t) for x,y in O]
    for j in range(L+1): t=1-j/L*.995; v+=[(x,y,2.9*(1-t*t)+.1) for x,y in ins(t)]
    f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(L) for i in range(n)]; mesh(v,f,face,True)
    rim=lambda t,z:[(x,y,z) for x,y in ins(t)]
    rod(rim(1,.2),.72,m,cyc=True,smooth=False); rod(rim(.86,.95),.24,trim,cyc=True,smooth=False)
    k=max(1,n//(12 if style!='round' else 10)); rivets(ins(.94)[::k],.9,.36,trim)
    if emblem=='cross': plate([(-.75,-6.4),(.75,-6.4),(.75,1.4),(4.6,1.4),(4.6,2.9),(.75,2.9),(.75,6.6),(-.75,6.6),(-.75,2.9),(-4.6,2.9),(-4.6,1.4),(-.75,1.4)],1.6,3.5,trim,.22)
    if emblem=='boss' : turn_z(0,0,m,3.0); [rod([(3*math.cos(a),3*math.sin(a),2.7),(7.3*math.cos(a),7.3*math.sin(a),1.0)],.4,trim) for a in [q/6*math.tau for q in range(6)]]
    if emblem=='skull': skull(0,1.9,2.9,3.0,'bone' if m!='gold' else 'gold',glowe)
    if emblem=='flame': plate(mir([(0,-4.6),(2.4,-2.2),(1.9,.6),(2.9,2.0),(1.2,2.4),(1.0,4.2),(0,6.6)]),2.0,3.6,glowe or trim,.25)
    if emblem=='wall': [plate([(-5.0+q*3.5+(r%2)*1.2-.6,-6+r*2.7),(-2.2+q*3.5+(r%2)*1.2-.6,-6+r*2.7),(-2.2+q*3.5+(r%2)*1.2-.6,-3.8+r*2.7),(-5.0+q*3.5+(r%2)*1.2-.6,-3.8+r*2.7)],1.0,3.0,'stone',.25) for r in range(5) for q in range(3) if not(r==0 and q!=1)]
    if emblem=='shell': [rod([(0,-5.6,2.6),(5.6*math.sin(a)*.6,-1,3.6),(6.2*math.sin(a),-.4+6.6*math.cos(a),1.6)],.85,'shell',[.4,1,1.2]) for a in [(-1+q/4)*1.05 for q in range(9)]]
    if emblem=='ice': [crystal(0,-3.6,2.4,l,1.2,1.57+a,'~ice',.12) for l,a in ((11,0),(8,.5),(8,-.5),(5.5,1.0),(5.5,-1.0))]
    if stone: bezel(0,2.15 if emblem=='cross' else 0 if style=='round' else 1,3.6,1.5,stone,trim)
    for q in range(spikes): x,y=O[int((q+.5)*n/spikes)]; d=Vector((x,y,0)).normalized(); rod([(x,y,.2),(x+d.x*1.5,y+d.y*1.5,.3)],.62,trim,[1,.05])
def turn_z(x,y,m,r,z=1.8): ring(x,y,[(0.01,z+r*.85),(r*.5,z+r*.72),(r*.85,z+r*.42),(r,z),(r*1.25,z-.1),(r*1.3,z-.6)],K(m),48)
# ---------------------------------------------------------------- small things
def ringi(m='gold',stone='~red',style='claw',second=None):
    P=[(2.55*math.cos(a),-1.1+2.55*math.sin(a),0) for a in [i/48*math.tau for i in range(48)]]; rod(P,.62,m,cyc=True); 
    if style in('band','snake'): Q=[(2.55*math.cos(a)+.0,-1.1+2.55*math.sin(a),.55*math.sin(a*(8 if style=='band' else 5))) for a in [i/96*math.tau for i in range(96)]]; rod(Q,.4,second or m,cyc=True)
    if stone: plate(mir([(0,.9),(1.6,1.1),(2.0,2.3),(1.1,3.0),(0,3.1)]),-.7,.5,m,.2); cut(0,2.35,.5,1.45,stone,8,.7); [rod([(s*1.0,1.4,.6),(s*1.35,2.4,1.1),(s*.9,3.2,1.3)],.26,m) for s in (-1,1)]
def amulet(m='gold',stone='~red',style='drop',ch=None):
    rod([(-.9,.4,0),(-3.4,2.2,.2),(-3.2,4.2,0),(0,4.5,-.3),(3.2,4.2,0),(3.4,2.2,.2),(.9,.4,0)],.24,ch or m)
    for t in range(14): a=t/13; x=-3.55*math.sin(a*math.pi*2)*1; 
    y=-1.5
    if style=='drop': bezel(0,y,.3,1.85,stone,m,sy=1.1); [orb(2.5*math.cos(a),y+2.5*math.sin(a),.2,.36,m) for a in [k/8*math.tau for k in range(8)]]
    elif style=='skull': skull(0,y+.3,.2,2.0,'bone','*'+stone[1:])
    elif style=='key': rod([(0,y+1.6,.3),(0,y-2.6,.3)],.42,m); ring(0,y+2.0,[(.7,0),(.75,.6),(1.4,.6),(1.5,0)],K(m)); [plate([(0,y-2.5+k*1.1),(1.7,y-2.5+k*1.1),(1.7,y-1.8+k*1.1),(0,y-1.8+k*1.1)],0,.6,m,.1) for k in range(2)]; cut(0,y+2.0,.4,.65,stone)
    elif style=='locket': plate([(2.4*math.cos(a)*(1),y+2.5*math.sin(a)) for a in [i/40*math.tau for i in range(40)]],-.4,.7,m,.35); plate(mir([(0,y-1.5),(1.5,y+.1),(1.3,y+1.1),(.6,y+1.3),(0,y+.8)]),.6,1.1,'black',.1); cut(0,y-.1,1.1,.75,stone)
    elif style=='orb': orb(0,y,.2,2.1,gem(HEX.get(stone[1:],stone[1:]),1.0,.12)); [rod([(0,y+2.3,.2),(s*1.7,y+1.2,1.4),(s*1.5,y-1.2,1.5),(0,y-2.4,.6)],.3,m) for s in (-1,1)]
    elif style=='pearl': orb(0,y,.3,1.9,'shell'); [rod([(0,y+2.2,.2),(s*2.3,y+.6,.6),(s*1.6,y-2.2,.5)],.4,m,[1,1,.1]) for s in (-1,1)]
    elif style=='censer': turn([(.3,-2.6),(1.6,-1.7),(2.0,-.2),(2.1,.0),(1.6,1.2),(.5,2.2),(.3,2.8)],m,0,y-.1); [orb(2.0*math.sin(a),y-.7,1.8*math.cos(a)+.1,.35,'*'+stone[1:]) for a in (-.9,-.3,.3,.9)]
def potion(liq,big=False,cap='wood',style='round'):
    r=3.1 if big else 2.7; y=-1.3
    prof=[(0,-r),(r*.55,-r*.94),(r*.92,-r*.45),(r,0),(r*.88,r*.5),(r*.48,r*.95),(.95,r*1.25),(.95,r*1.7),(1.25,r*1.8),(1.25,r*1.95)]
    if style=='flask': prof=[(0,-r),(r*.95,-r*.98),(r*1.0,-r*.8),(r*.72,0),(.95,r*1.0),(.95,r*1.6),(1.3,r*1.72),(1.3,r*1.9)]
    inn=[(q*.9,h*.95) for q,h in prof if h<r*.62]; inn.append((0,inn[-1][1]))
    L=gem(liq,.9,.12); turn(inn,L,0,y); g=turn(prof,glass(liq),0,y); turn([(.9,0),(1.0,.2),(.9,1.2),(.6,1.35),(0,1.4)],cap,0,y+r*1.72)
    ring_y(0,y+r*1.32,1.05,'gold' if big else 'hide',.5)
    for x,yy,q in ((-r*.45,r*.05,.3),(-r*.2,-r*.35,.2),(r*.3,-r*.1,.24)): orb(x,y+yy,r*.75,q,'*white')
    if big: cut(0,y+r*1.3,1.1,.6,'~gold')
def rune(G):
    v=mir([(0,-4.3),(2.4,-3.9),(3.5,-1.8),(3.7,1.2),(3.0,3.5),(0,4.4)]); plate(v,-.8,.8,'stone',.45); rod([(x*.82,y*.84,.75) for x,y in v],.16,'bronze',cyc=True,smooth=False); glyphs(G,.95,glow('ff8a28',4),.32)
GL=lambda P:[[((x-10)*.42,(10-y)*.42) for x,y in L] for L in P]
RUNES=dict(ashe=[[(10,5),(10,15)],[(6,8),(10,5),(14,8)]],vyrn=[[(6,5),(10,15),(14,5)],[(8,10),(12,10)]],quel=[[(7,5),(7,15)],[(13,5),(7,10),(13,15)]],morr=[[(6,15),(6,5),(10,10),(14,5),(14,15)]],skarn=[[(13,5),(9,6.5),(8.6,8.6),(11.2,11),(11.2,13.4),(7,15)],[(10,4),(10,16)]],velk=[[(6,5),(10,15),(14,5)],[(10,15),(10,9)]],drath=[[(7,5),(7,15),(11,14.4),(14,10),(11,5.6),(7,5)],[(10,8),(12,12)]])
def shard(h,g):
    S=lambda s: gem(h,s)
    if g==1: [crystal(x,y,0,l,r,a,gem(h,.15,.35),.2) for x,y,l,r,a in ((-1.2,-3.2,5.4,1.35,1.7),(1.3,-3.0,3.6,1.1,1.2))]; crystal(0,-3.2,.8,2.4,.8,2.3,gem(h,.15,.35),.3)
    elif g==2: [crystal(x,-3.6,z,l,r,a,S(.45),.12) for x,z,l,r,a in ((0,.6,7.8,1.5,1.57),(-1.6,0,5.4,1.1,1.95),(1.6,0,5.0,1.1,1.2))]
    elif g==3: cut(0,0,0,3.9,S(.7),8,.55)
    else: bezel(0,0,0,3.1,S(1.0),'gold',n=10,h=.65); [spike(4.0*math.cos(a),4.0*math.sin(a),a,.95,1.0,-.1,K('gold')) for a in [k/8*math.tau for k in range(8)]]
def charm(n,m='bone',stone='~violet',g='bronze',style=0):
    H=n*10; y=H/2
    cord([(0,y-2.2,.2),(-1.3,y-.9,.1),(0,y-.5,0),(1.3,y-.9,.1),(0,y-2.2,.2)],.2,'hide')
    if n==1: plate(mir([(0,-4.2),(1.9,-2.4),(2.5,.4),(1.6,2.4),(0,2.9)]),-.5,.6,m,.35); bezel(0,-.4,.6,1.3,stone,g)
    elif n==2: blade([(0,y-2.5,1.0,.8),(-.3,2,1.9,1),(-.5,-3,1.7,.9),(.6,-y+.8,.05,.1)],m,.1); bezel(-.2,2.6,1.0,1.25,stone,g); glyphs([[(-1,-1),(.2,-2)],[(-.9,-2.4),(.3,-3.4)],[(-.6,-3.8),(.3,-4.8)]],1.0,g,.16)
    else: rod([(0,y-2.6,0),(.8,4,0),(-.8,-3,0),(1.2,-y+1.2,0)],1.7,m,[1.05,1.15,.95,.05]); [ring_y(x,yy,r,g,.8) for x,yy,r in ((.25,8.2,1.75),(.35,2.6,1.95),(-.3,-3.4,1.7))]; bezel(.5,5.3,1.8,1.2,stone,g); skull(-.1,-.7,1.7,1.35,'bone','*'+stone[1:])
def scroll(m='parch',seal='blood',g='wood',roll=True):
    turn([(1.35,-3.9),(1.45,-3.7),(1.45,3.7),(1.35,3.9)],m,-1.3,0); turn([(1.1,-3.8),(1.2,-3.6),(1.2,3.6),(1.1,3.8)],m,1.2,0,.4)
    for x,z in ((-1.3,0),(1.2,.4)): [turn([(.55,0),(.8,.3),(.8,.7),(.3,1.1)] if s>0 else [(.55,0),(.8,-.3),(.8,-.7),(.3,-1.1)],g,x,s*3.75,z) for s in (-1,1)]
    rod([(-2.9,.1,.4),(-1.2,0,1.7),(1.2,-.1,1.9),(2.6,0,.8)],.32,'red'); ring(.0,0,[(0,2.5),(.8,2.5),(1.15,2.2),(1.2,1.5)],K(seal),24)
def key():
    rod([(0,1.4,0),(0,-4.2,0)],.5,'dark'); ring(0,2.7,[(.95,-.3),(1.0,.4),(1.35,.55),(1.85,.4),(1.95,-.4)],K('dark')); [plate([(.2,-4.1+k*1.4),(2.2,-4.1+k*1.4),(2.2,-3.2+k*1.4),(.2,-3.2+k*1.4)],-.35,.35,'dark',.12) for k in range(2)]; [ring_y(0,h,.75,'bronze') for h in (1.0,.2)]; skull(0,2.75,.2,.72)
def paper(kind):
    f=lambda u,v:((u-.5)*7.4+.25*math.sin(v*9),(v-.5)*8.4+.2*math.sin(u*8),.45*math.sin(u*3+v*2)+1.1*max(0,u+v-1.6)*2); shell(f,'parch',30,30)
    if kind=='page':
        for k in range(6): rod([(-2.7,2.6-k*1.05,.9),(-.4,2.65-k*1.05,1.0),(2.4-(k%3)*.7,2.6-k*1.05,.95)],.13,'black',res=2)
        bezel(-2.2,3.3,.8,.55,'~red')
    else: glyphs([[(-2.8,-2.4),(-1.4,-.6),(-1.8,1),(.4,1.6),(1.4,.2)],[(-2.8,2.8),(-1.4,2.4)],[(.4,-2.8),(2.2,-2.0),(2.8,-3)]],1.0,'leather',.18); glyphs([[(1.1,-.3),(2.1,.9)],[(1.1,.9),(2.1,-.3)]],1.15,glow('ff2a18',1.2),.24)
def sigil(big,h='ff7a20'):
    r=3.6 if not big else 4.2
    if big: rod([(0,8.9,0),(0,4,0)],.35,'bronze'); ring(0,8.4,[(.5,0),(.55,.5),(1.0,.5),(1.1,0)],K('gold')); blade([(0,-3,1.2,.6),(0,-6,.8,.5),(0,-9.3,.04,.1)],'dark'); [plate([(s*1,-4),(s*3.4,-6.4),(s*.8,-5.8)],-.2,.4,'dark',.15) for s in (-1,1)]
    a0,a1=(0,math.tau) if big else (.5,4.4); N=40; P=[(r*math.cos(a0+(a1-a0)*i/N),r*math.sin(a0+(a1-a0)*i/N)) for i in range(N+(0 if big else 1))]+([] if big else [(.6,-.8),(.2,1)]); plate(P,-.5,.6,'black',.3)
    rod([(r*.86*math.cos(a0+.1+(a1-a0-.2)*i/N),r*.86*math.sin(a0+.1+(a1-a0-.2)*i/N),.65) for i in range(N+1)],.2,'gold'); g=glow(h,4)
    if big: glyphs([[(-2.2,-1.4),(0,2.6),(2.2,-1.4),(-2.2,-1.4)],[(0,-2.6),(0,.4)]],.75,g,.26); cut(0,0,.7,.8,gem(h,1.5))
    else: glyphs([[(-2.4,-.8),(-1.0,1.8),(.4,2.4)],[(-2.0,-2),(-.8,-.6),(-1.8,.8)]],.75,g,.26)
def echo(h): 
    cut(0,0,0,3.7,gem(h,1.1,.1),6,.7,sy=1.12,rot=.52); [rod([(3.9*math.cos(a),4.3*math.sin(a),-.2),(4.4*math.cos(a+.25),4.6*math.sin(a+.25),.6),(3.0*math.cos(a+.42),3.2*math.sin(a+.42),1.6)],.45,'black',[1.2,1,.1]) for a in [k/6*math.tau for k in range(6)]]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'icon_list.py')).read())
def studio(w,h):
    sc=reset(w*10,h*10,PPU,28); sc.render.threads_mode='FIXED'; sc.render.threads=int(os.environ.get('THREADS','1')); sc.cycles.max_bounces=5; sc.cycles.sample_clamp_indirect=4
    nt=sc.world.node_tree; r=[n for n in nt.nodes if n.type=='VALTORGB'][0].color_ramp; r.elements[0].position=.25; r.elements[0].color=(.05,.055,.075,1); r.elements[1].position=.95; r.elements[1].color=(1.15,1.05,.92,1); e=r.elements.new(.52); e.color=(.16,.155,.16,1); nt.nodes['Background'].inputs[1].default_value=1.15
    for o in bpy.data.objects:
        if o.type=='LIGHT' and o.data.color[2]>.9: o.data.energy=1.5
L=[(n,w,h,fn) for i,(n,w,h,fn) in enumerate(LIST) if i%PART[1]==PART[0]]
if ONLY: L=[x for x in L if any(q in x[0] for q in ONLY)]
for n,w,h,fn in L:
    studio(w,h); R.seed(5)
    try: fn(); fit(w,h); render(f'{OUT}/{n}.png')
    except Exception as e: print('FAILED',n,repr(e)); import traceback; traceback.print_exc()
