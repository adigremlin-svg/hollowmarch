import bpy, math, random
from mathutils import Vector, Matrix
def reset(w,h,ppu,samples=48,cx=0,cy=0,persp=False):
    """w,h: size in units shown; ppu: pixels per unit. Scene lies in XY, camera looks down -Z."""
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
    sc.render.engine='CYCLES'; sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.cycles.max_bounces=4
    sc.render.film_transparent=True; sc.render.resolution_x=round(w*ppu); sc.render.resolution_y=round(h*ppu)
    sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
    sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=max(w,h); c.clip_end=500; o=bpy.data.objects.new('cam',c); o.location=(cx,cy,100); sc.collection.objects.link(o); sc.camera=o
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=nt.nodes['Background']
    # a dim studio: a gradient sky gives the metal something to reflect
    tc=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'],sep.inputs[0]); r=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(sep.outputs['Y'],r.inputs[0])
    r.color_ramp.elements[0].position=0.3; r.color_ramp.elements[0].color=(.012,.010,.012,1); r.color_ramp.elements[1].position=1; r.color_ramp.elements[1].color=(.42,.38,.34,1); nt.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.9
    sun((-.75,-.62),3.4,(1,.90,.76)); sun((.9,.5),.7,(.55,.65,1))
    return sc
def sun(t,e,col):
    l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=col; l.angle=.15; o=bpy.data.objects.new('s',l); o.rotation_euler=(t[0]*.0+(-t[1]*-1 if 0 else -.0),0,0)
    d=Vector((-t[0],t[1],-1)).normalized() ; o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
def light(x,y,z,e,col,size=3):
    l=bpy.data.lights.new('p','POINT'); l.energy=e; l.color=col; l.shadow_soft_size=size; o=bpy.data.objects.new('p',l); o.location=(x,y,z); bpy.context.collection.objects.link(o)
