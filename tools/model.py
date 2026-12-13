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
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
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
# Below the armpit the arms of the unposed mesh are well clear of
# the torso. A shoulder falloff based only on lateral distance also
# rotates the greater trochanter and cuts a groove into the thigh.
arm=np.where(y>4.5,smoothstep((X-1.51)/.58),((X>2.3)&(y>1.5)).astype(float))
a=.536*arm
u=1.99+(X-1.99)*np.cos(a)+(y-5.89)*np.sin(a)
w=5.89+(y-5.89)*np.cos(a)-(X-1.99)*np.sin(a)
# Elbow centre in rotated coordinates, derived from the humeral axis.
h=(.60+.04*np.sign(x))*arm*smoothstep((4.27-w)/1.04)
v[:,0]=np.sign(x)*u
v[:,2]=.55+(z-.55)*np.cos(h)+(w-3.66)*np.sin(h)
v[:,1]=3.66+(w-3.66)*np.cos(h)-(z-.55)*np.sin(h)
# Slightly different elbow angles, relaxed fingertips and a small head turn.
flex=arm*smoothstep((.78-v[:,1])/.99)*smoothstep((abs(v[:,0])-2.25)/.46)
v[:,0]-=np.sign(x)*flex*(.17+.09*(v[:,2]-1))
# Relax the forearms towards the hips by rotating about the elbows.
bend=(.152+.014*np.sign(x))*arm*smoothstep((4.02-v[:,1])/.92)
dx,dy=abs(v[:,0])-2.43,v[:,1]-3.6
v[:,0]=np.sign(x)*(2.43+dx*np.cos(bend)+dy*np.sin(bend))
v[:,1]=3.6+dy*np.cos(bend)-dx*np.sin(bend)
v[:,2]+=.32*arm*smoothstep((3.8-v[:,1])/2.7)
# Relax the thumb towards the side of the index finger. Rotate the
# metacarpal as a unit and blend across the web, keeping the tips rigid.
xx,yy,zz=abs(v[:,0]),v[:,1],v[:,2]
thumb=arm*((yy>.61)&(yy<1.30)&(zz-xx>-.31))
hand_graph=graph(f,len(v))
for _ in range(7):
 thumb+=.7*(hand_graph@thumb-thumb)
