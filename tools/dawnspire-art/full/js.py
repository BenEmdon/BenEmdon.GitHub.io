# puts the notes from tower.py, opening.py and the rest into comic.js
import json,re,glob; F='/home/claude/benemdon.github.io/assets/js/game/comic.js'; N={}
for f in sorted(glob.glob('/home/claude/work/map/full/*.json')):
    A=[]
    for q,m in json.load(open(f)): d={k:[[int(v) for v in r] for r in L] for k,L in q.items()}; d.update({k:([[int(a) for a in p] for p in v] if k=='stars' else [round(a) for a in v]) for k,v in m.items()}); A.append(d)
    N[f.rsplit('/',1)[1][:-5]]=A
s=open(F).read(); s=re.sub(r'/\*ART\*/.*?/\*END\*/',lambda _:'/*ART*/'+json.dumps(N,separators=(',',':'))+'/*END*/',s,flags=re.S); open(F,'w').write(s)
