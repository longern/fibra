import numpy as np
from PIL import Image
rng=np.random.default_rng(47)
y,x=np.mgrid[0:300,0:460]/330
for i in range(4):
 t=x*.75+y*.95-.38*x*y+.06*np.cos(5*x+2*y+i)+.015*np.sin(11*y+3*x)
 h=np.sin(14*t+i)+.42*np.cos(21*t+3*x)+.17*np.sin(27*t+2*y)
 dy,dx=np.gradient(h)
 n=(dx+dy)*8
 l=.44+.31*np.tanh(1.7*n)+.16*h
 grain=rng.normal(size=x.shape)
 if i==0:l=.22*l+.11+.82*np.exp(-((n-.41)/.19)**2)+.17*np.tanh(h)+.022*grain
 if i==1:l=.28+.42*l+.068*grain
 if i==2:l=.19+.52*l+.36*np.exp(-((n-.42)/.38)**2)+.018*grain+.045*np.sin(650*t)
 if i==3:
  dot=np.cos(141*(x+.4*y)) * np.sin(109*(y-.36*x+.017*h))
  l=(.28+.48*l+.076*grain)*(1-.8*np.clip((dot-.36)*5,0,1))
 rgb=np.clip(l[:,:,None]*[224,232,250],0,255)
 Image.fromarray(rgb.astype('uint8')).save('public/f%d.webp'%i,quality=94)
