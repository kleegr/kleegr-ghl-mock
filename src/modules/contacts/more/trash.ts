/** What was deleted is kept, whole, with the hour and who did it: customers with their talk, deals. It notices by itself, whichever button or tool deleted it. */
import type { ID } from '@/types';
import type { Gone } from '@/data/more/people';
import { newId, nowIso } from '@/store/base';
import { hush } from '@/store/starts';
import { useStore, type StoreState } from '@/store/useStore';
import { fullName } from '@/utils';

const MOST = 200;
useStore.subscribe((s, was) => {
  if ((s.contacts === was.contacts && s.opportunities === was.opportunities) || s.visitor !== was.visitor || s.plan !== was.plan || hush.on) return;
  const by = s.users.find((u) => u.isCurrentUser)?.id ?? '', at = nowIso(), out: Gone[] = [];
  if (s.contacts !== was.contacts && s.contacts.length < was.contacts.length) {
    const left = new Set(s.contacts.map((c) => c.id)), names = new Set(s.contacts.map(fullName));
    for (const c of was.contacts) {
      if (left.has(c.id) || names.has(fullName(c))) continue; /* two cards of the same person became one: nobody went */ const talks = was.conversations.filter((v) => v.contactId === c.id), ids = new Set(talks.map((v) => v.id));
      out.push({ id: newId('gone'), kind: 'contact', name: fullName(c), at, by, contact: c, talks, messages: was.messages.filter((m) => ids.has(m.conversationId)) });
    }
  }
  if (s.opportunities !== was.opportunities && s.opportunities.length < was.opportunities.length) { const left = new Set(s.opportunities.map((o) => o.id)); for (const o of was.opportunities) if (!left.has(o.id)) out.push({ id: newId('gone'), kind: 'deal', name: o.name, at, by, deal: o }); }
  if (out.length) useStore.setState((x) => ({ gone: [...out, ...x.gone].slice(0, MOST) }));
});

/** Brings them back, each to where it stood. Says how many came. */
export function bringBack(ids: ID[]): number {
  const s = useStore.getState(), l = s.gone.filter((g) => ids.includes(g.id)); if (!l.length) return 0;
  const people = l.flatMap((g) => (g.contact && !s.contacts.some((c) => c.id === g.contact!.id) ? [g.contact] : [])), had = new Set(s.conversations.map((v) => v.id)), talks = l.flatMap((g) => g.talks ?? []).filter((v) => !had.has(v.id)), fresh = new Set(talks.map((v) => v.id)), steps = new Map(s.pipelines.flatMap((p) => p.stages.map((x) => [x.id, p] as const)));
  const deals = l.flatMap((g) => (g.deal && !s.opportunities.some((o) => o.id === g.deal!.id) ? [g.deal] : [])).map((o) => (steps.has(o.stageId) ? o : { ...o, pipelineId: s.pipelines[0].id, stageId: [...s.pipelines[0].stages].sort((a, b) => a.order - b.order)[0].id }));
  useStore.setState((x) => ({
    contacts: [...people, ...x.contacts], conversations: [...talks, ...x.conversations].sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt)), messages: [...x.messages, ...l.flatMap((g) => g.messages ?? []).filter((m) => fresh.has(m.conversationId))], opportunities: [...deals, ...x.opportunities],
    companies: x.companies.map((c) => { const mine = people.filter((p) => p.companyId === c.id && !c.contactIds.includes(p.id)); return mine.length ? { ...c, contactIds: [...c.contactIds, ...mine.map((p) => p.id)] } : c; }), gone: x.gone.filter((g) => !ids.includes(g.id)),
  }));
  return l.length;
}
export const byWhom = (s: Pick<StoreState, 'users'>, g: Gone) => s.users.find((u) => u.id === g.by)?.name ?? 'By itself';
