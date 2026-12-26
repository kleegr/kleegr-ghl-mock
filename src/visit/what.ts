/**
 * "What if nobody picks up?", "what happens when he doesn't pay?", "and if somebody cancels?": he thinks one step ahead, and that's the best question of all, because his own rule in
 * Automations already ends it. So it isn't told, it happens: that rule runs once in front of him, box by box, with the texts on a phone, and then one whole sentence says what it
 * was. Where no rule of his is for it, the page where it ends stands there. Nothing is made up: a trade without such a rule gets the page (`node scripts/check-what.mjs`, 24 trades).
 * Until Dec 25, 9 PM "What happens if the card is declined?" was answered with "The job is done, and Hindy already paid the bill."
 */
import { allSteps } from '@/data/rules';
import { THEY, unused } from './whole';
import type { Claim } from './gate';
import type { Place } from './walk.hears';
import { useStore } from '@/store/useStore';
import type { TriggerKind, Workflow } from '@/types';

export interface What { path: string; line: string; /** His own rule that runs in front of him. */ rule?: string; /** What he can say instead: an order that works. */ say?: string; /** A place of the walk where it happens already. */ place?: Place; claim?: Claim }
const S = useStore.getState, RULES = '/automations?tab=workflows';
const rules = () => S().workflows.filter((w) => w.status === 'published' && w.steps?.length);
const by = (name: RegExp) => rules().find((w) => name.test(w.name)), on = (kind: TriggerKind) => rules().find((w) => w.triggers?.some((t) => t.kind === kind));
const has = (w: Workflow | undefined, kind: string) => !!w && allSteps(w.steps).some((x) => x.kind === kind);
/** The customer answers the first text, and then it stops: only what comes before that is said. */
const asksReview = (w?: Workflow) => { let told = false; for (const x of w?.steps ?? []) { if (x.kind === 'review') return true; if (/^(?:sms|whatsapp|email)$/.test(x.kind)) told = true; if (/^wait/.test(x.kind) && told) return false; } return false; };
/** The rule runs, and this is what it was. */
const runs = (w: Workflow | undefined, line: string): What | undefined => (w ? { path: RULES, rule: w.name, line } : undefined);
const field = () => S().visits.length > 0;

