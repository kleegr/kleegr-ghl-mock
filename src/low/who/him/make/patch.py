# the curved skin a mouth is drawn on: z heights of a face, seen from the front
from sdf import *
import json,sys
def heights(f,x0,x1,y0,y1,nx=17,ny=11,z0=.9):
    xs=np.linspace(x0,x1,nx);ys=np.linspace(y1,y0,ny); X,Y=np.meshgrid(xs,ys); P=np.stack([X,Y,np.full_like(X,z0)],-1).reshape(-1,3).astype(np.float32)
    for _ in range(90): P[:,2]-=np.clip(ev(f,P),-.05,.2)*.8
    return dict(x0=x0,x1=x1,y0=y0,y1=y1,nx=nx,ny=ny,z=[round(float(z),4) for z in P[:,2]])
import man
out={'man':heights(man.skin,-.15,.15,man.HY-.32,man.HY-.13)}
try:
    import robot; out['robot']=heights(robot.visor,-.30,.30,robot.HY-.21,robot.HY+.21,25,19)
except ImportError: pass
try:
    import light; out['light']=heights(light.ball,-.24,.24,light.HY-.36,light.HY-.06,21,15)
except ImportError: pass
json.dump(out,open('mesh/patch.json','w'),separators=(',',':'))
