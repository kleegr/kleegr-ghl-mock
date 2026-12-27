import * as T from 'three';
import {V,unpack} from './kit.js';
import {Actor} from './actor.js';
/** The glass he lives on. W x H in its own points, ground = how high his feet stand from below, tall = how big one unit of him is. */
export class Stage{ constructor(env,look,on){ this.env=env; env.scene=this.scene=new T.Scene(); this.cam=new T.PerspectiveCamera(16,1,1,200); this.fit(on); this.actor=new Actor(env,look); this.scene.add(this.actor.root); }
  /** the glass has another size, or he another place (BUILD) */
  fit({W,H,ground,unit}){ Object.assign(this,{W,H,ground,unit}); const c=this.cam; c.aspect=W/H; this.vh=H/unit; const d=this.vh/2/Math.tan(c.fov/2*Math.PI/180); c.position.set(0,this.vh/2-ground/unit,d); c.near=d*.5; c.far=d*1.5; c.updateProjectionMatrix(); c.updateMatrixWorld(); }
  /** a spot of the glass (points from the top left) as a place in his world, a little before him */
  at(x,y,z=.42){ const p=V(x/this.W*2-1,1-y/this.H*2,.5).unproject(this.cam).sub(this.cam.position).normalize(), k=(z-this.cam.position.z)/p.z; return this.cam.position.clone().addScaledVector(p,k); }
  px(p){ const q=p.clone().project(this.cam); return [(q.x+1)/2*this.W,(1-q.y)/2*this.H]; }
  x(px){ return (px-this.W/2)/this.unit; }
  pointAt(x,y){ this.actor.target=this.at(x,y); }
  step(dt){ this.actor.step(dt); } }
