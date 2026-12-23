from base import *
SK=pal('74384c','c47868','e8a484','fccca8','ffe6cc'); HER=pal('844c6c','cc909c','f0bcb4','ffe0d0','fff4ea'); SHI=HR.SHI; TEAL=BC.GOW
CU=(-.12,.26,.66,.95)
def p2(W=154,H=98,f=0):
    """hands: two round the torch, and one of hers on the wrist"""
    bg=s=Pane(W,H); xx,yy=s.xx,s.yy; w=(0,1,0,-1)[f%4]
    d=np.hypot((xx-88)/118,(yy-0)/104); s.tone(yy<H,np.clip(1-d*1.05,0,1),['120e2c','241a48','44285c','7c3c5c','b8583c','e88c3c','fcc054'],1.2)
    D=np.array([.13,-.99]); P=lambda t,o=0:(80+D[0]*t+.99*o,60+D[1]*t+.13*o)
    # the fire comes down over the top edge
    F=pal('b83c2c','ec6c34','ffb040','ffe070','fffbe0')
    s.shape([P(34,-12),P(42,-21),P(50,-24),(*P(54,-32-w),1),P(60,-24),P(80,-20),P(90,0),P(80,18),P(64,22),(*P(58,33+w),1),P(50,24),P(40,19),P(34,10),P(31,0)],F[:3]+F[2:3],R=9,cuts=(-.2,.3))
    s.shape([P(37,-9),P(46,-15),P(58,-14),P(72,-15),P(90,0),P(74,12),P(60,16),P(48,14),P(38,8)],F[1:4],R=9,cuts=(.1,),line=False)
    s.shape([P(38,-6),P(47,-10),P(60,-6),P(80,-2),P(62,7),P(50,10),P(39,6)],F[3:],R=9,line=False)
    s=Pane(W,H)
    WD=pal('2c1820','5c3828','8c5c34','bc8848','f0c878'); s.limb([P(-64),P(36)],[5.4,7],WD,cuts=(-.3,.2,.7)); 
    s.limb([P(28),P(39)],[8,9],pal('2c1820','543044','7c4c54','a87068','e0a080')); [s.ink([P(q,-8),P(q+3,8)],'2c1820') for q in(29,33,37)]
    def fist(c,sg,k=1.):
        """c along the torch; sg: which side the arm comes from"""
        s.ball(*P(c,-sg*13),13.4,14.6,SK,rot=7*sg,cuts=CU) # back of the hand
        for j in range(4):
            t=c+(1.5-j)*7.6; L=(13.6,15,14.4,11.6)[j]; s.limb([P(t+1.4,-sg*13),P(t+1,0),P(t-.6,sg*L)],[4.7,4.9,4.2],SK,cuts=CU); s.ink([P(t+1.4,-sg*3-2),P(t-1.4,-sg*3)],SK[1]); s.ink([P(t+2.4,sg*(L-1)),P(t+.4,sg*(L+2.4))],'fff6ea',1)
        s.limb([P(c+11,-sg*15),P(c+17,-sg*5),P(c+15.4,sg*7)],[5,4.8,3.9],SK,cuts=CU); s.ink([P(c+17.4,sg*5.4),P(c+15,sg*9)],'fff6ea',1.4)
    # lower hand first: its arm comes up from the right
    a=P(-30,20); s.limb([(W+14,H+10),(a[0]+6,a[1]+4)],[17,10],SK,cuts=CU); s.limb([(W+16,H+14),(a[0]+24,a[1]+13)],[21,16],SHI,cuts=(-.1,.34,.84)); s.limb([(a[0]+17,a[1]+22),(a[0]+28,a[1]+1)],[4.4,4.4],SHI); fist(-26,-1)
    # upper hand: from the left
    a=P(8,-20); s.limb([(-14,86),(a[0]-4,a[1]+3)],[17,10],SK,cuts=CU); s.limb([(-16,92),(a[0]-31,a[1]+18)],[21,16.4],SHI,cuts=(-.1,.34,.84)); s.limb([(a[0]-34,a[1]+3),(a[0]-22,a[1]+26)],[4.4,4.4],SHI); fist(9,1)
    # hers: in from the corner, light, on the wrist
    s.limb([(22,24),(45,42)],[6.4,7],HER,cuts=CU); s.shape([(-14,2),(8,-8),(26,6),(35,22),(27,34),(12,36),(-14,46)],TEAL,R=15,cuts=(-.1,.4,.84)); [s.ink(q,TEAL[1]) for q in([(0,2),(10,16),(8,32)],[(12,0),(20,14),(20,28)])]
    h=(45,42); s.shape([(24,3),(29,4),(39,20),(32,32),(19,39),(15,36),(26,29),(32,20)],BC.GLD,R=3); s.ball(h[0]+2,h[1]+1,9.4,8,HER,rot=34,cuts=CU)
    for j,(ex,ey) in enumerate(((63,53),(59,60),(52,64),(44.6,63.6))): mx,my=h[0]+9-j*4.2,h[1]+5+j*2.4; s.limb([(mx-3,my-3),((mx+ex)/2+2.4-j*.6,(my+ey)/2-2),(ex,ey)],[3.5,3.3,2.5],HER,cuts=CU); s.ink([(ex-.4,ey-1),(ex+.8,ey+1)],'ffc4c8',1.6)
    s.limb([(h[0]+4,h[1]-5),(h[0]+13,h[1]-4),(h[0]+18,h[1]+2)],[3.4,3.2,2.4],HER,cuts=CU)
    # firelight: warm from above, violet underneath
    shade(s,(yy-xx*.12-66)/40,(.74,.60,.82)); shade(s,(yy-xx*.12-92)/40,(.74,.66,.92)); shade(s,(30-np.hypot(xx-90,yy-6)*.9)/40,(1.06,1.0,.86))
    s.outline('1c1024'); over(bg,s); s=bg
    R=random.Random(3)
    for i in range(26): x=88+R.uniform(-60,60); y=R.uniform(2,60)-(f*5+i*3)%16; c=('ffe070','ffb040','fff4b0')[i%3]; s.dot(int(x),int(y),c); (i%4==0) and [s.dot(int(x+a),int(y+b),c) for a,b in((1,0),(0,1),(1,1))]
    return s
if __name__=='__main__': p2().im().resize((154*6,98*6),0).convert('RGB').save('/tmp/p2.png')
