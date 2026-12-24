# the rescue, picture 3: the hat again, close. Under the brim there's a smile, and nothing round it
from kit import *
RB=pal('0c0a1c','1c1a34','34305c','544e88','8c86c0'); LN=pal('1c0c14','4c1420','7c2028','b03c34','dc7050')
CX,CY=238,238
def back():
    s=pane(); xx,yy=s.xx,s.yy; hz=150; X=(xx-CX)/(1+(yy-hz)/170); 
    s.tone(yy<hz,np.clip(.1+yy/hz*.3+(vnoise(xx/40,yy/30,3)-.5)*.2,0,1),['04040e','080a1c','0c1028'],1.)
    t=np.clip((yy-hz)/(H-hz),0,1); r=np.floor(t**.62*9); fr=(t**.62*9)%1; q=X/46+(r%2)*.5; n=np.floor(q); fq=q%1; moon=np.clip(1-np.hypot((xx-CX-6)/190,(yy-CY-70)/104),0,1)
    s.tone(yy>=hz,np.clip(.10+(vnoise(n*2.1+20,r*3.3,5)-.5)*.16+moon**.8*.72,0,1),['080a1c','10163a','1c2658','30407c','4c62a4','7c94cc'],1.); sm=(yy>=hz)&((fr<.07)|(fq<.03)); s.a[sm]=(*hx('060818'),255); hi=(yy>=hz)&~sm&(fr<.16)&(moon>s.B*.9); s.mixdots(hi,'a4b8e8',.35); return s
def hat(): return hat_(1.72,CX,CY)
def hat_(K,cx,cy,lean=0,floor=None):
    """standing on its brim, a bit crushed, the point fallen over"""
    floor=lean==0 and K>1.2 if floor is None else floor; s=pane(k=K,o=(cx/K-62,cy/K-62)); s.pose(0,0,lean,60,76)
    # what it throws on the floor
    floor and s.shape([(6,75),(60,69),(116,75),(128,86),(98,98),(50,101),(8,94),(-6,84)],pal('04040c','060614','080a1c'),line=False)
    # under the brim: the dark
    floor and s.shape([(12,66),(60,60),(108,66),(113,74),(104,85),(82,92),(58,94),(34,92),(15,85),(7,74)],pal('020208','05050f','080816'),R=6)
    # the crown, going up and over
    s.shape([(26,60),(30,42),(36,24),(45,8),(58,-7),(72,-15),(88,-15),(100,-7),(107,5),(109,15,1),(99,8),(88,5),(81,9),(82,20),(88,36),(94,58),(62,67)],RB,R=17,cuts=(.02,.42,.86)); m=s.last
    for P,c,w in(([(38,30),(52,36),(68,32),(80,24)],RB[0],2.),([(40,33),(54,39.4),(70,35)],RB[3],1.4),([(48,10),(60,16),(72,13),(80,8)],RB[0],2.),([(50,13),(61,19),(72,16)],RB[3],1.4),([(32,46),(44,50),(54,49)],RB[0],1.6),([(84,-9),(90,-3),(91,4)],RB[0],1.6),([(64,40),(74,42),(86,38)],RB[1],1.6)): s.ink(P,c,w,m)
    # the ribbon
    s.shape([(25,55),(42,61),(62,62.6),(80,61),(94.6,54),(96,62),(82,69),(62,71),(40,69),(23,62.6)],LN,R=5,cuts=(.0,.62,.97)); m=s.last; s.ink([(24,61),(42,67.4),(62,69),(82,67),(96,60.6)],LN[0],1.4,m)
# a snuffed candle for a pin, the same one he fights in
    s.shape([(38,42.6),(49,41.6),(50,66),(38.6,65.6)],pal('3c3c4c','a8a4b0','d8d4dc','f8f4f4'),R=5,cuts=(-.1,.36,.8)); m=s.last; s.shape([(38,42),(43,40.6),(49,41),(49.6,48),(47,51),(45.6,46),(42,46.6),(40.6,55),(38,52)],pal('a8a4b0','d8d4dc','f8f4f4','ffffff'),R=3,line=False,clip=m); s.ink([(43.6,41.6),(44,37),(46.4,34)],'0a0a10',1.8)
    s.ink([(37.6,60.4),(50.6,62)],LN[0],4.4); s.ink([(37.6,60),(50.6,61.6)],LN[2],2.6)
    # the brim, wide, and turned up a little at the front: that's how you see in
    s.shape([(-8,69),(4,60),(24,57),(30,61),(60,67),(92,61),(98,57),(116,60),(127,69),(122,78),(110,74.6),(92,70.6),(60,69.6),(28,70.8),(10,75),(-2,79)],RB,R=8,cuts=(-.1,.34,.8)); m=s.last; s.ink([(-3,69),(10,66),(30,66.4),(60,69),(90,66.4),(110,66),(122,69)],RB[3],1.5,m); s.ink([(0,75.6),(14,71.6),(30,69.6)],RB[4],1.3,m)
    for x,y in((106,64),(112,67),(12,64)): s.ink([(x,y),(x+4,y+1.6)],RB[1],1.3,m)
    s.pose(); return s.outline('04040c')
def smile(f=0,n=4):
    """a dot wider every time you look"""
    s=pane(); w=34+f*2.2; xx,yy=s.xx+.5-(CX+1),s.yy+.5-(CY+31); u=xx/w; lo=8*(1-u*u)+ -7*u*u-(u**2)*5; up=2.4*(1-u*u)-(u**2)*12+0; lo=lo-u*1.6; up=up-u*1.6; m=(np.abs(u)<1)&(yy>up)&(yy<lo+1.6)
    s.tone(m,np.clip(.95-np.abs(u)*.55-(yy-up)/22,0,1),['5474b8','a4c4f0','e8f4ff','ffffff'],.7); th=np.abs(((u*(6.4)+.5)%1)-.5); s.a[m&(th>.425)]=(*hx('0c1230'),255); md=np.abs(yy-(up+lo+1)/2)<.6; s.a[m&md&(np.abs(u)<.93)]=(*hx('1c2c60'),255); return s
def dark(f,n=6):
    """it breathes"""
    s=pane(); xx,yy=s.xx,s.yy; t=f/n*math.tau; r=1+.10*math.sin(t); d=np.hypot((xx-CX)/(150*r),(yy-CY-42)/(62*r))+(vnoise(xx/18+math.cos(t)*.7+30,yy/11+math.sin(t)*.7+30,4)-.5)*.55; k=(np.clip(1-d,0,1)*1.15>s.B); s.a[k]=(*hx('050510'),255); return s
if __name__=='__main__': look([back(),dark(int(sys.argv[1]) if len(sys.argv)>1 else 1),hat(),smile(2)],to='/tmp/fx.png')
