/**
 * He writes to his own business as a customer, by text, WhatsApp, email or a voice note, and it's really handled in front of him: the same
 * head as on the phone (desk.ts) answers within two seconds, asks what's missing, the hour goes on the calendar, the card on the board, the
 * to-do on somebody's list. Until he's himself again.
 *
 * Text and website chat: his AI answers. WhatsApp and email: Kleegr has no AI there, so somebody of the office does, with a name on it.
 */
import { create } from 'zustand';
import type { Channel, ID, Message } from '@/types';
import { ownThing } from '@/store/ai';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import { everywhere } from '@/utils/perVisitor';
import { withUs } from '@/data/answers';
import { noName } from '@/utils';
import { asksFor, deskNow, hisAnswer, kitNear, moveCard, nobody, officeName, turn, type Notes } from './desk';
import { be, guest, talkWith, useLive, writes, type App } from './live';
import { notesOf, written } from './texts';
import { people } from './think';
import { firstWords } from './first-words';
import { personOf } from './who';
import type { LiveCall } from './call';

interface HisState {
  /** Whom he plays. */
  id: ID | null;
  /** Where he writes, and whether what he says goes as a voice note. */
  channel: Channel;
  voice: boolean;
  /** Since when: only what came since then is shown as "that's what came of it". */
  at: number;
  /** Somebody new: nothing of his stands here yet. */
  fresh: boolean;
  /** Somebody is writing him an answer right now. */
  answers: boolean;
  booked?: number;
  did: string[];
  /** It's handled: nothing is asked anymore. */
  done: boolean;
  /** Somebody looks something up for him and writes again in a moment. */
  more: boolean;
  /** Goes up with every answer: the screen looks again. */
  n: number;
}
export const useHis = everywhere(create<HisState>(() => ({ id: null, channel: 'sms', voice: false, at: 0, fresh: false, answers: false, did: [], done: false, more: false, n: 0 })));
const S = () => useStore.getState(), H = () => useHis.getState();
let timer: ReturnType<typeof setTimeout> | undefined;

const APP: Record<string, App> = { sms: 'texts', whatsapp: 'whatsapp', email: 'mail' };
/** From now on he's that customer. Nobody named: somebody new, without a name. */
export function plays(id?: ID, channel: Channel = 'sms', voice = false): ID {
  const who = id ?? guest('You').id; if (H().id === who && useLive.getState().mine === who && H().channel === channel) { useHis.setState({ voice }); return who; }
  be(who, APP[channel] ?? 'texts'); clearTimeout(timer); clearTimeout(later); waits.clear(); useHis.setState({ id: who, channel, voice, at: Date.now(), fresh: nobody(who), answers: false, booked: undefined, did: [], done: false, more: false, n: 0 }); return who;
}
/** What he writes, or says out loud, as that customer. */
export const says = (words: string): Promise<Message | undefined> => { const { id, channel, voice } = H(), w = words.trim(); return id && w ? writes(id, w, { at_once: true, channel, ...(voice ? { voice: Math.max(2, Math.round(w.split(/\s+/).length / 2.6)) } : {}) }) : Promise.resolve(undefined); };
/** He's himself again. What was written stays. */
export function himself(): void { clearTimeout(timer); const { id } = H(); if (id && useLive.getState().mine === id) useLive.getState().hide(); useHis.setState({ id: null, answers: false }); }

ownThing.his = (id) => H().id === id && useLive.getState().mine === id;
ownThing.newHis = (id) => !!ownThing.his?.(id) && H().fresh;

