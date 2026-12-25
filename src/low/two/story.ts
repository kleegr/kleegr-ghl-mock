/**
 * The first four switches of every trade, on one customer (one.ts): he writes and has his answer, somebody has the work, he knows where it's holding, it's paid. What each trade says comes from
 * its own example of the day; where it's holding and what it costs stand here. Every sentence: ten everyday words at most, and true.
 */
import { Hand } from '@/assistant/hand';
import { findTimes } from '@/store/fieldMath';
import { field, full, goes, me, money, S, stepOf, talkOf, trade, who, type One } from './one';
import type { Run, Switch } from './switches';

type C = One['c'];
const fill = (t: string, c: C, to = '') => t.replace(/\{first\}/g, c.firstName).replace(/\{to\}/g, to || 'we'), talks = (c: C, lines: string[]): Run => ['message.talk', { who: full(c), lines: lines.join(' | ') }], writes = (c: C, words: string, file?: string): Run => ['message.answered', { who: full(c), words, ...(file ? { file } : {}) }];
/** The visit it's about: the one that was just planned for him, or one he has coming that isn't billed yet. */
const visitOf = (o: One) => { const s = S(), mine = s.visits.find((v) => v.id === o.visit && v.status !== 'cancelled'); if (mine) return mine; const v = s.visits.filter((x) => x.status === 'pending' && +new Date(x.end) > Date.now()).sort((a, b) => +new Date(a.start) - +new Date(b.start)).find((x) => { const j = s.jobs.find((y) => y.id === x.jobId); return j?.contactId === o.c.id && !j.invoiceIds.length && (trade() === 'property-management' || j.lines.some((l) => l.qty * l.rate > 0)) && s.visits.filter((y) => y.jobId === j.id && y.status !== 'cancelled').length === 1; }); if (v) o.visit = v.id; return v; };
const man = (o: One) => { const v = visitOf(o); return S().users.find((u) => v?.userIds.includes(u.id))?.name.split(' ')[0] ?? ''; };
const today = (t: string) => new Date(t).toDateString() === new Date().toDateString(), day = (t: string) => { const d = new Date(t), h = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', ''); return `${today(t) ? 'today' : d.toLocaleDateString('en-US', { weekday: 'long' })} at ${h}`; };
/** The mortgage office begins with whoever's closing hangs on one paper. */
const loans = () => (trade() === 'mortgage' ? [who(S().tasks.find((x) => x.status === 'open' && /pay stub/i.test(x.title))?.contactId), ...S().opportunities.filter((o) => o.status === 'open').map((o) => who(o.contactId)).filter((c) => c && card(c))] : []);

/** 1. A customer writes, and gets the answer the owner would have given. Is his work under way already, he says thank you. */
const MORE = [['> Hi, can somebody come today?', 'Let me see who\u2019s free. Same address as always?', '> Yes, I\u2019m home', 'Good. You get a text with the hour.'], ['> What does it cost when somebody comes?', 'It stands in the text you get now. Should I send somebody?', '> Yes, please', 'Good. You get a text with the hour.']];
const DESK = [['> Can I talk to somebody today?', 'Sure. Is 4 o\'clock good for you?', '> Yes', 'Good, you get a call at 4.'], ['> Hi, did you get my papers?', 'Yes, we have all of them. You hear from us tomorrow.', '> Great, thank you!']];
const OWN: Record<string, string[]> = { 'real-estate': ['> Hi, is 40 Orchard Street still for sale?', 'It is. When do you want to see it?', '> Sunday afternoon', 'Good. You get the hour in a minute.'], mortgage: ['> Hi, what does the bank still need from me?', 'Only your last pay stub. A picture is enough.', '> You\'ll have it tonight', 'Good. Then your loan moves on.'] };
export const whatsapp: Switch = { key: 'whatsapp', name: 'Answer WhatsApp', sign: 'chat', rule: /somebody new writes/i, act: () => {
  const o = goes('whatsapp', 1, loans, true); if (!o) return; const c = o.c, late = o.did.length > 0, l = late ? ['> Thank you, that was fast!', 'Gladly. Do you need anything else?', '> No, all good'] : o.n ? (field() ? MORE : DESK)[(o.n - 1) % 2] : OWN[trade()] ?? talkOf()?.lines.split(' | ') ?? DESK[0];
  return { talk: c.id, first: `${c.firstName} writes on WhatsApp.`, run: [talks(c, l)], says: () => `${c.firstName} ${late ? 'is happy' : 'has an answer'}. you typed nothing.`, tile: () => `answered ${c.firstName}` };
} };

/** 2. Somebody has the work. A van: whoever is free. An office: a task with a name on it. Where people come in: a time. A shop: the order. */
const plan = (o: One): Run => {
  const s = S(), rents = trade() === 'property-management', l = s.products.filter((p) => p.kind === 'service' && p.price > 50 && p.price < 2500 && p.name.length < 30), x = o.n ? undefined : stepOf('job.plan'), like = x && l.find((p) => x.what.toLowerCase().split(/\W+/).some((y) => y.length > 4 && p.name.toLowerCase().includes(y)))?.name, w = x?.what && (rents || l.some((p) => p.name === x.what)) ? x.what : like ? like : rents ? ['Dripping faucet', 'Light in the hall'][o.n % 2] : l[o.n % Math.max(1, l.length)]?.name ?? 'Small repair', p = s.products.find((y) => y.name === w);
  const now = findTimes(s, { minutes: p?.minutes ?? 60, contactId: o.c.id, serviceIds: p ? [p.id] : [], from: Date.now(), days: 1 }).length > 0; return ['job.plan', { who: full(o.c), what: w, ...(now ? { when: 'today' } : {}) }];
};
/** Has he nothing coming, it's planned now: today when somebody still has an hour, else the first day anybody has. */
const plans = (o: One) => () => (visitOf(o) ? undefined : plan(o));
export const jobs: Switch = { key: 'jobs', name: 'Give out the jobs', sign: 'van', act: () => { const o = goes('jobs', 2); if (!o) return; const c = o.c; return { first: `Kleegr looks who\u2019s free for ${c.firstName}.`, run: [() => { const v = visitOf(o); if (!v) return plan(o); S().setFocus('visit', v.id); return ['screen.open', { where: '/field-services/schedule' }]; }, 80, () => { const v = visitOf(o); if (!v) return false; if (S().focus?.id !== v.id) S().setFocus('visit', v.id); }], says: () => (man(o) && man(o) !== me() ? `${man(o)} is free and has it. ${c.firstName} knows.` : `${c.firstName} is on your day. nobody called.`), tile: () => (man(o) && man(o) !== me() ? `${man(o)} has it` : `${c.firstName} is in`) }; } };
export const hands: Switch = { key: 'hands', name: 'Give out the work', sign: 'task', act: () => {
  const o = goes('hands', 2); if (!o) return; const c = o.c, x = o.n ? undefined : stepOf('task.add'), team = S().users.filter((u) => !u.isCurrentUser), to = x?.who && x.who !== 'me' && x.who !== me() ? x.who : team[o.n % Math.max(1, team.length)]?.name.split(' ')[0]; if (!to) return; o.to = to;
  return { run: [['task.add', { what: x?.what ?? `Call ${full(c)} at 4`, who: to, about: full(c), when: 'today' }]], says: () => `${to} has it. you told nobody.`, tile: () => `${to} has it` };
} };
export const book: Switch = { key: 'book', name: 'Fill my calendar', also: 'appointments bookings', sign: 'calendar', act: () => { const o = goes('book', 2); if (!o) return; const c = o.c, what = o.n ? undefined : trade() === 'real-estate' ? 'Showing, 40 Orchard Street' : stepOf('calendar.book')?.what; return { run: [['calendar.book', { who: full(c), ...(what ? { what } : {}) }]], says: () => `${c.firstName} is on your calendar. nobody called.`, tile: () => `${c.firstName} is in` }; } };
export const orders: Switch = { key: 'orders', name: 'Write up the orders', sign: 'box', act: () => { const o = goes('orders', 2); if (!o) return; const c = o.c, x = o.n ? undefined : stepOf('order.make'), p = S().products.find((y) => y.price > 5 && y.name.length < 26 && (y.stock === undefined || y.stock > 6)); if (!x && !p) return; return { run: [['order.make', { who: full(c), what: x?.what ?? `2 ${p!.name}`, way: 'shipping' }]], says: () => `${c.firstName}\u2019s order is in, and paid.`, tile: () => 'it\u2019s in, paid' }; } };
/** The mortgage office: what holds up a closing is a paper. */
export const papers: Switch = { key: 'papers', name: 'Chase the papers', also: 'documents', sign: 'paper', act: () => {
  const o = goes('papers', 2, loans); if (!o) return; const c = o.c, what = ['last pay stub', 'bank statement from November', 'insurance paper for the house'][o.n % 3], short = what.replace(/^last | (from|for) .*$/g, ''), t = S().tasks.find((x) => x.status === 'open' && x.contactId === c.id && /pay stub/i.test(x.title));
  return { talk: c.id, first: `one paper is missing from ${c.firstName}.`, run: [talks(c, [`Hi ${c.firstName}, did you find the ${what}? A picture is enough.`, '> Here it is, just took a picture', 'Got it, thank you!']), () => { if (t) S().moveTask(t.id, 'done'); }], says: () => `${c.firstName} sent it. you didn\u2019t call anybody.`, tile: () => `${short} is here` };
} };
/** The contractor: what the client wants extra is signed before anybody touches it. */
export const extra: Switch = { key: 'extra', name: 'Put it on paper', also: 'sign extras', sign: 'paper', act: () => { const o = goes('extra', 2), x = o && !o.n ? stepOf('paper.make') : undefined; if (!o) return; const c = o.c; return { first: `${c.firstName} wants something extra.`, run: [['paper.make', { who: full(c), what: x?.what ?? 'Two more outlets', kind: 'extra', amount: x?.amount ?? '450' }], 1500, ['paper.sign', { who: full(c), signed: 'yes' }]], says: () => `it\u2019s on paper, and ${c.firstName} signed.`, tile: () => 'signed' }; } };
export const follow: Switch = { key: 'follow', name: 'Follow up for me', sign: 'bell', act: () => { const o = goes('follow', 3); if (!o) return; const c = o.c; return { talk: c.id, first: `${c.firstName} saw the house. Kleegr writes.`, run: [talks(c, [`Hi ${c.firstName}, how did you like ${o.n ? 'the house' : '40 Orchard Street'}?`, '> We love it. What do we do now?', 'You make an offer. It\u2019s on paper for you today.'])], says: () => `${c.firstName} wants the house. you didn\u2019t call.`, tile: () => `${c.firstName} wants it` }; } };

/** 3. He knows where it's holding before he asks. "Where is it holding?" is what every owner hears all day (STRUGGLES.md, 38 of 75). */
const HOLDS: Record<string, [words: string, say: string, tile?: string, file?: string]> = {
  insurance: ['Here\u2019s your COI for Kestrel Builders. Good luck with the job!', '{first}\u2019s COI is out, and {first} knows.', '', 'COI, Kestrel Builders.pdf'],
  accounting: ['Hi {first}, we read your letter. Nothing to worry about: they want one more form, and {to} sends it today.', '{first}\u2019s letter is answered, and {first} knows.'],
  'medical-dental': ['Hi {first}, both of them are in, one after the other. You get a text the day before.', '{first} knows when to come. nobody called.'],
  'law-firm': ['Hi {first}, your closing moved on: the papers are out, and now the other side signs.', '{first}\u2019s closing moved on, and {first} knows.'],
  staffing: ['Hi {first}, all four are set for Sunday at 7. You get their names tonight.', '{first}\u2019s four people are set, and {first} knows.'],
  'auto-repair': ['Hi {first}, your car is ready. New brakes in front, no more noise. We\u2019re here until 6.', '{first}\u2019s car is ready, and {first} knows.'],
  'e-commerce': ['Hi {first}, your order just left, to the new address. It\u2019s with you tomorrow.', '{first}\u2019s order left, and {first} knows.'],
  restaurant: ['Hi {first}, your lunch is set: Tuesday at 12:30, for 25, in your office.', '{first}\u2019s lunch is set, and {first} knows.'],
  'salon-spa': ['Hi {first}, your wash and set is ready. We\u2019re here until 6.', '{first}\u2019s wash and set is ready, and {first} knows.'],
  'real-estate': ['Hi {first}, your offer is in. The owner answers by tomorrow night.', '{first}\u2019s offer is in, and {first} knows.'],
  construction: ['Hi {first}, the sink is in the island, and the walls are closed. Next week come the tiles.', '{first}\u2019s kitchen moved on, and {first} knows.'],
};
const ANY: [string, string] = ['Hi {first}, just so you know: {to} is on it. You hear from us today.', '{first} knows where it\u2019s holding. nobody called.'];
/** His card on the board, and the step it goes to. Never into "closed" or "lost" by itself. */
const card = (c: C) => { const s = S(), o = s.opportunities.find((x) => x.contactId === c.id && x.status === 'open' && x.pipelineId === s.pipelines[0]?.id), l = s.pipelines[0]?.stages ?? [], next = o && l[l.findIndex((x) => x.id === o.stageId) + 1]; return o && next && !/\bclosed\b|paid|lost|no\b|didn|went|somebody else/i.test(next.name) ? { o, next } : undefined; };
export const holds: Switch = { key: 'holds', name: 'Tell them where it\u2019s holding', also: 'status waiting know', sign: 'steps', rule: /on the way|we.re coming/i, act: () => {
  const o = goes('holds', trade() === 'real-estate' ? 4 : 3, loans); if (!o) return; const c = o.c, to = o.to ?? S().users.find((u) => !u.isCurrentUser)?.name.split(' ')[0];
  if (field() && !HOLDS[trade()]) { // a job: he's on the way, or he comes that day
    const there = () => { const v = visitOf(o); return !!v && today(v.start) && v.status === 'pending'; };
    return { first: `${c.firstName} wants to know where it\u2019s holding.`, run: [plans(o), () => { const v = visitOf(o); if (!v) return false; return there() ? ['job.status', { who: full(c), is: 'on the way' }] : talks(c, ['> So when is he coming?', `${man(o) || 'He'} comes ${day(v.start)}. You get a text when he\u2019s on the way.`]); }],
      says: () => (visitOf(o)?.status === 'onway' ? `${man(o)} is on the way, and ${c.firstName} knows.` : `${c.firstName} knows when ${man(o) || 'somebody'} comes. nobody called.`), tile: () => `${c.firstName} knows` };
  }
  const k = trade() === 'mortgage' || !o.n ? card(c) : undefined;
  if (trade() === 'mortgage') { if (!k) return; return { first: `${c.firstName} wants to know where it\u2019s holding.`, run: [['deal.move', { which: k.o.name, step: k.next.name }], 1700, writes(c, `Hi ${c.firstName}, good news: your loan moved on. It\u2019s at \u201c${k.next.name}\u201d now.`)], says: () => `${c.firstName}\u2019s loan moved on, and ${c.firstName} knows.`, tile: () => `${c.firstName} knows` }; }
  if (trade() === 'retail') return { first: `${c.firstName} wants to know where it\u2019s holding.`, run: [() => (o.did.includes('orders') ? undefined : ['order.make', { who: full(c), what: stepOf('order.make')?.what ?? `2 ${S().products[0]?.name}`, way: 'shipping' }]), ['order.out', { which: full(c) }]], says: () => `${c.firstName}\u2019s order is on the way, and ${c.firstName} knows.`, tile: () => `${c.firstName} knows` };
  const h = o.n ? undefined : HOLDS[trade()], [words, say] = h ?? ANY; return { talk: c.id, first: `${c.firstName} wants to know ${trade() === 'medical-dental' ? 'when to come' : 'where it\u2019s holding'}.`, run: [900, writes(c, fill(words, c, to), h?.[3]), 700], says: () => fill(say, c, to), tile: () => `${c.firstName} knows` };
} };

/** Where people come in, that's what they ask. */
export const remind: Switch = { ...holds, name: 'Remind them to come', also: 'reminders appointment' };

/** 4. It's paid. A job: done, billed and paid on its own page. An office: the bill goes out and comes back paid. */
const COSTS: Record<string, [what: string, amount: string]> = { insurance: ['Umbrella, one million', '390'], accounting: ['The letter, answered', '150'], 'medical-dental': ['Checkup, two children', '240'], 'law-firm': ['Closing, buying a house', '1850'], staffing: ['Four people, packing, 8 hours', '800'], 'auto-repair': ['Front brakes', '486'], restaurant: ['Lunch buffet, 25 people', '850'], 'salon-spa': ['Wash and set', '65'], construction: ['Sink into the island', '1850'] };
export const paid: Switch = { key: 'paid', name: 'Get me paid', also: 'bills invoices billing money payments', sign: 'money', act: () => {
  const o = goes('paid', 4); if (!o) return; const c = o.c; let sum = 0;
  if (field() && !COSTS[trade()] && trade() !== 'property-management') {
    const v = () => visitOf(o), bill = () => S().invoices.filter((x) => x.jobId === v()?.jobId).pop(), rings = () => { const b = bill(); if (b) setTimeout(() => void Hand.ring({ id: b.id, text: b.number }), 80); };
    return { first: `the job at ${c.lastName} is done.`, run: [plans(o), () => { if (!v()) return false; S().setFocus('job', v()!.jobId); return ['screen.open', { where: '/field-services/jobs' }]; }, 60, () => S().setFocus('job', v()!.jobId), 900, () => S().setVisitStatus(v()!.id, 'completed'), 800, () => { if (!bill()) S().invoiceJob(v()!.jobId); const b = bill(); if (!b) return false; if (b.status === 'draft') S().sendInvoice(b.id); rings(); }, 1500, () => { const b = bill()!; sum = b.total; if (b.status !== 'paid') S().payInvoice(b.id, 'card'); rings(); }], says: () => `the bill went out, and ${c.firstName} paid.`, tile: () => `${money(sum)} is in` };
  }
  const rent = trade() === 'property-management', p = S().products.find((x) => (rent ? /^rent/i.test(x.name) : x.price > 40 && x.price < 2500)), [what, amount] = (!o.n && COSTS[trade()]) || [rent ? 'Rent, January' : p?.name ?? 'Your order', String(p?.price ?? 250)]; sum = +amount;
  return { first: rent ? `the rent is due. Kleegr asks ${c.firstName}.` : `${c.firstName}\u2019s bill goes out, with a pay button.`, run: [() => (S().invoices.some((x) => x.contactId === c.id && x.name === what && x.status !== 'paid') ? undefined : ['invoice.make', { who: full(c), what, amount, send: 'yes' }]), 1700, () => { const b = S().invoices.filter((x) => x.contactId === c.id && x.name === what || (x.contactId === c.id && x.total >= +amount && x.status === 'sent')).pop(); if (b && b.status !== 'paid') { sum = b.total; S().payInvoice(b.id, 'card'); setTimeout(() => void Hand.ring({ text: money(b.total) }), 120); } }], says: () => (rent ? `the rent is in. you didn\u2019t ask anybody.` : `the bill went out, and ${c.firstName} paid.`), tile: () => `${money(sum)} is in` };
} };
export const rent: Switch = { ...paid, name: 'Collect the rent' };
export const closing: Switch = { key: 'closing', name: 'Set the closing', sign: 'calendar', act: () => { const o = goes('closing', 4, loans); if (!o) return; const c = o.c, d = S().opportunities.find((x) => x.contactId === c.id && x.status === 'open')?.name.split(', ')[1]; return { first: `${c.firstName} is clear to close.`, run: [() => { const k = S().opportunities.find((x) => x.contactId === c.id && x.status === 'open'), l = S().pipelines[0].stages, i = l.findIndex((x) => /clear to close/i.test(x.name)); return k && i >= 0 && l.findIndex((x) => x.id === k.stageId) < i ? ['deal.move', { which: k.name, step: l[i].name }] : undefined; }, 900, ['calendar.book', { who: full(c), what: `Closing${d ? `, ${d}` : ''}` }]], says: () => `${c.firstName}\u2019s closing is on your calendar.`, tile: () => 'closing is set' }; } };
export const happy: Switch = { key: 'happy', name: 'Ask for reviews', sign: 'star', rule: /review/i, act: () => { const o = goes('happy', 4); if (!o) return; const c = o.c; return { run: [['review.ask', { who: full(c) }]], says: () => `${c.firstName} was happy. Kleegr asked for a review.`, tile: () => `asked ${c.firstName}` }; } };
