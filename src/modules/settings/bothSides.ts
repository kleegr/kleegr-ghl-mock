/**
 * What goes between Kleegr and another program, for every card on the page Integrations: which side something happens on, what it does in here for real, and what then stands over there.
 * The ways are the true ones out of data/industries/connects.json ("goes"): Wave doesn't hear that a bill got paid, Monday.com only gets lines, Shopify only sends in. Nothing here is a picture of another maker's page.
 * Everything is made with his own trade: his goods, his people, his next free hour.
 */
import { create } from 'zustand';
import { wantsOf } from '@/data/industries/dress';
import { newWants } from '@/people/first-words';
import { GOES } from '@/modules/payments/lib/billing';
import { newPeople } from '@/store/industry';
import { useStore, type StoreState } from '@/store/useStore';
import type { Channel, Contact, Invoice } from '@/types';
import { fullName, moneyCents } from '@/utils';

export interface Row { id: string; a: string; b?: string; tag?: string; /** Green: paid, done, answered. */ good?: boolean }
export type Way = 'over' | 'in';
/** What a press gets in its hand: a line over there, a pause, and the arrow that runs from one side to the other. */
export interface Tools { there(r: Row): void; change(id: string, r: Partial<Row>): void; /** This one isn't over there yet, until the arrow arrived. */ hold(id: string): () => void; run(w: Way): Promise<void>; wait(ms: number): Promise<void> }
export interface Try { id: string; say: string; /** Does it, and says in one short line what stands where now. */ does(t: Tools): Promise<string> }
export interface Scene { /** Head of the list in here, and of the one over there. */ ours: string; theirs: string; way: Way | 'both'; here(s: StoreState): Row[]; there(s: StoreState): Row[]; none?: string; tries: Try[]; /** What doesn't go: said plainly. */ not?: string }

/** What came in over there during this visit. It goes with the visitor. */
export const useOther = create<{ who: string; rows: Record<string, Row[]> }>(() => ({ who: '', rows: {} }));
const S = useStore.getState, visitor = () => String(S().visitor ?? '');
export const others = (app: string, r = useOther.getState()): Row[] => (r.who === visitor() ? r.rows[app] ?? [] : []);
export const addOther = (app: string, row: Row) => useOther.setState((r) => ({ who: visitor(), rows: { ...(r.who === visitor() ? r.rows : {}), [app]: [row, ...others(app, r).filter((x) => x.id !== row.id)] } }));
export const changeOther = (app: string, id: string, x: Partial<Row>) => useOther.setState((r) => ({ rows: { ...r.rows, [app]: others(app, r).map((y) => (y.id === id ? { ...y, ...x } : y)) } }));

/* ── his own things ── */
const small = (x: string) => (/^[A-Z][a-z]/.test(x) ? x[0].toLowerCase() + x.slice(1) : x);
/** What he sells every day first, the biggest things last. */
const goods = () => { const l = S().products.filter((p) => p.price > 0 && !/deposit|fee|gift|late/i.test(p.name)).sort((a, b) => a.price - b.price), m = l.length > 3 ? l.slice(0, Math.ceil(l.length * 0.7)) : l; return m.length ? m : S().products; };
let turn = 0;
const thing = () => { const l = goods(); return l[turn++ % Math.max(1, l.length)]; };
const want = () => { const k = S().plan.kit, l = newWants(k), m = l.length ? l : Object.values(wantsOf(k) ?? {}).map((x) => String(x[0])).filter((x) => x.length < 36); return m[turn++ % Math.max(1, m.length)] ?? thing()?.name ?? 'A price'; };
const nameOf = (id?: string) => { const c = S().contacts.find((x) => x.id === id); return c ? fullName(c) : ''; };
const day = (x: string | number) => new Date(x).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), hour = (x: string | number) => new Date(x).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
/** Somebody of his who can be written to and has no bill, talk or booking in the way. */
const one = (fits: (c: Contact) => boolean = () => true): Contact => { const l = S().contacts.filter((c) => c.firstName && c.lastName && !c.dnd), m = l.filter(fits); return (m.length ? m : l)[turn++ % Math.max(1, (m.length ? m : l).length)]; };
/** Somebody new comes in from there: on the customers, on the board, with what it's about. */
export function comes(source: string, about = want()): { c: Contact; about: string } {
  const n = newPeople(1, about)[0], c = S().addContact({ firstName: n.firstName, lastName: n.lastName, phone: n.phone, email: n.email, source, tags: [...new Set([...(n.tags ?? []), source.toLowerCase()])] });
  S().updateContact(c.id, { town: n.town, street: n.street, zip: n.zip, customFields: n.customFields }); S().addContactNote(c.id, `From ${source}. Asks about: ${small(about)}.`); return { c, about };
}
const board = (c: Contact, about: string, source: string) => { const b = S().pipelines[0]; if (!b) return; const o = S().addOpportunity({ name: `${c.lastName}, ${small(about)}`, contactId: c.id, pipelineId: b.id, stageId: b.stages[0].id, monetaryValue: goods().find((p) => p.name.toLowerCase() === about.toLowerCase())?.price ?? 0, status: 'open', source }); S().revealDeal(o.id); };
const books = (who: Contact, title: string, notes: string, where?: string) => { const cal = S().calendars[0], at = S().freeTimes(cal?.id, 1, 30)[0] ?? Date.now() + 864e5; return S().addAppointment({ calendarId: cal.id, contactId: who.id, title, startTime: new Date(at).toISOString(), endTime: new Date(at + 36e5).toISOString(), notes, ...(where ? { location: where } : {}) }); };

