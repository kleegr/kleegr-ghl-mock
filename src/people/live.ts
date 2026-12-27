/**
 * What happens on the other side. Every message that goes out of the system, by hand, by the AI or
 * by an automation, arrives on somebody's phone. He reads it, takes his time, does what it asks
 * for and writes back. Nothing leaves the page.
 */
import { here } from '@/store/asking';
import { create } from 'zustand';
import type { Channel, Contact, ID, Message } from '@/types';
import { useStore } from '@/store/useStore';
import { isMade, spoken } from '@/store/base';
import { setSeat } from '@/store/industry';
import { answer, asMail, timesIn, type Answer, type Deed } from './reply';
import { better, people } from './think';
import { hash, personOf } from './who';
import { ping, swoosh } from './sound';
import { mailOf } from '@/data/addresses';
import { phone as toPapers, sendsPaper } from './papers';
import { backTo } from './backs';
import { aboutHis, onlyNumber, putWish } from './mine';
import { given, ownThing } from '@/store/ai';
import { phones } from './phones';
import { hisAnswer } from './desk';
import { inDesk, starts } from './texts';

export type App = 'texts' | 'whatsapp' | 'mail' | 'chat';
export const appOf = (c: Channel): App => (c === 'email' ? 'mail' : c === 'whatsapp' ? 'whatsapp' : c === 'sms' || c === 'call' ? 'texts' : 'chat');
/** The page behind a link on his phone. step: 0 = open, 1 = pressed, 2 = done. */
export interface Sheet { kind: Deed['do']; id: ID; step: 0 | 1 | 2; pick?: number }
export interface Crowd { ids: ID[]; words: string; channel: Channel; /** yes, maybe, no: what each one said. */ said: Record<ID, 'yes' | 'maybe' | 'no' | 'asks'>; taken?: ID; /** So many are needed, one if nothing stands here, and these have it already. */ places?: number; got?: ID[]; /** An apartment to look at: everybody who wants to can come, nobody gets "it's filled". */ every?: boolean; /** It's for a place on this order: whoever gets it is put on. */ order?: string; /** An automation asked them: it says what happens for the one who gets it. */ rule?: ID }

interface LiveState {
  /** The phone that stands on the screen. n goes up with everything that happens on it. */
  phone: { contactId: ID; app: App; n: number } | null;
  /** Whose talk a command opened last. */
  asked?: { id: ID };
  /** The visitor holds this one himself: nobody answers for him. */
  mine: ID | null;
  small: boolean;
  /** What he's typing right now. */
  typing: Record<ID, string>;
  sheet: Record<ID, Sheet | undefined>;
  crowd: Crowd | null;
  /** How wide the panel is that stands open at the right edge: the phone goes to its left. */
  beside: number;
  /** The watching page shows the phone itself: then none stands over the page. */
  stage: boolean;
  /** The owner's own phone is out too, with his assistant on WhatsApp (modules/whatsapp/app/OwnPhone.tsx). */
  own: boolean;
  /** On that page only this one answers, and whoever is asked there. Days go by on it, and everybody else's texts would crowd the room. */
  star?: ID;
  /** While the days fly by. */
  hush?: boolean;
  /** The WhatsApp Status that's open on his phone. */
  story: Record<ID, ID | undefined>;
  setStory: (contactId: ID, status?: ID) => void;
  show: (contactId: ID, app?: App) => void;
  hide: () => void;
  fold: (small: boolean) => void;
  setSheet: (contactId: ID, sheet?: Sheet) => void;
  closeCrowd: () => void;
}
export const useLive = create<LiveState>((set) => ({
  phone: null, mine: null, small: false, typing: {}, sheet: {}, crowd: null, story: {}, stage: false, own: false, beside: 0,
  setStory: (contactId, status) => set((s) => ({ story: { ...s.story, [contactId]: status } })),
  show: (contactId, app) => set((s) => ({ asked: { id: contactId }, phone: { contactId, app: app ?? (s.phone?.contactId === contactId ? s.phone.app : lastApp(contactId)), n: (s.phone?.n ?? 0) + 1 }, small: false })),
  hide: () => set({ phone: null, mine: null }),
  fold: (small) => set({ small }),
  setSheet: (contactId, sheet) => set((s) => ({ sheet: { ...s.sheet, [contactId]: sheet } })),
  closeCrowd: () => set((s) => (phones.off ? { crowd: null, small: s.mine ? s.small : true } : { crowd: null })),
}));

