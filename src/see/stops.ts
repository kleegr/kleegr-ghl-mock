/**
 * SOMEBODY STOPPED, AND SOMEBODY'S GONE, for the one mind (src/mind). Only the steps, everything from outside is handed in, so the checks can play it with a clock of their own (scripts/check-snaps.mjs). With the camera behind it: snap-talk.ts.
 *   somebody stands there and looks at the glass for two seconds, and the page is empty    the mind says hello, once. A crowd is one, and the same one is never greeted twice (watch.ts)
 *   nobody answers                                                                         it's empty again. As long as he still stands there and looks he has more time: he's thinking what to say
 *   he talked or touched, and then nobody stands there any more                            45 seconds later it's empty for the next one, or as soon as the next one stands there and he's away a good while
 * No camera: none of it happens, and his first word or touch begins the visit as always.
 */
export const WAITS = 8e3, THINKS = 25e3, GONE = 45e3, /** So long nobody stood there, then whoever stops is somebody else. */ NEXT = 12e3;
export interface Kit { now(): number; /** "Says hello by itself" (booth/WayOut.tsx). */ may(): boolean; /** Nobody's visit is on. */ empty(): boolean; /** The camera sees. */ sees(): boolean; /** Somebody's there. */ here(): boolean; /** Somebody stands there and looks, long enough. */ stands(): boolean; /** What the mind does: 'off', 'opens', 'listens', 'thinks', 'talks'. */ state(): string; /** He signs up: he has all the time. */ signs(): boolean; hello(): void; over(): void }
export class Stops {
  private wants = false; private at = 0; private spoke = 0; /** Seen standing there, the last time. It looks once a second at worst. */ private saw = -1e9; private left = 0; private his = -1e9;
  constructor(private kit: Kit) {}
  /** It said hello, and he hasn't said or touched anything yet. */ get waits(): boolean { return !!this.at; }
  came(): void { this.wants = true; }
  gone(): void { this.wants = false; this.left = this.kit.now(); if (this.at) this.over(); }
  /** He said, wrote or touched something: it's his visit. */
  does(): void { this.his = this.kit.now(); this.at = 0; this.wants = false; }
  /** It's empty again, whoever did it. */
  fresh(): void { this.at = this.left = 0; }
  private over() { this.fresh(); this.kit.over(); }
  /** A few times a second. */
  tick(): void {
    const k = this.kit, t = k.now(), is = k.state(); if (/^(?:opens|thinks|talks)$/.test(is)) this.spoke = t; const stands = k.stands(); if (stands) this.saw = t;
    if (this.wants) {
      if (!k.here()) this.wants = false; else if (!stands) return; else if (!k.may()) this.wants = false;
      else if (!k.empty()) { if (this.left && t - Math.max(this.left, this.his, this.spoke) > NEXT && !k.signs()) this.over(); else this.wants = false; if (this.wants) return; }
      else { if (is !== 'off') return; /* the talk before is just closing */ this.wants = false; this.left = 0; this.at = this.spoke = t; k.hello(); return; }
    }
    if (this.at) { if (t - this.spoke > (t - this.saw < 3000 ? THINKS : WAITS)) this.over(); return; }
    if (!this.left || !k.sees()) return; if (k.here()) { this.left = 0; return; }
    if (t - Math.max(this.left, this.his, this.spoke) > GONE && !k.empty() && !k.signs()) this.over();
  }
}
