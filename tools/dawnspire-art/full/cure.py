from out import *
import u1,u2,u3
O='241828'
def a1(): return sheet('cure-1',dict(back=[u1.back()],strip=u1.cut(),plain=u1.cut(0))),{}
def a2(): return sheet('cure-2',dict(back=[u2.back()],torch=[u2.torch()],her=[u2.watcher('her',f) for f in range(4)],him=[u2.watcher('him',f) for f in range(4)],sleeper=[u2.sleeper(f,4) for f in range(4)],scrap=[u2.scrap(f) for f in range(10)],grass=[u2.front(f) for f in range(6)])),{}
def a3():
    sw=[2.*math.sin(f/4*math.tau) for f in range(4)]; F=lambda *a:u3.brim(u3.face(*a)).outline(O)
    return sheet('cure-3',dict(back=[u3.back()],hair=[u3.hair(w).outline(O) for w in sw],body=[u3.body(f,4).outline(O) for f in range(4)],front=[u3.front(w).outline(O) for w in sw],face=[F('squint','calm',2,w,-2) for w in sw],laugh=[F('happy','laugh',t,0,1) for t in(-4,-6)],glad=[F('happy','smile',-2,w,1) for w in sw],hand=[u3.hand(f,4).outline(O) for f in range(4)],her=[u3.hero('her',f,4) for f in range(4)],him=[u3.hero('him',f,4) for f in range(4)],grass=[u3.front_grass(f) for f in range(6)])),{}
if __name__=='__main__': run('cure',(a1,a2,a3))
