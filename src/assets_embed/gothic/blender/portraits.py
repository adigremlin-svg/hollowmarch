"""v145: the faces in the talks. python portraits.py KEY.. : /tmp/work/port/raw/KEY.json (the figure as it stands in the game: points, pictures, clothes)
-> /tmp/work/port/p_KEY.png, lit like an old oil painting, in the colours of its town"""
import bpy, json, sys, os, math, base64, random, numpy as np
from mathutils import Vector
W='/tmp/work/port'
TOWN={1:((.030,.012,.006),(.26,.10,.035),(1,.52,.20)),2:((.006,.020,.024),(.05,.15,.16),(1,.74,.42)),3:((.012,.016,.008),(.11,.13,.06),(.86,1,.62)),4:((.026,.006,.003),(.30,.06,.012),(1,.34,.08)),5:((.010,.016,.030),(.10,.16,.28),(.62,.80,1))}
# how the head sits: [lift, distance, turn of the face]
SIT=dict(peddler=(.04,1.95,.30),companion=(.03,1.75,-.35),smith=(.03,1.85,.35),healer=(.02,1.75,-.30),elder=(.02,1.85,.30),guard=(.05,1.95,-.35),captain=(.04,1.85,.35))
def mat(nt,t,x): m=bpy.data.materials.new(x); return m
def go(key,size=(416,512),spp=32):
    D=json.load(open(f'{W}/raw/{key}.json')); role,t=D['role'],D['t']; print(key,D['name']); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; r=sc.render; r.engine='CYCLES'; sc.cycles.samples=spp; sc.cycles.use_denoising=True; sc.cycles.max_bounces=4; r.resolution_x,r.resolution_y=size; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.35
    T={}
    for k,u in D['tex'].items():
        p=f'{W}/raw/{key}_{k[:8]}.png'; open(p,'wb').write(base64.b64decode(u.split(',')[1])); T[k]=bpy.data.images.load(p)
    lift,dist,turn=SIT[role]; hx,hy,hz=D['head']; co,si=math.cos(turn),math.sin(turn)
    for i,M in enumerate(D['M']):
        if M['n'][:2] in ('b_','u_','s_'): continue  # what they carry would stand before the face
        if M['add'] or M['tr'] and not M['t']: continue
        P=np.array(M['v']).reshape(-1,3); P=P-np.array([hx,0,hz]); V=np.stack([P[:,0]*co-P[:,2]*si*-1,-(P[:,2]*co-P[:,0]*si),P[:,1]],1)
        I=np.array(M['i']).reshape(-1,3) if M['i'] else np.arange(len(V)).reshape(-1,3); 
        if V[:,2].max()<hy-.9: continue
        me=bpy.data.meshes.new('m'); me.from_pydata(V.tolist(),[],I.tolist()); uv=me.uv_layers.new(name='UVMap'); U=np.array(M['u'] or [0]*(2*len(V))).reshape(-1,2); q=U[I.reshape(-1)].copy()
        if not M['flip']: q[:,1]=1-q[:,1]
        uv.data.foreach_set('uv',q.reshape(-1)); m=bpy.data.materials.new('m'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.62; b.inputs['Specular IOR Level'].default_value=.35
        if M['t']:
            x=nt.nodes.new('ShaderNodeTexImage'); x.image=T[M['t']]; g=nt.nodes.new('ShaderNodeHueSaturation'); g.inputs['Saturation'].default_value=1.08; g.inputs['Value'].default_value=1.25; nt.links.new(x.outputs[0],g.inputs['Color']); nt.links.new(g.outputs[0],b.inputs['Base Color'])
            bw=nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(x.outputs[0],bw.inputs[0]); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=170; n.inputs['Detail'].default_value=5; ad=nt.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.25; nt.links.new(n.outputs[0],ad.inputs[0]); nt.links.new(bw.outputs[0],ad.inputs[2]); bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.45; bp.inputs['Distance'].default_value=.012; nt.links.new(ad.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
        else: b.inputs['Base Color'].default_value=(*M['col'],1)
        me.materials.append(m); o=bpy.data.objects.new('m',me); sc.collection.objects.link(o); import bmesh; B=bmesh.new(); B.from_mesh(me); bmesh.ops.remove_doubles(B,verts=B.verts,dist=1e-4); B.to_mesh(me); B.free(); [setattr(p,'use_smooth',True) for p in me.polygons]
        try: me.set_sharp_from_angle(angle=math.radians(50))
        except Exception: pass
        if M['n'].startswith('geometry') or 'body' in M['n']: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=1
        else: s=o.modifiers.new('b','BEVEL'); s.width=.004; s.segments=2; s.limit_method='ANGLE'; s.angle_limit=.7
    dark,mid,warm=TOWN[t]; r_=random.Random(hash(role)%97+t); C=Vector((0,0,hy+lift+.03))
    def lamp(loc,e,c,sz): l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=c; l.size=sz; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(C-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
    lamp((-1.4,-2.0,hy+.55),58,(1,.87,.70),.7); lamp((1.7,-.9,hy-.1),9,(.50,.62,.85),1.6); lamp((1.25,1.3,hy+.8),60,warm,.5); lamp((-1.5,1.2,hy+.5),22,warm,.5)
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*mid,1); w.node_tree.nodes['Background'].inputs[1].default_value=.25
    # behind: a wall lost in smoke, and the lights of the town out of focus
    me=bpy.data.meshes.new('bg'); me.from_pydata([(-3,2.6,hy-3),(3,2.6,hy-3),(3,2.6,hy+3),(-3,2.6,hy+3)],[],[(0,1,2,3)]); m=bpy.data.materials.new('bg'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); out=nt.nodes.new('ShaderNodeOutputMaterial'); e=nt.nodes.new('ShaderNodeEmission'); g=nt.nodes.new('ShaderNodeNewGeometry'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.5; n.inputs['Detail'].default_value=7; n.inputs['Distortion'].default_value=.6; rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.34; rp.color_ramp.elements[0].color=(*dark,1); rp.color_ramp.elements[1].position=.72; rp.color_ramp.elements[1].color=(*mid,1); nt.links.new(g.outputs['Position'],n.inputs['Vector']); nt.links.new(n.outputs[0],rp.inputs[0]); nt.links.new(rp.outputs[0],e.inputs[0]); e.inputs[1].default_value=.42; nt.links.new(e.outputs[0],out.inputs[0]); me.materials.append(m); o=bpy.data.objects.new('bg',me); sc.collection.objects.link(o)
    gm=bpy.data.materials.new('b'); gm.use_nodes=True; gm.node_tree.nodes.clear(); e=gm.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*warm,1); e.inputs[1].default_value=1.6; gm.node_tree.links.new(e.outputs[0],gm.node_tree.nodes.new('ShaderNodeOutputMaterial').inputs[0])
    for i in range(7): bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=r_.uniform(.012,.03),location=(r_.choice((-1,1))*r_.uniform(.35,.85),2.4,hy+r_.uniform(-.5,.55))); bpy.context.object.data.materials.append(gm)
    c=bpy.data.cameras.new('c'); c.lens=86; c.dof.use_dof=True; c.dof.focus_distance=dist-.12; c.dof.aperture_fstop=2.0; o=bpy.data.objects.new('c',c); o.location=(0,-dist,hy+lift+.06); o.rotation_euler=(Vector((0,0,hy+lift))-o.location).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o); sc.camera=o
    r.filepath=f'{W}/p_{key}.png'; bpy.ops.render.render(write_still=True)
if __name__=='__main__': [go(k) for k in sys.argv[1:]]
