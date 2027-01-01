"""v141: the 37 pictures the spells are painted with (rune circles, arcs, lightning, flame, smoke, stars), modelled and rendered in Blender.
python spell_tex.py render I N ; python spell_tex.py pack OUT -> spells.json (same names as the older Kenney pictures, k_ = j30, v_ = j55)"""
import sys, os, math, random, json, io, base64, numpy as np
OUT='/tmp/work/spl'; PX=256; pi=math.pi; tau=math.tau
SH={}
def shape(f): SH[f.__name__]=f; return f
class P2:
    def __init__(s,seed): s.V=[];s.F=[];s.A=[];s.r=random.Random(seed)
    def poly(s,P,v=1.):
        o=len(s.V); s.V+=[(x,y,0.002*len(s.F)%0.5) for x,y in P]; s.F.append(tuple(range(o,o+len(P)))); s.A.append(v)
    def line(s,a,b,w,v=1.,w2=None):
        w2=w if w2 is None else w2; d=math.atan2(b[1]-a[1],b[0]-a[0]); n=(-math.sin(d)/2,math.cos(d)/2); s.poly([(a[0]-n[0]*w,a[1]-n[1]*w),(b[0]-n[0]*w2,b[1]-n[1]*w2),(b[0]+n[0]*w2,b[1]+n[1]*w2),(a[0]+n[0]*w,a[1]+n[1]*w)],v)
    def arc(s,R,w,a0=0,a1=tau,v=1.,n=72,cx=0,cy=0):
        """w and v may be functions of 0..1 along the arc"""
        f=lambda q,t:q(t) if callable(q) else q
        for i in range(n):
            t,u=i/n,(i+1)/n; a,b=a0+(a1-a0)*t,a0+(a1-a0)*u; W0,W1=f(w,t)/2,f(w,u)/2; Rt,Ru=f(R,t),f(R,u); s.poly([(cx+(Rt-W0)*math.cos(a),cy+(Rt-W0)*math.sin(a)),(cx+(Ru-W1)*math.cos(b),cy+(Ru-W1)*math.sin(b)),(cx+(Ru+W1)*math.cos(b),cy+(Ru+W1)*math.sin(b)),(cx+(Rt+W0)*math.cos(a),cy+(Rt+W0)*math.sin(a))],f(v,(t+u)/2))
    def star(s,n,R,w,v=1.,a0=pi/2,r0=0):
        for i in range(n): a=a0+i/n*tau; c,q=math.cos(a),math.sin(a); s.poly([(r0*c-q*w,r0*q+c*w),(R*c,R*q),(r0*c+q*w,r0*q-c*w)][::-1],v)
    def disc(s,R,v=1.,cx=0,cy=0): s.poly([(cx+R*math.cos(i/40*tau),cy+R*math.sin(i/40*tau)) for i in range(40)],v)
    def rune(s,cx,cy,k,rot,v=1.,w=.022):
        G=[[(0,-1,0,1),(0,1,.6,.5),(0,.2,.6,-.3)],[(-.5,-1,-.5,1),(.5,-1,.5,1),(-.5,.3,.5,-.3)],[(0,-1,0,1),(-.6,.4,0,1),(.6,.4,0,1)],[(-.5,-1,0,1),(.5,-1,0,1),(-.25,0,.25,0)],[(0,-1,0,1),(-.5,-.5,.5,.5)],[(-.4,1,.4,.3),(.4,.3,-.4,-.3),(-.4,-.3,.4,-1)],[(0,-1,0,1),(0,1,.6,.6),(.6,.6,0,.1)],[(-.5,0,0,.6),(0,.6,.5,0),(.5,0,0,-.6),(0,-.6,-.5,0),(0,-1,0,-.6)]]
        c,q=math.cos(rot),math.sin(rot)
        for a,b,d,e in s.r.choice(G): T=lambda x,y:(cx+k*(x*c-y*q),cy+k*(x*q+y*c)); s.line(T(a,b),T(d,e),w,v)
    def bolt(s,a,b,w,jag,v=1.,deep=2):
        P=[a]; n=9; L=math.hypot(b[0]-a[0],b[1]-a[1]); d=((b[0]-a[0])/L,(b[1]-a[1])/L)
        for i in range(1,n): t=i/n; j=s.r.uniform(-jag,jag)*L*math.sin(t*pi)**.5; P.append((a[0]+d[0]*L*t-d[1]*j,a[1]+d[1]*L*t+d[0]*j))
        P.append(b)
        for i,(p,q) in enumerate(zip(P,P[1:])):
            s.line(p,q,w*(1-.5*i/n),v,w*(1-.5*(i+1)/n))
            if deep and s.r.random()<.45: g=math.atan2(d[1],d[0])+s.r.choice((-1,1))*s.r.uniform(.4,1.1); l=L*s.r.uniform(.18,.4); s.bolt(q,(q[0]+l*math.cos(g),q[1]+l*math.sin(g)),w*.5,jag,v*.7,deep-1)