const S = () => useStore.getState(), L = () => useLive.getState();
const contact = (id: ID): Contact | undefined => S().contacts.find((c) => c.id === id);
export const talkWith = (id: ID): Message[] => { const mine = new Set(S().conversations.filter((c) => c.contactId === id).map((c) => c.id)); return S().messages.filter((m) => mine.has(m.conversationId) && !m.draft).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)); };
const lastApp = (id: ID): App => { const l = talkWith(id).filter((m) => !m.event); return l.length ? appOf(l[l.length - 1].channel) : 'texts'; };

// ── time ──────────────────────────────────────────────────────────────────
const jobs = new Map<ID, ReturnType<typeof setTimeout>[]>(), until = new Map<ID, number>();
/** Is he still reading or writing? */
export const busy = (id: ID) => (until.get(id) ?? 0) + 600 > performance.now();
/** Somebody read what came and writes, signs or pays in a moment. */
export const peopleBusy = () => { const now = performance.now(); for (const t of until.values()) if (t > now) return true; return false; };
const later = (id: ID, ms: number, f: () => void) => { until.set(id, Math.max(until.get(id) ?? 0, performance.now() + ms * people.pace)); const l = jobs.get(id) ?? []; l.push(setTimeout(f, ms * people.pace)); jobs.set(id, l); };
const drop = (id: ID) => { const page = L().sheet[id]; jobs.get(id)?.forEach(clearTimeout); jobs.delete(id); until.delete(id); if (L().typing[id] !== undefined) useLive.setState((s) => { const typing = { ...s.typing }; delete typing[id]; return { typing }; }); if (page?.step === 2) later(id, 1500, () => { if (L().sheet[id] === page) L().setSheet(id); }); /* he has signed or paid: the page goes away by itself, also when the next message is there already */ };
const typed = (id: ID, t?: string) => useLive.setState((s) => { const typing = { ...s.typing }; if (t === undefined) delete typing[id]; else typing[id] = t; return { typing }; });

/** He types it, letter by letter, and sends it. */
function types(id: ID, words: string, done: () => void) {
  const long = Math.min(3400, Math.max(700, words.length * 42)), steps = Math.max(4, Math.round(long / 70)); typed(id, '');
  for (let i = 1; i <= steps; i++) later(id, (long * i) / steps, () => typed(id, words.slice(0, Math.ceil((words.length * i) / steps))));
  later(id, long + 260, () => { typed(id); done(); });
}

// ── what he does with it ──────────────────────────────────────────────────
export const SIGN = 'M12 58 C 30 18, 44 18, 40 52 S 58 72, 72 40 S 92 28, 96 54 S 118 66, 132 38 S 160 34, 168 56 S 205 62, 236 34 S 262 44, 284 40';
/** Really does it, in the store. The visitor's own press comes through here too. */
export function act(id: ID, d: Deed, o: { pick?: number; stars?: number; words?: string; signature?: string } = {}): string {
  const s = S(), c = contact(id); if (!c) return '';
  if (d.do === 'pay') { if (s.checkouts.some((x) => x.id === d.id)) { s.finishCheckout(d.id); return 'paid'; } const v = s.invoices.find((x) => x.id === d.id); if (v && v.status !== 'paid') s.payInvoice(v.id, 'card'); return 'paid'; }
  if (d.do === 'sign') { s.signPaper(d.id, { signature: o.signature ?? SIGN }); return 'signed'; }
  if (d.do === 'yes') { s.answerEstimate(d.id, true); return 'yes'; }
  if (d.do === 'review') { const p = personOf(c), stars = o.stars ?? (p.manner === 'careful' ? 4 : 5); s.addReview({ contactId: id, rating: stars, text: o.words ?? s.plan.reviews.find((r) => r.stars === stars && !s.reviews.some((x) => x.text === r.words))?.words ?? { warm: 'Such nice people. They wrote back in a minute, and everything was the way they said.', short: 'good work, fair price', careful: 'Good work. I waited a day longer than planned, but they told me before.', busy: 'Quick, no headaches.', formal: 'Reliable, clear in writing, and on time.' }[p.manner] }); return 'reviewed'; }
  if (d.do === 'book') { const cal = s.calendars[0], free = s.freeTimes(cal?.id, 4), t = free[o.pick ?? hash(id) % Math.max(1, Math.min(3, free.length))]; if (!t || !cal) return ''; s.addAppointment({ calendarId: cal.id, contactId: id, title: cal.name, startTime: new Date(t).toISOString(), endTime: new Date(t + 45 * 60_000).toISOString() }); return spoken(t); }
  return '';
}
export const openThings = (id: ID) => { const s = S(); return [...s.invoices.filter((v) => v.contactId === id && (v.status === 'sent' || v.status === 'overdue')).map((v) => ({ kind: 'invoice' as const, id: v.id })), ...s.estimates.filter((e) => e.contactId === id && e.status === 'sent').map((e) => ({ kind: 'estimate' as const, id: e.id })), ...s.papers.filter((d) => d.contactId === id && d.status === 'waiting').map((d) => ({ kind: 'document' as const, id: d.id }))]; };

