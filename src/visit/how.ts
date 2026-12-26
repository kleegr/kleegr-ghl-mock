/**
 * "How do I send an invoice?", "how do they pay me?", "how does he know where to go?": he wants to know how it's done here. The page where it's done stands there, its button lights up,
 * and one sentence says it: what to press, or what he can just say instead. What it tells him to say really works when he says it (`node scripts/check-how.mjs` says every one of them,
 * in all 24 trades). Until Dec 25, 9 PM "How do I send an invoice?" was answered with "The job is done, and Joel already paid the bill."
 */
import { near, reveal } from '@/canvas/near';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';

export interface How { path: string; line: string; /** The button it speaks of. */ light?: string; /** What he can say instead: an order that works. */ say?: string }
const S = useStore.getState;
/** Somebody of his whose job is open; somebody who stands on the calendar in the next days. */
const open_ = () => { const s = S(), n = new Map<string, number>(); for (const c of s.contacts) n.set(c.lastName, (n.get(c.lastName) ?? 0) + 1); const good = (id?: string) => { const c = s.contacts.find((x) => x.id === id); return c && c.lastName && n.get(c.lastName) === 1 && !c.dnd && /^\p{L}+$/u.test(c.lastName) ? c.lastName : ''; }; return good; };
const who = () => { const g = open_(), k = new Map<string, number>(); for (const o of S().opportunities) k.set(o.contactId, (k.get(o.contactId) ?? 0) + 1); return S().opportunities.filter((o) => o.status === 'open' && k.get(o.contactId) === 1).map((o) => g(o.contactId)).find(Boolean) || S().contacts.map((c) => g(c.id)).find(Boolean) || 'Klein'; };
/** The next open day after his appointment, by its name. */
const later = (name: string) => { const s = S(), c = s.contacts.find((x) => x.lastName === name), a = s.appointments.filter((x) => x.contactId === c?.id && x.status !== 'cancelled' && +new Date(x.startTime) > Date.now()).sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime))[0], d = new Date(a?.startTime ?? Date.now()); for (let i = 0; i < 7; i++) { d.setDate(d.getDate() + 1); if (d.getDay() !== 6 && d.getDay() !== 5 && s.account.hours[d.getDay()] && d.toDateString() !== new Date(Date.now() + 864e5).toDateString()) break; } return d.toLocaleDateString('en-US', { weekday: 'long' }); };
const booked = () => { const g = open_(), l = S().appointments.filter((a) => a.status !== 'cancelled' && !a.blocked && +new Date(a.startTime) > Date.now() + 6 * 36e5); return l.filter((a) => l.filter((b) => b.contactId === a.contactId).length === 1).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)).map((a) => g(a.contactId)).find(Boolean) || who(); };
const worker = () => { const u = S().users.filter((x) => !x.isCurrentUser), f = u.find((x) => x.field) ?? u[0]; return f?.name.replace(/^Dr\. /, '').split(' ')[0] ?? ''; };
const field = () => S().visits.length > 0;
/** "Press New here, or just say: bill Klein $400." */
const press = (path: string, light: string, word: string, say: string): How => ({ path, light, say, line: `Press ${word}, or just say: ${say}.` });

