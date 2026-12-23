# What the hero wears on the map: every hat, cape, pair of gloves and shoes, in a cell tall enough for a hat. Writes gear.png and the gear/ entries.
import json,sys; import ppl; from ppl import *
G_='/home/claude/benemdon.github.io/assets/img/game/'; TW,TH=34,50; UP=12
def sheet(fn,pal):
    S=Image.new('RGBA',(TW*4,TH*3)); ppl.OY=4+UP
    for j,d in enumerate(('down','up','side')):
        for f in range(4): g={}; fn(g,d,1+(1 if f in(1,3) else 0),f); S.alpha_composite(img(g,pal,w=TW,h=TH,shadow=0),(f*TW,j*TH))
    ppl.OY=4; return S
def crown(g,d,y,f): put(g,["k...kk...k","wk.kwwk.kw","wwkwwwwkww","kwwwwwwwYk","kwwrrrrwYk" if d!='up' else "kwwwwwwwYk",".kkkkkkkk."],8 if d!='side' else 7,y-3)
def veil(g,d,y,f):
    sw=1 if f==1 else 0
    if d=='down':
        put(g,["....kkkkkkkk....","..kkllllljjjkk..",".klljjjjjjjjjjk.",".kljjjjjjjjjjjk.","kljjkkkkkkkkjjjk","kljk........kjjk"],5,y-1)
        for i in range(11): put(g,["kljk" if i<10 else ".kkk"],5-(i>7 and sw),y+5+i); put(g,["kjjk" if i<10 else "kkk."],17,y+5+i)
    elif d=='up':
        put(g,["....kkkkkkkk....","..kkllllljjjkk..",".klljjjjjjjjjjk.",".kljjjjjjjjjjjk."]+["kljjjjjjjjjjjjjk"]*4+["kljjjljjjjljjjjk"]*9+["kljjjljjjjljjjjk",".kkkkkkkkkkkkkk."],5,y-1)
    else:
        put(g,["....kkkkkkk...","..kkllljjjjkk.",".klljjjjjjjjjk",".kljjjjjjjjjjk","kljjjjjjkkkkk.","kljjjjjk......","kljjjjk......."]+["kljjjjk......."]*3,4,y-1)
        for i in range(8): put(g,["kljjljk" if i<7 else ".kkkkk."],4-(1 if i>3 and f in(1,3) else 0),y+9+i)
def cape(stop,spots):
    def fn(g,d,y,f):
        a={}; cloak_front(a,d,y,f); low=max(q for _,q in a)-stop
        b={p:c for p,c in a.items() if p[1]<=low}
        for (x,q),c in list(b.items()):
            if q==low and c!='k': b[x,q]='k'
        inside=[p for p,c in b.items() if c in 'NM' and p[1]<low-1]
        for n,p in enumerate(sorted(inside)):
            if spots and hash_(p)%spots==0: b[p]='S'
        g.update(b)
    return fn
def hash_(p): return (p[0]*7+p[1]*13+p[0]*p[1])%97
def moth(g,d,y,f):
    cape(2,0)(g,d,y,f)
    if d=='up': put(g,[".SS.","SqqS",".SS."],8,y+20); put(g,[".SS.","SqqS",".SS."],15,y+20)
    if d=='side': put(g,["SS","qS"],6,y+20)
def thorns(g,d,y,f):
    cape(4,9)(g,d,y,f)
def gloves(odd):
    def fn(g,d,y,f):
        for who in('him','her'):
            a=person(d,f,**{k:v for k,v in HERO[who].items() if k!='pal'})
            for (x,q),c in a.items():
                if c in 'bc' and q>=y+20: g[x,q]=('j' if c=='b' else 'J') if (x<13 and d!='side') or not odd else ('i' if c=='b' else 'I')
    return fn
SET={'hat':(magic,dict(j='6e5540',J='50392e',l='94775a',N='d9594c',M='a83a42')),'crown':(crown,dict(w='fffaec',Y='dcc8a0',r='d9594c')),'veil':(veil,dict(k='14141e',j='30324a',l='565c7c')),
 'cloak':(cloak_front,{}),'bramble-cape':(thorns,dict(k='16302a',N='4a9044',M='245c34',S='e88888')),'moth-cape':(moth,dict(k='4c382c',N='f0dcb0',M='c8a878',S='8c5c3c',q='e8903c')),
 'gloves':(gloves(0),dict(j='8c5c34',J='5c3820')),'odd-gloves':(gloves(1),dict(j='4c88d0',J='2858a0',i='ecb83c',I='b8801c')),
 'slippers':(slippers,dict(j='f0c4ac',J='c08c78')),'torch':(torch,dict(r='e8643c',G='f8a03c',g='ffd05c',X='fff6d0'))}
if __name__=='__main__':
    n=len(SET); S=Image.new('RGBA',(TW*4*5,TH*3*2)); at=json.load(open(G_+'atlas.json')); at={k:v for k,v in at.items() if not k.startswith('gear/')}
    for i,(k,(fn,pal)) in enumerate(SET.items()): x,y=i%5*TW*4,i//5*TH*3; S.alpha_composite(sheet(fn,pal),(x,y)); at['gear/'+k]=dict(s='gear',x=x,y=y,w=TW,h=TH,ax=17,ay=33+UP,f=4,k='p')
    S.quantize(255,method=2,dither=0).save(G_+'gear.png',optimize=True); json.dump(at,open(G_+'atlas.json','w'),separators=(',',':'))
    # a look at all of it, on both
    o=Image.new('RGBA',(TW*4*len(SET),TH*2),(158,184,98,255)); T=Image.open(G_+'gear.png').convert('RGBA')
    for r,who in enumerate(('her','him')):
        b=strip(HERO[who])
        for i,k in enumerate(SET):
            e=at['gear/'+k]
            for q,(f,row) in enumerate(((0,0),(0,1),(0,2),(1,2))):
                X=(i*4+q)*TW; o.alpha_composite(b.crop((f*W,row*H,f*W+W,row*H+H)),(X,r*TH+UP)); o.alpha_composite(T.crop((e['x']+f*TW,e['y']+row*TH,e['x']+f*TW+TW,e['y']+row*TH+TH)),(X,r*TH))
    h=o.width//2; P=Image.new('RGBA',(h,TH*4)); P.paste(o.crop((0,0,h,TH*2)),(0,0)); P.paste(o.crop((h,0,h*2,TH*2)),(0,TH*2)); P.resize((h*3,TH*12),0).convert('RGB').save('/tmp/mg.png')
