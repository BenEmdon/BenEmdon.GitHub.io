# step 1: each figure off the magenta, colours at the rim taken from inside
from PIL import Image; import numpy as np
from scipy import ndimage as N
im=np.asarray(Image.open('src.jpg').convert('RGB')).astype(float)
r,g,b=im[...,0],im[...,1],im[...,2]
mag=np.minimum(r,b)-g   # bg ~ 170+
H,W=g.shape
bgA=np.array([217,45,205.]);
print(im[230,5],im[60,5],im[440,5],im[760,300],im[600,160])
# local background
bg=np.zeros_like(im); 
sure=(mag>135)
for y0,y1 in((23,388),(416,776)):
    reg=np.zeros((H,W),bool);reg[y0:y1]=1
    s=sure&reg
    w=N.gaussian_filter(s.astype(float),25); 
    for c in range(3): bg[...,c]=np.where(reg,N.gaussian_filter(im[...,c]*s,25)/np.maximum(w,1e-6),bg[...,c])
# how magenta is each dot: 0 is all her, 1 is all background
bm=np.minimum(bg[...,0],bg[...,2])-bg[...,1]
part=np.clip(mag/np.maximum(bm,1),0,1)
part[:23]=1;part[388:416]=1;part[776:]=1
np.savez('cut.npz',im=im,part=part,bg=bg)
solid=part<.5
lab,n=N.label(solid,np.ones((3,3)))
sz=N.sum(solid,lab,range(1,n+1))
for i,o in enumerate(N.find_objects(lab)):
    if sz[i]>60: print(i+1,int(sz[i]),o[1].start,o[0].start,o[1].stop,o[0].stop)
Image.fromarray((255-part*255).astype('uint8')).save('part.png')
