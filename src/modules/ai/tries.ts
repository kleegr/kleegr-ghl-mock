/** Trying an agent out: he writes as a customer, it answers for real, and what it doesn't know lands on the list of gaps. Nothing goes to anybody. */
import { useEffect, useRef, useState } from 'react';
import { useStore } from '@/store/useStore';
import { nowIso, spoken } from '@/store/base';
import type { ChatAgent, ID } from '@/types';
import { actLine } from './more/mind';
import './more/talk';

const put = (id: ID, t: NonNullable<ChatAgent['tries']>[number]) => { const s = useStore.getState(), a = s.chatAgents.find((x) => x.id === id); if (a) s.updateChatAgent(id, { tries: [...(a.tries ?? []), t] }); };
export const tryWords = (id: ID, text: string) => put(id, { at: nowIso(), who: 'you', text });
/** Answers what was asked last. */
export function tryReply(id: ID): string {
  const s = useStore.getState(), a = s.chatAgents.find((x) => x.id === id), l = a?.tries ?? [], q = l[l.length - 1]; if (!a || q?.who !== 'you') return '';
  const r = s.tryAgent(id, q.text, l.slice(0, -1).map((x) => x.text)); let gap: ID | undefined; if (r.gap) { s.addGap(r.gap, 'Tried by you', id); gap = useStore.getState().gaps.find((g) => g.q.toLowerCase() === r.gap!.toLowerCase() && !g.answer)?.id; }
  const cal = s.calendars.find((c) => c.id === a.calendarId)?.name ?? s.calendars[0]?.name, man = s.users.find((u) => u.id === a.handoverTo)?.name ?? s.account.owner;
  put(id, { at: nowIso(), who: 'ai', text: r.text, gap, note: [r.kept && `It kept to: ${r.kept}.`, r.at ? `With a customer it now books ${spoken(r.at)} on ${cal}.` : r.hand ? `With a customer this goes to ${man}.` : '', ...(r.acts ?? []).map((x) => `With a customer it now ${actLine(x, (id) => s.workflows.find((w) => w.id === id)?.name ?? 'an automation')}.`)].filter(Boolean).join(' ') || undefined }); return r.text;
}
/** Him as the customer: his words stand there at once, the answer a moment later. */
export function useAsk(id: ID) {
  const [busy, setBusy] = useState(false), timer = useRef(0); useEffect(() => () => window.clearTimeout(timer.current), []);
  const ask = (words: string) => { tryWords(id, words); setBusy(true); timer.current = window.setTimeout(() => { tryReply(id); setBusy(false); }, 650); };
  return { busy, ask };
}
/** The rule that it says no price at all (not the one from the start: "a price that isn't on the list"). */
export const noPrice = (rule: string) => /never.*pric/i.test(rule) && !/isn't on/i.test(rule);
