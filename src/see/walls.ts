/**
 * FACES THAT ARE NO PEOPLE: the poster of the stand across, a picture on a banner, two lamps and a sign that look like one. They hang in the same place and the same size all day, and whoever breathes doesn't: nobody says hello to them,
 * and nobody waits for them to leave. Every face leaves a mark where it was. A mark that nearly always is hit in the very same spot, for three minutes, hangs on a wall. A man standing there sways, nods and turns, so his marks lie side by side.
 * SAME: the finder itself jumps a little, on a small face by a thirteenth of its width (measured with a picture that hung quite still).
 */
export interface Spot { x: number; y: number; w: number }
interface Mark extends Spot { /** Hit in the very same spot. */ n: number; /** Hit there or right beside it. */ m: number; born: number; last: number; wall: boolean }
export const HANGS = 180e3, HITS = 100, SAME = 0.11, SIZE = 0.12;
export class Walls {
  private marks: Mark[] = [];
  /** A face, now. `ratio`: how high the picture is for its width. true: it's no person. */
  is(f: Spot, t: number, ratio: number): boolean {
    let at: Mark | undefined, hangs = false; for (const k of this.marks) { const d = Math.hypot(f.x - k.x, (f.y - k.y) * ratio) / k.w, s = Math.abs(Math.log(f.w / k.w)); if (d > 0.6 || s > 0.35) continue; k.m++; if (d < SAME && s < SIZE) { k.n++; k.last = t; at ??= k; if (k.wall) hangs = true; } if (k.m > 400) { k.m /= 2; k.n /= 2; } if (k.wall && k.n / k.m < 0.5) k.wall = false; }
    if (!at) { this.marks.push({ x: f.x, y: f.y, w: f.w, n: 1, m: 1, born: t, last: t, wall: false }); if (this.marks.length > 80) { const l = this.marks.filter((k) => !k.wall).sort((a, b) => a.last - b.last)[0]; this.marks = this.marks.filter((k) => k !== l); } return false; }
    if (!at.wall && t - at.born > HANGS && at.n >= HITS && at.n / at.m > 0.9) at.wall = hangs = true; return hangs;
  }
  get now(): number { return this.marks.filter((k) => k.wall).length; }
}
