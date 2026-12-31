"""Packs the Blender renders of v137 into game files. python3 pack_all.py WORK_DIR OUT_DIR
icons -> icons2.json {name: webp in base64, 80 px per cell}, fx/*_##.png -> fx_NAME.webp (4x4 sheet), foliage.png -> foliage.webp, title.png -> title.jpg"""
import sys, os, io, json, base64, shutil
from PIL import Image, ImageEnhance, ImageFilter
W, O = sys.argv[1], sys.argv[2]
def icons(C=80):
    fs = sorted(f[:-4] for f in os.listdir(W+'/ic') if f.endswith('.png') and f[:2] in ('b_', 's_', 'u_', 'r_', 'g_', 'e_')); im = {}
    for f in fs:
        a = Image.open(f'{W}/ic/{f}.png').convert('RGBA'); w, h = a.size; k = C/120; b = a.resize((round(w*k), round(h*k)), Image.LANCZOS)
        r, g, bl, al = b.split(); c = Image.merge('RGB', (r, g, bl)); c = ImageEnhance.Color(c).enhance(.8); c = ImageEnhance.Contrast(c).enhance(1.12); c = ImageEnhance.Brightness(c).enhance(.9); c = c.filter(ImageFilter.UnsharpMask(1, 60, 2)); im[f] = Image.merge('RGBA', (*c.split(), al))
    # every picture keeps its own small file, so the game shows them without cutting an atlas
    D = {}
    for f, a in im.items():
        q = io.BytesIO(); a.save(q, 'WEBP', quality=78, method=6, alpha_quality=80); D[f] = base64.b64encode(q.getvalue()).decode()
    json.dump(D, open(O+'/icons2.json', 'w'), separators=(',', ':')); print('icons', len(D), os.path.getsize(O+'/icons2.json'))
def fx():
    for n in ('boom', 'puff', 'ice', 'splash'):
        S = 128; A = Image.new('RGBA', (S*4, S*4))
        for i in range(16):
            a = Image.open(f'{W}/fx/{n}_{i:02d}.png').convert('RGBA').resize((S-4, S-4), Image.LANCZOS); A.paste(a, (i % 4*S+2, i//4*S+2))
        A.save(f'{O}/fx_{n}.webp', quality=80, method=6, alpha_quality=80); print(n, os.path.getsize(f'{O}/fx_{n}.webp'))
def foliage():
    a = Image.open(W+'/ui/foliage.png').convert('RGBA'); px = a.load()
    for i in range(4):
        for j in range(2):
            for t in range(256):
                for e in (0, 1, 2, 253, 254, 255): px[i*256+e, j*256+t] = (0, 0, 0, 0)
                for e in (0, 1, 2): px[i*256+t, j*256+e] = (0, 0, 0, 0)
    a.save(O+'/foliage.webp', quality=82, method=6, alpha_quality=90); print('foliage', os.path.getsize(O+'/foliage.webp'))
def title():
    a = Image.open(W+'/title.png').convert('RGB'); h = Image.open(W+'/ui/hud2.png').convert('RGBA'); h.resize((1332, 300), Image.LANCZOS).save(O+'/hud2.webp', quality=84, method=6, alpha_quality=92); print('hud2', os.path.getsize(O+'/hud2.webp')); a.save(O+'/titlebg.webp', quality=92, method=6); print('title', a.size, os.path.getsize(O+'/titlebg.webp'))
for f in sys.argv[3:] or ('icons', 'fx', 'foliage', 'title'): globals()[f]()
shutil.copy(W+'/ui/props2.bin', O+'/props2.bin')
