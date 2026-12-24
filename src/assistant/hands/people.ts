import { askMany, be, callIn, callOut, guest, takeOne, useLive, writes } from '@/people';
import type { Contact } from '@/types';
import { bare, fullName, look } from '../people';
import { Problem, type Command, type Ctx } from '../types';

/* The people around the business: they get asked, they answer, they call and get called. Until src/people brings commands of its own, these stand. */
const str = (v: unknown) => String(v ?? '').trim();
const CH = (v: unknown) => (/whats/i.test(str(v)) ? 'whatsapp' : /mail/i.test(str(v)) ? 'email' : 'sms') as 'whatsapp' | 'email' | 'sms';
/** The ones who can be asked: the ones he names, the ones with that word on them, else whoever writes with us lately. */
function crowd(c: Ctx, who: string, but = ''): Contact[] {
  const s = c.store(), all = s.contacts.filter((x) => !x.dnd && x.phone && fullName(x) !== but), names = who.split(/,| and /).map(bare).filter(Boolean).map((n) => look(n, all)).filter((r) => r.hit && r.sure).map((r) => r.hit!);
  if (names.length > 1) return [...new Set(names)].slice(0, 8); const w = who.toLowerCase().split(/\W+/).filter((x) => x.length > 3), of = all.filter((x) => w.some((y) => [...x.tags, x.source].join(' ').toLowerCase().includes(y.replace(/s$/, '')))); return (of.length >= 3 ? of : all).slice(0, 8);
}
export const commands: Command[] = [
  { name: 'crowd.ask', does: 'asks up to eight people at the same time by text, and they answer one after the other, each like himself. When somebody cancels, is sick or doesn\'t come and the place has to be filled', needs: { words: 'the text, short, with {first} for the name, the day, the hour and the place', 'who?': 'which people, or their names', 'not?': 'who can\'t come', 'channel?': '' }, screen: '/conversations',
    run(a, c) { const l = crowd(c, str(a.who), str(a.not)); if (!l.length) throw new Problem("There's nobody here to ask."); askMany(l.map((x) => x.id), str(a.words), CH(a.channel)); return { did: `asked ${l.length} at once: ${l.map((x) => x.firstName || x.lastName).join(', ')}. The answers come in now, he can press the one he wants` }; } },
  { name: 'crowd.pick', does: 'takes one of the people who were asked, the others hear that it\'s filled', needs: { who: 'the name, or "the first who said yes"' }, looks: false,
    run(a, c) { const q = useLive.getState().crowd; if (!q) throw new Problem('Nobody was asked yet.'); const yes = q.ids.filter((id) => q.said[id] === 'yes'), s = c.store(), n = bare(str(a.who)).toLowerCase(), id = q.ids.find((x) => { const p = s.contacts.find((y) => y.id === x); return p && n && (p.firstName.toLowerCase() === n || p.lastName.toLowerCase() === n || fullName(p).toLowerCase() === n); }) || (/first|yes|any/i.test(str(a.who)) ? yes[0] : undefined); if (!id) throw new Problem(yes.length ? `Which one? ${yes.map((x) => s.contacts.find((y) => y.id === x)?.firstName).join(' or ')} said yes.` : 'Nobody said yes yet. One moment.'); takeOne(id); const p = s.contacts.find((x) => x.id === id)!; return { did: `${fullName(p)} takes it, and the others heard that it's filled` }; } },
  { name: 'customer.be', does: 'gives him the phone of a customer or a worker, so he writes himself and sees what happens in the office. "Be the one who cancels"', needs: { who: 'whose phone', 'words?': 'only when he already said what to write' }, screen: '/conversations',
    async run(a, c) { const p = c.make(str(a.who)); be(p.id, 'texts'); if (str(a.words)) { await writes(p.id, str(a.words), { at_once: true }); return { did: `${fullName(p)} wrote: "${str(a.words)}"` }; } return { did: `the phone on the screen is ${fullName(p)}'s now, and he writes on it himself` }; } },
  { name: 'customer.me', does: 'makes him a customer with his own first name, so texts come to him on the phone on the screen. Never ask for his number', needs: { name: 'his first name', 'words?': 'the first text to him' }, screen: '/conversations',
    run(a, c) { const n = str(a.name).split(' ')[0]; if (!n) throw new Problem("What's your first name?"); const p = guest(n); if (str(a.words)) c.store().write(p.id, str(a.words), { channel: 'sms' }); return { did: `${n} is a customer now, and the phone on the screen is his${str(a.words) ? `. The text went to him: "${str(a.words)}"` : ''}` }; } },
  { name: 'phone.call', does: 'calls somebody, and that person picks up and talks with HIM, not with the voice. "Call Moshe and ask if he\'s coming"', needs: { who: 'name', 'about?': 'what it\'s about, short' },
    async run(a, c) { const p = c.make(str(a.who)); void callOut(p.id, { by: 'you', about: str(a.about) || undefined }); return { did: `it's ringing at ${fullName(p)}, he talks himself now` }; } },
  { name: 'phone.comes-in', does: 'a customer calls in, and the phone AI of the business picks up and talks with him. To show how the AI answers the phone', needs: { who: 'name', why: 'what the customer wants, in his own words', 'nobody?': 'yes, when nobody should pick up' },
    async run(a, c) { const p = c.make(str(a.who)); void callIn(p.id, { why: str(a.why) || undefined, answered: /yes|true/i.test(str(a.nobody)) ? 'nobody' : 'ai' }); return { did: `${fullName(p)} is calling${/yes|true/i.test(str(a.nobody)) ? ', and nobody picks up' : ', the phone AI picks up'}` }; } },
];