a=(.225+.022*np.sign(v[:,0]))*thumb
dx,dy=xx-2.17,yy-1.31
v[:,0]=np.sign(v[:,0])*(2.17+dx*np.cos(a)-dy*np.sin(a))
v[:,1]=1.31+dx*np.sin(a)+dy*np.cos(a)
# Give the fingertips a small amount of passive flexion and relax
# the wrist towards the thigh instead of holding it in extension.
a=(.18-.04*np.sign(v[:,0]))*arm*smoothstep((1.9-v[:,1])/1.20)
dy,dz=v[:,1]-1.37,v[:,2]-1.34
v[:,1]=1.37+dy*np.cos(a)-dz*np.sin(a)
v[:,2]=1.34+dy*np.sin(a)+dz*np.cos(a)
# Small shift of weight and outward rotation of the forward foot.
# Hip and ankle weights are zero on the hand meshes.
footZ=v[:,2].copy()
leg=smoothstep((.86-v[:,1])/1.17)*(1-arm)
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
v=np.column_stack([v,arm,footZ])
for _ in range(2):v,f=subdiv(v,f)
arm=v[:,3].copy()
footZ=v[:,4].copy()
v=v[:,:3].copy()
x,y,z=v.T.copy();X=abs(x)
front=smoothstep((z-.4)/.58)
pec=gauss(((X-.72)/.91)**2)*gauss(((y-4.99-.17*X)/.73)**2)
v[:,2]+=front*.03*pec
# Keep the natural abdomen; avoid adding isolated muscle ridges.
v[:,0]*=1+.04*gauss((y-3.12)/1.3)*smoothstep((1.95-X)/.4)
v[:,0]*=1+.018*gauss((y-5.1)/1.48)
# Give the unisex base a broader lower pelvic support surface. Work in
# a diagonal sagittal frame to keep the opening between the legs clear.
along=(y-.98+z-.90)*np.sqrt(.5)
outward=(z-.90-y+.98)*np.sqrt(.5)
support=gauss((along-.17)/.58)*gauss(x/.54)*smoothstep((outward+.55)/.36)
support*=smoothstep((z-.25)/.48)*smoothstep((y-.34)/.48)
v[:,1]-=.145*support
v[:,2]+=.180*support
# Shape the paired gluteal volumes on the body before fitting the suit.
# Carry some of the mass down towards the upper hamstrings, preserving
# the cleft and leaving the anterior pelvis and the leg opening alone.
posterior=smoothstep((.18-z)/.54)*smoothstep((y-.26)/.61)
glutes=(gauss((x-.60)/.63)+gauss((x+.60)/.63))*posterior
belly=gauss((y-1.58-.18*(X-.6))/.79)
v[:,2]-=.102*glutes*belly
v[:,1]-=.046*glutes*gauss((y-1.24)/.65)
# Relaxation of a stretched membrane with normal contact constraints.
# Narrow fingers and individual toes need much smaller offsets.
# Average tiny isolated surface details where elastic spans the chest.
M=graph(f,len(v))
# Spread the digits using connectivity, then diffuse each displacement
# into the web along the mesh, without jumping across the gap.
def spread_digits(region,ends,axis,offsets):
 adj=M[region,:][:,region].tocsr()
 tips=np.flatnonzero(ends[region])
 count,labels=connected_components(adj[tips,:][:,tips],directed=False)
 assert count==len(offsets)
 centres=[axis[region[tips[labels==i]]].mean() for i in range(count)]
 rank=np.argsort(np.argsort(centres))
 spread=np.zeros(len(region))
 fixed=np.array(offsets)[rank[labels]]
 for _ in range(110):
  spread[tips]=fixed
  spread+=.66*(adj@spread-spread)
 for _ in range(12):
  spread+=.66*(adj@spread-spread)
 return spread
for side,angle in [(-1,-.12),(1,.29)]:
 foot=np.where((y<-5.75)&(side*x>0)&(footZ>1.26))[0]
 spread=spread_digits(foot,footZ>1.76,side*x,[-.052,-.026,0,.026,.052])
 v[foot,0]+=side*np.cos(angle)*spread
 v[foot,2]-=side*np.sin(angle)*spread
 # At this level only the little finger is separate from the palm.
 hand=np.where((arm>.9)&(side*x>0)&(y<1.1))[0]
 v[hand,2]+=spread_digits(hand,y<.49,z,[-.026,0])
# Fair the lumbar transition and the outer hip on the contact mesh.
lumbar=gauss((y-3.10)/.55)*smoothstep((1.54-X)/.44)
hip=gauss((y-1.34)/.87)*gauss((X-1.06)/.48)
fair=posterior*np.maximum(lumbar,hip)
for _ in range(19):
 v[:,2]+=.57*fair*(M@v[:,2]-v[:,2])
area=gauss(((abs(v[:,0])-.85)/.54)**2)*gauss(((v[:,1]-4.86)/.47)**2)*front
for _ in range(24):
 v[:,2]+=.68*area*(M@v[:,2]-v[:,2])
x,y,z=v.T;X=abs(x)
digits=np.maximum(smoothstep((-5.8-y)/.54),arm*smoothstep((2.3-y)/.8)*smoothstep((y+.7)/.55))
# Distribute the very short edges of the nail beds and pelvic saddle
# over the surrounding contact mesh before adding cloth thickness.
saddle=gauss(x/.22)*gauss((y-.94)/.29)*gauss((z-.37)/.54)
tip=digits*np.maximum(smoothstep((.38-y)/.47),smoothstep((.95-y)/.37)*smoothstep((z-1.71)/.28))
seat=gauss(x/.30)*gauss((y-1.70)/.85)*smoothstep((.12-z)/.26)
axilla=gauss((abs(x)-1.67)/.24)*gauss((y-5.46)/.43)
blend=np.maximum.reduce([saddle,tip,axilla,seat])[:,None]
for _ in range(20):
 v+=.52*blend*(M@v-v)
