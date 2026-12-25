/** What the AI can do with tickets. */
import { meant } from '@/assistant/one';
import type { Command, Ctx } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { focus } from '@/assistant/hands/screen';
import { fullName } from '@/utils';
import type { Ticket } from '@/types';
import { ago, asleep, over, STAGES, stageOf } from './look';
import { isFresh } from '@/data/which';
import { no, statusOf, toStatus, useDesk } from '../newdesk/look';

const str = (v: unknown) => String(v ?? '').trim();
const who = (c: Ctx, t: Ticket) => { const p = c.store().contacts.find((x) => x.id === t.contactId); return p ? fullName(p).trim() : 'the team'; };
function ticket(c: Ctx, words: string): Ticket {
  const it = meant(c.store().tickets); if (it) return it;
  const l = c.store().tickets, w = words.toLowerCase(), no = w.match(/\d{3,}/)?.[0], open = l.filter((t) => !['resolved', 'archived'].includes(t.stage));
  const hit = (no && l.find((t) => t.number.endsWith(no))) || open.find((t) => w && t.title.toLowerCase().includes(w)) || [...open, ...l].find((t) => who(c, t).toLowerCase().split(' ').some((x) => x.length > 2 && w.includes(x))) || l.find((t) => w.split(/\s+/).filter((x) => x.length > 4).some((x) => t.title.toLowerCase().includes(x)));
  if (!hit) throw new Problem(`I don't see a ticket for "${words}". Should I open one?`, { name: 'ticket.add', args: { about: words } }); return hit;
}
const line = (c: Ctx, t: Ticket) => `${isFresh() ? no(t) : t.number}, ${who(c, t)}: ${t.title}, ${(isFresh() ? statusOf(t, useDesk.getState().statuses) : stageOf(t)).label.toLowerCase()}`;
const user = (c: Ctx, n: string) => { const u = c.store().users.find((x) => x.name.toLowerCase().split(' ').some((y) => n.toLowerCase().split(' ').includes(y)) || (x.isCurrentUser && /^(me|myself|i)$/i.test(n))); if (!u) throw new Problem(`Nobody here is called ${n}. There's ${c.store().users.map((x) => x.name.split(' ')[0]).slice(0, 5).join(', ')}.`); return u; };

/** The same on the new help desk, with the statuses that stand there. */
async function onDesk(a: Record<string, unknown>, c: Ctx) {
  const t = ticket(c, str(a.which)), w = str(a.to).toLowerCase(), l = useDesk.getState().statuses.filter((s) => !s.off), of = (id: string) => l.find((s) => s.id === id), s = l.find((x) => w.includes(x.label.toLowerCase()) || (w.length > 2 && x.label.toLowerCase().includes(w))) ?? (/done|settle|close|fix|archiv/.test(w) ? of('resolved') : /wait|hold/.test(w) ? of('waiting') : /work|start|progress/.test(w) ? of('open') : /stuck|block/.test(w) ? of('blocked') : undefined);
  if (!s) throw new Problem(`It can be ${l.map((x) => x.label).join(', ')}.`); await c.hand.ring({ id: t.id }); toStatus(t, s); return { did: line(c, c.store().tickets.find((x) => x.id === t.id)!), point: { id: t.id } };
}

