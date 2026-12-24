# the rescue, picture 1: the lamp room by moonlight, and what's left of the wizard
from kit import *
import one,f3
one.TX,one.TY,one.TORCH=-900,-900,0 # no torch in here
RB=f3.RB; LN=f3.LN; RX,RY=240,374
def back():
    s=pane(); over(s,one.sky()); over(s,one.room()); over(s,one.lamp()); a=s.a; far=np.clip(1-np.hypot((s.xx-RX)/250,(s.yy-RY)/170),0,1); k=(far*1.25<s.B); a[k,:3]=(a[k,:3]*np.array((.50,.52,.66))).astype(np.uint8); return s
def beam(m=1.):
    """the moon, coming down from high on the left"""
    s=pane(); xx,yy=s.xx,s.yy; c=155+(yy-128)*.345; w=13+(yy-128)*.17; d=np.abs(xx-c)/w; v=np.clip(1-d,0,1)**.6*(.44-.10*(yy/H)); st=(np.sin((xx-c)/w*7)+1)*.05; k=(v-st>s.B)&(yy<RY+10)&(yy>128)&(np.hypot(xx-155,yy-128)>17); s.a[k]=(*hx('8ca8e8'),255); s.a[k&(d<.4)&(s.B<.16)]=(*hx('c8dcff'),255)
    p=np.clip(1-np.hypot((xx-RX)/112,(yy-RY-8)/40),0,1); k=(p**.8*.9>s.B)&(yy>306); s.a[k]=(*hx('6484d0'),255); k=(p**1.3*.75>s.B)&(yy>306); s.a[k]=(*hx('a4c0f4'),255); return s
def robe(f=0,n=5):
    """what he was wearing, with nobody in it, going down like a tent"""
    t=1-f/(n-1); h=t*24; s=pane(k=1.34,o=(RX/1.34-61,RY/1.34-60))
    s.shape([(-6,74),(20,86),(60,90),(104,86),(128,76),(120,68),(60,62),(6,66)],pal('04040c','080a1c'),line=False)
    # skirts spread out on the floor, in folds
    s.shape([(2,72),(6,63),(18,58-h*.2),(32,50-h*.6),(46,45-h),(62,42-h*1.1),(77,46-h),(90,51-h*.6),(104,58-h*.2),(115,64),(121,72),(112,77),(100,74),(90,81),(76,77),(62,83),(47,78),(34,82),(22,75),(10,78)],RB,R=14,cuts=(.02,.42,.84)); m=s.last
    for P,c,w in(([(46,48-h),(36,60),(22,72)],0,2.),([(52,46-h),(48,62),(47,76)],0,2.),([(70,45-h),(74,62),(76,75)],0,2.),([(80,49-h),(92,62),(101,72)],0,2.),([(49,47-h),(41,62),(33,78)],3,1.4),([(62,44-h),(62,62),(62,80)],2,2.),([(74,46-h),(82,62),(89,77)],1,1.6),([(30,54-h*.5),(18,64),(9,73)],3,1.3)): s.ink(P,RB[c],w,m)
    # it's fallen open down the front: red along the edges, and dark between
    s.shape([(58,46-h),(56,60),(49,81),(76,82),(67,60),(66,46-h)],pal('04040c','080810','0c0c18'),R=4,clip=m); s.limb([(58,45-h),(55.6,60),(49,79)],[1.3,2.,2.6],LN,cuts=(.0,.5,.95)); s.limb([(66,45-h),(68,60),(76.6,80)],[1.3,2.,2.6],LN,cuts=(.0,.5,.95))
    # empty sleeves, thrown out either side
    for sg in(-1,1):
        c=lambda x:61+sg*x; s.limb([(c(16),50-h*.9),(c(34),57-h*.3),(c(53),66),(c(66),70)],[8,7.6,7,7.6],RB,cuts=(.02,.42,.84)); m=s.last; [s.ink([(c(x),y-6),(c(x+3),y+1),(c(x+1.6),y+6)],RB[0],1.5,m) for x,y in((29,56-h*.3),(41,61),(52,66))]; s.ball(c(67.4),70.6,4.2,7.4,LN,rot=sg*-14); s.ball(c(68.6),70.8,2.5,5.2,pal('04040c','080810','0c0c18'),rot=sg*-14)
    # the collar, standing up round nothing
    s.shape([(48,48-h),(44,37-h),(52,33-h),(61,32-h),(71,33-h),(78,37-h),(74,48-h),(61,52-h)],RB,R=5,cuts=(.0,.4,.84)); s.shape([(51,43-h),(50,37.6-h),(61,35.6-h),(72,37.6-h),(71,43-h),(61,47-h)],pal('04040c','080810','0c0c18'),R=3); return s.outline('04040c')
def hat(a=0,dy=0):
    """a: which way it's leaning"""
    s=f3.hat_(.88,RX+1,RY-54+dy,a); return s
if __name__=='__main__': look([back(),beam(),robe(4),hat(0,16)] if len(sys.argv)<2 else [back(),beam(),robe(0),hat(8,-14)],to='/tmp/fx.png')
