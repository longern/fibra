"""Build a staggered knit lattice on the reference garment, in dm."""
import numpy as np
from scipy.spatial import cKDTree

pitch=.070
rng=np.random.default_rng(71)
path='public/form.bin'
n,m,*_=np.fromfile(path,'<u4',count=4).astype(int)
v=np.fromfile(path,'<f4',count=13*n,offset=16).reshape(-1,13)
faces=np.fromfile(path,'<u4',count=m,offset=16+52*n).reshape(-1,3)

def dot(a,b):
 return (a*b).sum(axis=-1)
def unit(v):
 return v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-10)

# Build a dense set of local tangent planes. Normal-aware queries keep
# opposite sides of a finger or web separate even at very small gaps.
a,b,c=v[faces,:3].transpose(1,0,2)
area=np.linalg.norm(np.cross(b-a,c-a),axis=1)*.5
count=1100000
f=faces[rng.choice(len(faces),count,p=area/area.sum())]
s,t=rng.random((2,count))
u=np.sqrt(s)
weight=np.stack((1-u,u*(1-t),u*t),axis=1)
samples=np.einsum('ij,ijk->ik',weight,v[f,:3])
normals=unit(np.einsum('ij,ijk->ik',weight,v[f,9:12]))
tree=cKDTree(samples)
def project(points,norm):
 _,idx=tree.query(points,k=5,workers=3)
 diff=points[:,None,:]-samples[idx]
 ns=normals[idx]
 score=dot(diff,diff)+(.45*pitch)**2*(1-dot(norm[:,None,:],ns))
 j=idx[np.arange(len(idx)),score.argmin(axis=1)]
 delta=points-samples[j]
 h=dot(delta,normals[j])
 return points-h[:,None]*normals[j],normals[j],np.linalg.norm(delta,axis=1)

# Warp runs along the arms, turns down the insteps and projects onto
# each tangent plane. Six directions at 60 degrees give offset rows.
def frame(points,norm):
 x,y,z=points.T
 foot=np.clip((-5.65-y)*1.65,0,1)
 arm=np.clip((np.abs(x)-1.62)*4,0,1)*np.clip(y+.35,0,1)*np.clip(5.65-y,0,1)
 axis=np.stack([np.zeros_like(y),1-.83*foot,-foot-.37*arm],axis=1)
 across=np.cross(axis,norm)
 pole=np.linalg.norm(across,axis=1)<.20
 across[pole]=np.cross([0,0,1],norm[pole])
 across=unit(across)
 return across,np.cross(norm,across)

# Seed entire fronts of hexagons, then fill the spaces between them.
angle=np.arange(6)*np.pi/3
seeds=np.array([[0,4.2,1.6],[0,3,-.4],[0,8.6,1.7],
                [2.6,1,1.6],[-2.6,1,1.6],[1.2,-2,1],[-1.4,-2,1]])
idx=tree.query(seeds)[1]
pos,N=samples[idx],normals[idx]
start=0
def embed(p,n):
 return np.hstack((p,.5*pitch*n))
def separated(p,n):
 # Reject competing neighbours in the front, keeping the earlier row.
 tree=cKDTree(embed(p,n))
 i,j=tree.query_pairs(.69*pitch,output_type='ndarray').T
 keep=np.ones(len(p),bool)
 keep[np.maximum(i,j)]=False
 return keep
while start<len(pos):
 a,b=frame(pos[start:],N[start:])
 d=a[:,None,:]*np.cos(angle)[None,:,None]+b[:,None,:]*np.sin(angle)[None,:,None]
 p,n,error=project((pos[start:,None,:]+pitch*d).reshape(-1,3),np.repeat(N[start:],6,axis=0))
 p,n=p[error<.44*pitch],n[error<.44*pitch]
 near=cKDTree(embed(pos,N)).query(embed(p,n))[0]
 p,n=p[near>.70*pitch],n[near>.70*pitch]
 mask=separated(p,n)
 start=len(pos)
 pos=np.vstack((pos,p[mask]))
 N=np.vstack((N,n[mask]))
print('front',len(pos),flush=True)
for _ in range(4):
 probe=rng.choice(count,100000,replace=False)
 p,n=samples[probe],normals[probe]
 distance=cKDTree(embed(pos,N)).query(embed(p,n),workers=3)[0]
 idx=np.argsort(-distance)
 idx=idx[distance[idx]>.755*pitch]
 keep=idx[separated(p[idx],n[idx])]
 pos=np.vstack((pos,p[keep]))
 N=np.vstack((N,n[keep]))

# Relax row joins in the tangent plane. The radial term prevents crowding
# and a small angular term aligns neighbouring rows with the local grain.
velocity=np.zeros_like(pos)
for it in range(132):
 i,j=cKDTree(pos).query_pairs(pitch*1.22,output_type='ndarray').T
 ok=dot(N[i],N[j])>.23
 i,j=i[ok],j[ok]
 delta=pos[j]-pos[i]
 r=np.linalg.norm(delta,axis=1)
 direction=delta/r[:,None]
 normal=unit(N[i]+N[j])
 a,b=frame((pos[i]+pos[j])*.5,normal)
 phi=np.arctan2(dot(direction,b),dot(direction,a))
 angle=np.sin(6*phi)/6
 fade=np.clip((1.22-r/pitch)*5,0,1)
 pull=r-1.22*pitch
 F=direction*pull[:,None]+np.cross(normal,direction)*(.12*pitch*(angle*fade)[:,None])
 shift=np.zeros_like(pos)
 np.add.at(shift,i,F)
 np.add.at(shift,j,-F)
 shift-=N*dot(shift,N)[:,None]
 velocity=.76*velocity+.119*shift
 velocity-=N*dot(velocity,N)[:,None]
 pos,N,_=project(pos+velocity,N)
 if it in [3,20,51,95,131]:
  print(it,len(pos),np.percentile(r,[0,2,25,50,75,98,100])*100,flush=True)

# Remove doubled junctions where two wavefronts meet on a sharp fold.
i,j=cKDTree(pos).query_pairs(.805*pitch,output_type='ndarray').T
overlap=dot(N[i],N[j])>.46
keep=np.ones(len(pos),bool)
keep[np.maximum(i,j)[overlap]]=False
pos,N=pos[keep],N[keep]

# Positions in 1/35 millimetre steps plus octahedral normals.
octa=N[:,:2]/np.abs(N).sum(axis=1,keepdims=True)
fold=N[:,2]<0
octa[fold]=(1-np.abs(octa[fold,::-1]))*np.where(octa[fold]<0,-1,1)
data=np.zeros((len(pos),8),dtype=np.uint8)
data[:,:6]=np.round((pos+[3.5,7,1])*3500).astype('<u2').view('u1')
data[:,6:]=np.round((octa+1)*127.5)
data.tofile('public/pores.bin')
