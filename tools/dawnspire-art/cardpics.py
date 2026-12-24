# Pictures for the summon cards: the same little figure that turns up in the fight, on a glow in its type's colour. 48 x 34 each.
from exact import *; import json
G='/home/claude/benemdon.github.io/assets/img/game/'; C='/tmp/weecache/'
B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
h=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))+(255,)
TONE=dict(growth='143c34 1e5a44 2f7d50 55a560',crush='3a2a30 5c4440 8a6650 b8906a',fire='4c1030 7c1c34 b83c30 e87838',ice='16285c 24489c 3c78c8 78b8ec',lightning='3c2c50 6c4a50 b08034 e8c048',dark='140f2c 281c50 443078 6c54a8',pierce='12343c 1c5458 2f7c74 58a890',light='5c3420 98582c d8903c fcd070')
CARD=dict(hedgehog=('hedgehog','growth'),cat=('cat','pierce'),imp=('imp','fire'),flame=('flame','fire'),gnome=('gnome','crush'),firefly=('firefly','light'),bat=('bat','dark'),snowman=('snowman','ice'),cloud=('cloud','lightning'),squire=('squire','crush'),gargoyle=('gargoyle','crush'),bear=('bear-3','growth'))
def pic(n):
    who,t=CARD[n]; T=[h(q) for q in TONE[t].split()]; o=Image.new('RGBA',(48,34)); f=Image.open(C+who+'_idle_0.png').convert('RGBA'); a=np.asarray(f).copy(); a[(a[...,3]<255)]=0; f=Image.fromarray(a); b=f.getbbox(); f=f.crop(b)
    for y in range(34):
        for x in range(48):
            d=((x-24)/25)**2+((y-17)/18)**2; v=max(0,1-d)*3.; k=int(v); k=min(3,k+(1 if (v-k)*16>B[y%4][x%4] else 0))
            if y>=28: k=max(0,min(2,k)-(1 if y>28 else 0)+(0 if y>28 else 1))
            o.putpixel((x,y),T[min(3,k)])
    y0=31-f.height if f.height<=29 else 3
    s=Image.new('RGBA',(48,34)); 
    if f.height<=29:
        for x in range(48):
            for y in range(29,33):
                if ((x-24)/(f.width*.48))**2+((y-30.5)/1.8)**2<1: o.putpixel((x,y),tuple(int(c*.45) for c in T[0][:3])+(255,))
    s.paste(f,(24-f.width//2,y0),f); o.alpha_composite(s); return o
if __name__=='__main__':
    n=len(CARD); S=Image.new('RGBA',(48*n,34)); [S.paste(pic(k),(i*48,0)) for i,k in enumerate(CARD)]; savep(S,G+'wee-cards.png')
    at=json.load(open(G+'atlas.json'))
    for i,k in enumerate(CARD): at['pic/card-'+k]=dict(s='wee-cards',x=i*48,y=0,w=48,h=34,ax=0,ay=0,f=1,k='s')
    json.dump(at,open(G+'atlas.json','w'),separators=(',',':')); S.crop((0,0,288,34)); o=Image.new('RGBA',(290,70)); o.paste(S.crop((0,0,288,34)),(0,0)); o.paste(S.crop((288,0,576,34)),(0,36)); o.resize((290*5,350),0).save('/tmp/z.png')
