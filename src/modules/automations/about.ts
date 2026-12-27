/** "Chat" beside the builder: questions about this workflow, answered out of what really happened in it. It changes nothing; that's what "Build" is for. */
import { useStore } from '@/store/useStore';
import { spoken } from '@/store/base';
import type { Contact, Run, Workflow } from '@/types';
import { fullName } from '@/utils';
import { hoursLine } from './hours';
import { leftOf } from './left';
import { longDate, running } from './shared';
import { inWords, plain, upper } from './words';

const list = (l: string[], most = 5) => (l.length > most ? `${l.slice(0, most).join(', ')} and ${l.length - most} more` : l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] ?? '');
/** Whom he means: by the whole name first, then by one of them. */
function who(q: string): Contact | undefined { const low = q.toLowerCase(), l = useStore.getState().contacts, has = (n: string) => n.length > 2 && new RegExp(`\\b${n.toLowerCase().replace(/[^a-z' -]/g, '')}\\b`).test(low); return l.find((c) => has(fullName(c))) ?? l.find((c) => has(c.lastName)) ?? l.find((c) => has(c.firstName) && !/^(will|may|art)$/i.test(c.firstName)); }
const where = (r: Run) => (running(r) ? (r.at > Date.now() + 1000 * 864e5 ? 'waits until it happens' : r.at > Date.now() ? `${r.waitsForReply ? 'waits for an answer until' : 'waits until'} ${spoken(r.at)}` : 'is at work right now') : r.ended === 'Customer answered' ? 'answered, so it stopped there' : !r.ended || r.ended === 'Reached the end' ? 'went through to the end' : `came out of it: ${r.ended.toLowerCase()}`);
/** Questions to tap. */
export const questions = (w: Workflow): string[] => { const run = useStore.getState().runs.find((r) => r.workflowId === w.id), c = run && useStore.getState().contacts.find((x) => x.id === run.contactId); return ['What does it do?', "Who's in it now?", ...(c ? [`What happened with ${fullName(c)}?`] : []), 'How many went through this month?']; };

export function answerAbout(w: Workflow, question: string): string {
  const s = useStore.getState(), q = question.toLowerCase(), runs = s.runs.filter((r) => r.workflowId === w.id).sort((a, b) => +new Date(b.startedAt) - +new Date(a.startedAt)), name = (r: Run) => { const c = s.contacts.find((x) => x.id === r.contactId); return c ? fullName(c) : 'a deleted contact'; }, now = runs.filter(running), c = who(question);
  if (c) {
    const r = runs.find((x) => x.contactId === c.id), first = c.firstName || c.lastName;
    if (r) { const l = r.log.slice(-4).map((x) => `${x.step.toLowerCase()}${x.did && x.did !== 'Done' && x.did !== 'Waited' ? `: ${x.did}` : ''}${x.why ? ` (${x.why})` : ''}`); return `${fullName(c)} came in on ${longDate(r.startedAt)}${r.from ? `, because: ${r.from}` : ''}. Last came ${l.length ? list(l, 6) : 'nothing yet'}. ${upper(first)} ${where(r)}.`; }
    const out = s.keptOut(w.id, c.id); return `${fullName(c)} never came into this one. ${w.status !== 'published' ? "It's a draft, so nobody comes in by himself." : out ? `${out}.` : `It starts when ${w.triggers?.map((t) => t.label[0].toLowerCase() + t.label.slice(1)).join(', or ') || 'nothing yet'}, and that didn't happen with ${first} since it's on.`}`;
  }
  if (/\b(missing|left to do|finished|ready|wrong|problem|error|check)\b/.test(q)) { const l = leftOf(w).map((x) => x.text); return [w.lastError && `Somebody couldn't be reached: ${w.lastError}.`, l.length ? `Still to do: ${l.join('; ')}.` : 'Everything in it is filled in.', w.status !== 'published' && "It's still a draft. Press Publish when you like it."].filter(Boolean).join(' '); }
  if (/\b(who|which (customers?|contacts?|people)|active|waiting|in it)\b/.test(q)) return now.length ? `${now.length === 1 ? 'One is' : `${now.length} are`} in it right now: ${list(now.slice(0, 5).map((r) => `${name(r)}, who ${where(r)}`), 5)}.` : 'Nobody is in it right now.';
  if (/\bhow (many|often)\b|\bnumbers?\b|\bcount\b/.test(q)) { const days = /\btoday\b/.test(q) ? 1 : /\bweek\b/.test(q) ? 7 : 30, l = runs.filter((r) => !r.rush && +new Date(r.startedAt) > (days === 1 ? new Date().setHours(0, 0, 0, 0) : Date.now() - days * 864e5)), a = l.filter((r) => r.ended === 'Customer answered').length; return `${l.length} went through ${days === 1 ? 'today' : days === 7 ? 'in the last 7 days' : 'in the last 30 days'}${a ? `, ${a} of them answered` : ''}. ${now.length} ${now.length === 1 ? 'is' : 'are'} in it now.`; }
  if (/\b(when|hours?|night|friday|time)\b/.test(q)) return `Messages go out ${hoursLine(w.hours).replace(/^./, (x) => x.toLowerCase())}. What comes up in between waits until it opens again.`;
  if (/\b(answers?|repl(y|ies)|stops?)\b/.test(q)) return w.stopOnReply ? 'When the customer answers, it stops for that customer, and a person takes over. You can change that under Settings.' : "It goes on, also when the customer answers. You can change that under Settings, \"Stop when the customer answers\".";
  if (/\b(twice|again|re-?entry|second time)\b/.test(q)) return w.once ? 'No. Re-entry is off, so everybody goes through it only once.' : 'Yes. Re-entry is on, so the same customer can go through it again another time.';
  if (/\b(on|off|published|draft|live|running)\b/.test(q)) return w.status === 'published' ? "It's on, it runs by itself." : "It's a draft. Nothing goes out until you press Publish.";
  if (/\b(what|does|do|explain|how|tell)\b/.test(q)) return `${upper(plain(inWords(w, s)))}.`;
  return "Ask me what it does, who's in it, or what happened with a customer. When something should change, say it under Build.";
}
