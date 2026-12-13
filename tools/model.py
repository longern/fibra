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
a=.536*arm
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
# Relax the forearms towards the hips by rotating about the elbows.
bend=(.152+.014*np.sign(x))*arm*smoothstep((4.02-v[:,1])/.92)
dx,dy=abs(v[:,0])-2.43,v[:,1]-3.6
v[:,0]=np.sign(x)*(2.43+dx*np.cos(bend)+dy*np.sin(bend))
v[:,1]=3.6+dy*np.cos(bend)-dx*np.sin(bend)
v[:,2]+=.32*arm*smoothstep((3.8-v[:,1])/2.7)
# Small shift of weight and outward rotation of the forward foot.
# Hip and ankle weights are zero on the hand meshes.
leg=smoothstep((.86-v[:,1])/1.17)*(1-smoothstep((X-2.0)/.56)*smoothstep((y-.05)/1.1))
left=leg*smoothstep(-v[:,0]/.55)
right=leg*smoothstep(v[:,0]/.55)
stride=smoothstep((.71-v[:,1])/6.65)
v[:,0]-=stride*(.59*left+.28*right)+.19*left*gauss((v[:,1]+2.65)/1.6)
v[:,2]+=stride*(.56*left-.33*right)
yaw=(.29*right-.12*left)*smoothstep((-v[:,1]-3.16)/2.59)
ankleX=np.where(v[:,0]<0,-2.36,1.50)
ankleZ=np.where(v[:,0]<0,.95,.06)
dx,dz=v[:,0]-ankleX,v[:,2]-ankleZ
v[:,0]=dx*np.cos(yaw)+dz*np.sin(yaw)+ankleX
v[:,2]=dz*np.cos(yaw)-dx*np.sin(yaw)+ankleZ
turn=.115*smoothstep((v[:,1]-6.58)/.86)
x,z=v[:,0].copy(),v[:,2]-.66
v[:,0]=np.cos(turn)*x+np.sin(turn)*z
v[:,2]=.66+np.cos(turn)*z-np.sin(turn)*x
for _ in range(2):v,f=subdiv(v,f)
x,y,z=v.T.copy();X=abs(x)
front=smoothstep((z-.4)/.58)
pec=gauss(((X-.72)/.91)**2)*gauss(((y-4.99-.17*X)/.73)**2)
v[:,2]+=front*.03*pec
# Keep the natural abdomen; avoid adding isolated muscle ridges.
v[:,0]*=1+.04*gauss((y-3.12)/1.3)*smoothstep((1.95-X)/.4)
v[:,0]*=1+.018*gauss((y-5.1)/1.48)
# Relaxation of a stretched membrane with normal contact constraints.
# Narrow fingers and individual toes need much smaller offsets.
# Average tiny isolated surface details where elastic spans the chest.
M=graph(f,len(v))
area=gauss(((abs(v[:,0])-.85)/.54)**2)*gauss(((v[:,1]-4.86)/.47)**2)*front
for _ in range(24):
 v[:,2]+=.68*area*(M@v[:,2]-v[:,2])
x,y,z=v.T;X=abs(x)
digits=np.maximum(smoothstep((-5.8-y)/.54),smoothstep((X-1.76)/.29)*smoothstep((2.3-y)/.8)*smoothstep((y+.7)/.55))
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
# Keep the coarse cage's connectivity for the 24 shadow passes. Indices
# still address the final, deformed cloth positions in the vertex buffer.
coarse=f.reshape(-1,16,4)[:,::4,0]
coarse=coarse[lo[coarse,1].max(1)<7.02]
rings=rows[::3,::4]
adj=np.roll(rings,-1,axis=1)
crown=np.full_like(rings[-1],pole)
cap=np.vstack([np.stack([rings[:-1],adj[:-1],adj[1:],rings[1:]],2).reshape(-1,4),
               np.stack([rings[-1],adj[-1],crown,crown],1)])
shadow=np.vstack([coarse,cap+len(v)])
shadow=np.vstack([shadow[:,[0,1,2]],shadow[:,[0,2,3]]])
shadow_ids=np.searchsorted(ids,shadow)
assert np.all(ids[shadow_ids]==shadow)
shadow_ids.astype('<u4').tofile('public/caster.bin')
with open('public/form.bin' ,'wb') as out:
 for r in [np.array([len(data),idx.size,np.sum(ids<len(v)),len(g)*6],'<u4'),data.astype('<f4'),idx.flatten().astype('<u4')]:r.tofile(out)
