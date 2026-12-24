# home, picture 2: "Tea?"
from folk import *
K=1.62; OX,OY=238,128; HB_=F.HB
def back():
    """the great hall: grey brick, blue cloth, sun from the side"""
    s=pane(); xx,yy=s.xx,s.yy; r=np.floor(yy/22); q=(xx+(r%2)*26)/52; n=np.floor(q); L=np.clip(1-np.abs(xx-(430-yy*.55))/210,0,1); s.tone(yy<H,np.clip(.20+(vnoise(n*2.3+5,r*3.1,4)-.5)*.2+L*.5+(vnoise(xx/5,yy/4,9)-.5)*.06,0,1),['2c3454','444c70','646c90','8890ac','b4b8cc','dcdce4'],1.); s.a[(yy%22<1.4)|(q%1<.028)]=(*hx('343c60'),255)
    for c,w in((74,42),(404,42)):
        m=(np.abs(xx-c)<w)&(yy<330+np.abs(xx-c)*-.8+30); v=.5+np.sin((xx-c)/7.)*.22+(xx-c)/w*.12; s.tone(m,np.clip(v,0,1),['1c2c84','2c48b8','4060cc','6c88e4'],.9); s.a[m&(np.abs(xx-c)>w-5)]=(*hx('f4c458'),255); s.a[m&(np.abs(xx-c)>w-1.4)]=(*hx('8c5c1c'),255); k=ellm(s,c,150,15,19); s.a[k]=(*hx('f4c458'),255); k=ellm(s,c,152,8,11); s.a[k]=(*hx('fff0a4'),255); s.a[(np.abs(xx-c)<17)&(np.abs(yy-172)<3)]=(*hx('f4c458'),255)
    k=(np.clip(1-np.abs(xx-(430-yy*.62))/70,0,1)*.36*(np.sin((xx+yy*.62)/13)>-.6)>s.B); s.mixdots(k,'fff0c4',.55); return s
def him(f=0,n=4,e='soft',look_=(0,.3),tilt=2,w=1): s=pane(k=K,o=(OX/K,OY/K)); b=.6*math.sin(f/n*math.tau); robe(s,1.12); king(s,e,tilt,look_,w,sw=b*2); return s.outline('241828')
def cup():
    """a good big one, in both hands, held out as far as they'll go"""
    s=pane(k=1.9,o=(238/1.9,304/1.9)); CP=pal('8c6c74','c8b0b0','ecdcd0','fbf4e8','ffffff')
    for sg in(-1,1):
        c=lambda x:sg*x; s.limb([(c(96),92),(c(72),52),(c(50),30),(c(40),18)],[24,20,16,13],BLUE,cuts=(-.04,.42,.86)); m=s.last; [s.ink(P,BLUE[z],1.6,m) for P,z in(([(c(62),30),(c(58),44)],1),([(c(50),20),(c(46),34)],3))]; s.limb([(c(44),6),(c(29),24)],[6.4,6.4],FUR,cuts=(-.2,.3,.8)); m=s.last; [s.ink([(c(x),y),(c(x+2),y+4)],'2c2440',2,m) for x,y in((41,8),(35,15),(30,22))]
    s.ball(0,29,21,5,pal('6c4c54','b89c9c','e4d0c4','f8ece0')); s.shape([(-21,-15),(21,-15),(20,4),(13,20),(6,26),(-6,26),(-13,20),(-20,4)],CP,R=13,cuts=(-.02,.4,.84)); m=s.last
    s.shape([(-20.6,-6),(0,-2),(20.6,-6),(20.2,-1),(0,3.4),(-20.2,-1)],pal('1c2c84','2c48b8','5474dc'),line=False,clip=m); s.ball(0,-15,21,5.6,CP); s.ball(0,-14.6,18,4.2,pal('6c3014','a85820','d88834','f0b45c')); s.ink([(-9,-15.6),(2,-16.6),(9,-15)],'fcdca0',1.4)
    SK=SKO
    for sg in(-1,1):
        c=lambda x:sg*x; s.shape([(c(40),8),(c(38),20),(c(28),23),(c(20),18),(c(21),4),(c(30),0)],SK,R=6,cuts=CS)
        for j in range(4): s.limb([(c(27),1+j*5),(c(19),1.4+j*5.1),(c(10.4-j*.7),3+j*4.7)],[3.6,3.5,2.7],SK,cuts=CS); m=s.last; s.ink([(c(19),-.6+j*5.1),(c(19.4),3+j*5.1)],SK[1],1.2,m)
        s.limb([(c(30),1),(c(23),-8),(c(17.4),-14)],[4.2,3.8,2.9],SK,cuts=CS)
    return s.outline('241828')
def steam(f,n=8,x0=238,y0=268,w=1.,h=120):
    s=pane(); xx,yy=s.xx,s.yy; ph=f/n; u=(y0-yy)/h; q=np.clip(u,0,1); m=np.zeros((H,W))
    for i,(o,am) in enumerate(((-13,7),(3,9),(17,6))): c=x0+o*w+am*w*np.sin(q*6.4-ph*math.tau+i*2)*(.3+q); m=np.maximum(m,(1-np.abs(xx-c)/((3.4+7*q)*w))*(1-q)**.7*(.7+.3*np.sin(q*11-ph*math.tau*1+i)))
    k=(u>0)&(u<1)&(m*.95>s.B); s.a[k]=(*hx('fffaf0'),255); return s
if __name__=='__main__': look([back(),him(),cup(),steam(2)],to='/tmp/fx.png')
