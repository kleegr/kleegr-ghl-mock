# paints his mouth pictures in the light of one film: python3 prep.py film.mp4 track.json outname
from track import *
from atlas import W,H,COLS,ROWS
def warp(cell,C,shape):              # the two halves, as the page draws them
    out=np.zeros((shape[0],shape[1],4),np.float32); cx=A0[0]-X0
    for c0,ci,x0,x1 in ((L0,2,0,cx+1),(R0,3,cx,W)):
        s=np.float32([A0-[X0,Y0],B0-[X0,Y0],c0-[X0,Y0]]); d=np.float32([C[0],C[1],C[ci]])
        M=cv2.getAffineTransform(s,d); k=cell.copy(); xs=np.arange(W); k[:, (xs<x0)|(xs>=x1)]=0
        w=cv2.warpAffine(k,M,(shape[1],shape[0]),flags=cv2.INTER_AREA); m=out[...,3:]==0; out=np.where(m,w,out)
    return out
if __name__=='__main__':
    film,tr,name=sys.argv[1:4]; T=json.load(open(tr)); A=np.load('atlas.npy').astype(np.float32); c0=A[:H,:W].copy()
    pts=np.array(T['pts']).reshape(-1,4,2); J=np.array(T['jaw']); Y=np.array(T['yaw']); ok=np.array(T['ok'])
    ex=set(); 
    if len(sys.argv)>4: a0,b0=map(int,sys.argv[4].split('-')); ex=set(range(a0,b0+1))
    good=np.where(np.array([i not in ex for i in range(len(J))])&(J<.03)&(np.abs(Y-np.median(Y))<22)&(ok==1))[0]; pick=good[np.linspace(0,len(good)-1,14).astype(int)]
    cap=cv2.VideoCapture(film); a=[];b=[];sh=[]
    sc0=np.linalg.norm(pts[pick,3]-pts[pick,2],axis=1).mean()/np.linalg.norm(R0-L0); k=c0.copy(); k[...,:3]=cv2.GaussianBlur(k[...,:3],(0,0),max(.01,.45*(1/sc0-1)+.01)); k[...,:3]*=k[...,3:]/255
    for f in pick:
        cap.set(1,T['first']+int(f)); _,im=cap.read(); w=warp(k,pts[f],im.shape); al=w[...,3]/255; m=al>.9
        q=w[...,:3]/np.maximum(al,.01)[...,None]; a.append(q[m]); b.append(im[m].astype(np.float32)); 
        g=lambda z:cv2.Laplacian(cv2.cvtColor(np.clip(z,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32),cv2.CV_32F)[m].std(); sh.append((g(q),g(im)))
    a=np.vstack(a); b=np.vstack(b)
    # two anchors, his beard and his skin: the film's dark and bright halves, channel by channel (teeth and shine left out)
    def halves(q):
        y=q@np.array([.114,.587,.299]); h=np.histogram(y,256,(0,256))[0].astype(float); p=h/h.sum(); w=np.cumsum(p); m=np.cumsum(p*np.arange(256)); v=(m[-1]*w-m)**2/np.maximum(w*(1-w),1e-6); k=v.argmax(); d,l=q[y<k],q[y>=k]; yl=l@np.array([.114,.587,.299]); lo,hi=np.percentile(yl,[35,80]); return np.median(d,0),l[(yl>lo)&(yl<hi)].mean(0)
    da,la=halves(a); db,lb=halves(b); lut=np.zeros((3,256),np.float32); x=np.arange(256)
    for ch in range(3):
        g=(lb[ch]-db[ch])/max(1,la[ch]-da[ch]); y=db[ch]+(x-da[ch])*g; top=lb[ch]; y=np.where(y>top,top+(y-top)*min(1,(250-top)/max(1,(255-la[ch])*g)),y); y=np.where(x<da[ch],db[ch]*x/max(1,da[ch]),y); lut[ch]=np.clip(y,0,255)
    print('beard',da.round(),db.round(),'skin',la.round(),lb.round())
    r=np.mean([x[0]/x[1] for x in sh]); B=A.copy()
    for ch in range(3): B[...,ch]=np.interp(A[...,ch],np.arange(256),lut[ch])
    scale=np.linalg.norm(pts[pick,3]-pts[pick,2],axis=1).mean()/np.linalg.norm(R0-L0)
    sig=.25*(1/scale-1)+max(0,(r-1))*.35/scale
    if sig>.15:
        for i in range(ROWS):
            for j in range(COLS): c=B[i*H:(i+1)*H,j*W:(j+1)*W,:3]; c[:]=cv2.GaussianBlur(c.copy(),(0,0),min(sig,2.2))
    f=min(1,scale*2.0); f=max(f,.35)
    small=np.zeros((ROWS*round(H*f),COLS*round(W*f),4),np.uint8); w,h=round(W*f),round(H*f)
    for i in range(ROWS):
        for j in range(COLS): small[i*h:(i+1)*h,j*w:(j+1)*w]=np.clip(cv2.resize(B[i*H:(i+1)*H,j*W:(j+1)*W],(w,h),interpolation=cv2.INTER_AREA),0,255)
    cv2.imwrite(name+'.webp',small,[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite(name+'.png',small)
    s=lambda p:[round(float(v),2) for v in (p-[X0,Y0])*[w/W,h/H]]
    json.dump(dict(fps=T['fps'],w=w,h=h,cols=COLS,rows=ROWS,top=s(A0),bottom=s(B0),left=s(L0),right=s(R0),pts=[[round(v,1) for v in p] for p in T['pts']],ok=[int(o and abs(y)<42 and i not in ex) for i,(o,y) in enumerate(zip(T['ok'],T['yaw']))]),open(name+'.json','w'),separators=(',',':'))
    print('scale',round(scale,3),'sharper than film by',round(r,2),'blur',round(sig,2),'cell',w,h); import os; print(os.path.getsize(name+'.webp')//1024,'KB pictures',os.path.getsize(name+'.json')//1024,'KB places')
