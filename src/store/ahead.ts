/**
 * Lane 7. The data of the next business, made while the one before still plays: when it opens there's only the drawing left.
 * One at a time, for ten minutes at most, on the real time of the clock (a scene may stand in next week), and used once.
 */
import { clockOffset, realNow, setClock } from '@/data/clock';
let kept: { of: string; day: string; at: number; data: unknown } | undefined;
const day = () => new Date(realNow()).toDateString();
export function makeAhead(make: () => { of: string; data: unknown }): void {
  const off = clockOffset(); kept = undefined;
  try { setClock(); /* first the time, then his plan: the days in it count from now */ kept = { ...make(), day: day(), at: realNow() }; } catch { kept = undefined; } finally { if (off) setClock(realNow() + off); }
}
/** What was made for exactly this one, or nothing. */
export function madeAhead(of: string): unknown { const k = kept; if (!k || k.of !== of) return undefined; kept = undefined; return k.day === day() && realNow() - k.at < 600_000 && !clockOffset() ? k.data : undefined; }
