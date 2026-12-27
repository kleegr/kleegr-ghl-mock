/**
 * Lane 7. What can be done on the one thing only his trade has. The buttons on /special and the
 * assistant press the same ones. Everything goes through the store, so texts go out, boards move
 * and automations start like anywhere else.
 */
import { create } from 'zustand';
import { askMany, takeOne, useLive } from '@/people/live';
import { rowsOf, type Row } from '@/data/industries/kit';
import { workday, startOfDay, DAY } from '@/data/hours';
import { nowIndustry, setSeat, whoFits } from '@/store/industry';
import { useStore } from '@/store/useStore';
import type { ID, OwnList } from '@/types';

const S = () => useStore.getState();
export const read = () => rowsOf(S());
const uses = (part: string) => nowIndustry()?.special.uses[part] ?? '';
export const listOf = (part: string): OwnList | undefined => S().lists.find((l) => l.many === uses(part));
export const rows = (part: string): Row[] => read().rows(uses(part));
/** Changes one line of one of his lists, by the names of the fields. */
export function put(part: string, row: ID, values: Record<string, string | number | boolean>) { const l = listOf(part); if (l) S().updateRow(l.id, row, Object.fromEntries(Object.entries(values).flatMap(([k, v]) => { const f = l.fields.find((x) => x.name === k); return f ? [[f.id, v]] : []; }))); }
function add(part: string, values: Record<string, string | number | boolean>): ID | undefined { const l = listOf(part); return l && S().addRow(l.id, Object.fromEntries(l.fields.map((f) => [f.id, values[f.name] ?? '']))).id; }
const low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const cents = (n: number) => Math.round(n * 100) / 100;
/** "Monday" within the week, "Monday, January 4" after that. */
/** How one says it to somebody: "next Thursday". The same day of the week as today needs the "next" most. */
export const daySaid = (iso: string | number | boolean) => { const d = read(), n = d.day(iso), w = d.say(iso).split(',')[0]; return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n > 1 && n < 7 ? w : n >= 7 && n < 14 ? `next ${w}` : d.say(iso); };
export const dayWord = (iso: string | number | boolean) => { const d = read(), n = d.day(iso); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n > 1 && n < 7 ? d.say(iso).split(',')[0] : d.say(iso); };

// ── shifts: orders with places, people in them ───────────────────────────
export const order = (no: string) => rows('orders').find((o) => String(o.Order) === String(no));
export const seatsOf = (no: string) => rows('seats').filter((s) => String(s.Order) === String(no));
const asking = { order: '' };
/** One text to everybody who fits and is free. Their phones come up side by side, he takes the one he wants. */
export function askWhoCan(no: string, only?: ID[], most = 8): number {
  const o = order(no); if (!o) return 0; const had = new Set(seatsOf(no).filter((x) => x.Said === 'Asked').map((x) => String(x.Worker))), ids = (only ?? whoFits(no).map((x) => x.contactId).filter((id) => !had.has(id))).slice(0, most); if (!ids.length) return 0;
  asking.order = String(no); ids.forEach((id) => setSeat(no, id, 'Asked'));
  askMany(ids, `Hi {first}, ${low(String(o.Job))} ${dayWord(o.Day)}, ${o.From} to ${o.To}, at ${o.Client}. Can you? Answer yes or no.`, 'sms', 'Who can?', undefined, undefined, Math.max(1, Number(o['Asks for']) - Number(o.Has))); return ids.length;
}
/** Puts somebody on, and he hears where and when. */
export function putOn(no: string, id: ID, tell = true) {
  // he's one of those who were just asked: then it's the same as tapping his phone, and the others hear that it's filled
  const asked = useLive.getState().crowd; if (tell && asked && !asked.taken && String(asked.order) === no && asked.ids.includes(id)) { takeOne(id); return setSeat(no, id, 'Yes'); }
  const o = order(no), r = setSeat(no, id, 'Yes'); if (o && tell) S().write(id, `You're in, ${read().first(id)}: ${dayWord(o.Day)}, ${o.From}, ${o.Client}.${o['Good to know'] ? ` ${o['Good to know']}` : ''}`); return r; }
