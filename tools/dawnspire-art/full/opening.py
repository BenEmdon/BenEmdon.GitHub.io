from out import *
import o1,o2,o3,o4
from concurrent.futures import ProcessPoolExecutor
def a1():
    S=o1.sky(o1.DUSK,0); c={f'c{i}':[o1.cloud(w,h,sd,0)] for i,(w,h,sd,x,y) in enumerate(o1.CL)}
    return sheet('opening-1',dict(sky=[S],land=[o1.land(o1.DUSK,0)],grass=[o1.grass(f) for f in range(6)],**c)),dict(stars=stars(S,50,150),tip=o1.LAMP)
def a2():
    b=o2.body_mask(); R=random.Random(4); P=[]
    while len(P)<70:
        x,y=R.randrange(4,W-4),R.randrange(6,250)
        if not b[y-3:y+4,x-3:x+4].any() and all(abs(x-p[0])+abs(y-p[1])>16 for p in P): P.append((x,y))
    return sheet('opening-2',dict(sky=[o2.sky()],body=[o2.body()],lit=[o2.lit()],smoke=[o2.smoke(f) for f in range(8)])),dict(stars=P,tip=(o2.CX,o2.LY))
def a3():
    b=o3.back(); L=[o3.fig(f) for f in range(o3.N)]; T=[l[1] for l in L]; n=len(T); mid=(sum(t[0] for t in T)/n,sum(t[1] for t in T)/n); r=b.copy() if hasattr(b,'copy') else b; over(b,o3.lit(mid,b))
    return sheet('opening-3',dict(back=[b],trees=[o3.trees()],fig=[l[0] for l in L])),dict(stars=stars(b,60,230),tip=mid,tips=[v for t in T for v in(t[0]-mid[0],t[1]-mid[1])])
def a4():
    c=o4.back(); over(c,o4.candle()); fl=[]
    for f in range(8): p=pane(); flame(p,172.6,106,26,f); fl.append(p)
    A=[o4.all_(sk,dy) for sk,dy in((0,0),(.9,-.5),(-.8,.3),(.5,.6))]; k,_,t,q=A[0]
    return sheet('opening-4',dict(back=[c],fire=fl,king=[k],paper=[a[1] for a in A],thumbs=[t],queen=[q])),dict(tip=(172,96))
if __name__=='__main__': # python3 opening.py, or python3 opening.py 2 for one of them
    F='/home/claude/work/map/full/opening.json'; G=(a1,a2,a3,a4); w=[int(v)-1 for v in sys.argv[1:]] or range(4); R=json.load(open(F)) if len(sys.argv)>1 else [0]*4
    with ProcessPoolExecutor(4) as E:
        for i,f in [(i,E.submit(G[i])) for i in w]: R[i]=f.result()
    json.dump(R,open(F,'w'),default=float)