def mat(name,base,edge,metal=.9,rough=.42,scale=1.0,bump=.25,wear=1.0,tex=None,radius=.12,grime=.6,fine=.12):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); g=N.new('ShaderNodeNewGeometry'); L.new(g.outputs['Position'],mp.inputs[0])
    n1=N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=.55*scale; n1.inputs['Detail'].default_value=8; n1.inputs['Roughness'].default_value=.65; L.new(mp.outputs[0],n1.inputs['Vector'])
    n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=3.2*scale; n2.inputs['Detail'].default_value=6; L.new(mp.outputs[0],n2.inputs['Vector'])
    bv=N.new('ShaderNodeBevel'); bv.inputs[0].default_value=radius; bv.samples=6; dt=N.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; L.new(bv.outputs[0],dt.inputs[0]); L.new(g.outputs['Normal'],dt.inputs[1])
    rm=N.new('ShaderNodeMapRange'); rm.inputs[1].default_value=.995; rm.inputs[2].default_value=.86; L.new(dt.outputs['Value'],rm.inputs[0])
    mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; L.new(rm.outputs[0],mu.inputs[0]); r2=N.new('ShaderNodeMapRange'); r2.inputs[1].default_value=.38; r2.inputs[2].default_value=.58; r2.inputs[4].default_value=wear; L.new(n1.outputs[0],r2.inputs[0]); L.new(r2.outputs[0],mu.inputs[1])
    # base varied by grime
    cr=N.new('ShaderNodeMix'); cr.data_type='RGBA'; cr.inputs[6].default_value=(*[c*(1-grime) for c in base],1); cr.inputs[7].default_value=(*[min(1,c*1.35) for c in base],1); L.new(n1.outputs[0],cr.inputs[0])
    src=cr.outputs[2]
    if tex:
        im=N.new('ShaderNodeTexImage'); im.image=tex; bw=N.new('ShaderNodeRGBToBW'); L.new(im.outputs[0],bw.inputs[0]); mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.0; mr.inputs[2].default_value=.28; mr.inputs[3].default_value=.28; mr.inputs[4].default_value=1.5; L.new(bw.outputs[0],mr.inputs[0])
        mm=N.new('ShaderNodeMix'); mm.data_type='RGBA'; mm.blend_type='MULTIPLY'; mm.inputs[0].default_value=1; L.new(src,mm.inputs[6]); L.new(mr.outputs[0],mm.inputs[7]); src=mm.outputs[2]
    ao=N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=1.2; ao.samples=6; am=N.new('ShaderNodeMix'); am.data_type='RGBA'; am.blend_type='MULTIPLY'; am.inputs[0].default_value=.85; L.new(src,am.inputs[6]); L.new(ao.outputs['AO'],am.inputs[7])
    fx=N.new('ShaderNodeMix'); fx.data_type='RGBA'; L.new(mu.outputs[0],fx.inputs[0]); L.new(am.outputs[2],fx.inputs[6]); fx.inputs[7].default_value=(*edge,1); L.new(fx.outputs[2],b.inputs['Base Color'])
    b.inputs['Metallic'].default_value=metal; rr=N.new('ShaderNodeMapRange'); rr.inputs[3].default_value=rough-.12; rr.inputs[4].default_value=min(1,rough+.3); L.new(n2.outputs[0],rr.inputs[0]); L.new(rr.outputs[0],b.inputs['Roughness'])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.25; ad=N.new('ShaderNodeMath'); ad.operation='ADD'; L.new(n1.outputs[0],ad.inputs[0]); q=N.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=fine; L.new(n2.outputs[0],q.inputs[0]); L.new(q.outputs[0],ad.inputs[1]); L.new(ad.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
IRON=lambda **k: mat('iron',(.055,.050,.050),(.62,.52,.40),metal=.92,rough=.36,**k)
BRONZE=lambda **k: mat('bronze',(.20,.115,.05),(.85,.60,.30),metal=.95,rough=.36,**k)
STONE=lambda **k: mat('stone',(.10,.092,.088),(.40,.36,.32),metal=0,rough=.8,bump=.6,fine=.5,**k)
BLOOD=lambda **k: mat('blood',(.16,.010,.008),(.55,.10,.06),metal=.55,rough=.4,**k)
DARK=lambda **k: mat('dark',(.018,.015,.014),(.06,.05,.045),metal=.2,rough=.7,**k)
def link(name,data,m=None,loc=(0,0,0)):
    o=bpy.data.objects.new(name,data); bpy.context.collection.objects.link(o); o.location=loc
    if m: data.materials.append(m)
    return o
def bevel(o,w,seg=3):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=.6; return o
def box(x0,y0,x1,y1,z0,z1,m,bw=.1):
    v=[(x,y,z) for z in (z0,z1) for x,y in ((x0,y0),(x1,y0),(x1,y1),(x0,y1))]; me=bpy.data.meshes.new('box'); me.from_pydata(v,[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]); return bevel(link('box',me,m),bw)
def poly(pts,z0,z1,m,bw=.1,holes=()):
    """extruded flat outline (counter-clockwise), with a bevel; holes are outlines too"""
    c=bpy.data.curves.new('p','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'
    for P in (pts,*holes):
        s=c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u=True
        for i,(x,y) in enumerate(P): s.points[i].co=(x,y,0,1)
    d=(z1-z0)/2; c.extrude=max(.001,d-bw); c.bevel_depth=bw; c.bevel_resolution=2; return link('p',c,m,(0,0,(z0+z1)/2))
def tube(pts,r,m,radii=None,cyc=False,res=6,smooth=True):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res; c.use_fill_caps=True
    s=c.splines.new('NURBS' if smooth else 'POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=cyc
    if smooth: s.use_endpoint_u=not cyc; s.order_u=min(4,len(pts)); s.resolution_u=12
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=radii[i] if radii else 1
    return link('t',c,m)
def ring(cx,cy,prof,m,seg=128):
    """lathe about the view axis; prof = [(r,z)...]"""
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=i/seg*math.tau
        for r,z in prof: v.append((cx+r*math.cos(a),cy+r*math.sin(a),z))
    for i in range(seg):
        for j in range(n-1): a=i*n+j; b=((i+1)%seg)*n+j; f.append((a,b,b+1,a+1)[::-1] if 0 else (a,b,b+1,a+1))
    me=bpy.data.meshes.new('r'); me.from_pydata(v,[],f); 
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me)
    for p in me.polygons: p.use_smooth=True
    o=link('r',me,m); o.data.shade_smooth_by_angle(angle=.6) if hasattr(o.data,'shade_smooth_by_angle') else None; return o
def ball(x,y,z,r,m,flat=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=r,location=(x,y,z)); o=bpy.context.object; o.scale.z=flat; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True
    return o
def spike(x,y,ang,l,w,z,m):
    dx,dy=math.cos(ang),math.sin(ang); px,py=-dy,dx
    return poly([(x+px*w/2,y+py*w/2),(x-px*w/2,y-py*w/2),(x+dx*l*.55-px*w*.22,y+dy*l*.55-py*w*.22),(x+dx*l,y+dy*l),(x+dx*l*.55+px*w*.22,y+dy*l*.55+py*w*.22)],z-.25,z+.25,m,.12)
_c={}
def figure(name,matf,x,y,z,h,cut=(0,1),yaw=0,frame=1,tilt=0,action='Idle',half=None):
    """a Hollowmarch character baked to a static mesh, upright in the view plane; cut = part of the height that is kept"""
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'/tmp/work/raw/{name}.glb'); new=[o for o in bpy.data.objects if o not in before]
    for o in new:
        if o.type=='ARMATURE' and o.animation_data:
            A=[a for a in bpy.data.actions if a.name.split('.')[0]==action]
            if A: o.animation_data.action=A[-1]
            for t in o.animation_data.nla_tracks: t.mute=True
    bpy.context.scene.frame_set(frame); dg=bpy.context.evaluated_depsgraph_get(); ob=max([o for o in new if o.type=='MESH'],key=lambda o:len(o.data.vertices)); e=ob.evaluated_get(dg)
    me=bpy.data.meshes.new_from_object(e); me.transform(e.matrix_world); im=None
    for mt in me.materials:
        for n in mt.node_tree.nodes:
            if n.type=='TEX_IMAGE' and n.image and any(l.to_socket.name=='Base Color' for l in n.outputs[0].links): im=n.image
    for n in (ob.data.materials or [None]):
        if n and not im: im=next((k.image for k in n.node_tree.nodes if k.type=='TEX_IMAGE'),None)
    for o in new: bpy.data.objects.remove(o)
    zs=[v.co.z for v in me.vertices]; lo,hi=min(zs),max(zs); H=hi-lo
    import bmesh; bm=bmesh.new(); bm.from_mesh(me)
    for a,s in ((lo+cut[0]*H,-1),(lo+cut[1]*H,1)): bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,a),plane_no=(0,0,s),clear_outer=True)
    if half:
        cx=sum(v.co.x for v in bm.verts)/len(bm.verts)
        for a,q in ((cx-half*H,-1),(cx+half*H,1)): bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(a,0,0),plane_no=(q,0,0),clear_outer=True)
    c=Vector((sum(v.co.x for v in bm.verts)/len(bm.verts),sum(v.co.y for v in bm.verts)/len(bm.verts),lo+cut[0]*H)); s=h/((cut[1]-cut[0])*H)
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(-math.pi/2+tilt,4,'X')@Matrix.Rotation(yaw,4,'Z')@Matrix.Scale(s,4)@Matrix.Translation(-c); bm.transform(M); bm.to_mesh(me)
    me.materials.clear(); m=matf(tex=im); 
    for p in me.polygons: p.use_smooth=True
    return link(name,me,m)
def render(path):
    sc=bpy.context.scene; sc.render.filepath=path; bpy.ops.render.render(write_still=True)
