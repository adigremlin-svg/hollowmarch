"""python town_build.py bake         -> /tmp/work/ui/towns.bin (all models, baked and packed) and towndim.json
python town_build.py sheet a b ...   -> /tmp/work/sheet_a.png: a picture of each town's models with the real surfaces
python town_build.py blend           -> /tmp/work/towns.blend with every model and the surfaces on it"""
import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from relic_models import *; import relic_models as RM
TINT={'x':dict(masonry=(.8,.8,.8),planks=(.75,.62,.5),cloth=(.5,.12,.09),ashlar=(.9,.88,.85)),'a':dict(masonry=(.62,.62,.62),plaster=(.72,.64,.52),planks=(.62,.52,.44),shingle=(.42,.42,.46),thatch=(.62,.55,.42),cloth=(.52,.16,.12)),
 'b':dict(masonry=(1.25,1.2,1.12),plaster=(1.3,1.26,1.18),planks=(.8,.72,.62),shingle=(.46,.58,.72),thatch=(1,1,1),cloth=(.5,.62,.75)),
 'c':dict(masonry=(.78,.82,.76),plaster=(1,1,1),planks=(.55,.48,.4),shingle=(.40,.50,.44),thatch=(1,1,1),cloth=(.25,.42,.3)),
 'd':dict(masonry=(.45,.39,.375),plaster=(1.1,1,.85),planks=(.5,.38,.32),shingle=(.5,.4,.4),thatch=(1,1,1),iron=(.58,.49,.45),cloth=(.62,.24,.12)),
 'e':dict(masonry=(.8,.86,.95),plaster=(1,1,1),planks=(.62,.52,.46),shingle=(.5,.52,.58),snow=(.62,.66,.72),thatch=(1,1,1),cloth=(.25,.36,.58)),
 'p':dict(planks=(.7,.6,.5),cloth=(.75,.68,.55))}
def scene(): bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene
def mats(t):
    L=[]
    for k in MAT:
        m=bpy.data.materials.new(t+k); m.use_nodes=True; T=m.node_tree; N,K=T.nodes,T.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=.85; im=N.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(f'/tmp/work/tex/{k}.png',check_existing=True); mu=N.new('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs[0].default_value=1; mu.clamp_result=False; K.new(im.outputs[0],mu.inputs[6])
        at=N.new('ShaderNodeAttribute'); at.attribute_name='sh'; tn=N.new('ShaderNodeMix'); tn.data_type='RGBA'; tn.blend_type='MULTIPLY'; tn.inputs[0].default_value=1; tn.inputs[6].default_value=(*TINT[t].get(k,(1,1,1)),1); K.new(at.outputs['Fac'],tn.inputs[7]); K.new(tn.outputs[2],mu.inputs[7]); K.new(mu.outputs[2],b.inputs['Base Color'])
        if k in('window','ember'): K.new(mu.outputs[2],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.6
        L.append(m)
    return L
def dress(o,M):
    me=o.data; [me.materials.append(m) for m in M]; mi=np.empty(len(me.polygons),'i'); me.attributes['m'].data.foreach_get('value',mi); me.polygons.foreach_set('material_index',mi//16); sh=me.attributes.new('sh','FLOAT','FACE'); sh.data.foreach_set('value',np.where(mi==MAT['iron']*16,.02,0)+np.where((mi//16==MAT['window'])|(mi//16==MAT['ember']),.03+1.3*((mi%16)/15)**2,.45+1.1*(mi%16)/15)); me.update()
NAMES=lambda a:[n for n in RM.ORDER if not a or any(n.startswith(p) for p in a)]
cmd,arg=sys.argv[1],sys.argv[2:]
if cmd=='bake':  # every process bakes a slice: relic_build.py bake I N
    i,n=int(arg[0]),int(arg[1]); scene(); L=[getattr(RM,f)().name for f in RM.ORDER][i::n]; man=bake(L,f'/tmp/work/ui/relics_{i}.bin',.62)
elif cmd=='add': scene(); bake([n for n in RM.ORDER if n.startswith(arg[0])] and [getattr(RM,f)().name for f in RM.ORDER if f.startswith(arg[0])],f'/tmp/work/ui/relics_9.bin',.62)  # relic_build.py add x_
else:
    out=arg.pop(0); sp=float(arg.pop(0)); sc=scene(); M=mats('x'); L=[getattr(RM,f)() for f in NAMES(arg)]; C=max(3,math.ceil(math.sqrt(len(L)*1.6))); R=(len(L)+C-1)//C; row=sp*1.05
    for i,b in enumerate(L): o=build(b); dress(o,M); o.location=((i%C)*sp,-(i//C)*row,0); o.rotation_euler=(0,0,float(os.environ.get('RZ','.45')))
    gm=bpy.data.meshes.new('g'); gm.from_pydata([(-90,-90,0),(130,-90,0),(130,90,0),(-90,90,0)],[],[(0,1,2,3)]); g=bpy.data.objects.new('g',gm); g.location.z=-1.5 if 'q_down' in NAMES(arg) and len(arg)==1 else 0; sc.collection.objects.link(g); m=bpy.data.materials.new('g'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.10,.09,.08,1); gm.materials.append(m)
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=C*sp*1.02; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); e=math.radians(48); cx,cy=(C-1)*sp/2,-(R-1)*row/2+.5*sp*.3; co.location=(cx,cy-80*math.sin(e),80*math.cos(e)); co.rotation_euler=(e,0,0); sc.camera=co
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.68,.85,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
    l=bpy.data.lights.new('l','SUN'); l.energy=3.4; l.angle=.05; l.color=(1,.93,.82); lo=bpy.data.objects.new('l',l); lo.rotation_euler=(.75,-.55,0); sc.collection.objects.link(lo)
    r=sc.render; r.engine='CYCLES'; sc.cycles.samples=12; sc.cycles.use_denoising=True; sc.cycles.max_bounces=2; sc.view_settings.view_transform='Standard'; r.resolution_x=1600; r.resolution_y=int(1600*(R*row*math.cos(e)+sp*.8)/(C*sp*1.02)); r.filepath=out; bpy.ops.render.render(write_still=True); print(C,[b.name for b in L],sum(len(o.data.polygons) for o in sc.objects if o.type=='MESH'))
