/**
 * One call with the AI on the phone. The caller's words come from a script made out of the business's own
 * services, or from a person who types. Every answer of the AI comes from tryAgent, so it follows its rules.
 * finish() then does for real what was agreed: the customer, the appointment, the text, the to do, the call itself.
 */
import type { Contact, ID, VoiceAgent } from '@/types';
import { HOUR, MIN, nextOpen } from '@/data/hours';
import { baseFor, baseOf } from '@/store/ai';
import { spoken } from '@/store/base';
import type { State } from './askRead';
import { fitsWhen } from './more/mind';
import { isStreet, nameIn } from './more/talk';

/** People who aren't in any account, for a call from somebody new. */
const CALLERS: [string, string, string][] = [['Goldy', 'Pollak', '12 Cedar Court, Monsey'], ['Henry', 'Walker', '8 Ridge Road, New City'], ['Shimon', 'Lebovits', '31 Hickory Lane, Airmont'], ['Suri', 'Teitel', '5 Willow Tree Road, Wesley Hills'], ['Marta', 'Silva', '17 Elm Street, Nanuet'], ['Yides', 'Paneth', '40 Orchard Street, Spring Valley'], ['Alan', 'Brooks', '3 Lakeview Drive, Pomona'], ['Mechel', 'Ostreicher', '26 Parker Boulevard, Monsey']];
export type Why = 'service' | 'unknown' | 'angry' | 'self' | 'spam' | { words: string };
/** "Leak repair" inside a sentence; "AC tune-up" stays. */
export const low = (w: string) => (/^(somebody|someone) /i.test(w) ? 'a visit' : /^[A-Z][a-z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w);
const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w);
/** About how many seconds the words take on a phone. */
export const seconds = (lines: { text: string }[]) => Math.round(lines.reduce((t, l) => t + 1.2 + l.text.length * 0.062, 0));