def circ(s,pts,step,R,runes,inner):
    s.arc(.90,.022); s.arc(.855,.010,v=.7); s.arc(.66,.014,v=.9); n=runes
    for i in range(n): a=i/n*tau+pi/2; s.rune(.757*math.cos(a),.757*math.sin(a),.058,a-pi/2,1,.018); b=a+pi/n; s.disc(.012,.9,.757*math.cos(b),.757*math.sin(b))
    for i in range(pts): a,b=i/pts*tau+pi/2,(i+step)/pts*tau+pi/2; s.line((R*math.cos(a),R*math.sin(a)),(R*math.cos(b),R*math.sin(b)),.014,.9)
    for i in range(pts): a=i/pts*tau+pi/2; s.arc(.075,.012,cx=R*math.cos(a),cy=R*math.sin(a),n=24); s.disc(.022,1,R*math.cos(a),R*math.sin(a))
    s.arc(inner,.012,v=.8); s.arc(inner*.6,.008,v=.6); s.star(4,inner*.95,.03,.6)
# name: (size, blur weights, vignette, draw)
T={}
def t(name,size=128,glow=(.55,.45),seed=1,vol=None,lit=False):
    def d(f): T[name]=(size,glow,seed,vol,lit,f); return f
    return d
@t('k_circle_02')
def _(s): s.arc(.80,.07); s.arc(.88,.012,v=.5); [s.line((.80*math.cos(a),.80*math.sin(a)),(q*math.cos(a),q*math.sin(a)),.016,.5,.002) for a,q in [(s.r.uniform(0,tau),s.r.uniform(.5,.95)) for _ in range(70)]]
@t('k_circle_05',glow=(.7,1.2))
def _(s): s.disc(.30,.9)
@t('k_flare_01',96,(.9,.9))
def _(s): s.disc(.045); s.star(2,.95,.012,.9,0); s.star(2,.45,.010,.7,pi/2); s.star(8,.25,.008,.5,.39)
@t('k_light_01',glow=(.8,1.3),seed=3)
def _(s): s.disc(.16,.6); [s.line((.15*math.cos(a),.15*math.sin(a)),(l*math.cos(a),l*math.sin(a)),.05,v,.005) for a,l,v in [(s.r.uniform(0,tau),s.r.uniform(.45,.88),s.r.uniform(.1,.4)) for _ in range(46)]]
@t('k_magic_01',192)
def _(s): circ(s,6,2,.60,12,.28)
@t('k_magic_02',192,seed=5)
def _(s): circ(s,8,3,.60,16,.22)
@t('k_magic_03')
def _(s): s.arc(.55,.045); s.arc(.63,.012,v=.6); s.star(4,.95,.065,1,pi/2,.36); s.star(4,.72,.03,.6,pi/4,.5)
@t('k_magic_05',glow=(.9,1.2))
def _(s): s.disc(.16); s.star(4,.95,.07); s.star(4,.55,.04,.7,pi/4); s.arc(.42,.012,v=.4)
@t('k_scorch_02',seed=4)
def _(s):
    for _ in range(70): a,l=s.r.uniform(0,tau),s.r.uniform(.3,.95); s.line((.05*math.cos(a),.05*math.sin(a)),(l*math.cos(a+.06),l*math.sin(a+.06)),.06,s.r.uniform(.2,.7),.004)
    s.disc(.2,.7)
def cres(s,R,a0,a1,w,n,cy=0,cx=0,spread=.25):
    s.arc(R,lambda t:w*math.sin(t*pi)**1.3,a0,a1,1,64,cx,cy)
    for _ in range(n): q=s.r.uniform(-spread,.10); b=s.r.uniform(0,.35); e=s.r.uniform(.6,1); s.arc(R+q,lambda t,k=s.r.uniform(.006,.022):k*math.sin(t*pi)+.001,a0+(a1-a0)*b,a0+(a1-a0)*e,s.r.uniform(.25,.8),40,cx,cy)
