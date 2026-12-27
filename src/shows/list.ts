/**
 * What he can show, step after step, on the real page. The first ones are what visitors ask most. Each works in every trade (scripts/check-shows.mjs plays every one of them in all 24):
 * the names, the prices and the words are his own business's. A step points at a button by its data-tour name, or by the words that stand on it.
 */
import { useStore } from '@/store/useStore';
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
const newest = <T extends { id: string }>(l: T[], was: Set<string>) => l.find((x) => !was.has(x.id));
/** What's there now, so that afterwards the new one is found. */
const since = (key: 'contacts' | 'invoices' | 'appointments' | 'campaigns' | 'workflows' | 'opportunities' | 'tasks' | 'papers' | 'products' | 'lists' | 'forms' | 'estimates' | 'pipelines' | 'posts' | 'coupons' | 'users' | 'calendars') => { const was = new Set((S()[key] as unknown as { id: string }[]).map((x) => x.id)); return () => { const x = newest(S()[key] as unknown as { id: string }[], was); if (!x) return undefined; const y = x as { id: string; number?: string; name?: string; many?: string; title?: string; text?: string; firstName?: string; lastName?: string }; return { id: x.id, text: y.number ?? y.name ?? y.many ?? y.title ?? (y.firstName ? full(y as { firstName: string; lastName: string }) : y.text?.slice(0, 22) ?? '') }; }; };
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
      { go: '/marketing/sms', say: 'One text to all your customers.' }, { press: 'marketing.newCampaign', say: 'Create text.' }, { look: 'To', say: 'Everybody, or only the ones you pick.' }, { type: w.words || 'Hi {first}, we have openings this week. Want one?', into: 'marketing.body', say: 'You write it once. Everybody gets their own name.' }, { press: 'marketing.send', say: 'And it goes out.' }, { result: made, say: 'Here you see who got it and who answered.' }]; },
    did: () => 'a text went out to the whole list' },
  { key: 'email', title: 'Send an email campaign', order: 'campaign.make', asks: /\b(?:e-?mail|newsletter)\b.*\b(?:campaign|everybody|everyone|all|blast|many|customers|clients|list|marketing)|\b(?:campaign|newsletter)\b/i,
    steps: (w) => { const made = since('campaigns'); return [
      { go: '/marketing/email?tab=emails', say: 'Your emails to everybody stand here.' }, { press: 'marketing.newCampaign', say: 'Create campaign.' }, { type: w.what || 'A small thank you', into: 'Subject', say: 'The line they see first.' }, { type: w.words || 'Hi {first}, thank you for being with us. This week you get 10% off.', into: 'marketing.body', say: 'And what you want to tell them.' }, { press: 'marketing.send', say: 'Send, now or on a day.' }, { result: made, say: 'It tells you who opened it.' }]; },
    did: () => 'an email went out to the whole list' },
  { key: 'workflow', title: 'Build an automation', order: 'automation.make', asks: /\b(?:workflow|automat|by itself|follow(?:ing)? up|rules?\b)/i,
    steps: () => { const made = since('workflows'); return [
      { go: '/automations', say: 'Everything here happens by itself.' }, { press: 'automations.addButton', say: 'Create workflow.' }, { press: 'Start from Scratch' }, { press: 'automations.addTrigger', say: 'First: what starts it?' }, { press: 'Call details', say: 'Somebody calls, and nobody picks up.' }, { press: 'Save', maybe: true }, { press: 'automations.add', say: 'Then: what should happen?' }, { press: 'Send SMS', say: 'It texts them back.' }, { press: 'Save', maybe: true }, { press: 'Publish', say: 'Switch it on.' }, { result: made, say: 'From now on no call gets lost.' }]; },
    did: () => 'an automation stands there: a missed call gets a text back by itself' },
  { key: 'deal', title: 'Put a job on the board', order: 'deal.add', asks: /\b(?:add|new|make|create|put|open)\b.*\b(?:opportunit|deal|job|order|case|loan|policy|project|matter|trip|party)/i,
    steps: (w) => { const c = one(w, 2), made = since('opportunities'), t = thing(); return [
      { go: '/opportunities', say: 'Every job, from the first call to paid.' }, { press: 'opportunities.add', say: 'A new one goes in here.' }, { type: full(c), into: 'Primary contact name', say: `It's for ${c.firstName}.` }, { type: `${c.lastName}, ${t.name}`, into: 'Enter opportunity name', say: 'What it\'s about.' }, { type: String(t.price), into: 'Enter value', say: 'What it\'s worth.' }, { press: 'Create' }, { result: made, say: 'And it stands on your board.' }]; },
    did: (w) => `a new job for ${full(one(w, 2))} stands on the board` },
  { key: 'move', title: 'Move a job along', order: 'deal.move', asks: /\b(?:move|drag|push|change)\b.*\b(?:step|stage|board|card|deal|loan|order|case|job|opportunit|pipeline)/i,
    steps: () => { const s = S(), p = s.pipelines[0], l = p?.stages ?? [], o = s.opportunities.filter((x) => x.pipelineId === p?.id && x.status === 'open').map((x) => ({ x, i: l.findIndex((y) => y.id === x.stageId) })).filter(({ i }) => i >= 0 && i < l.length - 1).sort((a, b) => a.i - b.i)[0], to = l[(o?.i ?? 0) + 1]; return o ? [
      { go: '/opportunities', say: 'Every column is a step.' }, { look: { id: o.x.id }, say: `${o.x.name.split(',')[0]} stands in ${l[o.i].name}.` }, { carry: { id: o.x.id }, to: { id: to.id, text: to.name }, say: `I drag it to ${to.name}.`, drops: () => S().moveOpportunity(o.x.id, to.id) }, { result: { id: o.x.id }, say: 'The texts for this step go out by themselves.' }] : []; },
    did: () => 'one card moved to the next step' },
  { key: 'reply', title: 'Answer a customer', order: 'message.send', asks: /\b(?:text|write|message|whatsapp|answer|reply|talk to|send)\b/i,
    steps: (w) => { const c = talker(w), words = w.words || `Hi ${c.firstName}, we'll be there at 2.`; return [
      { go: '/conversations', say: 'Texts, WhatsApp and emails, all in one place.' }, { press: { text: `Talk with ${full(c)}` }, say: `Here's everything with ${c.firstName}.` }, { press: 'Type a message', maybe: true }, { type: words, into: 'conversations.composer', say: 'You write it here.' }, { press: 'conversations.sendButton', say: 'And it\'s on their phone.' }, { result: { text: words.slice(0, 40) }, say: 'The answer comes in right below.' }]; },
    did: (w) => `a text went to ${full(talker(w))}` },
  { key: 'review', title: 'Ask for a review', order: 'review.ask', asks: /\b(?:reviews?|stars|google rating|feedback)\b/i,
    steps: (w) => { const c = one(w); return [
      { go: '/reputation?tab=requests', say: 'This is how you get more stars.' }, { press: 'reputation.requestButton', say: 'Send Review Request.' }, { press: { text: full(c) }, say: `${c.firstName} was happy, so ${c.firstName} gets it.` }, { press: 'reputation.requestSubmit', say: 'One press on their phone, and it\'s on Google.' }, { result: { text: full(c) }, say: 'And you see who did it.' }]; },
    did: (w) => `${full(one(w))} was asked for a review` },
  { key: 'object', title: 'Make a list of your own', order: 'list.make', asks: /\b(?:custom object|own list|list of my own|custom list|objects?)\b/i,
    steps: (w) => { const made = since('lists'), n = w.what || 'Keys'; return [
      { go: '/settings/objects', say: 'Anything you keep track of can have its place.' }, { press: 'settings.addConfig', say: 'Add custom object.' }, { type: n, into: 'Name, for many', say: `Let's say ${n.toLowerCase()}.` }, { type: `${n.replace(/s$/, '')} number`, into: 'Name of field 1', say: 'What you want to write down.' }, { look: 'Kind of field 2', say: 'And whose it is.' }, { press: 'Create object', say: 'Done.' }, { result: made, say: 'It\'s in your menu, like it was always there.' }]; },
    did: (w) => `a list called ${w.what || 'Keys'} stands in the menu` },
  { key: 'pipeline', title: 'Make your own steps', order: 'board.make', asks: /\b(?:pipelines?|(?:own|new|my) (?:steps|stages|board)|change the (?:steps|stages))\b/i,
    steps: (w) => { const made = since('pipelines'), n = w.what || 'Big jobs'; return [
      { go: '/opportunities?tab=pipelines', say: 'Your board has the steps you want.' }, { press: 'opportunities.createPipelineBtn', say: 'Create pipeline.' }, { type: n, into: 'Pipeline name', say: 'It gets a name.' }, { look: 'Stage 1', say: 'And these are the steps, one under the other.' }, { type: 'First talk', into: 'Stage 1', say: 'You call them what you want.' }, { press: 'Create', say: 'That\'s it.' }, { result: made, say: 'Now it\'s a board of its own.' }]; },
    did: (w) => `a board called ${w.what || 'Big jobs'} with its own steps stands there` },
  { key: 'field', title: 'Add a field of your own', order: 'customfield.make', asks: /\b(?:custom fields?|own fields?|add a field|extra (?:field|info|question)|keep track of)\b/i,
    steps: (w) => { const n = w.what || 'Gate code'; return [
      { go: '/settings/fields', say: 'What do you want to know about a customer?' }, { press: 'settings.addConfig', say: 'Create field.' }, { type: n, into: 'Field name', say: `Let's say, the ${n.toLowerCase()}.` }, { look: 'Field type', say: 'Words, a number, a date, a list to pick from.' }, { press: { text: 'Create field' }, say: 'Create field.' }, { result: { text: n }, say: 'Now it stands on every customer.' }]; },
    did: (w) => `the field ${w.what || 'Gate code'} stands on every customer` },
  { key: 'link', title: 'Get paid with a link', order: 'link.make', asks: /\b(?:payment link|pay(?:ing)? (?:online|by (?:card|text|link))|take (?:credit )?cards?|get paid|collect (?:money|payment))\b/i,
    steps: () => [
      { go: '/payments?tab=links', say: 'One link, and they pay by card.' }, { press: 'payments.createLink', say: 'Create New Payment Link.' }, { look: 'What can they buy', say: 'You pick what it\'s for.' }, { press: 'payments.makeLink', say: 'Create.' }, { look: 'payments.linkRow', say: 'Send it in a text, or put it on your website.' }],
    did: () => 'a link to pay by card stands there' },
  { key: 'estimate', title: 'Send a price', order: 'estimate.make', asks: /\b(?:estimates?|quotes?|proposals?|(?:send|give|make)\b.*\bprice)\b/i,
    steps: (w) => { const c = one(w, 1), t = thing(), made = since('estimates'); return [
      { go: '/payments?tab=estimates', say: 'Every price you gave, and who said yes.' }, { press: 'payments.createEstimate', say: 'New Estimate.' }, { type: full(c), into: 'payments.customer', say: `For ${c.firstName}.` }, { press: { text: full(c) }, maybe: true }, { type: t.name, into: 'Item 1', say: 'What you\'ll do.' }, { type: String(w.amount?.replace(/[^\d.]/g, '') || t.price), into: 'Price 1', say: 'And the price.' }, { press: 'payments.invoiceSubmit', say: 'Send.' }, { press: 'payments.sendNow', maybe: true }, { result: made, say: 'They say yes on the phone, and it\'s a bill.' }]; },
    did: (w) => `a price went to ${full(one(w, 1))}` },
  { key: 'product', title: 'Put in a price', order: 'price.change', asks: /\b(?:products?|price list|items?|services? (?:and|with) prices?)\b/i,
    steps: (w) => { const made = since('products'), n = w.what || 'Emergency visit'; return [
      { go: '/payments?tab=products', say: 'Your price list.' }, { press: 'payments.createProduct', say: 'Create Product.' }, { type: n, into: 'Name *', say: 'What it\'s called.' }, { type: w.amount?.replace(/[^\d.]/g, '') || '250', into: 'Price *', say: 'What it costs.' }, { look: 'Billed', say: 'Once, or every month.' }, { press: 'payments.saveProduct', say: 'Save.' }, { result: made, say: 'Now it\'s one press on every bill.' }]; },
    did: (w) => `${w.what || 'Emergency visit'} stands on the price list` },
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
      { go: '/sites?tab=forms', say: 'Your forms, for the website or in a text.' }, { press: 'form.new', say: 'Create form.' }, { look: 'Your name', say: 'Name and phone stand there already.' }, { look: 'After it\'s sent', say: 'And what they read afterwards.' }, { press: 'Pick one', say: 'One more question is one press.' }, { look: 'Put it on the website', say: 'On your website, and every answer lands here.' }],
    did: () => 'a form stands there, ready for the website' },
  { key: 'website', title: 'Make a website', order: 'page.make', asks: /\b(?:web ?sites?|web ?pages?|landing pages?|funnels?)\b/i,
    steps: () => [
      { go: '/sites?tab=websites', say: 'Your website is in here too.' }, { press: 'sites.newSite', say: 'New website.' }, { look: 'Top', say: 'It comes with everything on it.' }, { look: 'Reviews', say: 'Your reviews go on with one press.' }, { press: 'Let them book a time', say: 'And they can book right there.' }, { look: 'Publish', say: 'One more press, and it\'s online.' }],
    did: () => 'a website of his own stands there, not online yet' },
  { key: 'teach', only: true, title: 'Teach the AI', order: 'knowledge.make', asks: /\b(?:teach|train|knowledge|(?:ai|it|he|she|agent)\b.*\b(?:know|learn|answer|say)s?)\b/i,
    steps: () => [
      { go: '/ai/knowledge', say: 'Everything the AI knows about you.' }, { press: 'knowledge.create.ai', say: 'It can write it down by itself.' }, { look: 'Your services', say: 'From your prices, your hours, your website.' }, { type: 'We come the same day. A visit is free when we do the job.', into: 'What should your agents know', say: 'Or you tell it something, in your own words.' }, { look: 'Create', say: 'From then on it answers that way.' }],
    did: () => 'he saw where the AI learns what to say' },
  { key: 'post', title: 'Post it everywhere', order: 'post.write', asks: /\b(?:posts?|facebook|instagram|social|linked ?in|tik ?tok)\b/i,
    steps: (w) => { const made = since('posts'); return [
      { go: '/marketing/email?tab=social', say: 'All your pages, from one place.' }, { press: 'social.new', say: 'New Post.' }, { look: 'Facebook', say: 'You pick where it goes.' }, { type: w.words || 'We have two openings this week. Call us, or just write here.', into: 'social.text', say: 'You write it once.' }, { look: 'Day', say: 'Now, or on a day you pick.' }, { press: 'social.save', say: 'Plan it.' }, { result: made, say: 'It goes out by itself.' }]; },
    did: () => 'a post is planned for Facebook and Instagram' },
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
      { go: '/calendars?tab=settings', say: 'A calendar for each thing people book.' }, { press: 'New calendar', say: 'New calendar.' }, { press: 'Round robin', say: 'Your team in turn, or always the same one.' }, { type: 'Free estimate', into: 'Calendar name', say: 'What they see when they book.' }, { look: 'Minimum notice', say: 'Nobody books in the next ten minutes.' }, { press: 'Create', say: 'Create.' }, { result: made, say: 'It has its own link. Send it, or put it online.' }]; },
    did: () => 'a calendar for free estimates stands there, with its own link' },
];
/** Which one answers his words: the one with the most of them. "How do I email all my customers" is the email, not the text. */
export function fits(words: string): Show | undefined {
  const w = words.replace(/[’`]/g, '\'').toLowerCase(); let best: Show | undefined, n = 0;
  for (const s of SHOWS) { const m = w.match(s.asks); if (!m) continue; const k = m[0].split(/\s+/).length + (s.title.toLowerCase().split(' ').filter((x) => x.length > 3 && w.includes(x)).length) * 2; if (k > n) { n = k; best = s; } } return best;
}
export const byKey = (key: string) => SHOWS.find((s) => s.key === key);
