/** Asking several at once: "Who can come Monday at 7?" goes to eight, one gets it, the others hear that it's filled. */
import type { Crowd, ID, Message } from '@/types';
import { replace, type Get, type Set } from './base';

export interface WatchSlice {
  /** This one gets it. What the automation says for him happens, and the others hear it. */
  takeFromCrowd: (crowdId: ID, contactId: ID) => void;
}
/** What each one of them answered since he was asked, the first word he wrote. */
export const crowdAnswers = (crowd: Crowd, s: { conversations: { id: ID; contactId: ID }[]; messages: Message[] }) => crowd.asked.map((id) => {
  const mine = new Set(s.conversations.filter((c) => c.contactId === id).map((c) => c.id)), i = s.messages.findIndex((m) => mine.has(m.conversationId) && m.ref?.id === crowd.id), all = i < 0 ? [] : s.messages.slice(i + 1).filter((m) => mine.has(m.conversationId) && !m.event && !m.draft);
  return { id, answer: all.find((m) => m.direction === 'inbound')?.body, after: [...all].reverse().find((m) => m.direction === 'outbound')?.body };
});
export const watchSlice = (set: Set, get: Get): WatchSlice => ({
  takeFromCrowd: (crowdId, contactId) => {
    const s = get(), crowd = s.crowds.find((x) => x.id === crowdId), w = s.runs.find((r) => r.id === crowd?.runId)?.workflowId, name = s.workflows.find((x) => x.id === w)?.name ?? 'Automation'; if (!crowd || crowd.taken) return;
    set((x) => ({ crowds: replace(x.crowds, crowdId, { taken: contactId }) }));
    if (crowd.then?.length) s.runSteps(crowd.then, { contactId, name, ref: crowd.rowRef ? { kind: 'row', id: crowd.rowRef.rowId } : undefined });
    if (crowd.others) for (const id of crowd.asked) { const c = get().contacts.find((x) => x.id === id); if (c && id !== contactId) get().write(id, crowd.others.replace(/\{first\}/g, c.firstName || c.lastName), { channel: 'sms', auto: name }); }
  },
});
