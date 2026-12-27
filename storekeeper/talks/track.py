# where his face is in every frame of a film: python3 track.py film.mp4 out.json [first last]
from lm import *
import json
from atlas import X0,Y0,X1,Y1,MASK
LOW=[2,97,326,164,167,393,205,425,36,266,50,280,187,411,207,427,214,434,192,416,135,364,169,394,150,379,149,378,176,400,148,377,152,199,200,18,83,313,201,421,208,428,61,291,0,17,57,287,43,273,202,422,212,432]
S=np.load('shapes.npz')['s1']
A0=np.array([571.,694]);B0=np.array([571.,880]);L0=np.array([447.,776]);R0=np.array([695.,776])
def bary(p,c):                      # his picture's point as a mix of the three corners
    M=np.array([[A0[0],B0[0],c[0]],[A0[1],B0[1],c[1]],[1,1,1]]); return np.linalg.solve(M,np.r_[p,1])
def rows(ix):
    Q=[]
    for i in ix:
        p=S[i]; left=p[0]<A0[0]; w=bary(p,L0 if left else R0); Q.append([w[0],w[1],w[2] if left else 0,0 if left else w[2]])
    return np.array(Q)
Q=rows(LOW); WT=np.array([1.0]*len(LOW))
def corners(p,jaw):                  # least squares: top, bottom, left, right of the piece
    w=WT.copy()
    if jaw>.03:                      # his own mouth is open there: leave lips and chin out
        for j,i in enumerate(LOW):
            if i in (0,17,18,83,313,201,421,200,199,61,291,57,287,43,273,202,422): w[j]=.12
    return np.linalg.lstsq(Q*w[:,None],p[LOW]*w[:,None],rcond=None)[0]
def smooth(a,s=1.2):
    from scipy.ndimage import gaussian_filter1d; return gaussian_filter1d(a,s,axis=0,mode='nearest')
def run(film,first=0,last=10**9,box=None):
    L=maker(); cap=cv2.VideoCapture(film); fps=cap.get(5); cap.set(1,first); C=[];J=[];Y=[];ok_=[];f=first
    last_box=box
    while f<last:
        ok,im=cap.read()
        if not ok: break
        r=find(L,im,last_box,3 if last_box else 1) or find(L,im,None,1) or find(L,im,(0,0,im.shape[1],im.shape[0]//2),2)
        if r:
            p,b,M=r; c=p.mean(0); s=(p.max(0)-p.min(0)).max()*1.0
            last_box=(int(max(0,c[0]-s)),int(max(0,c[1]-s)),int(min(im.shape[1],c[0]+s)),int(min(im.shape[0],c[1]+s)))
            C.append(corners(p,b['jawOpen'])); J.append(b['jawOpen']); Y.append(np.degrees(np.arctan2(M[0,2],M[2,2]))); ok_.append(1)
        else:
            C.append(C[-1] if C else np.zeros((4,2))); J.append(0); Y.append(99); ok_.append(0)
        f+=1
    return fps,np.array(C),np.array(J),np.array(Y),np.array(ok_)
if __name__=='__main__':
    a=sys.argv; fps,C,J,Y,K=run(a[1],int(a[3]) if len(a)>3 else 0,int(a[4]) if len(a)>4 else 10**9)
    json.dump(dict(fps=fps,first=int(a[3]) if len(a)>3 else 0,pts=smooth(C).round(2).reshape(len(C),8).tolist(),yaw=Y.round(1).tolist(),jaw=J.round(3).tolist(),ok=K.tolist()),open(a[2],'w'))
    print(len(C),'frames, found',K.sum(),'yaw',Y.min().round(),Y.max().round()); print('mouth shut stretches:',''.join('.' if j<.03 else 'O' for j in J[::12]))
