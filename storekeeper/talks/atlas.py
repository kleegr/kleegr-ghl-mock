# his mouth, every in-between worked out beforehand: rows = wide .. plain .. round, columns = shut .. open
import cv2,numpy as np,json
from scipy.interpolate import RBFInterpolator as RBF
D='/mnt/project-files/demo-system/character/five/pictures/'
N={'1':'1 rest, arms crossed','3':'3 mouth, talking','4':'4 mouth, EE','5':'5 mouth, OH','6':'6 mouth, AH'}
S=np.load('shapes.npz')
OUT=[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146]
INN=[78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95]
CH=[152,148,176,149,150,377,400,378,379,199,200,18,83,313,201,421,208,428]
NO=[2,97,326,98,327,164,167,393,205,425,36,266]
STILL=[33,263,133,362,168,6,197,195,5]
X0,Y0,X1,Y1=432,684,712,892        # the piece of his picture we carry
W,H=X1-X0,Y1-Y0; COLS,ROWS=9,5
def sim(a,b):
    M,_=cv2.estimateAffinePartial2D(a.astype(np.float32),b.astype(np.float32)); return M
P={};I={}
for k,n in N.items():
    im=cv2.imread(D+n+'.png').astype(np.float32); p=S['s'+k]
    M=sim(p[STILL],S['s1'][STILL]) if k!='1' else np.float32([[1,0,0],[0,1,0]])
    I[k]=cv2.warpAffine(im,M,(im.shape[1],im.shape[0]),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    P[k]=np.c_[p,np.ones(len(p))]@M.T
E=[(x,y) for x in np.linspace(X0-60,X1+60,7) for y in (Y0-70,Y1+70)]+[(x,y) for x in (X0-60,X1+60) for y in np.linspace(Y0-40,Y1+40,4)]
E=np.array(E,float); G=OUT+INN+CH+NO
gx,gy=np.meshgrid(np.arange(X0,X1,4),np.arange(Y0,Y1,4)); g=np.c_[gx.ravel(),gy.ravel()].astype(float)
def ctrl(k): return np.vstack([P[k][G],E])
def cell(w):
    w={k:v for k,v in w.items() if v>1e-3}; s=sum(w.values()); w={k:v/s for k,v in w.items()}
    T=sum(v*ctrl(k) for k,v in w.items()); parts={}
    for k in w:
        f=RBF(T+np.random.default_rng(0).normal(0,1e-3,T.shape),ctrl(k),kernel='thin_plate_spline',smoothing=.6)(g).astype(np.float32).reshape(*gx.shape,2)
        f=cv2.resize(f,(gx.shape[1]*4,gx.shape[0]*4),interpolation=cv2.INTER_LINEAR)[:H,:W]
        yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
        parts[k]=cv2.remap(I[k],f[...,0]-1.5*0,f[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    # inside the lips only the open pictures speak
    m=np.zeros((H,W),np.float32); q=(T[len(OUT):len(OUT)+len(INN)]-[X0,Y0]); cv2.fillPoly(m,[np.round(q*16).astype(np.int32)],1.0,cv2.LINE_AA,4)
    m=cv2.GaussianBlur(m,(0,0),1.1)[...,None]
    a=sum(w[k]*parts[k] for k in w); op={k:v for k,v in w.items() if k!='1'}
    if not op: return a,T
    so=sum(op.values()); b=sum(op[k]/so*parts[k] for k in op); r=min(1,so/.18)
    return a*(1-m*r)+b*m*r,T
def lerp(a,b,t): return {k:a.get(k,0)*(1-t)+b.get(k,0)*t for k in set(a)|set(b)}
def plain(o): return lerp({'1':1},{'3':1},o/.45) if o<.45 else lerp({'3':1},{'6':1},(o-.45)/.55)
def wide(o): return lerp({'1':1},{'4':1},min(1,o/.8)) if o<.8 else lerp({'4':1},{'4':.75,'6':.25},(o-.8)/.2)
def rnd(o): return lerp({'1':1},{'5':1},o)
rows=[lambda o:wide(o),lambda o:lerp(wide(o),plain(o),.5),plain,lambda o:lerp(rnd(o),plain(o),.5),rnd]
yy,xx=np.mgrid[0:H,0:W]; cx,cy=571-X0,776-Y0
r=(np.abs((xx-cx)/132)**2.6+np.abs((yy-cy)/np.where(yy<cy,88,114))**2.6)**(1/2.6)
MASK=np.clip((1-r)/.26,0,1); MASK=MASK*MASK*(3-2*MASK)
top=np.clip((yy-(694-Y0))/14,0,1); MASK*=top
if __name__=='__main__':
    A=np.zeros((ROWS*H,COLS*W,4),np.float32)
    for r_,f in enumerate(rows):
        for c in range(COLS):
            o=(c/(COLS-1))**1.15; im,_=cell(f(o)); A[r_*H:(r_+1)*H,c*W:(c+1)*W,:3]=im; A[r_*H:(r_+1)*H,c*W:(c+1)*W,3]=MASK*255
    np.save('atlas.npy',np.clip(A,0,255).astype(np.uint8)); cv2.imwrite('atlas.png',np.clip(A,0,255).astype(np.uint8))
    json.dump(dict(x0=X0,y0=Y0,w=W,h=H,cols=COLS,rows=ROWS),open('atlas.json','w'))
    v=np.clip(A[...,:3],0,255).astype(np.uint8); cv2.imwrite('/home/user/five/out/z.jpg',cv2.resize(v,None,fx=.78,fy=.78,interpolation=cv2.INTER_AREA))
