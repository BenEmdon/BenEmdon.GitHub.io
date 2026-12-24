from base import *
from tall1 import small,weebec
def p1(W=268,H=128,flame=0,sway=0):
    """from low by the door: the lamp room, round, all window, and the great lamp in the middle of it, out"""
    s=Pane(W,H); xx,yy=s.xx,s.yy; fx,fy=214,88 # the torch
    # night outside
    v=np.clip(yy/92,0,1); s.tone(yy<H,v,['080a28','0e1238','161c50','202a68','2c3a80'],1.); s.stars(110,80,seed=8)
    m=ellm(s,58,26,9,9)&~ellm(s,62,23,8.6,8.6); s.a[m]=(*hx('e8ecff'),255); s.glow(56,27,24,'3c4c94',.5)
    hz=84+3*np.sin(xx*.05)-6*np.exp(-((xx-40)/30)**2); s.tone(yy>hz,np.clip((yy-hz)/16,0,1),['1c2860','141c4c','0e1438']);
    s.tone((yy>90),.5+0*yy,['0e1438','141c4c'])
    # the ceiling: ribs of the roof fanning out from above the lamp
    C=(134,-34); d=np.hypot((xx-C[0])*.62,(yy-C[1])); m=d<60+0*xx; a=np.arctan2(yy-C[1],(xx-C[0])*.62); r=np.abs(((a*7.4)%1)-.5)*2; s.tone(m,np.clip(.5-r*.35+(d/60)*.25,0,1),['0c0e28','181c40','24285a','343a72']); k=m&(r<.12); s.a[k]=(*hx('4c5490'),255); e=(d>=60)&(d<63.4); s.a[e]=(*hx('5c68a4'),255); e=(d>=63.4)&(d<65); s.a[e]=(*hx('0a0c22'),255)
    # window posts, bending with the wall, and the sill they stand on
    sill=92+7*((xx-134)/134)**2*-1+4
    for u in(-1.02,-.78,-.5,-.18,.18,.5,.78,1.02):
        x0=134+u*132; wd=2.2+abs(u)*2.6
        for y in range(0,H):
            x=134+u*(128+ (y-40)*.05); m=(yy==y)&(np.abs(xx+.5-x)<wd)&(d>65)&(yy<sill); q=(xx+.5-x)/wd; s.tone(m,np.clip(.55+q*(.35 if x<fx else -.35),0,1),['10143a','2a3268','48549a','7480bc'])
    for y0 in(46,): m=(np.abs(yy-(y0+5*((xx-134)/134)**2*-1))<1)&(d>65)&(yy<sill); s.a[m]=(*hx('2a3268'),255)
    m=(yy>=sill)&(yy<sill+9); s.tone(m,np.clip(.8-(yy-sill)/9,0,1),['141838','2c3464','4c5890','8490c4']); m=(yy>=sill+8)&(yy<sill+9); s.a[m]=(*hx('0a0c22'),255)
    # the floor: round flags, running round the lamp
    fl=yy>=sill+9; fd=np.hypot((xx-134)*.36,(yy-112)); rg=fd%9; an=(np.arctan2(yy-112,(xx-134)*.36)*(np.floor(fd/9)+2)*1.6)%1; vv=.34+(vnoise(np.floor(fd/9)*3.1,np.floor(np.arctan2(yy-112,(xx-134)*.36)*(np.floor(fd/9)+2)*1.6),6)-.5)*.35
    s.tone(fl,np.clip(vv,0,1),['10142e','1c2248','2a3260','3c4678']); s.a[fl&((rg<1)|(an<.05))]=(*hx('0c1028'),255)
    # the lamp, dead: a brass foot, ribs, and black glass that only gives back what's near it
    BR=['2c1c2c','5c3c38','946440','cc9850','f4d488']; cx=134
    def body(y0,y1,w0,w1,p,k=0,lite=0): t=np.clip((yy-y0)/(y1-y0),0,1); w=w0+(w1-w0)*t; m=(yy>=y0)&(yy<y1)&(np.abs(xx+.5-cx)<w); u=(xx+.5-cx)/w; s.tone(m,np.clip(.34+.34*np.clip(u,0,1)**2-.3*np.abs(u+.1)+k+lite*np.clip((u-.4)*1.6,0,1),0,1),p,.9); e=m&(np.abs(xx+.5-cx)>w-1); s.a[e]=(*hx('0a0a1c'),255); return m
    body(104,116,30,34,BR,.1,.5); body(100,104,36,36,BR,.25,.5); body(92,100,17,24,BR,.05,.5); body(88,92,26,26,BR,.25,.5)
    g=(((xx+.5-cx)/30)**2+((yy-56)/34)**2<=1)&(yy<88)&(yy>24); u=(xx+.5-cx)/30; w_=(yy-56)/34
    s.tone(g,np.clip(.18+.28*np.clip(1-np.hypot(u+.35,w_+.45)*1.4,0,1),0,1),['04050f','0a0c20','141a3c','28346c'])
    k=g&(np.hypot((u-.62)*1.2,(w_-.3)*.9)<.30); s.mixdots(k&(s.B<.62-np.hypot((u-.62)*1.2,(w_-.3)*.9)*2),'e8803c',.85); k=g&(np.hypot((u-.66)*1.4,(w_-.28)*.9)<.09); s.a[k]=(*hx('ffd880'),255)
    [s.a.__setitem__(ellm(s,cx-13,40+i*0,3,9)&(np.hypot(xx-cx+11,yy-40)>3.4),(*hx('4c5c9c'),255)) for i in(0,)]
    e=g&~ero(g); s.a[e]=(*hx('04050f'),255)
    for q in(-.93,-.5,0,.5,.93): # brass ribs round the glass
        for y in range(23,89): t=(y-56)/34; x=cx+q*30*math.sqrt(max(0,1-t*t)) if abs(t)<1 else cx; m=(yy==y)&(np.abs(xx+.5-x)<1.2); s.tone(m,np.clip(.42+q*.25+0*xx,0,1),BR[1:4])
    for y,w in((40,27),(70,28)): m=(np.abs(yy-y-3*np.sqrt(np.clip(1-((xx+.5-cx)/w)**2,0,1)))<1)&(np.abs(xx+.5-cx)<w); s.tone(m,np.clip(.4+(xx-cx)/w*.4,0,1),BR)
    body(18,24,12,20,BR,.2,.5); body(12,18,6,10,BR,.1,.4); s.ball(cx,9,4,4,pal(*BR)); s.ink([(cx,6),(cx,-2)],BR[1],2)
    s.shadow(cx,117,44,7,110)
    # torchlight: the only warm thing in the picture, coming in with them, in dots
    for r,c,a in((104,'6c3450',.40),(74,'a85444',.46),(46,'e88c48',.52),(26,'fcc060',.6)): 
        dd=np.hypot(xx-fx,(yy-fy)*1.05)/r; k=((1-dd)*a*1.5>s.B)&(yy>=sill); s.mixdots(k,c,.62); k=((1-dd)*a*.8>s.B)&(yy<sill)&(d>63); s.mixdots(k,c,.45)
    # doorway: an arch in the near wall, on the right, with the stair's dark behind it
    dx=232; aw=28; m=(yy<H)&(xx>190); arch=((np.abs(xx-dx)<aw)&(yy>62))|ellm(s,dx,62,aw,24); wall=(xx>dx-38)&~arch&(yy>22+((xx-dx)/34)**2*0); r=np.floor(yy/7); o=(xx+(r%2)*7); seam=(yy%7<1)|(o%14<1); lt=np.clip(1-np.hypot(xx-fx,yy-fy)/52,0,1)
    s.tone(wall,np.clip(.16+lt*.75+(vnoise(np.floor(o/14),r,3)-.5)*.2,0,1),['141632','2c2c54','544870','8c6c7c','c89c84','f0cca0']); s.a[wall&seam,:3]=(s.a[wall&seam,:3]*.62).astype(np.uint8)
    e=(xx>dx-39)&(xx<=dx-37)&(yy>20); s.a[e]=(*hx('0a0c22'),255); e=(yy<=22)&(yy>19)&(xx>dx-39); s.a[e]=(*hx('5c68a4'),255)
    s.tone(arch,np.clip(.1+lt*.5,0,1),['080818','14122c','2c2040','54344c']); ring=(~arch)&((np.abs(xx-dx)<aw+4)&(yy>62)|ellm(s,dx,62,aw+4,28)); s.tone(ring,np.clip(.3+lt*.8,0,1),['2c2c54','6c5c80','b08c8c','f0d0a8']); s.a[ring&((np.abs(xx-dx)>aw+3)|(np.floor((np.arctan2(yy-62,xx-dx)*8))%4==0)&(yy<62))]=(*hx('2c2444'),255)
    for y in range(104,H,5): k=arch&(yy>=y)&(yy<y+1); s.a[k]=(*hx('6c4458'),255)
    # the two of them
    weebec(s,239,120); small(s,221,121,'her',flame,'win',True,3); hx0,hy0=213,89
    s.limb([(hx0+1,hy0+3),(hx0-1,hy0-6)],1.2,pal('3c2018','7c4c2c','b07840')); F=(0,1,-1,0)[flame%4]; fx,fy=hx0+3,hy0-6
    s.shape([(fx-8,fy),(fx-9,fy-5),(fx-5+F,fy-14,1),(fx-1,fy-7),(fx+1,fy-3),(fx,fy+1),(fx-4,fy+2)],pal('d8582c','f8903c','ffc850','fff0a0'),R=5,cuts=(-.3,.1,.5))
    s.glow(fx-3,fy-4,13,'ffe098',.4,m=(np.hypot(xx-fx+4,yy-fy+4)>7)&(xx<fx+3)); [s.dot(int(fx-4+a),int(fy-14-b),'ffd070') for a,b in((3,2),(-3,6),(1,11),(5,8),(-6,12))]
    return s
if __name__=='__main__': p1().im().resize((268*5,128*5),0).convert('RGB').save('/tmp/p1.png')
