"""v141 loading picture: the way down into the Sunken Crown, built only from the game's own models. python loading.py WIDTH SAMPLES"""
import sys,os; H=os.path.dirname(os.path.abspath(__file__)); W,SM=int(sys.argv[1]),int(sys.argv[2]); sys.argv=['x','none']; exec(open(H+'/relic_build.py').read().split('NAMES=')[0]); import random
sc=scene(); M=mats('x'); r=random.Random(4); lib={}
def put(n,x,y,z=0,rz=0,s=1):
    if n not in lib: o=build(getattr(RM,n)()); dress(o,M); lib[n]=o.data; o.location=(x,y,z); o.rotation_euler=(0,0,rz); o.scale=(s,)*3; return o
    o=bpy.data.objects.new(n,lib[n]); sc.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(0,0,rz); o.scale=(s,)*3; return o
def lamp(x,y,z,e,c=(1,.48,.18),s=.12): l=bpy.data.lights.new('l','POINT'); l.energy=e; l.color=c; l.shadow_soft_size=s; o=bpy.data.objects.new('l',l); o.location=(x,y,z); sc.collection.objects.link(o)
def flame(x,y,z,k=1):
    for j,(a,b,c) in enumerate(((.07,.24,(1,.35,.06)),(.04,.15,(1,.75,.35)))): bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=1,location=(x,y-.02*j,z+.1*k)); o=bpy.context.object; o.scale=(a*k,a*k,b*k); m=bpy.data.materials.new('f'); m.use_nodes=True; q=m.node_tree.nodes['Principled BSDF'].inputs; q['Base Color'].default_value=(0,0,0,1); q['Emission Color'].default_value=(*c,1); q['Emission Strength'].default_value=9; o.data.materials.append(m); o.visible_shadow=False
seq=['wc_arch','wc_skulls','wc_niche','wc_arch','wc_wall','wc_skulls','wc_arch','wc_niche']
for k in range(8):
    for s in (-1,1):
        put(seq[(k+(s>0)*3)%8],s*4.3,k*4-2,0,-s*pi/2); put('wc_wall' if (k+s)%3 else 'wc_crack',s*4.3,k*4-2,3.44,-s*pi/2)
        if k%2==0 and k<7: put('q_torch',s*4.12,k*4+.0,.35,-s*pi/2,1.15); flame(s*3.85,k*4,3.1,1.3); lamp(s*3.5,k*4,3.25,95)
for x in (-4,0,4):
    for z in (0,3.44,6.9): put('wc_wall' if x else 'wc_arch',x,30.2,z)
put('q_up',0,25.4,0,0,1.25); lamp(0,27.6,3.4,700,(1,.60,.28),.6)
# floor of worn slabs
fm=bpy.data.materials.new('fl'); fm.use_nodes=True; T=fm.node_tree; im=T.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load('/tmp/work/gnd/crypt.png'); tc=T.nodes.new('ShaderNodeNewGeometry'); mp=T.nodes.new('ShaderNodeVectorMath'); mp.operation='SCALE'; mp.inputs['Scale'].default_value=.24; T.links.new(tc.outputs['Position'],mp.inputs[0]); T.links.new(mp.outputs[0],im.inputs[0]); b=T.nodes['Principled BSDF']; T.links.new(im.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.38; bp=T.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.1; T.links.new(im.outputs[0],bp.inputs['Height']); T.links.new(bp.outputs[0],b.inputs['Normal'])
gm=bpy.data.meshes.new('g'); gm.from_pydata([(-9,-14,0),(9,-14,0),(9,34,0),(-9,34,0)],[],[(0,1,2,3)]); g=bpy.data.objects.new('g',gm); gm.materials.append(fm); sc.collection.objects.link(g)
for n,x,y,a,s in (('q_shrine',-2.75,7.0,.3,.8),('d_coffin',3.3,1.2,-1.9,1.05),('d_bones',-1.9,-1.6,.4,1),('d_urns',-3.2,2.2,1.2,1.1),('d_cage',3.2,8.6,.2,1),('d_rocks',1.7,1.8,1,1.3),('d_bones',2.2,5.2,2,1),('q_stash_b',2.55,-2.1,-.7,1),('d_candles',1.25,-2.3,0,1.3),('d_candles',-2.9,-1.2,1,1.4),('d_candles',-3.3,4.4,1,1.3),('d_arms',-4.0,0,pi/2,1.1),('l_sword',.9,-3.0,.5,1.3),('l_coins',1.7,-3.0,0,1.5),('l_coins',2.1,-3.35,2,1.3)):
    put(n,x,y,1.5 if n=='d_arms' else 0,a,s)
L=put('q_stash_l',2.55,-2.1,.62,-.7); L.location=Vector((2.55,-2.1,.62))+Matrix.Rotation(-.7,3,'Z')@Vector((0,.46,0)); L.rotation_euler=(-1.35,0,-.7)
for x,y in ((1.25,-2.3),(-2.9,-1.2),(-3.3,4.4)): flame(x,y,.60,.75); lamp(x+(.3 if x<0 else -.3),y-.4,.9,26)
lamp(2.5,-2.1,.95,14,(1,.7,.25)); lamp(-2.75,7,2.2,60,(.3,.6,1),.2)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.22,location=(-2.75,7,1.75)); o=bpy.context.object; o.scale=(1,1,1.5); m=bpy.data.materials.new('c'); m.use_nodes=True; q=m.node_tree.nodes['Principled BSDF'].inputs; q['Emission Color'].default_value=(.2,.5,1,1); q['Emission Strength'].default_value=5; o.data.materials.append(m)
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,12,5)); v=bpy.context.object; v.scale=(30,60,20); m=bpy.data.materials.new('air'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); a=nt.nodes.new('ShaderNodeOutputMaterial'); p=nt.nodes.new('ShaderNodeVolumeScatter'); p.inputs['Density'].default_value=.022; p.inputs['Anisotropy'].default_value=.5; nt.links.new(p.outputs[0],a.inputs['Volume']); v.data.materials.append(m)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.15,.28,1); w.node_tree.nodes['Background'].inputs[1].default_value=.22
c=bpy.data.cameras.new('c'); c.lens=27; co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); co.location=(-.35,-8.6,1.75); co.rotation_euler=(Vector((.05,20,2.9))-co.location).to_track_quat('-Z','Y').to_euler(); sc.camera=co
R=sc.render; R.engine='CYCLES'; sc.cycles.samples=SM; sc.cycles.use_denoising=True; sc.cycles.max_bounces=3; sc.cycles.volume_bounces=0; sc.cycles.sample_clamp_indirect=3; sc.view_settings.view_transform='AgX'; sc.view_settings.exposure=.5; R.resolution_x=W; R.resolution_y=int(W*.5625); R.filepath='/tmp/work/ui/loading.png'; bpy.ops.render.render(write_still=True)
