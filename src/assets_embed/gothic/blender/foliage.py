"""v137: plants for the wilds and the towns, drawn as cards: each clump is modelled, lit from above and rendered with
transparency into one 4 x 2 atlas (grey-green, tinted per region in the game). Run: python foliage.py -> /tmp/work/ui/foliage.png"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import random
CELL=float(os.environ.get('CELL','256')); reset(40,20,CELL/10,40,20,10); sc=bpy.context.scene
for o in list(bpy.data.objects):
    if o.type=='LIGHT': bpy.data.objects.remove(o)
sun((-.35,-.95),3.6,(1,.97,.9)); sun((.8,-.2),1.0,(.7,.8,1)); r=random.Random(12)
def col(a,b,rough=.7):
    m=bpy.data.materials.new('p'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; g=N.new('ShaderNodeNewGeometry'); s=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],s.inputs[0]); md=N.new('ShaderNodeMath'); md.operation='MODULO'; md.inputs[1].default_value=10; L.new(s.outputs['Y'],md.inputs[0]); q=N.new('ShaderNodeMapRange'); q.inputs[1].default_value=.3; q.inputs[2].default_value=7.5; L.new(md.outputs[0],q.inputs[0])
    w=N.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=1.4; x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=(*a,1); x.inputs[7].default_value=(*b,1); ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.5; ad.inputs[2].default_value=-.2; L.new(w.outputs[0],ad.inputs[0]); a2=N.new('ShaderNodeMath'); a2.operation='ADD'; a2.use_clamp=True; L.new(q.outputs[0],a2.inputs[0]); L.new(ad.outputs[0],a2.inputs[1]); L.new(a2.outputs[0],x.inputs[0])
    b_=N['Principled BSDF']; L.new(x.outputs[2],b_.inputs['Base Color']); b_.inputs['Roughness'].default_value=rough; b_.inputs['Emission Strength'].default_value=.12; L.new(x.outputs[2],b_.inputs['Emission Color']); return m
def leaf(p,d,l,w,m,bend=.5,z=0,n=6):
    """a flat blade that arcs over: start, angle, length, width"""
    v=[];f=[];x,y=p;a=d
    for i in range(n+1):
        t=i/n; q=w*(math.sin(min(1,t*1.6+.25)*math.pi/2))*(1-t**2.2)+.012; nx,ny=-math.sin(a),math.cos(a); v+=[(x+nx*q,y+ny*q,z+.1*t),(x,y,z+.1*t+q*.7),(x-nx*q,y-ny*q,z+.1*t)]; x+=math.cos(a)*l/n; y+=math.sin(a)*l/n; a-=bend/n*(1 if math.cos(d)>=0 else -1)*(1+t)
    for i in range(n):
        for k in (0,1): b=i*3+k; f.append((b,b+1,b+4,b+3))
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); link('l',me,m)
_seen=set(bpy.data.objects); _last=[None]
def C(i,j):
    done_(); _last[0]=(i*10+5,j*10+.15); return _last[0]
def done_(k=.80):
    if _last[0]:
        x,y=_last[0]; up=1.0 if _last[0]==(25,10.15) else 0; k=.74 if up else k
        for o in bpy.data.objects:
            if o not in _seen: o.matrix_world=Matrix.Translation((x,y+up,0))@Matrix.Scale(k,4)@Matrix.Translation((-x,-y,0))@o.matrix_basis; _seen.add(o)
G=col((.028,.036,.016),(.20,.25,.10)); G2=col((.05,.04,.022),(.36,.30,.17)); FN=col((.022,.04,.02),(.13,.24,.10)); BK=col((.035,.026,.02),(.16,.12,.09)); RD=col((.03,.045,.03),(.20,.24,.15)); IV=col((.02,.035,.022),(.10,.19,.09)); PT=col((.55,.52,.48),(.85,.82,.78)); MU=col((.35,.28,.2),(.62,.5,.38)); CP=col((.09,.02,.02),(.24,.06,.04))
x,y=C(0,1)   # lush grass
for k in range(90): dx=r.gauss(0,1.7); leaf((x+dx,y),1.57-dx*.17+r.gauss(0,.2),r.uniform(3.5,8.6)*(1-abs(dx)*.1),r.uniform(.10,.2),G,r.uniform(.2,1.1),r.uniform(-2,2))
x,y=C(1,1)   # dry grass
for k in range(80): dx=r.gauss(0,1.5); leaf((x+dx,y),1.57-dx*.2+r.gauss(0,.24),r.uniform(3,8.3)*(1-abs(dx)*.1),r.uniform(.07,.15),G2,r.uniform(.4,1.7),r.uniform(-2,2))
x,y=C(2,1)   # fern
for k in range(13):
    a=1.57+(k-6)*.21+r.uniform(-.08,.08); l=r.uniform(6,8.4)*(1-.05*abs(k-6)); px,py=x+(k-6)*.08,y; n=20; z=r.uniform(-1.5,1.5); b=a; P=[]
    for i in range(n): t=i/n; P.append((px,py,z)); q=(1.7*math.sin(min(1,t*2.2+.15)*1.57)*(1-t)**.8+.08); [leaf((px,py),b+s*(1.15-.3*t),q,.13*(1-t*.5),FN,.3,z,3) for s in (-1,1)]; px+=math.cos(b)*l/n; py+=math.sin(b)*l/n; b-=(.95/n)*(1 if a<1.57 else -1)*(.4+.75*abs(a-1.57))*(1+t*1.2)
    tube(P,.06,FN)
x,y=C(3,1)   # dead bush
def twig(p,a,l,w,lev):
    P=[(p[0],p[1],p[2])]; b=a
    for i in range(5): b+=r.uniform(-.28,.28); q=P[-1]; P.append((q[0]+math.cos(b)*l/5,q[1]+math.sin(b)*l/5,q[2]+r.uniform(-.2,.2)))
    tube(P,w,BK,[1,.9,.8,.65,.5,.25],res=2)
    if lev<3:
        for k in range(3 if lev<2 else 2): twig(P[r.randint(2,5)],b+r.choice((-1,1))*r.uniform(.3,.95),l*r.uniform(.45,.72),w*.6,lev+1)
for k in range(7): twig((x+(k-3)*.22,y,r.uniform(-1,1)),1.57-(k-3)*.27,r.uniform(3.2,4.4),.16,0)
x,y=C(0,0)   # reeds with heads
for k in range(26):
    dx=r.gauss(0,1.5); h=r.uniform(5.5,9); lean=dx*.12+r.gauss(0,.05); z=r.uniform(-2,2); leaf((x+dx,y),1.57-lean,h*.8,.12,RD,.5,z)
    if k%3==0: tube([(x+dx,y,z),(x+dx+lean*h*.5,y+h*.5,z),(x+dx+lean*h,y+h*.93,z)],.06,RD); tube([(x+dx+lean*h*.8,y+h*.76,z+.1),(x+dx+lean*h,y+h*.93,z+.1)],.24,BK)
x,y=C(1,0)   # leafy bramble
for k in range(300): a=r.uniform(.05,3.09); q=r.uniform(.02,1)**.6*4.3; px,py=x+math.cos(a)*q,y+.3+math.sin(a)*q*1.15; leaf((px,py),a+r.uniform(-1.2,1.2),r.uniform(.8,1.5),r.uniform(.22,.40),IV,.4,r.uniform(0,2),3)
for k in range(9): twig((x,y,-1),.35+k*.3,3.4,.12,2)
x,y=C(2,0)   # pale lilies
for k in range(34): dx=r.gauss(0,1.5); leaf((x+dx,y),1.57-dx*.2+r.gauss(0,.2),r.uniform(2.4,5),.18,G,.9,r.uniform(-2,0))
for k in range(8):
    dx=(k-3.5)*.95+r.uniform(-.3,.3); h=r.uniform(4.6,7.6); tube([(x+dx*.5,y,0),(x+dx*.8,y+h*.6,.2),(x+dx,y+h,.4)],.07,G)
    for q in range(6): a=q/6*math.tau+.3; leaf((x+dx,y+h),a,.95,.24,PT,.5,1,4)
    ball(x+dx,y+h,1.4,.16,MU)
x,y=C(3,0)   # pale mushrooms
for k in range(15):
    dx=r.gauss(0,1.8); h=r.uniform(1.0,3.9)*(1-abs(dx)*.12); z=r.uniform(-1.5,1.5); R=h*.32+.35; tube([(x+dx,y,z),(x+dx+.1,y+h*.5,z),(x+dx*1.08,y+h,z)],.13+h*.05,MU); n=18; v=[(x+dx*1.08,y+h+R*.8,z)]; f=[]
    for j,(q,b) in enumerate(((.45,.68),(.8,.4),(1,.02),(.95,-.12),(.3,.0))): v+=[(x+dx*1.08+R*q*math.cos(i/n*math.tau),y+h+R*b+.16*R*q*math.sin(i/n*math.tau)*-1,z+R*q*math.sin(i/n*math.tau)) for i in range(n)]
    f=[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+j*n+i,1+(j+1)*n+i,1+(j+1)*n+(i+1)%n,1+j*n+(i+1)%n) for j in range(4) for i in range(n)]; me=bpy.data.meshes.new('c'); me.from_pydata(v,[],f); [setattr(p,'use_smooth',True) for p in me.polygons]; link('c',me,CP if k%3 else MU)
done_(); bpy.ops.wm.save_as_mainfile(filepath='/tmp/work/foliage.blend'); render('/tmp/work/ui/foliage.png')
