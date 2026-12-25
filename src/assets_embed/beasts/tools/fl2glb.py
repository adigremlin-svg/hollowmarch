# python3 fl2glb.py cfg.json : Flare .blend -> baked, skinned glb
import bpy,sys,json,struct,math,io,os
import numpy as np
from mathutils import Matrix,Vector
C=json.load(open(sys.argv[1]))
for K,c in C.items():
    if len(sys.argv)>2 and K not in sys.argv[2:]: continue
    bpy.ops.wm.open_mainfile(filepath='/home/user/flareteam/flare-game/art_src/characters/'+c['f'],load_ui=False,use_scripts=False)
    sc=bpy.context.scene
    for o in sc.objects:
        if o.mode!='OBJECT': bpy.context.view_layer.objects.active=o; bpy.ops.object.mode_set(mode='OBJECT')
    arm=bpy.data.objects[c['arm']]; keep=[bpy.data.objects[n] for n in c['mesh']]
    for o in list(bpy.data.objects):
        if o not in keep and o is not arm and o.parent is not None or (o not in keep and o is not arm and o.type!='EMPTY'):
            if not any(k.parent is o for k in keep+[arm]): bpy.data.objects.remove(o)
    vl=bpy.context.view_layer
    for o in keep+[arm]:
        o.hide_set(False); o.hide_viewport=False
        for co in sc.collection.children_recursive: co.hide_viewport=False
    if c.get('graft'):
        import bmesh
        g=np.load('/tmp/w/wolfhead.npz'); o=keep[0]; gi={x.index:x.name for x in o.vertex_groups}; bm=bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
        dl=[bm.verts[v.index] for v in o.data.vertices if v.groups and gi[max(v.groups,key=lambda q:q.weight).group]=='Head']; bmesh.ops.delete(bm,geom=dl,context='VERTS'); bm.to_mesh(o.data); bm.free()
        w=bpy.data.meshes.new('WH'); w.from_pydata(g['p'].tolist(),[],g['f'].tolist()); ul=w.uv_layers.new(name=o.data.uv_layers[0].name); L=g['f'].reshape(-1)
        for i in range(len(L)): ul.data[i].uv=(g['t'][L[i]][0],1-g['t'][L[i]][1])
        wo=bpy.data.objects.new('WolfHead',w); sc.collection.objects.link(wo); mt=bpy.data.materials.new('WolfHead'); w.materials.append(mt); mt.diffuse_color=(.3,.3,.3,1); q=wo.vertex_groups.new(name='Head'); q.add(range(len(w.vertices)),1,'REPLACE'); keep.append(wo); c['img']['WolfHead']='/home/user/paroj/sumwars/share/resources/materials/textures/Goblin.png'
    # rest pose, bone-parented props become skinned to that bone
    arm.data.pose_position='REST'; vl.update()
    pb={}
    for o in keep:
        o.animation_data_clear(); mw=o.matrix_world.copy(); bn=o.parent_bone if o.parent_type=='BONE' else None
        for m in list(o.modifiers):
            if m.type!='ARMATURE': o.modifiers.remove(m)
        if bn and o.vertex_groups: o.vertex_groups.clear()
        o.parent=None; o.matrix_world=mw; vl.update()
        if bn: g=o.vertex_groups.new(name=bn); g.add(range(len(o.data.vertices)),1,'REPLACE')
    bpy.ops.object.select_all(action='DESELECT')
    for o in keep: o.select_set(True)
    vl.objects.active=keep[0]
    bpy.ops.object.make_single_user(object=True,obdata=True)
    if len(keep)>1: bpy.ops.object.join()
    ob=vl.objects.active; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); me=ob.data
    for m in list(ob.modifiers): ob.modifiers.remove(m)
    ds=c.get('drop',[])
    if ds:
        import bmesh; bm=bmesh.new(); bm.from_mesh(me); ids=[i for i,s in enumerate(ob.material_slots) if s.material and s.material.name in ds]
        bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index in ids],context='FACES'); bm.to_mesh(me); bm.free()
    try: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38))
    except Exception as e: print('smooth',e)
    # uv
    old=me.uv_layers[0].name if me.uv_layers else None
    uv=me.uv_layers.new(name='bk'); me.uv_layers.active=uv; uv.active_render=True
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=0.006); bpy.ops.object.mode_set(mode='OBJECT')
    im=bpy.data.images.new('bake',c.get('tex',512),c.get('tex',512)); im.colorspace_settings.name='sRGB'
    size=max(ob.dimensions)
    for s in ob.material_slots:
        m=s.material; m.use_nodes=True; nt=m.node_tree; base=c.get('col',{}).get(m.name) or list(m.diffuse_color)[:3]; nt.nodes.clear(); N=nt.nodes.new; Lk=nt.links.new
        out=N('ShaderNodeOutputMaterial'); em=N('ShaderNodeEmission'); Lk(em.outputs[0],out.inputs[0])
        tc=N('ShaderNodeTexCoord')
        def noise(sc_,det,lo,hi,a,b):
            n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc_/size; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=.65; Lk(tc.outputs['Object'],n.inputs['Vector'])
            r=N('ShaderNodeMapRange'); r.inputs[1].default_value=lo; r.inputs[2].default_value=hi; r.inputs[3].default_value=a; r.inputs[4].default_value=b; Lk(n.outputs[0],r.inputs[0]); return r.outputs[0]
        def mul(a,b): x=N('ShaderNodeMath'); x.operation='MULTIPLY'; Lk(a,x.inputs[0]); Lk(b,x.inputs[1]); return x.outputs[0]
        metal=any(w in m.name.lower() for w in('steel','iron','silver','metal','gold','scale','chain'))
        cloth=any(w in m.name.lower() for w in('rag','cloth','fur','leather','feather'))
        v=mul(noise(9,6,.3,.7,.55,1.25),noise(45,4,.3,.7,.7 if not metal else .8,1.2))
        ao=N('ShaderNodeAmbientOcclusion'); ao.samples=8; ao.inputs['Distance'].default_value=size*.12
        pw=N('ShaderNodeMath'); pw.operation='POWER'; Lk(ao.outputs['AO'],pw.inputs[0]); pw.inputs[1].default_value=1.7
        mr=N('ShaderNodeMapRange'); mr.inputs[3].default_value=.18; mr.inputs[4].default_value=1.1; Lk(pw.outputs[0],mr.inputs[0]); v=mul(v,mr.outputs[0])
        ge=N('ShaderNodeNewGeometry'); pr=N('ShaderNodeMapRange'); pr.inputs[1].default_value=.44; pr.inputs[2].default_value=.58; pr.inputs[3].default_value=.72; pr.inputs[4].default_value=1.45 if metal else 1.25; Lk(ge.outputs['Pointiness'],pr.inputs[0]); v=mul(v,pr.outputs[0])
        # upward light bias gives the hand-painted look of old sprites
        sx=N('ShaderNodeSeparateXYZ'); Lk(ge.outputs['Normal'],sx.inputs[0]); up=N('ShaderNodeMapRange'); up.inputs[1].default_value=-1; up.inputs[3].default_value=.72; up.inputs[4].default_value=1.12; Lk(sx.outputs['Z'],up.inputs[0]); v=mul(v,up.outputs[0])
        col=N('ShaderNodeRGB'); col.outputs[0].default_value=(*base,1); cc=col.outputs[0]
        tex=m.name in c.get('img',{}) and old
        if tex:
            it=N('ShaderNodeTexImage'); it.image=bpy.data.images.load(c['img'][m.name]); um=N('ShaderNodeUVMap'); um.uv_map=old; Lk(um.outputs[0],it.inputs[0]); mm=N('ShaderNodeMix'); mm.data_type='RGBA'; mm.blend_type='MULTIPLY'; mm.inputs[0].default_value=1; Lk(it.outputs[0],mm.inputs[6]); g=[min(2,b*2.2) for b in base]; mm.inputs[7].default_value=(*g,1); cc=mm.outputs[2] if c.get('imgmul') and m.name!='WolfHead' else it.outputs[0]
        # grime: rust on metal, dried blood / dirt elsewhere
        gm=N('ShaderNodeMix'); gm.data_type='RGBA'; Lk(noise(6,8,.52,.7,0,.55 if metal else .5),gm.inputs[0]); Lk(cc,gm.inputs[6]); gm.inputs[7].default_value=(*(c.get('grime') or ((.16,.06,.025) if metal else (.09,.035,.02))),1)
        fm=N('ShaderNodeVectorMath'); fm.operation='SCALE'; Lk(gm.outputs[2],fm.inputs[0]); Lk(v,fm.inputs[3]); Lk(fm.outputs[0],em.inputs[0])
        t=N('ShaderNodeTexImage'); t.image=im; nt.nodes.active=t
    sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=12; sc.render.bake.margin=6; sc.cycles.use_denoising=False
    bpy.ops.object.bake(type='EMIT')
    p=f'/tmp/w/raw/fl_{K}.png'; im.filepath_raw=p; im.file_format='PNG'; im.save()
    # geometry: split corners
    me.calc_loop_triangles(); cn=me.corner_normals; uvd=me.uv_layers['bk'].data; bi={g.index:g.name for g in ob.vertex_groups}
    aw=arm.matrix_world; used=set(); vw=[]
    for v in me.vertices:
        l=sorted([(g.weight,bi[g.group]) for g in v.groups if bi.get(g.group) in arm.data.bones and g.weight>.01],reverse=True)[:4]; vw.append(l); used|={b for _,b in l}
    names=[b.name for b in arm.data.bones if b.name in used]
    def anc(n):
        b=arm.data.bones[n].parent
        while b and b.name not in used: b=b.parent
        return names.index(b.name) if b else -1
    par=[anc(n) for n in names]; order=sorted(range(len(names)),key=lambda i:len(arm.data.bones[names[i]].parent_recursive)); 
    V={};P=[];Nn=[];U=[];J=[];W=[];F=[]
    for t in me.loop_triangles:
        for li in t.loops:
            vi=me.loops[li].vertex_index; n=cn[li].vector; u=uvd[li].uv; k=(vi,round(n.x,2),round(n.y,2),round(n.z,2),round(u.x,4),round(u.y,4))
            if k not in V:
                V[k]=len(P); P.append(me.vertices[vi].co[:]); Nn.append(n[:]); U.append((u.x,1-u.y)); l=vw[vi] or [(1,names[0])]; s=sum(w for w,_ in l); l=[(w/s,names.index(b)) for w,b in l]+[(0,0)]*4; J.append([x[1] for x in l[:4]]); W.append([x[0] for x in l[:4]])
            F.append(V[k])
    fix=Matrix.Rotation(-math.pi/2,4,'X')
    rest=[aw@arm.data.bones[n].matrix_local for n in names]
    arm.data.pose_position='POSE'
    def world(): return [aw@arm.pose.bones[n].matrix for n in names]
    def local(ws): return [ (ws[par[i]].inverted_safe()@ws[i] if par[i]>=0 else ws[i]) for i in range(len(names))]
    anims={}
    for nm,(act,a,b,dur) in c['clips'].items():
        if act:
            arm.animation_data_create(); ac=bpy.data.actions[act]; arm.animation_data.action=ac
            if ac.slots: arm.animation_data.action_slot=ac.slots[0]
        n=int((b-a)*2)+1; S=[]
        for i in range(n):
            f=a+i*.5; sc.frame_set(int(math.floor(f)),subframe=f%1); vl.update(); S.append([m.decompose() for m in local(world())])
        anims[nm]=(np.linspace(0,dur,n) if n>1 else np.array([0.]),S)
    # write
    buf=bytearray();views=[];acc=[]
    def add(a,typ,ct,target=None,mm=False):
        while len(buf)%4: buf.append(0)
        v={'buffer':0,'byteOffset':len(buf),'byteLength':a.nbytes}
        if target: v['target']=target
        buf.extend(a.tobytes()); views.append(v); d={'bufferView':len(views)-1,'componentType':ct,'count':len(a),'type':typ}
        if mm: aa=a.reshape(len(a),-1); d['min']=aa.min(0).tolist(); d['max']=aa.max(0).tolist()
        acc.append(d); return len(acc)-1
    f4=lambda x:np.array(x,np.float32)
    prim={'attributes':{'POSITION':add(f4(P),'VEC3',5126,34962,True),'NORMAL':add(f4(Nn),'VEC3',5126,34962),'TEXCOORD_0':add(f4(U),'VEC2',5126,34962),'JOINTS_0':add(np.array(J,np.uint8),'VEC4',5121,34962),'WEIGHTS_0':add(f4(W),'VEC4',5126,34962)},'indices':add(np.array(F,np.uint16),'SCALAR',5123,34963),'material':0}
    ib=add(f4([np.array(m.inverted().transposed()).reshape(16) for m in rest]),'MAT4',5126)
    pn=open(p,'rb').read()
    while len(buf)%4: buf.append(0)
    views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(pn)}); iv=len(views)-1; buf.extend(pn)
    xyzw=lambda q:[q.x,q.y,q.z,q.w]; nodes=[]
    for i,m in enumerate(local(rest)):
        l,q,s=m.decompose(); d={'name':names[i].replace('.','_').replace(' ','_'),'translation':list(l),'rotation':xyzw(q),'scale':list(s)}; ch=[j for j in range(len(names)) if par[j]==i]
        if ch: d['children']=ch
        nodes.append(d)
    nodes.append({'name':'Mesh','mesh':0,'skin':0}); q=fix.to_quaternion(); nodes.append({'name':'Root','rotation':xyzw(q),'children':[i for i in range(len(names)) if par[i]<0]+[len(names)]})
    an=[]
    for nm,(T,S) in anims.items():
        ti=add(f4(T),'SCALAR',5126,None,True); ch=[];sa=[]
        for i in range(len(names)):
            Q=[S[k][i][1].copy() for k in range(len(T))]
            for k in range(1,len(Q)):
                if Q[k].dot(Q[k-1])<0: Q[k].negate()
            for path,v,ty in(('rotation',[xyzw(x) for x in Q],'VEC4'),('translation',[list(S[k][i][0]) for k in range(len(T))],'VEC3'),('scale',[list(S[k][i][2]) for k in range(len(T))],'VEC3')):
                v=f4(v); r0=nodes[i][path]
                if path!='rotation' and np.abs(v-np.array(r0)).max()<1e-3: continue
                sa.append({'input':ti,'output':add(v,ty,5126),'interpolation':'LINEAR'}); ch.append({'sampler':len(sa)-1,'target':{'node':i,'path':path}})
        an.append({'name':nm,'channels':ch,'samplers':sa})
    G={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[len(nodes)-1]}],'nodes':nodes,'meshes':[{'primitives':[prim]}],'skins':[{'joints':list(range(len(names))),'inverseBindMatrices':ib}],'materials':[{'name':K,'doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.85}}],'textures':[{'source':0}],'images':[{'bufferView':iv,'mimeType':'image/png'}],'animations':an,'accessors':acc,'bufferViews':views}
    while len(buf)%4: buf.append(0)
    G['buffers']=[{'byteLength':len(buf)}]; js=json.dumps(G).encode(); js+=b' '*(-len(js)%4)
    open(f'/tmp/w/raw/fl_{K}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x004E4942)+buf)
    print('OK',K,'tris',len(F)//3,'verts',len(P),'bones',len(names),flush=True)
