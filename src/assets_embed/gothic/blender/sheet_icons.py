import sys,glob,os; from PIL import Image
D,out=sys.argv[1:3]; f=sys.argv[3].split(',') if len(sys.argv)>3 else None; S=float(sys.argv[4]) if len(sys.argv)>4 else .5
F=[p for p in sorted(glob.glob(D+'/*.png')) if not f or any(q in p for q in f)]; W=1500; sh=Image.new('RGB',(W,2200),(26,21,18)); x=y=0; rh=0
for h in sorted({Image.open(p).size[1] for p in F}):
    for p in F:
        im=Image.open(p)
        if im.size[1]!=h: continue
        im=im.resize((round(im.size[0]*S),round(im.size[1]*S)),Image.LANCZOS)
        if x+im.size[0]>W: x=0; y+=rh+4; rh=0
        sh.paste(im,(x,y),im); x+=im.size[0]+4; rh=max(rh,im.size[1])
    x=0; y+=rh+6; rh=0
sh.crop((0,0,W,y)).save(out); print(len(F),y)
