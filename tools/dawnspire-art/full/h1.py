# home, picture 1: the castle road in the morning, and everybody out to see
from sky import *
import json
A='/home/claude/benemdon.github.io/assets/img/game/'; AT=json.load(open(A+'atlas.json')); SHEETS={}
def sprite(name,f=0,row=0):
    r=AT['map/'+name]; k=r['s']; SHEETS.setdefault(k,Image.open(A+k+'.png').convert('RGBA')); x,y=r['x']+f*r['w'],r['y']+row*r['h']; return SHEETS[k].crop((x,y,x+r['w'],y+r['h']))
def back():
    s=pane(); xx,yy=s.xx,s.yy; SUN=(400,70); dawn(s,250,SUN,1); rays(s,SUN,15,.3,'fffbe4'); [puff(s,x,y,w,h,sd,['a8d0ec','cce4f4','f0f8fc','ffffff']) for x,y,w,h,sd in((70,60,130,20,3),(330,34,120,16,8),(440,118,110,15,5))]; hill(s,176,12,3,['6ca0bc','88b8c4','accccc','d4e8c8'],trees=5,tc=('5c94b0','78a8b0','98c0ac','c0dcb0'))
    s.glow(240,71,52,'fff0b0',.6); tower(s,240,186,44,8,lit=1,night=0); s.glow(240,71,16,'fffbe0',.5)
    hill(s,202,9,6,['3c8858','58a458','84c45c','b8e070','ecf494'],trees=10,tc=('2c6c4c','449050','6cb454','b0dc68'))
    ST=['343c5c','545c7c','7c84a0','a4acc0','ccd2dc']; RF=['101c54','1c2c84','2c48b8','5474dc','90acf4']
    def drum(cx,w,y0,y1,bh=9,bw=17):
        m=(np.abs(xx+.5-cx)<w)&(yy>=y0)&(yy<y1); u=(xx+.5-cx)/w; r=np.floor(yy/bh); q=np.arcsin(np.clip(u,-1,1))/1.571*w*1.2+(r%2)*bw/2; seam=(yy%bh==bh-1)|(np.floor(q)%bw==0); s.tone(m,np.clip(.52+u*.34-u*u*.14+(vnoise(np.floor(q/bw)*1.7+cx,r*1.3,5)-.5)*.3,0,1),ST,.9); k=m&seam; s.a[k,:3]=(s.a[k,:3]*.74).astype(np.uint8); s.a[m&(np.abs(xx+.5-cx)>w-1.4)]=(*hx('1c2040'),255)
    def teeth(cx,w,y,t=8,g=6,h=9):
        x=-w-2; m=(np.abs(xx+.5-cx)<w+3)&(yy>=y)&(yy<y+8); s.tone(m,np.clip(.66+(xx-cx)/w*.24-(yy-y)/14,0,1),ST,.8); s.a[m&((yy<y+1)|(yy>=y+7))]=(*hx('1c2040'),255)
        while x<w: k=(xx>=cx+x)&(xx<min(cx+x+t,cx+w+3))&(yy>=y-h)&(yy<y); s.tone(k,np.clip(.7+(xx-cx)/w*.24,0,1),ST,.8); e=k&((yy<y-h+1)|(xx<cx+x+1)|(xx>=cx+x+t-1)); s.a[e]=(*hx('1c2040'),255); x+=t+g
    def cone(cx,w,y,h):
        t=np.maximum((yy-(y-h))/h,0); m=(t>0)&(t<1)&(np.abs(xx+.5-cx)<w*t**.94); u=(xx+.5-cx)/np.maximum(w*t,.6); s.tone(m,np.clip(.52+u*.36-(((yy-y)%7)<1.2)*.2,0,1),RF,.9); s.a[m&(np.abs(xx+.5-cx)>w*t**.94-1.3)]=(*hx('0c1440'),255); s.a[(np.abs(xx+.5-cx)<w)&(np.abs(yy-y)<1)]=(*hx('0c1440'),255)
    for c,w,a,b in((240,230,176,262),): drum(c,w,a,b); teeth(c,w,a-4)
    for c,w,a in((40,26,132),(440,26,132)): drum(c,w,a,268); teeth(c,w,a-4); cone(c,w+4,a-13,46)
    for c in(178,302): drum(c,25,118,276); teeth(c,25,114); cone(c,29,105,56); [s.a.__setitem__((slice(y,y+15),slice(c-2,c+3)),(*hx('1c2040'),255)) for y in(146,)]
    drum(240,40,142,270); teeth(240,40,138)
    m=(np.abs(xx+.5-240)<25)&(yy>=212)&(yy<276)|ellm(s,240,212,25,25); s.a[m]=(*hx('1c2040'),255); m2=(np.abs(xx+.5-240)<21)&(yy>=212)&(yy<276)|ellm(s,240,212,21,21); s.tone(m2,np.clip((yy-190)/90,0,1),['2c1c2c','5c3c3c','a87850','f0c878','fff0b8'],1.)
    # banners, blue, with a little gold lamp on them
    for c in(205,275): m=(np.abs(xx-c)<8)&(yy>=160)&(yy<206+np.abs(xx-c)*-.9+7); s.tone(m,np.clip(.6+(xx-c)/18,0,1),RF[1:],.7); s.a[m&(np.abs(xx-c)>=7)]=(*hx('f4c458'),255); s.a[(np.abs(xx-c)<2)&(yy>=174)&(yy<182)]=(*hx('fff0a4'),255); s.a[(np.abs(xx-c)<4)&(np.abs(yy-183)<1.4)]=(*hx('f4c458'),255)
    # the road, and the grass
    g=yy>=264+3*np.sin(xx/21); s.tone(g,np.clip(.55+(vnoise(xx/10,yy/5,3)-.5)*.5-(yy-264)/500,0,1),['2c7848','44984c','6cb850','a4d85c'],1.); blades(s,('2c7848','44984c','6cb850','a4d85c'),260,272,446,h=(3,7),flower=.12); c=240+10*np.sin((yy-264)/46); w=23+(yy-264)*.17; r=(np.abs(xx-c-3*(vnoise(yy/5,xx*0,4)-.5))<w)&(yy>=262); u=(xx-c)/w; s.tone(r,np.clip(.66+(vnoise(xx/7,yy/4,8)-.5)*.5-np.abs(u)**4*.3,0,1),['a07858','c8a070','e4c490','f8e4b4'],1.); s.a[r&(np.abs(u)>.96)]=(*hx('8c6848'),255); return s
