import numpy as np
v=[];f=[]
for l in open('tools/source/base.obj'):
 if l.startswith('v '):v.append(l.split()[1:])
 if l.startswith('g helper'):break
 if l.startswith('f '):f.append([int(s.split('/')[0])-1 for s in l.split()[1:]])
v=np.array(v,float);f=np.array(f)
for n,m in [('asian-male-young',1),('universal-male-young-maxmuscle-averageweight',.56)]:
 t=np.loadtxt('tools/source/'+n);v[t[:,0].astype(int)]+=t[:,1:]*m
v=v[:f.max()+1]
from scipy.sparse import coo_matrix
def smoothstep(x):
 t=np.clip(x,0,1);return t*t*(3-2*t)
def graph(f,n):
 a,b=f.flatten(),np.roll(f,1,1).flatten()
 M=coo_matrix((np.ones(len(a)),(a,b)),shape=(n,n)).tocsr()
 M=M+M.T
 return M.multiply(1/np.maximum(1,M.sum(1))).tocsr()
def subdiv(v,f):
 e=np.stack([f,np.roll(f,-1,1)],2).reshape(-1,2)
 edges,i=np.unique(np.sort(e),axis=0,return_inverse=True)
 a=i.reshape(f.shape)+len(v)
 c=np.broadcast_to(np.arange(len(f))[:,None]+len(v)+len(edges),f.shape)
 p=np.concatenate([v,v[edges].mean(1),v[f].mean(1)])
 g=np.stack([f,a,c,np.roll(a,1,1)],2).reshape(-1,4)
 return .5*(p+graph(g,len(p))@p),g
def normals(v,f):
 a,b,c,d=v[f].transpose(1,0,2)
 w=np.cross(c-a,d-b)
 n=np.zeros_like(v)
 for i in f.T:np.add.at(n,i,w)
 return n/np.maximum(1e-10,np.linalg.norm(n,axis=1)[:,None])
def gauss(x):return np.exp(-x*x)
def crop(v,f):
 i,f=np.unique(f,return_inverse=True);return v[i],f.reshape(-1,4)
v[:,1]+=1.45
v[:,2]+=.29
# Relax arms from the reference pose
x,y,z=v.T.copy();X=abs(x)
# Rotate the upper arm rigidly around the shoulder. Blend across the
# shoulder girdle only. The elbow uses its own local flexion axis.
arm=smoothstep((X-1.51)/.58)*smoothstep((y-.65)/.94)
a=.487*arm
u=1.99+(X-1.99)*np.cos(a)+(y-5.89)*np.sin(a)
w=5.89+(y-5.89)*np.cos(a)-(X-1.99)*np.sin(a)
# Elbow centre in rotated coordinates, derived from the humeral axis.
h=(.60+.04*np.sign(x))*arm*smoothstep((4.27-w)/1.04)
v[:,0]=np.sign(x)*u
v[:,2]=.55+(z-.55)*np.cos(h)+(w-3.66)*np.sin(h)
v[:,1]=3.66+(w-3.66)*np.cos(h)-(z-.55)*np.sin(h)
# Slightly different elbow angles, relaxed fingertips and a small head turn.
flex=smoothstep((.78-v[:,1])/.99)*smoothstep((abs(v[:,0])-2.25)/.46)
v[:,0]-=np.sign(x)*flex*(.17+.09*(v[:,2]-1))
turn=.115*smoothstep((v[:,1]-6.58)/.86)
x,z=v[:,0].copy(),v[:,2]-.66
v[:,0]=np.cos(turn)*x+np.sin(turn)*z
v[:,2]=.66+np.cos(turn)*z-np.sin(turn)*x
for _ in range(2):v,f=subdiv(v,f)
x,y,z=v.T.copy();X=abs(x)
front=smoothstep((z-.4)/.58)
pec=gauss(((X-.72)/.91)**2)*gauss(((y-4.99-.17*X)/.73)**2)
v[:,2]+=front*(.071*pec-.035*gauss((y-4.37-.13*X**2)/.095)*gauss((X-.69)/.83))
for h in [2.55,3.24,3.88]:
 v[:,2]+=.059*gauss((X-.39)/.35)*gauss((y-h+.11*X)/.32)*front
