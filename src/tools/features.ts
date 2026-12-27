/**
 * `feature.show {"what":"bill"}`: one hand for every question he asks about Kleegr. The page opens at once, the voice gets the true sentence to say, and right behind it it happens there (deeds.ts), one order after the other, while he's
 * being answered. It stops the moment he wants something else. `what` is the short name of a deed, of a card of the knowledge base, or simply his question in his own words.
 */
import { HOME_PLAN } from '@/data/business';
import { Problem, type Args, type Command } from '@/assistant/types';
import type { Result } from '@/assistant/work';
import { useStore } from '@/store/useStore';
import { deedFor, DEEDS, type Shown } from './deeds';
import { after } from './loose';

interface Runs { run(name: string, args: Args, signal: AbortSignal): Promise<Result>; commands?: Map<string, Command>; busy?: boolean }
const works = (): Runs | undefined => own ?? (globalThis as { klTalk?: { work?: Runs } }).klTalk?.work; let own: Runs | undefined;
/** For the checks: there nobody talks. */
export const deeds = { use(w: Runs) { own = w; }, /** What runs right now, or ran last. */ last: undefined as { id: string; over: boolean; did: string[]; no: string[] } | undefined, idle: Promise.resolve() as Promise<unknown> };

let turn = 0; const mine = new WeakSet<object>(), wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Something was done that isn't part of it: he wants something else now, and the rest stays undone. */
after.add((name, args) => { if (!mine.has(args) && name !== 'feature.show') turn++; });
/** So long between two things, so that he sees the first one before the second comes. */
const BETWEEN = 900;
async function plays(x: Shown): Promise<void> {
  const my = ++turn, w = works(), who = useStore.getState().visitor, l = { id: x.id, over: false, did: [] as string[], no: [] as string[] }; deeds.last = l; if (!w) return;
  // first the page he asked about stands there and the voice has its sentence, then it happens: begun together, the page was gone before it was seen, and the answer came five to fourteen seconds late
  await wait(30); for (let k = 0; k < 60 && w.busy && my === turn; k++) await wait(40);
  for (const [i, o] of x.orders.entries()) {
    if (i) await wait(BETWEEN); if (my !== turn || useStore.getState().visitor !== who) return;
    const args: Args = { ...o.args }; if (w.commands?.get(o.name)?.needs && 'sure?' in w.commands.get(o.name)!.needs! && !args.sure) args.sure = 'yes'; /* it's made up, and he asked to see it */ mine.add(args);
    let r = await w.run(o.name, args, new AbortController().signal).catch(() => undefined); if (r && !r.ok && r.yes && my === turn) { mine.add(r.yes.args); r = await w.run(r.yes.name, r.yes.args, new AbortController().signal).catch(() => undefined); }
    if (r?.ok) l.did.push(r.did); else { l.no.push(`${o.name}: ${r?.say ?? 'nothing'}`); break; }
  }
  if (my === turn) l.over = true;
}
/** What would be shown for these words, without showing it: for whoever answers him in writing. */
export const featureFor = (words: string): Shown | undefined => { const s = useStore.getState(); return deedFor(words, s, s.plan === HOME_PLAN); };

export const commands: Command[] = [
  { name: 'feature.show', does: `HE ASKS WHAT KLEEGR CAN DO, or whether it can do something ("can it send a bill?", "does it answer my phone?"): opens the right page and it happens there in front of him, by itself, while you answer in one short sentence. Always this one for such a question, also before you know his business. Ready: ${DEEDS.map((x) => x.id).join(', ')}`,
    needs: { what: 'one of the ready ones, or his question in his own words' }, looks: true,
    run: async (a, c) => {
      const s = c.store(), x = deedFor(String(a.what ?? ''), s, s.plan === HOME_PLAN); if (!x) throw new Problem('I don\'t have something ready for that. What would you want it to do?');
      if (x.at) await c.go(x.at); deeds.idle = plays(x);
      return { did: `${x.say} (True, say it in your own few words.) On the page right now, by itself: ${x.sees}. Don't do it once more` };
    } },
];
