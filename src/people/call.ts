/**
 * One phone call at a time: it rings, somebody picks up, they talk, it's over, and it stands
 * in the talk and in the call list with every word. No number is ever really dialed.
 */
import { create } from 'zustand';
import type { Call, Contact, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { spoken } from '@/store/base';
import { openThings, talkWith, useLive, wouldSay } from './live';
import { better, people } from './think';
import { hash, low, personOf } from './who';
import { callVoice, openVoice } from './voice';
import { click, quiet, ring } from './sound';
import { either, timesIn } from './times';
import { withUs } from '@/data/answers';
import { hellos, reasonsFor } from './reasons';
import { sendsPaper } from './papers';

export type By = /** the visitor himself, with his voice or his finger */ 'you' | /** our AI on the phone */ 'ai' | /** one of the office people */ 'office';
export interface Line { who: 'caller' | 'us'; text: string }
export interface LiveCall {
  id: string; contactId: ID; way: 'out' | 'in'; by: By; state: 'rings' | 'talks' | 'over'; lines: Line[];
  /** Being said right now. */ now?: { who: Line['who']; text: string }; /** performance.now() when somebody picked up. */ since?: number; seconds?: number;
  voice: boolean; muted: boolean; held: boolean; /** The visitor is the one who calls in or gets called. */ guest: boolean;
  did: string[]; about: string; why?: string; /** The visitor hears "press 1 for..." and has to press. */ menu?: boolean; booked?: number; /** What came of it: "sends the new card". */ got?: string; ended?: string; /** It goes through WhatsApp. */ wa?: boolean;
}
interface CallState { call: LiveCall | null; /** The one before, whole. */ last: (LiveCall & { summary: string; callId?: ID }) | null; open: boolean; setOpen: (open: boolean) => void }
export const useCall = create<CallState>((set) => ({ call: null, last: null, open: false, setOpen: (open) => set({ open }) }));

/** Another visitor, or another business: whoever was on the line isn't any more. */
useStore.subscribe((s, was) => { if (s.visitor !== was.visitor) { quiet(); useCall.setState({ call: null, last: null, open: false }); } });

const S = () => useStore.getState(), now = () => useCall.getState().call, contact = (id: ID) => S().contacts.find((c) => c.id === id);
const patch = (p: Partial<LiveCall>) => useCall.setState((s) => (s.call ? { call: { ...s.call, ...p } } : {}));
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms * people.pace));
let seq = 0;
/** false once this call is over or another one started. */
const on = (id: string) => { const c = now(); return !!c && c.id === id && c.state !== 'over'; };

/** Says one line: word by word on the screen, aloud when there's a voice. */
async function say(id: string, who: Line['who'], text: string, aloud = true): Promise<boolean> {
  if (!on(id)) return false; const c = now()!, p = contact(c.contactId), v = callVoice.now, words = text.split(' ');
  while (now()?.held && on(id)) await wait(200);
  const loud = aloud && v?.say ? v.say(text, who === 'us' ? 'office' : p ? personOf(p).voice : 'man').catch(() => false) : Promise.resolve(false), t0 = performance.now(); let out = false; void loud.then(() => { out = true; });
  const each = v?.say && aloud ? 330 : 135; for (let i = 1; i <= words.length; i++) { if (!on(id)) return false; patch({ now: { who, text: words.slice(0, i).join(' ') } }); if (people.pace) await wait(each); }
  if (await Promise.race([loud, wait(out ? 0 : v?.say ? 9000 : 0).then(() => false)])) await wait(Math.max(0, 250 - (performance.now() - t0) * 0));
  if (!on(id)) return false; useCall.setState((s) => (s.call?.id === id ? { call: { ...s.call, lines: [...s.call.lines, { who, text }], now: undefined } } : {})); await wait(380); return on(id);
}
const saidBy = (who: Line['who']) => now()?.lines.filter((l) => l.who === who).map((l) => l.text) ?? [];

