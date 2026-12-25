import type { Invoice, Review } from '@/types';
import { fullName } from '../people';
import { Problem, type Args, type Command, type Ctx } from '../types';

/* Reviews, and what goes away, over the records the screens already read. When a module brings its own command with the same name, that one wins. */
const str = (v: unknown) => String(v ?? '').trim();
function theirs(c: Ctx, a: Args, open = true): Invoice { const n = str(a.number || a.which).match(/\d{4}/)?.[0], p = a.who ? c.find(str(a.who)) : null, l = c.store().invoices.filter((x) => (n ? x.number.endsWith(n) : p ? x.contactId === p.id : false) && (!open || x.status !== 'paid')); if (!l.length) throw new Problem(p ? `${fullName(p)} has no open invoice. Should I make one?` : 'Which invoice?'); return l[0]; }
const tell = (c: Ctx, contactId: string, body: string) => { const v = c.store().conversations.find((x) => x.contactId === contactId); if (v) c.store().sendMessage(v.id, body, { channel: 'sms' }); else c.store().startConversation({ contactId, channel: 'sms', body }); };

export const commands: Command[] = [
  { name: 'review.ask', does: 'asks a customer for a review, by text', needs: { who: 'name', 'words?': '' }, screen: '/reputation', run(a, c) { const p = c.find(str(a.who)); tell(c, p.id, str(a.words) || `Hi ${p.firstName}, how did we do? Two words from you help us a lot.`); return { did: `${fullName(p)} was asked for a review` }; } },
  { name: 'review.answer', does: 'puts an answer under a review', needs: { 'who?': 'who wrote it, none means the worst one without an answer', words: 'the answer, short and calm' }, screen: '/reputation',
    run(a, c) { const w = str(a.who).toLowerCase(), l = c.store().reviews.filter((r) => (w ? r.author.toLowerCase().includes(w) : !r.replied)).sort((x: Review, y: Review) => x.rating - y.rating), r = l[0]; if (!r) throw new Problem('No review is waiting.'); c.patch({ reviews: c.store().reviews.map((x) => (x.id === r.id ? { ...x, replied: true, replyText: str(a.words) } : x)) }); return { did: `answer to ${r.author}, ${r.rating} stars: "${str(a.words)}"`, point: { text: r.author } }; } },

  { name: 'record.delete', does: 'takes one thing away: a customer, a deal, an appointment, an invoice, a to do or a rule', needs: { what: 'customer, deal, appointment, invoice, to do or rule', who: 'whose, or its words' },
    run(a, c) {
      const w = str(a.what).toLowerCase(), q = str(a.who), s = c.store(), low = q.toLowerCase(), p = () => c.find(q);
      if (/invoice|bill/.test(w)) { const v = theirs(c, { who: /\d{4}/.test(q) ? '' : q, number: q }, false); c.patch({ invoices: s.invoices.filter((x) => x.id !== v.id) }); return { did: `${v.number} is gone` }; }
      if (/deal|job|order/.test(w)) { const o = s.opportunities.find((x) => x.name.toLowerCase().includes(low)) || s.opportunities.find((x) => x.contactId === p().id); if (!o) throw new Problem(`I don't see that one.`); s.removeOpportunity(o.id); return { did: `${o.name} is gone from the board` }; }
      if (/appoint|visit|calendar/.test(w)) { const v = s.appointments.filter((x) => x.contactId === p().id && +new Date(x.endTime) > Date.now())[0]; if (!v) throw new Problem(`${fullName(p())} isn't on the calendar.`); s.removeAppointment(v.id); return { did: `${fullName(p())} is off the calendar` }; }
      if (/task|to.?do/.test(w)) { const t = s.tasks.find((x) => x.title.toLowerCase().includes(low)); if (!t) throw new Problem("I don't see that one on the list."); s.removeTask(t.id); return { did: `"${t.title}" is gone` }; }
      if (/rule|autom/.test(w)) { const r = s.workflows.find((x) => x.name.toLowerCase().includes(low)); if (!r) throw new Problem(`There's no rule called ${q}.`); c.patch({ workflows: s.workflows.filter((x) => x.id !== r.id) }); return { did: `"${r.name}" is gone` }; }
      const x = p(); s.removeContacts([x.id]); return { did: `${fullName(x)} is gone` };
    } },
];