offset=(.032-.024*digits+.011*tip)[:,None]
n=normals(v,f);M=graph(f,len(v))
# The initial skin offset is the contact surface used by the browser solver.
offset_normal=n.copy()
for _ in range(5):
 offset_normal+=.6*blend*(M@offset_normal-offset_normal)
# In a narrow fold, limit the shell offset to a fraction of the distance
# to the local medial axis. The tangent ball must not hit the opposite
# wall of a finger web or the armpit. Average the bound over neighbours.
bound=offset[:,0].copy()
for fold in [(arm>.99)&(y<.9), (y<-5.8)&(footZ>1.35), axilla>.05]:
 ids=np.flatnonzero(fold)
 search=2*bound[ids].max()/.67
 pairs=cKDTree(v[ids]).query_pairs(search,output_type='ndarray')
 for block in range(0,len(pairs),100000):
  p,q=ids[pairs[block:block+100000]].T
  for i,j in [(p,q),(q,p)]:
   delta=v[j]-v[i]
   dot=np.sum(delta*offset_normal[i],axis=1)
   radius=np.sum(delta*delta,axis=1)/(2*np.maximum(1e-9,dot))
   np.minimum.at(bound,i,.67*radius)
for _ in range(6):bound=np.minimum(bound,M@bound)
for _ in range(5):bound+=.4*(M@bound-bound)
offset[:,0]=np.minimum(offset[:,0],bound)
lo=v+offset_normal*offset
# Even the inflated contact envelope at the nail folds and in the
# axilla where a direct offset can locally intersect its neighbours.
for _ in range(12):
 lo+=.5*blend*(M@lo-lo)
# Set both heel and forefoot on the studio floor, preserving the arch.
for side in (-1,1):
 sole=(side*lo[:,0]>0)&(lo[:,1]<-6.25)
 heel=lo[sole&(footZ<.50),1].min()
 ball=lo[sole&(footZ>1.05),1].min()
 base=heel+(ball-heel)*smoothstep((footZ[sole]-.50)/.55)
 lo[sole,1]+=(-6.75-base)*smoothstep((-6.25-lo[sole,1])/.42)
n=normals(lo,f)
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
# Preserve the support of the bridge, brow and cheekbones beneath a
# single opaque hood. These are collider dimensions, before relaxation.
H=levels[:,None]
A=angles[None,:]-.115
U=np.sin(A)*radii
face=smoothstep((np.cos(A)-.42)/.33)
nasal=.082*gauss(U/.147)*gauss((H-8.05)/.148)+.035*gauss(U/.13)*gauss((H-8.25)/.255)
brow=.050*gauss((H-8.46)/.1)*gauss((abs(U)-.285)/.21)
cheek=.049*gauss((H-8.03)/.22)*gauss((abs(U)-.39)/.19)
jaw=.052*gauss((H-7.55)/.235)*gauss((abs(U)-.46)/.195)
radii+=face*(nasal+brow+cheek+jaw-.048*gauss((H-7.78)/.175)*gauss(U/.33))
head=np.stack([radii*np.sin(angles),np.broadcast_to(levels[:,None],radii.shape),.68+radii*np.cos(angles)],2).reshape(-1,3)
rows=np.arange(len(head)).reshape(-1,columns)
pole=len(head)
head=np.vstack([head,[0,9.59,.68]])
other=np.roll(rows,-1,axis=1)
hood=np.stack([rows[:-1],other[:-1],other[1:],rows[1:]],2).reshape(-1,4)
cap=np.full(columns,pole)
hood=np.vstack([hood,np.stack([rows[-1],other[-1],cap,cap],axis=1)])
# Cut the opening down to the hollow at centre front and rise gently
# to the shoulder and nape. Walk the actual free edges in winding order.
def neckline(phi):
 c=np.cos(phi)
 return 6.956-.255*c-.225*c*c
