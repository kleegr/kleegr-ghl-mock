from sdf import *
HY=.92; R=.62
def ball(p): return ell(p,(0,HY,0),(R,R*.965,R*.97))
def band(p):
    q=p-V(0,HY,-.03); r=np.sqrt(q[...,0]**2+q[...,1]**2); d=np.maximum(np.abs(r-(R+.045))-.020,np.abs(q[...,2])-.050); d=su(d,d,.01)
    b=np.stack([np.abs(r-(R+.045))-.010,np.abs(q[...,2])-.040],-1); d=ln(np.maximum(b,0))+np.minimum(b.max(-1),0)-.012
    return si(d,-(q[...,1]-.02),.01)
def cyl(p,c,r,h,rd):
    q=p-V(*c); a=np.sqrt(q[...,1]**2+q[...,2]**2)-r+rd; b=np.abs(q[...,0])-h+rd; s=np.stack([a,b],-1); return ln(np.maximum(s,0))+np.minimum(s.max(-1),0)-rd
def cups(p): return np.minimum(cyl(p,(R+.03,HY+.0,-.03),.165,.055,.03),cyl(p,(-R-.03,HY+.0,-.03),.165,.055,.03))
def pads(p): return np.minimum(cyl(p,(R-.03,HY+.0,-.03),.150,.05,.035),cyl(p,(-R+.03,HY+.0,-.03),.150,.05,.035))
def ring(p): return np.minimum(tor(p,(R+.083,HY,-.03),.095,.012,(0,90,0)),tor(p,(-R-.083,HY,-.03),.095,.012,(0,90,0)))
def boom(p):
    P=[(R+.05,HY-.08,.04),(R+.02,HY-.27,.24),(.44,HY-.375,.44),(.31,HY-.375,.565)]; d=None
    for a,b in zip(P[:-1],P[1:]):
        c=cap(p,a,b,.013); d=c if d is None else su(d,c,.03)
    return d
def mic(p): return ell(p,(.285,HY-.372,.585),(.052,.036,.036),(0,38,0))
def bow(p):
    q=p.copy(); d=None
    for s in(-1,1):
        x=q[...,0]*s; w=.030+.30*x; body=np.stack([np.abs(x-.095)-.075,np.abs(q[...,1])-np.clip(w,.02,.09),np.abs(q[...,2]-.01)-np.clip(.018+.12*x,.0,.036)],-1); e=ln(np.maximum(body,0))+np.minimum(body.max(-1),0)-.018
        e=e+.010*np.exp(-(q[...,1]/.012)**2)*np.clip((x-.02)/.05,0,1)*np.clip((.15-x)/.08,0,1); d=e if d is None else np.minimum(d,e)
    return su(d,box(q,(0,0,.016),(.030,.036,.036),.018),.008)
def upper(p):
    d=ell(p,(0,.075,.07),(.120,.105,.195)); d=su(d,ell(p,(0,.13,-.03),(.105,.12,.115)),.05); return ss(si(d,-(p[...,1]-.05),.012),ell(p,(0,.26,-.03),(.068,.06,.072)),.02)
def rub(p): d=ell(p,(0,.035,.065),(.137,.10,.215)); return si(d,np.abs(p[...,1]-.030)-.030,.012)
def brow(p):
    a=p[...,0]; return cap(p-np.stack([0*a,-1.5*a*a,-.75*a*a],-1),(-.080,0,0),(.080,0,0),.026,.022)
def toe(p): return si(ell(p,(0,.062,.100),(.118,.090,.172)),-(p[...,2]-.165+p[...,1]*.3),.012)
def lace(p):
    d=None
    for i in range(3): 
        c=cap(p,(-.045,.166-.022*i,.040+.045*i),(.045,.166-.022*i,.040+.045*i),.0125); d=c if d is None else np.minimum(d,c)
    return d
def hat(p,s=1.):  # a builder's helmet, sits at 0, about .42 wide
    d=ell(p,(0,0,0),(.44,.36,.47)); sh=ss(d,ell(p,(0,-.02,0),(.415,.33,.445)),.01); sh=si(sh,-p[...,1],.012)
    rib=None
    for x,w in((0,.045),(-.17,.028),(.17,.028)):
        c=si(ell(p,(0,.0,0),(.462,.392,.492)),np.abs(p[...,0]-x)-w,.014); rib=c if rib is None else np.minimum(rib,c)
    rib=si(ss(rib,ell(p,(0,-.02,0),(.415,.33,.445)),.01),-(p[...,1]-.03),.012); sh=su(sh,rib,.015)
    q=p-V(0,.012,.10); br=np.maximum(np.sqrt((q[...,0]/.50)**2+(q[...,2]/.52)**2)-1,0)*.5; e=np.stack([br,np.abs(q[...,1]+.10*np.clip(q[...,2],0,1)**2-.0)],-1); brim=ln(e)-.016; brim=ss(brim,ell(p,(0,-.02,0),(.415,.33,.445)),.01)
    return su(sh,si(brim,-(p[...,2]+.40),.02),.02)
if __name__=='__main__':
    al=lambda p:np.minimum.reduce([ball(p),cups(p),band(p),boom(p),mic(p)]); sh=lambda p:np.minimum.reduce([upper(p),rub(p),toe(p)])
    m={}
    m['band']=mesh(band,(-.75,.8,-.15),(.75,1.7,.12),.010,2600,al,.5); m['cups']=mesh(cups,(-.8,.7,-.25),(.8,1.15,.2),.010,3200,al,.4); m['pads']=mesh(pads,(-.72,.7,-.25),(.72,1.15,.2),.010,2000,al,.6); m['ring']=mesh(ring,(-.8,.75,-.2),(.8,1.1,.1),.007,2400,al,.3)
    m['boom']=mesh(boom,(.2,.4,-.02),(.75,.95,.65),.0065,1600,al,.4); m['mic']=mesh(mic,(.2,.48,.5),(.36,.62,.68),.006,900,al,.4)
    m['bow']=mesh(bow,(-.22,-.13,-.06),(.22,.13,.1),.005,3000,None,.6)
    m['upper']=mesh(upper,(-.16,-.02,-.2),(.16,.3,.3),.008,2600,sh,.7); m['rub']=mesh(rub,(-.17,-.03,-.2),(.17,.1,.32),.007,1800,sh,.4); m['toe']=mesh(toe,(-.16,-.02,.1),(.16,.2,.32),.006,1400,sh,.4); m['lace']=mesh(lace,(-.08,.09,.0),(.08,.2,.18),.005,1000,sh,.4)
    m['brow']=mesh(brow,(-.13,-.06,-.05),(.13,.05,.05),.005,900)
    m['hat']=mesh(hat,(-.56,-.12,-.56),(.56,.45,.68),.012,5200,None,.55)
    save('mesh/light.bin',m)
