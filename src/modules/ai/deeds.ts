/**
 * Orders in plain words ("text Klein that we're late", "bill Weiss 450 for the boiler") become a deed:
 * what, to whom, with which words. Nothing happens here before `doDeed`, and that runs on the store's
 * own actions, the same ones the buttons use.
 */
import type { Contact, Deed, Go, ID } from '@/types';
import { num } from '@/assistant/num';
import { look } from '@/assistant/people';
import { findTime, offer, readDay, readTime, spoken as at } from '@/assistant/time';
import { nextOpen, HOUR, MIN } from '@/data/hours';
import { byName } from '@/tools/plain';
import { spoken, usd } from '@/store/base';
import { nameOf, plain, read, type Read, type State } from './askRead';
import { unpaid } from './ask';
import { forHim } from './more/chores';
import { doTurn } from './files/files';

export interface Heard { deed?: Deed; /** It can't go like this: why, and a way on. */ problem?: string; picks?: string[] }

const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w);
const end = (w: string) => (/[.?!]$/.test(w) ? w : `${w}.`);
/** "that his boiler is ready" is said to him as "your boiler is ready". */
export function toYou(words: string): string {
  if (byName(words.trim().replace(/^(?:that|saying(?: that)?|:|,)\s*/i, ''))) return end(words.trim().replace(/^(?:that|saying(?: that)?|:|,)\s*/i, '').replace(/\b(?:him|to her)\b/gi, (x) => (/^to/i.test(x) ? 'to you' : 'you'))); /* "Yossi lost his key" is Yossi's, not the customer's */
  let w = words.trim().replace(/^(that|to say( that)?|saying( that)?|and say( that)?|:|,)\s*/i, '');
  if (/^(if|whether) /i.test(w)) w = w.replace(/^(if|whether) (he|she|they) (can|could|wants?|needs?|has|have|is|are|will) ?/i, (_a, _b, _c, v: string) => (/wants?|needs?|has|have/i.test(v) ? `do you ${v.replace(/s$/i, '').replace(/^ha$/i, 'have')} ` : `${v.replace(/^is$/i, 'are')} you `)).replace(/[.?]*$/, '?');
  else if (/^to (call|come|send|bring|pay|write|text|pick|sign|confirm|check|look|answer|let|give|be|leave|wait|move|open|close|stop|wear|park|clean|take|keep|get|make|go|stay|put|use|fill|return|read|ring|meet|start|finish|order|buy|measure|try|remember|watch|turn) /i.test(`${w} `)) w = w.replace(/^to /i, 'please ');
  else if (/^(about|for) /i.test(w)) w = `a quick word ${w}`;
  w = w.replace(/\b(he|she|they)('s| is| are|'re) /gi, "you're ").replace(/\b(he|she|they) (should|has to|needs to|must) /gi, 'please ').replace(/\b(he|she) (has|needs|wants|owes)\b/gi, (_a, _p, v: string) => `you ${v.replace(/^has$/i, 'have').replace(/s$/i, '')}`).replace(/\b(he|she|they|him|them)\b/gi, 'you').replace(/\bher\b(?=\W*$|\W+(?:at|on|in|to|for|if|when|that|the|an?|and|or|back|now|soon|with|by|about|before|after|until|today|tomorrow|tonight|this|next|again|first|there|here|my|our|your|we|i)\b)/gi, 'you').replace(/\b(his|her|their)\b/gi, 'your');
  return end(cap(w.trim()));
}
/** The words after the name, wherever it stands: "tell Klein we're late", "text to Mrs. Klein: ...". */
function rest(said: string, c: Contact, verbs: RegExp, guessed?: string): string {
  const names = [`${c.firstName} ${c.lastName}`, c.lastName, c.firstName, guessed ?? ''].filter(Boolean).map((x) => x.replace(/[^\w' ]/g, '')), m = said.match(new RegExp(`(?:to )?(?:mr\\.?|mrs\\.?|ms\\.?)? ?\\b(?:${names.join('|')})\\b(?:'s)?`, 'i'));
  return (m ? said.slice((m.index ?? 0) + m[0].length) : said.replace(verbs, '')).replace(/^[\s:,-]+/, '').trim();
}
const hi = (c: Contact) => `Hi ${c.firstName || c.lastName}`;
const one = (r: Read) => (r.who ? [r.who.id] : []);
const lead = (t: string) => t.replace(/^(please|can you|could you|would you|i want you to|i need you to|go ahead and|okay|ok|and|now)[, ]+/i, '').replace(/^(please )/i, '');
/** Nobody of that name: the nearest one, or put him in first. */
function whom(said: string, s: State): Heard {
  const m = said.match(/\b(?:text|write|message|email|tell|answer|call|book|bill|invoice|charge|move|cancel|tag|remind|ask|to|for|from|put|add) (?:to )?(?:mr\.? |mrs\.? |ms\.? )?([A-Z][a-z']+(?: [A-Z][a-z']+)?)/), name = m?.[1]; if (!name) return { problem: 'Who is it for? Say it once more with the name.', picks: [] };
  const near = look(name, s.contacts).hit; return near ? { problem: `I don't see a ${name}. Do you mean ${nameOf(s, near.id)}?`, picks: [said.replace(name, nameOf(s, near.id))] } : { problem: `I don't see a ${name} in your contacts.`, picks: [`Add ${name} as a new customer`] };
}
function hourFor(said: string, s: State, minutes: number, but?: { id: ID; start: string }): { start?: Date; end?: Date } & Heard {
  const f = findTime(said, s.appointments, minutes, but?.id, new Date(), but ? new Date(but.start) : undefined); if (f.start) return { start: f.start, end: f.end };
  return { problem: `${f.why ?? ''} ${offer(f.offers)}`.trim(), picks: f.offers.map((d) => `${said.replace(/\b(on |for |at |to )?((next )?(sun|mon|tues|wednes|thurs|fri|satur)day|today|tomorrow|the \d+\w*)\b.*$/i, '').trim()} ${but ? 'to ' : ''}${at(d)}`) };
}

/** Is this an order? Reads it, and changes nothing. undefined = it's a question, not an order. */
export function readDeed(words: string, s: State, /** The bills "them" means: the ones that were just shown. */ them?: ID[]): Heard | undefined {
  const said = lead(words.trim()), low = said.toLowerCase(), r = read(said, s), c = r.who, me = s.users.find((u) => u.isCurrentUser);
  const deed = (d: Omit<Deed, 'to'> & { to?: ID[] }): Heard => (r.guessed && c && !d.to ? { problem: `I don't see a ${r.guessed}. Do you mean ${nameOf(s, c.id)}?`, picks: [said.replace(r.guessed, nameOf(s, c.id))] } : { deed: { to: one(r), ...d } });

  if (/^(set|make|put|change|raise|lower) .*(ai|limit).* \$?\d+/.test(low) && /limit/.test(low)) { const n = Number(low.match(/\$?(\d+)(?!.*\d)/)?.[1]); return deed({ kind: 'limit', title: `AI limit for the month: ${usd(n)}`, amount: n, risk: 'change', to: [] }); }
  if (/^(turn|switch) (the )?(ai|agent|robot|chats?|front desk).* (on|off)$|^(turn|switch) (on|off) (the )?(ai|agent|robot)/.test(low) && s.chatAgents[0]) { const on = /\bon\b/.test(low), a = s.chatAgents[0]; return deed({ kind: 'agent', title: `${a.name}: ${on ? 'answers by itself' : 'off'}`, ref: a.id, name: on ? 'auto' : 'off', risk: 'change', to: [] }); }
  if (/^block /.test(low)) {
    const day = readDay(low) ?? readDay('tomorrow')!, m = readTime(low.replace(/\bfrom /, 'at ').replace(/\btwelve\b/, 'noon')), h = s.account.hours[day.getDay()]; if (!h) return { problem: 'You\'re closed that day already.', picks: [] }; const a = new Date(day), b = new Date(day); a.setHours(0, m ?? h[0], 0, 0); b.setHours(0, h[1], 0, 0); if (a >= b) return { problem: 'You\'re closed by then already.', picks: [] };
    return deed({ kind: 'block', title: `Close ${spoken(a.toISOString())} until ${b.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`, at: a.toISOString(), until: b.toISOString(), risk: 'change', to: [] });
  }
  if (/^(remind me|don'?t let me forget|note to self|add (a )?(task|to ?do|reminder)|make (a )?(task|to ?do|reminder)|put .*on (my|the) (list|to do list)|new (task|to ?do))/.test(low) || (r.staff && r.staff !== me && /^(tell|remind|ask|have|get) /.test(low))) {
    const staff = r.staff, when = readDay(said) || readTime(said) !== undefined ? findTime(said, [], 15).start : undefined, first = staff ? staff.name.split(' ')[0] : '';
    const what = said.replace(/^(remind me|don'?t let me forget|note to self|add (a )?(task|to ?do|reminder)|make (a )?(task|to ?do|reminder)|put|new (task|to ?do))\b/i, '').replace(/\bon (my|the) (to do )?list\b/i, '').replace(staff ? new RegExp(`^(tell|remind|ask|have|get) ${first}( ${staff.name.split(' ')[1] ?? ''})?`, 'i') : /^$/, '').replace(/^[\s:,]*(to|that|about|for)?[\s:,]+/i, '').replace(/\b(on |at |for |by )?((next )?(sun|mon|tues|wednes|thurs|fri)day|today|tomorrow)( (morning|afternoon))?( at \d+(:\d+)?( ?[ap]m)?)?\b/gi, '').replace(/\bat \d+(:\d+)?( ?[ap]m)?\b/i, '').replace(/\s+/g, ' ').trim();
    if (!what) return { problem: 'What should stand on the list?', picks: [] }; const due = when ?? new Date(nextOpen(Date.now() + HOUR));
    return deed({ kind: 'task', title: `To do for ${staff ? staff.name : 'you'}, ${spoken(due.toISOString())}`, words: cap(what), at: due.toISOString(), ref: (staff ?? me)?.id, risk: 'change' });
  }
  if (/^(remind|write|text|message|send).*(everybody|everyone|all|them|those|the ones|people|customers).*(ow(e|es|ing)|bills?|invoices?|pay|paid|remind)|^remind (them|everybody|everyone|all)/.test(low)) {
    const l = unpaid(s).filter((v) => (!them?.length || !/\bthem\b/.test(low) || them.includes(v.id)) && (!r.over || (Date.now() - +new Date(v.issuedAt)) / 864e5 >= r.over) && v.contactId !== r.without?.id && !s.contacts.find((x) => x.id === v.contactId)?.dnd), who = Array.from(new Set(l.map((v) => v.contactId))); if (!who.length) return { problem: 'Nobody owes you anything like that.', picks: [] };
    return deed({ kind: 'remind', title: `Reminder to ${who.length} ${who.length === 1 ? 'customer' : 'customers'}, together ${usd(l.reduce((t, v) => t + v.total, 0))}`, to: who, words: 'Hi {first}, a friendly reminder about {amount}. You can pay right from your phone. Any question, just write.', risk: 'message' });
  }
  if (/^(ask|text|send) .* (for )?(a )?review/.test(low)) { if (!c) return whom(said, s); return deed({ kind: 'review', title: `Ask ${nameOf(s, c.id)} for a review`, words: `${hi(c)}, how did we do? Two words from you help us a lot.`, risk: 'message' }); }
  if ((/^(send|text|email) .*(invoice|bill)/.test(low) && !/ that /.test(low)) || /^remind .*(bill|invoice|pay|money|owes?)/.test(low)) { if (!c) return whom(said, s); const v = s.invoices.filter((x) => x.contactId === c.id && x.status !== 'paid')[0]; if (!v) return { problem: `${nameOf(s, c.id)} has no open bill.`, picks: [`Bill ${c.lastName} ${s.products.find((p) => p.price)?.price ?? 100}`] }; return deed({ kind: 'sendinvoice', title: `${v.status === 'draft' ? 'Send' : 'Reminder about'} ${v.number} to ${nameOf(s, c.id)}, ${usd(v.total)}`, ref: v.id, words: v.status === 'draft' ? `${hi(c)}, here's your invoice for ${v.name}, ${usd(v.total)}. You can pay right from your phone.` : `${hi(c)}, a friendly reminder about ${usd(v.total)} for ${v.name}. You can pay right from your phone.`, risk: 'message' }); }
  if (/^(bill|invoice|charge) |^(make|write|create|do) (an? |the )?(invoice|bill)/.test(low)) {
    if (!c) return whom(said, s); const tail = rest(said, c, /^\w+ /, r.guessed), p = r.service, n = num(tail.match(/\$?\s?\d[\d,.]*( ?(k|thousand|hundred))?/i)?.[0]) ?? (/\b(hundred|thousand|fifty|twenty|thirty|forty|sixty|seventy|eighty|ninety)\b/i.test(tail) ? num(tail.replace(/\b(for|on) .*/i, '')) : undefined) ?? p?.price; if (!n) return { problem: `How much should the bill for ${nameOf(s, c.id)} be?`, picks: s.products.filter((x) => x.price).slice(0, 3).map((x) => `Bill ${c.lastName} for ${x.name}`) };
    const what = cap((tail.match(/\bfor (?:the |a |an |his |her )?(.+)$/i)?.[1] ?? p?.name ?? '').replace(/^\$?[\d,.]+( dollars)?$/, '').replace(/[.]$/, '')) || p?.name || s.account.work.one; return deed({ kind: 'invoice', title: `Invoice for ${nameOf(s, c.id)}, ${usd(n)}`, name: what, amount: n, ref: p?.id, risk: 'money' });
  }
  if (c && (/\b(paid|payed|gave me)\b/.test(low) && !/\b(did|has|who|when|how|didn'?t|hasn'?t)\b/.test(low))) { const v = unpaid(s).filter((x) => x.contactId === c.id)[0]; if (!v) return { problem: `${nameOf(s, c.id)} has no open bill to mark.`, picks: [] }; const by = /cash/.test(low) ? 'cash' : /check/.test(low) ? 'check' : /bank|transfer|zelle/.test(low) ? 'bank' : 'card'; return deed({ kind: 'paid', title: `${v.number}, ${usd(v.total)}: paid by ${by}`, ref: v.id, name: by, risk: 'money' }); }
  if (/^(add|new|create|put in|save) /.test(low) && !/appointment|calendar|tag|note/.test(low) && (/customer|contact|client|lead|new one/.test(low) || /\d{3}/.test(low) || (/^(add|put in) [a-z]+/.test(low) && !readDay(low)))) {
    const phone = said.match(/\(?\d{3}\)?[-. ]?\d{3}[-. ]?\d{4}/)?.[0], name = said.replace(/^(add|new|create|put in|save)( (a|the))?( new)?( (customer|contact|client|lead|one))?[:,]?/i, '').replace(phone ?? '', '').replace(/\bas (a )?(new )?(customer|contact|client|lead)\b/i, '').split(/[,:]| who | he | she | from | and /)[0].trim(), note = said.match(/(?:,| who | and )\s*((?:he|she|they|wants?|needs?|does) .+)$/i)?.[1]; if (!name) return { problem: 'What\'s the name?', picks: [] };
    const known = look(name, s.contacts); if (known.hit && known.sure) return { problem: `${nameOf(s, known.hit.id)} is in here already.`, picks: [`Who is ${known.hit.lastName}?`] };
    return deed({ kind: 'contact', title: `New customer: ${name.replace(/\b[a-z]/g, (x) => x.toUpperCase())}`, name: name.replace(/\b[a-z]/g, (x) => x.toUpperCase()), phone, words: note ? cap(note) : undefined, risk: 'change', to: [] });
  }
  if (/^(tag|put (a|the) tag|label) /.test(low)) { if (!c) return whom(said, s); const tag = (said.match(/["“](.+?)["”]/)?.[1] ?? rest(said, c, /^tag /i, r.guessed).replace(/^(as|with|to|a|the|tag|:)\s*/gi, '')).replace(/^(as|with) /i, '').trim().toLowerCase(); return tag ? deed({ kind: 'tag', title: `Tag on ${nameOf(s, c.id)}: ${tag}`, name: tag, risk: 'change' }) : { problem: 'Which tag?', picks: [`Tag ${c.lastName} as vip`] }; }
  if (/^(note|write down|remember|make a note|put a note)/.test(low)) { if (!c) return whom(said, s); return deed({ kind: 'note', title: `Note on ${nameOf(s, c.id)}`, words: end(cap(rest(said, c, /^note /i, r.guessed).replace(/^(that|:)\s*/i, ''))), risk: 'change' }); }
  if (/^cancel /.test(low)) { if (!c) return whom(said, s); const a = s.appointments.filter((x) => x.contactId === c.id && x.status === 'confirmed' && +new Date(x.endTime) > Date.now())[0]; return a ? deed({ kind: 'cancel', title: `Cancel ${nameOf(s, c.id)}, ${spoken(a.startTime)}`, ref: a.id, risk: 'delete' }) : { problem: `${nameOf(s, c.id)} has nothing on the calendar.`, picks: [] }; }
  const o = c && s.opportunities.filter((x) => x.contactId === c.id && x.status === 'open')[0], stage = o && s.pipelines.find((p) => p.id === o.pipelineId)?.stages.find((x) => plain(said).includes(plain(x.name).trimEnd() + ' ') || plain(said).includes(` to ${plain(x.name).trim().split(' ').slice(-1)[0]} `));
  if (c && /\b(said yes|we won|is won|won (it|him|her)|signed up|said no|we lost|is lost|lost (it|him|her))\b/.test(low) && !/\b(who|which|how|did)\b/.test(low)) { if (!o) return { problem: `${nameOf(s, c.id)} has no open deal.`, picks: [] }; const yes = /yes|won|signed/.test(low); return deed({ kind: yes ? 'won' : 'lost', title: `${o.name}: ${yes ? 'won' : 'lost'}, ${usd(o.monetaryValue)}`, ref: o.id, risk: 'change' }); }
  if (/^(move|push|change|reschedule|put) /.test(low) && c && stage && o) return deed({ kind: 'step', title: `${o.name}: to "${stage.name}"`, ref: o.id, name: stage.id, risk: 'change' });
  if (/^(move|push|change|reschedule|make it)\b/.test(low)) { if (!c) return whom(said, s); const a = s.appointments.filter((x) => x.contactId === c.id && x.status === 'confirmed' && +new Date(x.endTime) > Date.now())[0]; if (!a) return { problem: `${nameOf(s, c.id)} has nothing on the calendar.`, picks: [`Book ${c.lastName} tomorrow at 11`] }; const w = hourFor(said, s, Math.round((+new Date(a.endTime) - +new Date(a.startTime)) / MIN), { id: a.id, start: a.startTime }); return w.start ? deed({ kind: 'move', title: `${nameOf(s, c.id)}: from ${spoken(a.startTime)} to ${spoken(w.start.toISOString())}`, ref: a.id, at: w.start.toISOString(), until: w.end!.toISOString(), risk: 'change' }) : w; }
  if (/^(book|schedule|pencil|set up|put|make an? appointment|give) /.test(low) && (c || /appointment|book|schedule/.test(low))) {
    if (!c) return whom(said, s); const p = r.service, w = hourFor(said, s, Math.min(120, p?.minutes ?? 45)); if (!w.start) return w; const tail = said.match(/\bfor (?:an? |the )?((?!sun|mon|tues|wednes|thurs|fri|satur|today|tomorrow|\d|next)[a-z].+?)(?: (?:on|at|tomorrow|today|next|sunday|monday|tuesday|wednesday|thursday|friday)\b.*)?$/i)?.[1], what = p?.name ?? (tail && !plain(tail).includes(` ${c.lastName.toLowerCase()} `) ? cap(tail) : s.calendars[0]?.name ?? 'Appointment');
    return deed({ kind: 'book', title: `${nameOf(s, c.id)}, ${spoken(w.start.toISOString())}`, name: what, at: w.start.toISOString(), until: w.end!.toISOString(), risk: 'change' });
  }
  if (/^(text|write|message|email|whatsapp|tell|answer|reply|let|send|ask|call) /.test(low) && !/^(tell|show|give|send|ask) me\b/.test(low) && !/^(call|send) (it|this|the list)/.test(low)) {
    if (/^call /.test(low)) { if (!c) return undefined; return deed({ kind: 'task', title: `To do for you, ${spoken(new Date(nextOpen(Date.now() + 15 * MIN)).toISOString())}`, words: `Call ${nameOf(s, c.id)}${rest(said, c, /^call /i).replace(/^(back|about|that|:)?\s*(.*)$/i, (_x, a: string, b: string) => (/back/i.test(a ?? '') ? ' back' : '') + (b ? `: ${b}` : ''))}`, at: new Date(nextOpen(Date.now() + 15 * MIN)).toISOString(), ref: me?.id, risk: 'change' }); }
    if (!c) return whom(said, s); if (c.dnd) return { problem: `${nameOf(s, c.id)} asked not to get messages. I'd leave it.`, picks: [] };
    const tail = rest(said, c, /^\w+ /, r.guessed).replace(/^know\b\s*/i, '').replace(/^(a |an )?(text|message|email)\b\s*/i, ''), ask = /^ask /.test(low) && !/^(if|whether|to|for|about)\b/i.test(tail) ? `if ${tail}` : tail; if (!tail) return { problem: `What should it say to ${nameOf(s, c.id)}?`, picks: [`Text ${c.lastName} that we're running a little late`, `Text ${c.lastName} that it's ready`] };
    const quoted = said.match(/["“](.+)["”]/)?.[1], body = quoted ?? `${hi(c)}, ${toYou(ask).replace(/^([A-Z])(?=[a-z' ])/, (x) => (byName(ask.trim().replace(/^(?:that|to say(?: that)?|saying(?: that)?|:|,)\s*/i, '')) ? x : x.toLowerCase())).replace(/^i('|\b)/, 'I$1')}`, last = s.conversations.filter((v) => v.contactId === c.id).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0]?.channel, channel = /^email/.test(low) ? 'email' : /whatsapp/.test(low) ? 'whatsapp' : /^text/.test(low) || !last || last === 'call' ? 'sms' : last;
    return deed({ kind: 'message', title: `${{ sms: 'Text', email: 'Email', whatsapp: 'WhatsApp', instagram: 'Instagram message', facebook: 'Facebook message', webchat: 'Chat message', telegram: 'Message', call: 'Text' }[channel]} to ${nameOf(s, c.id)}`, words: body, channel, risk: 'message' });
  }
  return undefined;
}

/** Yes was said: does it, and tells what is true now. */
export function doDeed(d: Deed, get: () => State): { did: string; go?: Go } {
  const s = get(), id = d.to[0], name = id ? nameOf(s, id) : '', talk = () => { const v = get().conversations.filter((x) => x.contactId === id).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0]; return v ? { path: '/conversations', focus: ['conversation', v.id] } as Go : undefined; };
  const again = <T extends { id: ID }>(l: T[]) => l.find((x) => x.id === d.ref);
  switch (d.kind) {
    case 'do': return { did: '' };
    case 'paper': return doTurn(d);
    case 'message': if (d.to.length > 1) { let k = 0; for (const c of d.to) { const p = get().contacts.find((x) => x.id === c); if (p && get().write(c, forHim((d.words ?? '').replace(/\{first\}/g, p.firstName || p.lastName), c, get()), { channel: d.channel })) k++; } return { did: `Sent to ${k} ${k === 1 ? 'person' : 'people'}.`, go: { path: '/conversations' } }; } else { const m = s.write(id, d.words ?? '', { channel: d.channel }); return { did: m ? `Sent to ${name}.` : 'It wasn\'t sent.', go: talk() }; }
    case 'remind': { let k = 0; const all = unpaid(s).filter((v) => d.to.includes(v.contactId)); for (const c of d.to) { const l = all.filter((v) => v.contactId === c), p = s.contacts.find((x) => x.id === c); if (!l.length || !p) continue; s.sendInvoice(l[0].id, { words: (d.words ?? '').replace(/\{first\}/g, p.firstName || p.lastName).replace(/\{amount\}/g, usd(l.reduce((t, v) => t + v.total, 0))) }); k++; } return { did: `Reminder sent to ${k} ${k === 1 ? 'customer' : 'customers'}.`, go: { path: '/conversations' } }; }
    case 'review': s.requestReview(id, { words: d.words }); return { did: `${name} was asked for a review.`, go: { path: '/reputation?tab=requests' } };
    case 'book': { const cal = s.calendars.find((x) => x.name === d.name) ?? s.calendars[0], a = s.addAppointment({ calendarId: cal.id, contactId: id, title: d.name ?? cal.name, startTime: d.at!, endTime: d.until! }); return { did: `${name} is in for ${spoken(a.startTime)}: ${a.title}.`, go: { path: '/calendars', focus: ['appointment', a.id] } }; }
    case 'move': s.updateAppointment(d.ref!, { startTime: d.at, endTime: d.until }); return { did: `${name} is now ${spoken(again(get().appointments)!.startTime)}.`, go: { path: '/calendars', focus: ['appointment', d.ref!] } };
    case 'cancel': s.updateAppointment(d.ref!, { status: 'cancelled' }); return { did: `${name}, ${spoken(again(get().appointments)!.startTime)}, is cancelled.`, go: { path: '/calendars' } };
    case 'block': { const a = s.addAppointment({ calendarId: s.calendars[0].id, contactId: s.contacts[0].id, title: 'Closed', startTime: d.at!, endTime: d.until!, blocked: true }); return { did: `Nobody can book ${spoken(a.startTime)} any more.`, go: { path: '/calendars', focus: ['appointment', a.id] } }; }
    case 'task': { const t = s.addTask({ title: d.words ?? d.title, dueDate: d.at!, assigneeId: d.ref, contactId: id }); return { did: `On the list of ${s.users.find((u) => u.id === t.assigneeId)?.name}: ${t.title}.`, go: { path: '/productivity', focus: ['task', t.id] } }; }
    case 'invoice': { const v = s.addInvoice({ contactId: id, name: d.name, items: [{ name: d.name ?? 'Work', unitPrice: d.amount ?? 0, productId: d.ref }] }); return { did: `${v.number} for ${name} is made: ${usd(v.total)}. It's a draft, nothing went out yet.`, go: { path: '/payments?tab=invoices', focus: ['invoice', v.id] } }; }
    case 'sendinvoice': s.sendInvoice(d.ref!, { words: d.words }); return { did: `${again(get().invoices)?.number} went to ${name}.`, go: { path: '/payments?tab=invoices', focus: ['invoice', d.ref!] } };
    case 'paid': s.payInvoice(d.ref!, d.name as 'cash'); return { did: `${again(get().invoices)?.number} is paid: ${usd(d.amount ?? again(get().invoices)?.total ?? 0)} by ${d.name}.`, go: { path: '/payments?tab=invoices', focus: ['invoice', d.ref!] } };
    case 'contact': { const p = (d.name ?? '').split(' '), c = s.addContact({ firstName: p.length > 1 ? p.slice(0, -1).join(' ') : '', lastName: p[p.length - 1], email: '', phone: d.phone ?? '', source: 'Phone call', tags: ['new'] }); if (d.words) s.addContactNote(c.id, d.words); return { did: `${d.name} is in your contacts.`, go: { path: '/contacts', focus: ['contact', c.id] } }; }
    case 'tag': s.addTagToContacts([id], d.name ?? ''); return { did: `${name} is tagged "${d.name}".`, go: { path: '/contacts', focus: ['contact', id] } };
    case 'note': s.addContactNote(id, d.words ?? ''); return { did: `The note stands on ${name}'s page.`, go: { path: '/contacts', focus: ['contact', id] } };
    case 'step': s.moveOpportunity(d.ref!, d.name!); return { did: `${again(get().opportunities)?.name} is at "${get().pipelines.flatMap((p) => p.stages).find((x) => x.id === d.name)?.name}" now.`, go: { path: '/opportunities', focus: ['opportunity', d.ref!] } };
    case 'won': case 'lost': { const o = again(s.opportunities), p = s.pipelines.find((x) => x.id === o?.pipelineId), st = p && p.stages[p.stages.length - (d.kind === 'won' ? 2 : 1)]; s.updateOpportunity(d.ref!, { status: d.kind, ...(st ? { stageId: st.id } : {}) }); return { did: `${o?.name} is ${d.kind}.`, go: { path: '/opportunities', focus: ['opportunity', d.ref!] } }; }
    case 'limit': s.setAiLimit(d.amount ?? 0); return { did: `The AI stops at ${usd(get().aiUsage.limit)} a month.`, go: { path: '/ai/usage' } };
    case 'agent': s.updateChatAgent(d.ref!, { mode: d.name as 'auto' | 'off' }); return { did: `${again(get().chatAgents)?.name} ${again(get().chatAgents)?.mode === 'off' ? 'is off' : 'answers by itself now'}.`, go: { path: '/ai/conversation', focus: ['agent', d.ref!] } };
  }
}
/** Does this one wait for a yes? Full access never waits, "Approve for me" still does before messages, money and taking away. */
export const waits = (d: Deed, mode: State['askMode']) => mode === 'ask' || (mode === 'most' && d.risk !== 'change') || (mode === 'full' && d.kind === 'remind' && d.to.length > 1 ? true : false);
