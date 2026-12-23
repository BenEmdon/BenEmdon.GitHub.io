# The heroes in fights: the full scene figure drawn small, real proportions. 40 units from sole to crown.
from wee import *
import small, wee
PANTS=ramp('241c1a','40362e','5e5246','7a6c5c','9a8c78'); SKIRT=PANTS; HEM=ramp('5c1820','a83a42','d9594c','f0806c')
SOCK=ramp('5c5040','94866c','bcae90','d8ccb0'); CUFF=ramp('5c341c','a8703c','d09a5c','ecc48c')
def mix(a,b,t): return tuple(p+(q-p)*t for p,q in zip(a,b))
# hip y, lean, front elbow, front hand, back elbow, back hand, front foot (x, lift), back foot, hop
P0=dict(hip=20.4,lean=.0,fe=(4.6,26.,2.6),fh=(6.6,22.4,4),be=(-4.6,26.2,2),bh=(-3.6,21.6,3.4),ff=(3.2,0),bf=(-2.8,0),hop=0,turn=0.)
def pose(**k): return {**P0,**k}
POSES=dict(
 idle=[pose(),pose(hip=20.2),pose(hip=20.),pose(hip=20.2)],
 wind=[pose(hip=19.2,lean=-1.4,fe=(.6,27.4,4.6),fh=(-3.4,30.,5),be=(-5.4,27,2),bh=(-7.6,29.6,3),ff=(3.2,0),bf=(-3.6,0))],
 cast=[pose(hip=19.8,lean=1.4,fe=(5.4,29.4,3),fh=(9,31.6,3.4),be=(-5,26.6,1),bh=(-7.4,23.6,1),ff=(4.4,0),bf=(-4.4,0)),pose(hip=19.4,lean=2.4,fe=(6,30,3),fh=(11.2,31,3),be=(-5.6,26.8,1),bh=(-8.6,24.6,1),ff=(5.2,0),bf=(-5.2,0)),pose(hip=19.6,lean=1.8,fe=(5.8,29.4,3),fh=(10.6,30,3),be=(-5.2,26.6,1),bh=(-8,24,1),ff=(5,0),bf=(-4.8,0)),pose(hip=20.2,lean=.6,fe=(5,27.4,3),fh=(8.4,26,4),be=(-4.8,26.4,1.6),bh=(-5.2,22.4,2),ff=(3.6,0),bf=(-3.2,0))],
 hurt=[pose(hip=19.,lean=-3.,fe=(4.4,27.6,4),fh=(3.6,31.4,5.4),be=(-5.6,27.6,1),bh=(-8.6,26,1),ff=(3.6,1.2),bf=(-4.6,0)),pose(hip=19.6,lean=-1.6,fe=(4.4,26.6,4),fh=(3.4,24.6,5.4),be=(-5,26.6,1.4),bh=(-6.6,23,1.4),ff=(3,0),bf=(-4,0))],
 win=[pose(hip=18.6,fe=(4.8,26,3),fh=(6,23.6,4),be=(-4.8,26,2),bh=(-6,23.6,2)),pose(hip=20.6,hop=5,fe=(7,32,2),fh=(9.4,37.6,2),be=(-4.6,26.4,2),bh=(-3.6,22,3.6),ff=(2.8,.6),bf=(-3,2.6)),pose(hip=20.6,hop=6,fe=(6.8,32.6,2),fh=(9,38.6,2),be=(-4.6,26.4,2),bh=(-3.6,22,3.6),ff=(2.8,.8),bf=(-3.2,3)),pose(hip=19.4,fe=(7,31.4,2),fh=(9.6,36.6,2),be=(-4.6,26.4,2),bh=(-3.6,22,3.6))])
