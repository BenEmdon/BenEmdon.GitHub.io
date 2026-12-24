# the rescue, picture 2: Becalyn on the floor against the dead lamp, knees up, very amused
from faces import *
K=1.42; OX,OY=216,150 # the middle of her face
GW=pal('0c3440','14606c','208c8c','48b8a8','94e4cc')
def back():
    s=pane(); xx,yy=s.xx,s.yy; fl=330
    # windows, a long way behind
    s.tone(yy<fl,np.clip(yy/fl,0,1)**1.3,['070a24','0c1238','121c4e','1a2a66','283c7c'],1.); s.stars(170,240,seed=12)
    for x in(26,92,398,460): w=9; m=(np.abs(xx-x)<w)&(yy<fl); u=(xx-x)/w; s.tone(m,np.clip(.42-u*.3*(1 if x>240 else -1),0,1),['0a0e2c','18224e','2a3870','44548c'],.9); s.a[m&(np.abs(u)>.88)]=(*hx('050818'),255)
    for x0,x1 in((36,82),(408,450),(0,16),(470,480)): c=(x0+x1)/2; w=(x1-x0)/2; m=(np.abs(xx-c)<=w)&(yy<52-26*np.sqrt(np.clip(1-((xx-c)/w)**2,0,1))); s.a[m]=(*hx('0c1230'),255)
    # floor: rings of stone round the lamp
    m=yy>=fl; X,Y=(xx-240)*.46,(yy-fl+36)*1.25; R_=np.hypot(X,Y); rg=np.floor(R_/21); an=np.arctan2(Y,X)*(rg*1.6+3); n=np.floor(an); moon=np.clip(1-np.hypot((xx-190)/190,(yy-400)/80),0,1); s.tone(m,np.clip(.12+(vnoise(rg*3.1,n*1.7+30,6)-.5)*.2+moon**.8*.62,0,1),['080c22','121a40','1e2c5e','30447e','4c64a4','7c98d0'],1.); sm=m&((R_%21<1.5)|((an%1)<.04)); s.a[sm]=(*hx('070a1c'),255); s.mixdots(m&~sm&(R_%21<3.2)&(moon>s.B*.7),'a4bcec',.3)
    # the foot of the lamp: it goes up past the top of the picture
    BR=['140e1c','2c1e2c','523830','7c5838','ac8048','d8b46c']
    def drum(y0,y1,w0,w1,p,bow,k=0.):
        dx=xx+.5-240; yb=yy-bow*np.sqrt(np.clip(1-(dx/np.maximum(w0,w1))**2,0,1)); t=np.clip((yb-y0)/(y1-y0),0,1); w=w0+(w1-w0)*t; m=(yb>=y0)&(yb<y1)&(np.abs(dx)<w); u=dx/w; s.tone(m,np.clip(.26+k-.26*np.abs(u+.3)**1.3+.34*np.exp(-((u+.62)/.10)**2)+.14*np.exp(-((u-.70)/.07)**2),0,1),p,.9); e=m&((np.abs(dx)>w-1.4)|(yb>=y1-1.2)|(yb<y0+1.2)); s.a[e]=(*hx('08060e'),255); return m,u,t
    m=(((xx-240)/150)**2+((yy+22)/110)**2<1); u=(xx-240)/150; s.tone(m,np.clip(.2+.5*np.exp(-((u+.5)/.13)**2)+.12*np.exp(-((u-.6)/.05)**2)+(np.floor(yy/9)%2)*.05,0,1),['04050f','0a0e26','141c44','2a3c74','5470b0'],.9)
    for q in(-.94,-.5,.02,.52,.94): x=240+q*150*np.sqrt(np.clip(1-((yy+22)/110)**2,0,1)); k=(np.abs(xx-x)<3.4)&(yy<92); s.tone(k,np.clip(.5-(xx-x)/7,0,1),BR[1:],.9); s.a[k&(np.abs(xx-x)>2.4)]=(*hx('08060e'),255)
    drum(76,96,140,134,BR,9,.12); m,u,t=drum(96,296,96,170,BR,14)
    for q in range(-7,8):
        a=q*.22; x=240+math.sin(a)*(96+74*np.clip((yy-100)/196,0,1)); k=m&(np.abs(xx+.5-x)<1.1); s.a[k]=(*hx('160f1c'),255); k=m&(np.abs(xx-1.5-x)<.8); s.mixdots(k&(s.B<.7),'c8a058',.4)
    drum(280,304,184,190,BR,18,.14); ST=['0a0e28','18224c','2c3c74','4c60a0','88a0d8']; drum(302,336,206,210,ST,22,.10); return s
