/** What the brain can do with his speed. The words he says for it alone never get that far: visit/pace.ts hears them itself, in the same second. */
import { Problem, type Command } from '@/assistant/types';
import type { Way } from './hears';
import { pace } from '@/visit/pace';

const go = (way: Way, does: string): Command => ({ name: `steps.${way === 'on' ? 'on' : way}`, does, looks: true, run: async () => { const r = await pace.do(way); if (!r.ok) throw new Problem(r.did); const l = pace.offers(3); return { did: `${r.did}${l.length && way !== 'stop' ? `. Fits him next: ${l.map((o) => `"${o.pick}" (${o.piece})`).join(', ')}` : ''}` }; } });
export const commands: Command[] = [
  { name: 'steps.next', does: 'the two or three things that fit his business best and that he never saw or turned down: ask him which one, or whether you should show it', looks: true, run: () => { const l = pace.offers(3); if (!l.length) throw new Problem('He saw everything that fits him.'); return { did: l.map((o) => `"${o.pick}": ${o.say} (canvas.show ${o.piece})`).join(' · ') }; } },
  go('more', 'he wants to see more: the next thing that fits him comes at once'),
  go('faster', 'he wants it faster: things come one after the other, few words'),
  go('slower', 'slower, one thing at a time'),
  go('back', 'he wants to go back: the one before stands there again'),
  go('stop', 'stop: everything stands still, nothing is sent or signed'),
  go('on', 'go on after a stop'),
  go('no', 'he doesn\'t want what stands there: it goes, and it never comes back by itself'),
  go('empty', 'takes everything off the screen, what was made stays'),
  go('everything', 'shows him all of Kleegr at once, every page, when he asks for everything'),
  { name: 'steps.only', does: 'only that one thing stands there, everything else goes away: only the calendar', needs: { what: 'the calendar, the customers, who owes, his own list' }, looks: true, run: async (a) => { const r = await pace.do(`only ${a.what}`); if (!r.ok) throw new Problem(r.did); return { did: r.did }; } },
  go('again', 'starts over: everything fresh, the empty screen'),
  go('other', 'he wants to try another business: the empty screen, and he says which'),
];
