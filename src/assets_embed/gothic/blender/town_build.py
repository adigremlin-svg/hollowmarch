"""python town_build.py bake         -> /tmp/work/ui/towns.bin (all models, baked and packed) and towndim.json
python town_build.py sheet a b ...   -> /tmp/work/sheet_a.png: a picture of each town's models with the real surfaces
python town_build.py blend           -> /tmp/work/towns.blend with every model and the surfaces on it"""
import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from town_models import *; import town_models as TM
TINT={'a':dict(masonry=(.62,.62,.62),plaster=(.72,.64,.52),planks=(.62,.52,.44),shingle=(.42,.42,.46),thatch=(.62,.55,.42),cloth=(.52,.16,.12)),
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
        if k=='window': K.new(mu.outputs[2],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.6
        L.append(m)
    return L
def dress(o,M):
    me=o.data; [me.materials.append(m) for m in M]; mi=np.empty(len(me.polygons),'i'); me.attributes['m'].data.foreach_get('value',mi); me.polygons.foreach_set('material_index',mi//16); sh=me.attributes.new('sh','FLOAT','FACE'); sh.data.foreach_set('value',np.where(mi//16==MAT['window'],.03+1.3*((mi%16)/15)**2,.45+1.1*(mi%16)/15)); me.update()
def make(t): return [getattr(TM,f)() for f in TM.TOWN[t]]
cmd=sys.argv[1]
if cmd=='bake':
    scene(); names=[b.name for t in 'abcdep' for b in make(t)]; man=bake(names,'/tmp/work/ui/towns.bin'); json.dump({n:d['f']+[d['h']] for n,d in man.items()},open('/tmp/work/ui/towndim.json','w'),separators=(',',':'))
if cmd in('sheet','blend'):
    for t in sys.argv[2:] or 'abcdep':
        if cmd=='sheet' or t=='a': sc=scene()
        L=make(t); M=mats(t); C=4; x=y=0; sp=11 if t!='p' else 4.2; row=12 if t!='p' else 4.5
        for i,b in enumerate(L): o=build(b); dress(o,M); o.location=((i%C)*sp,-(i//C)*row-('abcdep'.index(t)*60 if cmd=='blend' else 0),0); o.rotation_euler=(0,0,.5)
        if cmd=='blend': continue
        R=(len(L)+C-1)//C; gm=bpy.data.meshes.new('g'); gm.from_pydata([(-90,-90,0),(130,-90,0),(130,90,0),(-90,90,0)],[],[(0,1,2,3)]); g=bpy.data.objects.new('g',gm); sc.collection.objects.link(g); m=bpy.data.materials.new('g'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.10,.09,.08,1); gm.materials.append(m)
        cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=C*sp*1.02; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); e=math.radians(48); cx,cy=(C-1)*sp/2,-(R-1)*row/2+1.5; co.location=(cx,cy-80*math.sin(e),80*math.cos(e)); co.rotation_euler=(e,0,0); sc.camera=co
        w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.68,.85,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
        l=bpy.data.lights.new('l','SUN'); l.energy=3.2; l.angle=.05; l.color=(1,.93,.82); lo=bpy.data.objects.new('l',l); lo.rotation_euler=(.75,-.55,0); sc.collection.objects.link(lo)
        r=sc.render; r.engine='CYCLES'; sc.cycles.samples=20; sc.cycles.use_denoising=True; sc.cycles.max_bounces=2; sc.view_settings.view_transform='Standard'; r.resolution_x=1500; r.resolution_y=int(1500*(R*row*math.cos(e)+(8 if t!='p' else 2.5))/(C*sp*1.02)); r.filepath=f'/tmp/work/sheet_{t}.png'; bpy.ops.render.render(write_still=True); print('sheet',t,[b.name for b in L])
if cmd=='blend': bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath='/tmp/work/towns.blend',compress=True)
