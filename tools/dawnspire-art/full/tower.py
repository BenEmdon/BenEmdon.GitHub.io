from out import *
import one,two,three,four,five
from concurrent.futures import ProcessPoolExecutor
def a1():
    S=one.sky(); fl=[]; who={}
    for w in('her','him'):
        L=[one.two(f*8//6,w) for f in range(6)]; who[w]=[l[0] for l in L]; T=[l[1] for l in L]
    for f in range(8): p=pane(); x,y=T[0]; flame(p,x,y+1,28,f); fl.append(p)
    r=one.room(); over(r,one.lamp()); return sheet('tower-1',dict(sky=[S],room=[r],her=who['her'],him=who['him'],fire=fl)),dict(stars=stars(S),tip=T[0],lift=[round(t[1]-T[0][1]) for t in T])
def a2(): h=two.hands(); return sheet('tower-2',dict(back=[two.back()],hands=[h],fire=[two.fire(f) for f in range(8)])),dict(tip=two.TOP)
def a3():
    who={}; T=None
    for w in('her','him'): L=[three.hero_(f,w) for f in range(6)]; who[w]=[l[0] for l in L]; T=L[0][1]
    fl=[]
    for f in range(8): p=pane(); flame(p,T[0],T[1]+4,48,f); fl.append(p)
    r=three.rays(); over(r,three.burner()); return sheet('tower-3',dict(back=[r],burst=[three.burst(f) for f in range(6)],her=who['her'],him=who['him'],fire=fl)),dict(tip=T)
def a4():
    base=four.face(0); A=np.asarray(base.im())
    def part(I): b=np.asarray(I.im()).copy(); same=(b==A).all(2); b[same]=0; return Image.fromarray(b)
    return sheet('tower-4',dict(face=[base],look=[part(four.face(f)) for f in range(1,8)],lids=[part(four.face(0,s)) for s in(.5,1.)],hair=[four.strands(f) for f in range(6)])),{}
def a5():
    S=five.sky(); d,g=five.land(); t=five.spire(); x,y=five.LX,five.LY; red=[]
    yy,xx=np.nonzero((t.a[...,0]>140)&(t.a[...,1]<90)&(t.a[...,2]<90)&(t.yy<70)&(t.a[...,3]>0)); fx,fy=xx.min(),yy.min(); t.a[yy,xx]=0; print('flag',fx,fy,len(yy))
    for f in range(6):
        p=pane()
        for i in range(22):
            o=math.sin(i*.42-f/6*math.tau)*i*.13; h=10-i*.12; 
            for j in range(int(h)): p.a[int(fy+o+j),fx+i]=(*hx('8c2c3c' if j>=h-2 or math.cos(i*.42-f/6*math.tau)<-.55 else 'd8483c' if math.cos(i*.42-f/6*math.tau)<.5 else 'f47058'),255)
        red.append(p)
    cl=[five.cloud(w,h,s) for w,h,s in((120,26,3),(84,18,8),(150,30,5),(64,13,12))]; c={}
    for i,(n,l) in enumerate(cl): c[f'n{i}']=[n]; c[f'l{i}']=[l]
    return sheet('tower-5',dict(sky=[S],dark=[d],gold=[g],spire=[t],flag=red,**c)),dict(stars=stars(S,70,200))
if __name__=='__main__':
    with ProcessPoolExecutor(3) as E: R=[f.result() for f in [E.submit(g) for g in(a1,a2,a3,a4,a5)]]
    json.dump(R,open('/home/claude/work/map/full/tower.json','w'),default=float)
