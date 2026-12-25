/**
 * Contacts > Options > Restore: whoever was deleted, whichever way (a tick in the
 * list, the bin on the contact's page, an order to the AI), stands here with everything
 * that went along: the talk, the tasks, the appointments. A press brings all of it back.
 */
import { create } from 'zustand';
import type { Contact, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { perVisitor } from '@/utils/perVisitor';

type Rec = { id: ID; contactId?: ID; conversationId?: ID };
export interface Gone { id: ID; contact: Contact; at: string; with: Record<string, Rec[]> }
export const useGone = perVisitor(create<{ list: Gone[] }>(() => ({ list: [] })));

type All = ReturnType<typeof useStore.getState>;
const lists = (s: All) => Object.entries(s).filter(([k, v]) => k !== 'contacts' && Array.isArray(v) && v.length && typeof v[0] === 'object' && v[0] && 'id' in v[0]) as unknown as [string, Rec[]][];

useStore.subscribe((s, was) => {
  if (s.contacts === was.contacts || s.visitor !== was.visitor) return;
  const here = new Set(s.contacts.map((c) => c.id)), left = was.contacts.filter((c) => !here.has(c.id)), { list } = useGone.getState();
  const still = list.filter((g) => !here.has(g.id)); /* taken back another way */
  if (!left.length) { if (still.length < list.length) useGone.setState({ list: still }); return; }
  // what went in the same moment and was his
  const at = new Date().toISOString(), ids = new Set(left.map((c) => c.id)), after = s as unknown as Record<string, Rec[]>, along = new Map<ID, Record<string, Rec[]>>(left.map((c) => [c.id, {}]));
  const talkOf = new Map(was.conversations.filter((c) => ids.has(c.contactId)).map((c) => [c.id, c.contactId]));
  for (const [key, before] of lists(was)) {
    const now = after[key]; if (!Array.isArray(now) || now === before) continue; const stays = new Set(now.map((r) => r.id));
    for (const r of before) { if (stays.has(r.id)) continue; const who = r.contactId ?? (r.conversationId ? talkOf.get(r.conversationId) : undefined), mine = who && along.get(who); if (mine) (mine[key] ??= []).push(r); }
  }
  useGone.setState({ list: [...left.map((contact) => ({ id: contact.id, contact, at, with: along.get(contact.id)! })), ...still] });
});

export function restore(ids: ID[]) {
  const back = useGone.getState().list.filter((g) => ids.includes(g.id)); if (!back.length) return 0;
  const s = useStore.getState() as unknown as Record<string, Rec[]>, patch: Record<string, unknown> = { contacts: [...back.map((g) => g.contact), ...(s.contacts as unknown as Contact[])] };
  for (const g of back) for (const [key, recs] of Object.entries(g.with)) { const l = (patch[key] as Rec[] | undefined) ?? s[key] ?? [], there = new Set(l.map((r) => r.id)); patch[key] = [...l, ...recs.filter((r) => !there.has(r.id))]; }
  // his company knows him again
  patch.companies = (s.companies as unknown as { id: ID; contactIds: ID[] }[]).map((c) => { const mine = back.filter((g) => g.contact.companyId === c.id && !c.contactIds.includes(g.id)); return mine.length ? { ...c, contactIds: [...c.contactIds, ...mine.map((g) => g.id)] } : c; });
  useStore.setState(patch as Partial<All>);
  return back.length;
}