/** What the customer answers to what was just said to him. */
async function theirs(id: string, words: string): Promise<{ text: string; bye: boolean; time?: string; about: string }> {
  const c = now()!, p = personOf(contact(c.contactId)!), a = wouldSay(c.contactId, words, 'call', { call: true, said: saidBy('caller') }) ?? { words: 'Ok, thank you.', about: '' }, plain = a.words ?? 'Ok. Thank you, bye.';
  const about = a.deed?.do === 'pay' ? 'will pay it today' : a.about, own = a.deed?.do === 'pay' ? 'I\'ll pay it right after we hang up. Send me the link again?' : a.deed?.do === 'sign' ? 'Send it again, I\'ll sign it today.' : a.deed?.do === 'yes' ? 'Yes, it\'s good. Go ahead.' : a.deed?.do === 'review' ? 'Sure, send me the link.' : plain.replace(/^C\. ?/, 'Yes, I\'ll be there. ').replace(/^C$/, 'Yes, I\'ll be there.');
  const text = await better({ who: p, kind: 'call', channel: 'call', words, talk: c.lines.slice(-10).map((l) => ({ who: l.who === 'us' ? 'us' as const : 'them' as const, text: l.text })), about, time: a.time, plain: spokenWell(own), business: { name: S().account.name, trade: S().account.trade } }, 3500);
  return { text, bye: !!a.bye, time: a.time, about };
}
/** Short written words sound wrong on the phone. */
const spokenWell = (t: string) => { const x = t.replace(/\bthats\b/g, 'that\'s').replace(/\bim\b/g, 'I\'m').replace(/^3$/, 'Three.').replace(/\bi\b/g, 'I'); return x[0].toUpperCase() + x.slice(1) + (/[.!?]$/.test(x) ? '' : '.'); };
const HELLO: Record<string, string> = { warm: 'Hello! Hi, how are you?', short: 'Hi, how are you?', careful: 'Hello? Hi, who\'s this?', busy: 'Hi! How are you? I have one minute.', formal: 'Hello, how are you?' };

/** Who picks up, for the real voice: five lines, not more. */
export function roleOf(id: ID, about = ''): string {
  const c = contact(id)!, p = personOf(c), s = S(), l = talkWith(id).filter((m) => !m.event).slice(-4).map((m) => `${m.direction === 'inbound' ? 'You wrote' : 'They wrote'}: "${m.body}"`), next = s.appointments.find((a) => a.contactId === id && a.status === 'confirmed' && +new Date(a.startTime) > Date.now()), owes = s.invoices.find((v) => v.contactId === id && (v.status === 'sent' || v.status === 'overdue'));
  return [`You are ${p.name || c.firstName}, a customer of ${s.account.name} (${s.account.trade}). Somebody from there calls you, and you pick up the phone.`,
    `How you are: ${{ warm: 'friendly and quick to laugh', short: 'few words, kind', careful: 'you ask back before you say yes', busy: 'in a hurry, at work', formal: 'polite and correct' }[p.manner]}. Never more than two short sentences at a time.`,
    `What you want: ${p.wants}.${next ? ` You have an appointment ${spoken(next.startTime)}: ${next.title}.` : ''}${owes ? ` You still owe $${owes.total} for ${owes.name}, and you'll pay it when they ask.` : ''}`,
    ...(l.length ? [`Before: ${l.join(' ')}`] : []), ...p.knows.map((k) => `About ${k.about}: ${k.says}`), ...(about ? [`They may call about: ${about}.`] : []),
    'You never help them run anything, you\'re only yourself on the phone. When everything is said, say goodbye and hang up.'].join('\n');
}

