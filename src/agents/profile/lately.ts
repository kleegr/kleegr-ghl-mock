/**
 * NEVER THE SAME EXAMPLE FOR EVERYBODY (Chaim, Dec 27, 3:03 PM: "you keep on always bringing back people to the same example ... it shows how customers call and get answered. No one is really interested in this particular one thing ... This has to be more dynamic.
 * It looks like you have a hard-coded slogan that you are always using. I hate it."). People stand around and hear the one before them. So what the last visitors saw first steps back for the next one, as long as he didn't ask for it himself, and every sentence of ours that
 * isn't about him has a second and a third way to be said. Only our own names of things are in here, nothing about anybody.
 */
const seen = new Map<string, number>(); let turn_ = 0;
/** A visitor is gone: these stood first with him. */
export function passes(ids: string[]): void { seen.forEach((v, k) => (v < 0.4 ? seen.delete(k) : seen.set(k, v * 0.75))); ids.slice(0, 3).forEach((id, i) => seen.set(id, (seen.get(id) ?? 0) + [3.4, 1.2, 0.8][i])); turn_++; }
/** And these pieces were built first for him, by their names. */ export const stood = (names: string[]): void => names.slice(0, 2).forEach((x, i) => seen.set(x, (seen.get(x) ?? 0) + [3.2, 1.2][i]));
/** How much it steps back. */ export const lately = (id: string): number => Math.min(4.5, seen.get(id) ?? 0);
/** Which visitor this is, to say it another way: `other(['a', 'b'])`. */ export const other = <T,>(l: T[], by = 0): T => l[(turn_ + by) % l.length];
/** For the checks. */ export const anew = (): void => { seen.clear(); turn_ = 0; };

/** Somebody calls and gets an answer: the phone, and everything that only answers. It comes first only when that's his own trouble. */
export const ANSWERS = /^(?:phone\.ai|missed\.text|phone\.lines|calls\.written|chat\.ai|new\.answer|inbox|answers\.ready|answer\.clock|whatsapp)$/, PHONE = /^(?:phone\.ai|missed\.text|phone\.lines|calls\.written)$/, CALLS = /^(?:phone|callback|night|first)$/, WRITES = /^(?:everywhere|many)$/;