/** The bill, the reminder: what he answers there goes the ordinary way. */
const BILL = /tap here to pay|just a reminder|still open|you can pay|how did we do/i;
ownThing.answer = (id, m, log) => {
  const s = S(), c = s.contacts.find((x) => x.id === id); if (!c || !ownThing.his?.(id)) return false;
  const before = talkWith(id).filter((x) => !x.event && !x.draft && x.id !== m.id), last = before[before.length - 1];
  if (last?.direction === 'outbound' && (BILL.test(last.body) || (last.auto && /^(invoice|estimate|document)$/.test(last.ref?.kind ?? '')))) return false;
  const agent = s.chatAgents.find((a) => a.mode !== 'off' && a.channels.includes(m.channel)), person = agent ? undefined : s.users.find((u) => u.name.split(' ')[0] === officeName());
  clearTimeout(timer); const long = /* the words write themselves first */ m.voice ? Math.min(4800, 700 + m.body.split(/\s+/).length * 260) : 0; useHis.setState({ answers: false });
  const see = setTimeout(() => { if (ownThing.his?.(id)) useHis.setState({ answers: true }); }, (420 + (long ? long - 300 : 0)) * people.pace);
  timer = setTimeout(() => {
    clearTimeout(see); useHis.setState({ answers: false }); if (!ownThing.his?.(id) || !S().messages.some((x) => x.id === m.id)) return;
    // everything he wrote since the last answer is one thing
    const l = talkWith(id).filter((x) => !x.event && !x.draft && x.channel !== 'call'), at = l.map((x) => x.direction).lastIndexOf('outbound'), said = l.slice(at + 1).map((x) => x.body.trim()).map((x) => (/[.!?]$/.test(x) ? x : `${x}.`)).join(' ').replace(/^([^.!?]*)\.$/, '$1'), ours = l.filter((x) => x.direction === 'outbound').map((x) => x.body), first = !ours.length;
    if (!said) return;
    // "Should I put it away for you?"
    const kept = waits.get(id), n0 = notesOf(id); waits.delete(id);
    if (kept && /^(yes|yeah|yep|sure|please|ok(ay)?|perfect|great)\b/i.test(said)) {
      const home = /somebody home\?$/.test(ours[ours.length - 1] ?? ''); if (!home) S().addTask({ title: `Put away for ${`${c.firstName} ${c.lastName}`.trim()}: ${kept}`, contactId: id, assigneeId: inOffice(), dueDate: new Date().toISOString() } as Parameters<ReturnType<typeof S>['addTask']>[0]);
      S().write(id, home ? 'Good. You get a text when it\'s an hour away.' : 'Done, it has your name on it. Come any time until we close.', { channel: m.channel, by: inOffice() }); n0.told = n0.answered = true; useHis.setState((x) => ({ n: x.n + 1, done: true })); return;
    }
    // "Sunday at nine we're back." "Ok, Sunday is good."
    if (/we're back\.?$/.test(ours[ours.length - 1] ?? '') && /^(ok(ay)?|good|great|sure|fine|yes|sunday)\b/i.test(said) && !/\?/.test(said)) { S().write(id, 'Good. See you then!', { channel: m.channel, ...(agent ? { auto: agent.name } : { by: inOffice() }) }); useHis.setState((x) => ({ n: x.n + 1, done: true })); return; }
    const n: Notes = n0, q = ours[ours.length - 1]; if (q && !n.want && !n.answered && n.turns === 0 && /\?/.test(q)) n.want = asksFor(q);
    const r = turn(id, n, said, ours); let text = written(r.line);
    if (m.channel !== 'sms') text = text.replace(/\bYou(?:'ll)? get a text\b/g, 'You hear from me').replace(/\bwrong number\b/, m.channel === 'email' ? 'wrong address' : 'wrong number');
    // on WhatsApp somebody of the office writes: asked whether that's a person, it stays the truth
    if (!agent) text = text.replace(/\b(Yes, )?I'?m the office'?s AI\b/, `It's the AI that writes here for ${officeName()}`).replace(/^Still the office's AI/, 'Still the AI');
    if (first && !/911/.test(text) && text) { const hi = noName(c) || withUs(c.tags) ? 'Hi!' : `Hi ${c.firstName}!`; text = `${hi} ${/^(today|tomorrow|\w+day) at \d/i.test(text) ? `Sure, gladly. ${text}` : /^(what|which|when|how|by when|since when)\b[^.!?]*\?$/i.test(text) ? `We can help with that. ${text}` : text}`; }
    const had = ours.map((x) => x.replace(/^Hi[^\n]*\n\n|\n\n[^\n]+\n[^\n]+$/g, ''));
    if (!text) text = n.answered ? (/\b(thank|thanks)\b/i.test(said) ? 'You\'re welcome!' : 'Have a good day!') : 'Got it, that\'s written down.';
    // the same question again, because he said something else: in other words
    if (had[had.length - 1] === text && /\?$/.test(text)) text = `Only one thing is missing. ${text}`; else if (had.includes(text) && !/\?$/.test(text)) text = '';
    if (r.at) {
      const cal = S().calendars[deskNow().topics[n.topic ?? -1]?.cal ?? 0] ?? S().calendars[0], t = r.at, time = { startTime: new Date(t).toISOString(), endTime: new Date(t + 45 * 60_000).toISOString() };
      if (n.move) S().updateAppointment(n.move, time); else S().addAppointment({ calendarId: cal.id, contactId: id, title: n.title || cal.name, ...time }); moveCard(n, t);
    }
    const did = [...new Set([...H().did, ...(r.did ?? [])])]; useHis.setState((x) => ({ did, booked: r.at ?? x.booked, done: !!n.answered, n: x.n + 1 }));
    if (!text) return; const mail = m.channel === 'email';
    S().write(id, mail ? letter(text, c.firstName, noName(c)) : text, { channel: m.channel, ...(agent ? { auto: agent.name } : { by: person?.id }), ...(mail ? { subject: /^re:/i.test(m.subject ?? '') ? m.subject : `Re: ${m.subject ?? 'Your question'}` } : {}) });
    log?.(r.at ? 'Booked an appointment' : 'Answered');
    if (!r.at && /\bin a few minutes\b/.test(text) && !/\b(calls?|phone|rings?)\b/i.test(text)) { useHis.setState({ more: true }); comes(id, m, n); }
  }, ((agent ? 1500 : 2300) + long) * people.pace);
  return true;
};
const inOffice = () => S().users.find((u) => u.name.split(' ')[0] === officeName())?.id;
/** "You get a text in a few minutes": and it comes. Somebody of the office looked, and asks one thing. */
function comes(id: ID, m: Message, n: Notes) {
  const since = Date.now(), what = n.title.replace(/^(asks? for|wants?|looks for) /i, ''), price = S().products.find((p) => p.price && what.toLowerCase().includes(p.name.toLowerCase()))?.price, thing = what ? `${what[0].toUpperCase()}${what.slice(1)}` : 'It', order = /where/i.test(what);
  later = setTimeout(() => {
    if (!ownThing.his?.(id)) return; useHis.setState({ more: false }); const l = talkWith(id).filter((x) => !x.event && !x.draft), last = l[l.length - 1]; if (last?.direction === 'inbound' && +new Date(last.createdAt) > since) return; // he's in the middle of something else
    const mail = m.channel === 'email', w = order ? 'I looked: it\'s on the truck, and it comes tomorrow before noon. Is somebody home?' : `I looked. ${thing} is here${price ? `, $${price.toLocaleString('en-US')}` : ''}. Should I put it away for you?`, c = S().contacts.find((x) => x.id === id)!;
    S().write(id, mail ? letter(w, c.firstName, noName(c)) : w, { channel: m.channel, by: inOffice(), ...(mail ? { subject: `Re: ${m.subject ?? 'Your question'}` } : {}) });
    waits.set(id, thing); useHis.setState((x) => ({ n: x.n + 1, done: false }));
  }, 6500 * people.pace);
}
const waits = new Map<ID, string>(); let later: ReturnType<typeof setTimeout> | undefined;
/** The same words, the way one writes an email. */
const letter = (text: string, first: string, nobody: boolean) => `Hi${nobody ? '' : ` ${first}`},\n\n${text.replace(/^Hi( [A-Z][\w'-]*)?! /, '')}\n\n${officeName()}\n${S().account.name}`;

/** The first thing somebody writes there: in the trade's own words, or about what this one sells. */
function opener(id: ID): string {
  const s = S(), c = s.contacts.find((x) => x.id === id)!, kit = kitNear(); if (!nobody(id) || s.plan.kit) return personOf(c).asks;
  if (s.products[0] && /lock ?out/i.test(s.products[0].name)) return 'Hi, I\'m locked out. Can somebody come?'; const known = kit && kit !== 'goes' ? firstWords({ id, phone: c.phone }, kit, 0)?.asks : undefined; if (known) return known;
  const p = s.products.find((x) => x.price) ?? s.products[0], thing = p?.name ? `${/(s|ing)$/i.test(p.name.split(/ of | for /)[0]) || /^(one|two|a|an|the) /i.test(p.name) ? '' : /^[aeiou]/i.test(p.name) ? 'an ' : 'a '}${p.name[0].toLowerCase()}${p.name.slice(1)}` : 'somebody';
  return kit === 'goes' ? `Hi, I need ${thing}. When can somebody come?` : `Hi, I need ${thing}. How much is it?`;
}
/** What he could write now, ready for one press: two hours when she asks for one, else one answer that fits. */
export function hisNext(): string[] {
  const { id, done } = H(); if (!id) return []; const s = S(), c = s.contacts.find((x) => x.id === id), l = talkWith(id).filter((m) => !m.event && !m.draft && m.channel !== 'call' && +new Date(m.createdAt) >= H().at - 400), last = l[l.length - 1]; if (!c) return [];
  if (!last) return [opener(id)]; if (last.direction === 'inbound') return [];
  if (waits.has(id)) return ['Yes, please']; const n = notesOf(id); if (n.offers.length > 1 && !n.answered) return n.offers.slice(0, 2).map((t) => `${spoken(t)[0].toUpperCase()}${spoken(t).slice(1)}`);
  if (done) return []; const x = hisAnswer(id, last.body); return x ? [x.replace(/\.$/, '')] : [];
}
/** What came of it, the same as after a call. */
export const asCall = (): LiveCall | undefined => { const h = H(); return h.id ? ({ id: 'his', contactId: h.id, at: h.at, way: 'in', by: 'ai', state: 'over', lines: [], did: h.did, about: '', booked: h.booked } as unknown as LiveCall) : undefined; };