v[:,0]*=1+.018*gauss((y-5.1)/1.48)
# Relaxation of a stretched membrane with normal contact constraints.
# Narrow fingers and individual toes need much smaller offsets.
x,y,z=v.T;X=abs(x)
digits=np.maximum(smoothstep((-5.8-y)/.54),smoothstep((X-2.54)/.36)*smoothstep((2.3-y)/.8))
offset=(.032-.024*digits)[:,None]
n=normals(v,f);M=graph(f,len(v))
# The initial skin offset is the contact surface used by the browser solver.
lo=v+n*offset
hi=lo
# Closed hood from a smoothed distance field of the head
from scipy.ndimage import distance_transform_edt as edt,binary_fill_holes,gaussian_filter
from scipy.ndimage import map_coordinates,gaussian_filter1d
origin=np.array([-1.45,6.12,-1.5])
surface=np.zeros((118,160,160),bool)
p=v[(y>6.53)&(X<1.02)]
surface[tuple(np.round((p-origin)*40).astype(int).T)]=1
shell=binary_fill_holes(edt(~surface)<8)
shell[:,:20]=False
# Resample the collision shell with periodic rows from neck to crown.
field=gaussian_filter(edt(shell),2.15)
columns=128
angles=np.arange(columns)*2*np.pi/columns
levels=np.r_[np.linspace(6.86,8.98,54),8.98+.635*np.sin(np.linspace(0,np.pi/2,25)[1:])]
radii=[]
for level in levels:
 R=np.linspace(0,1.52,180)[None,:]
 sample=np.stack([np.sin(angles[:,None])*R,np.full((columns,180),level),.68+np.cos(angles[:,None])*R],2)
 D=map_coordinates(field,((sample-origin)*40).transpose(2,0,1),order=1)
 idx=np.max((D>5.65)*np.arange(180),axis=1)
 t=np.arange(columns)
 inner=D[t,idx]
 r=(idx+np.clip((inner-5.65)/np.maximum(.0001,inner-D[t,idx+1]),0,1))*1.52/179
 radii.append(r)
radii=gaussian_filter1d(radii,1.25,axis=1,mode='wrap')
radii=gaussian_filter1d(radii,1.0,axis=0)
# End the regular rings before the pole.
radii=radii[:-6];levels=levels[:-6]
head=np.stack([radii*np.sin(angles),np.broadcast_to(levels[:,None],radii.shape),.68+radii*np.cos(angles)],2).reshape(-1,3)
rows=np.arange(len(head)).reshape(-1,columns)
pole=len(head)
head=np.vstack([head,[0,9.59,.68]])
other=np.roll(rows,-1,axis=1)
hood=np.stack([rows[:-1],other[:-1],other[1:],rows[1:]],2).reshape(-1,4)
cap=np.full(columns,pole)
hood=np.vstack([hood,np.stack([rows[-1],other[-1],cap,cap],axis=1)])
# Tuck the lower hood inward under the neck band
head[:,[0,2]]+=(np.array([0,.42])-head[:,[0,2]])*.19*smoothstep((7.14-head[:,1:2])/.27)
def fabric_normals(q):
 # Average high-frequency nail detail over the fabric thickness
 w=normals(q,f)
 for _ in range(8):
  w+=.62*digits[:,None]*(M@w-w)
 return w/np.maximum(1e-7,np.linalg.norm(w,axis=1)[:,None])
a=np.column_stack([lo,fabric_normals(lo),hi,n,np.ones(len(v))])
norm=normals(head,hood)
b=np.column_stack([head,norm,head,norm,np.ones(len(head))])
g=f[y[f].min(1)<7.035]
g=np.vstack([g,hood+len(v)])
faces=np.vstack([g[:,[0,1,2]],g[:,[0,2,3]]])
ids,idx=np.unique(faces,return_inverse=True)
data=np.vstack([a,b])[ids]
# Multi-scale clearance in the outward hemisphere approximates occlusion.
from scipy.spatial import cKDTree
tree=cKDTree(data[:,:3])
for radius,weight in [(.09,.35),(.30,.27),(.76,.22)]:
 distance=tree.query(data[:,:3]+radius*data[:,3:6],eps=.18,workers=4,distance_upper_bound=radius)[0]
 data[:,12]-=weight*np.maximum(0,1-distance/radius)
# Studio light visibility, sampled over two rectangular diffusers.
# Orthographic depth samples include the arms, chin and inner thighs.
from scipy.ndimage import maximum_filter
def softbox(center,width,height):
 pts=data[:,:3]
 direction=np.array(center)/np.linalg.norm(center)
 side=np.cross(direction,[0.,1.,0.]);side/=np.linalg.norm(side)
 up=np.cross(side,direction)
 visibility=np.zeros(len(pts))
 for a in np.linspace(-width,width,6):
  for b in np.linspace(-height,height,5):
   l=direction+a*side+b*up;l/=np.linalg.norm(l)
   s=np.cross(l,[0.,1.,0.]);s/=np.linalg.norm(s)
   uv=np.rint((pts@np.stack([s,np.cross(s,l)]).T)*27).astype(int)
   uv-=uv.min(0)
   depth=np.full(uv.max(0)+1,-100.,np.float32)
   z=pts@l
   np.maximum.at(depth,tuple(uv.T),z)
   delta=maximum_filter(depth,3)[tuple(uv.T)]-z
   visibility+=1-smoothstep((delta-.13)/.28)
 return visibility/30
key=softbox([-.59,.84,.54],.42,.55)
fill=softbox([.91,.37,.18],.38,.75)
lights=np.column_stack([key,fill,np.ones((len(key),2))])
np.rint(lights*255).astype('uint8').tofile('public/light.bin')
with open('public/form.bin' ,'wb') as out:
 for r in [np.array([len(data),idx.size,np.sum(ids<len(v)),len(g)*6],'<u4'),data.astype('<f4'),idx.flatten().astype('<u4')]:r.tofile(out)
