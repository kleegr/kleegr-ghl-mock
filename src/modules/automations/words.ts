/** Saying in words what an automation does: for the screens and for the talking assistant alike. */
import { allSteps, spell, STEP_LABEL, stepLine, TRIGGERS } from '@/data/rules';
import { moreLine, moreStep } from '@/data/moreSteps';
import { testLabel } from '@/data/spoken';
import { startLine } from '@/data/starts';
import type { DemoData, ID, Run, Step, Trigger, Workflow } from '@/types';
import { isSplit, wayName, waysOf } from './branches';
import { TALKS } from './kinds';

/** What can be put into a message, and what it's called on the screen. */
export const PILLS: [key: string, label: string][] = [
  ['first', 'First name'], ['name', 'Full name'], ['when', 'Date and time'], ['service', 'What it\'s about'], ['amount', 'Amount'], ['pay', 'Link to pay'], ['worker', 'Who comes'], ['business', 'Your business'], ['owner', 'Your name'], ['address', 'Your address'], ['hours', 'When you\'re open'], ['phone', 'Your number'], ['result', 'What a step before gave'],
];

/** What only the run itself puts in. */
const HEARD: [string, string][] = [['said', 'What he wrote'], ['stars', 'How many stars'], ['review', 'What he wrote'], ['sum', 'Amount']];

/** "Hi {first}" as somebody reads it who never saw a bracket: "Hi [first name]". Only for looking at, not for changing. */
export const plain = (s: string) => s.replace(/\{([\w ]+)\}/g, (all, k: string) => { const p = [...PILLS, ...HEARD].find(([key]) => key === k); return p ? `[${p[1].toLowerCase()}]` : `[${k}]`; });

export const upper = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** What goes out when he left the words empty. The same words stand in the store. */
export const USUAL: Partial<Record<Step['kind'], string>> = {
  sms: 'Hi {first}, this is {business}. What can we do for you?', email: 'Hi {first}, this is {business}. What can we do for you?', whatsapp: 'Hi {first}, this is {business}. What can we do for you?',
  review: 'Hi {first}, how did we do? Two words from you help us a lot.', book: 'Hi {first}, pick a time that\'s good for you.', invoice: 'Hi {first}, here\'s your invoice.', estimate: 'Hi {first}, here\'s your estimate.', document: 'Hi {first}, please sign here.', task: 'Call {first}',
};

/** "Also text him", and he didn't say what: words that belong to what starts it. "What can we do for you?" to a sub who didn't confirm made no sense (PLAYED.md, 11). */
const ABOUT: [RegExp, string][] = [
  [/confirm/, 'Hi {first}, this is {business}. Is it still good for you? Please answer yes or no.'], [/nobody picks? up|missed call|call\.missed/, 'Sorry we missed you, this is {business}. What can we do for you?'], [/show up|noshow|didn't come|doesn't come/, 'Hi {first}, we missed you. Do you want another time? Just write which day is good.'],
  [/insurance|\bpaper|certificate|license/, 'Hi {first}, we still need the paper from you. Can you send it today?'], [/overdue|owes?\b|\bpay|unpaid|\bis \d+ \w+ late/, 'Hi {first}, your bill of {amount} is still open. You can pay it right here: {pay}'], [/estimate|quote|\bbid\b|\boffer\b|price/, 'Hi {first}, did you get a chance to look at our price? Just write back if you have a question.'],
  [/answer|repl/, 'Hi {first}, we didn\'t hear from you yet. Is there anything you want to ask?'], [/before an appointment|appointment\.before/, 'Hi {first}, we see you {when}. Please answer yes if it\'s good.'], [/\blate\b|behind/, 'Hi {first}, we\'re waiting for you. When will you be here?'], [/is done|finished|completed|\bready\b/, 'Hi {first}, it\'s ready.'], [/order/, 'Hi {first}, we have your order. We tell you when it\'s on the way.'],
];
const about = (w: Workflow) => (w.triggers ?? []).map((t) => `${t.label} ${t.who ?? ''} ${t.kind}`).join(' ').toLowerCase();
export const wordsFor = (w: Workflow): string | undefined => ABOUT.find(([r]) => r.test(about(w)))?.[1];
/** Who gets it: "the sub", "the tenant", else the customer. */
export const whoGets = (w: Workflow): string => { const n = about(w).match(/\b(sub|supplier|driver|worker|tenant|patient|parent|student|client|buyer|seller|landlord|teacher|nurse|donor|member)s?\b/)?.[1]; return `the ${n ?? 'customer'}`; };

export const triggerKind = (t: Trigger) => TRIGGERS.find((x) => x.kind === t.kind);
const VISIT: Record<string, string> = { onway: 'A worker is on the way', checkedin: 'A worker arrived', completed: 'A visit is done', noshow: 'Nobody was home' };
const CHANNEL: Record<string, string> = { sms: 'by text', whatsapp: 'on WhatsApp', email: 'by email', webchat: 'on the website', facebook: 'on Facebook', instagram: 'on Instagram' };

