import bpy,sys,os,math
from mathutils import Vector
names=sys.argv[1:]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.samples=12; sc.cycles.use_denoising=True
for i,n in enumerate(names):
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'/tmp/work/raw/{n}.glb'); new=[o for o in bpy.data.objects if o not in before]
    for o in new:
        if o.type=='ARMATURE':
            o.data.pose_position='POSE'
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    ms=[o for o in new if o.type=='MESH' and len(o.data.vertices)>100]
    pts=[]
    for o in ms:
        e=o.evaluated_get(dg); m=e.to_mesh(); pts+=[e.matrix_world@v.co for v in m.vertices]
    lo=Vector([min(p[k] for p in pts) for k in range(3)]); hi=Vector([max(p[k] for p in pts) for k in range(3)]); h=hi.z-lo.z
    print(n,[a.name for a in bpy.data.actions][-8:],lo,hi)
    r=[o for o in new if o.parent is None]
    emp=bpy.data.objects.new('e',None); sc.collection.objects.link(emp)
    for o in r: o.parent=emp
    s=2/h; emp.scale=(s,)*3; emp.location=((i%7)*2-6-(lo.x+hi.x)/2*s,0,-(i//7)*2.3-lo.z*s)
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=14.5; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); co.location=(0,-20,-1.2); co.rotation_euler=(math.pi/2,0,0); sc.camera=co
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=.7
l=bpy.data.lights.new('l','SUN'); l.energy=4; lo=bpy.data.objects.new('l',l); lo.rotation_euler=(.8,-.4,0); sc.collection.objects.link(lo)
sc.render.resolution_x=1600; sc.render.resolution_y=1000; sc.render.filepath='/tmp/work/look.png'; bpy.ops.render.render(write_still=True)
