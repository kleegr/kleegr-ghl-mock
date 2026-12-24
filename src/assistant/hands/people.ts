import { askMany, takeOne, useCall, useLive } from '@/people';
import type { Contact } from '@/types';
import { watch } from '@/modules/watch';
import { rows } from '@/modules/special/acts';
import { useStore } from '@/store/useStore';
import { crowdAnswers } from '@/store/watch';
import { Hand } from '../hand';
import { bare, fullName, look } from '../people';
import { orders } from '../ready';
import { Problem, type Command, type Ctx } from '../types';

/* The people around the business: they get asked, they answer, they call and get called. */
const str = (v: unknown) => String(v ?? '').trim();
const CH = (v: unknown) => (/whats/i.test(str(v)) ? 'whatsapp' : /mail/i.test(str(v)) ? 'email' : 'sms') as 'whatsapp' | 'email' | 'sms';
/** The ones who can be asked: the ones he names, the ones with that word on them, else whoever writes with us lately. */
function crowd(c: Ctx, who: string): Contact[] {
  const s = c.store(), all = s.contacts.filter((x) => !x.dnd && x.phone), names = who.split(/,| and /).map(bare).filter(Boolean).map((n) => look(n, all)).filter((r) => r.hit && r.sure).map((r) => r.hit!);
  if (names.length > 1) return [...new Set(names)].slice(0, 8); const w = who.toLowerCase().split(/\W+/).filter((x) => x.length > 3), of = all.filter((x) => w.some((y) => [...x.tags, x.source].join(' ').toLowerCase().includes(y.replace(/s$/, '')))); const works = all.filter((x) => x.tags.some((t) => /^(worker|crew|driver|helper)s?$/i.test(t))); return (of.length >= 3 ? of : works.length >= 3 ? works : all).slice(0, 8);
}
const when = (s: ReturnType<Ctx['store']>, id: string) => { const v = s.conversations.filter((x) => x.contactId === id).map((x) => x.id), m = s.messages.filter((x) => v.includes(x.conversationId) && x.direction === 'inbound').pop(); return m ? +new Date(m.createdAt) : Infinity; };
/** Who was asked last, so it's still there when the phones are gone. */
let last = useLive.getState().crowd;
useLive.subscribe((x) => { if (x.crowd) last = x.crowd; });
/** A rule asked several at once: a moment after the text that set it off, their phones stand on the screen, each one answering for himself. The side by side view shows them by itself. */
useStore.subscribe((s, was) => {
  if (s.visitor !== was.visitor) last = null;
  const c = s.crowds[0]; if (s.crowds === was.crowds || !c || c.taken || was.crowds.some((x) => x.id === c.id) || s.demoRevision !== was.demoRevision) return;
  const row = c.rowRef && rows('orders').find((o) => o.id === c.rowRef!.rowId); last = { ids: c.asked, words: c.text, channel: 'sms', said: {}, order: row ? String(row.Order) : undefined, rule: c.id }; const mine = last;
  setTimeout(() => { if (location.pathname === '/watch' || last !== mine || useCall.getState().call) return; Hand.rest(); useLive.setState({ crowd: mine }); }, 1900);
});
export const forgetPeople = () => { last = null; useLive.setState({ crowd: null }); useLive.getState().hide(); };

export const commands: Command[] = [
  { name: 'crowd.ask', does: 'asks up to eight people at the same time by text, and they answer one after the other, each like himself. When somebody cancels or doesn\'t come and the place has to be filled. (Orders with shifts have shift.off and shift.ask for that)', needs: { words: 'the text, short, with {first} for the name, the day, the hour and the place', 'who?': 'which people, or their names', 'channel?': '' },
    run(a, c) { const l = crowd(c, str(a.who)); if (!l.length) throw new Problem("There's nobody here to ask."); askMany(l.map((x) => x.id), str(a.words), CH(a.channel), 'Who can?'); return { did: `asked ${l.length} at once: ${l.map((x) => x.firstName || x.lastName).join(', ')}. The answers come in now, he can press the one he wants` }; } },
  { name: 'crowd.pick', does: 'takes one of the people who were asked and said yes, the others hear that it\'s filled. "Take the first one"', needs: { who: 'the name, or "the first who said yes"' },
    run(a, c) {
      const s = c.store(), full = (id: string) => { const p = s.contacts.find((x) => x.id === id); return p ? fullName(p) : ''; }, q = useLive.getState().crowd || last; if (!q) throw new Problem('Nobody was asked yet.');
      const rule = q.rule && s.crowds.find((x) => x.id === q.rule), yes = rule ? crowdAnswers(rule, s).filter((x) => x.answer && /\b(yes|yep|sure|ok|okay|gladly|i can|i'll be there|count me in)\b/i.test(x.answer) && !/\b(only|but|can't)\b/i.test(x.answer)).sort((x, y) => when(s, x.id) - when(s, y.id)).map((x) => x.id) : q.ids.filter((id) => q.said[id] === 'yes' && !q.got?.includes(id));
      if (q.taken || (rule && rule.taken)) throw new Problem(`${full((q.taken || (rule && rule.taken))!)} has it already.`);
      const n = bare(str(a.who)).toLowerCase(), id = q.ids.find((x) => n && [full(x), full(x).split(' ')[0]].some((y) => y.toLowerCase() === n)) || (/first|yes|any|one/i.test(str(a.who)) ? yes[0] : undefined); if (!id) throw new Problem(yes.length ? `Which one? ${yes.map((x) => full(x).split(' ')[0]).join(' or ')} said yes.` : 'Nobody said yes yet. One moment.');
      useLive.setState({ crowd: q }); takeOne(id); setTimeout(() => { const l = useLive.getState(); if (l.crowd?.taken === id) l.closeCrowd(); }, 4200); const o = q.order && orders().find((x) => x.no === q.order); return { did: `${full(id)} takes it, and the others heard that it's filled${o ? `. ${o.client}, ${o.when}: ${o.has} of ${o.asks}` : ''}` };
    } },
  { name: 'watch.open', does: 'shows side by side, live, everything that one thing sets off by itself: a text comes in, somebody signs up, a missed call, a yes to a price, a bill that gets paid. When he asks what happens then, or how much runs by itself', needs: { 'start?': 'text, signs up, missed call, yes to a price, or paid', 'who?': 'who does it', 'words?': 'what that person writes' }, screen: '/watch',
    async run(a) { const w = `${str(a.start)} ${str(a.words)}`.toLowerCase(), kind = /sign|form|website/.test(w) ? 'form.submitted' : /miss|call/.test(w) ? 'call.missed' : /yes|price|estimate|quote/.test(w) && !/text|writ/.test(str(a.start)) ? 'estimate.accepted' : /paid|pay|bill/.test(w) ? 'invoice.paid' : 'message.in', l = await watch.start({ kind, who: str(a.who) || undefined, words: str(a.words) || undefined }); if (!l.length) throw new Problem("Nothing here starts from that yet. We can make a rule for it."); return { did: `${l.length} things happened by themselves in two seconds, side by side on the screen: ${[...new Map(l.map((x) => [x.tile, x])).values()].slice(0, 4).map((x) => x.did.slice(0, 60)).join('; ')}` }; } },
  // customer.be, customer.me, phone.call and calls that come in: src/people/commands.ts
];
