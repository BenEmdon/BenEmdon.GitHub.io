import sys; from PIL import Image,ImageDraw
pre,ns,out,s=sys.argv[1],[int(x) for x in sys.argv[2].split(',')],sys.argv[3],float(sys.argv[4]) if len(sys.argv)>4 else 2
I=[Image.open(f'/home/claude/work/rm/{pre}{n:02d}.png').convert('RGB') for n in ns]; I=[i.resize((int(i.width*s),int(i.height*s)),0) for i in I]; o=Image.new('RGB',(sum(i.width+8 for i in I),max(i.height for i in I)),(255,0,255)); x=0
for i,n in zip(I,ns): o.paste(i,(x,0)); ImageDraw.Draw(o).text((x+4,4),str(n),fill=(255,255,0)); x+=i.width+8
o.save(out); print(o.size)
