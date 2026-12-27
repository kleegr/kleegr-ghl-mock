/** What the AI has for showing (SHOWS.md): a ready one, one it puts together itself, go on, and what stands on the page to point at. */
import { place } from '@/assistant/hands/screen';
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import { byKey, fits, seen, SHOWS } from './list';
import { nav } from '@/canvas/state';
import { clears, player, type Shown, type Step, type Wishes } from './play';
import { stepsOf, TAKES } from './steps';

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
const wishes = (a: Args): Wishes => ({ who: str(a.who) || undefined, what: str(a.name) || undefined, words: str(a.words) || undefined, amount: str(a.amount) || undefined, when: str(a.when) || undefined });
/** One word out of the list, his whole question, or the name of it. */
const which = (what: string) => byKey(what.toLowerCase().trim()) ?? SHOWS.find((s) => s.title.toLowerCase() === what.toLowerCase().trim()) ?? fits(what);
function tell(r: Shown, title: string, keep: boolean): { did: string } {
  if (r.missing) throw new Problem(r.at ? `I came as far as step ${r.at} of ${r.of}: "${r.missing}" isn't on this page.` : `"${r.missing}" isn't on this page.`);
  if (r.stopped) return { did: `he interrupted at step ${r.at + 1} of ${r.of} of "${title}". Answer him first; "go on" goes on from there` };
  return { did: `shown to him on the page, step by step: ${title}. ${r.did}${keep ? '' : '. It was an example and goes away by itself: nothing of his was changed'}` };
}
const name = (t: unknown) => (typeof t === 'string' ? t : t && typeof t === 'object' && 'text' in t ? String((t as { text: string }).text) : 'it');
const plays = async (c: Ctx, steps: Step[], title: string, did: string, keep: boolean, from?: { at: number; before: NonNullable<typeof player.left>['before'] }) => { player.use({ go: (p) => nav.go(p), path: () => nav.path() }); return tell(await player.play(steps, { title, did, keep, signal: c.signal, from: from?.at, before: from?.before }), title, keep); };

export const commands: Command[] = [
  { name: 'show.how', does: `shows him on the real page how something is done, slowly, with the hand, and says each step himself (so say at most "Look." before it). For "how do I", "show me how", "can you show me". Nothing of his changes. Ready: ${SHOWS.map((s) => s.key).join(', ')}`, needs: { what: 'one of the ready ones, or his question', 'who?': 'a customer of his, by name', 'words?': 'the text in it', 'name?': 'what it\'s called', 'amount?': 'a price' }, looks: true,
    run: async (a, c) => { const s = which(str(a.what)); if (!s) throw new Problem('There\'s no ready one for that: use show.steps and write the steps yourself.'); clears(); seen(s.key); /* the example before goes first, or this one takes hold of it */ const w = wishes(a), steps = s.steps(w); if (!steps.length) throw new Problem('Nothing stands there yet to show that with.'); return plays(c, steps, s.title, s.did(w), false); } },
  { name: 'show.do', does: 'does an order of his the long way, so that he sees every press, and it stays. Only when he wants to see how it\'s done while it\'s done for real', needs: { what: 'one of the ready ones of show.how', 'who?': 'for whom', 'words?': 'the text in it', 'name?': 'what it\'s called', 'amount?': 'a price' },
    run: async (a, c) => { const s = which(str(a.what)); if (!s) throw new Problem('That one I just do, without the long way.'); clears(); const w = wishes(a); return plays(c, s.steps(w), s.title, s.did(w), true); } },
  { name: 'show.steps', does: 'shows him anything else on the real page, with steps you write: go /page; press Button; type Field = words; look Thing. After a | what he says there, at most 9 words. Only names that stand on the page (screen.see tells them). It never presses Send, Delete or Pay', needs: { title: 'what it shows, at most 5 words', steps: 'go /automations | Here it all happens by itself.; press Create workflow; look Start from Scratch | Or you take a ready one.' }, looks: true,
    run: async (a, c) => { const l = stepsOf(str(a.steps)), bad = l.find((s) => 'press' in s && typeof s.press === 'string' && TAKES.test(s.press)), at = bad ? l.indexOf(bad) : -1; if (!l.length) throw new Problem('There are no steps in it.'); const steps = at < 0 ? l : [...l.slice(0, at), { look: (bad as { press: string }).press, say: bad!.say }] as Step[]; /* the last press stays his: it's only pointed at */ return plays(c, steps, str(a.title) || 'How it\'s done', 'he saw how it goes', false); } },
  { name: 'screen.do', does: 'does anything at all that one can do on a page by hand, when no other command does it: with steps like in show.steps, quickly, and it stays. Only after an order of his, never after a question', needs: { steps: 'go /settings/fields; press Create field; type Name = Gate code; press Save' },
    run: async (a, c) => { const l = stepsOf(str(a.steps)).map((s) => ({ ...s, say: undefined })).filter((s) => !('talk' in s)) as Step[]; if (!l.length) throw new Problem('There are no steps in it.'); player.use({ go: (p) => nav.go(p), path: () => nav.path() }); const r = await player.play(l, { title: '', did: '', keep: true, quick: true, signal: c.signal }); if (r.missing) throw new Problem(`"${r.missing}" isn't there${r.at ? ` after step ${r.at}` : ''}, so nothing was done.`); if (r.stopped) throw new Problem('He interrupted, so nothing was done.'); return { did: l.map((s) => ('press' in s ? `pressed ${name(s.press)}` : 'type' in s ? `wrote "${s.type}" into ${name(s.into)}` : '')).filter(Boolean).join(', ') }; } },
  { name: 'show.go-on', does: 'goes on with what he was just being shown, from where he interrupted', looks: true,
    run: async (_a, c) => { const l = player.left; if (!l) throw new Problem('Nothing was left in the middle.'); return plays(c, l.steps, l.title, l.did, l.keep, { at: Math.max(0, l.at), before: l.before }); } },
  { name: 'show.point', does: 'he points at one thing on the page and says one sentence about it: a button, a field, a number', needs: { at: 'the words that stand on it', 'page?': 'which page, when it isn\'t this one', 'say?': 'at most 9 words' }, looks: true,
    run: async (a, c) => { const p = str(a.page) && (str(a.page).startsWith('/') ? str(a.page) : place(str(a.page))?.[0]), steps: Step[] = [...(p ? [{ go: p }] : []), { look: str(a.at), say: str(a.say) || undefined }]; const r = await plays(c, steps, str(a.at), `he points at "${str(a.at)}"`, false); return r; } },
];
