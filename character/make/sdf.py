import numpy as np
from skimage.measure import marching_cubes
import fast_simplification
A=np.array
def V(*a): return A(a,dtype=np.float32)
def ln(p): return np.sqrt((p*p).sum(-1))
def rotm(rx=0,ry=0,rz=0):
    rx,ry,rz=np.radians([rx,ry,rz]); cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz)
    X=A([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Y=A([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Z=A([[cz,-sz,0],[sz,cz,0],[0,0,1]])
    return (Z@Y@X).astype(np.float32)
def ell(p,c,r,rot=None):
    q=p-V(*c)
    if rot is not None: q=q@rotm(*rot)
    r=V(*r); k0=ln(q/r); k1=ln(q/(r*r)); return k0*(k0-1)/np.maximum(k1,1e-6)
def sph(p,c,r): return ln(p-V(*c))-r
def cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb
    a=V(*a);b=V(*b);ab=b-a;h=np.clip(((p-a)@ab)/max(float(ab@ab),1e-9),0,1)
    return ln(p-a-h[...,None]*ab)-(ra+(rb-ra)*h)
def box(p,c,b,r,rot=None):
    q=p-V(*c)
    if rot is not None: q=q@rotm(*rot)
    q=np.abs(q)-(V(*b)-r); return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def tor(p,c,R,r,rot=None):
    q=p-V(*c)
    if rot is not None: q=q@rotm(*rot)
    return np.sqrt((np.sqrt(q[...,0]**2+q[...,1]**2)-R)**2+q[...,2]**2)-r
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def ss(a,b,k): return -su(-a,b,k)   # a minus b
def si(a,b,k): return -su(-a,-b,k)
def ev(f,pts,n=400000):
    return np.concatenate([f(pts[i:i+n]) for i in range(0,len(pts),n)])
def nrm(f,v,e=.0025):
    g=np.stack([ev(f,v+V(*(e*(j==i) for j in range(3))))-ev(f,v-V(*(e*(j==i) for j in range(3)))) for i in range(3)],-1); return g/np.maximum(ln(g)[:,None],1e-6)
def mesh(f,lo,hi,h,tris,everything=None,ao=1.):
    lo=A(lo,float);hi=A(hi,float);n=np.ceil((hi-lo)/h).astype(int)+1
    ax=[lo[i]+h*np.arange(n[i]) for i in range(3)]
    P=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3).astype(np.float32)
    d=ev(f,P).reshape(n)
    v,t,_,_=marching_cubes(d,0,spacing=(h,h,h)); v=(v+lo).astype(np.float32); t=t[:,::-1].astype(np.int32)
    # pull on the surface
    for _ in range(2): nn=nrm(f,v); v=v-nn*ev(f,v)[:,None]*.9
    if len(t)>tris: v,t=fast_simplification.simplify(v.astype(np.float32),t.astype(np.int32),target_count=tris); v=v.astype(np.float32)
    nn=nrm(f,v)
    # winding check
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); 
    if (fn*nn[t[:,0]]).sum(-1).mean()<0: t=t[:,::-1]
    g=everything or f; occ=np.zeros(len(v))
    for i,dd in enumerate((.03,.07,.13,.22)): occ+=np.clip(dd-ev(g,v+nn*dd),0,None)/dd*(.42,.32,.24,.18)[i]
    return dict(v=v,t=t,n=nn,ao=np.clip(1-ao*occ*.9,.12,1))
def save(path,parts):
    import json,struct
    out=b'';head={}
    for k,m in parts.items():
        lo=m['v'].min(0);sc=(m['v'].max(0)-lo).max() or 1
        q=np.round((m['v']-lo)/sc*65535).astype('<u2'); n=np.round(m['n']*127).astype('i1'); a=np.round(m['ao']*255).astype('u1')
        t=m['t'].astype('<u2'); assert len(q)<65536
        nv=len(q)
        head[k]=dict(lo=[round(float(x),5) for x in lo],s=round(float(sc),5),nv=nv,nt=len(t),o=len(out),c=m.get('c'))
        b=q.tobytes()+t.tobytes()+n.tobytes()+a.tobytes(); b+=b'\0'*(-len(b)%4); out+=b
    j=json.dumps(head,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
    open(path,'wb').write(struct.pack('<I',len(j))+j+out); print(path,len(out)//1024,'KB',{k:(m['nv'],m['nt']) for k,m in head.items()})
