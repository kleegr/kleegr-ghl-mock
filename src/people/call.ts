/**
 * One phone call at a time: it rings, somebody picks up, they talk, it's over, and it stands
 * in the talk and in the call list with every word. No number is ever really dialed.
 */
import { create } from 'zustand';
import type { Call, Contact, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { everywhere } from '@/utils/perVisitor';
import { spoken } from '@/store/base';
import { hiTo, noName } from '@/utils';
import { act as really, openThings, talkWith, useLive, wouldSay } from './live';
import { better, people } from './think';
import { backOn, closed, restIn, saysYesToRest } from './rest';
import { hash, isSaid, low as lower, personOf, strangers } from './who';
import { callVoice, openVoice } from './voice';
import { click, quiet, ring } from './sound';
import { DAY, asClock, either, timesIn } from './times';
import { withUs } from '@/data/answers';
import { firstWords } from '@/data/hello';
import { hellos, reasonsFor } from './reasons';
import { sendsPaper } from './papers';
import { phones } from './phones';
import { isOpen } from './mine';
import { answers, leaves, opens, sounds, type Mood } from './moods';
import { stepsOut } from './role';
import { deskNow, kitNear, deskRole, follow, fresh, helloNow, hisAnswer, hourIn, moveCard, turn, type Notes } from './desk';
import { agreed, coming, movesIn } from './next';
import { backTo } from '@/channels/says';
import { readDay, readTime } from '@/assistant/time';

export type By = /** the visitor himself, with his voice or his finger */ 'you' | /** our AI on the phone */ 'ai' | /** one of the office people */ 'office';
export interface Line { who: 'caller' | 'us'; text: string }
export interface LiveCall {
  id: string; /** Date.now() when it began: what stands there since then came of it. */ at: number; contactId: ID; way: 'out' | 'in'; by: By; state: 'rings' | 'talks' | 'over'; lines: Line[];
  /** Being said right now. */ now?: { who: Line['who']; text: string }; /** performance.now() when somebody picked up. */ since?: number; seconds?: number;
  voice: boolean; /** Somebody reads the lines aloud. */ aloud?: boolean; muted: boolean; held: boolean; /** He said something and they think about it: no new answers to press before they're through. */ turn?: boolean; /** The visitor is the one who calls in or gets called. */ guest: boolean;
  did: string[]; about: string; why?: string; /** The visitor hears "press 1 for..." and has to press. */ menu?: boolean; booked?: number; /** What came of it: "sends the new card". */ got?: string; ended?: string; /** Another kind of customer: angry, in a hurry (moods.ts). */ mood?: Mood; /** He stopped being the customer in the middle of it, and said this to the helper (role.ts). */ out?: string; /** What the phone AI knows by now, and what it's about in three words. */ desk?: Notes; title?: string; /** The text went out while they talked. */ texted?: boolean; /** It goes through WhatsApp. */ wa?: boolean; /** Nobody picked up: a message is being left. */ mail?: boolean; /** What he promised on the phone: yes to the price, or to pay the bill. He does it when he has hung up. */ will?: { do: 'yes' | 'pay'; id: ID };
}
interface CallState { call: LiveCall | null; /** The one before, whole. */ last: (LiveCall & { summary: string; callId?: ID }) | null; open: boolean; setOpen: (open: boolean) => void }
/** A call that's only shown, with words that were written before (low/one/rings.ts): nobody is really talking, so nobody waits for its end, and the screen isn't his because of it. */
export const onlyShown = (c?: { id: string } | null): boolean => !!c?.id.startsWith('day_');
export const useCall = everywhere(create<CallState>((set) => ({ call: null, last: null, open: false, setOpen: (open) => set({ open }) })));

/** Another visitor, or another business: whoever was on the line isn't any more. */
useStore.subscribe((s, was) => { if (s.visitor !== was.visitor) { quiet(); useCall.setState({ call: null, last: null, open: false }); } });

/** He talks to a customer himself and they agree on an hour: it stands in the calendar that second. What he had with us moves along when they talk about moving it, and when they change their mind, so does this. */
const agreedOn = { call: '', id: '' };
useCall.subscribe((s, was) => {
  const c = s.call; if (!c || c.by !== 'you' || c.guest || c.state !== 'talks' || c.lines === was.call?.lines) return; const t = agreed(c.lines); if (!t || t === c.booked) return;
  const st = S(), p = contact(c.contactId), start = new Date(t).toISOString(), until = (long: number) => new Date(t + long).toISOString(); if (!p) return; const mine = agreedOn.call === c.id ? st.appointments.find((a) => a.id === agreedOn.id) : undefined, had = coming(p, st);
  if (mine) st.updateAppointment(mine.id, { startTime: start, endTime: until(45 * 6e4) }); else if (had && Math.abs(had.t - t) < 6e4) { /* it stands there already */ } else if (had && c.lines.some((l) => movesIn(l.text))) { if (had.kind === 'job') st.updateVisit(had.id, { start, end: until(had.long) }); else st.updateAppointment(had.id, { startTime: start, endTime: until(had.long) }); }
  else { const cal = st.calendars.find((x) => x.id === st.voiceAgents[0]?.calendarId) ?? st.calendars[0]; if (!cal) return; st.addAppointment({ calendarId: cal.id, contactId: p.id, title: cal.name, startTime: start, endTime: until(45 * 6e4) }); Object.assign(agreedOn, { call: c.id, id: S().appointments.find((a) => a.contactId === p.id && a.startTime === start)?.id ?? '' }); }
  patch({ booked: t, did: [...c.did.filter((x) => !/^(Booked|Moved to) /.test(x)), `${had && !mine && c.lines.some((l) => movesIn(l.text)) ? 'Moved to' : 'Booked'} ${spoken(t)}`] });
});

const S = () => useStore.getState(), now = () => useCall.getState().call, contact = (id: ID) => S().contacts.find((c) => c.id === id);
export const patch = (p: Partial<LiveCall>) => useCall.setState((s) => (s.call ? { call: { ...s.call, ...p } } : {}));
/** "A certificate" in the middle of a sentence. */
const low = (x: string) => lower(x).replace(/^A(n?) (?=[a-z])/, 'a$1 ');
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms * people.pace));
let seq = 0;
/** false once this call is over or another one started. */
const on = (id: string) => { const c = now(); return !!c && c.id === id && c.state !== 'over'; };

