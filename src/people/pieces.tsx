/** Messages and calls, cut into pieces: one talk, one call, one voicemail, one Status. Lane 8 owns these. Each is 400 wide and just as high as the others: nothing jumps when one turns into the next. */
import type { Channel, Message } from '@/types';
import type { Args, Kit, Piece } from '@/canvas/types';
import { last } from '@/canvas/list';
import { canvas, useCanvas } from '@/canvas/state';
import { useStore } from '@/store/useStore';
import { HIGH } from './BigCall';
import { BigTalk } from './BigTalk';
import { plays, useHis } from './his';
import { MyTalk } from './MyTalk';
import { BigAsked, BigInbox, BigVoicemail, CallPiece, Missed, newCaller, Talk } from './BigMore';
import { useCall } from './call';
import { useLive } from './live';
import { one } from '@/one';

const str = (v: unknown) => String(v ?? '').trim(), size = { wide: 400, high: HIGH };
/** The words that go out: they stand ready in the box, he presses Send or the AI does. */
const draft = (a: Args) => str(a.draft ?? a.words ?? a.text) || undefined;
const isVoice = (a: Args) => /^(y|t)/i.test(str(a.voice)) || /voice/i.test(str(a.channel));
const channelOf = (a: Args): Channel => (/whats/i.test(str(a.channel)) || isVoice(a) ? 'whatsapp' : /mail/i.test(str(a.channel)) ? 'email' : 'sms');
/** Whose WhatsApp it is when nobody is named: the last one who wrote there, a voice note first when that's what it's about. */
function onWhatsapp(a: Args, k: Kit, voice = false) {
  if (str(a.who)) return k.person(a.who); const l = k.s.messages.filter((m) => m.channel === 'whatsapp' && m.direction === 'inbound' && !m.from && (!voice || m.voice)).sort((x, y) => +new Date(y.createdAt) - +new Date(x.createdAt)), talk = l.length ? k.s.conversations.find((c) => c.id === l[0].conversationId && !c.group) : undefined; return k.person(talk?.contactId);
}
/** Whose email: one that waits for an answer and says something. */
function mailFrom(k: Kit): string | undefined {
  const last = new Map<string, Message>(); k.s.messages.forEach((m) => { if (m.channel === 'email' && !m.draft && !m.auto && !(last.get(m.conversationId)?.createdAt! > m.createdAt)) last.set(m.conversationId, m); });
  const l = [...last.values()].filter((m) => m.direction === 'inbound').sort((x, y) => +new Date(y.createdAt) - +new Date(x.createdAt)), good = l.find((m) => /\?/.test(m.body) && m.body.split(' ').length > 7) ?? l.find((m) => m.body.split(' ').length > 9) ?? l[0]; return k.s.conversations.find((x) => x.id === good?.conversationId)?.contactId;
}
/** Nobody is named and nobody was talked about yet: somebody who wrote us and waits for an answer, the ones who ask something first. */
function waits(k: Kit): string | undefined {
  const l = k.s.conversations.filter((t) => !t.group && t.channel !== 'email').map((t) => ({ t, m: k.s.messages.filter((m) => m.conversationId === t.id && !m.draft && !m.event && !m.auto && m.channel !== 'email').sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0] })).filter((x) => x.m?.direction === 'inbound' && x.m.body.split(' ').length > 3 && !/^(ok|okay|thanks?|great|good|perfect|see you|got it)\b/i.test(x.m.body) && !x.m.callId && !x.m.voice).sort((a, b) => +new Date(b.m.createdAt) - +new Date(a.m.createdAt));
  return (l.find((x) => /\?/.test(x.m.body)) ?? l[0])?.t.contactId;
}
export const pieces: Piece[] = [
  { name: 'call', shows: 'the phone. Nobody on it: his own office with a green button, he presses it and is the customer who calls. Somebody on it: who, what it\'s about and what\'s done already, while they talk', at: '/phone', ...size, head: '[data-tour="phone.about"]',
    draw: (a) => <CallPiece who={str(a.who) || undefined} soon={!!(a.answered || a.about || a.talks || a.why)} go={(piece, args) => void canvas.show(piece, args).catch(() => undefined)} />, try: 'press Call and talk as a customer, or Hang up', for: ['call.*', 'phone.*'], next: ['day', 'talk', 'voicemail', 'call.missed'] },
  { name: 'call.missed', shows: 'the phone rings and nobody picks up: a second later the text is out by itself, and the customer answers', needs: { 'who?': 'who calls, nothing = somebody new', 'why?': 'what about, in the customer\'s words' }, at: '/phone', ...size, ready: (a, k) => { if (str(a.who)) k.person(a.who); else last.who = newCaller().id; },
    draw: (a, k) => <Missed contact={k.person(a.who)} why={str(a.why) || undefined} />, try: 'press Decline, or let it ring', next: ['talk', 'call', 'voicemail', 'rule'] },
  { name: 'voicemail', shows: 'a voicemail, written down word for word', needs: { 'who?': 'who left it' }, at: '/phone', ...size, ready: (a, k) => { const l = k.s.calls.filter((c) => c.voicemailTranscript), w = str(a.who) ? k.person(a.who).id : ''; k.person((l.find((c) => c.contactId === w) ?? l[0])?.contactId ?? w); },
    draw: (a) => <BigVoicemail who={str(a.who)} />, try: 'press the play button, the words write themselves', next: ['call', 'talk', 'call.missed'] },
  { name: 'talk', shows: 'the texts with one customer, and the answer as it comes', needs: { 'who?': 'the customer', 'words?': 'a text that stands ready to send', 'channel?': 'text, whatsapp or email' }, at: '/conversations', ...size, ready: (a, k) => { const w = !str(a.who) && !last.who ? waits(k) : undefined; k.person(str(a.who) || w); return w ? { ...a, waits: 'yes' } : undefined; },
    draw: (a, k) => <Talk contact={k.person(a.who)} channel={str(a.channel) || undefined} words={draft(a)} waits={!!a.waits} />, try: 'press Send, or write something: the customer answers', for: ['message.*', 'customer.*', 'paper.put-in'], next: ['deal.card', 'deal.board', 'day', 'paper.sign', 'call'] },
  { name: 'talk.me', label: 'Conversations', shows: 'HE is the customer: he writes to his own business by text, WhatsApp, email or a voice note, the answer comes in two seconds, it goes on until the hour is in the calendar, and what came of it stands under it', needs: { 'channel?': 'text, whatsapp or email', 'voice?': 'yes = what he says goes as a voice note', 'words?': 'his first words, only when he said them already', 'who?': 'only when he wants to be somebody who is there already' }, at: '/conversations', ...size,
    ready: (a, k) => { const h = useHis.getState(), going = h.id && useLive.getState().mine === h.id && !a.again; last.who = plays(str(a.who) ? k.person(a.who).id : going ? h.id! : undefined, going && !str(a.channel) && !a.voice ? h.channel : channelOf(a), going && !str(a.channel) && !a.voice ? h.voice : isVoice(a)); },
    draw: (a) => <MyTalk words={draft(a)} go={(piece, args) => void canvas.show(piece, args).catch(() => undefined)} />, try: 'press Send, or write or say what a customer would', for: ['customer.me', 'customer.be', 'customer.says', 'customer.writes'], next: ['day', 'deal.card', 'call', 'inbox'] },
  { name: 'whatsapp', shows: 'the WhatsApp with one customer, inside Kleegr', needs: { 'who?': 'the customer', 'words?': 'a message that stands ready to send' }, at: '/conversations?channel=whatsapp', ...size, ready: (a, k) => { onWhatsapp(a, k); },
    draw: (a, k) => <BigTalk contact={k.person(a.who)} wa words={draft(a)} />, try: 'press the customer\'s message, it gets a heart. Or press Send', for: ['whatsapp.*'], next: ['talk', 'status.write', 'whatsapp.voice'] },
  { name: 'whatsapp.voice', shows: 'a voice note a customer sent on WhatsApp, written down', needs: { 'who?': 'the customer' }, at: '/conversations?channel=whatsapp', ...size, ready: (a, k) => { onWhatsapp(a, k, true); },
    draw: (a, k) => <BigTalk contact={k.person(a.who)} wa voice />, try: 'press the play button, the words write themselves', next: ['whatsapp', 'status.write', 'talk'] },
  { name: 'email', shows: 'one email of a customer, and the answer to it', needs: { 'who?': 'the customer', 'words?': 'the answer that stands ready to send' }, at: '/conversations?channel=email', ...size, ready: (a, k) => { k.person(str(a.who) || mailFrom(k)); },
    draw: (a, k) => <Talk contact={k.person(a.who)} channel="email" words={draft(a)} />, try: 'press Send, or Answer and write one', for: ['email.*'], next: ['talk', 'inbox'] },
  { name: 'inbox', shows: 'who waits for an answer: texts, WhatsApp and email in one list', at: '/conversations', ...size,
    draw: () => <BigInbox open={(who, channel) => void canvas.show(channel === 'whatsapp' ? 'whatsapp' : channel === 'email' ? 'email' : 'talk', { who })} />, try: 'press a name, the talk opens', for: ['message.waiting'], next: ['talk', 'whatsapp', 'email'] },
  { name: 'asked', shows: 'eight people asked at once, and their answers coming in one after the other', at: '/conversations', ...size,
    draw: () => <BigAsked />, try: 'press one who can, that\'s the one', for: ['crowd.ask', 'crowd.pick', 'crowd.close', 'shift.ask'], next: ['talk', 'deal.board'] },
];
const on = () => { const c = useCanvas.getState(); return c.on && !c.whole ? c : null; }, big = () => on()?.stands.find((x) => x.where === 'big');
/** Somebody calls, or is called: that's what one sees, whoever started it. */
useCall.subscribe((s, was) => { if (!one /* the one page: the call has its own window, and the page behind it stays where he is */ && s.call && s.call.id !== was.call?.id && s.call.id !== 'day_tour' /* the tour rings over the inbox, and stays there */ && on() && !/^call/.test(big()?.name ?? '')) void canvas.show('call', { who: s.call.contactId, answered: s.call.by }).catch(() => undefined); });
/** A command opened somebody else's talk (somebody new writes): the piece goes along. */
useLive.subscribe((s, was) => { if (!s.asked || s.asked === was.asked || useCall.getState().call) return; const b = big(), id = s.asked.id; if (!b || !/^(talk|whatsapp|email)$/.test(b.name) || b.args.who === id || useStore.getState().contacts.find((c) => c.id === id) === undefined) return; void canvas.show(b.name, { ...b.args, who: id, words: undefined }).catch(() => undefined); });