/* ── the lists ── */
const bills = (s: StoreState) => [...s.invoices].filter((v) => v.status !== 'draft').sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt));
const bill = (v: Invoice, paid = 'Paid', open = 'Open'): Row => ({ id: v.id, a: `${v.number}, ${nameOf(v.contactId)}`, b: moneyCents(v.total), tag: v.status === 'paid' ? paid : open, good: v.status === 'paid' });
const next = (s: StoreState) => [...s.appointments].filter((a) => a.status !== 'cancelled' && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime));
const newest = (s: StoreState) => [...s.contacts].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).map((c): Row => ({ id: c.id, a: fullName(c), b: c.source, tag: undefined }));
const from = (source: string) => (s: StoreState) => s.contacts.filter((c) => c.source === source).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).map((c): Row => ({ id: c.id, a: fullName(c), b: s.opportunities.find((o) => o.contactId === c.id)?.name.split(', ').slice(1).join(', ') || c.town, tag: s.opportunities.some((o) => o.contactId === c.id) ? 'On the board' : 'Customer', good: true }));

const accounts = (name: string): Scene => ({
  ours: 'Your bills', theirs: `Bills in ${name}`, way: name === 'Wave' ? 'over' : 'both', here: (s) => bills(s).map((v) => bill(v)), there: (s) => bills(s).map((v) => (name === 'Wave' ? { ...bill(v), tag: 'There', good: true } : bill(v))),
  not: name === 'Wave' ? 'That it got paid, you mark in Wave yourself.' : name === 'QuickBooks' ? 'What gets paid in QuickBooks itself doesn\'t come back.' : undefined,
  tries: [
    { id: 'bill', say: 'Send a bill', async does(t) { const c = one((x) => !S().invoices.some((v) => v.contactId === x.id && v.status !== 'paid')), p = thing(), v = S().addInvoice({ contactId: c.id, name: p?.name ?? 'Invoice', items: [{ name: p?.name ?? 'Work', unitPrice: p?.price || 250, ...(p ? { productId: p.id } : {}) }] }), free = t.hold(v.id); S().sendInvoice(v.id); await t.run('over'); free(); return `${v.number} for ${fullName(c)} is in ${name}.`; } },
    ...(name === 'Wave' ? [] : [{ id: 'paid', say: 'The customer pays', async does(t: Tools) { const v = bills(S()).find((x) => x.status !== 'paid') ?? S().invoices.find((x) => x.status !== 'paid' && x.status !== 'draft'); if (!v) return 'Every bill is paid already.'; await t.wait(200); S().payInvoice(v.id, 'card'); await t.run('over'); return `${nameOf(v.contactId)} paid ${moneyCents(v.total)}, and ${name} knows it too.`; } }]),
    ...(name === 'Wave' ? [] : [{ id: 'customer', say: `A new customer in ${name}`, async does(t: Tools) { const { c } = comes(name); t.there({ id: c.id, a: fullName(c), b: 'New customer', tag: 'Customer' }); await t.run('in'); return `${fullName(c)} stands with your customers here.`; } }]),
  ],
});
const calendar = (name: string, way: Scene['way'] = 'both'): Scene => ({
  ours: 'Your calendar', theirs: name, way, here: (s) => next(s).map((a) => ({ id: a.id, a: a.contactId ? `${nameOf(a.contactId) || a.title}` : a.title, b: `${day(a.startTime)}, ${hour(a.startTime)}`, tag: a.notes?.startsWith('From ') ? a.notes.replace(/^From /, '').split('.')[0] : undefined })), there: (s) => (way === 'in' ? [] : next(s).map((a) => ({ id: a.id, a: nameOf(a.contactId) || a.title, b: `${day(a.startTime)}, ${hour(a.startTime)}` }))), none: 'Nothing yet',
  tries: [
    ...(way === 'in' ? [] : [{ id: 'book', say: 'Somebody books here', async does(t: Tools) { const c = one((x) => !next(S()).some((a) => a.contactId === x.id)), a = books(c, S().calendars[0]?.name ?? 'Visit', 'Booked here'), free = t.hold(a.id); await t.run('over'); free(); return `${fullName(c)}, ${day(a.startTime)} at ${hour(a.startTime)}: in both now.`; } }]),
    way === 'in' ? { id: 'in', say: `Somebody books on ${name}`, async does(t) { const { c } = comes(name), at = S().freeTimes(S().calendars[0]?.id, 1, 30)[0] ?? Date.now() + 864e5; t.there({ id: `t_${c.id}`, a: fullName(c), b: `${day(at)}, ${hour(at)}` }); await t.run('in'); books(c, S().calendars[0]?.name ?? 'Visit', `From ${name}.`); return `${fullName(c)} stands on your calendar, and with your customers.`; } }
      : { id: 'busy', say: `You block an hour on ${name}`, async does(t) { const cal = S().calendars[0], at = S().freeTimes(cal?.id, 1, 60)[0] ?? Date.now() + 864e5; t.there({ id: `t_${at}`, a: 'Busy', b: `${day(at)}, ${hour(at)}`, tag: 'Yours' }); await t.run('in'); S().addAppointment({ calendarId: cal.id, contactId: '', title: `Busy on ${name}`, startTime: new Date(at).toISOString(), endTime: new Date(at + 36e5).toISOString(), blocked: true }); return `${day(at)} at ${hour(at)} is taken here too. Nobody can book it.`; } },
  ],
});
const meetings = (name: string): Scene => ({
  ours: 'Your calendar', theirs: `Meetings in ${name}`, way: 'over', here: (s) => next(s).map((a) => ({ id: a.id, a: nameOf(a.contactId) || a.title, b: `${day(a.startTime)}, ${hour(a.startTime)}`, tag: a.location?.startsWith(name) ? `${name} link` : undefined, good: a.location?.startsWith(name) })), there: (s) => next(s).filter((a) => a.location?.startsWith(name)).map((a) => ({ id: a.id, a: `${nameOf(a.contactId) || a.title}`, b: `${day(a.startTime)}, ${hour(a.startTime)}` })), none: 'No meeting yet',
  tries: [{ id: 'book', say: 'Somebody books a meeting', async does(t) { const c = one((x) => !next(S()).some((a) => a.contactId === x.id)), a = books(c, S().calendars[0]?.name ?? 'Meeting', 'Booked here'); await t.run('over'); S().updateAppointment(a.id, { location: `${name}, its own link` }); S().write(c.id, `Hi ${c.firstName}, see you ${day(a.startTime)} at ${hour(a.startTime)}. The ${name} link for it is in here.`, { auto: 'Meeting link' }); return `The link is made, and ${c.firstName} has it by text.`; } }],
});
const letters = (name: string, kind: 'gmail' | 'outlook'): Scene => ({
  ours: 'Your inbox', theirs: name, way: 'both', here: (s) => s.conversations.filter((v) => v.channel === 'email').sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt)).map((v) => ({ id: v.id, a: nameOf(v.contactId), b: s.messages.filter((m) => m.conversationId === v.id).slice(-1)[0]?.body.replace(/\s+/g, ' ').slice(0, 60) })), there: () => [], none: 'Nothing new',
  tries: [
    { id: 'mail', say: 'A customer sends you a mail', async does(t) { const c = one((x) => !!x.email && !S().conversations.some((v) => v.contactId === x.id && v.channel === 'email')), w = small(want()), words = `Hi, it's ${c.firstName}. Can you tell me what it costs for ${w}? Thank you.`; if (!S().mailboxes.some((m) => m.kind === kind)) S().addMailbox({ kind, address: S().account.email }); t.there({ id: `t_${c.id}`, a: fullName(c), b: words }); await t.run('in'); S().hear(c.id, words, { channel: 'email', subject: 'A question' }); return `It stands on ${fullName(c)}, beside the calls and texts.`; } },
    { id: 'answer', say: 'Answer it from here', async does(t) { const v = S().conversations.filter((x) => x.channel === 'email').sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0]; if (!v) return 'No mail yet to answer.'; const c = S().contacts.find((x) => x.id === v.contactId)!, words = `Hi ${c.firstName}, gladly. I'm sending you the price today.`; S().sendMessage(v.id, words, { channel: 'email' }); await t.run('over'); t.there({ id: `s_${v.id}`, a: `You to ${fullName(c)}`, b: words, tag: 'Sent', good: true }); return `It went from your own address, and it's in ${name} under Sent.`; } },
  ],
});
const social = (name: string, channel: Channel): Scene => ({
  ours: 'Your inbox', theirs: name, way: 'both', here: (s) => s.conversations.filter((v) => v.channel === channel).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt)).map((v) => ({ id: v.id, a: nameOf(v.contactId), b: s.messages.filter((m) => m.conversationId === v.id).slice(-1)[0]?.body.replace(/\s+/g, ' ').slice(0, 60), tag: v.unread ? 'New' : undefined })), there: () => [], none: 'Nothing new',
  tries: [
    { id: 'message', say: `Somebody writes on ${name}`, async does(t) { const w = want(), { c } = comes(name, w), words = `Hi, I saw your page. How much is ${small(w)}?`; t.there({ id: `t_${c.id}`, a: fullName(c), b: words }); await t.run('in'); S().hear(c.id, words, { channel }); return `${fullName(c)} stands in your inbox, and with your customers.`; } },
    { id: 'answer', say: 'Answer from here', async does(t) { const v = S().conversations.filter((x) => x.channel === channel).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0]; if (!v) return `Nobody wrote on ${name} yet.`; const c = S().contacts.find((x) => x.id === v.contactId)!, words = `Hi ${c.firstName}, thanks for writing. When can we call you?`; S().sendMessage(v.id, words, { channel }); await t.run('over'); t.there({ id: `s_${v.id}`, a: S().account.name, b: words, tag: 'Answered', good: true }); return `${c.firstName} reads it on ${name}.`; } },
  ],
});
const form = (name: string, theirs: string, say: string): Scene => ({
  ours: 'New in here', theirs, way: 'in', here: from(name), there: () => [], none: 'Nobody yet',
  tries: [{ id: 'fill', say, async does(t) { const { c, about } = comes(name); t.there({ id: c.id, a: fullName(c), b: about }); await t.run('in'); board(c, about, name); return `${fullName(c)} stands with your customers and on the board.`; } }],
});
/** A list over there: a new line comes in, and what happens in here writes one there. */
const sheet = (name: string, theirs: string, line: string, way: Scene['way']): Scene => ({
  ours: way === 'over' ? 'Just happened here' : 'Your customers', theirs, way, here: (s) => (way === 'over' ? [...s.opportunities].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).map((o) => ({ id: o.id, a: o.name, b: o.monetaryValue ? moneyCents(o.monetaryValue) : undefined, tag: 'New' })) : newest(s)), there: () => [], none: 'Nothing yet',
  tries: [
    ...(way === 'over' ? [] : [{ id: 'row', say: line, async does(t: Tools) { const { c, about } = comes(name); t.there({ id: c.id, a: fullName(c), b: `${c.phone}, ${small(about)}` }); await t.run('in'); return `${fullName(c)} is a customer here now.`; } }]),
    { id: 'won', say: 'Somebody new asks for a price here', async does(t) { const { c, about } = comes('Website'); board(c, about, 'Website'); await t.run('over'); t.there({ id: `t_${c.id}`, a: `${c.lastName}, ${small(about)}`, b: c.phone, tag: 'New line' }); return `${fullName(c)} stands in ${name} too.`; } },
  ],
});
const tasks = (name: string): Scene => ({
  ours: 'Your tasks', theirs: `Tasks in ${name}`, way: 'both', here: (s) => s.tasks.filter((t) => t.status === 'open').sort((a, b) => +new Date(b.createdAt ?? 0) - +new Date(a.createdAt ?? 0)).map((t) => ({ id: t.id, a: t.title, b: s.users.find((u) => u.id === t.assigneeId)?.name.split(' ')[0] })), there: () => [], none: 'Nothing yet',
  tries: [
    { id: 'in', say: `Somebody makes a task in ${name}`, async does(t) { const c = one(), title = `Call ${fullName(c)} about ${small(want())}`; t.there({ id: `t_${c.id}`, a: title }); await t.run('in'); S().addTask({ title, contactId: c.id, dueDate: new Date(Date.now() + 864e5).toISOString() }); return 'It stands with the tasks here, with the customer on it.'; } },
    { id: 'over', say: 'Somebody new asks for a price here', async does(t) { const { c, about } = comes('Website'); board(c, about, 'Website'); await t.run('over'); t.there({ id: `o_${c.id}`, a: `Price for ${fullName(c)}: ${small(about)}`, tag: 'New' }); return `The task for it stands in ${name}.`; } },
  ],
});
const shop = (name: string): Scene => ({
  ours: 'Orders here', theirs: `Your ${name} store`, way: 'in', here: (s) => s.invoices.filter((v) => v.order).sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt)).map((v) => ({ id: v.id, a: `${v.number}, ${nameOf(v.contactId)}`, b: `${v.name}, ${moneyCents(v.total)}`, tag: v.status === 'paid' ? 'Paid' : 'Open', good: v.status === 'paid' })), there: () => [], none: 'No order yet', not: 'It goes one way: what you change here doesn\'t go back to the store.',
  tries: [
    { id: 'order', say: 'Somebody buys in your store', async does(t) { const p = thing(), { c } = comes(name, p?.name); t.there({ id: `t_${c.id}`, a: fullName(c), b: `${p?.name ?? 'An order'}, ${moneyCents(p?.price ?? 0)}`, tag: 'Paid', good: true }); await t.run('in'); S().placeOrder({ contactId: c.id, items: [{ name: p?.name ?? 'An order', unitPrice: p?.price ?? 0, ...(p ? { productId: p.id } : {}) }], from: 'shop', name: p?.name }); return `The order and ${fullName(c)} stand here. From now on you can text and call.`; } },
  ],
});
const reviews = (name: string, ours: string, say: string, b: string): Scene => ({
  ours, theirs: name, way: 'in', here: (s) => s.reviewRequests.map((r) => ({ id: r.id, a: nameOf(r.contactId), b: r.channel === 'email' ? 'Asked by email' : 'Asked by text', tag: r.status === 'reviewed' ? 'Answered' : 'Sent', good: r.status === 'reviewed' })), there: () => [], none: 'Nothing yet',
  tries: [{ id: 'done', say, async does(t) { const c = one((x) => !S().reviewRequests.some((r) => r.contactId === x.id)); t.there({ id: `t_${c.id}_${turn}`, a: fullName(c), b, tag: 'Done', good: true }); await t.run('in'); S().requestReview(c.id, { auto: name }); return `${c.firstName} just got the text that asks for a review.`; } }],
});

