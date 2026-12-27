"""Draws people who don't exist, to try the camera's eyes with: a head in three dimensions, with or without a hat, a beard, glasses, long hair, small like a child, turned any way, in any light.
python3 heads.py OUT  ->  OUT/<who>_<yaw>.npy, four channels (color and where he is), 320 high. Only numpy."""
import numpy as np, sys, os
def n(v): return v/np.maximum(1e-6,np.linalg.norm(v,axis=-1,keepdims=True))
def ell(p,c,r): r=np.array(r); q=(p-np.array(c))/r; k=np.linalg.norm(q,axis=-1); return (k-1)*r.min()
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def cyl(p,c,r,h): q=p-np.array(c); d=np.hypot(q[...,0],q[...,2]*.86)-r; e=np.abs(q[...,1])-h; return np.minimum(np.maximum(d,e),0)+np.hypot(np.maximum(d,0),np.maximum(e,0))
def scene(p,w):
    """x to his left, y up, z to us. The head is about 2 high."""
    ax=p.copy(); ax[...,0]=np.abs(p[...,0])
    f=smin(ell(p,(0,.18,-.1),(.74,.86,.86)),ell(p,(0,-.42,.12),(.52,.56,.62)),.25)
    f=smin(f,ell(p,(0,-.86,.42),(.2,.15,.18)),.15)                                     # chin
    f=smin(f,ell(ax,(.3,.22,.68),(.24,.07,.12)),.1)                                    # brow
    f=-smin(-f,ell(ax,(.28,.04,.92),(.17,.11,.16)),.1)                                 # sockets
    nose=smin(ell(p,(0,-.02,.8),(.075,.24,.12)),ell(p,(0,-.2,.92),(.11,.09,.12)),.08); nose=smin(nose,ell(ax,(.09,-.23,.84),(.06,.06,.08)),.05); f=smin(f,nose,.06)
    f=smin(f,ell(ax,(.4,-.2,.48),(.2,.18,.2)),.15)                                     # cheeks
    parts=[(f,0)]
    parts.append((ell(ax,(.27,.035,.69),(.125,.105,.12)),1))                             # eyes
    parts.append((ell(ax,(.76,.02,-.05),(.09,.2,.14)),0))                                # ears
    lips=smin(ell(p,(0,-.47,.73),(.2,.045,.07)),ell(p,(0,-.545,.72),(.17,.05,.07)),.02); parts.append((lips,2))
    parts.append((ell(ax,(.28,.22,.77),(.19,.032,.07)),3))                               # brows
    if w.get('beard'): parts.append((np.maximum(smin(ell(p,(0,-.82,.36),(.5,.5+.25*w['beard'],.42)),ell(ax,(.52,-.42,.2),(.16,.42,.32)),.12),-ell(p,(0,-.49,.95),(.23,.09,.3))),3)); parts.append((ell(ax,(.14,-.365,.78),(.15,.045,.06)),3))
    if w.get('hair')!='none': parts.append((np.maximum(ell(p,(0,.3,-.18),(.82,.9,.88)),-(np.maximum(p[...,2]-.18-.25*(p[...,1]<.62),-(.75-p[...,1]))) if False else np.maximum(ell(p,(0,.3,-.18),(.82,.92,.9)), np.minimum(p[...,2]-.12, .72-p[...,1]))),3))
    if w.get('hair')=='long': parts.append((np.maximum(ell(p,(0,-.35,-.25),(.98,1.35,.62)),p[...,2]-.22),3))
    if w.get('hat'): parts.append((cyl(p,(0,.66,-.05),1.32,.03),4)); parts.append((cyl(p,(0,1.05,-.05),.84,.4),4))
    if w.get('glasses'): q=ax-np.array((.29,.04,.86)); r=np.hypot(q[...,0],q[...,1]*1.2); parts.append((np.hypot(r-.19,q[...,2])-.022,5)); parts.append((np.hypot(np.hypot(p[...,1]-.08,p[...,2]-.9),np.maximum(np.abs(p[...,0])-.1,0))-.02,5))
    parts.append((smin(ell(p,(0,-1.2,-.12),(.42,.6,.42)),1e3,.1) if False else ell(p,(0,-1.15,-.1),(.4,.6,.42)),0)); parts.append((ell(p,(0,-2.55,-.25),(1.75,1.12,.72)),6)); parts.append((ell(p,(0,-1.75,.18),(.3,.62,.32)),7))
    d=np.stack([a for a,_ in parts],-1); i=d.argmin(-1); return np.take_along_axis(d,i[...,None],-1)[...,0],np.array([b for _,b in parts])[i]
def draw(w,yaw,H=320,light=(.35,.75,.8),amb=.42):
    W=int(H*.92); y,x=np.mgrid[0:H,0:W]; s=4.6/H; o=np.stack([(x-W/2)*s,1.55-y*s,np.full(x.shape,4.)],-1); a=np.radians(yaw); c,k=np.cos(a),np.sin(a); R=np.array([[c,0,-k],[0,1,0],[k,0,c]]); o=o@R.T; d=np.array([0,0,-1.])@R.T
    t=np.zeros(x.shape); hit=np.zeros(x.shape,bool)
    for _ in range(56): p=o+d*t[...,None]; g,_i=scene(p,w); t=np.where(hit,t,t+g*.85); hit|=g<.004
    p=o+d*t[...,None]; g,m=scene(p,w); on=(g<.02)&(t<8); e=.004; N=n(np.stack([scene(p+np.eye(3)[j]*e,w)[0]-scene(p-np.eye(3)[j]*e,w)[0] for j in range(3)],-1)); L=n(np.array(light))@R.T
    dif=np.clip((N*L).sum(-1),0,1); sky=.5+.5*N[...,1]; skin=np.array(w.get('skin',(224,178,150)))/255; hair=np.array(w.get('hairs',(48,36,30)))/255
    ax=np.abs(p[...,0]); eye=np.where((np.hypot(ax-.27,p[...,1]-.035)<.055)[...,None],np.array([.12,.09,.08]),np.array([.93,.92,.9])); lid=(p[...,1]>.095)[...,None]
    pal={0:skin,2:skin*np.array([.86,.6,.6]),3:hair,4:np.array([.06,.06,.07]),5:np.array([.1,.1,.1]),6:np.array(w.get('coat',(28,30,38)))/255,7:np.array([.93,.93,.95])}
    C=np.zeros(x.shape+(3,)); 
    for k_,v in pal.items(): C=np.where((m==k_)[...,None],v,C)
    C=np.where((m==1)[...,None],np.where(lid,skin*.8,eye),C); C=C*(amb*sky+(1.05-amb)*dif)[...,None]*1.15; C=np.clip(C,0,1)**.85
    return np.dstack([np.clip(C*255,0,255),on*255]).astype(np.uint8)
WHO={'plain':{},'hat':dict(hat=1,beard=1),'graybeard':dict(hat=1,beard=1.4,hairs=(190,188,184),glasses=1),'woman':dict(hair='long',hairs=(92,58,36),coat=(90,40,60),skin=(232,190,165)),'dark':dict(skin=(120,80,60),hairs=(20,18,18)),'glasses':dict(glasses=1,beard=.4),'boy':dict(skin=(236,196,172),hairs=(120,84,50),coat=(60,90,140))}
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True); only=sys.argv[2:] or list(WHO)
    for k in only:
        for y in (0,25,50,75,90,180): np.save(f'{out}/{k}_{y}.npy',draw(WHO[k],y))
