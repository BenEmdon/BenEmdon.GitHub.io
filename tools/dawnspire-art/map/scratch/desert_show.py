import sys; sys.path.insert(0,'/home/claude/benemdon.github.io/tools/dawnspire-art/map')
from desert_room import *
import time, truedots
t0=time.time(); S=Desert(); o=S.at(); print(time.time()-t0); t0=time.time(); S.at(5); print(time.time()-t0)
v=o[392:1024,22:314]; G_='/mnt/project-files/game-progress/' if 'final' in sys.argv else '/home/claude/work/desert2/mend/'
big(v,4).save(G_+'new-style-97-desert.png'); big(o,2).save(G_+'new-style-97-desert-whole.png')
a=Image.open('/mnt/project-files/game-plan/new-style/inputs/124-desert-map-target.png').convert('RGB'); c=a.crop((70,60,683,1387)).resize((292*3,632*3),Image.LANCZOS)
b=Image.new('RGB',(292*6+30,632*3),(24,24,36)); b.paste(big(v,3),(0,0)); b.paste(c,(292*3+30,0)); b.save(G_+'new-style-98-desert-beside-mochi.png'); print(truedots.worst(v))
