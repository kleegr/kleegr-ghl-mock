/** What the brain can do with his speed. The words he says for it alone never get that far: visit/pace.ts hears them itself, in the same second. */
import { Problem, type Command } from '@/assistant/types';
import type { Way } from './hears';
import { pace } from '@/visit/pace';
import { whose } from '@/visit/whose';

const go = (way: Way, does: string): Command => ({ name: `steps.${way === 'on' ? 'on' : way}`, does, looks: true, run: async () => { const r = await pace.do(way); if (!r.ok) throw new Problem(r.did); const l = pace.offers(3); return { did: `${r.did}${l.length && way !== 'stop' ? `. Fits him next: ${l.map((o) => `"${o.pick}" (${o.piece})`).join(', ')}` : ''}` }; } });
/** What bothers somebody, by the place in his Kleegr where he sees it end. For the thinking part: it knows what he means, and the page does the rest. */
const NEEDS: Record<Place_, string> = { night: 'missed calls, nobody picks up, he is out or asleep', talk: 'WhatsApp, texts, the same questions all day, nobody answered', owe: 'who still owes him, chasing money', bill: 'bills go out late, getting paid by card', price: 'prices and quotes take long or get no answer', day: 'who goes where, appointments, two at one place', sick: 'a worker is sick or doesn\'t come', stand: 'where each job stands, what is stuck, a mess, everything in one place', paper: 'papers and signatures that are missing', tasks: 'who does what, forgetting, all in his head', helper: 'no computer, always in the car, wants to say it and it happens, his own assistant', people: 'one customer and everything about him, his list', own: 'they ask and disappear, following up, the thing of his own trade', stars: 'reviews, nobody knows him', week: 'how much came in, is he making money', site: 'his website and forms', team: 'who may see what, trust, private', program: 'the program he has already', person: 'he says who by him does what ("my wife does the bills", "Yossi answers the phones"): that one is in, and sees only that. The words then in just this way: who, does, what' };
type Place_ = 'night' | 'talk' | 'owe' | 'bill' | 'price' | 'day' | 'sick' | 'stand' | 'paper' | 'tasks' | 'helper' | 'people' | 'own' | 'stars' | 'week' | 'site' | 'team' | 'program' | 'person';
const need: Command = { name: 'shows.need', does: `he tells what bothers him or how it goes by him, plainly or in half a sentence: brings the page where he sees that end, and it happens there. One of: ${Object.entries(NEEDS).map(([k, x]) => `${k} (${x})`).join('; ')}`, needs: { what: 'one of these words', 'words?': 'what he said', 'says?': 'one sentence that ends HIS trouble in his own words, only when it is true for that page' }, looks: true, run: (a) => {
  const k = String(a.what ?? '').trim().toLowerCase() as Place_, l = (globalThis as { klLeads?: { on: boolean; needs?: (k: Place_, w: string, says?: string) => void } }).klLeads; if (!(k in NEEDS)) throw new Problem(`What is one of: ${Object.keys(NEEDS).join(', ')}.`); if (!l?.on || !l.needs) throw new Problem('Not here. Use the order for it.'); if (k === 'person' && !whose(String(a.words ?? ''))) throw new Problem('Say it like "my wife does the bills". Something else: staff.new.'); l.needs(k, String(a.words ?? ''), String(a.says ?? '')); return { did: `brought what answers that: ${k}` };
} };
export const commands: Command[] = [
  need,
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
