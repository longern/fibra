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
a=.50*smoothstep((X-1.47+.18*(5-y))/.98)*smoothstep((X-1.56)/.56)*smoothstep((y-.1)/1.2)
v[:,0]=np.sign(x)*(2+(X-2)*np.cos(a)+(y-5.75)*np.sin(a))
v[:,1]=5.75+(y-5.75)*np.cos(a)-(X-2)*np.sin(a)
h=.54*smoothstep((X-2.1)/1.4)*smoothstep((y-.1)/1.2)
v[:,2]=.3+(z-.3)*np.cos(h)+(v[:,1]-4.9)*np.sin(h)
v[:,1]=4.9+(v[:,1]-4.9)*np.cos(h)-(z-.3)*np.sin(h)
for _ in range(2):v,f=subdiv(v,f)
x,y,z=v.T.copy();X=abs(x)
front=smoothstep((z-.4)/.58)
pec=gauss(((X-.72)/.91)**2)*gauss(((y-4.99-.17*X)/.73)**2)
v[:,2]+=front*(.071*pec-.085*gauss(x/.105)*gauss((y-5)/.67)-.035*gauss((y-4.37-.13*X**2)/.095)*gauss((X-.69)/.83))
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
from skimage.measure import marching_cubes
origin=np.array([-1.45,6.12,-1.5])
surface=np.zeros((118,160,160),bool)
p=v[(y>6.53)&(X<1.02)]
surface[tuple(np.round((p-origin)*40).astype(int).T)]=1
shell=binary_fill_holes(edt(~surface)<8)
shell[:,:20]=False
field=gaussian_filter(edt(shell),1.55)
head,tri,norm,_=marching_cubes(field,6.25)
head=head/40+origin
mask=head[tri,1].mean(1)>6.84
tri=tri[mask]
# Tuck the lower hood inward under the neck band
head[:,[0,2]]+=(np.array([0,.42])-head[:,[0,2]])*.19*smoothstep((7.14-head[:,1:2])/.27)
def fabric_normals(q):
 # Average high-frequency nail detail over the fabric thickness
 w=normals(q,f)
 for _ in range(8):
  w+=.62*digits[:,None]*(M@w-w)
 return w/np.maximum(1e-7,np.linalg.norm(w,axis=1)[:,None])
a=np.column_stack([lo,fabric_normals(lo),hi,n,np.ones(len(v))])
b=np.column_stack([head,norm,head,norm,np.ones(len(head))])
g=f[y[f].min(1)<7.035]
faces=np.vstack([g[:,[0,1,2]],g[:,[0,2,3]],tri+len(v)])
ids,idx=np.unique(faces,return_inverse=True)
data=np.vstack([a,b])[ids]
# Multi-scale clearance in the outward hemisphere approximates occlusion.
from scipy.spatial import cKDTree
tree=cKDTree(data[:,:3])
for radius,weight in [(.09,.35),(.30,.27),(.76,.22)]:
 distance=tree.query(data[:,:3]+radius*data[:,3:6],eps=.18,workers=4,distance_upper_bound=radius)[0]
 data[:,12]-=weight*np.maximum(0,1-distance/radius)
with open('public/form.bin' ,'wb') as out:
 for r in [np.array([len(data),idx.size,np.sum(ids<len(v)),len(g)*6],'<u4'),data.astype('<f4'),idx.flatten().astype('<u4')]:r.tofile(out)
