import sys
from PIL import Image,ImageDraw
k=sys.argv[2:]; c=2 if len(k)>1 else 1; r=-(-len(k)//c); I=Image.new('RGB',(1200*c,400*r))
for i,x in enumerate(k): I.paste(Image.open(f'out/prev/{x}.jpg'),(1200*(i%c),400*(i//c))); ImageDraw.Draw(I).text((1200*(i%c)+5,400*(i//c)+5),x)
I.resize((I.width*2//3,I.height*2//3)).save(sys.argv[1],quality=88)
