# little figures for the wide pictures: the fights' own drawings, so everybody's the same person everywhere
import json; from PIL import Image; import numpy as np
G='/home/claude/benemdon.github.io/assets/img/game/'; AT=json.load(open(G+'atlas.json')); SH={}
def cell(n,i):
    v=AT[n]; 
    if v['s'] not in SH: SH[v['s']]=Image.open(G+v['s']+'.png').convert('RGBA')
    x,y,w,h,ox,oy=v['q'][i]; I=Image.new('RGBA',(v['w'],v['h'])); I.paste(SH[v['s']].crop((x,y,x+w,y+h)),(ox,oy)); return I,v
def small(s,x,y,who,flame=0,act='idle',flip=False,n_=0):
    n={'her':'wee/hero-her','him':'wee/hero-him','becalyn':'fight/becalyn'}[who]
    if n not in AT: n=[k for k in AT if 'becalyn' in k and 'q' in AT[k]][0]
    I,v=cell(n,v0(n,act)+n_); 
    if flip: I=I.transpose(Image.FLIP_LEFT_RIGHT)
    s2=Image.fromarray(s.a); s2.alpha_composite(I,(max(0,int(x-v['ax'])),int(y-v['ay']))); s.a[...]=np.asarray(s2)
def v0(n,act): a=AT[n].get('acts',{}); return a.get(act,[0])[0]
if __name__=='__main__':
    print([k for k in AT if 'becalyn' in k or 'hero-her' in k],AT['wee/hero-her']['acts'])
    for k in AT:
        if 'becalyn' in k: print(k,{q:AT[k][q] for q in AT[k] if q!='q'})
def weebec(s,x,y,flip=True):
    """her at the size of the fights: both hands holding on to her own sleeves"""
    import sys; sys.path.insert(0,'/home/claude/work/map'); import becalyn as BC; from clay import Clay
    c=Clay(40,56); c.k=.74; H,G,D,I,S=BC.HAI,BC.GOW,BC.GLD,BC.INN,BC.SKN
    c.shape([(13,8),(11,16),(11,26),(13,31),(17,29),(22,30),(24,20),(24,9)],H,R=5,bias=-.2) # hair behind
    c.shape([(16,24),(23,24),(26,34),(30,51),(20,53),(10,51),(13,34)],G,R=8,cuts=(0,.44,.84)); m=c.last; c.ink([(19,30),(17,51)],G[1]); c.ink([(22,30),(25,51)],G[1]); c.ink([(10,50),(20,52),(30,50)],D[2],1.6,m)
    c.shape([(15,17),(24,17),(24,25),(16,25)],G,R=5); c.ink([(16,25),(24,25)],D[2],1.8); c.ink([(20,25),(21,33)],D[2])
    c.shape([(16,15),(23,15),(22,18),(17,18)],S,line=False)
    c.shape([(23,17),(27,20),(27,26),(22,27),(24,36),(20,33),(20,25)],G,R=4,bias=-.15); c.shape([(15,17),(12,21),(13,27),(18,27),(14,37),(20,34),(22,26),(18,22)],G,R=4); c.ink([(14,37),(20,34)],D[2]); c.ball(21,26,2,1.8,S,line=False)
    c.shape([(15,6),(15,12),(18,16),(22,15.6),(25,12),(25,6)],S,R=4,cuts=(-.55,-.12,.985)); c.shape([(12,14),(12,6),(16,1.6),(21,1),(26,4),(27,10),(26,15),(24.6,9),(22,5.6),(19,9),(15.4,11),(14.6,17)],H,R=5,cuts=(-.05,.34,.9))
    c.cells(["kk"],18,10,dict(k='2c1424')); c.cells(["i"],19,11,dict(i='2ca498')); c.cells(["kk"],23,10,dict(k='2c1424')); c.cells(["i"],23,11,dict(i='2ca498')); c.cells(["m"],21,13,dict(m='c46c64')); c.outline('241426')
    I=c.im(); I=I.transpose(Image.FLIP_LEFT_RIGHT) if flip else I; b=Image.fromarray(s.a); b.alpha_composite(I,(int(x-15),int(y-39))); s.a[...]=np.asarray(b)
