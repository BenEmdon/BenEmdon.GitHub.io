# the king on the map, and the queen in the castle's blue; run once
from ppl import *; import ppl,json, numpy as np; from PIL import Image; from exact import savep
G='/home/claude/benemdon.github.io/assets/img/game/'; at=json.load(open(G+'atlas.json')); I=Image.open(G+'people.png').convert('RGBA'); a=np.asarray(I).copy(); q=at['map/queen']
def sw(r,c,d): m=(r[...,:3]==tuple(int(c[i:i+2],16) for i in(0,2,4))).all(2); r[m,:3]=tuple(int(d[i:i+2],16) for i in(0,2,4))
r=a[q['y']:q['y']+114,q['x']:q['x']+136]; sw(r,'8a62a8','7094b8'); sw(r,'644684','4c6c94')
K=strip(C(hair='boy',kind='coat',pal=P(GREY,V='3c5ca4',W='2a4280',N='f8f4ec',M='c4c8d8',G='f0c44c',g='c08c34'),extra=many(CROWN,BEARD)))
if 'map/king' not in at: at['map/king']=dict(q,x=0,y=I.height); b=np.zeros((I.height+114,I.width,4),np.uint8); b[:I.height]=a; a=b
k=at['map/king']; a[k['y']:k['y']+114,k['x']:k['x']+136]=np.asarray(K.convert('RGBA'))
savep(Image.fromarray(a),G+'people.png'); json.dump(at,open(G+'atlas.json','w'),separators=(',',':'))
o=Image.new('RGBA',(272,114),(150,156,170,255)); p=Image.fromarray(a); [o.alpha_composite(p.crop((v['x'],v['y'],v['x']+136,v['y']+114)),(i*136,0)) for i,v in enumerate((q,k))]; o.save('/tmp/k.png')
