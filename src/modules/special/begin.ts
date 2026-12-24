/**
 * Lane 7. The screen at the booth has no customer's phone: what went out with a press, and what comes back, stands in the card that was
 * pressed. A press starts it, every text of the next moment belongs to it, and so does whoever hears something because one of them answered.
 */
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';

export interface Talked { /** The card, or the line in a box below. Nothing: the card that's open. */ place?: ID; /** The box it stood in: a line that's settled goes away, what was said stays a moment. */ box?: string; /** From this message on. */ from: number; ids: ID[] }
export const useTalk = create<Talked>(() => ({ from: 0, ids: [] }));
let pend: { place?: ID; box?: string; from: number; at: number } | undefined, until = 0, on = false, rev = -1;
/** `place`: where the button stands. The page tells it before every press, the AI when it does one. */
export function begin(place?: ID, ai?: boolean, box?: string) { hear(); if (ai && pend && performance.now() - pend.at < 400) return; pend = { place, box, from: useStore.getState().messages.length, at: performance.now() }; }
function hear() {
  if (on) return; on = true; rev = useStore.getState().demoRevision;
  useStore.subscribe((s, was) => {
    if (s.demoRevision !== rev || s.visitor !== was.visitor) { rev = s.demoRevision; pend = undefined; until = 0; useTalk.setState({ from: s.messages.length, ids: [] }, true); return; }
    if (s.messages === was.messages || s.messages.length <= was.messages.length) return; const now = performance.now();
    for (const m of s.messages.slice(was.messages.length)) {
      if (m.event || m.draft || m.channel === 'call') continue; const id = s.conversations.find((c) => c.id === m.conversationId)?.contactId, t = useTalk.getState(); if (!id) continue;
      if (m.direction === 'inbound') { if (t.ids.includes(id)) until = now + 4000; continue; }
      if (pend && now - pend.at < 1500) { if (t.from !== pend.from) useTalk.setState({ place: pend.place, box: pend.box, from: pend.from, ids: [id] }, true); else if (!t.ids.includes(id)) useTalk.setState({ ids: [...t.ids, id] }); }
      else if (now < until && !t.ids.includes(id)) useTalk.setState({ ids: [...t.ids, id] });
    }
  });
}
