exec(open('/home/claude/work/pack.py').read().rsplit("if __name__",1)[0])
from PIL import ImageFont
GP='/mnt/project-files/game-progress/'
src=Image.open(D+'src.jpg').convert('RGB'); BG=(200,43,192)
import glob
fp=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'DejaVuSans.ttf' in f or 'LiberationSans-Regular' in f][0]
ft=ImageFont.truetype(fp,26)
m76=patch(mid(0),{9:(12,'rsssrr'),10:(11,'kkkrkkkk'),11:(11,'dwosowks'),12:(12,'sssssssr'),13:(12,'sssrssds'),14:(12,'rsLLsrs'),7:(22,'.zi'),6:(23,'zi')},KW)
def on(a,z,bg=BG,box=None):
    i=Image.fromarray(a) if not isinstance(a,Image.Image) else a
    if box:i=i.crop(box)
    i=i.resize((i.width*z,i.height*z),0); o=Image.new('RGBA',i.size,bg+(255,)); o.alpha_composite(i); return o.convert('RGB')
Wd=1500; o=Image.new('RGB',(Wd,2660),(20,16,42)); d=ImageDraw.Draw(o)
def text(y,t): d.text((20,y),t,font=ft,fill=(244,238,252))
S=161/92; B=295.5/152
text(14,'Your picture'); 
for i,x in enumerate((5,161,322,481)):
    a=src.crop((round(x),227,round(x+92*S),388)).resize((368,368),0); o.paste(a,(6+i*374,54))
text(436,'In the game: close-ups, 92 dots wide')
for i,q in enumerate(fq): o.paste(on(rgba(q,FACE),4),(6+i*374,476))
text(858,'Your picture'); text(1530,'In the game: story size, 152 dots tall')
off=[(16,461),(160,461),(306,461),(452,435)]
for i,(x,y) in enumerate(off):
    hs=167 if i==3 else 154; r=rgba(bq[i],BODY)
    a=src.crop((x,round(y),round(x+88*B),round(y+hs*B))).resize((88*4,hs*4) if 0 else (int(88*3.75),int(hs*3.75)),0)
    o.paste(a,(20+i*374,1520-a.height)); b=on(r,4).resize((int(88*3.75),int(r.shape[0]*3.75)),0); o.paste(b,(20+i*374,2196-b.height))
text(2212,'Small: fights (42 dots), map (27), map with her own proportions (42)');text(2248,'Last one: 76 dots, the smallest that keeps her eyes and mouth')
GR=(90,122,92); o.paste(GR,(0,2290,Wd,2660)); x=60
o2=Image.new('RGBA',(Wd,370),GR+(255,))
def pp(a,z,x):
    i=Image.fromarray(a); i=i.crop(i.getbbox()); i=i.resize((i.width*z,i.height*z),0); o2.alpha_composite(i,(x,350-i.height)); return x+i.width+50
x=pp(weef[0],6,x); x=pp(weef[6],6,x)
for r in range(3): x=pp(m[r*38:r*38+38,0:34],6,x)
x=pp(TS[0:60,44:88],6,x); m76r=rgba(m76,BODY)
x=pp(m76r,4,x)
o.paste(o2.convert('RGB'),(0,2290))
o.save(GP+'your-elf-beside-ours.png'); print(o.size,x)
Image.fromarray(m76r[:34]).resize((m76r.shape[1]*14,34*14),0).save(D+'m.png')
# walk
fr=[]
for k in range(8):
    f=[16,17,18,19][k%4]; c=Image.new('RGBA',(190,176),GR+(255,)); c.alpha_composite(Image.fromarray(fight[f]),(0,3))
    c.alpha_composite(Image.fromarray(S_[...]) if 0 else Image.fromarray(m[0:38,(k%4)*34:(k%4)*34+34]),(100,130)); c.alpha_composite(Image.fromarray(m[76:114,(k%4)*34:(k%4)*34+34]),(140,130))
    c.alpha_composite(Image.fromarray(TS[0:60,(k%4)*44:(k%4)*44+44]),(120,40))
    fr.append(c.convert('RGB').resize((760,704),0))
fr[0].save(GP+'your-elf-walking.gif',save_all=True,append_images=fr[1:4],duration=190,loop=0)
h=Image.new('RGB',(4*380,352)); [h.paste(f.resize((380,352),0),(i*380,0)) for i,f in enumerate(fr[:4])]; h.save(D+'walk.png')
