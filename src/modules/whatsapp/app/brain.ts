/**
 * Ask AI on WhatsApp. What he says or writes is read by the same engine as Ask AI in the menu, so it can do the
 * same things, and everything it does really stands in the account a moment later. What goes to one person or can
 * be changed again is done at once; money, taking something away and a text to many wait for his yes.
 */
import type { Deed, Go, ID, WaNote } from '@/types';
import { useStore } from '@/store/useStore';
import { spoken, usd } from '@/store/base';
import { addDays, dayKey } from '@/data/hours';
import { clock, dayName } from '@/assistant/time';
import { doDeed, readDeed, type Heard } from '@/modules/ai/deeds';
import { answer } from '@/modules/ai/ask';
import { nameOf } from '@/modules/ai/askRead';
import { people } from '@/people/think';
import { ping, swoosh } from '@/people/sound';
import type { Take } from './hear';
import { tapes } from './player';
import { answerInGroup } from './group';
import { fromLists, tradeAsk } from './lists';
import { fromTrade, tradeOrder } from './trade';
import { byDays, crew, lastFrom, later, own, personIn, plain, type Own } from './plain';
import { teamGroup, toMany } from './who';
import { AI, useWa } from './state';

type Reply = Omit<WaNote, 'id' | 'at' | 'me'>;
/** The door for a real AI. It's only asked when the engine here doesn't know what was meant. */
export type WaThink = (words: string) => Promise<{ say: string; go?: Go } | null>;
export const waBrain = { think: null as WaThink | null, use(f: WaThink | null) { this.think = f; } };