# down, and up again. roll turns the whole of them about the heels, backwards
POSES['fall']=[pose(hip=18.6,lean=-3.4,fe=(4.6,28.6,4),fh=(6.4,33,4.6),be=(-5.8,27.8,1),bh=(-9,28,1),ff=(4.2,1.8),bf=(-4.4,0)),pose(hip=14.6,lean=-3.,fe=(5.6,27.6,4),fh=(9,31.6,4),be=(-5.6,24.6,1),bh=(-8.6,20.6,1),ff=(5.4,.6),bf=(1.4,0),roll=24),pose(hip=17.6,lean=-1.,fe=(5.2,28,4),fh=(8.4,32.6,4),be=(-5,27,1),bh=(-6.6,31,1),ff=(4.4,1.6),bf=(-1.6,.6),roll=62),pose(hip=20.,fe=(4.4,28,3),fh=(6.2,32.4,3),be=(-3.6,28,3),bh=(-5,24,3),ff=(2.6,0),bf=(-1.8,0),roll=88,lie=1)]
POSES['rise']=[pose(hip=20.,fe=(4.6,27,4),fh=(3.4,33.6,4.6),be=(-3.6,28,3),bh=(-5,24,3),ff=(2.6,0),bf=(-1.8,0),roll=88,lie=1),pose(hip=15.6,lean=2.,fe=(4.8,25.6,3),fh=(7.4,21.6,3),be=(-6,26,1),bh=(-10.4,22.6,1),ff=(6,.4),bf=(3,0),roll=50),pose(hip=13.,lean=4.4,fe=(6,22.6,3),fh=(8.4,18.4,4),be=(-3.4,23,2),bh=(-1.4,18.6,3.4),ff=(4.2,0),bf=(-4.4,0)),pose(hip=19.6,lean=-.6,fe=(5.4,29.4,3),fh=(3.6,35.4,4.4),be=(-4.6,26.2,2),bh=(-3.6,21.6,3.4))]
KERS=dict(red=KER)
def rolled(b,deg,lift):
    X=4-deg*.2
    """the finished figure turned about its heels"""
    c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg))
    back=lambda P:np.stack([(P[:,0]+X)*c+(P[:,1]-lift)*s,-(P[:,0]+X)*s+(P[:,1]-lift)*c,P[:,2]],1)
    b.parts=[((lambda P,f=f:f(back(P))),i,k) for f,i,k in b.parts]; b.after=[(rows,(p[0]*c-p[1]*s-X,p[0]*s+p[1]*c+lift,p[2]),pal,fl) for rows,p,pal,fl in b.after]
    return b
