/** What the AI can do with the people outside: he can be one of them, call and be called. */
import { noName } from '@/utils';
import type { Channel, Contact, ID } from '@/types';
import { Problem, type Command, type Ctx } from '@/assistant/types';
import { bare, fullName } from '@/assistant/people';
import { focus } from '@/assistant/hands/screen';
import { be, guest, guestSays, talkWith, useLive, writes, type App } from './live';
import { callIn, callOut, hangUp, pickUp, talk, useCall, type Line } from './call';
import { long, takePaper, waiting } from './papers';
import { personOf } from './who';
import { newName } from './desk';
import { moodOf, named } from './moods';
import { withUs } from '@/data/answers';

const str = (v: unknown) => String(v ?? '').trim(), yes = (v: unknown) => /^(y|true|sure|ok|1)/i.test(str(v));
const CH: [RegExp, Channel, App][] = [[/whats/i, 'whatsapp', 'whatsapp'], [/mail/i, 'email', 'mail'], [/chat|site/i, 'webchat', 'chat'], [/text|sms/i, 'sms', 'texts']];
const channel = (v: unknown) => CH.find(([r]) => r.test(str(v)));
const live = () => useLive.getState(), onCall = () => { const c = useCall.getState().call; return c && c.state !== 'over' ? c : null; };
const chat = (c: Ctx, id: ID) => c.store().conversations.filter((x) => x.contactId === id && !x.group).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0];
const open = async (c: Ctx, p: Contact) => { const v = chat(c, p.id); if (v) await focus(c, 'conversation', v.id, { text: fullName(p) }); };

/** Somebody new has no talk yet: the moment there is one (his call wrote it), it stands open beside the call. */
const openLater = (c: Ctx, p: Contact) => { if (chat(c, p.id)) return; let n = 0; const t = setInterval(() => { const mine = useCall.getState().call?.contactId === p.id; if (chat(c, p.id) && mine) { clearInterval(t); void open(c, p); } else if (!mine || ++n > 200) clearInterval(t); }, 500); };
/** Somebody nobody knows yet: he says his name along the way. */
/** Somebody new writes: he has a name, that stands on top of what he sends. */
const newWriter = (c: Ctx): Contact => { const [firstName, ...rest] = newName().split(' '); return c.store().addContact({ firstName, lastName: rest.join(' '), email: '', phone: `(845) 555-01${String(10 + (c.store().contacts.length % 89)).padStart(2, '0')}`, source: 'Text', tags: ['new'] }); };
const newCaller = (c: Ctx): Contact => c.store().addContact({ firstName: 'New caller', lastName: '', email: '', phone: `(845) 555-01${String(10 + (c.store().contacts.length % 89)).padStart(2, '0')}`, source: 'Phone call', tags: ['new'] });

