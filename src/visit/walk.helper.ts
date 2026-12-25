/**
 * Two helpers, never mixed up (ROBOT.md, 3): the AI that answers his customers, and his own assistant, on his own WhatsApp. He sends it a voice note, and it works in his
 * Kleegr. Here is what he could say to it, out of what really stands in his system today, and the order that is. Whatever else he says goes to the hands the same way.
 */
import type { Args } from '@/assistant/types';
import { useStore } from '@/store/useStore';

export interface Note { /** What he says into the phone. */ says: string; run: [string, Args]; /** What came of it, when it went through. */ then: string; /** The same, when the customer really got a word about it. */ told?: [string, string] }
const S = useStore.getState, DAY = 864e5;
/** A working day that isn't tomorrow and isn't the one it stands on. */
const other = (was: Date) => { for (let n = 2; n < 9; n++) { const d = new Date(Date.now() + n * DAY); if (d.getDay() !== 5 && d.getDay() !== 6 && d.toDateString() !== was.toDateString()) return d.toLocaleDateString('en-US', { weekday: 'long' }); } return 'Monday'; };
export function notes(): Note[] {
  const s = S(), at = Date.now() + 36e5, who = (id?: string) => s.contacts.find((c) => c.id === id), full = (id?: string) => { const c = who(id); return c ? `${c.firstName} ${c.lastName}` : ''; };
  const visit = s.visits.filter((v) => v.status === 'pending' && +new Date(v.start) > at).sort((a, b) => +new Date(a.start) - +new Date(b.start)).map((v) => ({ order: 'job.move', id: s.jobs.find((j) => j.id === v.jobId)?.contactId, start: new Date(v.start) }));
  const time = s.appointments.filter((a) => a.contactId && a.status !== 'cancelled' && +new Date(a.startTime) > at).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)).map((a) => ({ order: 'calendar.move', id: a.contactId, start: new Date(a.startTime) }));
  const l = (s.visits.length ? [...visit, ...time] : time).filter((x) => who(x.id)?.lastName), x = l[0], y = s.contacts.find((c) => c.id !== x?.id && c.firstName && c.lastName && !c.dnd) ?? s.contacts[0], out: Note[] = [];
  if (x) { const d = other(x.start), c = who(x.id)!; out.push({ says: `Move ${c.lastName} to ${d}`, run: [x.order, { who: full(x.id), when: d }], then: 'It\'s moved. You said one sentence.', told: [c.id, `It's moved, and ${c.firstName} knows.`] }); }
  if (y) out.push({ says: `Remind me to call ${y.lastName}`, run: ['task.add', { what: `Call ${y.firstName} ${y.lastName}`, about: `${y.firstName} ${y.lastName}`, when: 'today' }], then: 'It\'s on your list for today.' });
  if (x) { const c = who(x.id)!; out.push({ says: `Tell ${c.lastName} I'm late`, run: ['message.send', { who: full(x.id), words: 'I\'m running about ten minutes late. See you soon.', channel: 'whatsapp' }], then: `${c.firstName} has it already, on WhatsApp.` }); }
  return out;
}
