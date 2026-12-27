/**
 * Lane 7. The screen at the booth has no customer's phone: what went out with a press, and what comes back, stands in the card that was
 * pressed. A press starts it, every text of the next moment belongs to it, and so does whoever hears something because one of them answered.
 */
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import { useLive } from '@/people/live';
import type { ID } from '@/types';

export interface Talked { /** The card, or the line in a box below. Nothing: the card that's open. */ place?: ID; /** The box it stood in: a line that's settled goes away, what was said stays a moment. */ box?: string; /** From this message on. */ from: number; ids: ID[]; /** What became of the others who were asked. */ note?: string }
export const useTalk = create<Talked>(() => ({ from: 0, ids: [] }));
let pend: { place?: ID; box?: string; from: number; at: number } | undefined, until = 0, on = false, rev = -1;
/** `place`: where the button stands. The page tells it before every press, the AI when it does one. */
export function begin(place?: ID, ai?: boolean, box?: string) { hear(); if (ai && pend && performance.now() - pend.at < 400) return; pend = { place, box, from: useStore.getState().messages.length, at: performance.now() }; }
/** The AI says which card it was about when it's done: a talk about one house doesn't stand in another one. */
export function about(place: ID) { if (!pend || pend.place) return; pend.place = place; const t = useTalk.getState(); if (!t.place && t.from === pend.from && t.ids.length) useTalk.setState({ place }); }
/** What comes after an answer goes out now: whoever hears something belongs to the same talk. */
export const goesOn = () => { if (useTalk.getState().ids.length) until = Math.max(until, performance.now() + 1500); };
function hear() {
  if (on) return; on = true; rev = useStore.getState().demoRevision;
  // one of them has it: his talk stays, the others know
  useLive.subscribe((s, was) => { const c = s.crowd, t = useTalk.getState(); if (!c?.taken || was.crowd?.taken || !t.ids.includes(c.taken)) return; const n = c.ids.filter((x) => c.said[x] && x !== c.taken && !c.got?.includes(x)).length; useTalk.setState({ ids: t.ids.filter((x) => x === c.taken || c.got?.includes(x) || !c.ids.includes(x)), note: n > 1 ? 'The others who answered know it\'s gone.' : undefined }); });
  useStore.subscribe((s, was) => {
    if (s.demoRevision !== rev || s.visitor !== was.visitor) { rev = s.demoRevision; pend = undefined; until = 0; useTalk.setState({ from: -1 /* no talk yet: the first press of a new business starts one, with its card */, ids: [] }, true); return; }
    if (s.messages === was.messages || s.messages.length <= was.messages.length) return; const now = performance.now();
    for (const m of s.messages.slice(was.messages.length)) {
      if (m.event || m.draft || m.channel === 'call') continue; const id = s.conversations.find((c) => c.id === m.conversationId)?.contactId, t = useTalk.getState(); if (!id || !s.contacts.some((c) => c.id === id)) continue;
      if (m.direction === 'inbound') { if (t.ids.includes(id)) until = now + 5000; continue; }
      if (pend && now - pend.at < 600) { if (t.from !== pend.from) until = 0, useTalk.setState({ place: pend.place, box: pend.box, /* the same talk goes on in the same card */ from: pend.place && t.place === pend.place && t.ids.length === 1 && t.ids[0] === id ? t.from : pend.from, ids: [id] }, true); else if (!t.ids.includes(id)) useTalk.setState({ ids: [...t.ids, id] }); }
      else if (now < until && !t.ids.includes(id)) useTalk.setState({ ids: [...t.ids, id] });
    }
  });
}
