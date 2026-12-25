import type { Contact, Conversation } from '@/types';
import { fullName } from '../people';
import { spoken, clock, dayName } from '../time';
import { Problem, type Args, type Command, type Ctx } from '../types';
import { meant } from '../one';
import { thing } from '@/tools/things';
import { focus } from './screen';
import { filter, worker, day, sameDay } from './office';
import { choose, None } from '@/tools/which';

/* The second half of the daily orders: many at once, the steps of the board, giving work to somebody, reading back what was said. */
import { mergeContacts } from '@/modules/contacts/merge';
const str = (v: unknown) => String(v ?? '').trim();
const yes = (v: unknown) => /^(y|true|sure|ok)/i.test(str(v));
const names = (l: Contact[]) => l.slice(0, 5).map(fullName).join(', ') + (l.length > 5 ? ` and ${l.length - 5} more` : '');
/** Before anything goes to many people he hears how many, and says yes. */
export function ask(c: Contact[], what: string, sure: unknown, again?: { name: string; args: Args }) { if (c.length > 1 && !yes(sure)) throw new Problem(`${what} ${c.length} people: ${names(c)}. Send it?`, again); }

/** The customers he means: tools/which.ts, and the filter of the customers' page. */
const everybody = (c: Ctx, words: string): Contact[] => { try { return choose(thing('person')!, words, c).rows as Contact[]; } catch (e) { if (e instanceof None) throw e; return filter(c.store().contacts, { words }); } };

