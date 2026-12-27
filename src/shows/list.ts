/**
 * What he can show, step after step, on the real page. The first ones are what visitors ask most. Each works in every trade (scripts/check-shows.mjs plays every one of them in all 24):
 * the names, the prices and the words are his own business's. A step points at a button by its data-tour name, or by the words that stand on it.
 */
import { find } from '@/assistant/hand';
import { useStore } from '@/store/useStore';
import { oneOf, ordersOf, pickIdea, usedIdea, usedOne, type Idea, type IdeaKind } from '@/data/ideas';
import { startOf } from '@/data/spoken';
import type { Show, Wishes } from './play';

const S = useStore.getState;
/** Somebody whose last name only one of his people has, so everybody knows who's meant. */
const people = () => { const s = S(), n = new Map<string, number>(); for (const c of s.contacts) n.set(c.lastName, (n.get(c.lastName) ?? 0) + 1); return s.contacts.filter((c) => c.firstName && c.phone && !c.dnd && n.get(c.lastName) === 1 && /^[\p{L}' -]{3,}$/u.test(c.lastName) && /^\p{L}+$/u.test(c.firstName)); };
const full = (c: { firstName: string; lastName: string }) => `${c.firstName} ${c.lastName}`.trim();
const one = (w: Wishes, i = 0) => { const l = people(), x = w.who?.toLowerCase().trim(); return (x && S().contacts.find((c) => full(c).toLowerCase() === x || c.lastName.toLowerCase() === x || c.firstName.toLowerCase() === x)) || l[i % Math.max(1, l.length)] || S().contacts[0]; };
/** Somebody he's writing with already: they stand on top of the list. */
const talker = (w: Wishes) => { const s = S(), l = [...s.conversations].sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt)).flatMap((x) => { const c = s.contacts.find((y) => y.id === x.contactId); return c && c.phone && !c.dnd && (x.channel !== 'email' || w.who) ? [c] : []; }), x = w.who && one(w); return (x && l.find((c) => c.id === x.id)) || l[0] || one(w); };
/** A new customer nobody has yet. */
const NEW = ['Sarah Gold', 'David Roth', 'Miriam Stone', 'Daniel Rose', 'Ruth Baker'];
const fresh = (w: Wishes) => { const asked = w.who?.trim().split(/\s+/) ?? [], has = new Set(S().contacts.map(full)); if (asked.length > 1 && !has.has(asked.join(' '))) return asked.join(' '); return NEW.find((x) => !has.has(x)) ?? 'Sarah Gold'; };
/** Something he sells, with its price. */
const thing = () => { const l = S().products.filter((p) => p.price > 0 && p.price < 5000 && p.name.length < 34); return l[0] ?? { name: 'First visit', price: 120 }; };
/** What's in the example comes out of his own trade, and it's another one each time (data/ideas): it stays the same until the show was there, `shown` writes it down. */
const took = new Map<string, () => void>();
const idea = (k: IdeaKind, only?: (i: Idea) => boolean): Idea | undefined => { const i = pickIdea(k, '', '', only); if (i) took.set(k, () => usedIdea(i)); return i; };
const word = (what: string, l: string[]): string => { const x = oneOf(what, l); took.set(what, () => usedOne(what, x)); return x; };
export const shown = (): void => { took.forEach((f) => f()); took.clear(); };
/** The first one or two sentences of a post. */
const line = (t = '') => t.split(/(?<=[.?!])\s+/).slice(0, 2).join(' ');
/** What he'd write to a customer: one of his own ready answers, with that customer's name in it. */
const says = (first_: string): string => { const l = S().snippets.filter((x) => x.kind !== 'email').map((x) => x.body).filter((x) => x.length < 130 && !/\{(?!first)/.test(x)); return (word('reply', l) || `Hi ${first_}, I look at it now and write you back in ten minutes.`).replace(/\{first\}/g, first_); };
/** Short enough to be said while the hand goes there. */
const short = (t: string, n = 11) => { const w = t.replace(/[.!?]+$/, '').split(/\s+/); return `${w.length > n ? w.slice(0, n).join(' ').replace(/[,;:]$/, '') : w.join(' ')}.`; };
/** One more thing on his price list. */
const another = () => word('service', [`${thing().name}, on Sunday`, `${thing().name}, the big one`, `${thing().name}, two together`]);
/** The first text a rule sends. */
const first_ = (steps: string) => steps.match(/^text: (.+?)(?= ;|$)/)?.[1] ?? '';
/** What the rule starts with, as it's called in the panel. */
const startsWith = (i: Idea): string => { const a = ordersOf(i)[0].args; return a.start ?? startOf(a.when)?.kind ?? ''; };
const hand = () => idea('automation', (i) => { const k = startsWith(i); return !!PRESS[k] && !!first_(ordersOf(i)[0].args.steps); });
/** A rule that one can build by hand in a minute: it starts with one press, and the first thing it does is a text. */
const PRESS: Partial<Record<string, string>> = { 'invoice.overdue': 'Invoice', 'message.in': 'Customer replied', 'appointment.before': 'Before an appointment', 'appointment.done': 'Appointment status, done', 'appointment.cancelled': 'Appointment status, cancelled', 'appointment.noshow': 'Appointment status', 'appointment.booked': 'Customer booked appointment', 'deal.still': 'Stale opportunities', 'deal.won': 'Opportunity status changed', 'deal.lost': 'Opportunity status changed, lost', clock: 'Scheduler', 'estimate.sent': 'Estimates', 'invoice.paid': 'Payment received', 'list.date': 'Custom date reminder', 'list.changed': 'Custom object changed', 'deal.stage': 'Pipeline stage changed' };
const newest = <T extends { id: string }>(l: T[], was: Set<string>) => l.find((x) => !was.has(x.id));
/** What's there now, so that afterwards the new one is found. */
const since = (key: 'contacts' | 'invoices' | 'appointments' | 'campaigns' | 'workflows' | 'opportunities' | 'tasks' | 'papers' | 'products' | 'lists' | 'forms' | 'estimates' | 'pipelines' | 'posts' | 'coupons' | 'users' | 'calendars' | 'giftCards' | 'tickets' | 'statuses' | 'qrCodes') => { const was = new Set((S()[key] as unknown as { id: string }[]).map((x) => x.id)); return () => { const x = newest(S()[key] as unknown as { id: string }[], was); if (!x) return undefined; const y = x as { id: string; number?: string; name?: string; many?: string; title?: string; text?: string; words?: string; code?: string; firstName?: string; lastName?: string }; return { id: x.id, text: y.number ?? y.name ?? y.many ?? y.title ?? (y.firstName ? full(y as { firstName: string; lastName: string }) : (y.text ?? y.words)?.slice(0, 22) ?? y.code ?? '') }; }; };
/** The first line of a list. */
const top = (tour: string) => () => document.querySelector<HTMLElement>(`[data-tour="${tour}"]`) ?? undefined;
const first = (name: string) => name.split(' ')[0], last = (name: string) => name.split(' ').slice(1).join(' ');

export const SHOWS: Show[] = [
  { key: 'contact', title: 'Add a customer', order: 'contact.add', asks: /\b(?:add|put in|make|create|save|enter|new)\b.*\b(?:customer|client|contact|patient|tenant|member|borrower|donor|famil(?:y|ies)|lead|somebody|person)/i,
    steps: (w) => { const n = fresh(w), made = since('contacts'); return [
      { go: '/contacts', say: 'All your customers live here.' }, { press: 'contacts.addButton', say: 'A new one goes in with this button.' }, { type: first(n), into: 'First name', say: 'You write the name.' }, { type: last(n), into: 'Last name' },
      { type: '(845) 555-0164', into: 'Enter phone number', say: 'And the phone. That\'s enough.' }, { press: 'contacts.addSubmit', say: 'Save.' }, { result: made, say: `${n} is in, and everything stays with this name.` }]; },
    did: (w) => `${fresh(w)} was put in, and the page shows it` },
  { key: 'invoice', title: 'Send an invoice', order: 'invoice.make', asks: /\b(?:invoice|bill|charge)\b(?!.*\b(?:cancel|void|delete|remind)\b)/i,
    steps: (w) => { const c = one(w), t = thing(), made = since('invoices'); return [
      { go: '/payments?tab=invoices', say: 'Every bill stands here, paid or not.' }, { press: 'payments.createInvoice', say: 'New makes the next one.' }, { press: 'payments.newInvoice' }, { type: full(c), into: 'payments.customer', say: `Who gets it? ${c.firstName}.` }, { press: { text: full(c) }, maybe: true },
      { type: t.name, into: 'Item 1', say: 'What it\'s for.' }, { type: String(w.amount?.replace(/[^\d.]/g, '') || t.price), into: 'Price 1', say: 'And how much.' }, { press: 'payments.invoiceSubmit', say: 'Send, and it\'s on their phone.' }, { press: 'payments.sendNow', maybe: true }, { result: made, say: 'They pay it right there, by card.' }]; },
    did: (w) => `the bill for ${full(one(w))} went out` },
  { key: 'appointment', title: 'Book an appointment', order: 'calendar.book', asks: /\b(?:book|schedule|make|add|put)\b.*\b(?:appointment|meeting|calendar|visit|somebody in)|^book\b/i,
    steps: (w) => { const c = one(w, 1), made = since('appointments'); return [
      { go: '/calendars', say: 'This is your calendar.' }, { press: 'calendars.bookButton', say: 'New books somebody in.' }, { type: c.lastName, into: 'Search a contact', say: `I look for ${c.firstName}.` }, { press: { text: full(c), near: c.phone } }, { look: 'Slot', say: 'It only offers hours that are free.' }, { press: 'calendars.bookSubmit', say: 'Book it.' }, { result: made, say: `There it is, and ${c.firstName} gets a text.` }]; },
    did: (w) => `${full(one(w, 1))} was booked in, at the next free hour` },
  { key: 'broadcast', title: 'Text everybody at once', order: 'message.many', asks: /^(?!.*\be-?mail).*\b(?:broadcast|blast|(?:mass|bulk|group) (?:text|message|sms))|^(?!.*\be-?mail).*\b(?:text|write|message|whatsapp|sms|send)\b.*\b(?:everybody|everyone|all|many|a lot of|lots|at once|list|multiple|customers|clients|contacts)\b/i,
    steps: (w) => { const made = since('campaigns'); return [
      { go: '/marketing/sms', say: 'One text to all your customers.' }, { press: 'marketing.newCampaign', say: 'Create text.' }, { look: 'To', say: 'Everybody, or only the ones you pick.' }, { type: w.words || idea('text')?.parts[0] || 'Hi {first}, we have openings this week. Want one?', into: 'marketing.body', say: 'You write it once. Everybody gets their own name.' }, { press: 'marketing.send', say: 'And it goes out.' }, { press: 'marketing.sendNow', maybe: true }, { result: made, say: 'Here you see who got it and who answered.' }]; },
    did: () => 'a text went out to the whole list' },
  { key: 'email', title: 'Send an email campaign', order: 'campaign.make', asks: /\b(?:e-?mail|newsletter)\b.*\b(?:campaign|everybody|everyone|all|blast|many|customers|clients|list|marketing)|\b(?:campaign|newsletter)\b/i,
    steps: (w) => { return [
      { go: '/marketing/email?tab=emails', say: 'Your emails to everybody stand here.' }, { press: 'marketing.newCampaign', say: 'Create campaign.' }, { type: w.what || idea('email')?.parts[0] || 'A small thank you', into: 'Subject', say: 'The line they see first.' }, { type: w.words || idea('email')?.parts[1] || 'Hi {first}, thank you for being with us.', into: 'marketing.body', say: 'And what you want to tell them.' }, { press: 'marketing.send', say: 'Send, now or on a day.' }, { press: 'marketing.sendNow', maybe: true, say: 'One more look, and out it goes.' }, { look: 'Delivered', say: 'And here you see who got it and who opened it.' }]; },
    did: () => 'an email went out to the whole list' },
  { key: 'workflow', title: 'Build an automation', order: 'automation.make', asks: /\b(?:workflow|automat|by itself|follow(?:ing)? up|rules?\b)/i,
    steps: () => { const made = since('workflows'), i = hand(), o = i && ordersOf(i)[0].args; return [
      { go: '/automations', say: 'Everything here happens by itself.' }, { press: 'automations.addButton', say: 'Create workflow.' }, { press: 'Start from Scratch' }, { press: 'automations.addTrigger', say: 'First: what starts it?' }, { press: o ? PRESS[startsWith(i)]! : 'Customer replied', say: short(o?.when ?? 'Somebody writes') }, { press: 'Save', maybe: true }, { press: 'automations.add', say: 'Then: what should happen?' }, { press: 'Send SMS', say: 'They get a text.' }, ...(o ? [{ type: first_(o.steps), into: 'Message', say: 'In your own words, and with their name.' }] : []), { press: 'Save', maybe: true }, { press: 'Publish', say: 'Switch it on.' }, { result: made, say: i ? short(i.name) : 'From now on it runs by itself.' }]; },
    did: () => { const i = hand(); return i ? `an automation for his own trade stands there, "${i.name}": it starts when ${ordersOf(i)[0].args.when}, and they get a text` : 'an automation stands there'; } },
  { key: 'deal', title: 'Put a job on the board', order: 'deal.add', asks: /\b(?:add|new|make|create|put|open)\b.*\b(?:opportunit|deal|job|order|case|loan|policy|project|matter|trip|party)/i,
    steps: (w) => { const c = one(w, 2), made = since('opportunities'), t = thing(); return [
      { go: '/opportunities', say: 'Every job, from the first call to paid.' }, { press: 'opportunities.add', say: 'A new one goes in here.' }, { type: full(c), into: 'Primary contact name', say: `It's for ${c.firstName}.` }, { type: `${c.lastName}, ${t.name}`, into: 'Enter opportunity name', say: 'What it\'s about.' }, { type: String(t.price), into: 'Enter value', say: 'What it\'s worth.' }, { press: 'Create' }, { result: made, say: 'And it stands on your board.' }]; },
    did: (w) => `a new job for ${full(one(w, 2))} stands on the board` },
  { key: 'move', title: 'Move a job along', order: 'deal.move', asks: /\b(?:move|drag|push|change)\b.*\b(?:step|stage|board|card|deal|loan|order|case|job|opportunit|pipeline)/i,
    steps: () => { const s = S(), p = s.pipelines[0], l = p?.stages ?? [], o = s.opportunities.filter((x) => x.pipelineId === p?.id && x.status === 'open').map((x) => ({ x, i: l.findIndex((y) => y.id === x.stageId) })).filter(({ i }) => i >= 0 && i < l.length - 1).sort((a, b) => a.i - b.i)[0], to = l[(o?.i ?? 0) + 1]; return o ? [
      { go: '/opportunities', say: 'Every column is a step.' }, { look: { id: o.x.id }, say: `${o.x.name.split(',')[0]} stands in ${l[o.i].name}.` }, { carry: { id: o.x.id }, to: { id: to.id, text: to.name }, say: `I drag it to ${to.name}.`, drops: () => S().moveOpportunity(o.x.id, to.id) }, { result: { id: o.x.id }, say: 'The texts for this step go out by themselves.' }] : []; },
    did: () => 'one card moved to the next step' },
  { key: 'reply', title: 'Answer a customer', order: 'message.send', asks: /\b(?:text|write|message|whatsapp|answer|reply|talk to|send)\b/i,
    steps: (w) => { const c = talker(w), words = w.words || says(c.firstName); return [
      { go: '/conversations', say: 'Texts, WhatsApp and emails, all in one place.' }, { press: { text: `Talk with ${full(c)}` }, say: `Here's everything with ${c.firstName}.` }, { press: 'Type a message', maybe: true }, { type: words, into: 'conversations.words', say: 'You write it here.' }, { press: 'conversations.sendButton', say: 'And it\'s on their phone.' }, { result: { text: words.slice(0, 40) }, say: 'The answer comes in right below.' }]; },
    did: (w) => `a text went to ${full(talker(w))}` },
  { key: 'review', title: 'Ask for a review', order: 'review.ask', asks: /\b(?:reviews?|stars|google rating|feedback)\b/i,
    steps: (w) => { const c = one(w); return [
      { go: '/reputation?tab=requests', say: 'This is how you get more stars.' }, { press: 'reputation.requestButton', say: 'Send Review Request.' }, { press: { text: full(c) }, say: `${c.firstName} was happy, so ${c.firstName} gets it.` }, { press: 'reputation.requestSubmit', say: 'One press on their phone, and it\'s on Google.' }, { result: { text: full(c) }, say: 'And you see who did it.' }]; },
    did: (w) => `${full(one(w))} was asked for a review` },
  { key: 'object', title: 'Make a list of your own', order: 'list.make', asks: /\b(?:custom object|own list|list of my own|custom list|objects?)\b/i,
    steps: (w) => { const made = since('lists'), l = idea('list'), f = (l?.parts[0] ?? '').split(/\s*;\s*/).map((x) => x.split(':')[0]), n = w.what || l?.name || 'Keys', one_ = n.replace(/ies$/, 'y').replace(/(ch|sh|x|ss)es$/, '$1').replace(/([^s])s$/, '$1'); return [
      { go: '/settings/objects', say: 'Anything you keep track of can have its place.' }, { press: 'settings.addConfig', say: 'Add custom object.' }, { type: one_, into: 'Custom object (singular)', say: short(`Let's say, ${n[0].toLowerCase()}${n.slice(1)}`) }, { type: w.what ? `${one_} number` : f[0] || `${one_} number`, into: 'Primary display field', say: 'What you want to write down.' }, { look: 'Kind of field 2', say: 'And whose it is.' }, { press: 'Create object', say: 'Done.' }, { result: made, say: 'It\'s in your menu, like it was always there.' }]; },
    did: (w) => `a list, ${w.what || idea('list')?.name || 'Keys'}, stands in the menu` },
  { key: 'pipeline', title: 'Make your own steps', order: 'board.make', asks: /\b(?:pipelines?|(?:own|new|my) (?:steps|stages|board)|change the (?:steps|stages))\b/i,
    steps: (w) => { const made = since('pipelines'), b = idea('board'), n = w.what || b?.name || 'Big jobs'; return [
      { go: '/opportunities?tab=pipelines', say: 'Your board has the steps you want.' }, { press: 'opportunities.createPipelineBtn', say: 'Create pipeline.' }, { type: n, into: 'Pipeline name', say: 'It gets a name.' }, { look: 'Stage 1', say: 'And these are the steps, one under the other.' }, { type: b?.parts[0]?.split(/\s*;\s*/)[0] || 'First talk', into: 'Stage 1', say: 'You call them what you want.' }, { press: 'Create', say: 'That\'s it.' }, { result: made, say: 'Now it\'s a board of its own.' }]; },
    did: (w) => `a board called ${w.what || idea('board')?.name || 'Big jobs'} with its own steps stands there` },
  { key: 'field', title: 'Add a field of your own', order: 'customfield.make', asks: /\b(?:custom fields?|own fields?|add a field|extra (?:field|info|question)|keep track of)\b/i,
    steps: (w) => { const n = w.what || idea('field')?.name || 'Gate code'; return [
      { go: '/settings/fields', say: 'What do you want to know about a customer?' }, { press: 'settings.addConfig', say: 'Create field.' }, { type: n, into: 'Field name', say: short(`Let's say, ${n[0].toLowerCase()}${n.slice(1)}`) }, { look: 'Field type', say: 'Words, a number, a date, a list to pick from.' }, { press: { text: 'Create field' }, say: 'Create field.' }, { result: { text: n }, say: 'Now it stands on every customer.' }]; },
    did: (w) => `the field "${w.what || idea('field')?.name || 'Gate code'}" stands on every customer` },
  { key: 'link', title: 'Get paid with a link', order: 'link.make', asks: /\b(?:payment link|pay(?:ing)? (?:online|by (?:card|text|link))|take (?:credit )?cards?|get paid|collect (?:money|payment))\b/i,
    steps: () => [
      { go: '/payments?tab=links', say: 'One link, and they pay by card.' }, { press: 'payments.createLink', say: 'Create New Payment Link.' }, { look: 'What can they buy', say: 'You pick what it\'s for.' }, { press: 'payments.makeLink', say: 'Create.' }, { look: 'payments.linkRow', say: 'Send it in a text, or put it on your website.' }],
    did: () => 'a link to pay by card stands there' },
  { key: 'estimate', title: 'Send a price', order: 'estimate.make', asks: /\b(?:estimates?|quotes?|proposals?|(?:send|give|make)\b.*\bprice)\b/i,
    steps: (w) => { const c = one(w, 1), t = thing(), made = since('estimates'); return [
      { go: '/payments?tab=estimates', say: 'Every price you gave, and who said yes.' }, { press: 'payments.createEstimate', say: 'New Estimate.' }, { type: full(c), into: 'payments.customer', say: `For ${c.firstName}.` }, { press: { text: full(c) }, maybe: true }, { type: t.name, into: 'Item 1', say: 'What you\'ll do.' }, { type: String(w.amount?.replace(/[^\d.]/g, '') || t.price), into: 'Price 1', say: 'And the price.' }, { press: 'payments.invoiceSubmit', say: 'Send.' }, { press: 'payments.sendNow', maybe: true }, { result: made, say: 'They say yes on the phone, and it\'s a bill.' }]; },
    did: (w) => `a price went to ${full(one(w, 1))}` },
  { key: 'product', title: 'Put in a price', order: 'price.change', asks: /\b(?:products?|price list|items?|services? (?:and|with) prices?)\b/i,
    steps: (w) => { const made = since('products'), n = w.what || another(); return [
      { go: '/payments?tab=products', say: 'Your price list.' }, { press: 'payments.createProduct', say: 'Create Product.' }, { type: n, into: 'Name *', say: 'What it\'s called.' }, { type: w.amount?.replace(/[^\d.]/g, '') || '250', into: 'Price *', say: 'What it costs.' }, { look: 'Billed', say: 'Once, or every month.' }, { press: 'payments.saveProduct', say: 'Save.' }, { result: made, say: 'Now it\'s one press on every bill.' }]; },
    did: (w) => `${w.what || another()} stands on the price list` },
  { key: 'user', title: 'Add somebody of your team', order: 'staff.new', asks: /\b(?:workers?|employees?|staff|users?|team ?mates?|my (?:guys?|people|team|wife|partner|secretary))\b/i,
    steps: (w) => { const made = since('users'), n = w.who || 'Shlomo Green'; return [
      { go: '/settings/staff', say: 'Everybody who works with you.' }, { press: 'settings.addConfig', say: 'Add user.' }, { type: first(n), into: 'First name', say: 'The name.' }, { type: last(n) || 'Green', into: 'Last name' }, { type: `${first(n).toLowerCase()}@yourbusiness.com`, into: 'Email', say: 'The email they sign in with.' }, { look: 'User role', say: 'And what they\'re allowed to see.' }, { press: 'Next' }, { press: { text: 'Save' }, maybe: true }, { press: { text: 'Add user' }, maybe: true }, { result: made, say: 'Everybody has their own sign-in.' }]; },
    did: (w) => `${w.who || 'Shlomo Green'} works in it now, with a sign-in of their own` },
  { key: 'task', title: 'Give somebody a task', order: 'task.add', asks: /\b(?:tasks?|to.?dos?|remind me|remember)\b/i,
    steps: (w) => { const c = one(w), made = since('tasks'); return [
      { go: '/productivity?tab=tasks', say: 'What has to be done, and by whom.' }, { press: 'tasks.addButton', say: 'Add task.' }, { type: w.what || `Call ${full(c)}`, into: 'tasks.title', say: 'You write what it is.' }, { look: 'Assignee', say: 'Who does it.' }, { look: 'Dates', say: 'And until when.' }, { press: 'productivity.create-task-submit', say: 'Save.' }, { result: made, say: 'It reminds them by itself.' }]; },
    did: () => 'a task stands on the list' },
  { key: 'form', title: 'Make a form', order: 'form.make', asks: /\b(?:forms?|questionnaire|sign ?up sheet|intake)\b/i,
    steps: () => [
      { go: '/sites?tab=forms', say: 'Your forms, for the website or in a text.' }, { press: 'form.new', say: 'Create form.' }, { look: 'Your name', say: 'Name and phone stand there already.' }, { press: 'Radio', say: 'One more question is one press.' }, { press: 'Settings', say: 'Settings.' }, { look: 'After it\'s sent', say: 'And what they read afterwards.' }, { press: 'Integrate', say: 'Integrate.' }, { look: 'Put it on the website', say: 'On your website, and every answer lands here.' }],
    did: () => 'a form stands there, ready for the website' },
  { key: 'website', title: 'Make a website', order: 'page.make', asks: /\b(?:web ?sites?|web ?pages?|landing pages?|funnels?)\b/i,
    steps: () => [
      { go: '/sites?tab=websites', say: 'Your website is in here too.' }, { press: 'sites.newSite', say: 'New website.' }, { look: 'Top', say: 'It comes with everything on it.' }, { look: 'Reviews', say: 'Your reviews go on with one press.' }, { press: 'Calendar', say: 'And they can book right there.' }, { look: 'Publish', say: 'One more press, and it\'s online.' }],
    did: () => 'a website of his own stands there, not online yet' },
  { key: 'teach', only: true, title: 'Teach the AI', order: 'knowledge.make', asks: /\b(?:teach|train|knowledge|(?:ai|it|he|she|agent)\b.*\b(?:know|learn|answer|say)s?)\b/i,
    steps: () => [
      { go: '/ai/knowledge', say: 'Everything the AI knows about you.' }, { press: 'knowledge.create.ai', say: 'It can write it down by itself.' }, { look: 'Your services', say: 'From your prices, your hours, your website.' }, { type: 'We come the same day. A visit is free when we do the job.', into: 'What should your agents know', say: 'Or you tell it something, in your own words.' }, { look: 'Create', say: 'From then on it answers that way.' }],
    did: () => 'he saw where the AI learns what to say' },
  { key: 'reel', title: 'Make a Reel', order: 'post.write', asks: /\b(?:(?:make|post|do|have|put|upload)\b.*\b)?(?:reels?|short videos?|videos? (?:on|for|to) (?:instagram|facebook|tik ?tok|youtube))\b/i,
    steps: (w) => { const made = since('posts'); return [
      { go: '/marketing/email?tab=social', say: 'All your pages, from one place.' }, { press: 'Back to the planner', maybe: true }, { press: 'social.new', say: 'New Post.' }, { press: 'Instagram', say: 'For Instagram.' }, { press: 'Google listing' }, { press: { text: 'Reel' }, say: 'And it\'s a Reel.' }, { press: 'Add a video', say: 'Now the video.' }, { press: top('build.picture'), say: 'From your phone, or one of these.' }, { type: w.words || `${thing().name}, start to finish.`, into: 'social.text', say: 'One line under it.' }, { look: 'social.preview', say: 'That\'s how they see it.' }, { press: 'social.now', say: 'Post now.' }, { result: made, say: 'It\'s out. Look, the first likes.' }]; },
    did: () => 'a Reel went out on Instagram and Facebook' },
  { key: 'post', title: 'Post it everywhere', order: 'post.write', asks: /\b(?:posts?|facebook|instagram|social|linked ?in|tik ?tok)\b/i,
    steps: (w) => { const made = since('posts'); return [
      { go: '/marketing/email?tab=social', say: 'All your pages, from one place.' }, { press: 'Back to the planner', maybe: true }, { press: 'social.new', say: 'New Post.' }, { press: 'Instagram', say: 'You pick where it goes.' }, { type: w.words || line(idea('post')?.parts[0]) || 'We have two openings this week. Call us, or just write here.', into: 'social.text', say: 'You write it once.' }, { press: 'Add a picture', say: 'A picture with it.' }, { press: top('build.picture'), say: 'This one.' }, { look: 'Day', say: 'Now, or on a day you pick.' }, { press: 'social.now', say: 'Post now.' }, { result: made, say: 'It\'s out everywhere, and the likes come in.' }]; },
    did: () => 'a post went out on Facebook, Instagram and Google' },
  { key: 'comment', title: 'Answer a comment', asks: /\bcomments?\b/i,
    steps: () => [
      { go: '/marketing/email?tab=social', say: 'What people write under your posts.' }, { press: 'Back to the planner', maybe: true }, { press: { text: 'Comments' }, say: 'All of it in one list.' }, { press: top('comment.answer'), say: 'Answer.' }, { type: 'Thank you! Call us, and we find you a time.', into: 'comment.words', say: 'You write it right here.' }, { press: 'comment.send', say: 'And it stands under the post.' }],
    did: () => 'a comment under a post has an answer' },
  { key: 'coupon', title: 'Make a coupon', order: 'coupon.make', asks: /\b(?:coupons?|discounts?|promo)\b/i,
    steps: () => { const made = since('coupons'); return [
      { go: '/payments?tab=coupons', say: 'Coupons for bills and for the store.' }, { press: 'payments.createCoupon', say: 'Create Coupon.' }, { type: 'Winter', into: 'Coupon name', say: 'A name for you.' }, { type: 'WINTER10', into: 'Coupon code', say: 'And the code they type.' }, { type: '10', into: 'Percent off', say: 'Ten percent.' }, { press: { text: 'Create' }, say: 'Create.' }, { result: made, say: 'And it counts who used it.' }]; },
    did: () => 'the coupon WINTER10 stands there' },
  { key: 'import', only: true, title: 'Bring your customers over', order: 'contact.bring', asks: /\b(?:import|excel|spread ?sheet|csv|bring\b.*\b(?:over|in)|(?:from|my) (?:old|other) (?:system|program)|move\b.*\b(?:list|customers|data))\b/i,
    steps: () => [
      { go: '/contacts', say: 'Your list can be here today.' }, { press: 'Import', say: 'Import.' }, { look: 'Start CSV import', say: 'From Excel, or from your old program.' }, { look: 'Tell us which one', say: 'Or our team does it for you.' }],
    did: () => 'he saw how his list comes over' },
  { key: 'calendar', title: 'Let them book by themselves', order: 'calendar.add', asks: /\b(?:round robin|booking (?:page|link)|book (?:online|by themselves|themselves)|new calendar|calendar for|my (?:hours|availability)|(?:customers|clients|people|they|patients) (?:to |can )?book)\b/i,
    steps: () => { const made = since('calendars'); return [
      { go: '/calendars?tab=settings', say: 'A calendar for each thing people book.' }, { press: 'New calendar', say: 'New calendar.' }, { press: 'Round robin', say: 'Your team in turn, or always the same one.' }, { type: 'Free estimate', into: 'Calendar name', say: 'What they see when they book.' }, { press: 'Booking rules', say: 'Booking rules.' }, { look: 'Minimum notice', say: 'Nobody books in the next ten minutes.' }, { press: 'Create', say: 'Create.' }, { result: made, say: 'It has its own link. Send it, or put it online.' }]; },
    did: () => 'a calendar for free estimates stands there, with its own link' },
  { key: 'phone-ai', only: true, title: 'The AI on the phone', asks: /\b(?:answer|pick(?:s|ing)? up)\b.*\b(?:phones?|calls?)\b|\b(?:ai|agent|robot)\b.*\b(?:phones?|calls?|voice)\b|\b(?:phone|voice) (?:ai|agent|robot|bot)\b/i,
    steps: () => [
      { go: '/ai/voice', say: 'It picks up the phone when you can\'t.' }, { press: 'Create Agent', say: 'Create Agent.' }, { look: 'voice.job', say: 'You tell it what to do, like a new secretary.' }, { type: 'If it\'s urgent, ring my phone.', into: 'voice.tell', say: 'Anything more, in plain words.' }, { look: 'Calendar it books on', say: 'It books people right into your calendar.' }, { look: 'voice.startCall', say: 'You can talk to it before anybody else does.' }, { press: 'voice.publish', say: 'One press, and it answers.' }],
    did: () => 'he saw how an agent for the phone is made, and what it does' },
  { key: 'chat-ai', only: true, title: 'The AI in your texts', asks: /\b(?:ai|agent|robot|bot)\b.*\b(?:whatsapp|texts?|messages?|chats?|dms?|instagram|facebook)\b|\b(?:whatsapp|texts?|messages?|chats?)\b.*\b(?:ai|by (?:itself|themselves)|automatic(?:ally)?)\b/i,
    steps: () => [
      { go: '/ai/conversation', say: 'It answers your texts, day and night.' }, { press: 'Create Agent', say: 'Create Agent.' }, { look: 'ai.channel.sms', say: 'Texts, WhatsApp, Instagram, Facebook, your website.' }, { look: 'Knowledge base it answers from', say: 'It answers from what you told it, nothing else.' }, { look: 'Who gets what it can\'t answer', say: 'What it doesn\'t know goes to one of you.' }, { look: 'Suggestive', say: 'It only suggests, and you press send.' }, { press: 'Auto-pilot', say: 'Or it answers alone.' }],
    did: () => 'he saw how an agent for the texts is made' },
  { key: 'whatsapp', title: 'Send a WhatsApp', order: 'message.send', asks: /\b(?:write|send|answer|reply)\b.*\bwhats ?app\b(?!.*\b(?:every(?:body|one)?|all|campaign|list|many|by itself)\b)/i,
    steps: (w) => { const l = talker(w), words = w.words || says(l.firstName); return [
      { go: '/conversations', say: 'Your WhatsApp stands in here too.' }, { press: { text: `Talk with ${full(l)}` }, say: `This is ${l.firstName}.` }, { press: 'conversations.channel', say: 'Text, WhatsApp or email.' }, { press: 'conversations.way.whatsapp', say: 'WhatsApp.' }, { type: words, into: 'conversations.words', say: 'You write it here.' }, { press: 'conversations.sendButton', say: 'Send.' }, { result: { text: words.slice(0, 40) }, say: `${l.firstName} has it on WhatsApp.` }]; },
    did: (w) => `a WhatsApp went to ${full(talker(w))}` },
  { key: 'mail', title: 'Write an email', order: 'message.send', asks: /\b(?:write|send|answer|reply)\b.*\be-?mails?\b(?!.*\b(?:every|all|campaign|everybody|list|many)\b)/i,
    steps: (w) => { const l = talker(w), words = w.words || `Hi ${l.firstName}, here's what we talked about.`; return [
      { go: '/conversations', say: 'Emails stand here too.' }, { press: { text: `Talk with ${full(l)}` }, say: `This is ${l.firstName}.` }, { press: 'conversations.channel', say: 'Text, WhatsApp or email.' }, { press: 'conversations.way.email', say: 'Email.' }, { type: 'What we talked about', into: 'Enter subject', say: 'The first line.' }, { type: words, into: 'conversations.words', say: 'And the email.' }, { press: 'conversations.sendButton', say: 'Send.' }, { result: { text: 'What we talked about' }, say: 'It stands with everything else you wrote.' }]; },
    did: (w) => `an email went to ${full(talker(w))}` },
  { key: 'call', only: true, title: 'Call a customer', order: 'phone.call', asks: /\b(?:call|phone|ring|dial)\b.*\b(?:customers?|clients?|somebody|someone|him|her|them|people|from here)\b|\b(?:make|do) (?:a |phone )?calls?\b|\bdialer\b/i,
    steps: (w) => { const c = talker(w); return [
      { go: '/conversations', say: 'You call from right here.' }, { press: 'topbar.dialer', say: 'The phone.' }, { type: full(c), into: 'Name or number', say: 'A name, or a number.' }, { press: 'phone.callButton', say: 'And it rings.' }, { look: () => find('phone.hangUp') ?? undefined, say: `It rings at ${c.firstName}. You just talk.` }]; },
    did: (w) => `it rings at ${full(talker(w))}` },
  { key: 'missed', only: true, title: 'A call you missed', asks: /\bmiss(?:ed|ing)?\b.*\b(?:calls?|phone)\b|\b(?:calls?|phone)\b.*\bmiss|\bvoice ?mail\b/i,
    steps: () => [
      { go: '/phone', say: 'Every call, in and out.' }, { press: 'Missed', say: 'Here nobody picked up.' }, { look: top('phone.callRow'), say: 'It can text them back by itself.', maybe: true }, { press: 'Answered by AI', say: 'And these the AI took for you.' }, { look: top('phone.callRow'), say: 'What was said stands right there.' }],
    did: () => 'he saw the missed calls and the ones the AI took' },
  { key: 'owes', only: true, title: 'Who owes you money', asks: /\b(?:owe[sd]?|unpaid|overdue|late (?:payers?|payments?)|(?:did\s?n.t|haven.t|not) (?:pay|paid)|chas(?:e|ing)|remind(?:er)?s?\b.*\b(?:pay|bill|invoice)|(?:pay|bill|invoice)s?\b.*\bremind)/i,
    steps: () => [
      { go: '/payments?tab=invoices', say: 'Who paid, and who didn\'t.' }, { look: 'Overdue', say: 'This much is late.' }, { go: '/payments?tab=settings&part=remind', say: 'You don\'t have to call anybody.' }, { look: 'The day it\'s due', say: 'It writes to them on the day.' }, { press: '7 days after it was due', say: 'Again a week later? One press.' }, { look: 'payments.reminders', say: 'Or a whole automation, until it\'s paid.', maybe: true }],
    did: () => 'he saw who owes him money and how the reminders go out by themselves' },
  { key: 'sign', title: 'Get something signed', order: 'paper.make', asks: /\b(?:sign(?:ed|ature|ing)?|contracts?|agreements?|leases?|documents?|papers?|paperwork)\b/i,
    steps: (w) => { const c = one(w), made = since('papers'); return [
      { go: '/payments?tab=documents', say: 'Everything that has to be signed.' }, { press: 'payments.createDocument', say: 'New.' }, { press: { text: 'New Document' } }, { type: full(c), into: 'payments.customer', say: `It's for ${c.firstName}.` }, { press: { text: full(c) }, maybe: true }, { look: 'Add an Element', say: 'Words, prices, a line to sign on.' }, { press: 'payments.savePaperSend', say: 'Send.' }, { press: 'payments.sendNow', maybe: true, say: 'They sign with a finger, on the phone.' }, { result: made, say: 'And you see the moment it\'s signed.' }]; },
    did: (w) => `a paper to sign went to ${full(one(w))}` },
  { key: 'summary', only: true, title: 'The whole story in short', asks: /\b(?:summar(?:y|ize|ise)|short version|what happened with|the story)\b/i,
    steps: () => [
      { go: '/opportunities', say: 'You don\'t have to read through everything.' }, { press: { id: S().opportunities.find((x) => x.pipelineId === S().pipelines[0]?.id && x.status === 'open')?.id ?? '' }, say: 'I open one.' }, { press: 'opportunities.summarize', say: 'Summarize.' }, { result: 'summary.card', say: 'The whole story, and what to do next.' }],
    did: () => 'he saw one job summarized, with the next step' },
  { key: 'filter', only: true, title: 'Find the right customers', asks: /\b(?:filter|smart lists?|segment|find\b.*\b(?:customers|clients|people|who)|(?:customers|clients|people) (?:who|that|from (?!excel|my|an?\b|the\b|another)|in)|only the ones|sort)\b/i,
    steps: () => [
      { go: '/contacts', say: 'Who hasn\'t been here for a while?' }, { press: 'contacts.advancedFiltersButton', say: 'Filters.' }, { press: 'Add filter' }, { look: 'Last activity', say: 'By when they were last here.' }, { look: 'City', say: 'Or by town.' }, { press: 'Tags', say: 'Or by a tag you gave them.' }, { look: 'contacts.applyFilters', say: 'And only those stand there.' }],
    did: () => 'he saw how to find only some of his customers' },
  { key: 'gift', title: 'Sell a gift card', order: 'giftcard.sell', asks: /\bgift ?cards?\b/i,
    steps: (w) => { const c = one(w), made = since('giftCards'); return [
      { go: '/payments?tab=gift-cards', say: 'Gift cards, and what\'s left on each.' }, { press: 'Create Gift Card', say: 'Create Gift Card.' }, { type: full(c), into: 'payments.customer', say: `${c.firstName} buys one.` }, { press: { text: full(c) }, maybe: true }, { press: { text: '$100' }, say: 'A hundred dollars.' }, { press: 'payments.sellGift', say: 'Sell it.' }, { result: made, say: 'It goes out by text, with a code on it.' }]; },
    did: (w) => `a gift card for $100 was sold to ${full(one(w))}` },
  { key: 'monthly', title: 'Charge every month', order: 'invoice.monthly', asks: /\b(?:recurring|every month|monthly|subscriptions?|auto ?pay|membership fees?)\b/i,
    steps: (w) => { const c = one(w, 2), t = thing(), made = since('invoices'); return [
      { go: '/payments?tab=recurring', say: 'Bills that go out by themselves.' }, { press: { text: 'New' }, say: 'New.' }, { type: full(c), into: 'payments.customer', say: `For ${c.firstName}.` }, { press: { text: full(c) }, maybe: true }, { type: t.name, into: 'Item 1', say: 'What it\'s for.' }, { type: String(t.price), into: 'Price 1' }, { look: 'payments.repeats', say: 'Every month, every week, you say.' }, { press: 'payments.invoiceSubmit', say: 'Send, once and never again.' }, { press: 'payments.sendNow', maybe: true }, { result: made, say: 'From now on it goes out by itself.' }]; },
    did: (w) => `${full(one(w, 2))} gets a bill every month from now on` },
  { key: 'status', title: 'Post a WhatsApp status', order: 'status.post', asks: /\bstatus(?:es)?\b/i,
    steps: (w) => { const made = since('statuses'), words = w.words || line(idea('post')?.parts[0]) || 'Two openings this week. Write us here!'; return [
      { go: '/whatsapp-status', say: 'Your WhatsApp status, planned ahead.' }, { press: 'New status', say: 'New status.' }, { type: words, into: 'status.words', say: 'What everybody should see.' }, { look: 'Pick a time', say: 'Now, or on a day you pick.' }, { press: 'status.send', say: 'Post now.' }, { result: made, say: 'And it tells you who looked.' }]; },
    did: () => 'a WhatsApp status went up' },
  { key: 'ticket', title: 'Somebody has a problem', order: 'ticket.add', asks: /\b(?:tickets?|complaints?|problems?|help ?desk|support)\b/i,
    steps: (w) => { const c = one(w), made = since('tickets'); return [
      { go: '/tickets', say: 'Every problem, until it\'s solved.' }, { press: 'New ticket', say: 'New ticket.' }, { type: w.what || word('ticket', ['Wrong amount on the bill', `Asks about his ${thing().name.toLowerCase()}`, 'Wants to talk to the boss', 'Wrote twice, no answer yet']), into: 'Ticket name', say: 'What\'s wrong.' }, { press: 'Raised by', say: `It's ${c.firstName}.` }, { type: full(c), into: 'Search contacts' }, { press: { text: full(c), near: c.email || c.phone } }, { look: 'Assignee', say: 'Who takes care of it.', maybe: true }, { press: 'tickets.create', say: 'Create.' }, { result: made, say: 'Nobody forgets it.' }]; },
    did: () => 'a ticket stands there until it\'s solved' },
  { key: 'widget', only: true, title: 'A chat on your website', asks: /\b(?:chat (?:box|widget|on)|live chat|website chat|chat\b.*\bwebsite)\b/i,
    steps: () => [
      { go: '/sites?tab=chat-widget', say: 'A small chat on your website.' }, { press: { text: 'New' }, say: 'New.' }, { press: 'Live chat' }, { look: 'First words', say: 'This is what they read first.' }, { look: 'Write', say: 'They write here, and it lands with you.' }, { look: 'Copy the code', say: 'One line on your website. We put it in.' }],
    did: () => 'he saw the chat for his website' },
  { key: 'number', only: true, title: 'Your own phone number', asks: /\b(?:phone numbers?|(?:own|new|my|second|local) number|port|area code)\b/i,
    steps: () => [
      { go: '/settings/phones', say: 'Your numbers. You can keep the one you have.' }, { press: 'Add Number', say: 'Add Number.' }, { look: 'Area code', say: 'You pick the area.' }, { look: 'Forward calls to', say: 'It rings on your own phone too.' }, { look: 'Call Timeout', say: 'And after so long, the AI takes it.' }],
    did: () => 'he saw how a phone number of his own is added' },
  { key: 'store', only: true, title: 'Sell online', asks: /\b(?:online (?:store|shop)|e-?commerce|web ?shop|sell (?:online|things|products)|store)\b/i,
    steps: () => [
      { go: '/sites?tab=stores', say: 'A store of your own.' }, { press: 'New store', say: 'New store.' }, { look: 'Words on top of the shop', say: 'What it says on top.' }, { look: 'The shop is open', say: 'Open or closed, one press.' }, { press: 'shop.open', say: 'And this is what they see.' }],
    did: () => 'he saw a store of his own' },
  { key: 'course', only: true, title: 'Teach it online', asks: /\b(?:courses?|lessons?|classes online|member(?:s|ship) (?:area|site)|students?)\b/i,
    steps: () => [
      { go: '/memberships?tab=courses', say: 'What you know, as a course.' }, { press: 'Create New', say: 'Create New.' }, { look: 'Create using Ask AI', say: 'The AI writes it with you.' }, { look: 'courses.page', say: 'And you see who finished it.' }],
    did: () => 'he saw how a course is made' },
  { key: 'report', only: true, title: 'Where your customers come from', asks: /\b(?:reports?|numbers|statistics|analytics|how much (?:did|do|have) (?:i|we)|where\b.*\bcome from|which ads?|advertis)/i,
    steps: () => [
      { go: '/reporting?tab=attribution', say: 'What brought them to you.' }, { look: { text: 'Total leads' }, say: 'So many wrote or called.' }, { look: { text: 'Revenue by source' }, say: 'And this is what each one brought in.' }, { go: '/reporting?tab=custom', say: 'Or a report of your own.' }, { look: 'What do you want to see', say: 'You just write what you want to see.' }],
    did: () => 'he saw where his customers come from' },
  { key: 'qr', title: 'Make a QR code', order: 'qr.make', asks: /\bqr\b/i,
    steps: (w) => { const made = since('qrCodes'), n = w.what || word('qr', ['On the counter', 'On the door', 'On the bill', 'On the bag', 'On the car']); return [
      { go: '/sites?tab=qr-codes', say: 'They scan it, and it opens what you want.' }, { press: 'Create QR code', say: 'Create QR code.' }, { type: n, into: 'QR name', say: 'A name for you.' }, { press: 'Review link', say: 'It can open your reviews.' }, { press: { text: 'Save' }, say: 'Save.' }, { result: made, say: 'Print it. You can change it later.' }]; },
    did: () => 'a QR code stands there, ready to print' },
  { key: 'many', only: true, title: 'Many customers at once', asks: /\b(?:bulk|(?:many|several|a few|a bunch|lots|all)\b.*\b(?:at once|together|same time)|select (?:many|several|all)|mass)\b/i,
    steps: () => { const l = people().slice(0, 40), on = () => l.map((c) => ({ text: `Choose ${full(c)}` })).filter((t) => find(t)), a = () => on()[0], b = () => on()[1]; return [
      { go: '/contacts', say: 'You can do a thing for many at once.' }, { press: a, say: 'You tick who you mean.' }, { press: b, say: 'As many as you want.' }, { look: 'contacts.bulkBar', say: 'Write to them, tag them, move them, all together.' }, { look: 'contacts.advancedFiltersButton', say: 'Or you filter first, and take them all.' }]; },
    did: () => 'he saw how something is done for many customers at once' },
];
/** Which one answers his words: the one with the most of them. "How do I email all my customers" is the email, not the text. */
export const fits = (words: string): Show | undefined => fitting(words)?.show;
/** `sure`: how many of his words said it. One word alone ("text", "form") may mean something else. */
export function fitting(words: string): { show: Show; sure: number } | undefined {
  const w = words.replace(/[’`]/g, '\'').toLowerCase(), named = SHOWS.find((s) => s.title.toLowerCase() === w.replace(/[^\w ]+$/, '').trim()); if (named) return { show: named, sure: 9 }; let best: Show | undefined, n = 0;
  for (const s of SHOWS) { const m = w.match(s.asks); if (!m) continue; const k = m[0].split(/\s+/).length + (s.title.toLowerCase().split(' ').filter((x) => x.length > 3 && w.includes(x)).length) * 2; if (k > n) { n = k; best = s; } } return best && { show: best, sure: n };
}
/** What he may want to see next, by its name: what visitors ask most first, nothing he saw already. */
const FIRST = ['broadcast', 'invoice', 'appointment', 'review', 'phone-ai', 'owes', 'workflow', 'sign', 'missed', 'status', 'summary', 'deal'], saw = { who: undefined as unknown, keys: new Set<string>() };
const his = () => { if (saw.who !== S().visitor) { saw.who = S().visitor; saw.keys.clear(); } return saw.keys; };
export const seen = (key: string) => { his().add(key); };
/** Never the same three for everybody: where it begins goes by who stands there, and the phone only comes when he has seen the others. */
export const more = (n = 3): string[] => { const at = [...`${S().account.name}${S().visitor ?? ''}`].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7), calls = ['phone-ai', 'missed'], l = FIRST.filter((k) => !calls.includes(k)), i = at % l.length; return [...l.slice(i), ...l.slice(0, i), ...calls].filter((k) => !his().has(k)).slice(0, n).map((k) => byKey(k)!.title); };
export const byKey = (key: string) => SHOWS.find((s) => s.key === key);
