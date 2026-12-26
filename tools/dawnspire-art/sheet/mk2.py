exec(open('/home/claude/work/her.py').read())
from PIL import ImageDraw
faces=[raw(f'face{i}',None,0,0,0,0,0) for i in range(4)]; body=[raw(f'body{i}',None,0,0,0,0,0) for i in range(4)]
def ff(j,i):
    if j<26: return 'H'
    if j<45 and (i<24 or i>66): return 'S' if (i<20 or i>70) else 'HS'
    if j<80: return 'H'
    return 'HC'
def fb(k):
    y=13 if k==3 else 0
    def f(j,i):
        if k==3 and i<24 and j<14: return 'S'
        if k==3 and i<24 and j<60: return 'CS' if j>30 or i>15 else ('L' if j>14 else 'S')
        j-=y
        if j>97: return 'L'
        if j<14 and i>50: return 'L'
        if j<36 and i<31: return 'HS' if 13<j<23 else 'H'
        if j<13: return 'H'
        if j<24 and i>46: return 'S'
        if j<60: return 'HC' if (i<30 or i>50) else None
        if j<72: return 'HSC' if i>58 or i<25 else None
        return None
    return f
fq=[tidy(index2(o,c>=.5,FACE,force=ff),FACE.c,rounds=1) for o,c in faces]
bq=[tidy(index2(o,c>=.5,BODY,force=fb(k)),BODY.c,rounds=1) for k,(o,c) in enumerate(body)]
np.savez(D+'q.npz',**{f'f{i}':q for i,q in enumerate(fq)},**{f'b{i}':q for i,q in enumerate(bq)})
def ruled(im,z,x0,y0):
    im=im.resize((im.width*z,im.height*z),0).convert('RGB'); d=ImageDraw.Draw(im)
    for i in range(0,im.width//z):
        if (i+x0)%5==0: d.line((i*z,0,i*z,im.height),fill=(80,120,255)); d.text((i*z+1,0),str(i+x0),fill=(0,0,255))
    for j in range(0,im.height//z):
        if (j+y0)%5==0: d.line((0,j*z,im.width,j*z),fill=(80,120,255)); d.text((0,j*z+1),str(j+y0),fill=(0,0,255))
    return im
if __name__=='__main__':
    show([pic2(q,FACE) for q in fq],4,D+'f.png'); show([pic2(q,BODY) for q in bq],5,D+'b.png')
    src=Image.open('src.jpg'); S=161/92
    for i,x in enumerate((5,161,322,481)):
        a=src.crop((round(x+24*S),round(227+25*S),round(x+66*S),round(227+57*S))).resize((42*18,32*18),0)
        b=ruled(pic2(fq[i],FACE).crop((24,25,66,57)),18,24,25)
        o=Image.new('RGB',(1520,580)); o.paste(a,(0,0)); o.paste(b,(762,0)); o.save(D+f'fz{i}.png')
