import { askMany, takeOne, useLive, writes } from '@/people';
import type { Contact } from '@/types';
import { watch } from '@/modules/watch';
import { offTheOrder, setSeat } from '@/store/industry';
import { bare, fullName, look } from '../people';
import { alike } from '../mind';
import { fits, orders } from '../ready';
import { Problem, type Command, type Ctx } from '../types';

/* The people around the business: they get asked, they answer, they call and get called. */
const str = (v: unknown) => String(v ?? '').trim();
const CH = (v: unknown) => (/whats/i.test(str(v)) ? 'whatsapp' : /mail/i.test(str(v)) ? 'email' : 'sms') as 'whatsapp' | 'email' | 'sms';
/** The ones who can be asked: the ones he names, the ones with that word on them, else whoever writes with us lately. */
function crowd(c: Ctx, who: string, but = ''): Contact[] {
  const s = c.store(), all = s.contacts.filter((x) => !x.dnd && x.phone && fullName(x) !== but), names = who.split(/,| and /).map(bare).filter(Boolean).map((n) => look(n, all)).filter((r) => r.hit && r.sure).map((r) => r.hit!);
  if (names.length > 1) return [...new Set(names)].slice(0, 8); const w = who.toLowerCase().split(/\W+/).filter((x) => x.length > 3), of = all.filter((x) => w.some((y) => [...x.tags, x.source].join(' ').toLowerCase().includes(y.replace(/s$/, '')))); const works = all.filter((x) => x.tags.some((t) => /^(worker|crew|driver|helper)s?$/i.test(t))); return (of.length >= 3 ? of : works.length >= 3 ? works : all).slice(0, 8);
}
/** The place that's open right now, the order the last ones were asked for, and who they were. */
let open_: { no: string; out: string } | null = null, asked = '', last = useLive.getState().crowd;
useLive.subscribe((x) => { if (x.crowd) last = x.crowd; });
export const forgetPeople = () => { open_ = null; asked = ''; last = null; useLive.setState({ crowd: null }); useLive.getState().hide(); };

export const commands: Command[] = [
  { name: 'worker.out', does: 'one of his people can\'t come or doesn\'t show up: he writes it himself, comes off the order, and the place stands open. The first step of "one doesn\'t come", then crowd.ask', needs: { 'who?': 'who, one who stands on a coming order', 'words?': 'what he writes: my back, I can\'t today', 'order?': 'its number' }, screen: () => (orders().length ? '/special' : '/conversations'),
    async run(a, c) {
      const l = orders(), n = str(a.who), o = l.find((x) => x.no === str(a.order)) || l.find((x) => n && x.names.some((y) => alike(y, n))) || l.find((x) => x.asks > 1 && new RegExp(x.when.split(' ')[0], 'i').test(`${str(a.words)} ${str(a.order)}`)) || l.filter((x) => x.day > new Date().toLocaleDateString('en-CA')).sort((x, y) => y.has - x.has)[0] || l[0], i = o ? Math.max(0, o.names.findIndex((y) => n && alike(y, n))) : -1, p = o && o.ids[i] ? c.store().contacts.find((x) => x.id === o.ids[i])! : c.make(n || 'one of his people'), words = str(a.words) || "My back, I can't come. Sorry";
      await writes(p.id, words, { at_once: true }); if (!o) return { did: `${fullName(p)} wrote: "${words}"` }; const r = offTheOrder(o.no, p.id); open_ = { no: o.no, out: fullName(p) }; return { did: `${fullName(p)} wrote: "${words}". Order ${o.no}, ${o.client}, ${o.when}, has ${r?.has ?? o.has - 1} of ${r?.asks ?? o.asks} now`, point: { text: o.no } };
    } },
  { name: 'crowd.ask', does: 'asks up to eight people at the same time by text, and they answer one after the other, each like himself. When somebody cancels, is sick or doesn\'t come and the place has to be filled', needs: { words: 'the text, short, with {first} for the name, the day, the hour and the place', 'order?': 'the number of the order with the open place, then only the ones who fit are asked', 'who?': 'which people, or their names', 'channel?': '' },
    run(a, c) { const no = str(a.order).replace(/\D/g, '') || open_?.no || '', f = no ? fits(no).slice(0, 8) : [], s = c.store(), fit = f.map((x) => s.contacts.find((y) => y.id === x.contactId)!).filter(Boolean), l = (fit.length ? [...fit, ...(fit.length < 5 ? crowd(c, 'worker', open_?.out).filter((x) => !fit.includes(x) && !orders().find((o) => o.no === no)?.ids.includes(x.id)) : [])] : crowd(c, str(a.who), open_?.out)).slice(0, 8); if (!l.length) throw new Problem("There's nobody here to ask."); asked = fit.length ? no : ''; askMany(l.map((x) => x.id), str(a.words), CH(a.channel), undefined, asked || undefined); return { did: `asked ${l.length} at once${asked ? ', the ones who fit this order first' : ''}: ${l.map((x) => x.firstName || x.lastName).join(', ')}. The answers come in now, he can press the one he wants` }; } },
  { name: 'crowd.pick', does: 'takes one of the people who were asked, the others hear that it\'s filled', needs: { who: 'the name, or "the first who said yes"' },
    run(a, c) { const q = useLive.getState().crowd || last; if (!q) throw new Problem('Nobody was asked yet.'); const yes = q.ids.filter((id) => q.said[id] === 'yes'), s = c.store(), n = bare(str(a.who)).toLowerCase(), id = q.ids.find((x) => { const p = s.contacts.find((y) => y.id === x); return p && n && (p.firstName.toLowerCase() === n || p.lastName.toLowerCase() === n || fullName(p).toLowerCase() === n); }) || (/first|yes|any|one/i.test(str(a.who)) ? yes[0] : undefined); if (!id) throw new Problem(yes.length ? `Which one? ${yes.map((x) => s.contacts.find((y) => y.id === x)?.firstName).join(' or ')} said yes.` : 'Nobody said yes yet. One moment.'); useLive.setState({ crowd: q }); takeOne(id); const p = s.contacts.find((x) => x.id === id)!, r = asked ? setSeat(asked, id, 'Yes') : undefined; return { did: `${fullName(p)} takes it, and the others heard that it's filled${r ? `. Order ${asked} has ${r.has} of ${r.asks} again` : ''}` }; } },
  { name: 'watch.open', does: 'shows side by side, live, everything that one thing sets off by itself: a text comes in, somebody signs up, a missed call, a yes to a price, a bill that gets paid. When he asks what happens then, or how much runs by itself', needs: { 'start?': 'text, signs up, missed call, yes to a price, or paid', 'who?': 'who does it', 'words?': 'what that person writes' }, screen: '/watch',
    async run(a) { const w = `${str(a.start)} ${str(a.words)}`.toLowerCase(), kind = /sign|form|website/.test(w) ? 'form.submitted' : /miss|call/.test(w) ? 'call.missed' : /yes|price|estimate|quote/.test(w) && !/text|writ/.test(str(a.start)) ? 'estimate.accepted' : /paid|pay|bill/.test(w) ? 'invoice.paid' : 'message.in', l = await watch.start({ kind, who: str(a.who) || undefined, words: str(a.words) || undefined }); if (!l.length) throw new Problem("Nothing here starts from that yet. We can make a rule for it."); return { did: `${l.length} things happened by themselves in two seconds, side by side on the screen: ${[...new Map(l.map((x) => [x.tile, x])).values()].slice(0, 4).map((x) => x.did.slice(0, 60)).join('; ')}` }; } },
  // customer.be, customer.me, phone.call and calls that come in: src/people/commands.ts
];