def polar(P):
 return np.arctan2(P[:,0],P[:,2]-.395),np.hypot(P[:,0],P[:,2]-.395)
angle,radius=polar(lo)
distance=lo[:,1]-neckline(angle)
body=f[distance[f].min(1)<-.02]
edges=np.stack([body,np.roll(body,-1,1)],2).reshape(-1,2)
_,first,counts=np.unique(np.sort(edges,axis=1),axis=0,return_index=True,return_counts=True)
rim=edges[first[counts==1]]
# Reverse the body boundary to get the order for the new strip.
successor={b:a for a,b in rim}
loop=[rim[0,0]]
for _ in range(len(rim)-1):loop.append(successor[loop[-1]])
assert successor[loop[-1]]==loop[0] and len(set(loop))==len(rim)
loop=np.array(loop)
phi=np.unwrap(angle[loop])
assert phi[-1]>phi[0]
phi=gaussian_filter1d(phi-np.arange(len(loop))*2*np.pi/len(loop),2,mode='wrap')+np.arange(len(loop))*2*np.pi/len(loop)
phi%=2*np.pi
offset=np.argmin(phi)
phi,loop=np.roll(phi,-offset),np.roll(loop,-offset)
assert np.all(np.diff(phi)>0)
# A stair-step in the uncut grid sometimes puts three corners of a
# quad on the rim. Pick the other diagonal before straightening the
# cut, to avoid a paper-thin triangle along the binding.
rimCorners=np.isin(body,loop)
turn=rimCorners[:,0]&rimCorners[:,2]&(rimCorners[:,1]|rimCorners[:,3])
body[turn]=np.roll(body[turn],1,axis=1)
# Shape the shared rim on the neck surface, with a small transition
# region below it to absorb the varying edge lengths of the old quads.
region=(lo[:,1]>6.1)&(lo[:,1]<7.26)&(radius<1.52)
points=np.stack([.7*np.sin(angle),.7*np.cos(angle),lo[:,1]],1)[region]
tree=cKDTree(points)
def section(a,y):
 sample=np.stack([.7*np.sin(a),.7*np.cos(a),y],-1)
 dist,ix=tree.query(sample,k=26)
 weights=np.exp(-(dist/.054)**2)
 return (radius[region][ix]*weights).sum(-1)/weights.sum(-1)
r=section(phi,neckline(phi))
lo[loop]=np.stack([np.sin(phi)*r,neckline(phi),.395+np.cos(phi)*r],1)

# Start the four hood pieces on the curved opening. Interpolate through
# the neck surface to the original head rings, with no overlapping shells.
capRows=head[:-1].reshape(-1,columns,3)
end=18
fraction=(np.arange(end)+1)[:,None]/(end+1)
topPhi,_=polar(capRows[end])
alpha=angles+fraction*np.angle(np.exp(1j*(topPhi-angles)))
# Offset the gore ends from the sleeve joins, easing into four even
# quadrants over the jaw. The crown keeps the original cell spacing.
alpha-=.135*np.sin(2*angles)*(1-fraction)**2
Y=neckline(alpha)*(1-fraction)+levels[end]*fraction
neckRadius=section(alpha,np.minimum(Y,7.18))
old=[]
for ring in capRows[:end+1]:
 theta,rad=polar(ring)
 old.append(np.interp(alpha,theta,rad,period=2*np.pi))