/** The sentence for a trigger that was picked, not said. */
export const triggerLine = (t: Trigger): string => `${bare(t)}${t.closed ? " while we're closed" : ''}`;
function bare(t: Trigger): string {
  const late = t.minutes ? spell(t.minutes) : '';
  switch (t.kind) {
    case 'call.missed': return 'Somebody calls and nobody picks up';
    case 'appointment.before': return `${late || '1 day'} before an appointment`;
    case 'appointment.noshow': return "Somebody doesn't show up";
    case 'appointment.booked': return 'Somebody books an appointment';
    case 'appointment.cancelled': return 'Somebody cancels an appointment';
    case 'appointment.done': return 'After an appointment';
    case 'visit.status': return VISIT[t.only ?? ''] ?? 'A visit changes';
    case 'job.status': return t.says ? `A job with "${t.says}" is done` : 'A job is done';
    case 'request.created': return 'A new request comes in';
    case 'invoice.sent': return 'An invoice goes out';
    case 'invoice.paid': return 'An invoice is paid';
    case 'invoice.overdue': return late ? `An invoice is ${late} late` : 'An invoice is late';
    case 'estimate.sent': return 'An estimate goes out';
    case 'estimate.accepted': return 'Somebody says yes to an estimate';
    case 'document.signed': return 'A paper is signed';
    case 'review.received': return t.only ? `A review with ${t.only} star${t.only === '1' ? '' : 's'} comes in` : 'A review comes in';
    case 'form.submitted': return t.only ? `Somebody fills in "${t.only}"` : 'Somebody fills in a form';
    case 'deal.stage': return t.only ? `A deal moves to ${t.only}` : 'A deal moves to another step';
    case 'deal.created': return 'A new deal is made';
    case 'deal.won': return 'A deal is won';
    case 'deal.lost': return 'A deal is lost';
    case 'deal.still': return `A deal stands still for ${late || '1 week'}`;
    case 'message.in': return `${t.fresh ? 'Somebody new' : 'A customer'} writes${t.says ? ` "${t.says.split(/,\s*/).slice(0, 2).join('" or "')}"` : ''}${t.only ? ` ${CHANNEL[t.only] ?? t.only}` : ''}`;
    case 'tag.added': return t.only ? `Tag "${t.only}" is added` : 'A tag is added';
    case 'list.date': return `${late || '30 days'} before a date in ${t.only ? `"${t.only}"` : 'a list'}`;
    case 'birthday': return t.minutes ? `${late} before a customer's birthday` : "It's a customer's birthday";
    case 'ticket.created': return 'A new ticket is opened';
    case 'contact.created': return 'A new customer is added';
    default: return startLine(t);
  }
}

/** The sentence for a condition that was picked, not said. */
export const testLine = testLabel;

type People = Pick<DemoData, 'users'>;
const person = (s: People, id?: ID) => s.users.find((u) => u.id === id)?.name;

/** How much of the price goes on the invoice. */
export const shareLine = (what?: string): string => { const n = what?.match(/(\d+)\s*%/)?.[1], name = what?.replace(/[,:]?\s*\d+\s*%.*$/, ''); return !what ? 'What\'s still open' : !n ? what : `${name || 'First part'}, ${n}% of the price`; };

/** Name and second line on a box. */
export function boxWords(step: Step, s: People): { title: string; line: string } {
  if (step.kind === 'wait' && (step.test || step.until || step.after)) return { title: stepLine(step).split(', at most')[0], line: step.minutes && step.test ? `At most ${spell(step.minutes)}` : 'Then it goes on' };
  if (step.kind === 'wait' || step.kind === 'wait.reply') return { title: step.before ? 'Wait' : stepLine(step).split(',')[0], line: step.before ? stepLine(step).replace(/^Wait u/, 'U') : step.kind === 'wait' ? 'Then it goes on' : `Up to ${spell(step.minutes ?? 1440)}` };
  if (step.kind === 'if') { const w = waysOf(step), n = w.list.length; return { title: n > 1 ? (isSplit(w) ? 'Split' : 'If / else') : step.label, line: n > 1 ? `${n + 1} branches: ${w.list.map((_, i) => wayName(w, i)).join(', ')}` : 'Two ways to go on' }; }
  if (step.kind === 'stop') return { title: 'Stop here', line: 'Nothing more goes out' };
  if (step.kind === 'list') return { title: step.list ? `Update ${step.list}` : STEP_LABEL.list, line: step.list ? stepLine(step).replace(`${step.list}: `, '') : 'Choose a list' };
  const who = person(s, step.userId), text = step.text || USUAL[step.kind] || ''; if (moreStep(step.kind)) return { title: who ? `${STEP_LABEL[step.kind]}: ${who.split(' ')[0]}` : STEP_LABEL[step.kind], line: moreLine(step) };
  if (step.kind === 'invoice' && step.what) return { title: STEP_LABEL.invoice, line: `${shareLine(step.what)}. ${text}` };
  if (step.kind === 'appointment') return { title: STEP_LABEL.appointment, line: text || 'The first free time on the calendar' };
  if (step.kind === 'assign' && step.userIds?.length) { const l = step.userIds.map((id) => person(s, id)?.split(' ')[0]).filter(Boolean); return { title: step.what === 'next' ? 'Assign to the next one' : l.length > 1 ? 'Assign to user, in turn' : STEP_LABEL.assign, line: l.length > 4 ? `${l.slice(0, 3).join(', ')} and ${l.length - 3} more` : l.join(', ') }; }
  if (step.kind === 'assign') return { title: STEP_LABEL.assign, line: who ?? (text || 'Nobody yet') };
  return { title: who ? `${STEP_LABEL[step.kind]}: ${who.split(' ')[0]}` : STEP_LABEL[step.kind], line: text };
}

