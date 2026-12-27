/** Where the sun stands at which hour, and how bright each piece of the sky is then. Only sums, in units of the space under the desktop (1080 wide); Day.tsx draws with them, scripts/check-day.mjs holds them. */
import type { Room } from '../shared';

/** The first and the last minute one can push the sun to. */
export const FROM = 390, TO = 1440;
export interface Sky { x0: number; x1: number; /** The sun's height at the two ends, and how much higher it stands at noon. */ edge: number; rise: number; z: number; words: { y: number; h: number; say: number; did: number }; clock: { y: number; font: number }; hill: number; foot: { y: number; h: number; font: number } }
export function skyOf(r: Pick<Room, 'phone' | 'H' | 'last'>): Sky {
  if (!r.phone) return { x0: 136, x1: 944, edge: 556, rise: 226, z: 0.8, words: { y: 14, h: 206, say: 48, did: 76 }, clock: { y: 516, font: 136 }, hill: 672, foot: { y: r.last - 100, h: 96, font: 40 } };
  const s = Math.max(0.62, Math.min(1, (r.last - 100) / 1800)), foot = Math.min(r.last - 142, 1700 * s + 20); return { x0: 190, x1: 890, edge: 1050 * s, rise: 270 * s, z: 1.2 * s, words: { y: 40, h: 520 * s, say: 74, did: 122 * Math.max(0.8, s) }, clock: { y: 1225 * s, font: 236 * s }, hill: 1470 * s, foot: { y: foot, h: 138, font: 47 } };
}
const part = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export const xOf = (s: Sky, t: number) => s.x0 + ((t - FROM) / (TO - FROM)) * (s.x1 - s.x0);
export const timeAt = (s: Sky, x: number) => Math.max(FROM, Math.min(TO, FROM + ((x - s.x0) / (s.x1 - s.x0)) * (TO - FROM)));
/** After midnight it goes down behind the hill, and comes up in the morning. */
export const yOf = (s: Sky, t: number) => { const u = (t - FROM) / (TO - FROM); return u < 0 || u > 1 ? s.edge + (u < 0 ? -u : u - 1) * 2600 : s.edge - Math.sin(Math.PI * u) * s.rise; };
/** Morning, evening and night lie over the day, each as strong as the hour says. */
export const light = (t: number) => ({ dawn: 1 - part(t, 440, 620), dusk: part(t, 930, 1090), night: part(t, 1120, 1270) });
/** "10:20", am. */
export const clock = (t: number): [string, string] => { const m = Math.round(t) % 1440, h = Math.floor(m / 60); return [`${h % 12 || 12}:${String(m % 60).padStart(2, '0')}`, h < 12 ? 'am' : 'pm']; };