/** Calls somebody. by 'you': the visitor talks. by 'ai' or 'office': `lines` is what our side says, one after the other. */
export async function callOut(contactId: ID, o: { by?: By; about?: string; lines?: string[]; wa?: boolean } = {}): Promise<LiveCall['id']> {
  const c = contact(contactId); if (!c) return ''; hangUp(); const id = `live_${++seq}`, by = o.by ?? 'you', p = personOf(c);
  useCall.setState({ open: true, call: { id, contactId, way: 'out', by, state: 'rings', lines: [], voice: false, muted: false, held: false, guest: false, did: [], about: o.about ?? '', wa: o.wa } }); useLive.getState().show(contactId, o.wa ? 'whatsapp' : undefined); ring('out');
  const wantsVoice = by === 'you' && callVoice.now ? openVoice(voiceFor(id, roleOf(contactId, reasonsFor(c, o.about)[0]?.say ?? o.about), HELLO[p.manner], p.voice)) : Promise.resolve(false);
  await wait(3000 + hash(contactId) * 14); if (!on(id)) return id; const loud = await wantsVoice; if (!on(id)) return id; quiet(); click(); patch({ state: 'talks', since: performance.now(), voice: loud }); if (loud) return id;
  if (!(await say(id, 'caller', HELLO[p.manner]))) return id;
  if (by === 'you' && !o.lines?.length) return id;      // his turn
  const ours = o.lines?.length ? o.lines : outLines(c, o.about); void playOut(id, ours); return id;
}
async function playOut(id: string, ours: string[]) {
  for (const l of ours) { if (!(await say(id, 'us', l))) return; const t = await theirs(id, l); if (now()?.way === 'out') patch({ got: /^sends the new/.test(t.about) ? t.about : now()?.got ?? t.about }); else note(t.about); await wait(350); if (!(await say(id, 'caller', t.text))) return; if (t.time) await book(id, t.time); if (t.bye) break; }
  if (on(id)) { if (await say(id, 'us', 'Thank you. Have a good day!')) await say(id, 'caller', 'You too, bye.'); if (on(id)) finish('done'); }
}
/** What our side says when nobody wrote it down. */
function outLines(c: Contact, about = ''): string[] {
  const s = S(), first = c.firstName || c.lastName, free = s.freeTimes(s.calendars[0]?.id, 2).map(spoken), open = openThings(c.id), bill = open.find((x) => x.kind === 'invoice'), v = bill && s.invoices.find((x) => x.id === bill.id), next = s.appointments.find((a) => a.contactId === c.id && a.status === 'confirmed' && +new Date(a.startTime) > Date.now()), hi = `Hi ${first}, this is ${s.account.name}.`;
  const why = reasonsFor(c, /^(book|bill|pay|remind)/i.test(about) ? '' : about)[0]; if (why) { patch({ about: why.about }); return [`${hi} ${why.say[0].toUpperCase()}${why.say.slice(1)}`, 'Good. Is there anything else we can do for you?']; }
  if (v) return [`${hi} It's about ${v.name}, there's still $${v.total.toLocaleString('en-US')} open. Can you take care of it?`];
  if (next) return [`${hi} You're with us ${spoken(next.startTime)}. Can you confirm that?`, 'Wonderful. Anything else we should know?'];
  return [`${hi} You asked about ${low(personOf(c).wants)}. ${free.length > 1 ? `I have ${either(free)}, which is better?` : 'When would be good for you?'}`, 'You\'re in. You\'ll get a text in a minute. Anything else?'];
}
/** The visitor says something on the call, typed or tapped. */
export async function talk(words: string) {
  const c = now(); if (!c || c.state !== 'talks' || !words.trim()) return; const id = c.id, w = words.trim();
  if (c.menu) { const m = S().phoneRules.menu, key = m.find((x) => w.includes(x.key)) ?? m[0]; patch({ menu: false }); if (await say(id, 'caller', `Pressed ${key.key}`, false)) { note(key.words.replace(/^(for|about) /, '')); await say(id, 'us', S().voiceAgents[0]?.greeting ?? 'How can I help?'); } return; }
  if (c.guest) { if (await say(id, 'caller', w, false)) void ourTurn(id, w); return; }
  if (!(await say(id, 'us', w, false))) return; if (c.way === 'out' && !/^(hi|hello)[^a-z]*\w*[.!]?$/i.test(w)) { const p = contact(c.contactId), why = p && hellos(p, c.about).find((x) => w.toLowerCase().includes(x.say.toLowerCase().slice(0, 24))); if (!c.lines.some((l) => l.who === 'us')) patch({ about: why ? why.about : `"${gist(w)}"` }); }
  const t = await theirs(id, w); if (c.way === 'out') patch({ got: /^sends the new/.test(t.about) ? t.about : now()?.got ?? (/^(is fine|said (goodbye|thanks)|ended|nothing else)$/.test(t.about) ? undefined : t.about) }); else note(t.about); if (!(await say(id, 'caller', t.text))) return; if (t.time && !withUs(contact(c.contactId)?.tags ?? [])) await book(id, t.time); if (t.bye && on(id)) { await wait(500); finish('done'); }
}
/** "a boiler tune-up", but "drain cleaning". */
const oneOf = (x: string) => (/(ing|s|work|service|care|help)$/i.test(x) ? x : `${/^[aeiou]/i.test(x) ? 'an' : 'a'} ${x}`);
/** Three things he could say now. */
export function sayable(): string[] {
  const c = now(); if (!c || c.state !== 'talks' || c.voice || c.now || (c.by !== 'you' && !c.guest)) return []; const p = contact(c.contactId); if (!p) return []; const s = S(), n = c.lines.filter((l) => l.who === (c.guest ? 'caller' : 'us')).length;
  if (c.menu) return s.phoneRules.menu.slice(0, 3).map((m) => `Press ${m.key}: ${m.words}`);
  if (c.guest && !c.lines.some((l) => l.who === 'caller' && !/^Pressed \d/.test(l.text))) { const v = s.products.filter((x) => x.price).slice(0, 2), bill = /bill|pay|invoice/i.test(c.about); return bill ? ['How much do I still owe?', 'Did you get my payment?', 'Can somebody call me back?'] : [personOf(p).asks, v[0] ? `How much is ${oneOf(low(v[0].name.split(',')[0]))}?` : 'What does it cost?', 'How late are you open?']; }
  if (c.guest) { const last = c.lines[c.lines.length - 1]?.text ?? '', two = timesIn(last); if (two.length > 1 && /\bor\b.*\?/.test(last)) { const day = two[0].match(/^(.+?) at /i)?.[1], up = (x: string) => x[0].toUpperCase() + x.slice(1); return [`${up(two[0])} is good.`, `${up(/^\d/.test(two[1]) && day ? `${day} at ${two[1]}` : two[1])} is better.`, 'Neither one. What else do you have?']; } const l = (['warm', 'careful', 'busy'] as const).map((manner) => wouldSay(c.contactId, last, 'call', { call: true, manner, said: saidBy('caller') })?.words).filter((x): x is string => !!x); return [...new Set(l.map(spokenWell))].slice(0, 3); }
  const l = c.way === 'out' ? hellos(p, c.about) : []; if (n === 0) return l.length ? l.map((x) => x.whole) : [`Hi ${p.firstName}, what can we do for you?`, 'Hi! One second, I\'m looking at your name here. Tell me.', 'Hi, thanks for calling. How can I help?'];
  // after that: what fits to what he just said, then the next thing on the list, then goodbye
  const said = c.lines[c.lines.length - 1]?.text ?? '', ours = withUs(p.tags), out: string[] = [], add = (x?: string) => { if (x && !out.includes(x) && !saidBy('us').includes(x)) out.push(x); };
  if (/\?/.test(said)) { const r = ours ? undefined : s.tryAgent(s.voiceAgents[0]?.id ?? '', said, c.lines.slice(0, -1).map((x) => x.text), c.contactId); add(r && !r.gap && !r.hand ? r.text : undefined); add('Let me look at that, and I text you in a minute.'); }
  else if (/picture|send|new one|agent|tonight/i.test(said)) add('Great, just text it to this number.'); else if (/can'?t|sick|sorry|not today/i.test(said)) add(ours ? 'It\'s fine, I find somebody else. Feel better!' : 'No problem. When is better for you?'); else if (!ours && !c.booked && /\b(need|want|look at|come|broke|working|mornings?|afternoons?|monday|tuesday|wednesday|sooner)\b/i.test(said)) { const free = s.freeTimes(s.calendars[0]?.id, 2).map(spoken); if (free.length > 1) add(`I have ${either(free)}. Which is better?`); }
  const next = l.find((x) => !saidBy('us').some((y) => y.toLowerCase().includes(x.say.toLowerCase().slice(0, 24))) && x.about !== c.about && !/how it is going/.test(x.about)); if (next && !/\?$/.test(said)) add(`One more thing: ${next.say}`);
  add('Thank you, have a good day!'); return out.slice(0, 3);
}

