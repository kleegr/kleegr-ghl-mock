/* What it says on a visit. The words don't stand in here: they come from our own server with the voice (Assistant), a test brings its own. Without them the visit goes on, only quiet. */
type Words = Record<string, string | string[]>;
let words: Words = {}; const heard = new Map<string, number>();
export const Lines = {
  use(w: Words | undefined) { words = w ?? {}; heard.clear(); },
  get any() { return Object.keys(words).length > 0; },
  has: (key: string) => !!words[key]?.length,
  /** The first wording is the best one, the others are for the second time: nobody hears the same twice while his friend plays. */
  take(key: string, fill: Record<string, string | undefined> = {}): string {
    const l = ([] as string[]).concat(words[key] ?? []), ok = l.filter((t) => [...t.matchAll(/\{(\w+)\}/g)].every((m) => fill[m[1]])); if (!ok.length) return ''; const n = heard.get(key) ?? 0; heard.set(key, n + 1);
    return ok[n % ok.length].replace(/\{(\w+)\}/g, (_, k: string) => fill[k] ?? '');
  },
  /** Somebody new hears the best one again. */
  fresh() { heard.clear(); },
};
