from sdf import *
HY=1.70
def skull(p,o=0):
    d=ell(p,(0,HY+.03,-.01),(.385+o,.405+o,.375+o)); return su(d,ell(p,(0,HY-.16,.035),(.315+o,.29+o,.315+o)),.12)
def skin(p):
    d=skull(p)
    for s in(-1,1):
        d=su(d,sph(p,(s*.175,HY-.075,.235),.125),.10)
        # brow and eye hollow
        d=ss(d,ell(p,(s*.15,HY+.045,.40),(.115,.120,.075)),.045)
        e=ell(p,(s*.402,HY-.02,-.01),(.056,.100,.062),(0,s*18,s*-8)); e=ss(e,ell(p,(s*.436,HY-.02,.032),(.026,.06,.03),(0,s*18,s*-8)),.02); d=su(d,e,.025)
    d=su(d,ell(p,(0,HY-.055,.385),(.052,.058,.058)),.045)
    d=su(d,cap(p,(0,1.22,-.02),(0,1.42,-.02),.135,.14),.05)
    return d
def grooves(p,am=.0075):
    th=np.arctan2(p[...,0],p[...,2]+.05); y=p[...,1]
    return am*(np.sin(th*26+np.sin(y*13)*1.6)*.6+np.sin(th*43+y*21)*.4)
def beard(p):
    x,y,z=p[...,0],p[...,1],p[...,2]; ax=np.abs(x)
    sh=skull(p,.020)-.024*np.clip((.36-ax)/.2,0,1)
    sh=su(sh,ell(p,(0,HY-.335,.135),(.215,.175,.195)),.10)
    sh=su(sh,ell(p,(0,HY-.44,.155),(.120,.105,.115)),.09)
    edge=HY-.185+.235*np.clip((ax-.20)/.17,0,1)**1.4-.025*np.cos(np.clip(ax/.2,0,1)*3.14)
    d=si(sh,(y-edge)*.8,.03)
    d=si(d,-(z-.02),.03)
    d=ss(d,ell(p,(0,HY-.232,.42),(.128,.060,.20)),.025)
    return d+grooves(p,.0062)
def stache(p):
    d=None
    for s in(-1,1):
        e=su(cap(p,(s*.012,HY-.137,.375),(s*.095,HY-.157,.352),.036,.040),cap(p,(s*.095,HY-.157,.352),(s*.185,HY-.215,.298),.040,.024),.02); d=e if d is None else su(d,e,.03)
    return d+.004*np.sin(p[...,0]*95+p[...,1]*40)
def hair(p):
    x,y,z=p[...,0],p[...,1],p[...,2]; ax=np.abs(x)
    sh=skull(p,.020)
    d=si(sh,z-.085-(y-HY)*.20,.025)
    d=si(d,-(y-(HY-.17)),.03)
    top=si(skull(p,.018),-(y-(HY+.292-.17*(ax/.3)**2)),.02)
    return su(d,top,.03)+grooves(p,.0045)
def payos(p):
    d=None
    for s in(-1,1):
        t=np.linspace(0,1,40); a=t*2*np.pi*3.0+1.2; r=.030*(1-.35*t)*np.clip(t*5,0,1)
        X=s*(.392+.020*t)+r*np.cos(a)*s; Z=.150+.02*t+r*np.sin(a); Y=HY+.05-.33*t
        pts=np.stack([X,Y,Z],-1)
        for i in range(len(t)-1):
            c=cap(p,pts[i],pts[i+1],.0175*(1-.4*t[i]),.0175*(1-.4*t[i+1])); d=c if d is None else np.minimum(d,c)
    return d
def kippa(p):
    q=p-V(0,HY+.03,-.01); n=V(0,.90,-.436); h=q@n
    d=si(skull(p,.045),-(h-.245),.012); rim=si(skull(p,.054),np.abs(h-.262)-.016,.012)
    return su(d,rim,.008)
def torso(p,o=0):
    d=ell(p,(0,.83,-.005),(.295+o,.27+o,.238+o)); d=su(d,ell(p,(0,1.06,-.015),(.262+o,.235+o,.200+o)),.13)
    for s in(-1,1): d=su(d,sph(p,(s*.205,1.135,-.015),.098+o),.07)
    return d
