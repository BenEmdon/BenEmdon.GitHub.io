# puts the notes from tower.py into comic.js
import json,re; F='/home/claude/benemdon.github.io/assets/js/game/comic.js'; R=json.load(open('/home/claude/work/map/full/tower.json')); A=[]
for q,m in R: d={k:[[int(v) for v in r] for r in L] for k,L in q.items()}; d.update({k:([[int(a) for a in p] for p in v] if k=='stars' else [int(a) for a in v]) for k,v in m.items()}); A.append(d)
s=open(F).read(); s=re.sub(r'/\*ART\*/.*?/\*END\*/',lambda _:'/*ART*/'+json.dumps(dict(tower=A),separators=(',',':'))+'/*END*/',s,flags=re.S); open(F,'w').write(s)
