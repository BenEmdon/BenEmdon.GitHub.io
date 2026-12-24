# the stages, in as few colours as they need
import glob,os,sys; import numpy as np; from PIL import Image
for f in sorted(glob.glob(os.path.dirname(os.path.abspath(__file__))+'/../../assets/img/game/stage-*.png')):
    I=Image.open(f).convert('RGB'); n=len(np.unique(np.asarray(I).reshape(-1,3),axis=0)); Q=I.quantize(256,Image.MEDIANCUT,dither=0,kmeans=3) if n>256 else I.quantize(max(2,n),Image.MEDIANCUT,dither=0,kmeans=3); Q.save(f,optimize=True); print(os.path.basename(f),n,os.path.getsize(f)//1024,'KB')