export const commands: Command[] = [
  { name: 'crowd.close', does: 'puts the list of the people who were asked away', looks: true, run() { live().closeCrowd(); return { did: 'the list is away' }; } },

  { name: 'paper.put-in', does: 'somebody sent a picture of his new card or insurance paper: puts the new date into his records. Only when he says yes to it, and only when a picture came', needs: { 'who?': 'whose card, when more than one is waiting' },
    run(a, c) { const l = waiting(str(a.who) ? c.find(str(a.who)).id : undefined), m = l[0]; if (!m?.paper) throw new Problem('Nobody sent a new card or paper that waits.'); if (l.length > 1 && !str(a.who)) throw new Problem(`${l.length} are waiting: ${l.map((x) => x.paper!.name).join(', ')}. Which one?`); const p = m.paper; takePaper(m.id); return { did: `${p.name}'s ${p.thing.toLowerCase()} is good until ${long(p.until)} now` }; } },

  // ── he's the customer ──
  { name: 'customer.be', does: 'makes him one of his customers or workers: from now on HE is that person, answers as that person with his finger or his voice, and sees what happens in the office. "Be the one who cancels"', needs: { who: 'who he wants to be', 'words?': 'only when he already said what to write', 'channel?': 'text, whatsapp or email' }, screen: '/conversations',
    async run(a, c) { const x = channel(a.channel), w = str(a.words); if (!str(a.who)) throw new Problem('Who do you want to be?'); const p = c.make(str(a.who)); be(p.id, x?.[2] ?? 'texts'); await open(c, p); if (w) { await writes(p.id, w, { at_once: true, channel: x?.[1] }); return { did: `${fullName(p)} wrote: "${w}"`, point: { text: w.slice(0, 60) } }; } return { did: `he's ${fullName(p)} now: nobody answers for ${fullName(p)}, he writes himself, in the talk that's open` }; } },
  { name: 'customer.me', does: 'makes him a customer with his own first name: texts, emails and WhatsApp to him stand in his talk in Kleegr, and he answers there. Never ask for his number', needs: { name: 'his first name', 'words?': 'the first text to him, from the business', 'channel?': 'text, whatsapp or email' }, screen: '/conversations',
    async run(a, c) { const n = bare(str(a.name)).split(' ')[0], x = channel(a.channel), w = str(a.words); if (!n) throw new Problem('What\'s your first name?'); const p = guest(n); if (x) be(p.id, x[2]); if (w) c.store().write(p.id, w, { channel: x?.[1] ?? 'sms' }); await open(c, p); return { did: `${p.firstName} is a customer now, with a made-up number${w ? `. It went to him: "${w}"` : ''}` }; } },
  { name: 'customer.says', does: 'he\'s the customer now (customer.be, customer.me) and says out loud what he\'d write: sends his words as that customer', needs: { words: 'exactly his words' }, screen: '/conversations',
    async run(a, c) { const id = live().mine, w = str(a.words); if (!id) throw new Problem('He isn\'t a customer yet. Who does he want to be?'); if (!w) throw new Problem('What do you want to write?'); const p = c.store().contacts.find((x) => x.id === id)!; await guestSays(w); await open(c, p); return { did: `${fullName(p)} wrote: "${w}"`, point: { text: w.slice(0, 60) } }; } },
  { name: 'message.comes-in', does: 'a customer writes: one sees that he\'s writing, it lands in the inbox, and whatever is set for it starts by itself', needs: { 'who?': 'name, nothing = somebody new', 'words?': 'what the customer writes, short, in the customer\'s own way', 'channel?': 'text, whatsapp, email, website chat' }, screen: '/conversations',
    async run(a, c) { const p = str(a.who) ? c.make(str(a.who)) : newWriter(c), w = str(a.words) || personOf(p).asks, x = channel(a.channel); live().show(p.id, x?.[2]); await writes(p.id, w, { channel: x?.[1] }); await open(c, p); return { did: `${fullName(p)} wrote${x ? ` by ${x[1] === 'sms' ? 'text' : x[1]}` : ''}: "${w}"`, point: { text: w.slice(0, 60) } }; } },
  { name: 'customer.phone', does: 'shows the talk with a customer in the corner, whatever page is open, or puts it away', needs: { 'who?': 'name', 'away?': 'yes puts it away' }, looks: true,
    run(a, c) { if (yes(a.away) || !str(a.who)) { live().hide(); return { did: 'the talk is away' }; } const p = c.find(str(a.who)), l = talkWith(p.id).filter((m) => m.channel !== 'call').slice(-1)[0]; live().show(p.id); return { did: `the talk with ${fullName(p)} is on the screen${l ? `, the last thing in it: "${l.body.slice(0, 90)}"` : ''}` }; } },

  // ── the phone ──
  { name: 'phone.call', does: 'calls somebody: it rings, that person picks up, "Hi, how are you?", and the VISITOR talks, not you. With talks: "ai" the business\'s own phone AI makes the call and he watches it. Stay quiet until it\'s over', needs: { who: 'name', 'about?': 'what it\'s about, one sentence', 'talks?': 'visitor, or ai' }, screen: '/conversations',
    async run(a, c) { const p = c.find(str(a.who)), ai = /\bai\b|robot|agent|itself/i.test(str(a.talks)); if (onCall()) throw new Problem('There\'s a call on right now. Hang up first?', { name: 'phone.hang-up', args: {} }); await open(c, p); void callOut(p.id, { by: ai ? 'ai' : 'you', about: str(a.about) || undefined }); return { did: `it's ringing at ${fullName(p)}. ${ai ? 'The phone AI talks, every word shows' : 'He talks himself now'}` }; } },
  { name: 'phone.say', does: 'says something on the call that\'s on, when he tells you what to say', needs: { words: 'exactly what to say' }, looks: true, run(a) { const k = onCall(); if (!k) throw new Problem('Nobody is on the phone.'); void talk(str(a.words)); return { did: `said it: "${str(a.words)}"` }; } },
  { name: 'phone.pick-up', does: 'picks up the phone that\'s ringing, he talks to the customer himself', run() { const k = onCall(); if (!k || k.state !== 'rings') throw new Problem('Nothing is ringing.'); void pickUp(); return { did: 'picked up, he talks now' }; } },
  { name: 'phone.hang-up', does: 'ends the call', run() { if (!onCall()) throw new Problem('Nobody is on the phone.'); hangUp(); const l = useCall.getState().last; return { did: `the call is over${l ? `: ${l.summary}` : ''}` }; } },
  { name: 'call.again', does: 'a call once more, with another kind of customer, and he listens how the phone AI handles it: angry, in a hurry, haggles over the price, an older one who isn\'t sure, wants a real person, wrong number, another language, talks too much, cancels, calls at night. "Again, but angry", "now a hard one", "do it again". plays himself: only when HE wants to be that customer', needs: { 'how?': 'what kind, in his words: angry, in a hurry. Nothing = the same once more', 'who?': 'a customer by name, nothing = the same one', 'plays?': 'himself, only when he wants to talk himself' }, screen: '/conversations',
    async run(a, c) {
      const was = useCall.getState().last, how = str(a.how), mood = moodOf(how); if (how && !mood && !/same|again|once more/i.test(how)) throw new Problem('What kind of customer? Angry, in a hurry, or one who only asks about the price?'); if (onCall()) hangUp();
      if (/himself|\bhe\b|\bme\b/i.test(str(a.plays)) || (!mood && was?.guest && !str(a.who))) { const p = (was?.guest && c.store().contacts.find((x) => x.id === was.contactId)) || guest('You'); void callIn(p.id, { guest: true, answered: 'ai' }); return { did: `he calls his business again, the phone AI picks up, and he talks${mood ? `, as ${named[mood]}` : ''}` }; }
      const old = was && !was.guest ? c.store().contacts.find((x) => x.id === was.contactId) : undefined, known = mood && /angry|cancels/.test(mood) ? c.store().contacts.find((x) => x.lastName && x.phone && !x.dnd && !withUs(x.tags) && x.id !== was?.contactId) : undefined, p = str(a.who) ? c.make(str(a.who)) : (old && !(mood && /angry|cancels/.test(mood) && noName(old)) ? old : undefined) ?? known ?? newCaller(c);
      await open(c, p); void callIn(p.id, { answered: 'ai', mood, why: mood ? undefined : was?.why }); openLater(c, p); return { did: `${mood ? `${named[mood][0].toUpperCase()}${named[mood].slice(1)} calls` : 'The same call again'}, ${noName(p) ? 'somebody new' : fullName(p)}. The phone AI picks up, he only listens` };
    } },
  { name: 'call.comes-in', does: 'a customer calls the business. answered ai: his own phone AI picks up in the business\'s name and books or takes the message. nobody: a missed call, a voicemail, and the text that goes out by itself. visitor: it rings and HE picks up. himself: the visitor is the one who calls in and talks to the phone AI', needs: { 'who?': 'name of the customer, nothing = somebody new', 'how?': 'only when he wants a special kind of customer: angry, in a hurry, haggles, older, wants a person, wrong number', why: 'what the customer wants, one or two sentences in his own words', answered: 'ai, nobody, visitor or himself', 'talk?': 'only when the call has to go a certain way: 4 to 8 short lines, "Caller: ..." and "AI: ...", with / between', 'first?': 'the visitor\'s first name, for himself' }, screen: '/conversations',
    async run(a, c) {
      if (onCall()) throw new Problem('There\'s a call on right now.'); const by = str(a.answered).toLowerCase(), why = str(a.why ?? a.about) || undefined;
      if (/himself|calls in/.test(by)) { const p = str(a.first) ? guest(bare(str(a.first))) : live().mine ? c.store().contacts.find((x) => x.id === live().mine)! : str(a.who) ? c.make(str(a.who)) : guest('You'); be(p.id, 'texts'); void callIn(p.id, { guest: true, answered: 'ai' }); return { did: `${noName(p) ? 'he' : fullName(p)} calls the business, the phone AI picks up, and he talks to it himself` }; }
      const p = str(a.who) ? c.make(str(a.who)) : newCaller(c), how = /nobody|no ?one|missed|not/.test(by) ? 'nobody' as const : /visitor|\bhe\b|\bme\b/.test(by) ? 'you' as const : 'ai' as const, lines: Line[] = str(a.talk).split(/\s*\/\s*/).filter(Boolean).map((x) => ({ who: /^(ai|us|office|phone)/i.test(x) ? 'us' as const : 'caller' as const, text: x.replace(/^[^:]{1,20}:\s*/, '') })).filter((x) => x.text);
      await open(c, p); void callIn(p.id, { why, mood: how === 'ai' ? moodOf(str(a.how)) : undefined, answered: how, lines: how === 'ai' && lines.length > 2 ? lines : undefined }); openLater(c, p); return { did: `${fullName(p)} is calling${why ? ` about "${why}"` : ''}. ${how === 'nobody' ? 'Nobody picks up: a voicemail, and then the text that goes out by itself' : how === 'you' ? 'It rings, and he picks up himself' : 'The phone AI picks up, every word shows'}` };
    } },
];