/** Recordings and people who want to sell something. */
const SPAM = ['This is an important message about your business listing on the internet. Press one to speak to an agent.', 'Hi, am I speaking to the owner? We can get you a business loan of up to $250,000 today.', 'Your vehicle warranty is about to expire. This is your final notice.', 'Hello, we help businesses like yours get on the first page of the internet. Do you have two minutes?'];
/** Is this one nobody wants to talk to? Then why. */
export const spamIn = (w: string): string | undefined => (/press (one|two|\d)|final notice|this is an important message|do not hang up|car('s)? warranty|vehicle warranty/i.test(w) ? 'A recording' : /business loan|first page|(rank|listing).{0,30}(internet|online)|we help businesses|merchant (services|account)|lower your (electric|energy|credit card) (bill|rate|fees)|solar panels? for your/i.test(w) ? 'Wanted to sell something' : undefined);
export class PhoneTalk {
  lines: { who: 'caller' | 'us'; text: string }[] = [];
  over = false; at?: number; hand = false; /** Something waits for him with his name on it. */ kept = false; private man?: ID; /** What it texted while they talked. */ texts: { id: ID; words: string }[] = []; gap?: string; /** It gave the call to somebody, by which line of the list. */ passed?: string; /** Nobody anybody wants to talk to: it hung up. */ spam?: string;
  private name = ''; private where = ''; private asking: 'name' | '' = ''; private last: { offers?: boolean; which?: boolean; first?: string } = {}; private more = 0; private want = '';
  private get: () => State; private agent: VoiceAgent; private why: Why; private who?: Contact; private person: [string, string, string]; private service?: State['products'][number];

  constructor(get: () => State, agentId: ID, why: Why = 'service', o: { who?: Contact; serviceId?: ID } = {}) {
    const s = get(); this.get = get; this.why = why; this.who = o.who; this.agent = s.voiceAgents.find((a) => a.id === agentId) ?? s.voiceAgents[0];
    const free = CALLERS.filter(([a, b]) => !s.contacts.some((c) => c.firstName === a && c.lastName === b)); this.person = (free.length ? free : CALLERS)[s.calls.length % (free.length || CALLERS.length)];
    const services = s.products.filter((p) => p.kind === 'service'); this.service = services.find((p) => p.id === o.serviceId) ?? services.find((p) => p.price > 0) ?? services[0];
    if (o.who) { this.name = `${o.who.firstName} ${o.who.lastName}`.trim(); this.where = [o.who.street, o.who.town].filter(Boolean).join(', '); }
    this.lines.push({ who: 'us', text: this.agent.greeting });
  }
  private caller() { return this.who ? this.name : `${this.person[0]} ${this.person[1]}`; }
  /** What the caller of the script says next. undefined: a person speaks for himself, or it's over. */
  next(): string | undefined {
    if (this.over || this.why === 'self') return undefined; const said = this.lines.filter((l) => l.who === 'caller').length, need = this.service ? low(this.service.name) : 'an appointment', its = this.who ? `Hi, it's ${this.name}. ` : 'Hi, ';
    if (!said && this.why === 'spam') return SPAM[this.get().spamCalls.length % SPAM.length]; if (!said) return typeof this.why === 'object' ? `${its}${this.who ? cap(this.why.words) : low(this.why.words)}${/[.?!]$/.test(this.why.words) ? '' : '.'}` : this.why === 'angry' ? `${its}I'm not happy. I waited the whole morning and nobody came.` : this.why === 'unknown' ? `${its}${this.who ? 'One' : 'one'} question. ${this.get().gaps.find((g) => !g.answer)?.q ?? 'Do you also work on public holidays?'}` : `${its}I wanted to ask about ${need}. How much is that?`;
    if (this.asking === 'name') return this.where ? `${this.caller()}.` : `${this.caller()}, ${this.person[2]}.`;
    if (this.last.first) return /address|where/.test(this.last.first) ? `${this.where || this.person[2]}.` : /name/.test(this.last.first) ? `${this.caller()}.` : /phone|number/.test(this.last.first) ? this.who?.phone ?? '845 555 0164.' : 'A neighbor told me about you.';
    const asks = this.lines[this.lines.length - 1]?.text.match(/([^.!?]+\?)$/)?.[1] ?? ''; if (/(put one aside|write that down) for you\?$/.test(asks)) return 'Yes, please.';
    if (!this.last.offers && !this.last.which && !this.at && asks && !/what can (we|i) do|anything else|need\?|what is it about|calendar|call you/i.test(asks)) return /street|address|house|building|stand|where/i.test(asks) ? `${this.where || this.person[2]}.` : /name/i.test(asks) ? `${this.caller()}.` : /since/i.test(asks) ? 'Since yesterday.' : /how many/i.test(asks) ? 'Four.' : /what car/i.test(asks) ? 'A Honda, from 2019.' : /when|day|date|by when/i.test(asks) ? 'This week, if you can.' : /^\s*(is|are|do|does|may|can)\b/i.test(asks) ? 'Yes, I looked.' : 'The usual, nothing special.';
    if (this.last.which) return `The ${need}.`;
    if (this.last.offers) return 'The first one is good.';
    if (!this.at && this.more === 0) { this.more = 2; return 'Okay. When could you see me?'; }
    if (this.at && this.more === 0) { this.more = 1; const s = this.get(), f = s.knowledge.find((k) => baseOf(k) === baseFor(s, s.voiceAgents.find((a) => a.id === this.agent.id)) && !this.lines.some((l) => l.text === k.a) && !/how much|how long|price/i.test(k.q)); if (f) return `One more thing. ${f.q}`; }
    return 'No, that\'s all. Thank you!';
  }
  /** The caller said this. Gives back what the AI answers. */
  hear(words: string): string {
    { const n = this.asking === 'name' ? undefined : nameIn(words, this.lines.map((l) => l.text).slice(1)); if (n && !this.name) this.name = n; if (!this.where && isStreet(words)) this.where = words.replace(/[.]$/, ''); }
    const s = this.get(), history = this.lines.map((l) => l.text).slice(1), us = (text: string) => { this.lines.push({ who: 'us', text }); return text; }; this.lines.push({ who: 'caller', text: words }); if (!this.want && !/^(hi|hello|hey)\b.{0,18}$/i.test(words)) this.want = words.replace(/^hi,? (it's [^.]+\. )?/i, ''); if (this.last.first && /address|where/.test(this.last.first)) this.where = words.replace(/[.]$/, '');
    const junk = this.lines.length < 4 && s.voiceAgents.find((a) => a.id === this.agent.id)?.noSpam !== false ? spamIn(words) : undefined; if (junk) { this.spam = junk; this.over = true; return us('No, thank you. Please take this number off your list. Goodbye.'); }
    if (this.asking === 'name' && (/\?\s*$/.test(words) || /^(about|for|because|it'?s about|wait|no\b|i (want|need|have))\b/i.test(words.trim()))) { const x = /\?\s*$/.test(words) ? s.tryAgent(this.agent.id, words, history) : undefined; if (!x) this.want = `${this.want}, ${words}`; return us(`${x && !x.gap && !x.offers ? x.text : x ? 'That one I don\'t know, I\'ll ask the office.' : 'Good, I wrote that down.'} And what's your name?`); }
    if (this.asking === 'name') {
      const [name, ...rest] = words.replace(/[.!]$/, '').replace(/^(it'?s|my name is|this is|i'?m)\s+/i, '').split(','); this.name = name.trim().slice(0, 40) || this.caller(); this.where = rest.join(',').trim() || this.where; this.asking = ''; const first = this.name.split(' ')[0];
      if (this.at) return us(`You're in for ${spoken(this.at)}, ${first}.${this.agent.textAfter ? ' You\'ll get a text in a minute.' : ''} Anything else?`);
      this.over = true; return us(`Thank you, ${first}. ${this.kept ? 'It waits here for you.' : this.hand ? `${this.to()} calls you back right away.` : 'I wrote it down, and you\'ll hear from us today.'}`);
    }
    if (/^(no|nope|that'?s (all|it)|bye|good ?bye|thank you|thanks)\b/i.test(words.trim()) && this.lines.length > 2) { this.over = true; return us('Thank you for calling. Have a good day!'); }
    const sms = s.agentActs.find((x) => x.agentId === this.agent.id && x.kind === 'text' && x.on && x.what.trim() && !this.texts.some((y) => y.id === x.id) && fitsWhen(x.when, words)), r0 = s.tryAgent(this.agent.id, words, history); if (sms) this.texts.push({ id: sms.id, words: sms.what });
    const r = sms ? { ...r0, text: r0.gap || r0.hand ? 'Gladly. I\'m texting it to you right now. Anything else?' : `${r0.text.replace(/ Anything else\?$/, '')} I'm texting it to you too.${r0.offers ? '' : ' Anything else?'}`, gap: undefined, hand: undefined } : r0; if (r.pass) { this.passed = r.pass; this.hand = true; this.over = true; return us(r.text); } this.last = { offers: r.offers, which: /which one do you need/i.test(r.text), first: r.text.match(/^Sure\. What's the (.+)\?$/)?.[1] };
    if (r.at) { this.at = r.at; if (!this.name) { this.asking = 'name'; return us(this.where ? 'Good. And what\'s your name?' : 'Good. What\'s your name, and the address?'); } return us(`You're in for ${spoken(r.at)}.${this.agent.textAfter ? ' You\'ll get a text in a minute.' : ''} Anything else?`); }
    if (r.hand || r.gap) { this.hand = this.hand || !!r.hand; if (r.gap) this.gap = r.gap; this.kept = this.kept || /put aside with your name|it's written down/i.test(r.text); const own = r.hand && !/^I'm (giving|passing) this/.test(r.text) ? r.text.replace(/ What is it about\?$/, '') : '', away = r.text.match(/^(\S+) isn't at the phone/)?.[1]; if (away) this.man = s.users.find((u) => u.name.split(' ')[0] === away)?.id; const angry = /angry|terrible|not happy|waited|nobody (came|called)|complain|lawyer|refund|upset|awful/i.test(words), text = r.hand ? own || (/in a minute/.test(r.text) ? 'I\'m passing this on right now.' : `${angry ? 'I hear you, and I\'m sorry. ' : 'Of course. '}I'm giving this to a person right now.`) : 'That one I don\'t know, and I don\'t want to guess. I\'ll ask the office.'; if (this.name) { this.more = 2; return us(`${text} ${this.kept || /calls you|you (get|hear)|text/i.test(own) ? '' : r.hand ? `${this.to()} calls you back.` : 'You\'ll hear today.'} Anything else?`.replace(/ {2,}/g, ' ')); } this.asking = 'name'; return us(`${text} What's your name?`); }
    return us(r.text);
  }
  private to() { return this.get().users.find((u) => u.id === (this.man ?? this.agent.passTo))?.name ?? this.get().account.owner; }
  /** The whole call at once, the way the script goes. */
  play() { for (let i = 0; i < 14 && !this.over; i++) { const w = this.next(); if (!w) break; this.hear(w); } return this; }

  /** Hung up. Now what was agreed really happens, and the call stands in the books. */
  finish(sec = seconds(this.lines)): { callId: ID; contactId: ID; summary: string; did: string[] } | undefined {
    if (this.lines.length < 2) return undefined; const s = this.get(), did: string[] = [], to = s.transfers.find((t) => t.id === this.passed), man = to && (s.users.find((u) => u.id === to.to)?.name ?? to.number);
    if (this.spam) { const x = s.addTo('spamCalls', { agentId: this.agent.id, number: `(888) 555-01${20 + (s.spamCalls.length % 70)}`, at: new Date().toISOString(), why: this.spam, seconds: Math.round(sec) }); s.spendAi('Phone', 0.02); return { callId: x.id, contactId: '', summary: `${this.spam}. It hung up after ${Math.round(sec)} seconds, and nobody was disturbed.`, did: ['Hung up', 'Wrote the number down as spam'] }; }
    const known = this.who ?? s.contacts.find((c) => `${c.firstName} ${c.lastName}`.toLowerCase() === this.name.toLowerCase()), parts = (this.name || this.caller()).split(' '), [street, town] = (this.where || '').split(',').map((x) => x.trim());
    const c = known ?? s.addContact({ firstName: parts.length > 1 ? parts.slice(0, -1).join(' ') : '', lastName: parts[parts.length - 1], email: '', phone: `(845) 555-01${40 + (s.contacts.length % 50)}`, source: 'Phone call', tags: ['new'] }); if (!known) { did.push('New customer added'); if (street) s.updateContact(c.id, { street, town }); }
    const what = this.service && this.why === 'service' ? this.service.name : s.products.filter((p) => p.kind === 'service').find((p) => low(this.want).includes(low(p.name)))?.name ?? '', cal = s.calendars.find((x) => x.id === this.agent.calendarId) ?? s.calendars[0], minutes = s.products.find((p) => p.name === what)?.minutes ?? 45;
    if (this.at) did.push(`Booked ${spoken(this.at)} on ${cal.name}`); if (this.at && this.agent.textAfter) did.push('Sent a text with the time');
    if (to) { did.push(`Passed the call on to ${man}`); s.changeIn('transfers', to.id, { used: to.used + 1 }); s.tell({ type: 'task', title: `A call for ${man}`, body: `${this.caller()}: ${this.want}`, link: '/conversations' }); } else if (this.hand || this.gap) did.push(`Put it on ${this.to().split(' ')[0]}'s list`);
    if (this.texts.length) did.push(this.texts.length === 1 ? 'Texted what was asked for' : `Sent ${this.texts.length} texts`);
    const who = `${c.firstName} ${c.lastName}`.trim(), want = (this.want || 'a question').replace(/^one question\.\s*/i, '').replace(/[.?!]+$/, ''), summary = `${who} ${what && this.why === 'service' ? `called about ${low(what)} and asked what it costs` : /\?/.test(this.want) ? `asked: ${cap(want)}?` : `called: ${cap(want)}`}${this.at ? `${/\?$/.test(this.want) && this.why !== 'service' ? '' : '.'} Booked for ${spoken(this.at)}` : ''}${this.gap ? ' It didn\'t know that one' : ''}${to ? `. Passed on to ${man}` : this.kept ? '. It waits here with the name on it' : this.hand ? '. Wants a person to call back' : ''}.`.replace(/\?\./, '?');
    const call = s.addCall({ contactId: c.id, direction: 'inbound', ai: true, answeredBy: this.agent.id, lines: this.lines, durationSec: Math.max(5, Math.round(sec)), summary, did });
    if (this.at) s.addAppointment({ calendarId: cal.id, contactId: c.id, title: what || cal.name, startTime: new Date(this.at).toISOString(), endTime: new Date(this.at + Math.min(120, Math.max(30, minutes)) * MIN).toISOString(), location: [street, town].filter(Boolean).join(', ') || undefined });
    if (this.at && this.agent.textAfter) s.write(c.id, `Hi ${c.firstName || c.lastName}, you're in for ${spoken(this.at)}: ${low(what || cal.name)}. ${s.account.name}, ${s.account.phone}`, { channel: 'sms', auto: this.agent.name });
    if (!to && (this.hand || this.gap)) { if (this.gap) s.addGap(this.gap, 'Phone call', this.agent.id); s.addTask({ title: this.kept ? `Put aside for ${who}: ${cap(want).slice(0, 70)}` : `Call ${who} back: ${cap(want).slice(0, 70)}`, dueDate: new Date(nextOpen(Date.now() + (this.hand ? 15 * MIN : HOUR))).toISOString(), assigneeId: this.man ?? this.agent.passTo, contactId: c.id, priority: this.hand ? 'high' : 'medium' }); s.tell({ type: 'task', title: this.kept ? 'Something to put aside' : this.hand ? 'Somebody wants a person' : 'The AI had no answer', body: summary, link: '/conversations' }); }
    this.texts.forEach((x) => { if (!s.write(c.id, x.words.replace(/\{first\}/g, c.firstName || c.lastName), { channel: 'sms', auto: this.agent.name })) return; const a = s.agentActs.find((y) => y.id === x.id); if (a) s.changeIn('agentActs', a.id, { used: a.used + 1 }); });
    s.spendAi('Phone', Math.max(0.05, Math.round((sec / 60) * 12) / 100)); return { callId: call.id, contactId: c.id, summary, did };
  }
}
