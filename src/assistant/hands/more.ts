import type { Contact, Conversation, Opportunity, Pipeline } from '@/types';
import { fullName } from '../people';
import { spoken, clock, dayName } from '../time';
import { Problem, type Args, type Command, type Ctx } from '../types';
import { focus } from './screen';
import { filter, worker, day, sameDay } from './office';

/* The second half of the daily orders: many at once, the steps of the board, giving work to somebody, reading back what was said. */
import { mergeContacts } from '@/modules/contacts/merge';
const str = (v: unknown) => String(v ?? '').trim();
const yes = (v: unknown) => /^(y|true|sure|ok)/i.test(str(v));
const names = (l: Contact[]) => l.slice(0, 5).map(fullName).join(', ') + (l.length > 5 ? ` and ${l.length - 5} more` : '');
/** Before anything goes to many people he hears how many, and says yes. */
export function ask(c: Contact[], what: string, sure: unknown) { if (c.length > 1 && !yes(sure)) throw new Problem(`${what} ${c.length} people: ${names(c)}. Send it?`); }
const board = (c: Ctx, name: unknown): Pipeline => { const l = c.store().pipelines, w = str(name).toLowerCase(); return (w && l.find((x) => x.name.toLowerCase().includes(w))) || l[0]; };
const put = (c: Ctx, id: string, stages: Pipeline['stages']) => c.patch({ pipelines: c.store().pipelines.map((p) => (p.id === id ? { ...p, stages: stages.map((s, order) => ({ ...s, order })) } : p)) });
const step = (p: Pipeline, w: unknown) => { const q = str(w).toLowerCase(), s = p.stages.find((x) => x.name.toLowerCase() === q) || p.stages.find((x) => q && (x.name.toLowerCase().includes(q) || q.includes(x.name.toLowerCase()))); if (!s) throw new Problem(`There's no step called ${str(w)}. There's ${p.stages.slice(0, 5).map((x) => x.name).join(', ')}.`); return s; };
const steps = (c: Ctx, id: string) => { const p = c.store().pipelines.find((x) => x.id === id)!; return `the board goes: ${p.stages.map((s) => s.name).join(', ')}`; };
const Name = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const commands: Command[] = [
  { name: 'message.many', does: 'texts everybody that fits. First without sure: then he hears how many it is and you ask him', needs: { words: 'the text', which: 'which ones: "from Monsey", "quiet for 90 days", a tag', 'without?': 'whom to leave out', 'sure?': 'yes, only after he heard the number and said yes' }, screen: '/conversations',
    run(a, c) { if (!str(a.which) || /^(all|everybody|everyone)$/i.test(str(a.which))) throw new Problem('Which ones? Everybody is a lot.'); const not = a.without ? c.find(str(a.without)).id : '', l = filter(c.store().contacts, { words: a.which }).filter((x) => !x.dnd && x.id !== not); if (!l.length) throw new Problem('Nobody fits that.'); if (l.length > 60) throw new Problem(`That fits ${l.length} people, that's everybody. Which ones?`); ask(l, 'That goes to', a.sure); for (const p of l) { const v = c.store().conversations.find((x) => x.contactId === p.id); if (v) c.store().sendMessage(v.id, str(a.words), { channel: 'sms' }); else c.store().startConversation({ contactId: p.id, channel: 'sms', body: str(a.words) }); } return { did: `text to ${l.length}: ${names(l)}` }; } },
  { name: 'message.read', does: 'reads what was said with a customer, the last messages and calls, when he asks what somebody wanted or what was promised', needs: { who: 'name' }, screen: '/conversations', looks: true,
    async run(a, c) { const p = c.find(str(a.who)), s = c.store(), v = s.conversations.find((x) => x.contactId === p.id), m = v ? s.messages.filter((x) => x.conversationId === v.id).slice(-8) : [], k = s.calls.filter((x) => x.contactId === p.id).slice(0, 2); if (!m.length && !k.length) throw new Problem(`Nothing was written with ${fullName(p)} yet.`); if (v) await focus(c, 'conversation', v.id, { text: fullName(p) }); return { did: `with ${fullName(p)}: ${[...m.map((x) => `${x.direction === 'inbound' ? p.lastName : 'we'}, ${dayName(new Date(x.createdAt))}: "${x.body.slice(0, 120)}"`), ...k.map((x) => `call ${dayName(new Date(x.createdAt))}, ${x.direction}${x.voicemailTranscript ? ': ' + x.voicemailTranscript.replace(/\n/g, ' / ').slice(0, 260) : ''}`)].join('; ')}` }; } },
  { name: 'message.give', does: 'gives a customer\'s chat to one of his people', needs: { who: 'customer', to: 'who takes it' }, screen: '/conversations',
    run(a, c) { const p = c.find(str(a.who)), v = c.store().conversations.find((x) => x.contactId === p.id), u = worker(c, str(a.to)); if (!v) throw new Problem(`There's no chat with ${fullName(p)}.`); c.patch({ conversations: c.store().conversations.map((x: Conversation) => (x.id === v.id ? { ...x, assignedTo: u.id } : x)) }); return { did: `${fullName(p)}'s chat is with ${u.name} now` }; } },

  { name: 'calendar.move-day', does: 'moves everybody from one day to another, or cancels a whole day. First without sure', needs: { from: 'the day', 'to?': 'the other day, none means cancel', 'sure?': 'yes, only after he heard the number and said yes' }, screen: '/calendars',
    run(a, c) {
      const from = day(c, str(a.from)), l = sameDay(c, from); if (!l.length) throw new Problem(`Nothing stands on ${dayName(from)}.`); const p = l.map((v) => c.store().contacts.find((x) => x.id === v.contactId)!).filter(Boolean); if (l.length > 1 && !yes(a.sure)) throw new Problem(`That's ${l.length} people: ${names(p)}. ${a.to ? 'Move' : 'Cancel'} them all?`);
      if (!a.to) { l.forEach((v) => c.store().updateAppointment(v.id, { status: 'cancelled' })); return { did: `${dayName(from)} is empty, ${l.length} cancelled: ${names(p)}` }; }
      const out: string[] = []; l.forEach((v, i) => { const s = new Date(v.startTime), min = Math.round((+new Date(v.endTime) - +s) / 6e4), to = str(a.to); let w; try { w = c.when(`${to} at ${clock(s)}`, { minutes: min, except: v.id }); } catch { w = c.when(to, { minutes: min, except: v.id }); } c.store().updateAppointment(v.id, { startTime: w.start.toISOString(), endTime: w.end.toISOString() }); out.push(`${p[i] ? p[i].lastName : ''} ${spoken(w.start)}`); }); return { did: `moved ${l.length}: ${out.join(', ')}` };
    } },

  { name: 'deal.list', does: 'finds deals: the ones standing the longest, the biggest, at one step, or one person\'s', needs: { 'which?': 'longest, biggest, a step, or a name of his people' }, screen: '/opportunities', looks: true,
    run(a, c) { const s = c.store(), b = board(c, a.board), w = str(a.which).toLowerCase(), u = s.users.find((x) => w && x.name.toLowerCase().includes(w)), st = b.stages.find((x) => w && x.name.toLowerCase().includes(w)); let l = s.opportunities.filter((o) => o.pipelineId === b.id && o.status === 'open'); if (st) l = l.filter((o) => o.stageId === st.id); if (u) l = l.filter((o) => o.ownerId === u.id); l = [...l].sort((x, y) => (/big|most|money/.test(w) ? y.monetaryValue - x.monetaryValue : +new Date(x.lastActivityAt) - +new Date(y.lastActivityAt))); if (!l.length) throw new Problem('There are none.'); return { did: `${l.length}: ${l.slice(0, 5).map((o) => `${o.name}, $${Math.round(o.monetaryValue).toLocaleString('en-US')}, ${b.stages.find((x) => x.id === o.stageId)?.name}, ${Math.max(0, Math.round((Date.now() - +new Date(o.lastActivityAt)) / 864e5))} days quiet`).join('; ')}`, point: { id: l[0].id } }; } },
  { name: 'deal.give', does: 'gives all deals of one of his people to another', needs: { from: '', to: '' }, screen: '/opportunities',
    run(a, c) { const f = worker(c, str(a.from)), t = worker(c, str(a.to)), l = c.store().opportunities.filter((o) => o.ownerId === f.id && o.status === 'open'); if (!l.length) throw new Problem(`${f.name} has no open deals.`); c.patch({ opportunities: c.store().opportunities.map((o: Opportunity) => (o.ownerId === f.id && o.status === 'open' ? { ...o, ownerId: t.id } : o)) }); return { did: `${l.length} deals went from ${f.name} to ${t.name}` }; } },

  { name: 'board.make', does: 'gives the board his own steps, all of them, in order. The cards move along', needs: { steps: 'his words with ; between, the second last is won, the last is lost', 'name?': '' }, screen: '/opportunities',
    run(a, c) { const p = board(c, ''), l = str(a.steps).split(/\s*;\s*/).filter(Boolean).slice(0, 12), old = p.stages; if (l.length < 3) throw new Problem('What are the steps?'); if (!/won|paid|done|finish|pick|deliver|close/i.test(l.slice(-2).join(' '))) l.push('Won', 'Lost'); const now = l.map((name, order) => ({ id: `${p.id}_step_new_${Date.now()}_${order}`, name: Name(name), order })), at = (id: string) => now[Math.round((Math.max(0, old.findIndex((x) => x.id === id)) / Math.max(1, old.length - 1)) * (now.length - 1))].id;
      c.patch({ pipelines: c.store().pipelines.map((x) => (x.id === p.id ? { ...x, name: str(a.name) || x.name, stages: now } : x)), opportunities: c.store().opportunities.map((o) => (o.pipelineId === p.id ? { ...o, stageId: at(o.stageId) } : o)) }); return { did: steps(c, p.id) }; } },
  { name: 'board.step', does: 'changes one step of the board: put in, rename, move or take out', needs: { do: 'add, rename, move or remove', step: 'which one, or the new one\'s name', 'to?': 'the new name when renaming', 'before?': 'the step it comes before', 'after?': 'or after' }, screen: '/opportunities',
    async run(a, c) {
      const p = board(c, a.board), what = str(a.do).toLowerCase(), l = [...p.stages], spot = (list: typeof l) => { if (a.before) return list.findIndex((x) => x.id === step(p, a.before).id); if (a.after) return list.findIndex((x) => x.id === step(p, a.after).id) + 1; return Math.max(0, list.length - 2); };
      if (/ren|name|call/.test(what) && !/rem/.test(what)) { const s = step(p, a.step); put(c, p.id, l.map((x) => (x.id === s.id ? { ...x, name: Name(str(a.to)) } : x))); }
      else if (/^mov/.test(what)) { const s = step(p, a.step), rest = l.filter((x) => x.id !== s.id); rest.splice(spot(rest), 0, s); put(c, p.id, rest); }
      else if (/rem|del|out/.test(what)) { const s = step(p, a.step), i = l.findIndex((x) => x.id === s.id); if (l.length < 4) throw new Problem('Then nothing is left of the board.'); const to = l[i > 0 ? i - 1 : 1]; c.patch({ opportunities: c.store().opportunities.map((o) => (o.stageId === s.id ? { ...o, stageId: to.id } : o)) }); put(c, p.id, l.filter((x) => x.id !== s.id)); }
      else l.splice(spot(l), 0, { id: `${p.id}_step_new_${Date.now()}`, name: Name(str(a.step)), order: 0 }), put(c, p.id, l);
      await new Promise((r) => setTimeout(r, 40)); return { did: steps(c, p.id), point: { text: Name(str(/ren|name|call/.test(what) ? a.to : a.step)) } };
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