export const commands: Command[] = [
  { name: 'message.many', does: 'texts everybody that fits. First without sure: then he hears how many it is and you ask him', needs: { words: 'the text', which: 'which ones: all, "from Monsey", "quiet for 90 days", "who owe me", a tag', 'without?': 'whom to leave out', 'sure?': 'yes, only after he heard the number and said yes' }, screen: '/conversations',
    run(a, c) { if (!str(a.which)) throw new Problem('Which ones? Or everybody?'); const not = a.without ? c.find(str(a.without)).id : '', l = everybody(c, str(a.which)).filter((x) => !x.dnd && x.id !== not); if (!l.length) throw new Problem('Nobody fits that.'); ask(l, 'That goes to', a.sure, { name: 'message.many', args: { ...a, sure: 'yes' } }); for (const p of l) { const v = c.store().conversations.find((x) => x.contactId === p.id); if (v) c.store().sendMessage(v.id, str(a.words), { channel: 'sms' }); else c.store().startConversation({ contactId: p.id, channel: 'sms', body: str(a.words) }); } return { did: `text to ${l.length}: ${names(l)}` }; } },
  { name: 'message.read', does: 'reads what was said with a customer, the last messages and calls, when he asks what somebody wanted or what was promised', needs: { who: 'name' }, screen: '/conversations', looks: true,
    async run(a, c) { const p = c.find(str(a.who)), s = c.store(), v = s.conversations.find((x) => x.contactId === p.id), m = v ? s.messages.filter((x) => x.conversationId === v.id).slice(-8) : [], k = s.calls.filter((x) => x.contactId === p.id).slice(0, 2); if (!m.length && !k.length) throw new Problem(`Nothing was written with ${fullName(p)} yet.`); if (v) await focus(c, 'conversation', v.id, { text: fullName(p) }); return { did: `with ${fullName(p)}: ${[...m.map((x) => `${x.direction === 'inbound' ? p.lastName : 'we'}, ${dayName(new Date(x.createdAt))}: "${x.body.slice(0, 120)}"`), ...k.map((x) => `call ${dayName(new Date(x.createdAt))}, ${x.direction}${x.voicemailTranscript ? ': ' + x.voicemailTranscript.replace(/\n/g, ' / ').slice(0, 260) : ''}`)].join('; ')}` }; } },
  { name: 'message.give', does: 'gives a customer\'s chat to one of his people', needs: { who: 'customer', to: 'who takes it' }, screen: '/conversations',
    run(a, c) { const it = meant(c.store().conversations), p = it ? c.store().contacts.find((x) => x.id === it.contactId) : c.find(str(a.who)), v = it ?? c.store().conversations.find((x) => x.contactId === p!.id), u = worker(c, str(a.to)); if (!v) throw new Problem(`There's no chat with ${fullName(p!)}.`); c.patch({ conversations: c.store().conversations.map((x: Conversation) => (x.id === v.id ? { ...x, assignedTo: u.id } : x)) }); return { did: `${p ? `${fullName(p)}'s chat` : 'the chat of the team'} is with ${u.name} now` }; } },

  { name: 'calendar.move-day', does: 'moves everybody from one day to another, or cancels a whole day. First without sure', needs: { from: 'the day', 'to?': 'the other day, none means cancel', 'sure?': 'yes, only after he heard the number and said yes' }, screen: '/calendars',
    run(a, c) {
      const from = day(c, str(a.from)), l = sameDay(c, from); if (!l.length) throw new Problem(`Nothing stands on ${dayName(from)}.`); const p = l.map((v) => c.store().contacts.find((x) => x.id === v.contactId)!).filter(Boolean); if (l.length > 1 && !yes(a.sure)) throw new Problem(`That's ${l.length} people: ${names(p)}. ${a.to ? 'Move' : 'Cancel'} them all?`, { name: 'calendar.move-day', args: { ...a, sure: 'yes' } });
      if (!a.to) { l.forEach((v) => c.store().updateAppointment(v.id, { status: 'cancelled' })); return { did: `${dayName(from)} is empty, ${l.length} cancelled: ${names(p)}` }; }
      const out: string[] = []; l.forEach((v, i) => { const s = new Date(v.startTime), min = Math.round((+new Date(v.endTime) - +s) / 6e4), to = str(a.to); let w; try { w = c.when(`${to} at ${clock(s)}`, { minutes: min, except: v.id }); } catch { w = c.when(to, { minutes: min, except: v.id }); } c.store().updateAppointment(v.id, { startTime: w.start.toISOString(), endTime: w.end.toISOString() }); out.push(`${p[i] ? p[i].lastName : ''} ${spoken(w.start)}`); }); return { did: `moved ${l.length}: ${out.join(', ')}` };
    } },

  { name: 'contact.merge', does: 'the same person stands there twice: puts the two cards together, both numbers stay', needs: { who: 'the one that stays', 'with?': 'the one that goes in, when it has another name' }, screen: '/contacts',
    async run(a, c) {
      const p = c.find(str(a.who)), l = c.store().contacts, same = (x: typeof p) => `${x.firstName} ${x.lastName}`.trim().toLowerCase(), named = a.with ? c.find(str(a.with)) : undefined, q = named && named.id !== p.id ? named : l.find((x) => x.id !== p.id && same(x) === same(p)); if (!q) throw new Problem(`${fullName(p)} stands there only once.`);
      const card = document.querySelector<HTMLElement>('.cv-win[data-piece="contact.twins"] [data-tour="contacts.twin"]'); if (card && !named) { card.click(); await new Promise((r) => setTimeout(r, 900)); } else { const [keep, goes] = !named && +new Date(q.createdAt) < +new Date(p.createdAt) ? [q, p] : [p, q]; mergeContacts(keep.id, goes.id); }
      return { did: `${fullName(p)} is one card now, with everything from both, and both numbers` };
    } },
  { name: 'screen.size', does: 'everything on the screen bigger or smaller, when he can\'t read it', needs: { how: 'bigger, smaller or normal' }, looks: true,
    run(a) { const r = document.documentElement, now = Number(r.style.getPropertyValue('--kl-zoom')) || 1, w = str(a.how), z = /norm|back/.test(w) ? 1 : Math.min(1.45, Math.max(0.85, now + (/small/.test(w) ? -0.15 : 0.15))); r.style.setProperty('--kl-zoom', String(Math.round(z * 100) / 100)); return { did: `the screen is ${z > 1 ? 'bigger' : z < 1 ? 'smaller' : 'normal'} now` }; } },
];
export type { Args };
