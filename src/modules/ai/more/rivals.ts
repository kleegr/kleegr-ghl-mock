/** The others in town, with the same numbers that stand under Reputation > Competitor Analysis (modules/reputation/more.tsx, Others). */
import { roll } from '@/data/rand';
import type { State } from '../askRead';

const FIRST = ['The one on Main Street', 'The big one by the highway', 'The new one across the bridge'];
export function othersOf(s: State) {
  const names = String(s.prefs.find((p) => p.id === 'review.rivals')?.value ?? FIRST.join('|')).split('|').filter(Boolean), n = s.reviews.length, mean = n ? s.reviews.reduce((x, r) => x + r.rating, 0) / n : 0;
  const own = { name: s.account.name, stars: Number(mean.toFixed(1)), n, month: s.reviews.filter((r) => Date.now() - +new Date(r.createdAt) < 2592e6).length, back: Math.round((s.reviews.filter((r) => r.replied).length / Math.max(1, n)) * 100), me: true };
  return [own, ...names.map((name) => { const i = FIRST.indexOf(name) < 0 ? name : FIRST.indexOf(name); return { name, stars: Number((3.9 + roll(`ot${i}`) * 0.8).toFixed(1)), n: Math.max(4, Math.round(n * (0.5 + roll(`on${i}`) * 1.6))), month: Math.round(roll(`om${i}`) * 7), back: Math.round(roll(`ob${i}`) * 70), me: false }; })].sort((x, y) => y.stars - x.stars);
}
