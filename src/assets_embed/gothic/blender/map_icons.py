"""v141: the signs on the map, pictures of the game's own models (chest, shrine, gate, ...). python map_icons.py OUT -> mapmark.json"""
import sys,os,io,json,base64; H=os.path.dirname(os.path.abspath(__file__)); DST=sys.argv[1]; sys.argv=['x','none']; exec(open(H+'/relic_build.py').read().split('NAMES=')[0])
from PIL import Image,ImageFilter
SETS={'chest':(('q_chest_b','q_chest_l'),0),'stash':(('q_stash_b','q_stash_l'),0),'waypoint':(('q_way',),'#4a9aff'),'shrine':(('q_shrine',),'#b080ff'),'portal':(('q_ring',),'#3aa8ff'),'exit':(('q_arch',),'#ffc050')}
J={}
for k,(names,glow) in SETS.items():
    sc=scene(); M=mats('x'); P=[]
    for n in names:
        o=build(getattr(RM,n)()); dress(o,M)
        if n.endswith('_l'): h=P[0]; o.location=(0,0,0); ob=[max(v[i] for v in h.bound_box) for i in (1,2)]; o.location=(0,ob[0]*.95,ob[1]*.96)
        P.append(o)
    bpy.context.view_layer.update(); pts=[o.matrix_world@Vector(v) for o in P for v in o.bound_box]; lo=Vector([min(p[i] for p in pts) for i in range(3)]); hi=Vector([max(p[i] for p in pts) for i in range(3)]); c=(lo+hi)/2; s=max(hi-lo)
    for loc,e,col in (((-1,-1.4,1.7),5,(1,.86,.66)),((1.5,-.6,.5),2.4,(.6,.75,1)),((0,1.5,1.2),4,(1,.8,.5))):
        l=bpy.data.lights.new('l','SUN'); l.energy=e; l.color=col; l.angle=.2; q=bpy.data.objects.new('l',l); q.rotation_euler=Vector(loc).to_track_quat('Z','Y').to_euler(); sc.collection.objects.link(q)
    if glow:
        rgb=[int(glow[i:i+2],16)/255 for i in (1,3,5)]; m=bpy.data.materials.new('g'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF'].inputs; b['Base Color'].default_value=(0,0,0,1); b['Emission Color'].default_value=(*[v**2.2 for v in rgb],1); b['Emission Strength'].default_value=1.0
        if k=='shrine': bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=s*.14,location=(c.x,c.y,hi.z+s*.05)); bpy.context.object.scale=(1,1,1.5)
        elif k=='waypoint': bpy.ops.mesh.primitive_cylinder_add(radius=s*.26,depth=s*.02,location=(c.x,c.y,lo.z+(hi.z-lo.z)*.42))
        elif k=='portal': bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(c.x,c.y,lo.z+s*.42)); bpy.context.object.scale=(s*.2,s*.03,s*.36)
        else: bpy.ops.mesh.primitive_plane_add(size=1,location=(c.x,c.y+.02,lo.z+(hi.z-lo.z)*.40),rotation=(pi/2,0,0)); bpy.context.object.scale=((hi.x-lo.x)*.5,(hi.z-lo.z)*.66,1)
        bpy.context.object.data.materials.append(m)
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=s*1.22; q=bpy.data.objects.new('c',cam); sc.collection.objects.link(q); d=Vector((-.55,-1.5,.95 if k!='waypoint' else 1.5)).normalized(); q.location=c+d*20; q.rotation_euler=d.to_track_quat('Z','Y').to_euler(); sc.camera=q
    R=sc.render; R.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.cycles.max_bounces=2; R.film_transparent=True; sc.view_settings.view_transform='Standard'; R.resolution_x=R.resolution_y=160; R.filepath=f'/tmp/work/ui/m_{k}.png'; bpy.ops.render.render(write_still=True)
    im=Image.open(R.filepath).convert('RGBA'); b=im.getbbox(); im=im.crop(b); n=max(im.size)+14; S=Image.new('RGBA',(n,n)); S.paste(im,((n-im.width)//2,(n-im.height)//2),im); a=S.split()[3].filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1)); O=Image.new('RGBA',S.size,(8,5,4,255)); O.putalpha(a); O.alpha_composite(S); O=O.resize((72,72),Image.LANCZOS); O.save(f'/tmp/work/ui/mm_{k}.png'); f=io.BytesIO(); O.save(f,'WEBP',quality=84); J[k]='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
json.dump(J,open(DST+'/mapmark.json','w'),separators=(',',':'))