row=np.clip((Y-levels[0])/(levels[1]-levels[0]),0,end-.001)
ix=np.floor(row).astype(int)
h,c=np.indices(ix.shape)
shellRadius=(1-row+ix)*np.stack(old)[ix,h,c]+(row-ix)*np.stack(old)[ix+1,h,c]
R=neckRadius+(shellRadius-neckRadius)*smoothstep((Y-7.045)/.21)
R=gaussian_filter1d(R,.88,axis=1,mode='wrap')
capRows[:end]=np.stack([R*np.sin(alpha),Y,.395+R*np.cos(alpha)],2)
# Stitch rings of different densities without duplicating any edge.
# The fourth index repeats the last vertex for triangular end cells.
def sew(L,P,U,Q):
 strip=[]
 i=j=-1
 while i+1<len(L) or j+1<len(U):
  if j+1==len(U) or (i+1<len(L) and P[i+1]<Q[j+1]):
   strip.append([L[i],L[i+1],U[j],U[j]])
   i+=1
  else:
   strip.append([L[i],U[j+1],U[j],U[j]])
   j+=1
 return np.asarray(strip)
strip=sew(loop,phi,rows[0]+len(v),alpha[0])
g=np.vstack([body,strip,hood+len(v)])
# Fair the join while keeping the seam on its cutting line.
shell=np.vstack([lo,head])
join=graph(g,len(shell))
band=np.abs(distance)
blend=smoothstep((.20-band)/.16)
blend[loop]=0
blend=np.r_[blend,np.zeros(len(head))]
for _ in range(7):shell+=.48*blend[:,None]*(join@shell-shell)
lo=shell[:len(v)]
n=normals(shell,g)
hi=lo
def fabric_normals():
 # Average high-frequency nail detail over the fabric thickness
 w=n[:len(v)].copy()
 for _ in range(8):
  w+=.62*digits[:,None]*(M@w-w)
 return w/np.maximum(1e-7,np.linalg.norm(w,axis=1)[:,None])
a=np.column_stack([lo,fabric_normals(),hi,n[:len(v)],np.ones(len(v))])
norm=n[len(v):]
b=np.column_stack([head,norm,head,norm,np.ones(len(head))])
faces=np.vstack([g[:,[0,1,2]],g[:,[0,2,3]]])
ids,idx=np.unique(faces,return_inverse=True)
data=np.vstack([a,b])[ids]
# Multi-scale clearance in the outward hemisphere approximates occlusion.
tree=cKDTree(data[:,:3])
for radius,weight in [(.09,.35),(.30,.27),(.76,.22)]:
 clearance=tree.query(data[:,:3]+radius*data[:,3:6],eps=.18,workers=4,distance_upper_bound=radius)[0]
 data[:,12]-=weight*np.maximum(0,1-clearance/radius)
# Keep the coarse cage's connectivity for the 24 shadow passes. Indices
# still address the final, deformed cloth positions in the vertex buffer.
coarse=f.reshape(-1,16,4)[:,::4,0]
below=(distance[f].reshape(-1,16,4).max((1,2))<-.02)&(lo[f,1].reshape(-1,16,4).max((1,2))<6.20)
coarse=coarse[below]
yoke=body[~np.repeat(below,16)[distance[f].min(1)<-.02]]
rings=rows[3::3,::4]
adj=np.roll(rings,-1,axis=1)
crown=np.full_like(rings[-1],pole)
cap=np.vstack([np.stack([rings[:-1],adj[:-1],adj[1:],rings[1:]],2).reshape(-1,4),
               np.stack([rings[-1],adj[-1],crown,crown],1)])
joinProxy=sew(rows[2]+len(v),alpha[2],rings[0]+len(v),alpha[3,::4])
shadow=np.vstack([coarse,yoke,strip,hood[:columns*2]+len(v),joinProxy,cap+len(v)])
shadow=np.vstack([shadow[:,[0,1,2]],shadow[:,[0,2,3]]])
shadow_ids=np.searchsorted(ids,shadow)
assert np.all(ids[shadow_ids]==shadow)
shadow_ids.astype('<u4').tofile('public/caster.bin')
with open('public/form.bin' ,'wb') as out:
 for r in [np.array([len(data),idx.size,np.sum(ids<len(v)),len(g)*6],'<u4'),data.astype('<f4'),idx.flatten().astype('<u4')]:r.tofile(out)
