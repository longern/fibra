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

# A folded black rubber sheet. Reflect long strip lights in the slope
# of the folds, with no woven grain or diffuse fibre highlights.
t=.76*x+.58*y+.065*np.sin(4.9*x-3.7*y)+.09*x*y
h=np.sin(12*t-.45)+.34*np.sin(19*t+1.8*y)+.18*np.cos(26*t-2.2*x)
dy,dx=np.gradient(h)
angle=2*np.arctan((dx+dy)*12)
def panel(center,width,spread):
 d=angle-center
 return .5*(np.tanh((d+width)/spread)-np.tanh((d-width)/spread))
l=.044+.043*(1+np.sin(angle))+.05*np.tanh(h)+.13*panel(.60,.55,.25)
l+=.27*panel(.63,.23,.058)+.60*panel(.7,.095,.026)
l+=.54*panel(-1.04,.075,.022)+.17*panel(-1.04,.19,.092)
rgb=np.clip(l[:,:,None]*[232,240,255],0,255)
Image.fromarray(rgb.astype('uint8')).save('public/f4.webp',quality=94)
