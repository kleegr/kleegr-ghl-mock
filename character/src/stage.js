import * as T from 'three';
import {V,unpack} from './kit.js';
import {Actor} from './actor.js';
/** The glass he lives on. W x H in its own points, ground = how high his feet stand from below, tall = how big one unit of him is. */
export class Stage{ constructor(env,look,{W,H,ground,unit}){ Object.assign(this,{env,W,H,ground,unit}); env.scene=this.scene=new T.Scene(); const f=16; this.cam=new T.PerspectiveCamera(f,W/H,1,200); this.vh=H/unit; const d=this.vh/2/Math.tan(f/2*Math.PI/180); this.cam.position.set(0,this.vh/2-ground/unit+.0,d); this.cam.near=d*.5; this.cam.far=d*1.5; this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld(); this.actor=new Actor(env,look); this.scene.add(this.actor.root); }
  /** a spot of the glass (points from the top left) as a place in his world, a little before him */
  at(x,y,z=.42){ const p=V(x/this.W*2-1,1-y/this.H*2,.5).unproject(this.cam).sub(this.cam.position).normalize(), k=(z-this.cam.position.z)/p.z; return this.cam.position.clone().addScaledVector(p,k); }
  px(p){ const q=p.clone().project(this.cam); return [(q.x+1)/2*this.W,(1-q.y)/2*this.H]; }
  x(px){ return (px-this.W/2)/this.unit; }
  pointAt(x,y){ this.actor.target=this.at(x,y); }
  step(dt){ this.actor.step(dt); } }
