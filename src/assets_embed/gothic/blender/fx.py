"""v137 battle effects: small flipbooks (4 x 4 frames) of a fire blast, a rolling puff, an ice burst and a splash.
Run: python fx.py boom|puff|ice|splash [first last]  ->  /tmp/work/fx/NAME_##.png; fx_pack.py joins them"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import random
W=sys.argv[1]; F=range(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else range(16); os.makedirs('/tmp/work/fx',exist_ok=True); PX=160
def volume(fire):
    sc=reset(2.6,2.6,PX/2.6,20); sc.cycles.volume_bounces=1; sc.cycles.volume_step_rate=2.2; sc.world.node_tree.nodes['Background'].inputs[1].default_value=.5
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.28); o=bpy.context.object; m=bpy.data.materials.new('v'); o.data.materials.append(m); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; N.clear(); out=N.new('ShaderNodeOutputMaterial')
    g=N.new('ShaderNodeNewGeometry'); ln=N.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; L.new(g.outputs['Position'],ln.inputs[0])
    n=N.new('ShaderNodeTexNoise'); n.noise_dimensions='4D'; n.inputs['Scale'].default_value=2.3; n.inputs['Detail'].default_value=5; n.inputs['Roughness'].default_value=.62; n.inputs['Distortion'].default_value=.5; sv=N.new('ShaderNodeVectorMath'); sv.operation='SCALE'; L.new(g.outputs['Position'],sv.inputs[0]); L.new(sv.outputs[0],n.inputs['Vector'])
    # body = 1 - |p| / r + (noise - .5) * k - worn
    M=lambda op,a,b,c=None: (lambda q:(setattr(q,'operation',op),[L.new(v,q.inputs[i]) if hasattr(v,'node') else setattr(q.inputs[i],'default_value',v) for i,v in enumerate((a,b,c)) if v is not None],q)[-1])(N.new('ShaderNodeMath'))
    d=M('DIVIDE',ln.outputs['Value'],1.0); a=M('SUBTRACT',1.0,d.outputs[0]); k=M('MULTIPLY_ADD',n.outputs[0],2.6,-1.3); s=M('ADD',a.outputs[0],k.outputs[0]); e=M('SUBTRACT',s.outputs[0],0.0); den=M('MULTIPLY',e.outputs[0],16.0); den.use_clamp=False; mx=M('MAXIMUM',den.outputs[0],0.0); edge=M('LESS_THAN',ln.outputs['Value'],1.22); fin=M('MULTIPLY',mx.outputs[0],edge.outputs[0])
    vs=N.new('ShaderNodeVolumePrincipled'); L.new(fin.outputs[0],vs.inputs['Density']); vs.inputs['Color'].default_value=(.16,.13,.12,1) if fire else (.75,.75,.75,1)
    if fire:
        cr=N.new('ShaderNodeValToRGB'); E=cr.color_ramp; E.elements[0].position=.0; E.elements[0].color=(0,0,0,1); E.elements[1].position=1; E.elements[1].color=(1,.72,.30,1)
        for p,c in ((.22,(.30,.015,.0,1)),(.45,(1,.12,.01,1)),(.7,(1,.36,.05,1))): q=E.elements.new(p); q.color=c
        heat=M('MULTIPLY_ADD',e.outputs[0],1.0,0.0); L.new(heat.outputs[0],cr.inputs[0]); L.new(cr.outputs[0],vs.inputs['Emission Color']); es=M('MULTIPLY',fin.outputs[0],1.0); L.new(es.outputs[0],vs.inputs['Emission Strength'])
    L.new(vs.outputs[0],out.inputs['Volume'])
    for f in F:
        t=(f+.6)/16; r=.34+.86*(1-(1-t)**2.6); d.inputs[1].default_value=r; n.inputs['W'].default_value=1.7+t*.9; sv.inputs['Scale'].default_value=1/(.45+.55*r); e.inputs[1].default_value=(-.18+1.25*max(0,t-.18)**1.25) if fire else (-.10+1.15*t**1.5); den.inputs[1].default_value=(16*(1-t*.55)) if fire else 7*(1-t*.7)
        if fire: heat.inputs[1].default_value=1.5*(1-t)**.7; heat.inputs[2].default_value=.42*(1-t*2.6); es.inputs[1].default_value=2.6*max(.0,1-t*1.05)**1.3
        render(f'/tmp/work/fx/{W}_{f:02d}.png')
if W in('boom','puff'): volume(W=='boom')
elif W=='ice':
    for f in F:
        sc=reset(4,4,PX/4,24); sc.view_layers[0].cycles.use_denoising=True; t=(f+1)/16; r=random.Random(3); m=bpy.data.materials.new('i'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; lw=nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.4; cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(.10,.34,.62,1); cr.color_ramp.elements[1].color=(.85,.97,1,1); nt.links.new(lw.outputs['Facing'],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color']); nt.links.new(cr.outputs[0],b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value=.75; b.inputs['Roughness'].default_value=.08; fade=1 if t<.55 else max(0,1-(t-.55)/.45); b.inputs['Alpha'].default_value=fade**.7
        grow=min(1,(t/.30))**.55; brk=max(0,t-.42)
        for k in range(30):
            a=r.uniform(0,math.tau); el=r.uniform(-.2,1.35); L_=r.uniform(.8,1.9)*(1-.25*(el>1)); w=r.uniform(.09,.2); D=Vector((math.cos(a)*math.cos(el),math.sin(a)*math.cos(el),math.sin(el))); o0=D*(.12+brk*r.uniform(1.2,3.2)); l=L_*grow*(1-brk*.9); A=D.orthogonal().normalized(); B=D.cross(A); v=[];f_=[]
            for q,ww in ((0,.5),(.55,1),(1,.03)): v+=[tuple(o0+D*l*q+(A*math.cos(i/5*math.tau)+B*math.sin(i/5*math.tau))*w*ww) for i in range(5)]
            for j in range(2): f_+=[(j*5+i,j*5+(i+1)%5,(j+1)*5+(i+1)%5,(j+1)*5+i) for i in range(5)]
            me=bpy.data.meshes.new('s'); me.from_pydata(v,[],f_+[(0,1,2,3,4)]); link('s',me,m)
        render(f'/tmp/work/fx/{W}_{f:02d}.png')
elif W=='splash':
    for f in F:
        sc=reset(4,4,PX/4,24); t=(f+1)/16; r=random.Random(9); m=mat('b',(.23,.006,.006),(.5,.03,.02),metal=.1,rough=.18,scale=3,bump=.1); mb=bpy.data.metaballs.new('m'); mb.resolution=.06; mb.render_resolution=.06; mb.threshold=.25; o=bpy.data.objects.new('m',mb); bpy.context.collection.objects.link(o); mb.materials.append(m)
        for k in range(46):
            a=r.uniform(-.35,math.pi+.35); sp=r.uniform(.6,2.4); x=math.cos(a)*sp*t**.6*1.05; y=-.5+math.sin(a)*sp*1.15*t**.6-1.9*t*t; s=r.uniform(.10,.34)*(1-t)**.55*(1.25-.35*sp/2.4)
            for q in range(3): e=mb.elements.new(); e.co=(x*(1-.10*q*(1-t)),y-(math.sin(a)*sp*.08*q*(1-t)),r.uniform(-.3,.3)); e.radius=max(.02,s*(1-.22*q)*1.5)
        render(f'/tmp/work/fx/{W}_{f:02d}.png')