const small = (s: string) => (/^[A-Z][a-z' ]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const stepWords = (x: Step, s: People): string => {
  if (x.kind === 'if') { const yes = (x.yes ?? []).map((y) => stepWords(y, s)), no = (x.no ?? []).map((y) => stepWords(y, s)); return `${/^(if|only|unless|when)\b/i.test(x.label) ? small(x.label) : `if ${small(x.label)}`}${yes.length ? `: ${yes.join(', then ')}` : ''}${no.length ? `${yes.length ? '; ' : ': '}otherwise: ${no.join(', then ')}` : ''}`; }
  if (x.name) return `${small(x.name)}${x.text && !['call', 'tag'].includes(x.kind) ? ` "${x.text}"` : ''}`; const b = boxWords(x, s); if (x.kind === 'invoice' && x.what) return `send an invoice, ${small(shareLine(x.what))}${x.text ? `, "${x.text}"` : ''}`; if (x.kind === 'appointment' && !x.text) return `${small(b.title)}, ${small(b.line)}`; return x.kind === 'stop' ? 'stop' : x.kind.startsWith('wait') ? small(stepLine(x)) : `${small(b.title)}${b.line && x.kind !== 'ai' ? ` "${b.line}"` : ''}`;
};
/** One line for each step of the main way. */
export const linesOf = (w: Workflow, s: People): string[] => (w.steps ?? []).map((x) => { const t = stepWords(x, s); return t[0].toUpperCase() + t.slice(1); });
/** "When somebody calls and nobody picks up: send a text "Sorry ...", wait for an answer, up to 1 hour, ..." */
export function inWords(w: Workflow, s: People): string {
  const when = (w.triggers ?? []).map((t) => small(t.label).replace(/^when(ever)? /i, '')).join(', or '), steps = (w.steps ?? []).map((x) => stepWords(x, s));
  return `${!when ? 'nothing starts it yet' : /^(\d|after|before|every |on the first|the \w+ before|an? \w+ before)/i.test(when) ? when : `when ${when}`}: ${steps.length ? steps.join(', then ') : 'nothing happens yet'}`;
}
/** What came out at one line of a run. Old runs only say "Done": then it's the words of that step, as this customer got them. */
export function outcome(w: Workflow, r: Run, i: number, wordsFor: (contactId: ID, words: string, workflowId?: ID) => string): string {
  const l = r.log[i]; if (l.did !== 'Done') return l.did === 'Waited' ? '' : l.did;
  const same = allSteps(w.steps).filter((s) => STEP_LABEL[s.kind] === l.step), step = same[r.log.slice(0, i).filter((x) => x.step === l.step).length] ?? same[0], words = step?.text || (step && USUAL[step.kind]) || '';
  return wordsFor(r.contactId, words.replace(/\{when\}/g, `tomorrow at ${new Date(l.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`), w.id) || l.did;
}
/** What one run sent out: texts and emails, not what it did inside. */
export const wentOut = (step: string) => TALKS.some((k) => STEP_LABEL[k] === step);

export type StateOf = 'Executed' | 'Waiting' | 'Skipped' | 'Failed' | 'Finished';
/** How one line of the log ended: "Skipped" when there was nothing to do it with, "Failed" when it couldn't get out. */
export function stateOf(r: Run, i: number): StateOf {
  const l = r.log[i], did = l.did, last = i === r.log.length - 1; if (last && !r.endedAt && r.at > Date.now()) return 'Waiting';
  if (/so nothing went out$|doesn't work$/.test(did)) return 'Failed';
  if (/^(Doesn't want|No (open|deal|paper|free|chat|product|email|company|card)|Nothing (on|to) |Nobody (is|to|called)|Not (in|on) |There('s| is) (no|only)|Paused|He heard|Another rule|The AI answers already|Was asked this month|Wasn't in|Stays with|Is in "|Skipped)/.test(did) || /Skipped in a try/.test(did)) return 'Skipped'; return 'Executed';
}