@t('k_slash_01',seed=7)
def _(s): cres(s,.78,-pi+.12,-.12,.13,16,.22)
@t('k_slash_02',seed=8)
def _(s): cres(s,.74,-pi-.15,.15,.20,22,.16)
@t('k_slash_04',seed=9)
def _(s): cres(s,.95,.5,pi-.5,.14,14,-.62)
@t('k_spark_01',seed=12)
def _(s): [s.bolt((.08*math.cos(a),.08*math.sin(a)),(l*math.cos(a),l*math.sin(a)),.035,.16) for a,l in [(i/5*tau+s.r.uniform(-.4,.4),s.r.uniform(.5,.9)) for i in range(5)]]; s.disc(.07)
@t('k_spark_02',seed=19)
def _(s): [s.bolt((.55*math.cos(a),.55*math.sin(a)),(.6*math.cos(a+1.5),.6*math.sin(a+1.5)),.04,.22) for a in (0.2,1.5,3.1,4.4)]; s.bolt((-.4,-.3),(.5,.4),.05,.2)
@t('k_spark_05',seed=23)
def _(s): s.bolt((0,1.02),(0,-1.02),.075,.13,1,2); s.bolt((.02,1.02),(-.02,-1.02),.03,.18,.6,1)
@t('k_star_06',96,(.7,.7))
def _(s): s.disc(.07); s.star(4,.95,.05); s.star(4,.34,.03,.6,pi/4)
@t('k_star_09',96,(.7,.9))
def _(s): s.disc(.13); s.star(6,.95,.055); s.star(6,.55,.03,.6,pi/2+pi/6); s.arc(.40,.02,v=.5)
def swirl(s,arms,turn,n):
    for k in range(arms):
        b=k/arms*tau
        for i in range(n): r0=s.r.uniform(.12,.55); r1=s.r.uniform(.6,.92); o=s.r.uniform(-.28,.28); s.arc(lambda t,a=r1,c=r0:a+(c-a)*t,lambda t,q=s.r.uniform(.01,.045):q*math.sin(min(1,t*1.05)*pi)+.002,b+o,b+o+turn*s.r.uniform(.6,1),s.r.uniform(.2,.85),48)
@t('k_twirl_01',seed=31)
def _(s): swirl(s,1,4.2,16)
@t('k_twirl_02',seed=33)
def _(s): swirl(s,3,3.0,9)
@t('k_trace_02',96,(.6,.5))
def _(s): s.line((0,-.9),(0,.3),.01,.7,.075); s.line((0,.3),(0,.85),.075,1,.01)
@t('k_dirt_02',seed=41,glow=(0,0),lit=True)
def _(s): s.rocks=[(s.r.gauss(0,.33),s.r.gauss(0,.33),s.r.uniform(.015,.10)) for _ in range(120)]
for n,sd in (('flame_01',1),('flame_02',2),('flame_04',4),('fire_01',6)): T['k_'+n]=(128,(0,0),sd,'flame',False,None)
T['k_muzzle_02']=(128,(0,0),9,'tongue',False,None)
for n,sd in (('k_smoke_02',11),('k_smoke_07',12),('v_smoke',13)): T[n]=(128,(0,0),sd,'smoke',False,None)
@t('v_ring',192)
def _(s): s.arc(.86,.030); s.arc(.79,.012,v=.6); [s.rune(.70*math.cos(a),.70*math.sin(a),.05,a-pi/2,.8,.016) for a in [i/20*tau for i in range(20)]]; s.arc(.61,.010,v=.5)
@t('v_disc',glow=(.5,.9),seed=3)
def _(s): s.arc(.9,.035); s.disc(.88,.22); [s.line((.25*math.cos(a),.25*math.sin(a)),(.86*math.cos(a),.86*math.sin(a)),.03,.18,.006) for a in [i/24*tau for i in range(24)]]
@t('v_star',96,(.7,.8))
def _(s): s.disc(.10); s.star(4,.95,.06); s.star(4,.5,.035,.7,pi/4)
@t('v_slash',seed=17)
def _(s): cres(s,.80,-pi+.1,-.1,.16,20,.22)
@t('v_scorch',seed=44,glow=(.5,.6))
def _(s):
    for _ in range(26): a,l=s.r.uniform(0,tau),s.r.uniform(.4,.92); s.bolt((.05*math.cos(a),.05*math.sin(a)),(l*math.cos(a),l*math.sin(a)),.05,.10,s.r.uniform(.4,.9),1)
    s.disc(.3,.8)
