"""python town_pack.py WORK OUT: the nine town surfaces as one tall strip (512 px each), plus the baked models and their footprints"""
import sys, os, shutil
from PIL import Image, ImageEnhance
W, O = sys.argv[1], sys.argv[2]; L = ['masonry', 'plaster', 'planks', 'shingle', 'iron', 'cloth', 'thatch', 'window', 'snow']; S = Image.new('RGB', (512, 512*len(L)))
for i, n in enumerate(L): S.paste(Image.open(f'{W}/tex/{n}.png').convert('RGB'), (0, i*512))
S.save(O+'/towntex.webp', quality=72, method=6); print('towntex', os.path.getsize(O+'/towntex.webp'))
for f in ('towns.bin', 'towndim.json'): shutil.copy(f'{W}/ui/{f}', O)