export const commands: Command[] = [
  { name: 'ticket.add', does: 'opens a ticket when somebody complains, asks for something that takes time, or something has to be fixed', needs: { about: 'what it is, in his words', 'who?': 'the customer', 'urgent?': 'yes when it can\'t wait', 'give?': 'who takes care of it' }, screen: '/tickets',
    async run(a, c) { const p = a.who ? c.make(str(a.who)) : undefined, u = a.give ? user(c, str(a.give)) : c.store().users.find((x) => !x.isCurrentUser && !x.field), t = c.store().addTicket({ title: str(a.about), contactId: p?.id, channel: p ? 'email' : 'internal', priority: a.urgent && !/no/i.test(str(a.urgent)) ? 'urgent' : 'medium', assigneeId: u?.id, thread: p ? [{ id: `tt_${Date.now()}`, from: 'customer', body: str(a.about), at: new Date().toISOString() }] : [] }); await c.hand.ring({ id: t.id }); return { did: `${line(c, t)}, ${u?.name ?? 'nobody'} has it`, point: { id: t.id } }; } },
  { name: 'ticket.list', does: 'reads what customers still wait for: open tickets, late ones, the ones nobody has', needs: { 'which?': 'open, late, nobody' }, screen: '/tickets', looks: true,
    run(a, c) { const w = str(a.which).toLowerCase(), l = c.store().tickets.filter((t) => !asleep(t) && ['open', 'progress', 'hold'].includes(t.stage) && (/late|over/.test(w) ? over(t) : /nobody|free/.test(w) ? !t.assigneeId : true)); return { did: l.length ? `${l.length} ${/late/.test(w) ? 'late' : 'open'}. ${l.slice(0, 4).map((t) => `${who(c, t)}: ${t.title}${t.thread.length ? `, since ${ago(t.thread[t.thread.length - 1].at)}` : ''}`).join('; ')}` : 'none, everybody got his answer', point: l[0] && { id: l[0].id } }; } },
  { name: 'ticket.open', does: 'opens one ticket and says what it\'s about', needs: { which: 'its number, the customer, or a word of it' }, screen: '/tickets', looks: true,
    async run(a, c) { const t = ticket(c, str(a.which)), last = t.thread[t.thread.length - 1]; await focus(c, 'ticket', t.id, { id: t.id }); return { did: `${line(c, t)}${last ? `. ${last.from === 'us' ? 'We wrote' : 'He wrote'} last: "${last.body.slice(0, 160)}"` : ''}` }; } },
  { name: 'ticket.answer', does: 'answers a ticket; the customer gets it by email or WhatsApp. Write the answer yourself, short and kind', needs: { which: 'number, customer or a word of it', words: 'the answer', 'done?': 'yes when it\'s settled with that' }, screen: '/tickets',
    async run(a, c) { const t = ticket(c, str(a.which)); await focus(c, 'ticket', t.id, { id: t.id }); c.store().replyTicket(t.id, str(a.words)); if (a.done && !/no/i.test(str(a.done))) c.store().updateTicket(t.id, { stage: 'resolved' }); return { did: `${line(c, c.store().tickets.find((x) => x.id === t.id)!)}. Sent by ${t.channel === 'whatsapp' ? 'WhatsApp' : 'email'}` }; } },
  { name: 'ticket.move', does: 'moves a ticket: in progress, on hold, resolved, archived', needs: { which: 'number, customer or a word of it', to: isFresh() ? 'New, Open, Waiting on Customer, Resolved, Blocked, or one he made' : 'Open, In Progress, On Hold, Resolved or Archived' }, screen: '/tickets',
    async run(a, c) { if (isFresh()) return onDesk(a, c); const t = ticket(c, str(a.which)), w = str(a.to).toLowerCase(), s = STAGES.find((x) => w.includes(x.label.toLowerCase()) || x.label.toLowerCase().includes(w)) ?? (/done|settle|close|fix/.test(w) ? STAGES[3] : /wait|hold/.test(w) ? STAGES[2] : /work|start/.test(w) ? STAGES[1] : undefined); if (!s) throw new Problem(`It can be ${STAGES.map((x) => x.label).join(', ')}.`); await c.hand.drag({ id: t.id }, { id: `stage_${s.id}`, text: s.label }); c.store().updateTicket(t.id, { stage: s.id, unread: false }); return { did: line(c, { ...t, stage: s.id }), point: { id: t.id } }; } },
  { name: 'ticket.give', does: 'gives a ticket to one of his people, with a note when he says one', needs: { which: 'number, customer or a word of it', to: 'who', 'note?': 'what he should know' }, screen: '/tickets',
    run(a, c) { const t = ticket(c, str(a.which)), u = user(c, str(a.to)); c.store().updateTicket(t.id, { assigneeId: u.id }); if (a.note) c.store().noteTicket(t.id, str(a.note)); c.store().tell({ type: 'ticket', title: `Ticket for ${u.name.split(' ')[0]}`, body: t.title, link: '/tickets' }); return { did: `${t.number}, ${t.title}: ${u.name} has it now`, point: { id: t.id } }; } },
];
