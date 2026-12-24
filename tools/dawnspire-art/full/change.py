from out import *
import g1,g2,g4,g5
def a1(): return sheet('change-1',dict(back=[g1.back()],sweep=[g1.beam(f) for f in range(14)],lamp=[g1.lamp()],ground=[g1.ground(0),g1.ground(1)],grass=[g1.grass(f) for f in range(6)],bright=[g1.grass(f,lit=1) for f in range(6)],fig=[g1.fig(f) for f in range(6)],edge=[g1.fig(f,lit=1) for f in range(6)])),dict(tip=(g1.TX,g1.TY+6))
def a2(): return sheet('change-2',dict(back=[g2.back()],yours=[g2.yours(f) for f in range(4)],shadow=[g2.shadow()],hem=[g2.hem()],her=[g2.boots('her')],him=[g2.boots('him')])),dict(tip=(240,344))
def a3(): return sheet('change-3',dict(back=[g2.back()],yours=[g2.yours(f) for f in range(4)],arms=[g2.arms(f,16) for f in range(16)],sprout=[g2.arms(0,16,.25*k) for k in(1,2,3)],shadow=[g2.shadow()],hem=[g2.hem()],her=[g2.boots('her')],him=[g2.boots('him')])),dict(tip=(240,344))
def a4(): return sheet('change-4',dict(back=[g4.back()],murk=[g4.murk(f,5) for f in range(5)],eye=[g4.eye(o,x,y) for o,x,y in((.05,0,-2),(.22,0,-4),(.5,0,-6),(.8,0,-7),(1.08,-16,-8),(1.,16,-6),(1.,0,9),(1.04,0,10))])),{}
def a5():
    P=Image.open(G+'people.png').convert('RGBA'); at=json.load(open(G+'atlas.json')); hero={}
    for w in('her','him'): r=at['map/hero-'+w]; hero[w]=P.crop((r['x'],r['y']+r['h'],r['x']+r['w'],r['y']+2*r['h']))
    p=lambda I:(lambda s:(put(s,I,240-17,404-33),s)[1])(pane())
    fl=[]
    for f in range(8): s=pane(); s.ink([(251,392),(253,380)],'5c3420',2); flame(s,253.4,381,13,f); fl.append(s)
    return sheet('change-5',dict(back=[g5.back()],demon=[g5.her(f,12) for f in range(12)],her=[p(hero['her'])],him=[p(hero['him'])],fire=fl)),dict(tip=(253,375))
if __name__=='__main__': run('change',(a1,a2,a3,a4,a5))