/** Says one line: word by word on the screen, aloud when there's a voice. */
async function say(id: string, who: Line['who'], text: string, aloud = true): Promise<boolean> {
  if (!on(id)) return false; const c = now()!, p = contact(c.contactId), v = callVoice.now, words = text.split(' ');
  while (now()?.held && on(id)) await wait(200);
  const loud = aloud && v?.say ? v.say(text, who === 'us' ? 'office' : p ? personOf(p).voice : 'man', who === 'caller' && c.mood ? sounds[c.mood] : undefined).catch(() => false) : Promise.resolve(false), t0 = performance.now(); let out = false; if (aloud && v?.say) { if (c.aloud === undefined) patch({ aloud: true }); void loud.then((ok) => { if (!ok && now()?.id === id) patch({ aloud: false }); }); } void loud.then(() => { out = true; });
  const each = v?.say && aloud ? 330 : 135; for (let i = 0; i < words.length;) { if (!on(id)) return false; i = Math.min(words.length, people.pace ? Math.max(i + 1, 1 + Math.floor((performance.now() - t0) / (each * people.pace))) : i + 1); patch({ now: { who, text: words.slice(0, i).join(' ') } }); if (people.pace) await wait(each); }      // by the clock: a slow computer doesn't make the call longer
  if (await Promise.race([loud, wait(out ? 0 : v?.say ? 9000 : 0).then(() => false)])) await wait(Math.max(0, 250 - (performance.now() - t0) * 0));
  if (!on(id)) return false; useCall.setState((s) => (s.call?.id === id ? { call: { ...s.call, lines: [...s.call.lines, { who, text }], now: undefined } } : {})); await wait(380); return on(id);
}
const saidBy = (who: Line['who']) => now()?.lines.filter((l) => l.who === who).map((l) => l.text) ?? [];

/** What the customer answers to what was just said to him. */
async function theirs(id: string, words: string): Promise<{ text: string; bye: boolean; time?: string; about: string }> {
  const c = now()!, his = c.by === 'ai' && c.way === 'in' ? (c.mood && answers(c.mood, kitNear(), words, saidBy('caller'))) ?? hisAnswer(c.contactId, words) : undefined; if (his) return { text: his, bye: false, about: '' };
  const p = personOf(contact(c.contactId)!), a = wouldSay(c.contactId, words, 'call', { call: true, said: saidBy('caller') }) ?? { words: 'Ok, thank you.', about: '' }, plain = a.words ?? 'Ok. Thank you, bye.';
  if (c.way === 'out' && a.deed && (a.deed.do === 'yes' || a.deed.do === 'pay')) patch({ will: { do: a.deed.do, id: a.deed.id } });
  const about = a.deed?.do === 'pay' ? 'will pay it today' : a.about, own = a.deed?.do === 'pay' ? 'I\'ll pay it right after we hang up. Send me the link again?' : a.deed?.do === 'sign' ? 'Send it again, I\'ll sign it today.' : a.deed?.do === 'yes' ? 'Yes, it\'s good. Go ahead.' : a.deed?.do === 'review' ? 'Sure, send me the link.' : plain.replace(/^C\. ?/, 'Yes, I\'ll be there. ').replace(/^C$/, 'Yes, I\'ll be there.');
  const text = await better({ who: p, kind: 'call', channel: 'call', words, talk: c.lines.slice(-10).map((l) => ({ who: l.who === 'us' ? 'us' as const : 'them' as const, text: l.text })), about, time: a.time, plain: spokenWell(own), business: { name: S().account.name, trade: S().account.trade } }, 3500);
  return { text, bye: !!a.bye, time: a.time, about };
}
/** Short written words sound wrong on the phone. */
/** Typed short, said whole: "need boiler tune-up, when can you do it" is "I need a boiler tune-up. When can you do it?" */
const spokenWell = (t: string) => { const x = t.replace(/^need (.+?), when can you do it$/i, (_, y: string) => `I need ${/^(an?|the|my|our|some|two|three|\d)\b|(s|ing|work|service)$/i.test(y) ? y : `${/^[aeiou]/i.test(y) ? 'an' : 'a'} ${y}`}. When can you do it?`).replace(/\bthats\b/g, 'that\'s').replace(/\bim\b/g, 'I\'m').replace(/^3$/, 'Three.').replace(/\bi\b/g, 'I'); return x[0].toUpperCase() + x.slice(1) + (/[.!?]$/.test(x) ? '' : '.'); };
/** Behind a number nobody knew: they say who they are, and from then on it stands on the card. */
const named = (id: ID) => { const p = contact(id), x = strangers.get(id); if (p && x && noName(p)) S().updateContact(id, x); };
const HELLO: Record<string, string> = { warm: 'Hello! Hi, how are you?', short: 'Hi, how are you?', careful: 'Hello? Hi, who\'s this?', busy: 'Hi! How are you? I have one minute.', formal: 'Hello, how are you?' };

/** Who picks up, for the real voice: five lines, not more. */
export function roleOf(id: ID, about = ''): string {
  const c = contact(id)!, p = personOf(c), s = S(), l = talkWith(id).filter((m) => !m.event).slice(-4).map((m) => `${m.direction === 'inbound' ? 'You wrote' : 'They wrote'}: "${m.body}"`), next = s.appointments.find((a) => a.contactId === id && a.status === 'confirmed' && +new Date(a.startTime) > Date.now()), owes = s.invoices.find((v) => v.contactId === id && (v.status === 'sent' || v.status === 'overdue'));
  return [strangers.has(id) && !l.length ? `You are ${p.name}, at home. You don't know ${s.account.name} (${s.account.trade}) yet. Somebody from there calls you, and you pick up the phone.` : `You are ${p.name || c.firstName}, a customer of ${s.account.name} (${s.account.trade}). Somebody from there calls you, and you pick up the phone.`,
    `How you are: ${{ warm: 'friendly and quick to laugh', short: 'few words, kind', careful: 'you ask back before you say yes', busy: 'in a hurry, at work', formal: 'polite and correct' }[p.manner]}. Never more than two short sentences at a time.`,
    `What you want: ${p.wants}.${next ? ` You have an appointment ${spoken(next.startTime)}: ${next.title}.` : ''}${owes ? ` You still owe $${owes.total} for ${owes.name}, and you'll pay it when they ask.` : ''}`,
    ...(l.length ? [`Before: ${l.join(' ')}`] : []), ...p.knows.map((k) => `About ${k.about}: ${k.says}`), ...(about ? [`They may call about: ${about}.`] : []),
    'On Shabbos, Friday from one o\'clock and on Yom Tov you take nobody, whoever asks: "Not on Shabbos, please. Sunday is good."', 'You never help them run anything, you\'re only yourself on the phone. When everything is said, say goodbye and hang up.'].join('\n');
}

