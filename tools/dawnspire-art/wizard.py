# the dark wizard: a person, not young, in a hat with ideas of its own. He puts lights out
import sys; sys.path.insert(0,'/home/claude/work/map')
from clay import *
RB=pal('07060f','151228','221f44','343062','4c4884','7470ac'); LN=pal('1c0c14','4c1420','7c2028','b03c34','dc7050'); SK=pal('2c1c28','6c5058','9c8080','c8b0a8','e8d8cc'); HR=pal('1c1c28','545468','8c8ca0','c4c4d0','f0f0f4'); SV=pal('14141c','3c4050','70788c','a8b0c0','e8ecf4'); C3=(-.05,.32,.68,.93)
def gloam(ph=0,W=120,H=132,seat=False,cast=0):
    c=Clay(W,H,0,6); w=math.sin(ph*math.tau); u=w*.7; cx=60
    # the coat, right down to the floor, open at the front over a dark red lining
    c.shape([(cx-12,56+u),(cx+13,56+u),(cx+20,72+u),(cx+24,94),(cx+32,122),(cx+20,119),(cx+10,124),(cx,120),(cx-10,124),(cx-19,119),(cx-31,122),(cx-23,94),(cx-19,72+u)],RB,R=18,cuts=C3); m=c.last
    c.shape([(cx-6,60+u),(cx+2,60+u),(cx+5,84),(cx+10,122),(cx-1,119),(cx-11,122),(cx-8,84)],LN,R=9,cuts=C3,clip=m); q=c.last
    c.shape([(cx-5,60+u),(cx+2,60+u),(cx+3,80),(cx+5,112),(cx-2,108),(cx-7,112),(cx-6,80)],pal('08080f','14141f','20202f','303044'),R=6,cuts=C3,clip=m)
    for a,b in((-13,-24),(-10,-17),(12,17),(15,25)): c.ink([(cx+a,74+u),((cx*2+a+b)/2+1,96),(cx+b,119)],RB[1],1.2,m)
    for y in(68,75,82): c.dot(*map(int,c.T([(cx-2,y+u*.6)])[0]),SV[4])
    # shoulders: a short cape with a ragged edge
    c.shape([(cx-10,52+u),(cx+11,52+u),(cx+22,62+u),(cx+27,75+u,1),(cx+20,72+u),(cx+15,79+u,1),(cx+10,72+u),(cx+2,70+u),(cx-6,72+u),(cx-12,79+u,1),(cx-18,72+u),(cx-26,75+u,1),(cx-21,62+u)],RB,R=9,cuts=C3); k=c.last
    # arms. One's behind his back till he wants it; the other has a flame in its fingers, going out
    lift=cast*18
    for s in(1,-1):
        X=lambda x:cx+s*x; hx_,hy_=(X(29),82-lift+u) if s<0 else (X(24),92-lift*1.4+u)
        c.limb([(X(17),64+u),(X(25),(74 if s<0 else 78)-lift*.5+u),(hx_,hy_)],[6,5.4,8],RB,cuts=C3); c.ball(hx_-(2 if s<0 else 0),hy_+2,5,4.4,LN,cuts=C3)
        if s<0: # a long thin hand, palm up
            c.ball(hx_-4,hy_+1,3.6,2.8,SK,cuts=C3); [c.limb([(hx_-5+a,hy_),(hx_-8+a*1.5,hy_-4),(hx_-7+a*1.3,hy_-8)],[1.1,1,.6],SK,cuts=C3) for a in(-3,0,3)]
            fx,fy=hx_-7,hy_-13; c.shape([(fx-3,fy),(fx-3.6,fy-5),(fx+w,fy-14,1),(fx+3,fy-5),(fx+3,fy),(fx,fy+2)],pal('123c84','2c88ec','74ccff','e8fcff'),R=3,cuts=(-.2,.4)); [c.dot(*map(int,c.T([(fx+a,fy-15-b+w)])[0]),'74ccff') for a,b in((2,3),(-2,6),(3,9),(0,12))]
        else: c.ball(hx_+1,hy_+4,3.2,3.2,SK,cuts=C3); [c.limb([(hx_+a,hy_+5),(hx_+a*1.6,hy_+11)],[1.1,.6],SK,cuts=C3) for a in(-2,0,2)]
    # collar, stood up round his ears
    for s in(1,-1): X=lambda x:cx+s*x; c.shape([(X(3),62+u),(X(13),56+u),(X(19),38+u,1),(X(12),46+u),(X(8),54+u)],RB,R=5,cuts=C3)
    # the head: long, narrow, pointed ears, a nose to look down
    for s in(1,-1): X=lambda x:cx+s*x; c.shape([(X(9),40+u),(X(20),35+u,1),(X(16),42+u),(X(9),46+u)],SK,R=3,cuts=C3)
    c.shape([(cx-10,34+u),(cx+9,34+u),(cx+9.6,42+u),(cx+7,50+u),(cx+1,57+u),(cx-3,58+u),(cx-8,50+u),(cx-10.6,42+u)],SK,R=9,cuts=(-.1,.3,.8)); f=c.last
    c.shape([(cx-12,32+u),(cx+12,32+u),(cx+11,40.6+u),(cx-12,40.6+u)],pal(SK[0],'5c4454','6c5464'),raw=True,line=False,clip=f) # his hat's shadow
    for s in(-1,1): # eyes with rings under them, and nothing in them but the blue
        x=cx-1.5+s*4.6; c.ink([(x-2.4,45+u),(x+2.4,44.6+u)],SK[1],1,f); c.cells(['kkkkk','.bBb.'] if ph<.9 else ['.....','kkkkk'],x-2,41+u,dict(k='140c18',b='2c88ec',B='e8fcff'),flip=s>0); c.ink([(x+s*3.4,37+u),(x-s*3,39.4+u)],HR[1],1.8,f)
    c.shape([(cx-3,41+u),(cx-1,41+u),(cx+0,48+u),(cx-3,50+u),(cx-5,48.4+u)],SK,R=2,cuts=(.0,.4)); c.ink([(cx-6,53+u),(cx-2,53.6+u),(cx+3,51.6+u)],'3c1c28',1,f)
    # a beard cut to a point, and hair he hasn't cut at all
    c.shape([(cx-6,54+u),(cx-2,55+u),(cx+3,53.6+u),(cx+2,61+u),(cx-2+w*.5,70+u,1),(cx-5,61+u)],HR,R=3,cuts=C3)
    for s in(1,-1): X=lambda x:cx+s*x; c.shape([(X(8),36+u),(X(11),37+u),(X(12.6),48+u),(X(15+w*.5),62+u,1),(X(10.4),56+u),(X(8.4),46+u)],HR,R=3,cuts=C3)
    # the hat: wide, black-blue, bent over twice, with a snuffed candle for a pin
    c.shape([(cx-29,36+u),(cx-20,30.6+u),(cx-8,28.6+u),(cx+8,28.6+u),(cx+20,30+u),(cx+30,33+u),(cx+24,39+u),(cx+8,41+u),(cx-10,41+u),(cx-23,40.6+u)],RB,R=5,cuts=(-.1,.3,.7)); b=c.last
    c.shape([(cx-13,34+u),(cx-10,18+u),(cx-3,4+u),(cx+7,-3+u),(cx+18,-2+u+w*.5),(cx+27,7+u+w,1),(cx+17,5+u+w*.5),(cx+12,9+u),(cx+13,20+u),(cx+15,34+u),(cx+1,37+u)],RB,R=11,cuts=C3); h=c.last
    c.shape([(cx-14,29+u),(cx+1,32+u),(cx+15,29+u),(cx+16,34+u),(cx+1,37.4+u),(cx-14,34+u)],LN,raw=True,R=3,cuts=C3,clip=h)
    for P in([(cx-6,18+u),(cx+2,21+u),(cx+11,17+u)],[(cx-1,8+u),(cx+5,10+u),(cx+12,7+u)]): c.ink(P,RB[1],1.2,h)
    c.shape([(cx-7,33+u),(cx-3,33+u),(cx-3,25+u),(cx-7,25.6+u)],pal('3c3c4c','a8a4b0','d8d4dc','f8f4f4'),raw=True,R=2,cuts=(-.1,.5)); c.ink([(cx-5,25+u),(cx-4.4,22+u)],'0a0a10',1)
    c.outline('04040a'); return c