@t('v_flash',glow=(.9,1.1),seed=45)
def _(s): s.disc(.2); [s.star(1,s.r.uniform(.4,.95),s.r.uniform(.02,.06),s.r.uniform(.4,1),s.r.uniform(0,tau)) for _ in range(26)]
@t('v_spark',96,(.7,.6),46)
def _(s): s.disc(.06); s.star(2,.9,.035,1,pi/2); s.star(2,.35,.025,.8,0)
@t('v_twirl',seed=47)
def _(s): swirl(s,2,3.6,11)
def render(names):
    import bpy
    from PIL import Image
    from scipy.ndimage import gaussian_filter as gf
    os.makedirs(OUT,exist_ok=True)
    for name in names:
        if os.path.exists(f'{OUT}/{name}.png') and not os.environ.get('REB'): continue
        size,glow,seed,vol,lit,f=T[name]; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background'].inputs; bg[0].default_value=(1,1,1,1); bg[1].default_value=0
        c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=2; o=bpy.data.objects.new('c',c); o.location=(0,0,10); sc.collection.objects.link(o); sc.camera=o; r=sc.render; r.engine='CYCLES'; sc.cycles.samples=16; r.resolution_x=r.resolution_y=PX; sc.view_settings.view_transform='Raw'; r.film_transparent=True; r.image_settings.color_mode='RGBA'; m=bpy.data.materials.new('m'); m.use_nodes=True; N,L=m.node_tree.nodes,m.node_tree.links
        if vol:
            N.clear(); out=N.new('ShaderNodeOutputMaterial'); 
            if vol=='smoke': bpy.ops.mesh.primitive_cube_add(size=2); bpy.context.object.data.materials.append(m)
            else:  # fire is a stack of thin sheets through the same cloud: clean at a small size
                for q in range(7): bpy.ops.mesh.primitive_plane_add(size=2,location=(0,0,-.6+q*.2)); bpy.context.object.data.materials.append(m)
            g=N.new('ShaderNodeNewGeometry')
            def M(op,a,b=None,c_=None):
                q=N.new('ShaderNodeMath'); q.operation=op
                for i,v in enumerate((a,b,c_)):
                    if v is None: continue
                    L.new(v,q.inputs[i]) if hasattr(v,'node') else setattr(q.inputs[i],'default_value',v)
                return q.outputs[0]
            sp=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],sp.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.noise_dimensions='4D'; n.inputs['W'].default_value=seed*3.7; n.inputs['Scale'].default_value=2.1 if vol!='smoke' else 1.9; n.inputs['Detail'].default_value=7; n.inputs['Roughness'].default_value=.6; n.inputs['Distortion'].default_value=1.1 if vol!='smoke' else .3; L.new(g.outputs['Position'],n.inputs['Vector'])
            x,y,z=sp.outputs
            if vol=='tongue': rad=M('SQRT',M('ADD',M('POWER',M('MULTIPLY',x,M('ADD',2.1,M('MULTIPLY',y,1.1))),2.0),M('ADD',M('POWER',M('MULTIPLY',M('ADD',y,.15),1.15),2.0),M('POWER',M('MULTIPLY',z,2.0),2.0))))
            else: rad=M('SQRT',M('ADD',M('POWER',x,2.0),M('ADD',M('POWER',y,2.0),M('POWER',z,2.0))))
            k=2.3 if vol=='flame' else 1.5; den=M('MAXIMUM',M('ADD',M('SUBTRACT',.66,rad),M('MULTIPLY',M('SUBTRACT',n.outputs[0],.5),k)),0.0); edge=M('MAXIMUM',M('MULTIPLY',M('SUBTRACT',1.0,rad),6.0),0.0); edge=M('MINIMUM',edge,1.0); den=M('MULTIPLY',den,edge)
            if vol=='smoke': vs=N.new('ShaderNodeVolumePrincipled'); vs.inputs['Color'].default_value=(.9,.9,.9,1); L.new(M('MULTIPLY',den,7.0),vs.inputs['Density']); L.new(vs.outputs[0],out.inputs['Volume']); bg[1].default_value=.55; l=bpy.data.lights.new('l','SUN'); l.energy=5; lo=bpy.data.objects.new('l',l); lo.rotation_euler=(-.8,-.5,0); sc.collection.objects.link(lo)
            else: em=N.new('ShaderNodeEmission'); L.new(M('MULTIPLY',M('POWER',den,1.6),.5),em.inputs['Strength']); tr=N.new('ShaderNodeBsdfTransparent'); ad=N.new('ShaderNodeAddShader'); L.new(em.outputs[0],ad.inputs[0]); L.new(tr.outputs[0],ad.inputs[1]); L.new(ad.outputs[0],out.inputs['Surface']); sc.cycles.transparent_max_bounces=32
            sc.cycles.samples=24; sc.cycles.volume_step_rate=1.5; sc.cycles.use_denoising=True
        else:
            s=P2(seed); f(s)
            if lit:
                b=N['Principled BSDF']; b.inputs['Base Color'].default_value=(.8,.8,.8,1); bg[1].default_value=.5; l=bpy.data.lights.new('l','SUN'); l.energy=3; lo=bpy.data.objects.new('l',l); lo.rotation_euler=(-.8,-.5,0); sc.collection.objects.link(lo)
                for x,y,k in s.rocks:
                    if math.hypot(x,y)+k>.95: continue
                    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=k,location=(x,y,0),rotation=(s.r.uniform(0,6),s.r.uniform(0,6),0)); q=bpy.context.object; q.scale=(1,s.r.uniform(.6,1),.8); q.data.materials.append(m)
            else:
                me=bpy.data.meshes.new('m'); me.from_pydata(s.V,[],s.F); at=me.attributes.new('v','FLOAT','FACE'); at.data.foreach_set('value',s.A); ob=bpy.data.objects.new('m',me); sc.collection.objects.link(ob); N.clear(); out=N.new('ShaderNodeOutputMaterial'); em=N.new('ShaderNodeEmission'); tr=N.new('ShaderNodeBsdfTransparent'); ad=N.new('ShaderNodeAddShader'); a=N.new('ShaderNodeAttribute'); a.attribute_name='v'; L.new(a.outputs['Fac'],em.inputs['Strength']); L.new(em.outputs[0],ad.inputs[0]); L.new(tr.outputs[0],ad.inputs[1]); L.new(ad.outputs[0],out.inputs['Surface']); me.materials.append(m); sc.cycles.transparent_max_bounces=64
        r.image_settings.file_format='PNG'; r.image_settings.color_depth='16' if 0 else '8'; r.filepath=f'{OUT}/r_{name}.png'; bpy.ops.render.render(write_still=True); im=np.asarray(Image.open(r.filepath).convert('RGBA')).astype(float)/255; v=im[...,:3].mean(2)
        if vol=='smoke' or lit: lum,al=v/np.maximum(v.max(),.01),im[...,3]; lum=np.clip(v/np.quantile(v[im[...,3]>.35],.9),0,1); lum=np.where(al>.02,lum/1,1)
        else:
            lum=np.ones_like(v); al=v
            if vol: al=np.clip(v/max(np.quantile(v,.992),.01),0,1)**.8
            else: al=1-np.exp(-(v*1.4+gf(v,PX*.012)*glow[0]*1.6+gf(v,PX*.045)*glow[1]*2.2)); al=al/al.max()
        u=np.abs((np.arange(PX)+.5)/PX*2-1); X,Y=np.meshgrid(u,u); win=np.clip((1-X)/.07,0,1)*(np.clip((1-Y)/.07,0,1) if name!='k_spark_05' else 1); al=al*win
        Image.merge('LA',[Image.fromarray((np.clip(q,0,1)*255).astype('uint8')) for q in (lum,al)]).resize((size,size),Image.LANCZOS).save(f'{OUT}/{name}.png'); print('OK',name,flush=True)
if __name__=='__main__':
    if sys.argv[1]=='render': render(sorted(T)[int(sys.argv[2])::int(sys.argv[3])])
    elif sys.argv[1]=='some': render(sys.argv[2:])
    elif sys.argv[1]=='pack':
        from PIL import Image
        J={}
        for k in sorted(T): b=io.BytesIO(); Image.open(f'{OUT}/{k}.png').convert('RGBA').save(b,'WEBP',quality=60,method=6,alpha_quality=82); J[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
        json.dump(J,open(sys.argv[2]+'/spells.json','w'),separators=(',',':')); print(len(J),os.path.getsize(sys.argv[2]+'/spells.json'))