/** He doesn't come, or didn't. Before the day the automation "Can't come" does it all: the place opens, the ones who fit get asked, the client's text is written and waits. Is it off, the place opens and nothing else. */
export function notComing(no: string, id: ID) {
  const o = order(no); if (!o) return; const today = read().day(o.Day) <= 0, w = S().workflows.find((x) => /can't come/i.test(x.name) && x.status === 'published');
  if (today) { S().emit('appointment.noshow', { contactId: id, vars: { when: dayWord(o.Day), client: String(o.Client) } }); setSeat(no, id, "Didn't come"); return; }
  // the office pressed it, he never wrote: what goes to him and what's written down says so
  const said: Record<string, string> = { sms: 'You\'re off for {day}, {first}. Tell us when you can work again. Feel better!', note: 'Couldn\'t come {day}, the office took him off' }, steps = w?.steps?.map((x) => (said[x.kind] ? { ...x, text: said[x.kind] } : x));
  if (w && steps?.length) S().runSteps(steps, { contactId: id, name: w.name, ref: { kind: 'row', id: o.id } }); setSeat(no, id, 'No');
}
/** The client needs fewer: he stays home, and hears it kindly. */
export function stayHome(no: string, id: ID) { const o = order(no); if (!o) return; setSeat(no, id, 'No'); S().write(id, `Hi ${read().first(id)}, ${o.Client} needs fewer people ${/^(today|tomorrow)$/.test(dayWord(o.Day)) ? dayWord(o.Day) : `on ${dayWord(o.Day)}`}, so you're off. I'm sorry! The next place that fits you is yours first.`); }
/** The order that comes next for this client, whoever of them calls. */
export const orderFrom = (contactId: ID): Row | undefined => { const d = read(), firm = S().companies.find((c) => c.id === S().contacts.find((x) => x.id === contactId)?.companyId)?.name; return rows('orders').filter((o) => d.day(o.Day) > 0 && (o['Who asked'] === contactId || (!!firm && o.Client === firm))).sort((a, b) => d.day(a.Day) - d.day(b.Day))[0]; };
/** The client wants more people, or fewer: on the phone, by text, wherever. It stands on the order and waits for the office's yes, the number doesn't change yet. */
export function wantsNow(no: string, asks: number): Row | undefined { const o = order(no); if (!o || asks < 1 || asks === Number(o['Asks for'])) return o; put('orders', o.id, { 'Wants now': asks }); S().tell({ type: 'task', title: `${o.Client}, ${dayWord(o.Day)}`, body: `${read().first(o['Who asked'])} asks for ${asks} instead of ${o['Asks for']}. Say yes on the order.`, link: '/special' }); return order(no); }
/** The office says yes to another number: the places open, and the client's text goes out, or is written and waits. */
export function asksFor(no: string, asks: number, wait = false) {
  const o = order(no); if (!o || asks < 1) return undefined; const was = Number(o['Asks for']), n = (x: number) => ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][x] ?? String(x);
  put('orders', o.id, { 'Asks for': asks, 'Wants now': '' }); if (asks !== was) S().write(String(o['Who asked']), `Hi ${read().first(o['Who asked'])}, ${dayWord(o.Day)} is ${n(asks)} instead of ${n(was)} now, it's written down. ${asks > was ? `You get the names as soon as all ${n(asks)} are set.` : 'The others hear from us today.'}`, { draft: wait }); return order(no);
}
export const notNow = (no: string) => { const o = order(no); if (o) put('orders', o.id, { 'Wants now': '' }); };
/** Who on this order doesn't have what everybody there needs, on that day. */
export function without(no: string): { id: ID; name: string; card: string; words: string }[] {
  const o = order(no), needs = String(o?.['Everybody needs'] ?? 'Nothing'); if (!o || needs === 'Nothing') return []; const d = read(), cards = rows('cards');
  return seatsOf(no).filter((s) => s.Said === 'Yes' || s.Said === 'Came').flatMap((s) => { const c = cards.find((x) => x.Worker === s.Worker && x.Card === needs); return c && d.day(c.Ends) >= d.day(o.Day) ? [] : [{ id: String(s.Worker), name: d.name(s.Worker), card: low(needs), words: c ? `${d.first(s.Worker)}'s ${low(needs)} ends ${dayWord(c.Ends)}` : `${d.first(s.Worker)} has no ${low(needs)}` }]; });
}
/** The names to the client, by email. What it says about the cards is what the records say. */
export function sendNames(no: string) {
  const o = order(no); if (!o) return ''; const d = read(), there = seatsOf(no).filter((s) => s.Said === 'Yes' || s.Said === 'Came').map((s) => d.name(s.Worker)), short = without(no), card = low(String(o['Everybody needs']));
  S().write(String(o['Who asked']), `Hi ${d.first(o['Who asked'])},\n\nthese are your people for ${dayWord(o.Day)}, ${o.From} to ${o.To}:\n\n${there.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\n${o['Everybody needs'] && o['Everybody needs'] !== 'Nothing' ? (short.length ? `${short.map((x) => x.words).join(', ')}. The new one has to be here before ${dayWord(o.Day)}, or somebody else comes. The others have a ${card} that's good on that day. ` : `Everybody has a ${card} that's good on that day. `) : ''}If something isn't right, answer here.\n\n${S().account.owner}\n${S().account.name}`, { channel: 'email', subject: `Your ${there.length} for ${dayWord(o.Day)}` }); return there.join(', ');
}
/** The week's hours as a page the client signs on his phone. Signed, the bill goes. */
export function hoursToSign(client: string) {
  const d = read(), l = rows('hours').filter((h) => h.Client === client && h['Stands at'] !== 'Billed'); if (!l.length) return undefined;
  const o = rows('orders').find((x) => x.Client === client), sum = cents(l.reduce((t, h) => t + Number(h.Hours) * Number(h['We bill']), 0)), hours = l.reduce((t, h) => t + Number(h.Hours), 0);
  const p = S().addPaper({ contactId: String(o?.['Who asked'] ?? l[0].Worker), title: `Hours to sign, ${client}`, value: sum, body: `${client}, week of ${d.say(l[0]['Week from'])}.\n\n${l.map((h) => `${d.name(h.Worker)}, ${h.Hours} hours at ${usd(Number(h['We bill']))}`).join('\n')}\n\nTogether ${hours} hours, ${usd(sum)}.\n\nI looked at the hours and they're right.` });
  l.forEach((h) => put('hours', h.id, { 'Stands at': 'Client looks at it' })); S().sendPaper(p.id, { words: `Hi ${d.first(p.contactId)}, here are last week's hours. Look them over and sign with your finger.` }); return p;
}

