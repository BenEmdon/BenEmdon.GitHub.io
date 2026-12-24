# the views, in as few colours as they need, sky left clear
import glob,os,sys; import numpy as np; from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); V=sys.argv[1] if len(sys.argv)>1 else D+'/../dawnspire-art/vista'; tot=0
for f in sorted(glob.glob(V+'/cut-*.png')):
    a=np.asarray(Image.open(f).convert('RGBA')); k=a[...,3]>0; c=a[k][:,:3]; n=len(np.unique(c,axis=0)); I=Image.fromarray(a[...,:3]); 
    Q=I.quantize(min(n+1,250),Image.MEDIANCUT,dither=0,kmeans=4); i=np.asarray(Q).copy().astype(np.uint8)+1; i[~k]=0; P=[0,0,0]+Q.getpalette()[:765]; O=Image.fromarray(i,'P'); O.putpalette((P+[0]*768)[:768]); o=D+'/../../assets/img/game/stage-'+os.path.basename(f)[4:]; O.save(o,optimize=True,transparency=0); s=os.path.getsize(o)//1024; tot+=s; print(os.path.basename(o),n,s,'KB')
print(tot)