K=.9
def hero(who='her',act='idle',n=0,k=K,ker=None,gear=None,room=0):
    q=POSES[act][n%len(POSES[act])]; W,H=round(48*k)+3,round(60*k)+3; b=Body(W+room*2,H+room,W//2-1+room,H-5+room,k); b.soft=1; b.least=2; her=who=='her'; sw=math.sin(n*math.tau/4)*(.5 if act=='idle' else 1.)
    if act=='cast': sw=-1.6
    if act=='hurt': sw=2.
    if act in('fall','rise'): sw=1. if n<3 else .3
    L0=q['lean']; hop=q['hop']; hy=q['hip']; dy=hy-20.4
    p=lambda x,y,z=0:(x+L0*max(0,y-6)/30,y+hop,z); up=lambda x,y,z=0:p(x,y+dy,z)
    E=lambda c,r,**kk:ell(c,r,**kk); L=lambda pts,rs:limb(pts,rs)
    for (fx,lift),hx_,z,key in((q['bf'],-1.5,-1.2,1),(q['ff'],1.5,1.4,2)):
        knee=(( hx_+fx)/2+.7+lift*.4,11.6+dy*.4+lift*.6,z+.6); foot=(fx,1.6+lift,z)
        b.add(L([p(hx_,hy-.4,z*.8),p(*knee),p(fx,7+lift,z)],[2.15,1.6,1.35]),SOCK if her else PANTS,key)
        b.add(join(.5,L([p(fx+(knee[0]-fx)*.4,7.6+lift,z),p(*foot)],[1.65,1.4]),L([p(fx,1.1+lift,z),p(fx+2.,.9+lift,z+.4)],[1.35,1.05])),SBOOT,key+2)
        b.add(E(p(fx+(knee[0]-fx)*.4,8.2+lift,z),(2.05,.85,2.)),CUFF,key+4)
    if her:
        sp=(q['ff'][0]-q['bf'][0]-5.2)*.16; cone=L([up(0,24.4,.2),up(sw*.5+.1,10.6,.2)],[2.2,6.4+sp]); band=lambda lo,hi:(lambda P:np.maximum(np.maximum(cone(P),up(0,lo)[1]-P[:,1]),P[:,1]-up(0,hi)[1]))
        fold=lambda P:.35*np.sin((P[:,0]-up(0,18)[0])*2.1+.6)*np.clip((up(0,22)[1]-P[:,1])/6,0,1)
        b.add(skin(band(12.9,24),fold),SKIRT,8); b.add(skin(band(10.2,12.7),fold),HEM,7); b.add(skin(band(12.3,13.3),lambda P:fold(P)+.3),ramp('7a4c28','b07c34','dcaa48'),8)
    b.add(join(1.6,E(up(.1,25,0),(2.75,2.8,2.4)),E(up(.3,28.8,.1),(3.7,2.9,2.7))),VEST,9)
    # back arm, front arm
    b.add(L([up(-3.1,30,.4),up(*q['be']),mix(up(*q['be']),up(*q['bh']),.55)],[1.55,1.5,1.35]),SHIRT,10); b.add(L([mix(up(*q['be']),up(*q['bh']),.7),up(*q['bh'])],[.95,1.1]),SKN,11)
    if not her: b.add(L([up(-2,30,3),up(3.6,21.6,3.2)],[.5,.5]),CUFF,12)
    b.add(E(up(-2.6 if her else 3.4,19.8,3.6),(2.2,1.9,1.2)),SAT,13)
    b.add(L([up(3.1,30,1),up(*q['fe']),mix(up(*q['fe']),up(*q['fh']),.55)],[1.55,1.5,1.35]),SHIRT,14); b.add(L([mix(up(*q['fe']),up(*q['fh']),.7),up(*q['fh'])],[.95,1.15]),SKN,15)
    b.add(L([up(.3,31,.2),up(.5,33,.2)],[1.2,1.2]),SKN,16)
    b.add(join(.8,E(up(.3,31,.4),(2.9,1.05,2.5)),E(up(1.4,29.6,2.4),(1.1,1.7,.7))),ker or KER,17)
    hxx,hyy=.8+L0*.12,35.8
    b.add(join(1,E(up(hxx+.2,hyy,.6),(3.2,3.1,3.)),E(up(hxx+.9,hyy-1.6,.9),(2.1,1.7,2))),SKN,18); b.add(L([up(hxx-2.2,hyy-.2,2.),up(hxx-5.2,hyy+1.5,1)],[1.05,.3]),SKN,19)
    if her: hair=join(.8,E(up(hxx-.5,hyy+1.5,-.4),(3.9,3.3,3.7)),E(up(hxx+2,hyy+2.7,1.4),(2,1.4,2)),L([up(hxx-3.2,hyy+2.4,-1.4),up(hxx-6.4-sw*.4,hyy+1.4,-1.6),up(hxx-7.2-sw,hyy-4,-1.6),up(hxx-6.2-sw*1.4,hyy-8.6,-1.6)],[1.4,1.6,1.5,.4]))
    else: hair=join(.6,E(up(hxx-.5,hyy+1.4,-.4),(3.9,3.2,3.7)),*[L([up(hxx+a,hyy+3,z),up(hxx+c,hyy+e,z)],[1.5,.3]) for a,c,e,z in((-2,-4.4,5.2,0),(-.4,-1.4,6.4,.4),(1.2,1.8,6.2,.8),(2.4,4.4,4.6,1),(-3,-5,2.4,-1))])
    b.add(cut(hair,E(up(hxx+2.2,hyy-1.6,4.4),(3.7,3.3,4)),.4),HAIR,20)
    eye=[] ; P3=lambda x,y,z:up(hxx+x,hyy+y,z); pal={'k':'3a1c1c','a':'8c4c1c','p':'f0907c','w':'ffffff','m':'b4544c'}
    ey=-.2
    if (act=='hurt' and n==0) or act=='fall' or (act=='rise' and n<2): b.eye(["kk"],P3(.4,ey,4),pal,False); b.eye(["kk"],P3(3,ey,3.6),pal,False)
    elif act=='win' and n: b.eye(["k","k"][:1],P3(.6,ey+.4,4),pal,False); b.eye(["k"],P3(3,ey+.4,3.6),pal,False)
    else:
        r=["k","k"] if k<1.12 else ["kk","ka"] 
        b.eye(r,P3(.6,ey,4),pal,False); b.eye(["k","k"],P3(3.1,ey,3.6),pal,False)
    if act in('win',) and n: b.eye(["m"],P3(2,-2,4),pal,False)
    if gear: wear(b,gear,dict(q=q,up=up,p=p,E=E,L=L,hx=hxx,hy=hyy,sw=sw,her=her,n=n,act=act,L0=L0))
    if q.get('roll'): rolled(b,q['roll'],3.6 if q.get('lie') else 1.4)
    return b
# what they've picked up on the road, worn for real: made round this very pose, then only the dots that changed are kept (weargear.py)
FELT=ramp('1c1418','382a2a','5a4238','7e604a','a4835f'); PAPER=ramp('6c5c50','b8a488','ecdcbc','fffaec','ffffff'); LACE=ramp('0c0c16','1c1c2a','34364a','565a72'); THORN=ramp('10301e','245c34','4a9044','8cc454'); MOTH=ramp('5c4434','9c7c58','d0b484','f0dcb0','fff8e0')
FELTP=ramp('5c3a3c','a87468','e0b09c','f8dcc8'); GLOVE=ramp('2c1810','5c3820','8c5c34','b88450'); G1=ramp('16305c','2858a0','4c88d0','98c4f0'); G2=ramp('6c4410','b8801c','ecb83c','ffe48c'); STICK=ramp('2c1810','6c4424','a06c3c')
def wear(b,g,v):
    q,up,p,E,L,hx_,hy_,sw,her,n,act,L0=[v[k] for k in('q','up','p','E','L','hx','hy','sw','her','n','act','L0')]; H=lambda x,y,z=0:up(hx_+x,hy_+y,z)
    if g=='hat':
        t=-.10; b.add(L([H(-.7,3.6,-.2),H(-1.4,9.2,-.4)],[3.5,3.9]),FELT,40); b.add(ell(H(-.5,3.4,-.1),(6.6,1.05,5.6),rz=6),FELT,42); b.add(ell(H(-.7,4.7,0),(3.85,.95,3.9),rz=6),KER,43)
    if g=='crown':
        ring=ell(H(-.4,4.4,-.2),(3.9,1.7,3.8),rz=6); b.add(ring,PAPER,40)
        for a in range(6): t=a/6*math.tau+.3; x,z=math.cos(t)*3.3,math.sin(t)*3.2; b.add(L([H(-.4+x,5,z-.2),H(-.5+x*1.16,8.2,z*1.16-.2)],[1.35,.35]),PAPER,40)
        b.eye(['r'],H(.9,4.8,4),dict(r='d9594c'),False)
    if g=='veil':
        b.add(cut(join(1.2,ell(H(-.5,2.4,-.3),tuple(r+(0 if her else .7) for r in(4.9,4.4,4.8))),L([H(-3,1,-1.4),H(-4.6-sw*.4,-6,-1.8),H(-5.2-sw,-12,-1.6)],[3.2,3.,2.2])),ell(H(2.9,-1.5,4.8),(4.4,3.7,4.8)),.4),LACE,40); b.add(ell(H(.2,4.7,2.6),(2.6,.8,1.4),rz=-8),ramp('2c2c40','5c607c','9ca0b8'),41)
    if g in('cloak','bramble-cape','moth-cape'):
        P={'cloak':KER,'bramble-cape':THORN,'moth-cape':MOTH}[g]; lo={'cloak':5.,'bramble-cape':15.,'moth-cape':11.}[g]; w=sw*.9+(1.6 if act=='cast' else 0)
        c=L([up(-1.4,30.6,-1.),up(-4.4-w*.4,20,-1.8),up(-6.4-w,lo,-2.)],[3.1,4.4,5.4 if g!='bramble-cape' else 5.]); f=lambda P_:.4*np.sin((P_[:,0]*1.5+P_[:,1]*.35))*np.clip((up(0,26)[1]-P_[:,1])/8,0,1)
        c=cut(c,(lambda P_:P_[:,1]-1e3)if 0 else ell(up(-6.4-w,lo-6.6,-2),(12,5.,12)),.3); b.add(skin(c,f),P,6)
        b.add(join(.8,ell(up(-2.6,30.6,.6),(2.6,1.5,3.)),ell(up(1.8,30.4,1.4),(2.2,1.3,2.4))),P,30)
        if g=='bramble-cape':
            for x,y in((-6,27),(-8.4,22),(-9.6,17.5),(-3,31.6)): b.add(L([up(x+1.4,y,-1),up(x-1.6,y+1.8,-1)],[.9,.25]),ramp('5c2030','a84458','e88888'),7)
        if g=='moth-cape': b.eye(['.kk.','kook','kook','.kk.'],up(-6.4,17,3.6),dict(k='5c3428',o='e8903c'),False)
    if g in('gloves','odd-gloves'):
        A,B=(GLOVE,GLOVE) if g=='gloves' else (G1,G2)
        for (e,h,P,k_) in((q['be'],q['bh'],A,31),(q['fe'],q['fh'],B,32)): e_,h_=up(*e),up(*h); b.add(L([mix(e_,h_,.62),h_],[1.5,1.45]),P,k_)
    if g=='slippers':
        for (fx,lift),z,key in((q['bf'],-1.2,3),(q['ff'],1.4,4)): b.add(join(.5,L([p(fx-.6,1.7+lift,z),p(fx+2.6,1.3+lift,z+.4)],[1.95,1.75]),ell(p(fx+3.6,2.6+lift,z+.6),1.)),FELTP,key+30)
    if g=='torch':
        h=up(*q['bh']); a=(-.62,.78); at=lambda t,z=.6:(h[0]+a[0]*t,h[1]+a[1]*t,h[2]+z); b.add(L([at(-2.6),at(5.4)],[.75,.95]),STICK,33); b.add(L([at(5),at(6.6)],[1.35,1.5]),ramp('2c1810','5c3820','8c5c34'),34)
        F=[['..r.','.ror','royr','royr','oyyo','oywo','.yy.'],['.r..','.ro.','royr','rooy','oyyo','owyo','.yy.'],['...r','.ro.','.oyr','royo','oyyr','oywo','.yy.'],['.r..','roo.','royr','oyyr','ryyo','oywo','.yy.']][n%4]; b.eye(F,at(10.4,3),dict(r='d9482c',o='f8903c',y='ffd05c',w='fffbe0'),False)
def frame(*a,**k): return hero(*a,**k).draw(ambient=.42).im()
if __name__=='__main__':
    from multiprocessing import Pool
    J=[(w,a,n,z) for w,z in(('her',.9),('him',.9),('her',.84)) for a,m in(('idle',2),('wind',1),('cast',4),('hurt',2),('win',4)) for n in range(m)]
    def go(j): return frame(j[0],j[1],j[2],j[3])
    with Pool(4) as p: I=p.map(go,J)
    s=6; o=Image.new('RGBA',(330,176),(122,170,120,255))
    for r in(0,1,2):
        x=0
        for i in I[13*r:13+13*r]: o.alpha_composite(i,(x,58*(r+1)-i.height)); x+=25
    o.resize((o.width*s,o.height*s),0).convert('RGB').save('/tmp/z.png'); print([i.getbbox()[3]-i.getbbox()[1] for i in I],I[0].size)