// ── phases: a house with its steps, its changes and its money ────────────
export const site = (job: string) => rows('sites').find((s) => String(s.Job).toLowerCase().includes(job.toLowerCase()) || job.toLowerCase().includes(String(s.Job).toLowerCase().split(',')[0]));
export const stepsOf = (job: string) => rows('steps').filter((s) => s.Job === job).sort((a, b) => +new Date(String(a.From)) - +new Date(String(b.From)));
/** He wants something else in the middle: its own paper with a price, to his phone. Nothing moves before he signs. */
export function newChange(job: string, what: string, price: number, who?: ID, /** It stands on the list already and had no price yet. */ there?: ID) {
  const s = site(job); if (!s) return undefined; const d = read(), c = String(s.Customer), name = String(s.Job); there ??= rows('changes').find((x) => x.Job === name && x['Stands at'] === 'No price yet' && alike(String(x.What), what))?.id;
  const p = S().addPaper({ contactId: c, title: `Change, ${low(what)}`, value: price, body: `${name}. This isn't in the first price:\n\n${what}. ${usd(price)}.\n\nIt goes on the last bill. The price was ${usd(Number(s.Price) + Number(s.Changes))}, with this it's ${usd(Number(s.Price) + Number(s.Changes) + price)}.\n\nWe start with it when you've signed.` });
  if (there) put('changes', there, { Price: price, 'Stands at': 'Waits for his yes' }); const id = there ?? add('changes', { Job: name, Customer: c, What: what, Price: price, Asked: new Date().toISOString(), 'Stands at': 'Waits for his yes' }); if (id) waiting.set(p.id, { row: id, job: name, what, price, who });
  S().sendPaper(p.id, { words: there ? `Here it is on paper, ${d.first(c)}: ${low(what)}, ${usd(price)}. When it's signed, we start.` : `Hi ${d.first(c)}, sure, we can do that. It isn't in the first price, so here it is on paper: ${low(what)}, ${usd(price)}. When it's signed, we start.` }); return p;
}
/** "Sink into the island" and "the sink in the island" are one change. */
const alike = (a: string, b: string) => { const w = (s: string) => new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 3)), x = w(a), y = w(b), n = [...x].filter((q) => y.has(q)).length; return !!n && n >= Math.min(x.size, y.size) * 0.6; };
/** He says what the change costs that stands on the list without a price. */
export function priceIt(row: ID, price: number) { const r = rows('changes').find((x) => x.id === row); return r && newChange(String(r.Job), String(r.What), price, undefined, row); }
const waiting = new Map<ID, { row: ID; job: string; what: string; price: number; who?: ID }>();
function signed(paper: ID) {
  const p = S().papers.find((x) => x.id === paper)!, d = read(); let w = waiting.get(paper);
  if (!w) { const r = rows('changes').find((x) => x.Customer === p.contactId && x['Stands at'] === 'Waits for his yes' && p.title.toLowerCase().includes(String(x.What).toLowerCase())); if (!r) return; w = { row: r.id, job: String(r.Job), what: String(r.What), price: Number(r.Price) }; }
  waiting.delete(paper); put('changes', w.row, { 'Stands at': 'Signed' }); const s = site(w.job); if (!s) return; put('sites', s.id, { Changes: Number(s.Changes) + w.price });
  const deal = S().opportunities.find((o) => o.customFields?.row === s.id); if (deal) S().updateOpportunity(deal.id, { monetaryValue: cents(deal.monetaryValue + w.price) });
  const last = rows('payments').filter((x) => x.Job === s.Job && x['Stands at'] === 'Later').pop(); if (last) put('payments', last.id, { Amount: cents(Number(last.Amount) + w.price), Part: /changes/.test(String(last.Part)) ? String(last.Part) : `${last.Part}, with the changes` });
  const does = w.who ?? (/sink|pipe|water|toilet|shower|faucet|gas/i.test(w.what) ? trade('plumb') : /outlet|light|electric|wire|heat under|charger/i.test(w.what) ? trade('electric') : /tile|counter|stone/i.test(w.what) ? trade('tile') : undefined);
  if (does) S().write(does, `Hi ${d.first(does)}, ${String(s.Job).split(',')[0]}: ${low(w.what)}. Signed. What day can you?`, { auto: 'Change is signed' });
}
const trade = (word: string) => S().contacts.find((c) => c.tags.includes('sub') && String(c.customFields['What he does'] ?? '').toLowerCase().includes(word))?.id;

