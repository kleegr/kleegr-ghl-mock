/**
 * The first four switches of every trade. Each thing has two halves. Off: it lies there in the Kleegr above, somebody wrote and nobody answers, a job without a name, work that's done and no
 * bill. On: it's taken care of that second. Every sentence: ten everyday words at most, and true. Where it's holding is read off the card or the schedule.
 */
import { Hand } from '@/assistant/hand';
import { writes as types } from '@/people/live';
import { findTimes } from '@/store/fieldMath';
import type { Contact, Opportunity } from '@/types';
import { calm, field, full, hands as handsOf, me, money, S, take, trade, who } from './one';
import type { Run, Step, Switch } from './switches';
import { ANY, ASKS, CHATS, STEP, WORK, WORKS } from './talks';

type C = Contact;
const at = <T,>(l: T[], n: number) => l[n % l.length], fill = (t: string, c: C) => t.replace(/\{first\}/g, c.firstName), answers = (c: C, words: string): Run => ['message.answered', { who: full(c), words }], asks = (c: C, lines: string[]): Run => ['message.talk', { who: full(c), lines: lines.join(' | ') }];
const has = (c: C) => S().conversations.some((v) => v.contactId === c.id && !v.group), reads = (c: C): Run => ['message.read', { who: full(c) }], talkOf = (c: C) => () => (has(c) ? reads(c) : undefined);
/** He writes, and it lies there: his talk is open, and nothing comes after it. */
const wrote = (c: C, words: string): Step[] => { const old = has(c); return [() => (old ? reads(c) : undefined), () => { void types(c.id, words, { channel: 'whatsapp', at_once: true }); }, () => (old ? undefined : reads(c))]; };
const today = (t: string) => new Date(t).toDateString() === new Date().toDateString(), hour = (t: string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', ''), day = (t: string) => `${today(t) ? 'today' : new Date(t).toLocaleDateString('en-US', { weekday: 'long' })} at ${hour(t)}`;
const opens = (where: string, kind: Parameters<ReturnType<typeof S>['setFocus']>[0], id: () => string): Step[] => { const f = () => { const x = id(); if (x) S().setFocus(kind, x); }; return [() => { f(); return ['screen.open', { where }]; }, 60, f]; };
const ring = (id: string, text = '') => setTimeout(() => void Hand.ring({ id, text }), 80);

/** 1. Somebody writes. */
export const whatsapp: Switch = { key: 'whatsapp', name: 'Answer WhatsApp', sign: 'chat', rule: /somebody new writes/i, act: (n) => {
  const c = calm(); if (!c) return; const [them, us] = at([...(CHATS[trade()] ?? []), ...ANY], n);
  return { them, lies: wrote(c, them), first: `${c.firstName} wrote. nobody answered.`, us, run: [answers(c, us)], says: () => `${c.firstName} has an answer. you typed nothing.`, tile: () => `answered ${c.firstName}` };
} };

/** 2. The work, and whose it is. A van: a job on the schedule in nobody's line, and it jumps to whoever is free. An office: a task without a name on it. */
export const jobs: Switch = { key: 'jobs', name: 'Give out the jobs', sign: 'van', act: (n) => {
  const c = calm(), s = S(), rents = trade() === 'property-management', l = s.products.filter((p) => p.kind === 'service' && p.price > 50 && p.price < 2500 && p.name.length < 30), p = l.length ? at(l, n * 3 + 1) : undefined, what = rents ? at(['Light in the hall', 'Door doesn\u2019t close', 'Dripping faucet'], n) : p?.name ?? 'Small repair'; if (!c) return;
  const look = (days: number) => { const x = findTimes(s, { minutes: p?.minutes ?? 60, contactId: c.id, serviceIds: p && !rents ? [p.id] : [], from: Date.now(), days }); return x.find((y) => y.best) ?? x[0]; }, slot = look(1) ?? look(8), u = s.users.find((x) => x.id === slot?.userId); if (!slot || !u) return;
  let v = ''; const to = u.isCurrentUser || u.name.split(' ')[0] === me() ? '' : u.name.split(' ')[0];
  return { lies: [() => { const j = S().addJob({ contactId: c.id, title: what, lines: p && !rents ? [{ productId: p.id, name: p.name, kind: p.kind, rate: p.price, qty: 1 } as never] : [] }); v = S().addVisit({ jobId: j.id, start: slot.start, minutes: p?.minutes ?? 60, userIds: [] }).id; }, ...opens('/field-services/schedule', 'visit', () => v)], first: `a job for ${c.firstName}. nobody has it.`,
    run: [() => { if (!v) return false; }, ...opens('/field-services/schedule', 'visit', () => v), 250, () => { S().moveVisit(v, { userId: u.id }); S().write(c.id, `Hi ${c.firstName}, ${to ? `${to} comes` : 'we come'} ${day(new Date(slot.start).toISOString())}. You get a text before.`, { auto: 'Field services' }); S().setFocus('visit', v); ring(v, full(c)); }], says: () => (to ? `${to} is free and has it. ${c.firstName} knows.` : `it\u2019s on your day, and ${c.firstName} knows.`), tile: () => (to ? `${to} has it` : 'on your day') };
} };
export const hands: Switch = { key: 'hands', name: 'Give out the work', sign: 'task', act: (n) => {
  const c = calm(), team = S().users.filter((u) => !u.isCurrentUser && u.status !== 'disabled'), u = team.length ? at(team, n) : undefined, to = u?.name.split(' ')[0]; if (!c || !u) return; const what = fill(at(WORK[trade()] ?? WORKS, n), c); let t = '';
  return { lies: [() => { t = S().addTask({ title: what, contactId: c.id, dueDate: new Date(new Date().setHours(17, 0, 0, 0)).toISOString() } as never).id; S().editTask(t, { assigneeId: undefined }); }, ...opens('/productivity?tab=tasks', 'task', () => t), 200, () => { ring(t, what); }], first: `\u201c${what.replace(/^./, (x) => x.toLowerCase())}.\u201d nobody has it.`,
    run: [() => { if (!t) return false; }, ...opens('/productivity?tab=tasks', 'task', () => t), () => { S().editTask(t, { assigneeId: u.id }, `Given to ${to}`); ring(t, what); }], says: () => `${to} has it. you told nobody.`, tile: () => `${to} has it` };
} };
export const book: Switch = { key: 'book', name: 'Fill my calendar', also: 'appointments bookings', sign: 'calendar', act: (n) => {
  const c = calm(), house = trade() === 'real-estate'; if (!c) return; const them = at(house ? ['Can we see a house this week?', 'My husband wants to see it too', 'Is there something to see on Sunday?'] : ['Can I come in this week?', 'When do you have time for me?', 'I want to come in, what\u2019s good?'], n);
  return { them, lies: wrote(c, them), first: `${c.firstName} wants to come. nobody wrote back.`, run: [['calendar.book', { who: full(c), ...(house ? { what: 'Showing' } : {}) }]], says: () => `${c.firstName} is on your calendar. nobody called.`, tile: () => `${c.firstName} is in` };
} };
export const orders: Switch = { key: 'orders', name: 'Write up the orders', sign: 'box', act: (n) => {
  const c = calm(), l = S().products.filter((y) => y.price > 5 && y.name.length < 22 && (y.stock === undefined || y.stock > 6)), p = l.length ? at(l, n) : undefined; if (!c || !p) return; const them = `Can you send me two: ${p.name.toLowerCase()}?`;
  return { them, lies: wrote(c, them), first: `${c.firstName} wants to order. nobody wrote it up.`, run: [['order.make', { who: full(c), what: `2 ${p.name}`, way: 'shipping' }]], says: () => `${c.firstName}\u2019s order is in, and paid.`, tile: () => 'it\u2019s in, paid' };
} };
/** The customers whose card stands on the board, and at which step. */
const cards = (step?: RegExp): { o: Opportunity; c?: C; step: string }[] => { const s = S(), b = s.pipelines[0]; return s.opportunities.filter((o) => o.status === 'open' && o.pipelineId === b?.id).map((o) => ({ o, c: who(o.contactId), step: b.stages.find((x) => x.id === o.stageId)?.name ?? '' })).filter((x) => x.c && (!step || step.test(x.step))); };
/** The mortgage office: what holds up a closing is a paper. */
export const papers: Switch = { key: 'papers', name: 'Chase the papers', also: 'documents', sign: 'paper', act: (n) => {
  const c = take(cards(/paper|condition/i).map((x) => x.c)) ?? calm(); if (!c) return; const [what, short] = at([['bank statement from November', 'statement'], ['insurance paper for the house', 'paper'], ['letter from your job', 'letter']], n), us = `Hi ${c.firstName}, did you find the ${what}? A picture is enough.`;
  return { lies: [talkOf(c)], first: `one paper is missing from ${c.firstName}. nobody asked.`, us: `did you find the ${what}?`, run: [asks(c, [us, '> Here it is, just took a picture'])], says: () => `${c.firstName} sent it. you didn\u2019t ask anybody.`, tile: () => `${short} is here` };
} };
/** The contractor: what the client wants extra is signed before anybody touches it. */
export const extra: Switch = { key: 'extra', name: 'Put it on paper', also: 'sign extras', sign: 'paper', act: (n) => {
  const c = take(cards(/working|signed/i).map((x) => x.c)) ?? calm(); if (!c) return; const [them, what, amount] = at([['Can we get two more outlets in the kitchen?', 'Two more outlets', '450'], ['Can you make the closet bigger?', 'Bigger closet', '1200'], ['We want a light over the table too', 'Light over the table', '380']], n);
  return { them, lies: wrote(c, them), first: `${c.firstName} wants something extra. nothing\u2019s on paper.`, run: [['paper.make', { who: full(c), what, kind: 'extra', amount }], 900, ['paper.sign', { who: full(c), signed: 'yes' }]], says: () => `it\u2019s on paper, and ${c.firstName} signed.`, tile: () => 'signed' };
} };
export const follow: Switch = { key: 'follow', name: 'Follow up for me', sign: 'bell', act: (n) => {
  const c = take(cards(/saw/i).map((x) => x.c)) ?? calm(); if (!c) return; const [them, say, tile] = at([['Nice, but too small. Do you have one with a yard?', 'wants to see another one', 'wants more'], ['We\u2019re still thinking. Is it still there?', 'is still thinking about it', 'answered'], ['My wife loves it. Can she see it again?', 'wants to see it again', 'comes again']], n);
  return { lies: [talkOf(c)], first: `${c.firstName} saw a house. nobody asked how it was.`, us: 'how did you like the house?', run: [asks(c, [`Hi ${c.firstName}, how did you like the house?`, `> ${them}`])], says: () => `${c.firstName} ${say}. you didn\u2019t call.`, tile: () => `${c.firstName} ${tile}` };
} };

/** 3. "Where is it holding?" is what every owner hears all day (STRUGGLES.md, 38 of 75). A job: when they come, off the schedule. Else the step his card stands at. */
export const holds: Switch = { key: 'holds', name: 'Tell them where it\u2019s holding', also: 'status waiting know', sign: 'steps', rule: /on the way|we.re coming/i, act: (n) => {
  const t = trade(), s = S(), from = field() && t !== 'construction'; let c: C | undefined, them = '', us = '';
  if (from) { const l = s.visits.filter((v) => v.status === 'pending' && +new Date(v.start) > Date.now() && v.userIds.length).sort((a, b) => +new Date(a.start) - +new Date(b.start)), of = (id: string) => s.jobs.find((j) => j.id === id)?.contactId; c = take(l.map((v) => who(of(v.jobId)))); const v = l.find((x) => of(x.jobId) === c?.id); if (!c || !v) return; const m = handsOf(v.userIds[0]); them = at(['So when is somebody coming?', 'Is it still on for me?', 'Who comes to us, and when?'], n); us = `${m ? `${m} comes` : 'We come'} ${day(v.start)}. You get a text before.`; }
  else { const a = ASKS[t], k = cards(), l = a ? a.at.flatMap(([r]) => k.filter((x) => r.test(x.step))) : k; const order = a ? [...a.at.map(([r]) => l.find((x) => r.test(x.step))), ...l] : l; c = take(order.slice(n % 2).concat(order).map((x) => x?.c)); const x = l.find((y) => y.c?.id === c?.id); if (!c || !x) return; const to = handsOf(x.o.ownerId); them = at(a?.asks ?? ['Where is it holding?', 'Any news for me?'], n); us = ((a?.at.find(([r]) => r.test(x.step))?.[1] ?? STEP).replace('{step}', x.step)); us = to ? us.replace(/\{to\}/g, to) : us.replace(/\{to\} is /g, 'We\u2019re ').replace(/\{to\} has it/g, 'We\u2019re on it').replace(/\{to\} (\w+?)s\b/g, 'We $1'); }
  const p = c, words = us; return { them, lies: wrote(p, them), first: `${p.firstName} asks where it\u2019s holding. nobody answers.`, us: words, run: [answers(p, words)], says: () => `${p.firstName} knows where it\u2019s holding. nobody called.`, tile: () => `${p.firstName} knows` };
} };
/** Where people come in: whoever comes the next days. */
export const remind: Switch = { ...holds, key: 'remind', name: 'Remind them to come', also: 'reminders appointment', rule: /tomorrow you come|day before/i, act: () => {
  const s = S(), l = s.appointments.filter((a) => a.status !== 'cancelled' && !a.blocked && +new Date(a.startTime) > Date.now() + 36e5).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)), c = take(l.map((a) => who(a.contactId))), a = l.find((x) => x.contactId === c?.id); if (!c || !a) return; const when = day(a.startTime);
  return { lies: [talkOf(c)], first: `${c.firstName} comes ${when}. no reminder went out.`, us: `see you ${when}. are you coming?`, run: [asks(c, [`Hi ${c.firstName}, see you ${when}. Are you coming?`, '> Yes, I\u2019ll be there'])], says: () => `${c.firstName} is coming. nobody had to call.`, tile: () => `${c.firstName} comes` };
} };

