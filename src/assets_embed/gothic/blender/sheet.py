from PIL import Image
import sys
d,w,h,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); fs=sys.argv[5:]
s=Image.new('RGB',(w*c,h*((len(fs)+c-1)//c)))
for i,f in enumerate(fs): s.paste(Image.open(f'{d}/{f}.png').convert('RGB').resize((w,h)),(i%c*w,i//c*h))
s.save(f'{d}/sheet.jpg',quality=88)
