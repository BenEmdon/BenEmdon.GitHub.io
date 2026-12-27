import sys; sys.path.insert(0,'/home/claude/benemdon.github.io/tools/dawnspire-art/map')
from figures import *
from roomkit import lay
W='/mnt/project-files/game-plan/new-style/inputs/'
ks=[(z,w) for z in 'BC' for w in ('her','him','becalyn')]; L=[front(w,z) for z,w in ks]
c=np.zeros((164,170,3),np.uint8)+np.array([91,112,118],np.uint8)
for i,o in enumerate(L): lay(c,o,(i%3)*56-4,(74,158)[i//3]-o.shape[0]+4)
Image.fromarray(c).resize((170*8,164*8),0).save('/home/claude/work/minis2/r2.png')
def row(I,p):
    b=Image.new('RGB',(sum(i.width for i in I),max(i.height for i in I))); x=0
    for i in I: b.paste(i,(x,0)); x+=i.width
    b.save(p)
row([gridded(o,16,0,42,14,52) for o in L[:3]],'/home/claude/work/minis2/g1.png'); row([gridded(o,14,20,None,14,50) for o in L[:3]],'/home/claude/work/minis2/g2.png'); row([gridded(o,14,20,None,14,50) for o in L[3:]],'/home/claude/work/minis2/g3.png')
