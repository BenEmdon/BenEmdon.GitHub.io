from out import *
import f1,f2,f3,f4
from concurrent.futures import ProcessPoolExecutor
OUT='0c0a1c'
def a1(): return sheet('freed-1',dict(back=[f1.back()],shaft=[f1.beam()],robe=[f1.robe(f) for f in range(5)],hat=[f1.hat(a,d) for a,d in((-9,16),(-6,16),(-3,16),(0,16),(3,16),(6,16),(9,16))])),{}
def a2():
    g=lambda p:f2.cool(p.outline(OUT)); sw=[1.8*math.sin(f/4*math.tau) for f in range(4)]
    return sheet('freed-2',dict(back=[f2.back()],shaft=[f2.beam()],hair=[g(f2.hair(w)) for w in sw],body=[g(f2.body(f)) for f in range(4)],front=[g(f2.front(w)) for w in sw],face=[g(f2.face(sw=w)) for w in sw],lids=[g(f2.face('shut')),g(f2.face('soft',(-.3,.7),'calm',5,0,0))],breath=[f2.breath(f) for f in range(1,10)])),{}
def a3(): return sheet('freed-3',dict(back=[f3.back()],dark=[f3.dark(f) for f in range(6)],hat=[f3.hat()],smile=[f3.smile(f) for f in range(5)])),{}
def a4():
    g=lambda p:f4.light(p.outline(OUT)); sw=[2.*math.sin(f/4*math.tau) for f in range(4)]
    return sheet('freed-4',dict(back=[f4.back()],shade=[f4.shadow()],hair=[g(f4.hair(w)) for w in sw],body=[g(f4.body())],front=[g(f4.front(w)) for w in sw],face=[g(f4.face(sw=w)) for w in sw],lids=[g(f4.face('shut'))])),{}
if __name__=='__main__': run('freed',(a1,a2,a3,a4))