const S = () => useStore.getState();
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms * people.pace));
/** People say hello first, and "um". The ear writes "2 p.m." */
export const clean = (w: string) => w.replace(/\b(um+|uh+|erm+)\b,?/gi, ' ').replace(/^\s*((hey|hi|hello|okay|ok|so|well|listen|yeah|yes|good (morning|afternoon|evening)|ask ai|kleegr|claude|please|can you|could you|i want you to|i need you to|go ahead and)[,.!]?\s+)+/i, '').replace(/\b([ap])\.\s?m\.?/gi, '$1m').replace(/\b(at )?(\d{1,2}(?::\d\d)?|noon|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) o['’]?\s?clock\b/gi, 'at $2').replace(/\s+/g, ' ').trim();
const VERB = '(?:text|write|tell|send|remind|add|book|put|schedule|bill|make|call|tag|note|move|cancel|ask|let|invoice)';
/** "Put Klein in for Tuesday at 2 and let him know": two orders. */
export const split = (w: string) => w.split(new RegExp(`(?:,? and then |,? and |[.;,] (?:then |also )?|,? then )(?=${VERB}\\b)`, 'i')).map((x) => x.trim()).filter(Boolean);
/** Waits for a yes. */
export const asks = (d: Deed) => ['remind', 'sendinvoice', 'paid', 'cancel', 'limit', 'lost'].includes(d.kind) || d.to.length > 1;

const shows = (d: Deed, go?: Go): WaNote['shows'] => ({ kind: d.kind, ids: d.kind === 'message' || d.kind === 'review' || d.kind === 'tag' || d.kind === 'note' || d.kind === 'contact' ? [go?.focus?.[0] === 'contact' ? go.focus[1] : d.to[0]].filter(Boolean) : go?.focus ? [go.focus[1]] : d.ref ? [d.ref] : d.to, at: d.at });
/** What it writes back, the way one writes on WhatsApp. */
function told(d: Deed, did: string): string {
  const s = S(), who = d.to[0] ? nameOf(s, d.to[0]) : '';
  switch (d.kind) {
    case 'book': return `Done. *${who}* is in for *${spoken(d.at!)}*.`;
    case 'move': return `Moved. *${who}* is now *${spoken(d.at!)}*.`;
    case 'message': return `Sent to *${who}*:\n\n_${d.words}_`;
    case 'review': return `I asked *${who}* for a review.`;
    case 'task': return `On ${s.users.find((u) => u.id === d.ref)?.isCurrentUser ? 'your' : `${s.users.find((u) => u.id === d.ref)?.name.split(' ')[0]}'s`} list for *${spoken(d.at!)}*:\n${d.words}`;
    case 'invoice': return `The bill for *${who}* is ready: *${usd(d.amount ?? 0)}*, ${d.name}. Should I send it?`;
    case 'contact': return `*${d.name}* is in your contacts now.`;
    case 'note': return `I wrote it down on *${who}'s* page:\n_${d.words}_`;
    case 'tag': return `*${who}* has the tag *${d.name}* now.`;
    case 'won': return `Mazel tov! *${s.opportunities.find((o) => o.id === d.ref)?.name}* is won${s.opportunities.find((o) => o.id === d.ref)?.monetaryValue ? `, ${usd(s.opportunities.find((o) => o.id === d.ref)!.monetaryValue)}` : ''}.`;
    case 'block': return `Done. *${spoken(d.at!)} until ${clock(new Date(d.until!))}* is closed, nobody can book it.`;
    default: return did;
  }
}
function doIt(d: Deed): Reply {
  const r = doDeed(d, useStore.getState), go: Go | undefined = d.kind === 'message' && d.channel === 'whatsapp' && r.go?.focus ? { path: '/whatsapp', focus: r.go.focus } : r.go;
  if (d.kind === 'invoice' && go?.focus) { const v = S().invoices.find((x) => x.id === go.focus![1]); if (v) return { body: told(d, r.did), go, deed: { kind: 'sendinvoice', title: `Send ${v.number}`, to: d.to, ref: v.id, words: `Hi ${S().contacts.find((c) => c.id === d.to[0])?.firstName ?? ''}, here's your invoice for ${v.name}, ${usd(v.total)}. You can pay right from your phone.`, risk: 'message' }, state: 'waiting', shows: { kind: 'invoice', ids: [v.id] } }; }
  return { body: told(d, r.did), go, deed: d, state: 'done', shows: shows(d, go) };
}
/** Sent to several people at once, after his yes. */
const toAll = (d: Deed) => { const s = S(), l = d.to.map((id) => s.contacts.find((c) => c.id === id)?.firstName ?? '').filter(Boolean), g = d.name ? teamGroup(s) : undefined, first = (d.words ?? '').replace(/^Hi \{first\}, (about )?/, ''); if (g) { const m = s.waSay(g.id, `${d.name}, ${first}`); if (m) void answerInGroup(g.id, m.id, `${d.name}, ${first}`); } return `Sent to *${l.length} people*, each one in the own chat: ${l.slice(0, 6).join(', ')}${l.length > 6 ? ` and ${l.length - 6} more` : ''}.${g ? ` ${d.name} has it in *${g.group!.name}*.` : ''} The answers come in now.`; };
const ASK: Partial<Record<Deed['kind'], (d: Deed) => string>> = {
  remind: (d) => `That's ${d.to.length} ${d.to.length === 1 ? 'customer' : 'customers'}: ${d.to.slice(0, 4).map((id) => nameOf(S(), id)).join(', ')}${d.to.length > 4 ? ` and ${d.to.length - 4} more` : ''}. Each one gets a friendly text with the own amount and a link to pay. Should I send them?`,
  sendinvoice: (d) => `*${d.title}*\n\nShould I send it?`, paid: (d) => `*${d.title}*\n\nIs that right?`, cancel: (d) => `*${d.title}*\n\nShould I? Nothing is sent to the customer.`, limit: (d) => `*${d.title}*\n\nIs that right?`, lost: (d) => `*${d.title}*\n\nIs that right?`,
};
/** A name the ear got a little wrong: "Kline" is Klein. For a change he sees it right away, for a message he's asked. */
const near = (h: Heard) => (/^I don't see .* Do you mean /.test(h.problem ?? '') && h.picks?.[0] ? readDeed(h.picks[0], S()) : undefined);
/** "Remind Rivky to call Klein" is Rivky's to do, not something with Klein. */
function chore(said: string, s: ReturnType<typeof S>): Heard | undefined {
  const m = said.match(new RegExp(`^(Remind ${crew(s)} to|Remind me to) (.+)$`, 'i')); if (!m) return undefined; const names: string[] = [], what = m[2].replace(/\b[A-Z][a-z']+\b/g, (x) => (/day$/.test(x) || !s.contacts.some((c) => c.lastName === x || c.firstName === x) ? x : `qq${names.push(x) - 1}qq`)), h = readDeed(`${m[1]} ${what}`, s);
  if (h?.deed?.kind !== 'task') return undefined; const back = (t = '') => t.replace(/qq(\d+)qq/gi, (_x, i: string) => names[Number(i)]); return { deed: { ...h.deed, title: back(h.deed.title), words: back(h.deed.words) } };
}
const PRON = /\b(him|her|them)\b/i;

function one(words: string, before?: Pick<Reply, 'deed' | 'go'>): Reply | undefined {
  words = plain(words, S()); const s = S(), was = before?.deed, name = was?.to[0] ? nameOf(s, was.to[0]) : '';
  // "...and let him know": about what was just done
  if (was && name && new RegExp(`^(let|text|tell|write|message|send)( to)? (${name.split(' ').concat(name, 'him', 'her', 'them').join('|')})( a (text|message))?( know)?( about it| that it'?s (set|done|booked)| the time)?[.!]?$`, 'i').test(words)) {
    const first = s.contacts.find((c) => c.id === was.to[0])?.firstName ?? '', w = was.kind === 'book' || was.kind === 'move' ? `Hi ${first}, ${was.kind === 'move' ? 'we moved it: you\'re in for' : 'you\'re in for'} ${spoken(was.at!)}. See you then!` : was.kind === 'invoice' ? '' : `Hi ${first}, it's done. Any question, just write here.`; if (w) return doIt({ kind: 'message', title: `WhatsApp to ${name}`, to: was.to, words: w, channel: chatOf(was.to[0]), risk: 'message' });
  }
  const said = name && PRON.test(words) ? words.replace(PRON, name) : words, h = chore(said, s) ?? readDeed(said, s), d = h?.deed ?? (h && near(h)?.deed);
  if (d && !h?.deed && d.risk === 'message') return { body: h!.problem!, picks: h!.picks };
  if (d) { if (d.kind === 'message') { d.words = polish(d.words ?? ''); if (d.channel !== 'email') d.channel = /whats/i.test(words) ? 'whatsapp' : chatOf(d.to[0]); } return asks(d) ? { body: (ASK[d.kind] ?? ((x: Deed) => `*${x.title}*\n\nShould I?`))(d), deed: d, state: 'waiting', shows: shows(d) } : doIt(d); }
  if (h?.problem) return { body: h.problem, picks: h.picks?.slice(0, 3) };
  return undefined;
}
/** Where he writes with us already; somebody new hears it on WhatsApp. */
const chatOf = (id?: ID) => { const l = S().conversations.filter((c) => c.contactId === id).map((c) => c.channel); return !l.includes('whatsapp') && l.includes('sms') ? 'sms' as const : 'whatsapp' as const; };
const polish = (w: string) => w.replace(/\bi\b/g, 'I').replace(/\s+/g, ' ').trim();

/** A question: counted, and set the way WhatsApp sets it. */
function counted(q: string): Reply | undefined {
  const a = answer(q, S()); if (!a.topic) return undefined; const right = new Set(a.table?.right ?? []), t = a.table;
  const rows = (t?.rows ?? []).slice(0, 5).map((r) => `• ${r.cells.filter((c, i) => i === 0 || right.has(i) || (t!.head.length < 4 && c)).slice(0, 3).join(', ')}`), more = (t?.rows.length ?? 0) - rows.length, l = rows.length ? rows : (a.lines ?? []).slice(0, 4).map((x) => `• ${x}`);
  return { body: `*${a.say}*${l.length ? `\n\n${l.join('\n')}` : ''}${rows.length && more > 0 ? `\n• and ${more} more` : ''}`, go: a.open, shows: a.open ? { kind: 'list', ids: a.open.focus ? [a.open.focus[1]] : [] } : undefined, picks: a.topic === 'owe' && (t?.rows.length ?? 0) > 1 ? ['Remind them all'] : undefined };
}

/** The same question in the words the engine knows. */
const asked = (w: string) => w.replace(/^how (does|do|is) (my |the )?(today|tomorrow|day|week)( look(ing)?)?( like)?\??$/i, (_x, _a, _b, d: string) => `What's on the calendar ${/day$/i.test(d) && !/today|yesterday/i.test(d) ? 'today' : /week/i.test(d) ? 'this week' : d}?`);

/** What only WhatsApp has: the team's group, a Status, whether somebody answered. */
function special(o: Own): Reply {
  const s = S();
  if (o.kind === 'hello') { const h = new Date().getHours(); return { body: `Good ${o.part ?? (h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening')} ${s.account.owner.split(' ')[0]}! Tell me what to do, or ask me anything about the business.`, picks: ideas().slice(0, 3) }; }
  if (o.kind === 'answered' || o.kind === 'said') { const m = lastFrom(s, o.id, o.kind === 'said'), who = nameOf(s, o.id), go: Go = { path: '/whatsapp', focus: ['contact', o.id] }; return !m ? { body: `*${who}* never wrote to you.` } : m.direction === 'inbound' ? { body: `${o.kind === 'said' ? '' : 'Yes. '}*${who}* wrote${ago(m.createdAt)}:\n\n_${m.voice ? `Voice note: ${m.body}` : m.body}_`, go, shows: { kind: 'message', ids: [o.id] } } : { body: `*${who}* didn't answer yet. The last word was yours:\n\n_${m.body.slice(0, 160)}_`, go, shows: { kind: 'message', ids: [o.id] }, picks: [`Ask ${who} for an answer`] }; }
  if (o.kind === 'status') { const n = s.contacts.filter((c) => !c.dnd).length; return { body: `${o.instead ? `That's ${n} people, so I'd put it on your *WhatsApp Status*. Everybody sees it, and nobody gets a text he didn't ask for.` : 'Here\'s how it looks.'} Should I post it?`, post: o.words, state: 'waiting', shows: { kind: 'status', ids: [] } }; }
  const g = teamGroup(s); if (!g) return { body: 'There\'s no group of the team yet. Open WhatsApp and make one, it takes a moment.' };
  const m = s.waSay(g.id, o.words); if (m) void answerInGroup(g.id, m.id, o.words); return { body: `I wrote it in *${g.group!.name}*:\n\n_${o.words}_`, go: { path: '/whatsapp', focus: ['conversation', g.id] }, state: 'done', shows: { kind: 'group', ids: [g.id] } };
}
const ago = (t: string) => { const d = Math.round((+new Date(new Date().toDateString()) - +new Date(new Date(t).toDateString())) / 864e5); return d < 1 ? ` at ${clock(new Date(t))}` : d === 1 ? ' yesterday' : ` ${d} days ago`; };
/** The thing they just spoke about, so "tell him to bring the old one" finds its man a minute later too. */
function justNow(): Pick<Reply, 'deed' | 'go'> | undefined {
  const n = [...S().waNotes].reverse().find((x) => !x.me && (x.deed?.to.length === 1 || x.go?.focus?.[0] === 'contact')); if (!n || Date.now() - +new Date(n.at) > 15 * 60_000) return undefined;
  return n.deed?.to.length === 1 ? { deed: n.deed, go: n.go } : { deed: { kind: 'note', title: '', to: [n.go!.focus![1]], risk: 'change' }, go: n.go };
}
/** "The second one", "yes", "12 is good": he answers with one of the hours it offered. */
function chosen(said: string): string | undefined {
  const l = [...S().waNotes].filter((n) => !n.me), p = l[l.length - 1]?.picks; if (!p?.length || !/^(put|book|schedule|move|make|set|i |can|change)\b/i.test(p[0]) || said.split(' ').length > 9) return undefined; const t = said.toLowerCase();
  if (/^(yes|yeah|yep|sure|ok|okay|the first|first|do (it|that)|that'?s (good|fine|ok)|good|perfect|great|fine)\b/.test(t) && !/\d|second|later|other/.test(t)) return p[0]; if (/\b(second|later|other|last)( one)?\b/.test(t)) return p[p.length - 1];
  const h = t.match(/\b(\d{1,2})(?::(\d\d))?\b/), hit = h && p.filter((x) => new RegExp(`\\b${h[1]}:${h[2] ?? '00'}`).test(x)); return hit?.length === 1 && !VERBS.test(t) ? hit[0] : undefined;
}
const VERBS = /^(text|write|tell|send|remind|add|book|put|schedule|bill|make|call|tag|note|move|cancel|ask|let|invoice)\b/;

/** "Move Klein by two days": his next visit, the same hour. More than one and "everything": he says which. */
function moveBy(said: string, s: ReturnType<typeof S>): string | Reply | undefined {
  const m = said.match(/^(?:move|push|delay|postpone|put off|bring)(?: back| off| forward)? (.{2,60}?)(?:'s (?:visit|appointment|meeting))? (?:back |ahead |forward )?((?:by |for )?(?:a couple of|a few|an?|one|two|three|four|five|six|\d+) (?:more )?(?:working |business )?(?:day|week)s?(?: \w+)?)$/i), by = m && byDays(m[2]); if (!m || !by) return undefined;
  const all = /^(everything|all)\b/i.test(m[1]), who = m[1].replace(/^(everything|all)( (of )?(the )?(visits|appointments|meetings|jobs))?( (with|for|at|of|from))? ?/i, '').replace(/^(the )?(visit|appointment|meeting)s? (with|for|of|at) /i, ''), p = personIn(who, s); if (!p) return undefined;
  const l = s.appointments.filter((a) => a.contactId === p.id && a.status !== 'cancelled' && !a.blocked && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)), name = nameOf(s, p.id); if (!l.length) return { body: `*${name}* has nothing on the calendar.`, picks: [`Book ${p.lastName || name} tomorrow at 11`] };
  return all && l.length > 1 ? { body: `*${name}* is on the calendar ${l.length} times:${l.slice(0, 4).map((a) => `\n• ${spoken(a.startTime)}, ${a.title}`).join('')}\n\nThe first one, right?`, picks: [`Move ${name} to ${later(l[0].startTime, by.n)}`] } : `Move ${name} to ${later(l[0].startTime, by.n)}`;
}
/** What comes back to these words. Orders are carried out here. */
export async function reply(words: string): Promise<Reply[]> {
  const first = clean(words), heard = chosen(first) ?? first, many = toMany(heard, S()); if (many) return [many]; const mine = own(heard, S()); if (mine) return [special(mine)]; const said = plain(heard, S()); if (!said) return [{ body: 'I couldn\'t hear that. Hold the button while you speak, and say it once more.', picks: ideas().slice(0, 2) }];
  const his = await fromTrade(said, S()); if (his) return his;
  const put = moveBy(said, S()); if (put && typeof put !== 'string') return [put]; if (put) { const x = one(put); if (x) return [x]; }
  const parts = split(said), before = justNow(), whole = parts.length > 1 ? undefined : one(said, before), out: Reply[] = [];
  if (whole) return [whole];
  if (parts.length > 1) { for (const p of parts) { const o = own(p, S()), r = o ? special(o) : one(p, out[out.length - 1] ?? before) ?? counted(plain(p, S())); if (r) out.push(r); if (r && !r.deed && r.picks) break; } if (out.length) return out; const all = one(said); if (all) return [all]; }
  if (/^(remind|text|write) (them|everybody|everyone)( all)?/i.test(said)) { const r = one('Remind everybody who owes me money'); if (r) return [r]; }
  if (/^(thanks|thank you|great|perfect|good job|nice|wow)\b/i.test(said) && said.length < 40) return [{ body: 'With pleasure. Anything else, just say it. 👍' }];
  if (/^(who are you|what can you do|help)\b/i.test(said)) return [{ body: 'I\'m your assistant. I see your whole Kleegr, so ask me anything about it, or tell me what to do: book, write, bill, remind.', picks: ideas().slice(0, 3) }];
  const listed = fromLists(said, S()); if (listed) return [listed];
  const p = plain(said, S()), q = counted(p) ?? counted(asked(p)); if (q) return [q];
  if (waBrain.think) { const r = await Promise.race([waBrain.think(said).catch(() => null), new Promise<null>((ok) => setTimeout(() => ok(null), 7000))]); if (r?.say) return [{ body: r.say, go: r.go }]; }
  return [{ body: 'I didn\'t get that one. Say it once more with the name and what I should do, for example:', picks: ideas().slice(0, 3) }];
}

let turn = 0;
/** He sends it, by voice or in writing. It shows as read, the assistant writes, and then it's done. */
export async function tell(words: string, voice?: Pick<Take, 'secs' | 'wave' | 'url'>): Promise<WaNote[]> {
  const mine = ++turn, typing = (on: boolean) => useWa.setState((s) => ({ typing: { ...s.typing, [AI]: on ? '' : undefined } })), rev = S().visitor;
  const note = S().addNote({ me: true, body: words ? words[0].toUpperCase() + words.slice(1) : 'Voice message', voice: voice?.secs, wave: voice?.wave }); if (voice?.url) tapes.set(note.id, voice.url); swoosh();
  const open = [...S().waNotes].reverse().find((n) => !n.me && n.state === 'waiting');
  await wait(650); S().changeNote(note.id, { read: true }); await wait(350); typing(true); const began = performance.now();
  if (open && /^\s*(yes|yeah|yep|sure|ok|okay|do it|go ahead|please do|send (it|them))\b.{0,24}$/i.test(words)) { await wait(700); typing(false); const n = yes(open.id); return n ? [n] : []; }
  if (open && /^\s*(no|nope|leave it|don'?t|stop|not now)\b.{0,24}$/i.test(words)) { await wait(700); typing(false); no(open.id); return [S().addNote({ me: false, body: 'Left it. Nothing was changed.' })]; }
  const l = await reply(words); const left = 1150 + Math.min(1100, l.reduce((t, r) => t + r.body.length, 0) * 5) - (performance.now() - began); if (left > 0) await wait(left);
  const out: WaNote[] = []; for (const [i, r] of l.entries()) { if (S().visitor !== rev) break; if (i) { typing(true); await wait(800); } typing(false); out.push(S().addNote({ ...r, me: false })); ping(); } if (mine === turn) typing(false); return out;
}
export function yes(id: ID): WaNote | undefined { const n = S().waNotes.find((x) => x.id === id); if (!n || n.state !== 'waiting') return undefined; if (n.post) { S().changeNote(id, { state: 'done' }); const x = S().addStatus({ words: n.post }); ping(); return S().addNote({ me: false, body: '*It\'s up.* You\'ll see right away who looked at it, and the answers come into your chats.', go: { path: '/whatsapp-status' }, state: 'done', shows: { kind: 'status', ids: [x.id] } }); } if (!n.deed) return undefined; S().changeNote(id, { state: 'done' }); const many = n.deed.kind === 'message' && n.deed.to.length > 1, r = doDeed(n.deed, useStore.getState); if (many) r.go = undefined; /* he stays here and sees the answers come into the list */ ping(); return S().addNote({ me: false, body: many ? toAll(n.deed) : n.deed.kind === 'sendinvoice' ? `Sent to *${nameOf(S(), n.deed.to[0])}*. I tell you when it's paid.` : n.deed.kind === 'remind' ? `*${r.did.replace(/\.$/, '')}.* I tell you who pays.` : r.did, go: r.go, deed: n.deed, state: 'done', shows: many ? undefined : shows(n.deed, r.go) }); }
export function no(id: ID) { S().changeNote(id, { state: 'dropped' }); }

/** What this trade would put on its Status. */
const POSTS: Record<string, string> = { staffing: 'we need four people for Sunday morning', insurance: 'we check your policy for free this week', 'property-management': 'a three bedroom on Main Street is open from the first', accounting: 'we start with the 2026 returns, send your papers right here' };
/** And what it tells the next customer. */
const TELLS: Record<string, string> = { staffing: 'to send me a picture of the card', insurance: 'that the new price is here', 'property-management': 'that the plumber comes Sunday morning', accounting: 'that the return is ready to sign' };
/** Voice notes that lie ready, out of his own customers and days, so every one of them works. */
export function ideas(): string[] {
  const s = S(), kit = s.plan.kit ?? '', busy = new Set(s.appointments.filter((a) => a.status === 'confirmed' && +new Date(a.startTime) > Date.now()).map((a) => a.contactId)), last = s.contacts.filter((c) => c.lastName && !c.dnd), only = (id: ID) => { const c = last.find((x) => x.id === id); return c && last.filter((x) => x.lastName === c.lastName).length === 1 ? c.lastName : c ? `${c.firstName} ${c.lastName}` : ''; };
  const hot = s.opportunities.filter((o) => o.status === 'open' && last.some((c) => c.id === o.contactId)), who = hot.find((o) => !busy.has(o.contactId)) ?? hot[0], free = s.freeTimes(s.calendars[0]?.id, 14, 45, 2).filter((x, i) => i > 1 && new Date(x).getMinutes() === 0);
  const owes = s.invoices.some((v) => v.status === 'overdue' || v.status === 'sent'), next = s.appointments.filter((a) => a.status === 'confirmed' && !a.blocked && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)).find((a) => last.some((c) => c.id === a.contactId)), sold = s.products.find((p) => p.price && p.price > 60 && p.price < 3000 && !/^(somebody|look|come|i come|no )|,/i.test(p.name)), payer = s.invoices.find((v) => last.some((c) => c.id === v.contactId))?.contactId, man = s.users.find((u) => !u.isCurrentUser)?.name.split(' ')[0];
  const day = (n: number) => s.appointments.some((a) => a.status === 'confirmed' && !a.blocked && dayKey(a.startTime) === dayKey(addDays(Date.now(), n)) && +new Date(a.endTime) > Date.now()), hour = (d: Date) => clock(d).replace(':00', '').replace(/ ([AP])M/, (_x, a: string) => (d.getHours() > 7 && d.getHours() < 19 ? '' : ` ${a.toLowerCase()}m`)).trim();
  const put = who && free.map((x) => `Put ${only(who.contactId)} in for ${dayName(new Date(x))} at ${hour(new Date(x))}`).find((x) => readDeed(x, s)?.deed?.kind === 'book');
  return [
    ...(who && put ? [`${put}, and let ${only(who.contactId)} know`] : []), ...(tradeOrder(s) ? [tradeOrder(s)!] : []), ...(tradeAsk(s) ? [tradeAsk(s)!] : []), `Post a Status that ${POSTS[kit] ?? 'we have two openings this week'}`, ...(owes ? ['Who still owes me money?'] : []), ...(next ? [`Tell ${only(next.contactId)} ${TELLS[kit] ?? 'that we\'re running fifteen minutes late'}`] : []),
    ...(sold && payer && kit !== 'insurance' ? [`Make a bill for ${only(payer)}, ${sold.price} dollars for ${sold.name.toLowerCase()}`] : []), day(0) ? 'How does today look?' : day(1) ? 'How does tomorrow look?' : 'Who is waiting for an answer?', ...(man ? [`Remind ${man} to call the supplier tomorrow at 10`] : []),
  ];
}
