/* The working brain beside the voice. One function, so another one can be put in: it gets what stands now and answers in lines, while they come. */
export interface AskFail { code: string; text: string }
export interface AskOptions { /** 'do' = the next step in the talk, 'steer' = the same in a visit, where he steers, 'office' = his whole made-up office, 'ask' = Ask AI in writing */ kind?: 'do' | /** the voice leads the talk by itself */ 'him' | 'steer' | 'office' | 'ask'; /** the commands, the same every time, so they cost next to nothing */ list?: string; /** ms allowed until the first words, and for all of it */ first?: number; all?: number; onText?: (t: string) => void; signal?: AbortSignal }
export type Think = (now: string, o: { kind: 'do' | 'him' | 'steer' | 'office' | 'ask'; list: string; signal: AbortSignal; onText: (t: string) => void }) => Promise<string>;

/** What it used, for the count of what a talk cost. */
export const Used = { in: 0, cached: 0, out: 0 };
export const Brain = { think: null as Think | null, /** Ask AI in writing may use it too. */ writes: false, ready() { return !!this.think; } };

/** He writes, and nobody hears a voice: then the deeper one answers every sentence. The small one said the price before it knew what he does, and answered a joke with "What does it do by itself?" (PROMPTS.md, Dec 27, 5:40 PM). */
export const WRITES = '[hard] he writes';

export async function ask(now: string, o: AskOptions = {}): Promise<{ text: string; first: number; ms: number }> {
  if (!Brain.think) throw { code: 'off', text: '' } as AskFail;
  const ctl = new AbortController(), t0 = performance.now(); let got = 0, why = '', part = '';
  const stop = (w: string) => { why ||= w; ctl.abort(); }, gone = () => stop('gone'); const t1 = setTimeout(() => got || stop('slow'), o.first ?? 6000), t2 = setTimeout(() => stop('long'), o.all ?? 18000);
  o.signal?.addEventListener('abort', gone); if (o.signal?.aborted) gone();
  try {
    const text = await Brain.think(now, { kind: o.kind || 'do', list: o.list || '', signal: ctl.signal, onText: (t) => { if (why) return; got ||= performance.now() - t0; part = t; o.onText?.(t); } });
    if (why) throw { code: why }; return { text, first: got, ms: performance.now() - t0 };
  } catch (e) { throw { code: o.signal?.aborted ? 'gone' : why || (e as AskFail)?.code || 'error', text: part } as AskFail; } finally { clearTimeout(t1); clearTimeout(t2); o.signal?.removeEventListener('abort', gone); }
}
