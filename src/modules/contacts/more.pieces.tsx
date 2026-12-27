/** The deeper parts of customers on the empty screen. */
import type { Piece } from '@/canvas/types';
import { BigColors, BigColumn, BigFaces, BigGone, BigScore, BigTies } from './more/Big';
import { eventMeant } from './more/score';
import { tiesOf } from './more/tied';

const str = (v: unknown) => String(v ?? '').trim(), deals = (a: Record<string, unknown>) => /\b(deal|job|card|opportunit|order)/i.test(`${str(a.what)} ${str(a.which)}`);
export const pieces: Piece[] = [
  { name: 'score.card', label: 'Engagement Score', shows: 'points for customers: the highest on top, and for one of them what gave points and what took them', needs: { 'who?': 'one customer' }, at: '/contacts?tab=score', wide: 380, draw: (a, k) => <BigScore key={str(a.who)} who={str(a.who) && !eventMeant(str(a.when)) ? k.person(a.who).id : undefined} />, try: 'press one, and you see where the points come from; give some yourself', for: ['score.why', 'score.give', 'score.make', 'score.use', 'contact.sort'], next: ['manual.round', 'tint.card'] },
  { name: 'column.card', label: 'Dynamic columns', shows: 'a column the AI fills by itself: one question, and an answer at every customer', needs: { 'name?': 'which column' }, at: '/contacts?tab=contacts', wide: 384, draw: (a) => <BigColumn name={str(a.name ?? a.which)} />, try: 'press another question, and every line gets its answer', for: ['column.make', 'column.fill'], next: ['tint.card', 'score.card'] },
  { name: 'tint.card', label: 'Conditional colors', shows: 'customers in colors by a rule: who owes, who is quiet, who is a VIP', at: '/contacts?tab=contacts', wide: 380, draw: () => <BigColors />, try: 'press a rule on or off, and the colors change', for: ['tint.make'], next: ['score.card', 'gone.card'] },
  { name: 'tie.card', label: 'Associations', shows: 'one customer and who belongs to him: family, the accountant, the company', needs: { 'who?': 'name' }, at: '/contacts', wide: 376, draw: (a, k) => { const id = str(a.who) ? k.person(a.who).id : k.s.contacts.find((c) => tiesOf(k.s, c.id).length)?.id ?? k.person().id; return <BigTies key={id} who={id} />; }, try: 'press one, and you stand at that one', for: ['tie.make', 'tie.show'], next: ['contact.card', 'column.card'] },
  { name: 'gone.card', label: 'Restore', shows: 'somebody deleted, and back with one press, with every message', needs: { 'what?': 'customers or deals' }, at: (a) => (deals(a) ? '/opportunities?tab=restore' : '/contacts?tab=restore'), wide: 384, draw: (a) => <BigGone kind={deals(a) ? 'deal' : 'contact'} />, try: 'delete one, and bring it back', for: ['gone.back', 'gone.list'], next: ['contact.card', 'score.card'] },
  { name: 'faces.card', label: 'How a customer looks', shows: 'the boxes on a customer\'s page, each one there or away', at: '/contacts?tab=look', wide: 370, draw: () => <BigFaces />, try: 'press a box, and it leaves the page', for: ['faces.make'], next: ['tie.card', 'contact.card'] },
];