const L: [RegExp, () => How][] = [
  [/\b(?:they|he|she|people|customers?|clients?|patients?|tenants?|parents|families|members|donors|borrowers)\b.*\bpay\b|\b(?:get|gets|getting) paid\b|\btake (?:a )?(?:credit )?cards?\b|\b(?:charge|take) (?:a|his|her|their) card\b/i, () => ({ path: '/payments?tab=links', light: 'payments.createLink', line: 'They press the link on their phone, and pay by card.' })],
  [/\b(?:they|he|she|people|customers?|clients?|patients?|tenants?|parents|families|members|donors|borrowers)\b.*\b(?:send|upload|give|text)\b.*\b(?:papers?|pictures?|photos?|documents?|statements?|files?)\b/i, () => ({ path: '/conversations', line: 'They text it to you, and it stays with them here.' })],
  [/\b(?:they|he|she|people|customers?|clients?|patients?|tenants?|parents|families|members)\b.*\b(?:book|make an appointment|schedule|pick a time|sign up)\b/i, () => ({ path: '/calendars', line: 'They pick a time on their phone, and it stands here.' })],
  [/\b(?:he|they|she|my (?:guys?|workers?|men|driver|team|crew|people)|the (?:guys?|workers?|driver|crew)|everybody|yossi|luis|somebody|a worker)\b.*\bknows?\b.*\b(?:where|when|what|address|job)\b|\bknows? where (?:to go|he goes|they go)\b/i, () => ({ path: field() ? '/field-services/schedule' : '/calendars', line: 'It stands on his phone, with the hour and the address.' })],
  [/\bknow\b.*\b(?:lead|new customer|somebody (?:writes?|calls?|comes in)|someone (?:writes?|calls?)|comes? in|new one)\b|\b(?:leads?|new customers?) (?:come|comes|get|land)\b/i, () => ({ path: '/conversations', line: 'Every new one lands right here, all by itself.' })],
  [/\b(?:hours? (?:they|he|my|the)|who worked|worked|clock(?:ed)? (?:in|out)|time ?sheets?)\b/i, () => ({ path: '/field-services/timesheets', light: 'field.times.add', line: 'They press start and stop on their phone, and it stands here.' })],
  [/\b(?:remind\w*|chase|collect|late payers?)\b(?!.*\bappointment)/i, () => ({ path: '/payments?tab=invoices', line: 'Kleegr reminds them by itself, until they pay.' })],
  [/\b(?:follow(?:ing)? up|not forget|don'?t forget|automat\w+|by itself|workflows?|rules?)\b/i, () => ({ path: '/automations?tab=workflows', light: 'automations.addButton', line: 'Press Create workflow, or tell me what should happen by itself.' })],
  [/\b(?:invoices?|bills?|charge)\b(?!.*\b(?:cancel|void|delete|take back)\b)/i, () => press('/payments?tab=invoices', 'payments.createInvoice', 'New here', `bill ${who()} $400`)],
  [/\b(?:estimates?|quotes?|proposals?|(?:send|give|make)\b.*\bprice)\b/i, () => press('/payments?tab=estimates', 'payments.createEstimate', 'New Estimate', `send ${who()} a price for $900`)],
  [/\b(?:text|write|message|whatsapp|e-?mail|tell)\b.*\b(?:everybody|everyone|all|many|a lot of|at once|list)\b|\b(?:mass|bulk|group) (?:text|message|email)/i, () => ({ path: '/marketing/sms', light: 'marketing.newCampaign', line: 'Press Create text, or tell me what everybody should hear.' })],
  [/\b(?:reviews?|stars|google rating)\b/i, () => press('/reputation?tab=requests', 'reputation.requestButton', 'Send Review Request', `ask ${who()} for a review`)],
  [/\b(?:cancel|call off)\b(?!.*\b(?:kleegr|account|subscription|plan|membership|it)\b)/i, () => { const b = booked(); return { path: '/calendars', say: `cancel ${b}`, line: `Press it on the calendar, or just say: cancel ${b}.` }; }],
  [/\b(?:move|reschedule|change|push|switch)\b.*\b(?:appointments?|jobs?|visits?|meetings?|time|day|calendar)\b(?!.*\bstep\b)/i, () => { const b = booked(), d = later(b); return { path: '/calendars', say: `move ${b} to ${d}`, line: `Drag it on the calendar, or just say: move ${b} to ${d}.` }; }],
  [/\b(?:move|drag|push)\b.*\b(?:step|stage|board|card|deal|loan|order|case|next)\b/i, () => { const w = who(), s = S(), c = s.contacts.find((x) => x.lastName === w), o = s.opportunities.find((x) => x.contactId === c?.id && x.status === 'open'), l = s.pipelines.find((p) => p.id === o?.pipelineId)?.stages ?? [], i = l.findIndex((x) => x.id === o?.stageId), to = l[i + 1]?.name; return { path: '/opportunities', line: to ? `Drag the card, or just say: move ${w} to ${to}.` : 'Drag the card to the next step, that\'s all.', ...(to ? { say: `move ${w} to ${to}` } : {}) }; }],
  [/\b(?:give|assign|send)\b.*\b(?:job|work|appointment|customer|lead|it|one)\b.*\b(?:to|for)\b/i, () => { const b = booked(), n = worker(); return n && field() ? { path: '/calendars', say: `give ${b} to ${n}`, line: `Just say: give ${b} to ${n}. It's on ${n}'s phone.` } : { path: '/calendars', line: 'You press it, and pick who takes it.' }; }],
  [/\b(?:book|schedule|make|add|put)\b.*\b(?:appointments?|meetings?|calendar|visits?|somebody in)\b|^book\b/i, () => press('/calendars', 'calendars.bookButton', 'New here', `book ${who()} for tomorrow`)],
  [/\b(?:sign\w*|contracts?|agreements?)\b/i, () => ({ path: '/documents', light: 'payments.createDocument', line: 'Press New, pick who signs, and it\'s on their phone.' })],
  [/\b(?:workers?|employees?|staff|users?|my (?:guys?|people|team|wife|partner)|somebody (?:in|to)|a (?:guy|person))\b.*\b(?:in|to it|access|log ?in|system)?\b/i, () => press('/settings/staff', 'settings.addConfig', 'Add user', 'new worker, Shlomo Green')],
  [/\b(?:customers?|clients?|contacts?|patients?|tenants?|members?|borrowers?|donors?|families|leads?)\b.*\b(?:list|over|import|excel|spread ?sheet|from my phone|old system)\b|\b(?:import|bring|load|move)\b.*\b(?:list|customers|contacts|clients|data)\b/i, () => ({ path: '/contacts', light: 'contacts.smartLists', line: 'Press Import, and your whole list comes over.' })],
  [/\b(?:add|put in|make|save|enter|new)\b.*\b(?:customers?|clients?|contacts?|patients?|tenants?|members?|borrowers?|donors?|famil(?:y|ies)|leads?|numbers?|somebody)\b/i, () => press('/contacts', 'contacts.addButton', 'the plus up here', 'new customer, Moshe Katzman')],
  [/\b(?:find|look up|search|see everything about)\b.*\b(?:customers?|clients?|contacts?|patients?|tenants?|members?|somebody|one|him|her|name)\b/i, () => { const w = who(); return { path: '/contacts', say: `where is ${w} holding?`, line: `Just say the name: where is ${w} holding?`.replace(/\?$/, '.') }; }],
  [/\b(?:hours|closed|close|vacation|day off|holiday)\b/i, () => ({ path: '/calendars', say: 'we\'re closed on Friday', line: 'Just say: we\'re closed on Friday. Nobody can book it then.' })],
  [/\b(?:tasks?|to.?dos?|remember)\b/i, () => press('/productivity?tab=tasks', 'tasks.addButton', 'Add task', `new task, call ${who()}`)],
  [/\b(?:post|facebook|instagram|social)\b/i, () => ({ path: '/marketing/email?tab=social', light: 'social.new', line: 'Press New Post, write it once, and it goes out everywhere.' })],
  [/\b(?:forms?|questions?)\b.*\b(?:website|site|make|add|put|fill)?\b/i, () => ({ path: '/sites?tab=forms', light: 'form.new', line: 'Press Create form, and put it on your website.' })],
  [/\b(?:web ?sites?|web ?pages?|landing pages?)\b/i, () => ({ path: '/sites?tab=websites', light: 'sites.newSite', line: 'Press New website, and pick how it looks.' })],
  [/\b(?:logo|my name|company name|address|look like mine)\b/i, () => ({ path: '/settings/business', line: 'You put your logo and your name in right here.' })],
  [/\b(?:ai|it|she|robot)\b.*\b(?:say|says|answer|answers|know|knows|learn|learns|what to say)\b|\bteach\b/i, () => ({ path: '/ai/knowledge', light: 'knowledge.create', line: 'You write it in here once, and the AI knows it.' })],
  [/\b(?:coupons?|discounts?|sales?)\b/i, () => press('/payments?tab=coupons', 'payments.createCoupon', 'Create Coupon', 'make a coupon, 10% off')],
  [/\b(?:change|raise|lower|update|higher|more)\b.*\bprices?\b/i, () => ({ path: '/payments?tab=products', say: 'raise all my prices by 5%', line: 'Press it in the list, or just say: raise all my prices by 5%.' })],
  [/\b(?:prices?|products?|items?|services?)\b/i, () => ({ path: '/payments?tab=products', light: 'payments.createProduct', line: 'Press Create Product, and put your price on it.' })],
  [/\b(?:text|write|message|whatsapp|e-?mail|answer|reply|tell|talk to)\b/i, () => { const w = who(); return { path: '/conversations', say: `tell ${w} I'm ten minutes late`, line: `Write it down here, or just say: tell ${w} I'm late.` }; }],
  [/\bcall\b.*\b(?:customers?|clients?|somebody|him|her|them|back|from|out)\b|^call\b/i, () => { const w = who(); return { path: '/contacts', light: 'topbar.dialer', say: `call ${w}`, line: `Press the phone up here, or just say: call ${w}.` }; }],
  [/\b(?:jobs?|orders?|cases?|loans?|deals?|projects?|matters?|trips?|part(?:y|ies)|policies|policy)\b/i, () => (field() ? press('/field-services/jobs', 'field.jobs.new', 'New job', `new job for ${who()}`) : { path: '/opportunities', light: 'opportunities.add', say: `new job for ${who()}`, line: 'Press the blue button up here, and it\'s on your board.' })],
  [/\b(?:undo|take (?:it|that|something) back|go back|mistake|wrong)\b/i, () => ({ path: '', line: 'Just say: take it back. Everything stands like before.' })],
];
const LEAD = '^(?:(?:ok(?:ay)?|so|and|but|now|wait|listen|tell me|show me|can you show me|i want to (?:see|know)|i don\'?t know|let me see)[, ]+)*', ASKS = new RegExp(`${LEAD}(?:(?:how (?:exactly )?(?:do|can|could|would|should|will|does)(?: (?:i|we|you|one))?|how (?:to|am i|are we|would)|where (?:do|can|would) (?:i|we)|what do i (?:do|press|say) (?:to|if i want to|when i want to)))\\b\\s*(.*)$`, 'i');
/** How that's done here. Nothing: he asks no such thing, or it isn't sure what. */
export function how(words: string): How | undefined {
  const w = words.replace(/[’`]/g, '\'').replace(/\s+/g, ' ').trim(), m = w.match(ASKS); if (!m || w.split(' ').length > 20 || !nowIndustry()) return undefined; const r = m[1].replace(/[?.!]+$/, '').trim();
  if (!r || /\b(?:kleegr|this|it) (?:work|cost|help|different|better)\b|\b(?:sign up|get (?:it|this|kleegr|started)|start|buy|try it)\b|^\W*(?:\w+ )?how (?:many|much|long|often|old|far)\b|\b(?:stop|cancel) (?:it|this|kleegr|any ?time)\b|\bi (?:know|feel|find) (?:my|customers|more|new)\b|\b(?:get|find) (?:more|new) (?:customers|clients|leads|work|business)\b|\bmy (?:wife|kids)\b/i.test(w)) return undefined;
  if (/^(?:see|know|find out|check|tell)\s+(?:who|whose|which|what|how much|if)\b/i.test(r) && !/\bhours?\b|\bleads?\b|\bwhere\b/i.test(r)) return undefined; /* "How do I see who didn't pay?" wants the answer itself (counts.ts) */ if (/\b(?:sleep\w*|at night|when i'?m (?:busy|not there|driving|closed)|after hours)\b/i.test(r)) return undefined;
  const g = L.find(([x]) => x.test(r))?.[1](); return g && !/undefined|NaN/.test(g.line) ? g : undefined;
}
/** The button it speaks of, as soon as it stands there: the light goes to it, and it glows once. */
export function lightUp(tour?: string): void {
  if (!tour || typeof document === 'undefined') return; let n = 0; const t = setInterval(() => { if (++n > 40) { clearInterval(t); return; } const e = [...document.querySelectorAll<HTMLElement>(`[data-shell] [data-tour="${tour}"]`)].find((x) => x.offsetParent); if (!e) return; clearInterval(t); reveal(e); near.look(e); e.classList.add('sy-new'); setTimeout(() => e.classList.remove('sy-new'), 2600); }, 90);
}