/** What this customer would say to these words, now. */
export function wouldSay(id: ID, words: string, channel: Channel, o: { ref?: Message['ref']; auto?: string; call?: boolean; said?: string[]; manner?: ReturnType<typeof personOf>['manner'] } = {}): Answer | undefined {
  const c = contact(id); if (!c) return undefined; const p = personOf(c), all = talkWith(id).filter((m) => !m.event && m.channel !== 'call');
  return answer(o.manner ? { ...p, manner: o.manner } : p, { words, channel, ref: o.ref, auto: o.auto, call: o.call, said: o.said ?? all.filter((m) => m.direction === 'inbound').map((m) => m.body), ours: all.filter((m) => m.direction === 'outbound').map((m) => m.body), open: openThings(id) });
}

/** The customer writes: seen on his phone while he types, then it's in the inbox and sets off whatever waits for it. */
export function writes(id: ID, words: string, o: { channel?: Channel; voice?: number; at_once?: boolean; status?: ID } = {}): Promise<Message | undefined> {
  return new Promise((ok) => {
    const c = contact(id), last = talkWith(id).filter((m) => !m.event && m.channel !== 'call').slice(-1)[0], channel = o.channel ?? last?.channel ?? 'sms'; if (!c) return ok(undefined);
    const send = () => { const mail = channel === 'email', m = S().hear(id, words, { channel, voice: o.voice, status: o.status, ...(mail ? { subject: last?.subject ? (/^re:/i.test(last.subject) ? last.subject : `Re: ${last.subject}`) : 'A question' } : {}) }); swoosh(); bump(id); ok(m); };
    if (o.at_once || !people.pace) send(); else { drop(id); types(id, words, send); }
  });
}
toPapers.his = (id) => useLive.getState().mine === id; toPapers.seen = (id, ch) => { const l = useLive.getState(); if (!l.mine) l.show(id, appOf(ch)); swoosh(); };
const bump = (id: ID) => useLive.setState((s) => (s.phone?.contactId === id ? { phone: { ...s.phone, n: s.phone.n + 1 } } : {}));

// ── a message arrives ─────────────────────────────────────────────────────
const handled = new Set<ID>(), asked = new Set<ID>(), quick: Record<string, number> = { short: 0.7, busy: 1.5, warm: 1, careful: 1.25, formal: 1.3 };
let lastShown = 0;
/** In a test of an automation the visitor answers for this customer, so he doesn't answer by himself. */
export const lent: { id: ID | null } = { id: null };
/** What's written while this is on, nobody answers by himself: his own demonstration has its own customer (agents/demo). */
export const hush = { on: false };