export interface Moved { step: Row; from: string; to: string }
/** What moves when one step gets another day: it, and every one after it that isn't done, by the same number of working days. */
export function wouldMove(job: string, step: string, days: number): Moved[] {
  const l = stepsOf(job), i = l.findIndex((x) => String(x.Step).toLowerCase().includes(step.toLowerCase()) || step.toLowerCase().includes(String(x.Step).toLowerCase())); if (i < 0) return [];
  return l.slice(i).filter((x) => x['Stands at'] !== 'Done').map((x) => ({ step: x, from: shift(String(x.From), days), to: shift(String(x.To), days) }));
}
const shift = (iso: string, days: number) => new Date(workday(days, startOfDay(+new Date(iso)))).toISOString();
/** What stands on the calendar for such a step ("Cabinets come in", the customer, that same day) goes to the new day with it, the hour stays. */
export function visitsWith(l: Moved[]): { id: ID; title: string; start: string; end: string }[] {
  if (!l.length) return []; const d = read(), his = site(String(l[0].step.Job))?.Customer, stems = (t: unknown) => low(String(t)).split(/[^a-z]+/).filter((w) => w.length > 2 && w !== 'and').map((w) => w.replace(/s$/, ''));
  return l.flatMap((m) => S().appointments.filter((a) => a.status !== 'cancelled' && !a.blocked && (a.contactId === his || a.contactId === m.step.Who) && d.day(a.startTime) === d.day(m.step.From) && stems(m.step.Step).some((w) => stems(a.title).includes(w))).map((a) => { const by = (d.day(m.from) - d.day(m.step.From)), go = (t: string) => { const x = new Date(t); x.setDate(x.getDate() + by); return x.toISOString(); }; return { id: a.id, title: a.title, start: go(a.startTime), end: go(a.endTime) }; }));
}
const upper = (t: string) => t[0].toUpperCase() + t.slice(1);
/** He's the one who can't come: he said it last, so nobody asks him if it's good. */
const asked = (id: ID) => { const m = S().messages.filter((x) => !x.event && x.channel !== 'call' && S().conversations.find((c) => c.id === x.conversationId)?.contactId === id).slice(-1)[0]; return m?.direction === 'inbound' && Date.now() - +new Date(m.createdAt) < 864e5 && /can'?t|cannot|won'?t|broke|late|another day|day after|delay/i.test(m.body ?? ''); };
/** Who has to know: the ones on those steps, and the customer. */
export function whoHasToKnow(l: Moved[]): { id: ID; words: string }[] {
  if (!l.length) return []; const d = read(), s = site(String(l[0].step.Job)), out = new Map<ID, string>(), house = String(l[0].step.Job).split(',')[0];
  for (const m of l) { const id = String(m.step.Who); if (id && id !== s?.Customer && !out.has(id)) out.set(id, asked(id) ? `${upper(daySaid(m.from))} it is, ${d.first(id)}. Thanks for telling me.` : `Hi ${d.first(id)}, a new day at ${house}: ${daySaid(m.from)}. Is that good?`); }
  if (s) out.set(String(s.Customer), `Hi ${d.first(s.Customer)}, ${/^(close|take|dig|hang|put)\b/i.test(String(l[0].step.Step)) ? `"${low(String(l[0].step.Step))}"` : `the ${low(String(l[0].step.Step)).split(' and ')[0]}`} ${/s$/.test(String(l[0].step.Step).split(' and ')[0]) ? 'move' : 'moves'} to ${daySaid(l[0].from)}. Everybody knows.`); return [...out].map(([id, words]) => ({ id, words }));
}
export function moveStep(job: string, step: string, days: number, tell = true): Moved[] {
  const l = wouldMove(job, step, days), who = whoHasToKnow(l), visits = visitsWith(l); visits.forEach((v) => S().updateAppointment(v.id, { startTime: v.start, endTime: v.end })); l.forEach((m) => put('steps', m.step.id, { From: m.from, To: m.to })); untold.set(job, who); useTold.setState({ job: '', l: [] }); if (tell) tellMoved(job); return l;
}
/** Moved, and nobody heard it yet: he says when the texts go out. */
const untold = new Map<string, { id: ID; words: string }[]>();
export function tellMoved(job: string): ID[] { const l = untold.get(job) ?? []; untold.delete(job); l.forEach((w) => S().write(w.id, w.words, { auto: 'The day moved' })); useTold.setState({ job, l: l.map((w) => w.id) }); return l.map((w) => w.id); }
/** Who has the new day already: a small "knows" beside each name, one after the other. */
export const useTold = create<{ job: string; l: ID[] }>(() => ({ job: '', l: [] }));
/** A step is done: the bill that hangs on it goes out, and the next one hears that he can come. */
export function stepDone(job: string, step: string): { bill?: string; next?: string } {
  const l = stepsOf(job), x = l.find((s) => String(s.Step).toLowerCase() === step.toLowerCase()) ?? l.find((s) => String(s.Step).toLowerCase().includes(step.toLowerCase())); if (!x || x['Stands at'] === 'Done') return {}; const d = read(), out: { bill?: string; next?: string } = {};
  put('steps', x.id, { 'Stands at': 'Done', 'Waits for': '' }); const s = site(job), pay = rows('payments').find((p) => p.Job === job && p['Goes out after'] === x.Step && p['Stands at'] === 'Later');
  if (pay && s) { const v = S().addInvoice({ contactId: String(pay.Customer), name: `${job}, ${low(String(pay.Part))}`, items: [{ name: `${job}, ${low(String(pay.Part))}`, qty: 1, unitPrice: Number(pay.Amount) }] }); S().sendInvoice(v.id, { words: `Hi ${d.first(pay.Customer)}, one more step is done at your place: ${low(String(x.Step))}. Here's the ${low(String(pay.Part))}, ${usd(Number(pay.Amount))}. You can pay right here.` }); put('payments', pay.id, { 'Stands at': 'Sent' }); out.bill = `${v.number}, ${usd(Number(pay.Amount))}`; }
  const next = l.slice(l.indexOf(x) + 1).find((n) => n['Stands at'] !== 'Done'); if (next?.Who && next.Who !== s?.Customer) { put('steps', next.id, { 'Stands at': 'Set', 'Waits for': '' }); S().write(String(next.Who), `Hi ${d.first(next.Who)}, it's your turn at ${job.split(',')[0]}: ${low(String(x.Step))}, that's done. You can come ${dayWord(next.From)}.`, { auto: 'Step is done' }); out.next = d.name(next.Who); } return out;
}
/** The town was there. */
export const passed = (job: string, what?: string) => { const p = rows('permits').find((x) => x.Job === job && x['Stands at'] !== 'Passed' && (!what || String(x.What).toLowerCase().includes(what.toLowerCase()))); if (p) put('permits', p.id, { 'Stands at': 'Passed', 'They come': new Date().toISOString() }); return p; };

