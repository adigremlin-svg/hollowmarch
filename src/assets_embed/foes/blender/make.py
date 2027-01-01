"""make.py KEY.. [-q quick] [-s save .blend] : sculpt, bake and write the creatures. Runs each key in this process."""
import sys,importlib,glob,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mats; from foe_blender import *; from foe_kit import *
OUT='/tmp/work/foes/out'
def specs():
    C={}
    for m in sorted(glob.glob(os.path.dirname(os.path.abspath(__file__))+'/c_*.py')): C.update(importlib.import_module(os.path.basename(m)[:-3]).C)
    return C
if __name__=='__main__':
    a=sys.argv[1:]; q='-q' in a; s='-s' in a; a=[x for x in a if x[0]!='-']; C=specs(); os.makedirs(OUT+'/raw',exist_ok=True); os.makedirs(OUT+'/prev',exist_ok=True)
    if a==['list']: print(' '.join(C)); sys.exit()
    for k in a:
        fn,kw=C[k]; kw=dict(kw); fk={x:kw.pop(x) for x in ('vox','tris','tex') if x in kw}; fk.update(dict(vox=fk.get('vox',.0095)*1.45,tex=min(512,fk.get('tex',512)))) if q else 0; f=Fig(k,**fk,**kw); fn(f); getattr(f,'mk',lambda:0)()
        M={**mats.B,**getattr(fn,'m',{})}; f.meta['rig']=f.rig
        try: build(f,M,getattr(fn,'d',{}),OUT+'/raw',getattr(f,'clips',None),quick=q,prev=f'{OUT}/prev/{k}.jpg',save=f'{OUT}/{k}.blend' if s else None,samples=14 if f.tex>600 else 18)
        except Exception as e: import traceback; print('FAIL',k); traceback.print_exc()
