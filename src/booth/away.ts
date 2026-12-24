/**
 * The internet is away: looks again by itself, a little later each time, and at once when the computer says it's back.
 * Only one looks at a time, and it stops the moment somebody answers.
 */
export const PAUSES = [2, 4, 8, 15, 30, 60];
export interface Watch { /** Nobody answers: begin to look, or go on. */ lost: () => void; /** Look now. true = somebody answers. */ now: () => Promise<boolean>; stop: () => void; readonly looking: boolean }

export function watch(look: () => Promise<boolean>, back: () => void, pauses = PAUSES, second = 1000): Watch {
  let n = 0, t: ReturnType<typeof setTimeout> | undefined, on = false, one: Promise<boolean> | null = null;
  const later = () => { clearTimeout(t); if (on) t = setTimeout(() => void now(), pauses[Math.min(n++, pauses.length - 1)] * second); };
  const now = (): Promise<boolean> => (one ??= look().catch(() => false).then((there) => { one = null; if (!there) later(); else if (on) { stop(); back(); } return there; }));
  const heard = () => { if (on) { n = 0; void now(); } }, stop = () => { on = false; clearTimeout(t); removeEventListener('online', heard); };
  return { lost() { if (on) return; on = true; n = 0; addEventListener('online', heard); later(); }, now, stop, get looking() { return on; } };
}
