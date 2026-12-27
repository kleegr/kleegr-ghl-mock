/**
 * When it stands still and when it goes on. It stands still in the same moment when somebody says a word, writes, presses a question or puts his finger into Kleegr. It goes on when he has his answer: nobody
 * has said, done or touched anything for a moment, and nothing is under way any more.
 */
import type { Director } from './director';
import { useDirector } from './director';

interface TalkLike { times: { he: number; you: number; did: number; finger: number; busy: boolean }; line: { on: boolean; paper?: boolean; level(): number }; work?: { made: number; looked: number } }
interface HimLike { at: { is: string; line?: string }; on(f: (a: { is: string; line?: string }) => void): () => void }
/** He wrote something, or pressed a question: the page says it here, because without a voice nothing else tells it. */
export const ears = { his: (): void => undefined, /** What he ordered stands there, and the show waits for his word or his finger (main chat, Dec 27, 6:40 AM: the rule he had just asked for was gone after four seconds). */ stays: (): boolean => false };
/** Quiet for so long after a talk; after his own finger, he looks around. */
export const CALM = 1700, LOOKS = 6500, /** His answer to a question back, "All 8 campaigns? Should I really?": the act doesn't run over it. */ ASKED = 10_000, /** He asked to see something: he looks at it. */ SEES = 12_000;
export function ear(d: Director, o: { talk: () => TalkLike | undefined; him: HimLike; quiet: () => boolean; tick?: number }): () => void {
  let begun = 0, heard = 0, finger = -1e9, since = 0, why = '', /** Its answer is only read: then he needs the time for it. */ read = '', needs = 0, asked: number[] = [];
  const hold = (w: string) => { read = ''; needs = 0; const s = useDirector.getState(); if (s.act === 'idle' || (s.state !== 'plays' && s.state !== 'asks')) return; why = w; since = begun = performance.now(); asked = [...asked.filter((t) => since - t < 60_000), since]; d.hold(w); };
  const down = (e: Event) => { if (!e.isTrusted || !(e.target instanceof Element)) return; finger = performance.now(); if (e.target.closest('[data-shell],[role=dialog]')) hold('finger'); };
  ears.his = () => hold('talk'); ears.stays = () => { const t = o.talk(); return useDirector.getState().state === 'held' && !!t?.work && t.work.made > Math.max(begun, t.times.he); };
  const off = o.him.on((a) => { const t = o.talk(); if (useDirector.getState().state === 'held' && a.line && a.line !== read && !(t?.line.on && !t.line.paper)) { read = a.line; since = performance.now(); needs = 1100 + a.line.split(/\s+/).length * 280; } if (!t) return; if ((a.is === 'hears' || a.is === 'thinks') && t.times.he > heard) { heard = t.times.he; hold('talk'); } });
  const tick = setInterval(() => {
    const t = o.talk(), s = useDirector.getState(); if (t && t.times.he > heard) { heard = t.times.he; hold('talk'); } if (s.state !== 'held') return; const at = performance.now(), x = t?.times, last = Math.max(since, x?.he ?? 0, x?.you ?? 0, x?.did ?? 0, finger);
    if (x?.busy || !o.quiet() || (t?.line.on && t.line.level() > 0.04) || /^(?:hears|thinks|talks|opens)$/.test(o.him.at.is)) { since = at; return; } if (why === 'talk' && x && x.he >= since - 50 && x.you < x.he && at - x.he < 4500) return; /* his answer isn't there yet */
    if (ears.stays()) return; if (at - last > Math.max(needs, x && t?.work && t.work.looked > Math.max(begun, x.he) ? SEES : 0, why === 'talk' && /\?["\u201d\u2019']?\s*$|press one of these/i.test(o.him.at.line ?? '') ? ASKED : 0, why === 'finger' ? LOOKS : CALM * Math.min(4, Math.max(1, asked.length)) /* he asks one thing after the other: then it's his talk, and the act waits longer */)) d.goes();
  }, o.tick ?? 150);
  if (typeof document !== 'undefined') document.addEventListener('pointerdown', down, true); return () => { off(); ears.his = () => undefined; ears.stays = () => false; clearInterval(tick); if (typeof document !== 'undefined') document.removeEventListener('pointerdown', down, true); };
}
