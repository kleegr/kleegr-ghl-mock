/**
 * The deeper model behind the mind: what none of the quick orders is ("put a field for the color on every job and fill it in for the last three"). It gets his words, what stands on the glass and the list of all 1,500 commands, and gives back
 * what to do, line by line (assistant/mind.ts). Each one is done at once, the way `do` does it, and in the end the page where the last one stands comes up with the light on it, unless he asked for something else meanwhile.
 */
import { ask, Brain } from '@/assistant/brain';
import { see as screen } from '@/assistant/hand';
import { listing, now, read, type Memory } from '@/assistant/mind';
import { nav } from '@/canvas/state';
import { useStore } from '@/store/useStore';
import { gate } from './gate';
import { log } from './line';
import { mind } from './mind';
import { clear, lands, light } from './see';
import { runs, workNow, type Ran } from './work';

/** For Chaim's list "Asked, and we didn't know" (modules/after). */
export const missed = (how: 'no' | 'team'): void => { try { (globalThis as { klAfter?: { missed?: (x: string) => void } }).klAfter?.missed?.(how); } catch { /* only a note */ } };
/** What belongs to the shows of before, or talks by itself: not for this one. */
const NOT = /^(?:show|shows|demo|canvas|act|business|start|call|customer|crowd|phone|know|feature|special)\./; let list = '';

export async function thinksItOver(words: string, signal: AbortSignal, still: () => boolean = () => true): Promise<{ ok: boolean; did: string; say: string }> {
  const work = workNow(); if (!work || !Brain.ready()) return { ok: false, did: '', say: 'our team can show that' }; list ||= listing([...work.commands.values()].filter((c) => !NOT.test(c.name)));
  const him = mind.him, memory: Memory = { biz: him.company, does: him.does, notes: [him.size, ...him.troubles].filter(Boolean), turns: [...mind.visit.talk.slice(-12).map((t) => ({ who: t.who, text: t.text })), { who: 'he' as const, text: words }] }, did: string[] = [], over = gate.opens(); let last: Ran | undefined, says = '';
  try {
    const { text } = await ask(now({ memory, store: useStore.getState(), path: nav.path(), screen: screen(), under: [] }), { kind: 'do', list, signal, first: 9000, all: 20_000 });
    for (const x of read(text, 0, true).lines) { if (signal.aborted) break; if (x.kind === 'TELL' || x.kind === 'ASK') { says ||= x.text; continue; } if (x.kind !== 'DO' || NOT.test(x.name)) continue; const name = work.real(x.name) ?? x.name, r = await runs(name, x.args, signal); log('do', { name, args: x.args, ok: r.ok, did: r.did || r.say, by: 'deeper' }); if (r.ok) { /* he ordered it: it's on, not a draft */ const f = name === 'automation.make' && r.at ? useStore.getState().workflows.find((w) => w.id === r.at && w.status !== 'published') : undefined; if (f) { useStore.getState().switchWorkflow(f.id, true); r.did = r.did.replace(', a draft, not switched on yet', ', and it is on'); } did.push(r.did); if (r.path || r.at) last = r; } else says ||= r.say; }
    if (!did.length) return { ok: false, did: '', say: says || 'nothing came of it' };
    if (last?.path && still() && !signal.aborted) { await clear(); nav.go(last.path); light(await lands(last.path, last.at ? [{ id: last.at }] : [], 900)); }
    return { ok: true, did: did.join('. '), say: says };
  } catch (e) { return { ok: false, did: '', say: `it took too long${(e as { code?: string })?.code === 'off' ? ', the deeper one is off' : ''}` }; } finally { over(); }
}
