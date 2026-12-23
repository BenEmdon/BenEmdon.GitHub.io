# the page: five panels, cut to shape, on cream paper. python3 page.py writes the picture
from base import *; import tower1,tower2,tower3,tower4,tower5
W,H=280,528; PAPER='f4e8d0'; INKC='17112a'
BOX=[[(6,6),(274,6),(274,134),(6,134)],[(6,140),(160,140),(142,234),(6,234)],[(166,140),(274,140),(274,334),(129,334)],[(6,240),(141,240),(123,334),(6,334)],[(6,340),(274,340),(274,522),(6,522)]]
def cut(im,poly,x,y,w=2):
    M=Image.new('L',(W,H)); ImageDraw.Draw(M).polygon(poly,fill=255); O=Image.new('RGBA',(W,H)); O.paste(im,(x,y)); m=np.asarray(M)>0; o=np.asarray(O).copy(); o[~m]=0; e=m.copy()
    for _ in range(w): e=ero(e)
    k=m&~e; o[k]=(*hx(INKC),255); return Image.fromarray(o)
def panels(f=0,who='her'):
    bg,b=tower3.full(f,who); x3,y3=122,140
    P=[cut(tower1.p1(flame=f).im(),BOX[0],6,6),cut(tower2.p2(f=f).im(),BOX[1],6,140),cut(bg.im(),BOX[2],x3,y3),cut(tower4.p4(W=136,f=f).im(),BOX[3],6,240),cut(tower5.p5().im(),BOX[4],6,340)]
    big=Image.new('RGBA',(W,H)); big.paste(b.im(),(x3-40,y3-40)); a=np.asarray(big).copy(); yy,xx=np.mgrid[0:H,0:W]; M=Image.new('L',(W,H)); ImageDraw.Draw(M).polygon(BOX[2],fill=255); m=np.asarray(M)>0
    a[~m&(yy>160)&(xx<150)]=0; a[yy>332]=0 # only the arm and the fire get out
    P[2].alpha_composite(Image.fromarray(a)); return P
def page(n=5,f=0,who='her'):
    T=Image.new('RGBA',(W,H),(*hx(PAPER),255)); P=panels(f,who)
    for i in (0,1,3,2,4): 
        if i<n: T.alpha_composite(P[i])
    return T
if __name__=='__main__': t=page(); t.save('/tmp/page.png'); t.resize((W*3,H*3),0).convert('RGB').save('/tmp/page3.png')