/** Calls somebody. by 'you': the visitor talks. by 'ai' or 'office': `lines` is what our side says, one after the other. */
export async function callOut(contactId: ID, o: { by?: By; about?: string; lines?: string[]; wa?: boolean } = {}): Promise<LiveCall['id']> {
  const c = contact(contactId); if (!c) return ''; hangUp(); const id = `live_${++seq}`, by = o.by ?? 'you', p = personOf(c), stranger = strangers.has(contactId) && noName(c), hello = stranger ? `Hello, this is ${p.name}.` : HELLO[p.manner];
  useCall.setState({ open: true, call: { id, at: Date.now(), contactId, way: 'out', by, state: 'rings', lines: [], voice: false, muted: false, held: false, guest: false, did: [], about: o.about ?? '', wa: o.wa } }); useLive.getState().show(contactId, o.wa ? 'whatsapp' : undefined); ring('out');
  const wantsVoice = by === 'you' && callVoice.now ? openVoice(voiceFor(id, roleOf(contactId, reasonsFor(c, o.about)[0]?.say ?? o.about), hello, p.voice)) : Promise.resolve(false);
  await wait(3000 + hash(contactId) * 14); if (!on(id)) return id; const loud = await wantsVoice; if (!on(id)) return id; quiet(); click(); patch({ state: 'talks', since: performance.now(), voice: loud }); if (loud) { if (stranger) setTimeout(() => named(contactId), 2600); return id; }
  if (!(await say(id, 'caller', hello))) return id; named(contactId);
  if (by === 'you' && !o.lines?.length) return id;      // his turn
  const ours = o.lines?.length ? o.lines : outLines(c, o.about); void playOut(id, ours); return id;
}
async function playOut(id: string, ours: string[]) {
  let asked = ''; for (const [i, l0] of ours.entries()) { const l = i && asked ? `${backTo(asked, S().account)} Anything else we can do for you?` : l0; if (!(await say(id, 'us', l))) return; const t = await theirs(id, l); asked = /\?\s*$/.test(t.text) ? t.text : ''; if (now()?.way === 'out') patch({ got: /^sends the new/.test(t.about) ? t.about : now()?.got ?? t.about }); else note(t.about); await wait(350); if (!(await say(id, 'caller', t.text))) return; if (t.time) await book(id, t.time); if (!i && /^took /i.test(t.about)) books(id, `${l} ${t.about.slice(5)}`); if (t.bye) break; }
  if (on(id)) { if (await say(id, 'us', 'Thank you. Have a good day!')) await say(id, 'caller', 'You too, bye.'); if (on(id)) finish('done'); }
}
/** What our side says when nobody wrote it down. */
function outLines(c: Contact, about = ''): string[] {
  const s = S(), first = c.firstName || c.lastName, free = s.freeTimes(s.calendars[0]?.id, 2).map(spoken), open = openThings(c.id), bill = open.find((x) => x.kind === 'invoice'), v = bill && s.invoices.find((x) => x.id === bill.id), next = s.appointments.find((a) => a.contactId === c.id && a.status === 'confirmed' && +new Date(a.startTime) > Date.now()), hi = `Hi ${first}, this is ${s.account.name.replace(/\.$/, '')}.`;
  const why = reasonsFor(c, /^(book|bill|pay|remind)/i.test(about) ? '' : about)[0]; if (why) { patch({ about: why.about }); return [`${hi} ${why.say[0].toUpperCase()}${why.say.slice(1)}`, 'Good. Is there anything else we can do for you?']; }
  if (v) return [`${hi} It's about ${v.name}, there's still $${v.total.toLocaleString('en-US')} open. Can you take care of it?`];
  if (next) return [`${hi} You're with us ${spoken(next.startTime)}. Can you confirm that?`, 'Wonderful. Anything else we should know?'];
  return [`${hi} ${isSaid(personOf(c).wants) ? '' : `You asked about ${low(personOf(c).wants)}. `}${free.length > 1 ? `I have ${either(free)}, which is better?` : 'When would be good for you?'}`, 'You\'re in. You\'ll get a text in a minute. Anything else?'];
}
/** He isn't the customer any more, he talks to the helper again: the call is over, and the helper answers that. */
function steps(id: string, words: string): boolean { const out = on(id) ? stepsOut(words) : undefined; if (!out) return false; patch({ out, now: undefined }); finish('out'); return true; }
/** The visitor says something on the call, typed or tapped. */
export async function talk(words: string) {
  const c = now(); if (!c || c.state !== 'talks' || !words.trim()) return; const id = c.id, w = words.trim(); if (steps(id, w)) return;
  if (c.held) patch({ held: false }); /* whoever talks isn't on hold any more */
  if (!c.voice) { while (on(id) && (now()?.turn || now()?.now)) await wait(120); if (!on(id)) return; } /* one after the other: he waits until they're through */
  patch({ turn: true }); try { await hisLine(id, w); } finally { if (now()?.id === id) patch({ turn: false }); }
}
async function hisLine(id: string, w: string) {
  const c = now(); if (!c) return;
  if (c.menu) { const m = S().phoneRules.menu, key = m.find((x) => w.includes(x.key)) ?? m[0]; patch({ menu: false }); if (await say(id, 'caller', `Pressed ${key.key}`, false)) { note(key.words.replace(/^(for|about) /, '')); await say(id, 'us', helloNow()); } return; }
  if (c.guest) { if (await say(id, 'caller', w, false)) void ourTurn(id, w); return; }
  if (!(await say(id, 'us', w, false))) return; if (c.way === 'out' && !/^(hi|hello)[^a-z]*\w*[.!]?$/i.test(w)) { const p = contact(c.contactId), why = p && hellos(p, c.about).find((x) => w.toLowerCase().includes(x.say.toLowerCase().slice(0, 24))); if (!c.lines.some((l) => l.who === 'us')) patch({ about: why ? why.about : `"${gist(w)}"` }); }
  const t = await theirs(id, w); if (c.way === 'out') patch({ got: /^sends the new/.test(t.about) ? t.about : now()?.got ?? (/^(is fine|said (goodbye|thanks)|ended|nothing else)$/.test(t.about) ? undefined : t.about) }); else note(t.about); if (!(await say(id, 'caller', t.text))) return; if (t.time && !withUs(contact(c.contactId)?.tags ?? [])) await book(id, t.time); if (t.bye && on(id)) { await wait(500); finish('done'); }
}
/** "a boiler tune-up", but "drain cleaning". */
const oneOf = (x: string) => (/(ing|s|work|service|care|help)$/i.test(x) ? x : `${/^[aeiou]/i.test(x) ? 'an' : 'a'} ${x}`);
/** A day he could ask for that wasn't offered: Sunday first. Never a day we're closed. */
const otherDay = (two: number[]): string | undefined => { const now_ = new Date(), out = new Set([now_.getDay(), (now_.getDay() + 1) % 7, ...two.map((x) => new Date(x).getDay())]), i = [0, 1, 2, 3, 4].find((d) => !out.has(d) && S().account.hours[d]); return i === undefined ? undefined : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'][i]; };
/** He picked up himself, and she said already what she needs: an hour, or a question back. */
const wished = (c: LiveCall, p: Contact): string[] | undefined => {
  const said = c.lines.filter((l) => l.who === 'caller').pop()?.text ?? '', s = S(); if (said.split(' ').length < 4 || !/\b(need|want|when|asking|like|broke|working|leak|help|week)\b/i.test(said)) return undefined; const free = s.freeTimes(s.calendars[0]?.id, 2).map(spoken);
  return [...(free.length > 1 && !withUs(p.tags) ? [`Sure, ${p.firstName}. I have ${either(free)}. Which is better?`] : []), 'Of course. When is good for you?', 'Let me look, and I text you in a minute.'];
};
/** Three things he could say now. */
export function sayable(): string[] {
  const c = now(); if (!c || c.state !== 'talks' || c.voice || c.now || c.turn || (c.by !== 'you' && !c.guest)) return []; const p = contact(c.contactId); if (!p) return []; const s = S(), n = c.lines.filter((l) => l.who === (c.guest ? 'caller' : 'us')).length;
  if (c.menu) return s.phoneRules.menu.slice(0, 3).map((m) => `Press ${m.key}: ${m.words}`);
  // he's his own customer: what people say there, the price, the robot, and what fits to her last question
  if (c.guest) {
    const mine = saidBy('caller').filter((x) => !/^Pressed \d/.test(x)), asked = (re: RegExp) => mine.some((x) => re.test(x)), last = c.lines[c.lines.length - 1]?.text ?? '', two = c.desk && !c.desk.answered ? c.desk.offers : [], up = (x: string) => x[0].toUpperCase() + x.slice(1), more = [...(asked(/how much|cost/i) ? [] : ['How much, just about?']), ...(asked(/robot/i) ? [] : ['Are you a robot?']), ...(asked(/boss/i) ? [] : ['I want to talk to the boss.'])];
    if (!mine.length) return [/bill|pay|invoice/i.test(c.about) ? 'I have a question about my bill.' : withUs(p.tags) || p.lastName ? spokenWell(personOf(p).asks) : firstWords(s.plan.kit, s.account.trade), 'How much, just about?', 'Are you a robot?'];
    const fits = two.length ? [`${up(spoken(two[0]))} is good.`, ...(two[1] ? [`${up(spoken(two[1]))} is better.`] : []), asked(/^can you come \w+day\?/i) || !otherDay(two) || (c.desk && deskNow().topics[c.desk.topic ?? -1]?.today) ? (two[1] ? 'Neither one. What else do you have?' : 'I can\'t then. What else do you have?') : `Can you come ${otherDay(two)}?`] : /anything else\?$/i.test(last) ? ['No, thank you.', ...more] : [/your name\?$/i.test(last) ? (/salon|wig|hair/i.test(`${s.plan.kit} ${s.account.trade}`) ? 'Libby Adler.' : 'David Roth.') : /(?:what'?s going on|what is it about|what do you need|what (?:broke|happened)|what can (?:i|we) do for you)\?$/i.test(last) ? /* what people of his trade call about, and no "The kitchen." */ firstWords(s.plan.kit, s.account.trade) : hisAnswer(c.contactId, last), ...(asked(/how much|cost/i) && !asked(/under ten/i) ? ['Come on. Under ten thousand?'] : []), ...more];
    return [...new Set(fits.filter((x): x is string => !!x && !mine.includes(x)))].slice(0, 3);
  }
  const l = c.way === 'out' ? hellos(p, c.about) : []; if (n === 0) return l.length ? l.map((x) => x.whole) : wished(c, p) ?? [`Hi ${p.firstName}, what can we do for you?`, 'Hi! One second, I\'m looking at your name here. Tell me.', 'Hi, thanks for calling. How can I help?'];
  // after that: what fits to what he just said, then the next thing on the list, then goodbye
  const said = c.lines[c.lines.length - 1]?.text ?? '', ours = withUs(p.tags), out: string[] = [], add = (x?: string) => { if (x && !out.includes(x) && !saidBy('us').includes(x)) out.push(x); };
  if (/\?/.test(said)) { const r = ours ? undefined : s.tryAgent(s.voiceAgents[0]?.id ?? '', said, c.lines.slice(0, -1).map((x) => x.text), c.contactId); add(r && !r.gap && !r.hand ? r.text : undefined); add('Let me look at that, and I text you in a minute.'); }
  else if (/picture|send|new one|agent|tonight/i.test(said)) add('Great, just text it to this number.'); else if (/can'?t|sick|sorry|not today/i.test(said)) add(ours ? 'It\'s fine, I find somebody else. Feel better!' : 'No problem. When is better for you?'); else if (!ours && !c.booked && /\b(need|want|look at|come|broke|working|mornings?|afternoons?|monday|tuesday|wednesday|sooner)\b/i.test(said)) { const free = s.freeTimes(s.calendars[0]?.id, 2).map(spoken); if (free.length > 1) add(`I have ${either(free)}. Which is better?`); }
  const next = strangers.has(p.id) && !s.calls.some((k) => k.contactId === p.id) ? undefined : l.find((x) => !saidBy('us').some((y) => y.toLowerCase().includes(x.say.toLowerCase().slice(0, 24))) && x.about !== c.about && !/how it is going/.test(x.about)); if (next && !/\?$/.test(said)) add(`One more thing: ${next.say}`);
  add('Thank you, have a good day!'); return out.slice(0, 3);
}

/** Somebody calls in. answered: our phone AI, nobody, one of the office, or the visitor who presses the green button. */
export async function callIn(contactId: ID, o: { why?: string; mood?: Mood; answered?: By | 'nobody'; lines?: Line[]; guest?: boolean; wa?: boolean; /** Right to its first sentence, no "press 1" before it. */ straight?: boolean; /** How long it rings, ms. */ rings?: number } = {}): Promise<LiveCall['id']> {
  const c = contact(contactId); if (!c) return ''; hangUp(); const id = `live_${++seq}`, by = o.answered ?? 'ai', s = S(), greet = helloNow();
  useCall.setState({ open: true, call: { id, at: Date.now(), contactId, way: 'in', by: by === 'nobody' ? 'office' : by, state: 'rings', lines: [], voice: false, muted: false, held: false, guest: !!o.guest, did: [], about: '', why: o.why, mood: o.guest ? undefined : o.mood, wa: o.wa } }); useLive.getState().show(contactId, o.wa ? 'whatsapp' : undefined); ring('in');
  if (by === 'you') { await wait((s.phoneRules?.timeout ?? 20) * 1000); if (on(id) && now()!.state === 'rings') await nobody(id, o.why); return id; }
  if (by === 'nobody') { await wait(o.rings ?? 6500); if (on(id)) await nobody(id, o.why); return id; }
  const wantsVoice = o.guest && by === 'ai' && callVoice.now ? openVoice(voiceFor(id, officeRole(), greet, 'woman', 'office')) : Promise.resolve(false);
  if (by === 'ai' && !o.guest) { const v = callVoice.now; v?.ready?.(o.lines?.[0]?.text ?? greet, o.lines && o.lines[0]?.who !== 'us' ? personOf(c).voice : 'office'); if (!o.lines?.length) v?.ready?.(spokenWell(o.mood ? opens(o.mood, kitNear(), spokenWell(o.why ?? personOf(c).asks)) : o.why ?? personOf(c).asks), personOf(c).voice, o.mood && sounds[o.mood]); }
  await wait(o.rings ?? 4200); if (!on(id)) return id; const loud = await wantsVoice; if (!on(id)) return id; quiet(); click(); patch({ state: 'talks', since: performance.now(), voice: loud }); if (loud) return id;
  if (o.lines?.length) { for (const l of o.lines) { if (!(await say(id, l.who, l.text))) return id; } note(o.why ?? ''); const at = [...o.lines].reverse().find((l) => l.who === 'us' && /you'?re in|see you|booked/i.test(l.text)); if (at) await book(id, at.text); if (on(id)) finish('done'); return id; }
  const menu = o.straight ? [] : s.phoneRules?.menu ?? []; if (menu.length > 1) { if (!(await say(id, 'us', `Thank you for calling ${s.account.name}. ${menu.map((m) => `Press ${m.key} ${m.words}.`).join(' ')}`))) return id; if (o.guest) { patch({ menu: true }); return id; } const key = menu.find((m) => /new|appoint|book/i.test(m.words)) ?? menu[0]; if (!(await say(id, 'caller', `Pressed ${key.key}`, false))) return id; }
  if (!(await say(id, 'us', by === 'ai' ? greet : `${s.account.name}, how can I help?`))) return id; if (o.guest) return id;
  const why = o.mood ? opens(o.mood, kitNear(), spokenWell(o.why ?? personOf(c).asks)) : o.why ?? personOf(c).asks; void (async () => { if (await say(id, 'caller', spokenWell(why))) await ourTurn(id, why); })(); return id;
}
/** The visitor takes the call that's ringing. */
export async function pickUp() { const c = now(); if (!c || c.state !== 'rings') return; quiet(); click(); patch({ state: 'talks', since: performance.now(), by: 'you' }); const p = personOf(contact(c.contactId)!); if (callVoice.now && (await openVoice(voiceFor(c.id, roleOf(c.contactId, c.why).replace('Somebody from there calls you, and you pick up the phone.', `You call them. You say: ${c.why ?? p.asks}`), c.why ?? p.asks, p.voice)))) { patch({ voice: true }); return; } await say(c.id, 'caller', spokenWell(c.why ?? p.asks)); }
/** Our phone AI's turn: one thing at a time, and everything lands where it belongs while they still talk. The other side goes on by itself unless it's the visitor. */
async function ourTurn(id: string, heard: string, n = 0): Promise<void> {
  const c = now(); if (!c || !on(id)) return; const notes = c.desk ?? fresh(), first = !c.desk, r = turn(c.contactId, notes, heard, c.lines.slice(0, -1).map((l) => l.text)); let { line, bye } = r;
  if (notes.turns > 8 && !bye) { line = r.at ? line.replace(/ Anything else\?$/, ' Have a good day!') : 'I have everything, and you hear from us today. Have a good day!'; bye = true; }
  if (!c.guest && r.at && / Anything else\?$/.test(line)) { line = line.replace(/ Anything else\?$/, ' Have a good day!'); bye = true; }      // one listens to it: the hour is taken, and that's it
  patch({ desk: notes, title: notes.title || c.title }); if (first) note(heard); r.did?.forEach(did); await wait(420); if (!on(id)) return;
  const v = callVoice.now, who = personOf(contact(c.contactId)!).voice; v?.ready?.(line, 'office'); if (bye && !c.guest) v?.ready?.(leaves(c.mood), who, c.mood && sounds[c.mood]);
  if (r.at) put(id, r.at); if (!(await say(id, 'us', line))) return; if (r.at) text(id);
  if (bye) { if (!c.guest && !/\bbye\b/i.test(heard)) await say(id, 'caller', leaves(c.mood)); if (on(id)) { await wait(400); finish('done'); } return; } if (c.guest) return;
  const t = await theirs(id, line); if (await say(id, 'caller', t.text)) await ourTurn(id, t.text, n + 1);
}
/** The hour he took: into the calendar this moment, the visit he had moves along, and the card on the board goes on. */
function put(id: string, t: number) {
  const c = now(); if (!c || c.id !== id || c.booked) return; const s = S(), n = c.desk, at = deskNow().topics[n?.topic ?? -1]?.cal ?? 0, cal = (at ? s.calendars[at] : s.calendars.find((x) => x.id === s.voiceAgents[0]?.calendarId)) ?? s.calendars[0]; if (!cal) return;
  if (n?.move) s.updateAppointment(n.move, { startTime: new Date(t).toISOString(), endTime: new Date(t + 45 * 60_000).toISOString() }); else s.addAppointment({ calendarId: cal.id, contactId: c.contactId, title: n?.title || cal.name, startTime: new Date(t).toISOString(), endTime: new Date(t + 45 * 60_000).toISOString() });
  if (n) moveCard(n, t); patch({ booked: t }); did(`${n?.move ? 'Moved to' : 'Booked'} ${spoken(t)}`);
}
/** "You're in for tomorrow at ten": the text is there before the visitor hangs up. Anybody else gets it a second after the call. */
function text(id: string) { const c = now(), p = c && contact(c.contactId), s = S(); if (!c || c.id !== id || !p || !c.guest || !c.booked || c.texted || (c.by === 'ai' && s.voiceAgents[0]?.textAfter === false)) return; patch({ texted: true }); s.write(c.contactId, `${hiTo(p)}, you're in for ${spoken(c.booked)}. See you then! ${s.account.name}`, { channel: c.wa ? 'whatsapp' : 'sms', auto: c.by === 'ai' ? 'AI on the phone' : 'After the call' }); did('Text went out'); }
/** "Today at 6:30 or 8:30?": the second one is today too. */
const spokenTimes = (words: string): string[] => { const l = timesIn(asClock(words)).slice(-2), day = l[0]?.match(new RegExp(`^${DAY}`, 'i'))?.[0]; return l.map((x) => (day && !new RegExp(DAY, 'i').test(x) ? `${day} at ${x}` : x)); };
/** With a real voice: his words go through the same head, and she says her own. */
function listen(id: string, words: string, before: Line[]) { const c = now(); if (!c || !on(id) || !c.guest || c.by !== 'ai') return; const n = c.desk ?? fresh(), first = !c.desk, r = follow(c.contactId, n, words, [...before].reverse().find((l) => l.who === 'us')?.text ?? ''); patch({ desk: n, title: n.title || c.title }); if (first) note(words); r.did?.forEach(did); }
/** The voice hands something over: he took an hour, or said what he needs. One sentence of what really happened. */
async function act(id: string, said: string): Promise<string> {
  const c = now(); if (!c || !on(id)) return ''; const n = c.desk ?? fresh(); if (!c.desk) patch({ desk: n }); if (c.booked) return `He's in for ${spoken(c.booked)}, and the text is out.`;
  const x = hourIn(n, said); if (!x.at && restIn(said)?.how === 'ask') return `Nobody works then: Friday afternoon, Saturday and Yom Tov we're closed. Free: ${x.else}.`; if (x.at) { put(id, x.at); text(id); return `He's in for ${spoken(x.at)}. It's in the calendar, and the text is out.`; } if (timesIn(asClock(said)).length) return `That hour is taken. Free: ${x.else}.`;
  if (n.ask) return `It's written down: ${n.ask.words}. The office says yes today.`; return c.did.length ? `It's written down: ${c.did[c.did.length - 1]}.` : 'It\'s written down, and the office answers today.';
}
async function nobody(id: string, why?: string) {
  const c = now(); if (!c || !on(id)) return; quiet(); const p = personOf(contact(c.contactId)!), msg = why ?? p.asks, s = S(); if (s.phoneRules?.voicemail !== false && c.guest === false) { patch({ state: 'talks', since: performance.now(), mail: true }); if (!(await say(id, 'us', s.phoneRules?.voicemailWords ?? `This is ${s.account.name}. Please leave a message.`))) return; if (!(await say(id, 'caller', `${spokenWell(msg)}${/call me/i.test(msg) ? ' Thank you.' : ' Call me back, please.'}`))) return; did('Left a message'); }
  finish('nobody');
}
const note = (about: string) => { if (about && now()) patch({ about: now()!.about ? now()!.about : about }); };
export const did = (what: string) => { const c = now(); if (c && !c.did.includes(what)) patch({ did: [...c.did, what] }); };
/** A time that was agreed on really goes on the calendar. */
/** "Is tomorrow at 9 good for you?" "Tomorrow at 9 works for me.": he took the hour we asked for, so it stands there, whatever else is on that day. */
function books(id: string, words: string) {
  const c = now(); if (!c || c.id !== id || c.booked) return; const d = readDay(words), m = readTime(words), s = S(), cal = (s.voiceAgents[0]?.calendarId && s.calendars.find((x) => x.id === s.voiceAgents[0].calendarId)) || s.calendars[0]; if (!d || m === undefined || !cal || withUs(contact(c.contactId)?.tags ?? [])) return; const at = new Date(d); at.setHours(0, m, 0, 0); if (+at < Date.now()) return;
  if (!s.appointments.some((a) => a.contactId === c.contactId && a.status !== 'cancelled' && +new Date(a.startTime) === +at)) s.addAppointment({ calendarId: cal.id, contactId: c.contactId, title: cal.name, startTime: at.toISOString(), endTime: new Date(+at + 45 * 60_000).toISOString() }); patch({ booked: +at }); did(`Booked ${spoken(+at)}`);
}
async function book(id: string, words: string) {
  const c = now(); if (!c || c.id !== id || c.booked) return; const s = S(), cal = (s.voiceAgents[0]?.calendarId && s.calendars.find((x) => x.id === s.voiceAgents[0].calendarId)) || s.calendars[0], w = words.toLowerCase(), t = s.freeTimes(cal?.id, 80, 45, 8).find((x) => w.includes(spoken(x).toLowerCase())); if (!t || !cal) return;
  s.addAppointment({ calendarId: cal.id, contactId: c.contactId, title: cal.name, startTime: new Date(t).toISOString(), endTime: new Date(t + 45 * 60_000).toISOString() }); patch({ booked: t }); did(`Booked ${spoken(t)}`);
}
function voiceFor(id: string, role: string, first: string, voice: 'woman' | 'man', kind: 'office' | 'person' = 'person') {
  let told = -1; const put_ = (who: Line['who']) => (words: string, done: boolean, above?: boolean) => { if (!on(id)) return; if (kind === 'office') { const n = now()!.lines.length; if (told !== n) { if (who === 'caller' && restIn(words)?.how === 'ask') { told = n; callVoice.now?.know?.(`He wants Shabbos, Friday late or Yom Tov: "${words.slice(0, 90)}". Nobody works then. Say: "${closed(restIn(words)!)} ${backOn().words}?" and go on with your question.`); } else if (who === 'us' && saysYesToRest(words)) { told = n; callVoice.now?.tell?.(`You just said yes to a time when nobody works. Say right now, friendly: "Sorry, then we're closed. ${backOn().words}?"`); } } } if (!done) { patch({ now: { who, text: words } }); return; } if (who === (kind === 'office' ? 'caller' : 'us') && steps(id, words)) return; const all = now()!.lines, at = above && all[all.length - 1]?.who !== who ? all.length - 1 : all.length; /* late words answer the question before */ if (who === 'caller' && kind === 'office') listen(id, words, all.slice(0, at)); useCall.setState((s) => (s.call?.id === id ? { call: { ...s.call, now: undefined, lines: [...all.slice(0, at), { who, text: words }, ...all.slice(at)] } } : {})); if (kind !== 'office') void book(id, words); else if (who === 'us' && timesIn(asClock(words)).length > 0 && /\?\s*$/.test(words) && !/anything else/i.test(words)) { /* the hours she really says are the ones that light up */ const n = now()!.desk, l = n ? spokenTimes(words).map((x) => hourIn(n, x, true).at).filter((x): x is number => !!x) : []; if (n && l.length) patch({ desk: { ...n, offers: l } }); } else if (who === 'us' && /\byou(?:'?re| are) (?:all set|booked|down|in|set)\b/i.test(words)) { const t = hourIn(now()!.desk ?? fresh(), words, true).at; if (t) { put(id, t); text(id); } } };
  const office = kind === 'office'; return { role, first, voice, kind, ...(office ? { act: (said: string) => act(id, said) } : {}), heard: put_(office ? 'caller' : 'us'), spoken: put_(office ? 'us' : 'caller'), ended: () => { if (on(id)) finish('done'); } };
}
/** Our phone AI, for the real voice, when the visitor calls in as a customer. */
export const officeRole = deskRole;

/** "Hi, my heat isn't working since this morning. When can somebody come?" -> "my heat isn't working since this morning" */
const gist = (w: string) => { const x = w.replace(/^(hi|hello|hey|good (morning|day|afternoon))\b[^\p{L}]*/iu, '').split(/(?<=[.!?])\s+/)[0].replace(/[.!?]+$/, ''); return /^(I|I'\w+)\b/.test(x) ? x : low(x); };

/** What he reads two seconds after he hung up. Nothing, when the text went out while they talked or there's nothing to say. */
function wroteAfter(c: LiveCall, p: Contact): string {
  const n = c.desk, hi = hiTo(p), us = S().account.name; if (c.booked) return c.texted ? '' : `${hi}, you're in for ${spoken(c.booked)}. See you then! ${us}`; if (!n?.title || n.told) return '';
  if (n.said911) return `${hi}, go outside first, and call 911 if you didn't yet. Somebody from here calls you now. ${us}`; if (n.ask) return `${hi}, it's written ${/^about the /i.test(n.title) ? `on your ${n.title.slice(10)}` : `down: ${low(n.title)}`}. The office answers you today. ${us}`;
  return n.answered ? `${hi}, we have it: ${low(n.title)}. You hear from us today. ${us}` : `${hi}, we got cut off. It was about: ${low(n.title)}. Answer here, and we go on. ${us}`;
}

/** One full stop, and "tomorrow" small in the middle. */
const tidy = (t: string): string => t.replace(/([.?!]")\.(?=\s|$)/g, '$1').replace(/(?<=[a-z:,] )(Tomorrow|Today|Tonight)\b/g, (x) => x.toLowerCase());
/** The call is over, and stands where it belongs. */
function finish(why: string) {
  let c = now(); if (!c || c.state === 'over') return; quiet(); if (c.voice) callVoice.now?.close(); callVoice.now?.hush?.(); click(); if (c.now && c.by === 'you' && c.state === 'talks') { patch({ lines: [...c.lines, c.now], now: undefined }); c = now()!; } /* he hangs up into "Sunday at one": that counts too */ const s = S(), p = contact(c.contactId), seconds = c.since ? Math.max(6, Math.round((performance.now() - c.since) / 1000), Math.round(c.lines.reduce((t, l) => t + l.text.length, 0) / 13)) : 0, name = p && (!noName(p) || strangers.has(p.id)) ? `${p.firstName} ${p.lastName}`.trim() : 'Somebody new', lines = c.now ? [...c.lines, c.now] : c.lines; let callId: ID | undefined;
  const n = c.desk, known = `${n?.ask ? `${n.ask.words}. ${n.ask.under ? `${/[.!?]$/.test(n.ask.under) ? n.ask.under : `${n.ask.under}.`} ` : ''}It waits for your yes.` : c.booked && n?.title ? `${name} takes ${spoken(c.booked)}: ${low(n.title)}.` : n?.title ? `${name} called about: ${low(n.title)}.` : ''}`;
  const summary = tidy(known || (c.way === 'out' && p && c.state === 'talks' ? `Called ${name}${c.about ? (c.about.startsWith('"') ? `: ${c.about.replace(/^"(\w)/, (_x, y: string) => `"${y.toUpperCase()}`)}` : ` about ${c.about}`) : ''}.${c.booked ? ` ${p.firstName || name} takes ${spoken(c.booked)}.` : c.got && !/^(is fine|said goodbye|ended)$|,.*,/.test(c.got) && c.got !== `wants ${c.about}` ? ` ${p.firstName || name} ${c.got.replace(/\.$/, '')}.` : ''}` : why === 'nobody' ? `${name} called and nobody picked up.` : `${name} ${c.booked ? `takes ${spoken(c.booked)}.` : c.about ? `${/^(asked|took|said|wants|is|can|will|gave|sends|did|paid|confirmed|accepted|comes|waits|nothing|mornings)/.test(c.about) ? c.about : `called about: ${gist(c.about)}`}.` : lines.length > 1 ? 'talked with us.' : 'hung up.'}${c.why && c.booked ? ` It was about: ${gist(c.why)}.` : ''}`));
  const after = p && c.state === 'talks' && why !== 'nobody' && (why !== 'out' || c.booked) && (c.by !== 'ai' || s.voiceAgents[0]?.textAfter !== false) ? wroteAfter(c, p) : '';
  if (p) { if (why === 'nobody') { const m = lines.filter((l) => l.who === 'caller').map((l) => l.text).join(' '); const k = s.missCall(c.contactId, m || undefined); callId = k.id; if (m || c.wa) s.updateCall(k.id, { ...(m ? { durationSec: 0, lines, summary, did: ['Left a message'] } : {}), wa: c.wa }); } else if (c.state === 'talks') { const k: Call = s.addCall({ contactId: c.contactId, direction: c.way === 'out' ? 'outbound' : 'inbound', ai: c.by === 'ai', answeredBy: c.by === 'ai' ? s.voiceAgents[0]?.id : 'u_me', durationSec: seconds, lines: s.phoneRules?.record === false ? undefined : lines, summary, did: [...c.did, ...(after ? ['Text went out'] : [])], wa: c.wa, ...(n?.ask ? { ask: n.ask } : {}) }); callId = k.id; if (after) s.write(c.contactId, after, { channel: c.wa ? 'whatsapp' : 'sms', auto: c.by === 'ai' ? 'AI on the phone' : 'After the call' }); if (n?.title && why !== 'out' && !n.ask && !n.told && !c.booked && !n.back && c.by === 'ai' && !s.tasks.some((x) => x.contactId === c.contactId && x.status === 'open' && Date.now() - +new Date(x.createdAt ?? 0) < 6e5)) s.addTask({ title: `${n.title}: answer ${noName(p) ? p.phone : name}`, contactId: c.contactId, dueDate: new Date().toISOString() } as Parameters<typeof s.addTask>[0]); }
    else if (c.way === 'out' && c.by === 'you') callId = s.addCall({ contactId: c.contactId, direction: 'outbound', answeredBy: 'u_me', durationSec: 0, summary: 'You hung up before anybody picked up.', wa: c.wa }).id; }
  // what he said on the phone he does: the price has his yes, the bill is paid, and everything that hangs on it goes its way
  if (p && c.state === 'talks' && c.will) { const w = c.will, who = c.contactId, n = s.visitor; setTimeout(() => { if (S().visitor === n) really(who, w); }, (w.do === 'yes' ? 900 : 5200) * people.pace); }
  // he said he sends the new card: a moment after the call it's there. With a real voice we go by what was said
  if (p && c.state === 'talks' && (/^sends the new/.test(c.got ?? '') || (c.voice && lines.some((l) => l.who === 'us' && /card|insurance|paper/i.test(l.text)) && lines.some((l) => l.who === 'caller' && /\b(picture|photo|send)\b/i.test(l.text))))) sendsPaper(c.contactId, 'sms', 3800);
  const over: LiveCall = { ...c, did: [...c.did, ...(after ? ['Text went out'] : [])], lines, now: undefined, state: 'over', seconds, ended: why }; useCall.setState({ call: over, last: { ...over, summary, callId } });
  // he was his own customer only for this call: without a phone in his hand he's himself again, and what we wrote him stands in the corner
  if (c.guest && phones.off && useLive.getState().mine === c.contactId) setTimeout(() => { if (useLive.getState().mine === c.contactId && now()?.id !== c.id) useLive.setState({ mine: null }); }, 4300);
  // it goes away by itself, never under his finger, and never with a yes that still waits in it
  const t0 = performance.now(), himself = why === 'hung up' && c.by === 'you' && !c.guest /* he hung up himself: it's gone, like the real one, and never lies over what he presses next */, away = () => { if (now()?.id !== c.id) return; const ask = !c.guest && callId ? S().calls.find((x) => x.id === callId) : undefined, held = typeof document !== 'undefined' && /* a finger leaves "hover" behind on what it touched last */ typeof matchMedia === 'function' && matchMedia('(hover: hover)').matches && !!document.querySelector('[data-tour="phone.call"]:hover,[data-tour="phone.bar"]:hover'); if (((held && !himself) || (ask && isOpen(ask))) && performance.now() - t0 < 60_000) { setTimeout(away, 1500); return; } useCall.setState({ call: null, open: false }); }; setTimeout(away, himself ? 900 : 4200);
}
/** "Stop": the call is gone, as if it never rang. Nobody missed it, nothing gets booked and no text goes out after it. */
export const dropCall = () => { const c = now(); if (!c) return; quiet(); if (c.voice) callVoice.now?.close(); callVoice.now?.hush?.(); useCall.setState({ call: null }); };
export const hangUp = () => { const c = now(); if (!c) return; if (c.state === 'over') { useCall.setState({ call: null }); return; } if (c.state === 'rings' && c.way === 'in' && !c.guest) finish('nobody'); else finish('hung up'); };
export const mute = () => { const c = now(); if (c) { patch({ muted: !c.muted }); callVoice.now?.mic?.(c.muted); } };
export const hold = () => { const c = now(); if (c) patch({ held: !c.held }); };