/** 4. It's done, and no bill went out. A job: on its own page. An office: the bill lies there as a draft. */
const COSTS: Record<string, [what: string, amount: number][]> = { insurance: [['Umbrella, one million', 390]], accounting: [['The letter, answered', 150]], 'medical-dental': [['Checkup, two children', 240]], 'law-firm': [['Lease, written', 650]], staffing: [['Four people, packing, 8 hours', 800]], 'auto-repair': [['Battery, put in', 210]], restaurant: [['Lunch for the office, 12 people', 340]], 'salon-spa': [['Wash and set', 65]], construction: [['Second payment, the kitchen', 4800]] };
export const paid: Switch = { key: 'paid', name: 'Get me paid', also: 'bills invoices billing money payments', sign: 'money', act: (n) => {
  const s = S(), rents = trade() === 'property-management'; let sum = 0;
  if (field() && !COSTS[trade()] && !rents) {
    const free = (j?: (typeof s.jobs)[number]) => !!j && !j.invoiceIds.length && !j.cancelled && j.lines.some((x) => x.qty * x.rate > 0) && s.visits.filter((y) => y.jobId === j.id && y.status !== 'cancelled').length === 1, job = (id: string) => s.jobs.find((j) => j.id === id), l = s.visits.filter((v) => (v.status === 'completed' || v.status === 'pending') && free(job(v.jobId))), when = (v: (typeof l)[number]) => (v.status === 'completed' ? 0 : 1e13) + Math.abs(+new Date(v.start) - Date.now()), all = [...l].sort((a, b) => when(a) - when(b)), c = take(all.map((v) => who(job(v.jobId)?.contactId))), v = all.find((x) => job(x.jobId)?.contactId === c?.id); if (!c || !v) return;
    const bill = () => S().invoices.filter((x) => x.jobId === v.jobId).pop(), page = opens('/field-services/jobs', 'job', () => v.jobId);
    return { lies: [() => { if (v.status !== 'completed') S().setVisitStatus(v.id, 'completed'); }, ...page], first: `${c.firstName}\u2019s job is done. no bill went out.`, run: [...page, 200, () => { if (!bill()) S().invoiceJob(v.jobId); const b = bill(); if (!b) return false; if (b.status === 'draft') S().sendInvoice(b.id); ring(b.id, b.number); }, 1100, () => { const b = bill()!; sum = b.total; if (b.status !== 'paid') S().payInvoice(b.id, 'card'); ring(b.id, b.number); }], says: () => `the bill went out, and ${c.firstName} paid.`, tile: () => `${money(sum)} is in` };
  }
  const c = calm(), l = s.products.filter((x) => (rents ? /^rent/i.test(x.name) : x.price > 40 && x.price < 2500)), p = l.length ? at(l, n) : undefined, [what, amount] = (!n && COSTS[trade()]?.[0]) || [rents ? 'Rent, January' : p?.name ?? 'Your order', p?.price ?? 250]; if (!c) return; let b = ''; sum = amount;
  const page = opens('/payments?tab=invoices', 'invoice', () => b);
  return { lies: [() => { b = S().addInvoice({ contactId: c.id, items: [{ name: what, unitPrice: amount }] as never }).id; }, ...page], first: rents ? `${c.firstName} didn\u2019t pay the rent. nobody asked.` : `it\u2019s done. ${c.firstName}\u2019s bill never went out.`, run: [() => { if (!b) return false; }, ...page, 150, () => { S().sendInvoice(b); ring(b); }, 1100, () => { const v = S().invoices.find((x) => x.id === b); if (!v) return false; sum = v.total; if (v.status !== 'paid') S().payInvoice(b, 'card'); ring(b); }], says: () => (rents ? `${c.firstName}\u2019s rent is in. you didn\u2019t ask.` : `the bill went out, and ${c.firstName} paid.`), tile: () => `${money(sum)} is in` };
} };
export const rent: Switch = { ...paid, name: 'Collect the rent' };
export const closing: Switch = { key: 'closing', name: 'Set the closing', sign: 'calendar', act: () => {
  const l = [...cards(/clear to close/i), ...cards(/condition/i), ...cards(/bank/i)], c = take(l.map((x) => x.c)), k = l.find((x) => x.c?.id === c?.id); if (!c || !k) return; const to = S().pipelines[0].stages.find((x) => /clear to close/i.test(x.name)), d = k.o.name.split(', ')[1];
  return { lies: [() => (to && k.o.stageId !== to.id ? ['deal.move', { which: k.o.name, step: to.name }] : ['deal.open', { which: k.o.name }])], first: `${c.firstName} is clear to close. nobody set the day.`, run: [['calendar.book', { who: full(c), what: `Closing${d ? `, ${d}` : ''}` }]], says: () => `${c.firstName}\u2019s closing is on your calendar.`, tile: () => `${c.firstName}\u2019s is set` };
} };
export const happy: Switch = { key: 'happy', name: 'Ask for reviews', sign: 'star', rule: /review/i, act: () => { const c = calm(); if (!c) return; return { lies: [talkOf(c)], first: `${c.firstName} was happy. nobody asked for a review.`, run: [['review.ask', { who: full(c) }]], says: () => `Kleegr asked ${c.firstName} for five stars.`, tile: () => `asked ${c.firstName}` }; } };