F_='guard baker smith fisher old-lord hat-seller witch maid carpenter innkeeper beekeeper owl harbourmaster gardener cook osk peddler old-knight pip net-mender moth-seller sand-merchant bait-seller sweeper guard baker maid fisher gardener innkeeper'.split()
def spots():
    """who stands where: two ragged rows each side, those at the back first"""
    R=random.Random(12); L=[]; i=0
    for y in(292,316,342,370,400,430):
        for sg in(-1,1):
            w=23+(y-264)*.17; c=240+10*math.sin((y-264)/46)
            for j in range(5): L.append((y+R.uniform(-5,5),c+sg*(w+15+j*25+R.uniform(-4,4)),F_[i%len(F_)],sg)); i+=7
    return sorted(L)
SP=spots()
def crowd(part,f=0):
    s=pane()
    for n,(y,x,who,sg) in enumerate(SP):
        if n%3!=part: continue
        I=sprite(who,(f+n)%4,2 if n%5<3 else 0); I=I.transpose(Image.FLIP_LEFT_RIGHT) if sg>0 and n%5<3 else I; put(s,I,x-17,y-33)
    return s
def flags(f,n=6):
    s=pane()
    for i,(x,y) in enumerate(((178,49),(302,49),(40,73),(440,73))):
        s.a[y-26:y+2,x:x+1]=(*hx('5c4030'),255)
        for q in range(26):
            o=math.sin(q*.36-f/n*math.tau+i)*q*.12; h=12-q*.16
            for z in range(int(h)): c='1c2c84' if z>=h-2 or math.cos(q*.36-f/n*math.tau+i)<-.5 else '2c48b8' if math.cos(q*.36-f/n*math.tau+i)<.5 else '5474dc'; X,Y=x+1+q,int(y-25+o+z); 0<=X<W and s.a.__setitem__((Y,X),(*hx(c),255))
    return s
def them(who,f): s=pane(); put(s,sprite('becalyn',f,1),248-17,356-33); put(s,sprite('hero-'+who,(f+2)%4,1),228-17,360-33); return s
def goose(f):
    s=pane(); r=AT['map/goose']; put(s,sprite('goose',f%r.get('f',2),2 if r['k']=='p' else 0),226-r['w']//2,412-r['h']+4); return s
HATS=[('8c3c2c','c85c3c','f08c58'),('c89c40','ecc860','fcec9c'),('343c6c','5464a0','8c9cd0'),('4c7c3c','74ac50','b0d870')]
def hats():
    out=[]
    for a,b,c in HATS: s=pane(16,12); s.k=1; s.o=(0,0); s.shape([(4.5,7),(5,2.4),(8,1.4),(11,2.4),(11.5,7)],pal(a,b,c),R=3); s.shape([(1,8),(8,6.4),(15,8),(8,10)],pal(a,b,c),R=2); out.append(s.im())
    return out
if __name__=='__main__': print(AT['map/goose']); look([back(),flags(0)]+[crowd(i) for i in range(3)]+[them('her',0),goose(0)],to='/tmp/fx.png')
