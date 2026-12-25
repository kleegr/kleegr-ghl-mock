/** What a sequence does: who is where, when the next one goes out, and sending it. The page, the AI and the clock call the same. */
import type { ID } from '@/types';
import type { Sequence } from '@/data/office';
import { nowIso } from './base';
import { useStore, type StoreState } from './useStore';
import { at, isOpen, nextOpen } from '@/data/hours';

export const inOrder = (x: Sequence) => [...x.steps].sort((a, b) => a.day - b.day);
type One = Sequence['people'][number];
/** When his next one goes out. Never from Friday 1 PM until Sunday. */
export function nextAt(x: Sequence, p: One): number { const s = inOrder(x)[p.done]; if (!s) return Infinity; const d = new Date(p.at); d.setDate(d.getDate() + s.day); const t = s.day ? at(+d, s.hour) : +new Date(p.at); return isOpen(t) || !s.day ? t : nextOpen(t); }
/** Sends him the next one. */
export function sendNext(id: ID, contactId: ID): boolean {
  const s = useStore.getState(), x = s.sequences.find((q) => q.id === id), p = x?.people.find((q) => q.contactId === contactId), c = s.contacts.find((q) => q.id === contactId), st = x && p && inOrder(x)[p.done]; if (!x || !p || !st || p.out || !c || c.dnd) return false; const mark = (q: Partial<One>) => useStore.getState().changeIn('sequences', id, { people: useStore.getState().sequences.find((y) => y.id === id)!.people.map((y) => (y.contactId === contactId ? { ...y, ...q } : y)) });
  /* he answered since he's in it: no more of these, a person talks to him */ const talks = new Set(s.conversations.filter((v) => v.contactId === contactId).map((v) => v.id)); if (p.done && s.messages.some((m) => talks.has(m.conversationId) && m.direction === 'inbound' && !m.event && +new Date(m.createdAt) > +new Date(p.at))) { mark({ out: true }); return false; }
  const first = (w: string) => w.replace(/\{first\}/g, c.firstName || c.lastName); s.write(c.id, first(st.body), { channel: st.by, subject: st.by === 'email' ? first(st.subject) : undefined, auto: x.name });
  mark({ done: p.done + 1 }); return true;
}
export function putIn(id: ID, who: ID[], when = nowIso()): number {
  const x = useStore.getState().sequences.find((q) => q.id === id); if (!x) return 0; const fresh = who.filter((c) => !x.people.some((p) => p.contactId === c && !p.out && p.done < x.steps.length));
  useStore.getState().changeIn('sequences', id, { people: [...fresh.map((contactId) => ({ contactId, at: when, done: 0 })), ...x.people.filter((p) => !fresh.includes(p.contactId))] });
  if (x.on && inOrder(x)[0]?.day === 0) fresh.forEach((c) => sendNext(id, c)); return fresh.length;
}
export const takeOut = (id: ID, contactId: ID) => { const x = useStore.getState().sequences.find((q) => q.id === id); if (x) useStore.getState().changeIn('sequences', id, { people: x.people.filter((p) => p.contactId !== contactId) }); };
/** What the clock finds between two moments: the days that run ahead send these too. */
export function* due(s: Pick<StoreState, 'sequences'>, from: number, to: number): Generator<{ at: number; run: () => void }> { for (const x of s.sequences) if (x.on) for (const p of x.people) if (!p.out) { const t = nextAt(x, p); if (t > from && t <= to) yield { at: t, run: () => { sendNext(x.id, p.contactId); } }; } }