def beam(m=1.):
    s=pane(); xx,yy=s.xx,s.yy; c=70+yy*.36; w=40+yy*.10; d=np.abs(xx-c)/w; v=np.clip(1-d,0,1)**.7*.34*(1-yy/H*.4); k=(v>s.B)&(yy<400); s.a[k]=(*hx('7c98dc'),255); return s
def body(f=0,n=4):
    """all of her but her head: on the floor, legs drawn up to one side, arms round them"""
    s=pane(k=K,o=(OX/K,OY/K)); w=math.sin(f/n*math.tau)
    s.shape([(-76,186),(-30,174),(40,172),(96,178),(110,188),(70,200),(0,204),(-60,198)],pal('04040c','080a1c'),line=False)
    # the far arm, over the far side of her knees
    s.limb([(33,68),(50,82),(58,96)],[10,9.4,8.4],GW,bias=-.14)
    # shoulders and neck
    s.limb([(4,32),(2,52)],[8.4,9.4],SKB,cuts=(-.2,.3,.97)); s.shape([(-31,64),(-24,54),(-8,49),(12,49),(25,54),(33,64),(20,76),(-20,76)],SKB,R=9,cuts=(-.4,-.05,.97)); m=s.last; s.ink([(-16,59),(-5,61.6)],SKB[1],1.5,m); s.ink([(9,61.6),(19,59)],SKB[1],1.5,m)
    s.shape([(-39,72),(-32,60),(-19,64),(2,68),(21,64),(33,60),(40,72),(37,98),(34,140),(-34,150),(-37,104)],GW,R=16); m=s.last; s.ink([(-32,61.6),(-18,65.6),(2,69.6),(20,65.6),(33,61.6)],BC.GLD[2],2.4,m); s.ink([(-20,92),(-24,116),(-22,140)],GW[1],1.8,m); s.ink([(-34,118),(-10,123),(10,120)],BC.GLD[2],3,m)
    # her skirt: from her hip, up over her knees, and down to the floor beyond
    s.shape([(-46,186),(-47,164),(-38,142),(-18,126),(4,112),(26,98),(46,90),(61,93),(69,106),(72,130),(76,156),(88,180),(76,188),(60,185),(42,191),(20,188),(0,193),(-20,189),(-36,192)],GW,R=20,cuts=(-.04,.42,.86)); m=s.last
    for P,c,z in(([(48,94),(50,120),(52,150),(58,182)],0,2.4),([(41,96),(36,124),(30,154),(24,186)],1,2.),([(56,96),(62,124),(68,154),(76,184)],1,1.8),([(30,100),(14,126),(4,156),(1,190)],0,2.),([(12,112),(-8,136),(-18,162),(-20,187)],1,2.),([(-8,124),(-28,146),(-37,176)],0,1.8),([(35,98),(26,122),(18,152),(12,186)],3,1.5),([(50,92),(56,120),(60,146)],3,1.4),([(4,116),(-14,140),(-26,168)],3,1.4)): s.ink(P,GW[c],z,m)
    s.ink([(-45,182),(-36,188.4),(-20,185.4),(0,189.4),(20,184.4),(42,187.4),(60,181.4),(76,184.4),(86,178)],BC.GLD[2],2.4,m)
    # the toe of a boot
    s.shape([(72,190),(73,181),(82,177),(94,180),(102,187),(101,192),(86,194)],pal('3c2028','6c3c34','a0603c','cc9058'),R=5); m=s.last; s.ink([(73,190.6),(101,190.6)],'3c2028',1.6,m)
    # the near arm comes across and holds her shins
    s.limb([(-34,72),(-40,98+w*.4),(-22,120)],[10.8,10.4,9.4],GW); m=s.last; s.ink([(-32,84),(-39,100),(-30,112)],GW[1],1.6,m)
    s.limb([(30,122),(44,118),(52,116)],[5.2,5.4,5.4],SKB,cuts=CS); [s.limb([(51,112.6+j*3.7),(61-abs(j-1)*1.2,113.4+j*3.6)],[2.4,1.9],SKB,cuts=CS) for j in range(4)]; s.limb([(48,111),(55,107.6)],[2.5,2.],SKB,cuts=CS)
    s.shape([(-34,110),(-22,107),(6,110),(29,113.6),(36,117),(35,127),(30,140),(20,160+w*1.2,1),(4,152+w),(-14,138),(-33,128)],GW,R=11); m=s.last; s.ink([(35.6,117),(34.4,127),(29,140),(20,158.4+w*1.2)],BC.GLD[2],2.6,m); s.ink([(-20,120),(4,130),(16,146)],GW[1],1.8,m); s.ink([(-8,113),(14,121),(24,134)],GW[3],1.5,m); return s
