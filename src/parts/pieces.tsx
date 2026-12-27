/** What a visitor makes his own, cut into pieces: his list, his field, his look, who may see what, his menu (BUILD-SYSTEM.md, "Blank start and pieces"). */
import type { Args, Kit, Piece } from '@/canvas/types';
import { useStore } from '@/store/useStore';
import { useCanvas } from '@/canvas/state';
import { OwnFieldCard, OwnListCard, OwnLookCard, OwnMenuCard, WhoSeesCard, fieldFor, listFor, workerFor } from './Big';
import { beginsWith } from './his';
import { DateCard, dateFor } from './Remind';
import { kindFrom } from './make';
import { source } from './source';
import { These } from '@/tools/These';
import { kindOf } from '@/tools/of';
import { thing } from '@/tools/things';

const said = (x: unknown) => String(x ?? '').trim();
/** A field or a button on a record, or a list by itself: that's another piece. */
const small = (a: Args) => { const k = kindFrom(said(a.kind)); return k === 'field' || (!k && !!said(a.where) && !said(a.fields) && /^(on|in) /.test(said(a.where))); };
const listAt = (a: Args, k: Kit) => `/lists/${listFor(k.s, a.list ?? a.name ?? a.what)?.id ?? listFor(k.s)?.id ?? ''}`;
const fieldAt = (a: Args, k: Kit) => { const f = fieldFor(k.s, a.name ?? a.field); return source(k.s, f?.on ?? 'customers')?.path.split('?')[0] ?? '/contacts'; };

/** In his small Kleegr at the end his list is only his list: no tabs, no filters, no boxes to tick. */
const QUIET = { hide: '[data-tour="lists.page"]>div:nth-child(2),[data-tour="lists.page"]>div:nth-child(3),[data-tour="lists.page"] table input.tick,[data-tour="lists.page"] [aria-label="More"],[data-tour="lists.page"] table :is(td,th):first-child', look: { '[data-tour="lists.page"]>div:last-child': 'padding-top:16px', '[data-tour="lists.page"] table': 'font-size:15px' } };

export const pieces: Piece[] = [
  { name: 'several', label: 'The list', shows: 'any list, one line each with what it is about at the right: his customers by who owes most, the cheapest price first, the late tasks; and when something is done to many at once, every line as it changes', needs: { what: 'customers, tasks, bills, estimates, papers, prices, appointments, tickets, chats, reviews', 'which?': 'only which ones', 'by?': 'the order: who owes most, name, cheapest, newest' }, at: (a) => thing(said(a.kind) || kindOf(a.what) || '')?.page ?? '/contacts', wide: 380,
    draw: (a) => <These key={Array.isArray(a.many) ? a.many.join() : said(a.what)} a={a} />, try: 'press a line and it opens', for: ['record.show'], next: ['contact.card', 'talk'] },
  { name: 'own.list', shows: 'a list of his own, line by line, each with where it stands', needs: { 'list?': 'its name: Keys, Permits. Missing = the newest one' }, at: listAt, wide: 360, high: 322, end: QUIET,
    draw: (a) => <OwnListCard key={said(a.list ?? a.what)} name={a.list ?? a.what} />, try: 'press the colored word on a line and it goes one step on; press the line and it opens', for: ['list.*', 'part.change'], next: ['own.field', 'own.menu', 'talk'] },
  { name: 'own.new', shows: 'what he just asked for, while it comes in: a list, or a field on a customer', needs: { name: 'what he calls it', 'kind?': 'list or field' }, at: (a, k) => (small(a) ? fieldAt(a, k) : listAt(a, k)), wide: 360, end: QUIET,
    draw: (a, k) => (small(a) ? <OwnFieldCard key={said(a.name)} name={a.name ?? a.fields} who={k.person(a.who)} deal={k.deal(a.who)} /> : <OwnListCard key={said(a.name)} name={a.name} />), try: 'press the colored word on a line, or fill his field in', for: ['part.make'], next: ['own.menu', 'talk'] },
  { name: 'own.field', shows: 'one customer or job with a field that only he has', needs: { 'field?': 'its name: Gate code', 'who?': 'on whom' }, at: fieldAt, wide: 360, high: 300,
    draw: (a, k) => <OwnFieldCard key={said(a.field)} name={a.field} who={k.person(a.who)} deal={k.deal(a.who)} />, try: 'press what fits, or write in it', next: ['own.list', 'own.menu'] },
  { name: 'own.date', shows: 'one date out of his own list, and the text that goes out before it by itself', needs: { 'list?': 'which list', 'field?': 'which date' }, at: (a, k) => `/lists/${dateFor(k.s, a.list, a.field)?.list.id ?? ''}`, wide: 360, high: 366, end: QUIET,
    draw: (a) => <DateCard key={`${said(a.list)} ${said(a.field)}`} list={a.list} field={a.field} />, try: 'press how long before, and the day and the words change', for: ['list.remind'], next: ['own.list', 'talk'] },
  { name: 'own.look', shows: 'his bill with his name, his logo and his color', at: '/payments?tab=invoices', wide: 360, high: 386,
    draw: () => <OwnLookCard />, try: 'press another color, the logo, the line and the button take it', for: ['business.look', 'paper.look'], next: ['invoice.pay', 'own.menu'] },
  { name: 'own.who', shows: 'one of his people, and the money that person sees or doesn\'t', needs: { 'worker?': 'a name, or what the person does: driver, secretary', 'name?': 'only for somebody new', 'hide?': 'money, or one part: reports, contacts' }, at: (a, k) => `/settings/staff/${workerFor(k.s, a.worker ?? a.who)?.id ?? ''}`, wide: 360, high: 352,
    draw: (a) => <WhoSeesCard key={said(a.name)} who={a.worker ?? a.who} fresh={a.name} does={a.does} about={a.hide ?? a.show} />, try: 'press the switch: the money comes and goes on that person\'s screen', for: ['staff.*'], next: ['own.menu', 'deal.board'] },
  { name: 'own.menu', shows: 'his menu, only with what he uses', at: () => useCanvas.getState().stands.filter((x) => x.name !== 'own.menu' && x.path && x.path !== '/').pop()?.path ?? '/', wide: 344, high: 412, ready: () => beginsWith(),
    draw: () => <OwnMenuCard />, try: 'press the x and a part goes out; press a purple one and it comes in', for: ['part.*', 'menu.*', 'view.*'], next: ['own.look', 'own.who'] },
];

/** A list he asked for isn't there yet when its piece comes: as soon as it is, the piece belongs to its page, and at the end it stands in his menu. */
let lists = useStore.getState().lists;
useStore.subscribe((s) => { if (s.lists === lists) return; lists = s.lists; const c = useCanvas.getState(); if (!c.on) return; const at = c.stands.map((x) => (x.name === 'own.new' && !small(x.args) ? { ...x, path: `/lists/${listFor(s, x.args.name)?.id ?? ''}` } : x)); const now = at.find((x, i) => x.path !== c.stands[i].path); if (now) useCanvas.setState({ stands: at, kept: { ...c.kept, [now.path!]: { name: now.name, args: now.args } } }); });