export const SCENES: Record<string, Scene> = {
  calendar: calendar('Google Calendar'), outlook: calendar('Outlook'), calendly: calendar('Calendly', 'in'), zoom: meetings('Zoom'), google: letters('Gmail', 'gmail'),
  facebook: social('Facebook', 'facebook'), instagram: social('Instagram', 'instagram'), tiktok: form('TikTok', 'The form under your video', 'Somebody fills in the form'),
  quickbooks: accounts('QuickBooks'), xero: accounts('Xero'), wave: accounts('Wave'),
  leads: form('Google Ads', 'The form under your ad', 'Somebody fills in the form'), linkedin: form('LinkedIn', 'Your form on LinkedIn', 'Somebody fills in the form'), jotform: form('Jotform', 'Your form in Jotform', 'Somebody fills in the form'), typeform: form('Typeform', 'Your form in Typeform', 'Somebody fills in the form'), googleforms: form('Google Forms', 'Your form in Google Forms', 'Somebody fills in the form'),
  sheets: sheet('Google Sheets', 'Your sheet', 'You type a new row in the sheet', 'both'), airtable: sheet('Airtable', 'Your Airtable list', 'You type a new row there', 'both'), notion: sheet('Notion', 'Your Notion list', 'You add a line there', 'both'), monday: sheet('Monday.com', 'Your Monday board', '', 'over'), klaviyo: sheet('Klaviyo', 'Your list in Klaviyo', 'Somebody signs up there', 'both'),
  webhook: sheet('your other program', 'Your other program', 'Something new comes in there', 'both'), asana: tasks('Asana'), clickup: tasks('ClickUp'), shopify: shop('Shopify'), woocommerce: shop('WooCommerce'),
  housecall: reviews('Housecall Pro', 'Asked for a review', 'You finish a job in Housecall Pro', 'Job finished'),
  slack: { ours: 'Just happened here', theirs: 'Your room in Slack', way: 'over', here: (s) => [...bills(s).filter((v) => v.status === 'paid').map((v): Row => ({ id: v.id, a: nameOf(v.contactId), b: `paid ${moneyCents(v.total)}`, good: true, tag: 'Paid' })), ...newest(s).map((r) => ({ ...r, tag: 'New' }))], there: () => [], none: 'Quiet',
    tries: [{ id: 'new', say: 'Somebody new comes in', async does(t) { const { c, about } = comes('Website'); board(c, about, 'Website'); await t.run('over'); t.there({ id: `t_${c.id}`, a: 'Kleegr', b: `New: ${fullName(c)}, ${c.town ?? c.phone}. Asks about ${small(about)}.` }); return `${fullName(c)} stands in the room, with what it's about.`; } }, { id: 'paid', say: 'A bill gets paid', async does(t) { const v = S().invoices.find((x) => x.status !== 'paid' && x.status !== 'draft'); if (!v) return 'Every bill is paid already.'; S().payInvoice(v.id, 'card'); await t.run('over'); t.there({ id: `t_${v.id}`, a: 'Kleegr', b: `${nameOf(v.contactId)} paid ${moneyCents(v.total)}, ${v.number}.`, good: true, tag: 'Paid' }); return `The room reads that ${nameOf(v.contactId)} paid ${moneyCents(v.total)}.`; } }] },
  clio: { ours: 'Your customers', theirs: 'Your clients in Clio', way: 'in', here: newest, there: () => [], none: 'Nothing yet', not: 'The cases, the hours and the bills stay in Clio.', tries: [{ id: 'client', say: 'A new client in Clio', async does(t) { const { c, about } = comes('Clio'); t.there({ id: c.id, a: fullName(c), b: about }); await t.run('in'); return `${fullName(c)} stands here, with phone and email.`; } }] },
  hubspot: { ours: 'Your customers here', theirs: 'Your list in HubSpot', way: 'in', here: newest, there: () => [], none: 'Not moved yet', tries: [{ id: 'move', say: 'Bring five of them over', async does(t) { const l = Array.from({ length: 5 }, () => comes('HubSpot')); l.forEach(({ c, about }) => t.there({ id: c.id, a: fullName(c), b: about, tag: 'Moved', good: true })); await t.run('in'); return 'Five customers, with their notes. The whole list goes the same way.'; } }] },
  payments: { ours: 'Your bills', theirs: 'Your account for cards', way: 'over', here: (s) => bills(s).map((v) => bill(v)), there: () => [], none: 'Nothing today', tries: [{ id: 'card', say: 'A customer pays by card', async does(t) { const v = S().invoices.find((x) => x.status !== 'paid' && x.status !== 'draft'); if (!v) return 'Every bill is paid already.'; S().payInvoice(v.id, 'card'); await t.run('over'); t.there({ id: `t_${v.id}`, a: nameOf(v.contactId), b: `${moneyCents(v.total)}, ${v.number}`, tag: 'On its way to your bank', good: true }); return `${moneyCents(v.total)} from ${nameOf(v.contactId)}. The money goes to your own account, never through ours.`; } }] },
};
/** Connected on this page, his books are connected on the page Accounting Sync too. */
export function books_on(id: string, on: boolean) { const to = { quickbooks: 'QuickBooks', xero: 'Xero', wave: 'Wave' }[id]; if (!to || !GOES[to]) return; const a = S().account, now = a.billing?.books; if (on ? now?.to === to : now?.to !== to) return; S().setAccount({ billing: { ...a.billing, books: on ? { to, since: new Date().toISOString() } : undefined } }); }