def shirt(p): return si(torso(p),-(p[...,1]-.735),.01)
def collar(p):
    d=None
    for s in(-1,1):
        e=box(p,(s*.078,1.262,.150),(.066,.034,.012),.012,(-34,s*24,s*-30)); d=e if d is None else np.minimum(d,e)
    ring=si(tor(p,(0,1.275,-.02),.142,.03,(84,0,0)),(p[...,2]-.10),.01)
    return np.minimum(d,ring)
def vneck(p): # below zero = open front
    y=p[...,1]; return np.abs(p[...,0])-np.clip((y-.86)*.44,0,.2)
def vest(p):
    x,y,z=p[...,0],p[...,1],p[...,2]
    d=si(torso(p,.024),-(y-.635-.03*np.cos(np.clip(np.abs(x)/.12,0,1)*3.14)*(z>0)),.012); d=si(d,y-1.215,.02)
    for s in(-1,1): d=ss(d,ell(p,(s*.325,1.10,-.01),(.135,.175,.17)),.015)
    open_=si(vneck(p),-(z-.0),.01); return ss(d,open_,.012)
def piping(p):
    z=p[...,2]; d=si(torso(p,.031),np.abs(vneck(p)-.010)*.9-.0085,.006); d=si(d,-(z-.05),.005); d=si(d,-(p[...,1]-.655),.004); return si(d,p[...,1]-1.205,.005)
def pants(p):
    d=si(torso(p,.006),p[...,1]-.72,.02); d=su(d,ell(p,(0,.645,-.005),(.250,.12,.205)),.06); return d
def shoe(p): # right foot at 0, toe +z
    d=ell(p,(0,.07,.075),(.098,.082,.165)); d=su(d,ell(p,(0,.10,-.01),(.085,.10,.09)),.04); return si(d,-(p[...,1]-.012),.012)
def sole(p): return si(ell(p,(0,.03,.075),(.108,.06,.176)),np.abs(p[...,1]-.012)-.014,.008)
def brow(p):
    a=p[...,0]; return cap(p-np.stack([0*a,-1.9*a*a,-.9*a*a],-1),(-.078,0,0),(.078,0,0),.021,.021)+.003*np.sin(a*110)
def button(p): return tor(p,(0,0,0),.012,.0085)
if __name__=='__main__':
    allhead=lambda p: np.minimum.reduce([skin(p),beard(p),hair(p),kippa(p),stache(p)])
    allbody=lambda p: np.minimum.reduce([shirt(p),vest(p),pants(p),collar(p)])
    H=[(-.5,1.0,-.5),(.5,2.3,.56)]
    m={}
    m['skin']=mesh(skin,(-.5,1.2,-.45),(.5,2.2,.5),.0125,9000,allhead)
    m['beard']=mesh(beard,(-.5,.95,-.3),(.5,1.95,.52),.0085,9000,allhead,.9)
    m['stache']=mesh(stache,(-.26,1.4,.2),(.26,1.64,.48),.006,1800,allhead,.7)
    m['hair']=mesh(hair,(-.5,1.4,-.5),(.5,2.2,.5),.010,5000,allhead)
    m['payos']=mesh(payos,(-.47,1.32,.09),(.47,1.80,.23),.0055,4200,None,.7)
    m['kippa']=mesh(kippa,(-.5,1.7,-.5),(.5,2.3,.5),.010,3000,allhead,.7)
    m['shirt']=mesh(shirt,(-.42,.45,-.35),(.42,1.35,.35),.012,3600,allbody)
    m['collar']=mesh(collar,(-.24,1.18,-.24),(.24,1.36,.26),.006,2200,lambda p:np.minimum(allbody(p),skin(p)),.6)
    m['vest']=mesh(vest,(-.45,.5,-.38),(.45,1.3,.38),.010,6500,allbody,.7)
    m['piping']=mesh(piping,(-.26,.6,-.02),(.26,1.24,.38),.005,2600,None,.4)
    m['pants']=mesh(pants,(-.4,.4,-.35),(.4,.75,.35),.012,2000,allbody)
    m['shoe']=mesh(shoe,(-.14,-.02,-.14),(.14,.24,.28),.008,1500)
    m['sole']=mesh(sole,(-.14,-.03,-.14),(.14,.06,.28),.007,800)
    m['brow']=mesh(brow,(-.12,-.05,-.05),(.12,.04,.04),.005,900)
    save('mesh/man.bin',m)