/** Somebody calls in. answered: our phone AI, nobody, one of the office, or the visitor who presses the green button. */
export async function callIn(contactId: ID, o: { why?: string; answered?: By | 'nobody'; lines?: Line[]; guest?: boolean; wa?: boolean } = {}): Promise<LiveCall['id']> {
  const c = contact(contactId); if (!c) return ''; hangUp(); const id = `live_${++seq}`, by = o.answered ?? 'ai', s = S(), agent = s.voiceAgents.find((a) => a.published) ?? s.voiceAgents[0], greet = agent?.greeting ?? `${s.account.name}, how can I help?`;
  useCall.setState({ open: true, call: { id, contactId, way: 'in', by: by === 'nobody' ? 'office' : by, state: 'rings', lines: [], voice: false, muted: false, held: false, guest: !!o.guest, did: [], about: '', why: o.why, wa: o.wa } }); useLive.getState().show(contactId, o.wa ? 'whatsapp' : undefined); ring('in');
  if (by === 'you') { await wait((s.phoneRules?.timeout ?? 20) * 1000); if (on(id) && now()!.state === 'rings') await nobody(id, o.why); return id; }
  if (by === 'nobody') { await wait(6500); if (on(id)) await nobody(id, o.why); return id; }
  const wantsVoice = o.guest && by === 'ai' && callVoice.now ? openVoice(voiceFor(id, officeRole(), greet, 'woman')) : Promise.resolve(false);
  await wait(4200); if (!on(id)) return id; const loud = await wantsVoice; if (!on(id)) return id; quiet(); click(); patch({ state: 'talks', since: performance.now(), voice: loud }); if (loud) return id;
  if (o.lines?.length) { for (const l of o.lines) { if (!(await say(id, l.who, l.text))) return id; } note(o.why ?? ''); const at = [...o.lines].reverse().find((l) => l.who === 'us' && /you'?re in|see you|booked/i.test(l.text)); if (at) await book(id, at.text); if (on(id)) finish('done'); return id; }
  const menu = s.phoneRules?.menu ?? []; if (menu.length > 1) { if (!(await say(id, 'us', `Thank you for calling ${s.account.name}. ${menu.map((m) => `Press ${m.key} ${m.words}.`).join(' ')}`))) return id; if (o.guest) { patch({ menu: true }); return id; } const key = menu.find((m) => /new|appoint|book/i.test(m.words)) ?? menu[0]; if (!(await say(id, 'caller', `Pressed ${key.key}`, false))) return id; }
  if (!(await say(id, 'us', by === 'ai' ? greet : `${s.account.name}, how can I help?`))) return id; if (o.guest) return id;
  const why = o.why ?? personOf(c).asks; void (async () => { if (await say(id, 'caller', spokenWell(why))) await ourTurn(id, why); })(); return id;
}
/** The visitor takes the call that's ringing. */
export async function pickUp() { const c = now(); if (!c || c.state !== 'rings') return; quiet(); click(); patch({ state: 'talks', since: performance.now(), by: 'you' }); const p = personOf(contact(c.contactId)!); if (callVoice.now && (await openVoice(voiceFor(c.id, roleOf(c.contactId, c.why).replace('Somebody from there calls you, and you pick up the phone.', `You call them. You say: ${c.why ?? p.asks}`), c.why ?? p.asks, p.voice)))) { patch({ voice: true }); return; } await say(c.id, 'caller', spokenWell(c.why ?? p.asks)); }
/** Our phone AI's turn: it answers out of the account, offers times, books, says goodbye. The other side goes on by itself unless it's the visitor. */
async function ourTurn(id: string, heard: string, turn = 0): Promise<void> {
  const c = now(); if (!c || !on(id)) return; const s = S(), agent = s.voiceAgents.find((a) => a.published) ?? s.voiceAgents[0], ours = saidBy('us'), first = ours.length <= 1; let line = '', bye = false;
  const r = s.tryAgent(agent?.id ?? '', heard, c.lines.slice(0, -1).map((l) => l.text), c.contactId), free = s.freeTimes(agent?.calendarId, 2).map(spoken);
  if (/\b(bye|goodbye)\b|that'?s (it|all|everything)|^no\b.*(thank|that)/i.test(heard) && !first) { line = c.booked ? `See you ${spoken(c.booked)}. Have a good day!` : 'You\'ll hear from the office today. Have a good day!'; bye = true; }
  else if (r.takes !== undefined && r.at) line = `You're in for ${spoken(r.at)}.${/how long/i.test(heard) ? ` It takes about ${longIs(c)}.` : ''} You'll get a text in a minute. Anything else?`;
  else if (r.gap) { line = 'I don\'t want to tell you something wrong. I\'m writing it down, and somebody calls you back today. Anything else?'; note(`asked: ${heard}`); did('Took a message'); s.addGap(heard, 'Phone', agent?.id); }
  else if (r.hand) { line = 'I\'m passing this on right now. Somebody calls you back within the hour.'; did('Passed it on'); }
  else line = first && !r.offers && free.length > 1 && !/\?$/.test(r.text) ? `${r.text} Should I put you in, ${either(free)}?` : r.text;
  if (turn > 5) { line = 'I have everything. Somebody calls you back today. Have a good day!'; bye = true; }
  await wait(420); if (!(await say(id, 'us', line))) return; if (first) note(heard); if (r.takes !== undefined) await book(id, line); if (bye) { if (!c.guest) await say(id, 'caller', 'Thank you, bye!'); if (on(id)) { await wait(400); finish('done'); } return; } if (c.guest) return;
  const t = await theirs(id, line); if (await say(id, 'caller', t.text)) await ourTurn(id, t.text, turn + 1);
}
/** How long it takes, out of the service he came for. */
const longIs = (c: LiveCall) => { const s = S(), w = `${c.why ?? ''} ${c.lines.map((l) => l.text).join(' ')}`.toLowerCase(), m = s.products.find((p) => p.minutes && w.includes(p.name.toLowerCase()))?.minutes ?? 45; return m < 60 ? `${m} minutes` : m === 60 ? 'an hour' : `${Math.round(m / 30) / 2} hours`; };
async function nobody(id: string, why?: string) {
  const c = now(); if (!c || !on(id)) return; quiet(); const p = personOf(contact(c.contactId)!), msg = why ?? p.asks, s = S(); if (s.phoneRules?.voicemail !== false && c.guest === false) { patch({ state: 'talks', since: performance.now() }); if (!(await say(id, 'us', s.phoneRules?.voicemailWords ?? `This is ${s.account.name}. Please leave a message.`))) return; if (!(await say(id, 'caller', `${spokenWell(msg)}${/call me/i.test(msg) ? ' Thank you.' : ' Call me back, please.'}`))) return; did('Left a message'); }
  finish('nobody');
}
const note = (about: string) => { if (about && now()) patch({ about: now()!.about ? now()!.about : about }); };
const did = (what: string) => { const c = now(); if (c && !c.did.includes(what)) patch({ did: [...c.did, what] }); };
/** A time that was agreed on really goes on the calendar. */
async function book(id: string, words: string) {
  const c = now(); if (!c || c.id !== id || c.booked) return; const s = S(), cal = (s.voiceAgents[0]?.calendarId && s.calendars.find((x) => x.id === s.voiceAgents[0].calendarId)) || s.calendars[0], w = words.toLowerCase(), t = s.freeTimes(cal?.id, 80, 45, 8).find((x) => w.includes(spoken(x).toLowerCase())); if (!t || !cal) return;
  s.addAppointment({ calendarId: cal.id, contactId: c.contactId, title: cal.name, startTime: new Date(t).toISOString(), endTime: new Date(t + 45 * 60_000).toISOString() }); patch({ booked: t }); did(`Booked ${spoken(t)}`);
}
function voiceFor(id: string, role: string, first: string, voice: 'woman' | 'man') {
  const put = (who: Line['who']) => (text: string, done: boolean) => { if (!on(id)) return; if (!done) patch({ now: { who, text } }); else { useCall.setState((s) => (s.call?.id === id ? { call: { ...s.call, now: undefined, lines: [...s.call.lines, { who, text }] } } : {})); if (who === 'us' ? !now()!.guest : now()!.guest) { /* his own words */ } void book(id, text); } };
  const c = () => now(), guest = () => !!c()?.guest; return { role, first, voice, heard: (t: string, d: boolean) => put(guest() ? 'caller' : 'us')(t, d), spoken: (t: string, d: boolean) => put(guest() ? 'us' : 'caller')(t, d), ended: () => { if (on(id)) finish('done'); } };
}
/** Our phone AI, for the real voice, when the visitor calls in as a customer. */
export function officeRole(): string { const s = S(), a = s.voiceAgents.find((x) => x.published) ?? s.voiceAgents[0], free = s.freeTimes(a?.calendarId, 3).map(spoken); return [a?.job ?? `You answer the phone for ${s.account.name}.`, 'You are the office\'s AI, and you say so when somebody asks. One question at a time, short sentences.', ...(a?.rules ?? []), `Free times: ${free.join('; ')}. When he takes one, say "You're in for" and exactly that time.`, `What there is: ${s.products.slice(0, 10).map((p) => `${p.name}${p.price ? ` $${p.price}` : ''}`).join('; ')}.`, ...s.knowledge.slice(0, 12).map((k) => `${k.q} ${k.a}`), 'When everything is said, say goodbye and hang up.'].join('\n'); }

/** "Hi, my heat isn't working since this morning. When can somebody come?" -> "my heat isn't working since this morning" */
const gist = (w: string) => { const x = w.replace(/^(hi|hello|hey|good (morning|day|afternoon))\b[^\p{L}]*/iu, '').split(/(?<=[.!?])\s+/)[0].replace(/[.!?]+$/, ''); return /^(I|I'\w+)\b/.test(x) ? x : low(x); };

/** The call is over, and stands where it belongs. */
function finish(why: string) {
  const c = now(); if (!c || c.state === 'over') return; quiet(); if (c.voice) callVoice.now?.close(); callVoice.now?.hush?.(); click(); const s = S(), p = contact(c.contactId), seconds = c.since ? Math.max(6, Math.round((performance.now() - c.since) / 1000), Math.round(c.lines.reduce((t, l) => t + l.text.length, 0) / 13)) : 0, name = p ? `${p.firstName} ${p.lastName}`.trim() : 'Somebody', lines = c.now ? [...c.lines, c.now] : c.lines; let callId: ID | undefined;
  const summary = c.way === 'out' && p && c.state === 'talks' ? `Called ${name}${c.about ? (c.about.startsWith('"') ? `: ${c.about}` : ` about ${c.about}`) : ''}.${c.booked ? ` ${p.firstName || name} takes ${spoken(c.booked)}.` : c.got && !/^(is fine|said goodbye|ended)$/.test(c.got) ? ` ${p.firstName || name} ${c.got}.` : ''}` : why === 'nobody' ? `${name} called and nobody picked up.` : `${name} ${c.booked ? `takes ${spoken(c.booked)}.` : c.about ? `${/^(asked|took|said|wants|is|can|will|gave|sends|did|paid|confirmed|accepted|comes|waits|nothing|mornings)/.test(c.about) ? c.about : `called about: ${gist(c.about)}`}.` : lines.length > 1 ? 'talked with us.' : 'hung up.'}${c.why && c.booked ? ` It was about: ${gist(c.why)}.` : ''}`;
  if (p) { if (why === 'nobody') { const m = lines.filter((l) => l.who === 'caller').map((l) => l.text).join(' '); const k = s.missCall(c.contactId, m || undefined); callId = k.id; if (m || c.wa) s.updateCall(k.id, { ...(m ? { durationSec: 0, lines, summary, did: ['Left a message'] } : {}), wa: c.wa }); } else if (c.state === 'talks') { const k: Call = s.addCall({ contactId: c.contactId, direction: c.way === 'out' ? 'outbound' : 'inbound', ai: c.by === 'ai', answeredBy: c.by === 'ai' ? s.voiceAgents[0]?.id : 'u_me', durationSec: seconds, lines: s.phoneRules?.record === false ? undefined : lines, summary, did: c.did, wa: c.wa }); callId = k.id; const a = s.voiceAgents[0]; if (c.booked && (c.by !== 'ai' || a?.textAfter !== false)) s.write(c.contactId, `Hi ${p.firstName || p.lastName}, you're in for ${spoken(c.booked)}. See you then! ${s.account.name}`, { channel: 'sms', auto: c.by === 'ai' ? 'AI on the phone' : 'After the call' }); } }
  // he said he sends the new card: a moment after the call it's there. With a real voice we go by what was said
  if (p && c.state === 'talks' && (/^sends the new/.test(c.got ?? '') || (c.voice && lines.some((l) => l.who === 'us' && /card|insurance|paper/i.test(l.text)) && lines.some((l) => l.who === 'caller' && /\b(picture|photo|send)\b/i.test(l.text))))) sendsPaper(c.contactId, 'sms', 3800);
  const over: LiveCall = { ...c, lines, now: undefined, state: 'over', seconds, ended: why }; useCall.setState({ call: over, last: { ...over, summary, callId } });
  setTimeout(() => { if (now()?.id === c.id) useCall.setState({ call: null, open: false }); }, 4200);
}
export const hangUp = () => { const c = now(); if (!c) return; if (c.state === 'over') { useCall.setState({ call: null }); return; } if (c.state === 'rings' && c.way === 'in' && !c.guest) finish('nobody'); else finish('hung up'); };
export const mute = () => { const c = now(); if (c) { patch({ muted: !c.muted }); callVoice.now?.mic?.(c.muted); } };
export const hold = () => { const c = now(); if (c) patch({ held: !c.held }); };
