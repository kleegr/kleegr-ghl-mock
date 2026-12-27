import { fullName } from './people';
import type { changes } from './back';
import type { Store } from './types';

/* He takes over. What his finger changed, in words the AI understands, so it goes on from there and never does it again or undoes it. */
type Rec = Record<string, unknown> & { id: string };
const WHAT: Record<string, string> = { contacts: 'customer', opportunities: 'card on the board', appointments: 'appointment', tasks: 'to-do', invoices: 'invoice', estimates: 'price', papers: 'paper', products: 'service', pipelines: 'board', lists: 'list', jobs: 'job', visits: 'visit', tickets: 'ticket', projects: 'project', workflows: 'automation', users: 'person in the team', knowledge: 'answer the AI gives', reviews: 'review', calendars: 'calendar', snippets: 'ready text', forms: 'form', pages: 'page', campaigns: 'campaign', statuses: 'WhatsApp Status', widgets: 'part of the dashboard', parts: 'part of Kleegr', made: 'new part', estimatesSent: 'price' };
const DULL = /^(updatedAt|createdAt|lastActivityAt|lastMessageAt|lastTick|unread|read|order|position|seen|openedAt|activity|messageIds|nextFollowUpAt|id|versions|runs|history|log|enrolled|activeEnrolled|stats|counts?|sent|opened|clicked|lastRunAt|usage|uses)$/;
const PLAIN: Record<string, string> = { startTime: 'time', dueAt: 'day', dueDate: 'day', monetaryValue: 'amount', assigneeId: 'who does it', ownerId: 'whose it is', userId: 'with whom', firstName: 'first name', lastName: 'last name', on: 'switched on' };
const cap = (s: string, n = 60) => (s.length > n ? `${s.slice(0, n)}...` : s);

/** What changed between two pictures, line by line, at most eight. What comes in by itself (an answer, a bell) isn't his. */
export function hisDoing(list: ReturnType<typeof changes>, s: Store): string[] {
  const out: string[] = [], who = (id: unknown) => { const c = s.contacts.find((x) => x.id === id); return c ? fullName(c) : ''; }, user = (id: unknown) => s.users.find((x) => x.id === id)?.name || '', stage = (id: unknown) => s.pipelines.flatMap((p) => p.stages).find((x) => x.id === id)?.name || '';
  const name = (r: Rec) => cap(String(r.name || (r.firstName || r.lastName ? `${r.firstName ?? ''} ${r.lastName ?? ''}`.trim() : '') || r.title || r.q || r.usual || r.text || who(r.contactId) || 'one'), 50);
  const val = (k: string, v: unknown): string => { if (v === undefined || v === null || v === '') return 'nothing'; if (typeof v === 'boolean') return v ? 'yes' : 'no'; if (k === 'stageId') return stage(v); if (/^(userId|ownerId|assigneeId)$/.test(k)) return user(v); if (k === 'contactId') return who(v); if (typeof v === 'string') return /^\d{4}-\d\d-\d\dT/.test(v) ? new Date(v).toLocaleString('en-US', { weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : cap(v); if (typeof v === 'number') return String(v); return ''; };
  for (const c of list) {
    if ('whole' in c) { if (c.key === 'account') { const a = c.whole as unknown as Record<string, unknown>, b = c.to as Record<string, unknown>; if (a?.name !== b?.name) out.push(`the business is called "${String(b.name)}" now`); } else if (c.key === 'look') out.push('changed the look'); continue; }
    const all = ((s as unknown as Record<string, Rec[]>)[c.key] || []) as Rec[], kind = WHAT[c.key];
    if (c.key === 'messages') { for (const id of c.added) { const m = all.find((x) => x.id === id); if (m && m.direction === 'outbound' && !m.auto) out.push(`wrote to ${who(m.contactId) || who(s.conversations.find((x) => x.id === m.conversationId)?.contactId)}: "${cap(String(m.body), 90)}"`); } continue; }
    if (!kind) continue;
    for (const id of c.added) { const r = all.find((x) => x.id === id); if (r) out.push(`new ${kind}: ${name(r)}`); }
    for (const g of c.gone) out.push(`took out the ${kind} ${name(g.rec as Rec)}`);
    for (const w of c.was as Rec[]) {
      const n = c.now[w.id] as Rec, said: string[] = [];
      for (const k of Object.keys(n)) { if (DULL.test(k) || n[k] === w[k]) continue; const a = val(k, w[k]), b = val(k, n[k]); if (k === 'stageId') said.push(`moved from ${a} to ${b}`); else if (a && b && a !== b) said.push(`${PLAIN[k] || k.replace(/([A-Z])/g, ' $1').toLowerCase()} ${b}`); else if (Array.isArray(n[k]) && Array.isArray(w[k])) said.push(`${k} changed`); if (said.length > 2) break; }
      if (said.length) out.push(`${kind} ${name(n)}: ${said.join(', ')}`);
    }
  }
  return [...new Set(out)].slice(0, 8);
}
/** The words on what he pressed. Never out of a field that's his own. */
export function pressedWords(t: EventTarget | null): string {
  const e = (t as Element | null)?.closest?.<HTMLElement>('button,a,[role=button],[role=tab],[role=menuitem],[role=option],[role=switch],[data-id],tr,label,select'); if (!e || e.closest('[data-private]') || e.querySelector('[data-private]')) return '';
  return cap((e.getAttribute('aria-label') || e.innerText || '').replace(/\s+/g, ' ').trim(), 48);
}
/** For the brain, when he was in the middle of something. */
export const goOn = (did: string[], where: string, left: string[]) => `He put his finger on Kleegr in the middle of your work, so you stopped at once and it was his. He's done now.
What he did himself: ${did.length ? did.join('; ') : 'nothing changed, he only looked'}. He's at: ${where}.
What you hadn't done yet: ${left.join(' / ')}.
Go on from how it stands now. What he did himself counts: never do it again, never change it back. If he opened another person or place, that's the one he means now. First a TELL, at most ten words, that picks up what he did. Then do what still makes sense of the rest. Nothing makes sense any more? Then only the TELL, with the one thing that comes next.`;