function arrives(m: Message) {
  const s = S(), id = s.conversations.find((c) => c.id === m.conversationId)?.contactId, c = id ? contact(id) : undefined; if (!id || !c || c.dnd) return;
  const live = L(), waiting = jobs.size, app = appOf(m.channel), mine = live.mine === id, many = m.ref?.kind === 'crowd' ? s.crowds.find((x) => x.id === m.ref!.id) : undefined, crowd: Crowd | null = asked.has(m.id) ? live.crowd : many ? { ids: many.asked, words: m.body, channel: m.channel, said: {} } : null; if (live.hush && !mine && !crowd && id !== live.star) return; if (waiting > 14 && !mine) return; if (live.sheet[id] && !mine && !crowd && (m.auto || m.channel === 'email')) return; /* he's just paying or signing: the receipt that goes out by itself doesn't cut off what he says about it */ drop(id); const now = performance.now();
  if (!crowd) { if (mine || !live.phone || live.phone.contactId === id || (!live.mine && (now - lastShown > 7000 || (phones.off && (live.small || !m.auto))))) { lastShown = now; useLive.setState((x) => ({ phone: { contactId: id, app, n: (x.phone?.n ?? 0) + 1 }, small: mine || !m.auto ? false : x.small })); } }
  const read = (mine ? 900 : 1500 + hash(m.id) * 14) * (m.channel === 'email' ? 1.5 : 1);
  s.updateMessageStatus(m.id, 'sent'); later(id, 450, () => { if (still(m)) { S().updateMessageStatus(m.id, 'delivered'); if (L().phone?.contactId === id || crowd) ping(); } }); later(id, read, () => { if (still(m) && m.channel !== 'sms') S().updateMessageStatus(m.id, 'read'); });
  if (mine || lent.id === id || given.has(id)) return; if (crowd) return crowdAnswers(id, m, crowd); if (m.auto && live.crowd?.ids.includes(id) && !live.crowd.taken) return;
  const p = personOf(c), all = talkWith(id).filter((x) => !x.event && x.channel !== 'call'), said = all.filter((x) => x.direction === 'inbound').map((x) => x.body), sinceUs = all.filter((x) => x.direction === 'outbound' && x.auto).length; if (m.auto && sinceUs > 14) return;
  if (m.auto && !/\?/.test(m.body) && /thanks for writing|hear from us/i.test(m.body) && (inDesk(id) || starts(id, said[said.length - 1] ?? ''))) return; // the AI asks him something in a second, he waits for that
  if (m.forwarded) { later(id, read + 1200, () => { if (still(m)) S().react(m.id, '👍', id); }); return; }
  // a reminder to six at once: not all six pay in the same minute. The third one asks for Sunday, the fifth one doesn't look at his phone now
  const before = m.ref?.kind === 'invoice' && !m.auto ? s.messages.slice(0, s.messages.findIndex((x) => x.id === m.id)).filter((x) => x.ref?.kind === 'invoice' && x.direction === 'outbound' && !x.auto && !x.event && x.conversationId !== m.conversationId && Math.abs(+new Date(m.createdAt) - +new Date(x.createdAt)) < 900).length : 0;
  // he wrote that he never agreed to it, and nobody showed him his paper: he doesn't pay, he says it again
  const angry = m.ref?.kind === 'invoice' && !answersWith.has(id) ? said.slice(-1)[0]?.split(/(?<=[.?!])\s+/).filter(Boolean).pop() : undefined; if (angry && /never (said|agreed|asked|ordered|signed)|not what we said/i.test(angry)) answersWith.set(id, `${angry.replace(/[.!]$/, '')}!`);
  if (before === 4 && !answersWith.has(id)) return; if (before === 2 && !answersWith.has(id)) { const day = new Date().getDay() === 0 ? 'Tuesday' : 'Sunday'; answersWith.set(id, { warm: `Oh, I forgot! I'm not home until ${day}, is that ok?`, short: `can i do it ${day}?`, careful: `I want to look at the bill first. Is ${day} ok?`, busy: `I'm driving. ${day}, ok?`, formal: `May I take care of it on ${day}?` }[p.manner]); }
  const told_ = answersWith.get(id); answersWith.delete(id); if (told_) toldLast.set(id, told_); else toldLast.delete(id);
  const told2 = told_ ?? (inDesk(id) ? hisAnswer(id, m.body) : undefined), a: Answer = told2 ? { words: told2, about: 'answers what was asked', ...(m.ref?.kind === 'invoice' && !m.auto && /\bpaid\b|sending it now/i.test(told2) ? { deed: { do: 'pay' as const, id: m.ref.id } } : {}) } : answer(p, { words: m.body, channel: m.channel, ref: m.ref, auto: m.auto, said, ours: all.slice(0, -1).filter((x) => x.direction === 'outbound').map((x) => x.body), open: openThings(id) }); if (!a.words) { if (m.channel === 'whatsapp') later(id, read + 1100, () => { if (still(m)) S().react(m.id, /thank|mazel|wonderful|love/i.test(m.body) ? '❤️' : '👍', id); }); return; }
  const start = read + (900 + a.words.length * 6) * (quick[p.manner] ?? 1), words = told2 ? Promise.resolve(told2) : better({ who: p, kind: 'message', channel: m.channel, words: m.body, talk: all.slice(-8, -1).map((x) => ({ who: x.direction === 'inbound' ? 'them' as const : 'us' as const, text: x.body })), about: a.about, does: a.deed?.do, time: a.time, plain: a.words, business: { name: s.account.name, trade: s.account.trade } });
  const says = (then?: () => void) => { if (!still(m)) return; void words.then((w) => { if (!still(m)) return; const out = m.channel === 'email' ? asMail(p, w) : w; types(id, out, () => { if (still(m) && L().mine !== id) { S().hear(id, out, { channel: m.channel, ...(m.channel === 'email' ? { subject: /^re:/i.test(m.subject ?? '') ? m.subject : `Re: ${m.subject ?? S().account.name}` } : {}), ...(m.channel === 'whatsapp' && p.manner === 'warm' && out.length > 60 ? { voice: Math.round(out.length / 14) } : {}) }); swoosh(); bump(id); jobs.delete(id); if (then) later(id, 350, then); if (/^sends the new/.test(a.about)) sendsPaper(id, m.channel, 2600); } }); }); };
  if (a.deed && a.deed.do !== 'confirm') {
    const d = a.deed; later(id, start, () => { if (!still(m)) return; L().setSheet(id, { kind: d.do, id: d.id, step: 0 }); });
    later(id, start + 1500, () => { if (!still(m)) return; const pick = hash(id) % 3; L().setSheet(id, { kind: d.do, id: d.id, step: 1, pick }); });
    // he writes it and pays in the same breath: one reads his words, then the money is there
    if (d.do === 'pay') { let did = false; const pays = () => { if (did || !still(m)) return; did = true; act(id, d); L().setSheet(id, { kind: d.do, id: d.id, step: 2 }); later(id, 1400, () => L().setSheet(id)); }; later(id, start + 1700, () => says(pays)); later(id, start + 6500, pays); return; }
    later(id, start + 2300, () => { if (!still(m)) return; act(id, d, { pick: hash(id) % 3 }); L().setSheet(id, { kind: d.do, id: d.id, step: 2, pick: hash(id) % 3 }); });
    later(id, start + 3700, () => { L().setSheet(id); says(); });
    if (d.do === 'yes') { const since = Date.now(); later(id, start + 8600, () => signsNext(id, since)); }
  } else later(id, start, () => says());
}
/** He said yes to the price, and a rule sent him the letter or the agreement in that second: he signs that too, unless somebody wrote him since. */
function signsNext(id: ID, since: number) {
  const l = talkWith(id).filter((x) => !x.event && x.direction === 'outbound' && +new Date(x.createdAt) >= since), m = l.find((x) => x.auto && x.ref?.kind === 'document' && S().papers.some((d) => d.id === x.ref!.id && d.status === 'waiting'));
  if (m && !l.some((x) => !x.auto) && !L().sheet[id]) arrives(m);
}
/** What somebody answers to the next thing he gets, when it's a number that has to fit: a carrier's price, a supplier's day. */
export const answersWith = new Map<ID, string>(), toldLast = new Map<ID, string>();
/** "Stop": whoever is just reading, writing, signing or paying doesn't do it. What comes back lets them go on where they were. */
export function everybodyStops(): () => void {
  const l = [...jobs.keys()].filter((id) => L().mine !== id); l.forEach((id) => { drop(id); if (L().sheet[id]) L().setSheet(id); });
  return () => l.forEach((id) => { const m = talkWith(id).filter((x) => !x.event).pop(); if (!m || m.direction !== 'outbound' || jobs.has(id)) return; const t = toldLast.get(id); if (t && !answersWith.has(id)) answersWith.set(id, t); arrives(m); });
}
const still = (m: Message) => S().messages.some((x) => x.id === m.id);

