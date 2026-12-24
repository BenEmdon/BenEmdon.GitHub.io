from out import *
import o1,h1,h2,h3,h4
def a1(): return sheet('home-1',dict(back=[h1.back()],flags=[h1.flags(f) for f in range(6)],crowd=[h1.crowd(i,f) for i in range(3) for f in(0,1)],her=[h1.them('her',f) for f in range(4)],him=[h1.them('him',f) for f in range(4)],goose=[h1.goose(f) for f in range(4)],hats=h1.hats())),{}
def a2(): return sheet('home-2',dict(back=[h2.back()],king=[h2.him(f) for f in range(4)],blink=[h2.him(0,4,'shut')],hope=[h2.him(f,4,'soft',(0,-.1),-3,1.6) for f in range(4)],cup=[h2.cup()],steam=[h2.steam(f) for f in range(8)])),{}
def a3():
    sw=[1.6*math.sin(f/4*math.tau) for f in range(4)]
    return sheet('home-3',dict(back=[h3.back()],father=[h3.father(f) for f in range(4)],mother=[h3.mother(f) for f in range(4)],glad=[h3.becalyn(0,'laugh',t,w) for t,w in((-4,0),(-6,.8))]+[h3.becalyn(0,'smile',-3,w) for w in sw],arm=[h3.arm(p) for p in range(4)],table=[h3.table()],steam=[h2.steam(f,x0=243,y0=358,w=.7,h=70) for f in range(8)],wisp=[h2.steam((f+3)%8,x0=186,y0=368,w=.36,h=50) for f in range(8)])),{}
def small(who,k): # a person half the size: only a few dots, so it's put down by hand
    s=pane(16,18); D={'k':'0a1024','h':'dca040','c':'d8d0b8','v':'7c5430','r':'c83c34','t':'4c4844','s':'e8b890'}; G=(("..hhh.",".hhhhh",".hhhhh","s.hhh.","..rr..",".cvvc.",".cvvc.","..tt..",".tttt.","..kk.."),("..hhh.",".hhhhh",".hhhhh","s.hhhs","..rr..",".cvvc.",".cvvc.","..tt..","..tt..","..kk.."))[who=='him']
    for j,r in enumerate(G): [s.dot(4+i,4+j+(k&1 and j<5),D[c]) for i,c in enumerate(r) if c!='.']
    return s.im()
def a4():
    S=o1.sky(o1.NIGHT,1); c={f'c{i}':[o1.cloud(w,h,sd,1)] for i,(w,h,sd,x,y) in enumerate(o1.CL)}; q={}
    for w in('her','him'): q[w]=[h1.sprite('hero-'+w,f,1) for f in range(4)]+[small(w,f) for f in range(2)]
    return sheet('home-4',dict(sky=[S],round=[h4.beam(f) for f in range(16)],land=[h4.land()],windows=[h4.windows()],lit=[h4.lit(f) for f in range(3)],grass=[o1.grass(f,P=o1.NIGHT) for f in range(6)],**q,**c)),dict(stars=stars(S,60,150),path=[v for p in h4.path() for v in p],tip=o1.LAMP)
if __name__=='__main__': run('home',(a1,a2,a3,a4))