const CANCEL = /\b(?:cancel\w*|calls? off|can'?t (?:come|make it)|backs? out|changes? (?:his|her|their) mind)\b/i;
/** t: a customer does that, not he himself. y: it went well, so "never" and "not" are the opposite of it. */
const L: [RegExp, () => What | undefined, ('t' | 'y' | 'ty' | '')?, /** Words that go along with it. */ RegExp?][] = [
  // the internet, the phone, the computer
  [/\b(?:internet|wi-?fi|power|electricity|computer|system|kleegr)\b.*\b(?:down|out|off|crash\w*|breaks?|broken|stops?|dies|not work\w*|doesn'?t work)\b(?!.*\bcustomer)/i, () => (field() && /\b(?:power|electricity)\b/i.test(said) ? undefined : { path: '/conversations', line: 'Kleegr goes on without you, and answers everybody.' })],
  [/\b(?:my|the|i lose my|i lost my) (?:cell ?)?(?:phone|computer|laptop|tablet)\b.*\b(?:breaks?|broken|lost|dies|gone|stolen)\b|\bi (?:lose|lost|break|broke) my (?:cell ?)?(?:phone|computer|laptop)\b/i, () => ({ path: '/settings/staff', line: 'Nothing is lost. You sign in on any other phone.' })],
  // somebody writes or calls, and he isn't there
  [/\b(?:real|live|actual) person\b|\btalk to (?:a (?:person|human)|me|somebody)\b|\bhuman\b|\b(?:ai|it|she|robot|kleegr)\b.*\b(?:doesn'?t know|don'?t know|can'?t answer|gets? stuck|not sure|has no answer|no idea)\b/i, () => { const a = S().chatAgents.find((x) => x.handoverTo) ?? S().chatAgents[0]; return { path: a ? `/ai/conversation/${a.id}` : '/conversations', line: 'Then it doesn\'t guess. It gives the talk to you.' }; }],
  [/\b(?:2|two|3|three|4|four|five|ten|many|a lot|everybody|everyone|too many|all)\b.*\b(?:calls?|calling)\b|\bcalls?\b.*\b(?:same time|at once|another (?:call|line)|on (?:a|the|another) (?:phone|call|other line))\b|\b(?:i|we|nobody|no one)\b.*\b(?:(?:don'?t|can'?t|doesn'?t|do not|won'?t) (?:answer|pick up|get to|hear)|miss(?:es)?|picks? up|answers?|(?:am|are|'m|'re) (?:busy|driving|on a (?:ladder|roof|job)|with (?:a|another) \w+))\b|\bmiss(?:ed|es|ing)?\b.*\bcalls?\b|\bbusy\b/i, () => (/\b(?:text|whatsapp|message|e-?mail)\b/i.test(said) ? undefined : runs(on('call.missed'), 'The call was missed, so Kleegr texted back right away.'))],
  // money
  [/\b(?:card|payment|check)\b.*\b(?:declin\w*|doesn'?t go (?:through|in)|bounc\w*|fails?|expire[sd]?|rejected|no good|doesn'?t work)\b|\bdeclin\w*\b/i, () => runs(by(/^Payment didn't go through$/), 'It didn\'t go through, so Kleegr sent him the link again.') ?? { path: '/payments?tab=transactions', line: 'You see it right here, and he can pay again.' }, 't'],
  [/\b(?:money back|refunds?|wants? (?:it|his money) back|return(?:s|ed)?)\b/i, () => { const p = paid(); return { path: '/payments?tab=transactions', ...(p ? { say: `refund ${p}`, line: `Just say: refund ${p}. The money goes right back.` } : { line: 'You press on the payment, and the money goes back.' }) }; }, 't'],
  [/\b(?:in parts|part of it|half|instal?lments?|little by little|pay (?:it )?(?:off|slowly)|payment plan|deposit)\b/i, () => ({ path: '/payments?tab=invoices', line: 'A bill can be paid in parts, each with its day.' }), 't'],
  [/\b(?:cash|checks?|zelle)\b/i, () => { const p = owes(); return p ? { path: '/payments?tab=invoices', say: `${p} paid cash`, line: `Just say: ${p} paid cash. Then it's off the list.` } : undefined; }, 't', /^pa(?:ys?|id|ying)$/],
  [/\b(?:(?:doesn'?t|don'?t|didn'?t|won'?t|never|not|refuses? to|forgets? to|nobody|still hasn'?t|hasn'?t|haven'?t) (?:\w+ )?(?:pay|pays|paid|paying)|(?:is|are|he'?s|they'?re) (?:late|behind)(?: (?:with|on) (?:the )?(?:payment|rent|bill|money))|ow(?:e|es) me|(?:bill|invoice|rent|tuition|pledge)\b.*\b(?:late|not paid|isn'?t paid|unpaid|overdue|open))\b/i, () => { const w = on('invoice.overdue'); return runs(w, 'It wasn\'t paid, so Kleegr asked for it by itself.'); }, 't'],
  [/\b(?:pays?|paid|payment comes in|money comes in)\b/i, () => runs(on('invoice.paid'), /thank/i.test(on('invoice.paid')?.name ?? '') ? 'He paid, so Kleegr said thank you right away.' : 'The money came in, and your office knows it.'), 'ty'],
  [/\b(?:doesn'?t|don'?t|didn'?t|won'?t|never|not|forgets?|nobody)\b.*\b(?:send\w*|bring\w*|sends? in)\b.*\b(?:papers?|paperwork|documents?|statements?|stubs?|forms?|w-?2s?|pictures?)\b|\b(?:papers?|documents?|statements?)\b.*\bmissing\b|\bmissing (?:papers?|documents?)\b/i, () => runs(by(/^(?:Papers are|A paper is) missing$|^Words are missing$/), 'A paper is missing, so Kleegr asked for it by itself.'), 't'],
  // his calendar
  [/\b(?:no.?shows?|(?:doesn'?t|don'?t|didn'?t|never|not) (?:\w+ )?(?:show|come|turn)(?: up)?|forgets? (?:the|his|her|their|about the|to come)|(?:is|are|comes?|runs?) late (?:for|to))\b/i, () => (MEN.test(said) ? undefined : runs(on('appointment.noshow'), 'Nobody came, so Kleegr offered another time.') ?? runs(on('appointment.before'), 'Kleegr reminds them before, so nobody forgets to come.')), 't'],
  [CANCEL, () => (MEN.test(said) ? undefined : runs(on('appointment.cancelled'), 'It was cancelled, and your office knows it right away.') ?? runs(by(/^Can't come(?: to class)?$/) && S().plan.kit !== 'staffing' ? by(/^Can't come(?: to class)?$/) : undefined, 'It was cancelled, so Kleegr offered that place to others.') ?? { path: '/calendars', line: 'That hour opens up right away for somebody else.' }), 't'],
  [/\b(?:change|move|another|different|other|switch|reschedul\w*|later|earlier)\b.*\b(?:time|day|date|hour|appointment|week)\b|\breschedul\w*\b/i, () => ({ path: '/calendars', line: 'They pick another time on their phone, and it moves.' }), 't'],
  [/\b(?:double.?book\w*|(?:two|2|both|three|another)\b.*\b(?:same (?:time|hour|day|slot)|at once|book\w*)|book\w*\b.*\b(?:same|taken|twice|over))\b/i, () => ({ path: '/calendars', line: 'That hour is taken, so nobody else can pick it.' })],
  // his men
  [/\b(?:quits?|leaves?|left|fired?|let (?:him|her|somebody) go|stops? working (?:here|for me)|goes? to (?:somebody|someone) else)\b/i, () => (MEN.test(said) ? { path: '/settings/staff', line: 'You switch him off, and your customers stay with you.' } : undefined), '', /^(?:guys?|men|man|workers?|drivers?|employees?|helper|secretary|technician|teacher|nurse|installer|office|best)$/],
  [/\b(?:hire|new (?:guy|worker|man|employee|girl|secretary)|more (?:guys|workers|people|men)|grow|bigger|add (?:a|another) (?:guy|worker))\b/i, () => ({ path: '/settings/staff', say: 'new worker, Shlomo Green', line: 'Just say: new worker, Shlomo Green. He signs in himself.' })],
  // what a customer does
  [/\b(?:bad|terrible|one.?star|negative|nasty|1.?star|not good) (?:reviews?|stars?|ratings?)\b|\breviews?\b.*\bbad\b/i, () => ({ path: '/reputation?tab=reviews', line: 'You see it right away, and the AI writes the answer.' }), 't'],
  [/\b(?:complain\w*|not happy|unhappy|angry|upset|mad|something (?:is|isn'?t|goes) (?:wrong|right)|has a problem|isn'?t happy|screams?|yells?)\b/i, () => ({ path: '/tickets', line: 'It stands here with a name on it until it\'s solved.' }), 't'],
  [/\b(?:emergency|urgent\w*|leak|flood\w*|no heat|burst\w*|right now|can'?t wait|breaks? down|in pain)\b/i, () => { const w = by(/^(?:No heat|No power|Something broke|Something hurts|Something happened|You're on a ladder, water is coming|A letter from the IRS|A paper from the court|It came broken|Somebody needs help)$/); return has(w, 'notify') ? runs(w, 'That can\'t wait, so Kleegr told your office right away.') : { place: 'night', path: '', line: '' }; }],
  [/\b(?:says? yes|said yes|agrees?|accepts?|takes? (?:it|the (?:price|job|estimate))|likes? the price|signs?|signed|approves?)\b/i, () => { const w = on('estimate.accepted'); return runs(w, has(w, 'invoice') ? 'He said yes, so the bill went out by itself.' : has(w, 'document') ? 'He said yes, so the paper to sign went out.' : 'He said yes, and your office knows it right away.'); }, 'ty'],
  [/\b(?:doesn'?t|don'?t|didn'?t|never|nobody|no|not)\b.*\b(?:answer\w*|respond\w*|repl(?:y|ies)|call(?:s|ed)? back|write back|get back|say anything|sign\w*|decide|hear)\b|\b(?:ghosts?|disappears?|goes quiet|thinks? about it|no answer)\b/i, () => { const w = by(/no answer$|no word$|isn't signed$|^Letter to sign$|^The plan waits$|^Papers are missing$|^It waits for a yes$|^After they (?:saw it|came to see us)$|^After the first visit$/) ?? on('invoice.overdue'); return runs(w, 'No answer came, so Kleegr asked again by itself.'); }, 't', /^(?:texts?|messages?|calls?|phone|e?mails?|whatsapp|reminders?|estimates?|prices?|papers?|offers?)$/],
  [/\b(?:job|work|it|order|project|visit|appointment|event|party|everything|case|loan|we|i)\b.*\b(?:done|finished?|over|complete\w*|closed?|closes)\b|\bafter the (?:job|visit|appointment|work|party|event|closing|sale)\b/i, () => { const w = by(/^(?:Job is done|Done, so the bill goes|It passed|Filed today|Keys are in the hand|Mazel tov|Sent and paid|After the (?:party|evening|first visit)|After every session|Hours signed, bill goes out)$/) ?? on('appointment.done') ?? on('invoice.paid'); return runs(w, w?.triggers?.some((t) => t.kind === 'invoice.paid') ? 'It\'s done and paid, so Kleegr said thank you.' : has(w, 'invoice') ? 'It\'s done, so the bill went out by itself.' : asksReview(w) ? 'It\'s done, so Kleegr asked for a review by itself.' : 'It\'s done, so Kleegr wrote to them by itself.'); }, 'y'],
  [/\b(?:form|website|web ?site)\b/i, () => runs(on('form.submitted'), 'The form came in, and Kleegr wrote back right away.'), 'ty', /^fill(?:s|ed)?$/],
  [/\b(?:new (?:leads?|customers?|clients?|one|patients?|tenants?|people|person|caller)|leads?|somebody new|someone new|never (?:heard|met))\b/i, () => { const w = by(/^Somebody new writes$/) ?? on('form.submitted') ?? on('message.in'); return runs(w, 'Somebody new came, and Kleegr answered right away.'); }, 'ty'],
  [/\b(?:vacation|closed|away|sleep\w*|asleep|at night|in the (?:night|morning)|middle of the night|weekend|holiday|sunday|out of (?:town|the office)|not (?:here|there|in)|go home|after hours|sick)\b/i, () => (MEN.test(said) ? undefined : { place: /\b(?:writ\w*|texts?|texting|messages?|whats ?apps?|e-?mails?)\b/i.test(said) ? 'talk' : 'night', path: '', line: '' }), '', /^(?:writ(?:es?|ing)|calls?|calling|texts?|texting|messages?|whatsapps?|e?mails?|phones?|rings?)$/],
];
const MEN = /\b(?:guys?|men|workers?|drivers?|employees?|crew|team|staff|helper|secretary|technician|teacher|nurse|installer|sub(?:contractor)?s?|loan officer|salesm[ae]n|volunteer|he works|works for me|yossi|luis)\b/i;
/** Somebody whose payment stands on top of the list; somebody whose bill is open: only when the name belongs to one. */
const one = (id?: string) => { const s = S(), c = s.contacts.find((x) => x.id === id); return c && /^\p{L}+$/u.test(c.lastName) && s.contacts.filter((x) => x.lastName === c.lastName).length === 1 ? c.lastName : ''; };
const paid = () => S().invoices.filter((v) => v.status === 'paid').map((v) => one(v.contactId)).find((n) => n && S().invoices.filter((v) => v.status === 'paid' && one(v.contactId) === n).length === 1);
const owes = () => S().invoices.filter((v) => /^(?:sent|overdue|viewed)$/.test(v.status)).map((v) => one(v.contactId)).find((n) => n && S().invoices.filter((v) => one(v.contactId) === n && /^(?:sent|overdue|viewed)$/.test(v.status)).length === 1);
const ASKS = /^(?:(?:ok(?:ay)?|so|and|but|now|wait|hey|nu|tell me|also|let'?s say|show me|yeah|yes|no|fine|good|nice|wow)[, ]+)*(?:what (?:happens?|will happen|would happen|do (?:i|you|we) do|does (?:it|kleegr|he|she) do|should i do|is|about) ?(?:if|when|after|once|in case|with)|what'?s (?:if|when)|what if|and if|what (?:happens?|comes) (?:next|then)? ?(?:if|when|after))\b/i;
let said = '';
/** "What if it costs too much?", "what if I don't like it?", "what if they only speak Spanish?" are about us: the thinking part has those. */
const OURS = /\b(?:kleegr|it|this|you)\b.*\b(?:costs?|expensive|worth|like (?:it|this)|stop (?:it|using|paying)|too (?:much|hard|complicated)|not for me|cancel (?:it|kleegr|this))\b|\b(?:i|we) (?:don'?t|do not|doesn'?t) (?:like|want|need|understand|know how)\b|\b(?:spanish|yiddish|hebrew|russian|french|languages?|speaks?|hack\w*|steal\w*|contract with|go out of business|cancel (?:it|kleegr|this|with you))\b/i;
/** Who they are in his trade, and words that change nothing about it. */
const NEUTRAL = new RegExp(`^(?:${THEY}|asks?|asked|ai|middle|last|later|suddenly|simply|jobs?|work|appointments?|bills?|invoices?|money|right|away|time|kleegr|does|happens?|try|tries|big|small|old|first|next|end)$`, 'i');
/**
 * Every word of his has to be in it, like everywhere since Dec 25 (whole.ts): "What if I return a phone call late?" isn't a refund, "What if he never signs?" is no yes, and "signs with
 * somebody else" is the worst that can happen. What doesn't fit goes to the thinking part. `node scripts/check-fits.mjs`, the talks with "What if" in them.
 */
function says(r: string, x: RegExp, k = '', go?: RegExp): boolean {
  const w = r.toLowerCase(); if (unused(r, x, (y) => NEUTRAL.test(y) || !!go?.test(y)).length) return false;
  if (k.includes('y') && /\b(?:not|never|nobody|no one|without|before|unless|no)\b|n'?t\b/.test(w)) return false; if (!k.includes('t')) return true;
  return !/\b(?:somebody|someone|anybody|another \w+) else\b|\belse(?:where)?\b/.test(w) && !new RegExp(`^(?:i|we)\\b(?! (?:(?:don'?t|didn'?t|never|can'?t|won'?t) )?(?:get|hear|see|have|need)\\b)|^my (?!(?:\\w+ )?(?:${THEY})\\b)|\\bi (?:pay|want|cancel|sign|already)\\b`).test(w);
}
export function what(words: string): What | undefined {
  const w = words.replace(/[’`]/g, "'").trim(); if (!ASKS.test(w) || w.split(/\s+/).length > 24) return undefined; const r = w.replace(ASKS, '').trim(); if (OURS.test(r)) return undefined;
  said = r; const g = L.find(([x, , k, go]) => x.test(r) && says(r, x, k, go)); const y = g?.[1](); return y && { ...y, claim: { knows: [ASKS, g![0], g![3]], also: NEUTRAL, always: true } };
}
