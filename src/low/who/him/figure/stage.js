import * as T from 'three';
import {V} from './kit.js';
import {Actor} from './actor.js';
/** The window he's seen through: W x H points, his feet `ground` points above its lower edge, one unit of him = `unit` points. It goes where he goes (follow), or stands still. */
export class Stage{ constructor(env,look,{W,H,ground,unit,follow=false}){ this.env=env; this.follow=follow; env.scene=this.scene=new T.Scene(); this.cam=new T.PerspectiveCamera(16,1,1,200); this.fit(W,H,ground,unit); this.actor=new Actor(env,look); this.scene.add(this.actor.root); }
  fit(W,H,ground,unit){ Object.assign(this,{W,H,ground,unit}); const c=this.cam, d=(this.vh=H/unit)/2/Math.tan(c.fov/2*Math.PI/180); c.aspect=W/H; c.position.set(c.position.x,this.vh/2-ground/unit,d); c.near=d*.5; c.far=d*1.5; c.updateProjectionMatrix(); c.updateMatrixWorld(); }
  /** a point of the window (from its top left) as a place in his world, a little before him */
  at(x,y,z=.42){ const c=this.cam.position, p=V(x/this.W*2-1,1-y/this.H*2,.5).unproject(this.cam).sub(c).normalize(), k=(z-c.z)/p.z; return c.clone().addScaledVector(p,k); }
  px(p){ const q=p.clone().project(this.cam); return [(q.x+1)/2*this.W,(1-q.y)/2*this.H]; }
  x(px){ return (px-this.W/2)/this.unit; }
  pointAt(x,y){ this.actor.target=this.at(x,y); }
  step(dt){ this.actor.step(dt); if(this.follow){ this.cam.position.x=this.actor.s.x.x; this.cam.updateMatrixWorld(); } } }