/** "I need two more people for Monday, seven instead of five", as a text: it stands on his order at once, the office says yes, and he gets an answer. */
ownThing.about = (id, words) => { const x = aboutHis(id, words); return x?.line && !x.many ? x.line.replace(/ Anything else\?$/, '') : undefined; };
ownThing.of = (id, m) => {
  if (m.channel === 'call') return undefined; const was = S().messages.filter((x) => x.conversationId === m.conversationId && !x.event && !x.draft && x.id !== m.id).slice(-1)[0], of = was?.direction === 'outbound' ? was.body.match(/^How many ((?:more|fewer) for [\w ]+)\?/)?.[1] : undefined, k = of && onlyNumber(m.body);
  const x = aboutHis(id, k ? `${k} ${of}` : m.body), a = x?.ask; if (!x || (!a?.wish && !x.many && !x.texts)) return undefined;
  return () => { if (a) putWish(a); setTimeout(() => { if (!still(m)) return; S().write(id, x.line.replace(/ Anything else\?$/, ''), { channel: m.channel, auto: 'AI answers', ...(m.channel === 'email' ? { subject: /^re:/i.test(m.subject ?? '') ? m.subject : `Re: ${m.subject ?? 'Your order'}` } : {}) }); }, 1500 * people.pace); };
};

