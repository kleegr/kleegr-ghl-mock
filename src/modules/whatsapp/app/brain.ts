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
import { AI, useWa } from './state';

type Reply = Omit<WaNote, 'id' | 'at' | 'me'>;
/** The door for a real AI. It's only asked when the engine here doesn't know what was meant. */
export type WaThink = (words: string) => Promise<{ say: string; go?: Go } | null>;
export const waBrain = { think: null as WaThink | null, use(f: WaThink | null) { this.think = f; } };

const S = () => useStore.getState();
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms * people.pace));
/** People say hello first, and "um". The ear writes "2 p.m." */
export const clean = (w: string) => w.replace(/\b(um+|uh+|erm+)\b,?/gi, ' ').replace(/^\s*((hey|hi|hello|okay|ok|so|well|listen|yeah|yes|good (morning|afternoon|evening)|ask ai|kleegr|claude|please|can you|could you|i want you to|i need you to|go ahead and)[,.!]?\s+)+/i, '').replace(/\b([ap])\.\s?m\.?/gi, '$1m').replace(/\bo'?\s?clock\b/gi, '').replace(/\s+/g, ' ').trim();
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
    case 'won': return `Mazel tov! *${s.opportunities.find((o) => o.id === d.ref)?.name}* is won, ${usd(s.opportunities.find((o) => o.id === d.ref)?.monetaryValue ?? 0)}.`;
    case 'block': return `Done. Nobody can book *${spoken(d.at!)}* any more.`;
    default: return did;
  }
}
function doIt(d: Deed): Reply {
  const r = doDeed(d, useStore.getState), go: Go | undefined = d.kind === 'message' && d.channel === 'whatsapp' && r.go?.focus ? { path: '/whatsapp', focus: r.go.focus } : r.go;
  if (d.kind === 'invoice' && go?.focus) { const v = S().invoices.find((x) => x.id === go.focus![1]); if (v) return { body: told(d, r.did), go, deed: { kind: 'sendinvoice', title: `Send ${v.number}`, to: d.to, ref: v.id, words: `Hi ${S().contacts.find((c) => c.id === d.to[0])?.firstName ?? ''}, here's your invoice for ${v.name}, ${usd(v.total)}. You can pay right from your phone.`, risk: 'message' }, state: 'waiting', shows: { kind: 'invoice', ids: [v.id] } }; }
  return { body: told(d, r.did), go, deed: d, state: 'done', shows: shows(d, go) };
}
const ASK: Partial<Record<Deed['kind'], (d: Deed) => string>> = {
  remind: (d) => `That's ${d.to.length} ${d.to.length === 1 ? 'customer' : 'customers'}: ${d.to.slice(0, 4).map((id) => nameOf(S(), id)).join(', ')}${d.to.length > 4 ? ` and ${d.to.length - 4} more` : ''}. Each one gets a friendly text with the own amount and a link to pay. Should I send them?`,
  sendinvoice: (d) => `*${d.title}*\n\nShould I send it?`, paid: (d) => `*${d.title}*\n\nIs that right?`, cancel: (d) => `*${d.title}*\n\nShould I? Nothing is sent to the customer.`, limit: (d) => `*${d.title}*\n\nIs that right?`, lost: (d) => `*${d.title}*\n\nIs that right?`,
};
/** A name the ear got a little wrong: "Kline" is Klein. For a change he sees it right away, for a message he's asked. */
const near = (h: Heard) => (/^I don't see .* Do you mean /.test(h.problem ?? '') && h.picks?.[0] ? readDeed(h.picks[0], S()) : undefined);
const PRON = /\b(him|her|them)\b/i;

function one(words: string, before?: Reply): Reply | undefined {
  const s = S(), was = before?.deed, name = was?.to[0] ? nameOf(s, was.to[0]) : '';
  // "...and let him know": about what was just done
  if (was && name && new RegExp(`^(let|text|tell|write|message|send)( to)? (${name.split(' ').concat(name, 'him', 'her', 'them').join('|')})( a (text|message))?( know)?( about it| that it'?s (set|done|booked)| the time)?[.!]?$`, 'i').test(words)) {
    const first = s.contacts.find((c) => c.id === was.to[0])?.firstName ?? '', w = was.kind === 'book' || was.kind === 'move' ? `Hi ${first}, ${was.kind === 'move' ? 'we moved it: you\'re in for' : 'you\'re in for'} ${spoken(was.at!)}. See you then!` : was.kind === 'invoice' ? '' : `Hi ${first}, it's done. Any question, just write here.`; if (w) return doIt({ kind: 'message', title: `WhatsApp to ${name}`, to: was.to, words: w, channel: chatOf(was.to[0]), risk: 'message' });
  }
  const said = name && PRON.test(words) ? words.replace(PRON, name) : words, h = readDeed(said, s), d = h?.deed ?? (h && near(h)?.deed);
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

/** What comes back to these words. Orders are carried out here. */
export async function reply(words: string): Promise<Reply[]> {
  const said = clean(words); if (!said) return [{ body: 'I couldn\'t hear that. Hold the button while you speak, and say it once more.', picks: ideas().slice(0, 2) }];
  const parts = split(said), whole = parts.length > 1 ? undefined : one(said), out: Reply[] = [];
  if (whole) return [whole];
  if (parts.length > 1) { for (const p of parts) { const r = one(p, out[out.length - 1]) ?? counted(p); if (r) out.push(r); if (r && !r.deed && r.picks) break; } if (out.length) return out; const all = one(said); if (all) return [all]; }
  if (/^(remind|text|write) (them|everybody|everyone)( all)?/i.test(said)) { const r = one('Remind everybody who owes me money'); if (r) return [r]; }
  if (/^(thanks|thank you|great|perfect|good job|nice|wow)\b/i.test(said) && said.length < 40) return [{ body: 'With pleasure. Anything else, just say it. 👍' }];
  if (/^(who are you|what can you do|help)\b/i.test(said)) return [{ body: 'I\'m your assistant. I see your whole Kleegr, so ask me anything about it, or tell me what to do: book, write, bill, remind.', picks: ideas().slice(0, 3) }];
  const q = counted(said) ?? counted(asked(said)); if (q) return [q];
  if (waBrain.think) { const r = await Promise.race([waBrain.think(said).catch(() => null), new Promise<null>((ok) => setTimeout(() => ok(null), 7000))]); if (r?.say) return [{ body: r.say, go: r.go }]; }
  return [{ body: 'I didn\'t get that one. Say it once more with the name and what I should do, for example:', picks: ideas().slice(0, 3) }];
}

let turn = 0;
/** He sends it, by voice or in writing. It shows as read, the assistant writes, and then it's done. */
export async function tell(words: string, voice?: Pick<Take, 'secs' | 'wave' | 'url'>): Promise<WaNote[]> {
  const mine = ++turn, typing = (on: boolean) => useWa.setState((s) => ({ typing: { ...s.typing, [AI]: on ? '' : undefined } })), rev = S().visitor;
  const note = S().addNote({ me: true, body: words || 'Voice message', voice: voice?.secs, wave: voice?.wave }); if (voice?.url) tapes.set(note.id, voice.url); swoosh();
  const open = [...S().waNotes].reverse().find((n) => !n.me && n.state === 'waiting');
  await wait(650); S().changeNote(note.id, { read: true }); await wait(350); typing(true); const began = performance.now();
  if (open && /^\s*(yes|yeah|yep|sure|ok|okay|do it|go ahead|please do|send (it|them))\b.{0,24}$/i.test(words)) { await wait(700); typing(false); const n = yes(open.id); return n ? [n] : []; }
  if (open && /^\s*(no|nope|leave it|don'?t|stop|not now)\b.{0,24}$/i.test(words)) { await wait(700); typing(false); no(open.id); return [S().addNote({ me: false, body: 'Left it. Nothing was changed.' })]; }
  const l = await reply(words); const left = 1150 + Math.min(1100, l.reduce((t, r) => t + r.body.length, 0) * 5) - (performance.now() - began); if (left > 0) await wait(left);
  const out: WaNote[] = []; for (const [i, r] of l.entries()) { if (S().visitor !== rev) break; if (i) { typing(true); await wait(800); } typing(false); out.push(S().addNote({ ...r, me: false })); ping(); } if (mine === turn) typing(false); return out;
}
export function yes(id: ID): WaNote | undefined { const n = S().waNotes.find((x) => x.id === id); if (!n?.deed || n.state !== 'waiting') return undefined; S().changeNote(id, { state: 'done' }); const r = doDeed(n.deed, useStore.getState); ping(); return S().addNote({ me: false, body: n.deed.kind === 'sendinvoice' ? `Sent to *${nameOf(S(), n.deed.to[0])}*. I tell you when it's paid.` : n.deed.kind === 'remind' ? `*${r.did.replace(/\.$/, '')}.* I tell you who pays.` : r.did, go: r.go, deed: n.deed, state: 'done', shows: shows(n.deed, r.go) }); }
export function no(id: ID) { S().changeNote(id, { state: 'dropped' }); }

/** Voice notes that lie ready, out of his own customers and days, so every one of them works. */
export function ideas(): string[] {
  const s = S(), busy = new Set(s.appointments.filter((a) => a.status === 'confirmed' && +new Date(a.startTime) > Date.now()).map((a) => a.contactId)), last = s.contacts.filter((c) => c.lastName && !c.dnd), only = (id: ID) => { const c = last.find((x) => x.id === id); return c && last.filter((x) => x.lastName === c.lastName).length === 1 ? c.lastName : c ? `${c.firstName} ${c.lastName}` : ''; };
  const hot = s.opportunities.filter((o) => o.status === 'open' && last.some((c) => c.id === o.contactId)), who = hot.find((o) => !busy.has(o.contactId)) ?? hot[0], free = s.freeTimes(s.calendars[0]?.id, 14, 45, 2).filter((x, i) => i > 1 && new Date(x).getMinutes() === 0);
  const owes = s.invoices.some((v) => v.status === 'overdue' || v.status === 'sent'), next = s.appointments.filter((a) => a.status === 'confirmed' && !a.blocked && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)).find((a) => last.some((c) => c.id === a.contactId)), sold = s.products.find((p) => p.price && p.price > 60 && p.price < 3000 && !/^(somebody|look|come)/i.test(p.name)), payer = s.invoices.find((v) => last.some((c) => c.id === v.contactId))?.contactId, man = s.users.find((u) => !u.isCurrentUser)?.name.split(' ')[0];
  const day = (n: number) => s.appointments.some((a) => a.status === 'confirmed' && !a.blocked && dayKey(a.startTime) === dayKey(addDays(Date.now(), n)) && +new Date(a.endTime) > Date.now()), hour = (d: Date) => clock(d).replace(':00', '').replace(/ ([AP])M/, (_x, a: string) => (d.getHours() > 7 && d.getHours() < 19 ? '' : ` ${a.toLowerCase()}m`)).trim();
  const put = who && free.map((x) => `Put ${only(who.contactId)} in for ${dayName(new Date(x))} at ${hour(new Date(x))}`).find((x) => readDeed(x, s)?.deed?.kind === 'book');
  return [
    ...(who && put ? [`${put}, and let ${only(who.contactId)} know`] : []), ...(owes ? ['Who still owes me money?'] : []), ...(next ? [`Tell ${only(next.contactId)} that we're running fifteen minutes late`] : []),
    ...(sold && payer ? [`Make a bill for ${only(payer)}, ${sold.price} dollars for ${sold.name.toLowerCase()}`] : []), day(0) ? 'How does today look?' : day(1) ? 'How does tomorrow look?' : 'Who is waiting for an answer?', ...(man ? [`Remind ${man} to call the supplier tomorrow at 10`] : []),
  ];
}
