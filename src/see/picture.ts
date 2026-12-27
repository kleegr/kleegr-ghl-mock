/**
 * Who is in a finished picture that doesn't belong there (take.ts). Only sums over faces' places, so the checks can feed it (scripts/check-see.mjs picture).
 */
import type { Part } from './camera';
import type { Face } from './engine/net';

/** The finished picture is looked at whole and once more in four overlapping parts, twice as near: somebody far behind is too small in the whole. */
export const NEAR: Part[] = [0, 0.42].flatMap((y) => [0, 0.42].map((x) => ({ x, y, w: 0.58, h: 0.58 })));
/** All faces of it. What a part shows counts only when it's small and not a piece of somebody big (an edge can cut through him). */
export function gather(whole: Face[], parts: Face[][]): Face[] {
  const out = [...whole], big = Math.max(0, ...whole.map((f) => f.w)); parts.forEach((l, i) => { const p = NEAR[i]; for (const f of l) { const g = { ...f, x: p.x + f.x * p.w, y: p.y + f.y * p.h, w: f.w * p.w, h: f.h * p.h }; if ((!big || g.w < big * 0.55) && !out.some((o) => Math.abs(o.x - g.x) < Math.max(o.w, g.w) * 0.75 && Math.abs(o.y - g.y) < Math.max(o.h, g.h) * 0.9)) out.push(g); } }); return out;
}
/** Faces in the finished picture that are much smaller (far behind), or walking through. They're made unclear. `faces` in parts of the picture, `walks` in the same. */
export function strangers(faces: Face[], walks: { x: number; y: number; w: number }[] = []): Face[] { const big = Math.max(0, ...faces.map((f) => f.w)); return faces.filter((f) => f.w < big * 0.55 || walks.some((s) => Math.abs(s.x - f.x) < f.w * 0.7 && Math.abs(s.w / f.w - 1) < 0.5)); }