// ── one text to many ──────────────────────────────────────────────────────
type Kind = [Crowd['said'][ID] | '', number, string[]];
/** Eight people, eight ways to answer. ms = how long each one takes. */
type Way = Crowd['said'][ID] | '';
const STEPS: [Way, number][] = [['yes', 2600], ['asks', 4400], ['maybe', 6200], ['no', 7600], ['', 0], ['yes', 10_400], ['asks', 12_600], ['yes', 17_000]];
/** What they were asked decides how they talk: a shift, an apartment to look at, or a place that's free. */
type Ask = 'work' | 'view' | 'slot';
export const askOf = (words: string): Ask => (/want to see (it|the (house|apartment))|come and (see|look)|see it (today|tomorrow|on|this)|\b(apartment|bedrooms?|house)\b.*\b(see|look|free)\b/i.test(words) ? 'view' : /shift|work\b|worker|loading|packing|kitchen|forklift|front desk|\bcan you\?|help (us )?out|cover for/i.test(words) ? 'work' : 'slot');
const TALK: Record<Ask, Record<Exclude<Way, ''>, string[]> & { late: string[] }> = {
  work: { yes: ['yes i can', 'Yes, gladly! Thank you for thinking of me.', 'Yes! Send me the address please.'], asks: ['who is this?', 'how much is it?', 'for how long?'], maybe: ['half an hour later, is that ok?', 'I can, but I have to leave an hour earlier'], no: ['can\'t, sorry', 'not this time, sorry'], late: ['just saw this, is it still open?', 'I can if you still need somebody'] },
  view: { yes: ['Yes! We\'d love to see it.', 'yes, we\'ll be there', 'Yes please. Can I bring my mother?'], asks: ['which floor is it?', 'is the heat in the rent?', 'when can we move in?'], maybe: ['We can only come at 7, is that ok?', 'yes, but ten minutes later is better'], no: ['we found something already, thank you', 'too small for us, thanks'], late: ['just saw this, can we still come?', 'Yes! Sorry, I was driving.'] },
  slot: { yes: ['yes, I\'ll take it!', 'Yes please, put me in.', 'yes that\'s perfect'], asks: ['how much is it?', 'how long does it take?'], maybe: ['can it be half an hour later?', 'yes, but I have to leave after an hour, ok?'], no: ['can\'t that day, sorry', 'not this time, thank you'], late: ['just saw this, is it still free?', 'Is it still open? I\'d take it.'] },
};
function crowdAnswers(id: ID, m: Message, crowd: Crowd) {
  const at = crowd.ids.indexOf(id), [kind, ms] = STEPS[at % STEPS.length], sort = askOf(m.body), ways = kind ? (at % 8 === 7 ? TALK[sort].late : at % 8 === 5 ? TALK[sort].yes.slice(1) : at % 8 === 0 ? TALK[sort].yes.slice(0, 1) : TALK[sort][kind]) : [], back = sort === 'view' && !/\bhouse\b/i.test(m.body) ? undefined : S().plan.askBack, l = kind === 'asks' && back?.length ? [back[at % back.length]] : ways; if (!kind) { later(id, 25_000, () => jobs.delete(id)); return; }
  const day = m.body.match(/\b(today|tomorrow|sunday|monday|tuesday|wednesday|thursday|friday)\b/i)?.[0], plain = kind === 'no' && sort !== 'view' && day && hash(id) % 2 ? `can't ${day.toLowerCase()}, sorry` : l[hash(id) % l.length], c = contact(id)!;
  const words = better({ who: personOf(c), kind: 'message', channel: m.channel, words: m.body, talk: [], about: { yes: 'he can', maybe: 'he can, with a condition', no: 'he can\'t', asks: 'he asks something back first' }[kind], plain, business: { name: S().account.name, trade: S().account.trade } }, 2200);
  later(id, ms, () => void words.then((w) => { if (!still(m)) return; types(id, w, () => { if (!still(m)) return; S().hear(id, w, { channel: m.channel }); swoosh(); jobs.delete(id); useLive.setState((s) => (s.crowd && s.crowd.ids === crowd.ids && !s.crowd.taken ? { crowd: { ...s.crowd, said: { ...s.crowd.said, [id]: kind } } } : {})); if (kind === 'asks') answersBack(id, m, w, crowd, sort, at); }); }));
}
/** "How many hours is it?" gets its answer, by itself, and then he says yes. */
function answersBack(id: ID, m: Message, asks: string, crowd: Crowd, sort: Ask, n: number) {
  const b = backTo(asks, m.body, sort, n), open = () => still(m) && !!L().crowd && L().crowd!.ids === crowd.ids && !L().crowd!.taken; if (!b) return;
  later(id, 1700, () => { if (!open()) return; S().write(id, b.ours, { channel: m.channel, auto: 'AI answers' }); /* a moment later: the text that arrives clears what he was about to do */ setTimeout(() => later(id, 2600, () => { if (!open()) return; types(id, b.his, () => { if (!open()) return; S().hear(id, b.his, { channel: m.channel }); swoosh(); jobs.delete(id); useLive.setState((s) => (s.crowd ? { crowd: { ...s.crowd, said: { ...s.crowd.said, [id]: 'yes' } } } : {})); }); }), 30); });
}
/** One text to several people. They answer one after the other, each like himself. {first} is filled in. */
export function askMany(ids: ID[], words: string, channel: Channel = 'sms', auto?: string, order?: string, /** Everybody who can comes, nobody is picked. */ every?: boolean, /** So many are needed. */ places?: number) {
  /* one name for all of them is nobody's name */ const one = words.match(/^(?:hi|hey|hello|good morning) ([A-Z][a-z'-]+)(?=[,! ])/i)?.[1]; if (one && S().contacts.some((x) => x.firstName.toLowerCase() === one.toLowerCase())) words = words.replace(one, '{first}');
  const l = ids.filter((id) => contact(id) && !contact(id)!.dnd); useLive.setState({ crowd: { ids: l, words, channel, said: {}, order, every: every ?? askOf(words) === 'view', places } });
  l.forEach((id) => { const m = S().write(id, words.replace(/\{\w*first\w*\}/g, contact(id)!.firstName || contact(id)!.lastName), { channel, auto }); if (m) asked.add(m.id); if (order) setSeat(order, id, 'Asked'); });
}
/** "a shift tomorrow, 7:00 to 3:30, at Lakeside" out of the text they got: whoever is taken hears where and when. */
const whenOf = (words: string) => words.match(/\b(today|tomorrow|(?:on )?(?:sunday|monday|tuesday|wednesday|thursday|friday))\b(?:(?!\. |\? |\?$|\.$).)*/i)?.[0].replace(/[.,?! ]+$/, '');
/** He takes one of them. The others who answered hear that it's gone, and nobody hears it twice. */
export function takeOne(id: ID, yes?: string, others?: string) {
  const c = L().crowd, p = contact(id); if (!c || !p || c.taken) return; if (c.every) { useLive.setState({ crowd: { ...c, said: { ...c.said, [id]: 'yes' } } }); return; }
  const got = c.got ?? []; if (got.includes(id)) return;
  // two are needed: the first one is in, the others stay on the screen until the second one is there too
  if (!c.rule && got.length + 1 < (c.places ?? 1)) { drop(id); const when = whenOf(c.words), name = p.firstName || p.lastName; useLive.setState({ crowd: { ...c, got: [...got, id] } }); if (c.order) setSeat(c.order, id, 'Yes'); S().write(id, yes ?? (when ? `You're in, ${name}: ${when}. Thank you!` : `You're in, ${name}. Thank you!`), { channel: c.channel }); return; }
  useLive.setState({ crowd: { ...c, taken: id } }); if (c.rule) { c.ids.forEach((x) => { if (x !== id) drop(x); }); S().takeFromCrowd(c.rule, id); if (c.order) setSeat(c.order, id, 'Yes'); return; }
  const work = askOf(c.words) === 'work', when = whenOf(c.words), name = p.firstName || p.lastName;
  c.ids.filter((x) => !got.includes(x)).forEach((x) => { if (x !== id) drop(x); if (c.order) setSeat(c.order, x, x === id ? 'Yes' : 'No'); });
  S().write(id, yes ?? (when ? `You're in, ${name}: ${when}. Thank you!` : `You're in, ${name}. Thank you!`), { channel: c.channel }); c.ids.filter((x) => x !== id && !got.includes(x) && (c.said[x] === 'yes' || c.said[x] === 'maybe')).forEach((x) => S().write(x, others ?? (work ? 'It\'s filled, thank you for answering. Next time!' : 'Somebody was a minute faster, sorry! You\'re the first one we ask next time.'), { channel: c.channel, auto: 'It\'s filled' }));
}

// ── the visitor himself ───────────────────────────────────────────────────
/** From now on this phone is his: he reads, taps and writes there himself. */
export function be(id: ID, app?: App) { drop(id); useLive.setState((s) => ({ mine: id, small: false, phone: { contactId: id, app: app ?? lastApp(id), n: (s.phone?.n ?? 0) + 1 } })); }
/** His first name makes him a customer, with a number that belongs to nobody. We never ask for his real one. */
export function guest(first: string): Contact {
  const said = first.trim().replace(/[^\p{L}' -]/gu, '').slice(0, 24), name = /^you$|^$/i.test(said) ? 'New number' : said, known = S().contacts.find((c) => isMade(c.id) && !c.lastName && c.firstName.toLowerCase() === name.toLowerCase());
  const c = known ?? S().addContact({ firstName: name[0].toUpperCase() + name.slice(1), lastName: '', email: mailOf(name), phone: '(845) 555-0199', source: 'Walk-in', tags: ['new'] }); be(c.id, 'texts'); return c;
}
/** Three things he could answer, to tap instead of typing. */
export function ideas(id: ID): string[] {
  const l = talkWith(id).filter((m) => !m.event && m.channel !== 'call'), m = l[l.length - 1]; if (!m || m.direction === 'inbound') return []; const o = { ref: m.ref, auto: m.auto, said: l.filter((x) => x.direction === 'inbound').map((x) => x.body) };
  const due = m.ref?.kind === 'invoice' ? S().invoices.find((v) => v.id === m.ref!.id && v.status !== 'paid') : undefined; if (due) return ['I\'ll pay it tonight.', 'What is this for?', 'Can I pay half now?']; if (m.ref?.kind === 'estimate' && S().estimates.some((e) => e.id === m.ref!.id && e.status === 'sent')) return ['Can you do it a little cheaper?', 'What does it include?', 'I\'ll look at it tonight.']; if (m.ref?.kind === 'document' && S().papers.some((d) => d.id === m.ref!.id && d.status !== 'completed')) return ['I\'ll read it tonight.', 'What happens if I cancel?'];
  const two = timesIn(m.body); if (two.length > 1 && /\bor\b.*\?/.test(m.body)) { const x = (t: string) => t[0].toUpperCase() + t.slice(1); return [`${x(two[0])} is good`, `${x(two[1])} is better`, 'Neither one, sorry. Next week?']; }
  const all = (['warm', 'careful', 'busy'] as const).map((manner) => wouldSay(id, m.body, m.channel, { ...o, manner })?.words).filter((x): x is string => !!x); if (/\?/.test(m.body) && !all.some((x) => /^no\b|can't/i.test(x))) all[2] = 'No, that doesn\'t work for me.';
  return [...new Set(all)].slice(0, 3);
}
/** What the visitor says out loud or types while he's the customer. */
export const guestSays = (words: string) => { const id = L().mine; return id ? writes(id, words, { at_once: true }) : Promise.resolve(undefined); };

/** Told the moment a customer has written, whoever made him do it: the AI beside the page, the view of an automation. */
export function onAnswer(f: (x: { contactId: ID; name: string; words: string; channel: Channel; visitor: boolean }) => void): () => void { listeners.add(f); return () => { listeners.delete(f); }; }
const listeners = new Set<Parameters<typeof onAnswer>[0]>(), told = new Set<ID>();
/* nobody listened yet when it came: then it isn't an answer to what's asked later */
const tellAll = (m: Message) => { if (told.has(m.id)) return; told.add(m.id); if (!listeners.size) return; const id = S().conversations.find((c) => c.id === m.conversationId)?.contactId, c = id ? contact(id) : undefined; if (c) listeners.forEach((f) => f({ contactId: c.id, name: `${c.firstName} ${c.lastName}`.trim(), words: m.body, channel: m.channel, visitor: L().mine === c.id })); };

// ── it runs by itself ─────────────────────────────────────────────────────
let running: (() => void) | null = null;
/** Is somebody there to answer? */
export const awake = () => !!running;
export function start(): () => void {
  if (running) return running; let rev = S().demoRevision;
  const off = useStore.subscribe((s, was) => {
    if (s.demoRevision !== rev || (s.plan !== was.plan && s.plan.kit !== was.plan.kit)) { rev = s.demoRevision; [...jobs.keys()].forEach(drop); handled.clear(); asked.clear(); useLive.setState({ own: false, phone: null, mine: null, typing: {}, sheet: {}, crowd: null, story: {}, small: false }); return; }
    if (s.messages === was.messages) return; const old = was.messages.length > 0 ? was.messages[was.messages.length - 1]?.id : '';
    for (let i = s.messages.length - 1; i >= 0 && (s.messages[i].id !== old || s.messages.length === was.messages.length); i--) { const m = s.messages[i]; if (s.messages.length - i > 60) break; if (m.direction === 'inbound' && !m.event && isMade(m.id)) setTimeout(() => tellAll(m), 0); if (m.direction !== 'outbound' || m.event || m.draft || m.channel === 'call' || !isMade(m.id) || handled.has(m.id)) continue; handled.add(m.id); if (hush.on) continue; setTimeout(() => still(m) && arrives(S().messages.find((x) => x.id === m.id)!), 0); }
    const at = L().phone; if (at && !s.contacts.some((c) => c.id === at.contactId)) L().hide();
  });
  running = () => { off(); running = null; }; return running;
}
/** Whose phone stands here answers a review request himself. */
here.id = () => useLive.getState().mine;