def hair(sw=0): s=pane(k=K,o=(OX/K,OY/K)); back_hair(s,sw,86); return s
def face(e='open',look_=(0,.1),mo='smirk',tilt=-3,sw=0,brow=2): s=pane(k=K,o=(OX/K,OY/K)); head(s,e,mo,look_,tilt,brow,wild=1,sw=sw); return s
def front(sw=0):
    """some of it's come over her shoulder"""
    s=pane(k=K,o=(OX/K,OY/K)); s.shape([(-34,22),(-27,34),(-24,54),(-27,74),(-34+sw,98,1),(-35+sw*.7,84),(-42+sw,93,1),(-41,68),(-38,44)],HB,R=6,cuts=(-.05,.34,.9)); m=s.last; [s.ink(P,HB[1],1.5,m) for P in([(-32,34),(-31,60),(-36+sw*.8,86)],[(-36,40),(-37,62),(-40+sw*.8,84)])]; return s
def cool(s):
    """moonlight on her, from the left; the rest of her gone blue. The turn is narrow, so her face stays clean"""
    a=s.a[...,3]>0; x=(s.xx-OX-30-(s.yy-OY)*.12)/26; k=a&(np.clip(.5+x,0,1)>s.B); s.a[k,:3]=np.clip(s.a[k,:3]*np.array((.54,.58,.80)),0,255).astype(np.uint8); k=a&~k; s.a[k,:3]=np.clip(s.a[k,:3]*np.array((.86,.90,1.02)),0,255).astype(np.uint8); r=a&~np.roll(a,3,1)&np.roll(a,-1,1)&(s.xx<OX+10); s.a[r&(s.B<.85),:3]=hx('b4ccf8'); return s
def breath(f,n=10):
    s=pane(); t=f/(n-1); xx,yy=s.xx,s.yy; x,y=OX+28+t*40,OY+40-t*12; d=np.hypot((xx-x)/(5+t*24),(yy-y)/(3.4+t*13)); k=(np.clip(1-d,0,1)*(.85-t*.75)+(vnoise(xx/6+t*3,yy/5,4)-.5)*.6*t>s.B); s.a[k&(d<1)]=(*hx('b8ccf0'),255); return s
if __name__=='__main__':
    parts=[cool(p.outline('0c0a1c')) for p in(hair(),body(),front(),face())]; look([back(),beam()]+[parts[0],parts[1],parts[2],parts[3],breath(4)],to='/tmp/fx.png')