// ── what happens somewhere else and belongs here too ─────────────────────
let on = false;
/** Signs and pays on a phone, a yes in the crowd: the lists here follow. Called once, by the page and by the commands. */
export function follow() {
  if (on) return; on = true;
  useStore.subscribe((s, was) => {
    if (s.visitor !== was.visitor) { asking.order = ''; waiting.clear(); }
    if (s.plan !== was.plan) return; // another business came in
    // right away and not a moment later: the automation that sends the bill looks for it in the same breath
    if (s.papers !== was.papers) s.papers.filter((p) => p.status === 'completed' && was.papers.some((x) => x.id === p.id && x.status !== 'completed')).forEach((p) => {
      if (/^change/i.test(p.title)) signed(p.id);
      if (/^hours to sign/i.test(p.title)) { const l = rows('hours').filter((h) => p.title.includes(String(h.Client)) && h['Stands at'] !== 'Billed'); if (l.length) { l.forEach((h) => put('hours', h.id, { 'Stands at': 'Billed' })); S().addInvoice({ contactId: p.contactId, name: `${l[0].Client}, last week`, items: [{ name: `${l[0].Client}, last week's hours`, qty: l.reduce((t, h) => t + Number(h.Hours), 0), unitPrice: Number(l[0]['We bill']) }] }); } }
    });
    if (s.invoices !== was.invoices) s.invoices.filter((v) => v.status === 'paid' && was.invoices.some((x) => x.id === v.id && x.status !== 'paid')).forEach((v) => setTimeout(() => { const p = rows('payments').find((x) => x.Customer === v.contactId && ['Sent', 'Late'].includes(String(x['Stands at'])) && Math.abs(Number(x.Amount) - v.total) < 0.01), t = p && site(String(p.Job)); if (p && t) { put('payments', p.id, { 'Stands at': 'Paid' }); put('sites', t.id, { Paid: cents(Number(t.Paid) + v.total) }); } }));
  });
  useLive.subscribe((s, was) => {
    const c = s.crowd, no = asking.order; if (!no || !c) return;
    if (c.said !== was.crowd?.said) Object.entries(c.said).filter(([id, k]) => k === 'no' && was.crowd?.said[id] !== 'no').forEach(([id]) => setSeat(no, id, 'No'));
    if (c.got !== was.crowd?.got) (c.got ?? []).filter((id) => !was.crowd?.got?.includes(id)).forEach((id) => setSeat(no, id, 'Yes'));
    if (c.taken && !was.crowd?.taken) { const o = order(no), full = o && Number(o.Has) + 1 >= Number(o['Asks for']); setSeat(no, c.taken, 'Yes'); if (full) c.ids.filter((id) => id !== c.taken && !c.got?.includes(id) && c.said[id] !== 'no').forEach((id) => { const r = seatsOf(no).find((x) => x.Worker === id && x.Said === 'Asked'), l = listOf('seats'); if (r && l) S().removeRow(l.id, r.id); }); asking.order = full ? '' : no; }
  });
}
export const ago = (iso: string | number | boolean) => Math.round((Date.now() - +new Date(String(iso))) / DAY);
