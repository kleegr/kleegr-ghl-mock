/**
 * Everything an automation can start from, in the groups and with the names of the real one ("Add trigger", read off on Dec 25, 2026).
 * `line` is the sentence on the box. `says` hears it in his own words: tight on purpose, the reader in rules.ts and spoken.ts has the everyday ones.
 * What sets the new ones off stands in src/store/starts.ts.
 */
import type { MoreTriggerKind, Trigger, TriggerKind } from '@/types';

export interface Start {
  /** What the real one calls it. */
  real: string;
  group: string;
  kind: TriggerKind;
  /** Narrowed from the start: "Missed" out of "Call details". */
  only?: string;
  line: string;
  says?: RegExp;
  beta?: boolean;
  /** A small charge each time it runs. */
  costs?: boolean;
  /** Gray in the real one until this is there. */
  needs?: string;
  /** What it can be narrowed to: the word on the field, and the choices. */
  narrow?: [label: string, any: string, choices: [value: string, label: string][]];
  /** Only for who sends people out. */
  field?: boolean;
}
const g = (group: string, l: Omit<Start, 'group'>[]): Start[] => l.map((x) => ({ ...x, group }));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "every year on September 1", "every September": year:9-1 */
const yearly = (q: string) => { const m = q.match(new RegExp(`\\b(${MONTHS.map((x) => x.slice(0, 3)).join('|')})[a-z]*(?: (?:the )?(\\d{1,2}))?`, 'i')); return m ? `year:${MONTHS.findIndex((x) => x.slice(0, 3).toLowerCase() === m[1].toLowerCase()) + 1}-${m[2] ?? 1}` : /\b(every|each|once a) year\b/i.test(q) ? 'year:1-1' : undefined; };
const DAYS: [string, string][] = ['day', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'month'].map((d): [string, string] => [d, d === 'month' ? 'First day of the month' : d === 'day' ? 'Every day' : `Every ${d}`]).concat(Array.from({ length: 12 }, (_, i): [string, string] => [`year:${i + 1}-1`, `Every year, the first of ${MONTHS[i]}`]));

export const STARTS: Start[] = [
  ...g('Contact', [
    { real: 'Birthday reminder', kind: 'birthday', line: "It's a customer's birthday" },
    { real: 'Contact changed', kind: 'contact.changed', line: "Something on a customer's card changes", says: /\b(address|phone|number|e-?mail|card|details?|field)\b.*\b(changes?|changed|is (filled in|updated))\b|\b(customer|client|contact)('s)? (card |details? )?(changes|is changed|is updated)\b/i },
    { real: 'Contact created', kind: 'contact.created', line: 'A new customer is added' },
    { real: 'Contact DND', kind: 'contact.dnd', line: "Somebody doesn't want messages any more", says: /\b(unsubscribes?|unsubscribed|opts? out|opted out|doesn'?t want (any )?(more )?(texts?|messages?|e-?mails?)|do not disturb|dnd)\b/i, narrow: ['Which way', 'Both ways', [['on', 'Switched on: no more messages'], ['off', 'Switched off: he wants them again']]] },
    { real: 'Contact tag', kind: 'tag.added', line: 'A tag is added' },
    { real: 'Contact tag, taken off', kind: 'tag.removed', line: 'A tag is taken off', says: /\btags? (?:["“]?[\w ]+["”]? )?(is |gets? |was )?(taken off|removed|comes? off)|\b(take|remove)s? (off )?(a|the) tag/i },
    { real: 'Custom date reminder', kind: 'list.date', line: '30 days before a date' },
    { real: 'Note added', kind: 'note.added', line: "A note is written on a customer", says: /\bnotes? (is |gets? |was )?(added|written|made|put in)|\b(writes?|adds?|makes?|puts?) (in )?(a |an? \w+ )?note\b/i },
    { real: 'Note changed', kind: 'note.changed', line: 'A note is changed', says: /\bnotes? (is |gets? |was )?(changed|edited|updated)|\b(changes?|edits?) (a|the) note\b/i },
    { real: 'Contact engagement score', kind: 'score', only: '>50', line: 'The score of a customer goes over 50', says: /\b(engagement |lead )?scores?\b(?!.*\bstars?\b)/i, narrow: ['Goes over', 'Any change', [['>25', '25'], ['>50', '50'], ['>75', '75'], ['>90', '90']]] },
    { real: 'Custom object changed', kind: 'list.changed', line: 'Something on one of your lists changes' },
    { real: 'Task completed', kind: 'task.done', line: 'A task is done', says: /\b(tasks?|to.?dos?) (is |gets? |was |are )?(done|finished|completed|ticked|checked)\b|\b(finish(es|ed)?|ticks?|completes?) (a|the|his|her) task\b/i },
    { real: 'Task reminder', kind: 'task.due', line: 'A task is due', says: /\btasks? (is |are )?(due|late|overdue|open too long|not done)\b/i },
    { real: 'Task added', kind: 'task.added', line: 'A new task is made', says: /\b(new task|task (is |gets? |was )?(added|made|created))\b/i },
  ]),
  ...g('Events', [
    { real: 'Inbound webhook', kind: 'webhook.in', costs: true, line: 'Another program sends something', says: /\bweb ?hooks?\b|\b(another|other|our old|a different) (program|system|software|app) (sends?|tells?)\b/i },
    { real: 'Scheduler', kind: 'clock', only: 'Thursday', line: 'Every Thursday at 9 in the morning', says: /^(?:it's |on |at )?(?:every|each)(?: single)? (?:day|morning|evening|night|week|month|sunday|monday|tuesday|wednesday|thursday|friday)\b|^(?:on )?(?:the )?(?:first|1st) (?:day )?of (?:the|every|each) month|^once a (?:day|week|month)\b|^it's (?:sunday|monday|tuesday|wednesday|thursday|friday)\b|^(?:on |in )?(?:every|each|once a) (?:year|january|february|march|april|may|june|july|august|september|october|november|december)\b/i, narrow: ['On which day', 'Every day', DAYS.slice(1)] },
    { real: 'Call details', kind: 'call.missed', line: 'Somebody calls and nobody picks up' },
    { real: 'Call details, any call', kind: 'call.done', line: 'A call is over', says: /\b(phone )?calls? (is |was )?(over|done|finished|ends?|ended)\b|\bafter (a|the|every|each) (phone )?call\b|\b(we|i|somebody) (talk(ed)?|spoke|speak) (to|with) (somebody|him|a customer|them) on the phone\b/i, narrow: ['Which calls', 'Any call', [['inbound', 'They called us'], ['outbound', 'We called them'], ['ai', 'The AI picked up']]] },
    { real: 'Email events', kind: 'email.opened', line: 'Somebody opens an email', says: /\b(opens?|opened|reads?|clicks?( on)?) (an?|the|our|my|your) (e-?mail|newsletter)\b|\be-?mail (is |was |gets? )?(opened|read|clicked|bounces?|bounced)\b/i, narrow: ['What happened', 'Opened', [['clicked', 'Pressed a link in it'], ['bounced', "Didn't arrive"], ['off', 'Unsubscribed']]] },
    { real: 'Customer replied', kind: 'message.in', line: 'A customer writes' },
    { real: 'Inbound email', kind: 'message.in', only: 'email', line: 'A customer writes by email' },
    { real: 'Conversation AI trigger', kind: 'ai.asks', needs: 'an AI in the chats', line: "The AI doesn't know the answer", says: /\b(the )?ai (doesn'?t know|can'?t answer|needs? (a person|help|somebody))\b/i },
    { real: 'Custom trigger', kind: 'custom', needs: 'an app of your own', line: 'Something in your own app happens' },
    { real: 'Form submitted', kind: 'form.submitted', line: 'Somebody fills in a form' },
    { real: 'Survey submitted', kind: 'survey.done', line: 'Somebody fills in a survey', says: /\bsurveys?\b|\bquestionnaires?\b/i },
    { real: 'Trigger link clicked', kind: 'link.clicked', line: 'Somebody presses a link we sent', says: /\b(clicks?|clicked|press(es|ed)?|opens?|opened|taps?) (on )?(a|the|my|our|that) (link|button)\b|\blink (is |gets? |was )?(clicked|pressed|opened)\b/i },
    { real: 'Facebook lead form submitted', kind: 'lead.ad', only: 'Facebook', line: 'Somebody fills in a form on Facebook', says: /\bfacebook (lead )?(form|ad)s?\b|\b(form|ad)s? (on|from|in) facebook\b/i },
    { real: 'Video tracking', kind: 'video.watched', line: 'Somebody watches a video on the website', says: /\b(watch(es|ed)?|sees?|plays?) (a|the|my|our) video\b/i },
    { real: 'Number validation', kind: 'number.bad', line: "A phone number isn't right", says: /\b(phone )?number (is |isn'?t |was )?(wrong|bad|not right|right|valid|invalid|not working)\b/i },
    { real: 'Messaging error - SMS', kind: 'text.failed', line: "A text doesn't arrive", says: /\b(texts?|messages?|sms) (doesn'?t|don'?t|didn'?t|can'?t|won'?t) (arrive|go (out|through)|get (there|through|delivered)|be delivered)\b|\btexts? (fails?|failed|bounces?)\b/i },
    { real: 'LinkedIn lead form submitted', kind: 'lead.ad', only: 'LinkedIn', line: 'Somebody fills in a form on LinkedIn', says: /\blinked ?in\b/i },
    { real: 'Funnel/website pageview', kind: 'page.seen', line: 'Somebody looks at a page of the website', says: /\b(visits?|visited|looks? at|looked at|opens?|views?|is on) (a|the|my|our) ((price|pricing|contact|services?|about) )?(page|website|web site|site)\b/i },
    { real: 'Quiz submitted', kind: 'quiz.done', line: 'Somebody finishes a quiz', says: /\bquiz(zes)?\b/i },
    { real: 'External tracking event', kind: 'track', line: 'Something happens on another website' },
    { real: 'Prospect generated', kind: 'prospect', line: 'A possible customer is found', says: /\bprospects?\b/i },
    { real: 'Click to WhatsApp ads', kind: 'ad.chat', line: 'Somebody writes from an ad on WhatsApp', says: /\bwhats ?app ads?\b|\bads? (on|to) whats ?app\b/i },
    { real: 'User replied', kind: 'message.out', line: 'We write to a customer', says: /^(?:we|i|you|somebody of us|one of us|(?:my|our) (?:office|secretary|team)|the office)(?: just)? (?:write|text|email|message|answer|reply|send (?:him|her|them|somebody|a customer|someone|anybody) (?:a|an) (?:text|message|e-?mail))s?\b(?! (?:the|a|an|my|our) (?:invoice|bill|estimate|quote|price|contract))/i },
    { real: 'New review received', kind: 'review.received', line: 'A review comes in' },
    { real: 'Video testimonial received', kind: 'video.review', line: 'A customer sends a video about us', says: /\bvideo (testimonial|review)s?\b|\b(sends?|makes?|records?) (us |me )?a video\b/i },
  ]),
  ...g('Appointments', [
    { real: 'Appointment status', kind: 'appointment.noshow', line: "Somebody doesn't show up" },
    { real: 'Appointment status, cancelled', kind: 'appointment.cancelled', line: 'Somebody cancels an appointment' },
    { real: 'Appointment status, done', kind: 'appointment.done', line: 'After an appointment' },
    { real: 'Customer booked appointment', kind: 'appointment.booked', line: 'Somebody books an appointment' },
    { real: 'Before an appointment', kind: 'appointment.before', line: '1 day before an appointment' },
    { real: 'Service booking', kind: 'booking.service', line: 'Somebody books a service', says: /\bbooks? (a|the) service\b|\bservice (is |gets? |was )?booked\b/i },
    { real: 'Rental booking', kind: 'booking.rental', line: 'Somebody rents something', says: /\b(rents?|rented) (a|an|the|something|out)\b|\brental (is |gets? |was )?booked\b/i },
  ]),
  ...g('Opportunities', [
    { real: 'Opportunity status changed', kind: 'deal.won', line: 'A deal is won' },
    { real: 'Opportunity status changed, lost', kind: 'deal.lost', line: 'A deal is lost' },
    { real: 'Opportunity created', kind: 'deal.created', line: 'A new deal is made' },
    { real: 'Opportunity changed', kind: 'deal.changed', line: 'Something on a deal changes', says: /\b(the )?(price|amount|value|sum) (of|on) (a|the) (deal|card|job|opportunity) (changes?|is changed)\b|\b(deal|opportunity|card) (changes|is changed|is updated)\b/i },
    { real: 'Pipeline stage changed', kind: 'deal.stage', line: 'A deal moves to another step' },
    { real: 'Stale opportunities', kind: 'deal.still', line: 'A deal stands still for 1 week' },
  ]),
  ...g('Payments', [
    { real: 'Invoice', kind: 'invoice.overdue', line: 'An invoice is late' },
    { real: 'Invoice, sent', kind: 'invoice.sent', line: 'An invoice goes out' },
    { real: 'Payment received', kind: 'invoice.paid', line: 'An invoice is paid' },
    { real: 'Order form submission', kind: 'order.form', line: 'Somebody fills in an order form', says: /\border form\b/i },
    { real: 'Order submitted', kind: 'order.paid', line: 'An order comes in', says: /\b(an?|new|every|each|the) (online |web(site)? |shop |store )?orders? (comes? in|is placed|came in)\b|\b(orders|buys|bought|ordered) (something |anything |from |in |on )+(the |my |our )?(website|shop|store|online)\b|\bplaces? an order\b/i },
    { real: 'Documents & contracts', kind: 'document.signed', line: 'A paper is signed' },
    { real: 'Estimates', kind: 'estimate.sent', line: 'An estimate goes out' },
    { real: 'Estimates, accepted', kind: 'estimate.accepted', line: 'Somebody says yes to an estimate' },
    { real: 'Estimates, declined', kind: 'estimate.declined', line: 'Somebody says no to an estimate', says: /\b(declines?|declined|says? no to|said no to|turns? down|turned down|rejects?|refuses?) (an?|the|my|our) (estimate|quote|price|offer|proposal)\b|\b(estimate|quote|offer|proposal) (is |was |gets? )?(declined|turned down|rejected)\b/i },
    { real: 'Subscription', kind: 'subscription', line: 'Somebody pays every month from now on', says: /\bsubscri(bes?|bed|ptions?)\b(?! to (the|our|my) (newsletter|list))|\bmemberships? (starts?|ends?|is cancelled)\b/i, narrow: ['What happened', 'Anything', [['new', 'It starts'], ['paid', 'A payment came in'], ['failed', "A payment didn't go through"], ['ended', 'It ended']]] },
    { real: 'Refund', kind: 'refund', line: 'Money goes back to a customer', says: /\brefund(s|ed)?\b|\b(money|payment) (goes|is given|is sent) back\b/i },
    { real: 'Coupon code redeemed', kind: 'coupon.used', line: 'Somebody uses a coupon', says: /\b(uses?|used|redeems?|enters?|applies) (a|the|my|our) (\w+ )?(coupon|discount|code)\b|\bcoupon (code )?(is |gets? |was )?(used|redeemed|applied)\b/i },
    { real: 'Coupon code expired', kind: 'coupon.over', line: 'A coupon ran out', says: /\bcoupon (code )?(expires?|expired|ends?|runs? out|ran out|is over)\b/i },
    { real: 'Coupon code applied', kind: 'coupon.used', only: 'applied', line: 'Somebody puts in a coupon at the checkout' },
    { real: 'Coupon redemption limit reached', kind: 'coupon.over', only: 'limit', line: 'A coupon was used as often as it may be' },
  ]),
  ...g('Ecommerce stores', [
    { real: 'Order fulfilled', kind: 'order.sent', line: 'An order is on its way', says: /\b(orders?|packages?|parcels?) (is |are |was |gets? )?(shipped|sent out|fulfilled|on (its|the) way|goes out|went out|packed|delivered)\b|\bwe ship (it|an order)\b/i },
    { real: 'Product review submitted', kind: 'product.review', line: 'Somebody writes about a product', says: /\b(product review|reviews? (a|the|our) product|review of (a|the) product)\b/i },
    { real: 'Abandoned checkout', kind: 'cart.left', line: 'Somebody leaves the cart behind', says: /\b(leaves?|left|abandons?|abandoned|forgets?) (something |it |things |stuff )?(in )?(a|the|his|her|their) (cart|basket|checkout)\b|\babandoned (cart|checkout)s?\b|\b(cart|checkout|basket)\b.*\b(doesn'?t|didn'?t|don'?t|not) (pay|paid|finish|buy|bought|order)/i },
    { real: 'Add products to cart', kind: 'cart.added', line: 'Somebody puts something in the cart', says: /\b(puts?|adds?) (something|a product|it|things?) (in|into|to) (the|a|his|her) (cart|basket)\b/i },
    { real: 'Product viewed', kind: 'product.seen', line: 'Somebody looks at a product', says: /\b(looks? at|views?|viewed|looked at) (a|the|our|my) product\b/i },
    { real: 'Shopify order placed', kind: 'order.paid', only: 'Shopify', line: 'An order comes in from Shopify', says: /\bshopify\b/i },
  ]),
  ...g('Courses', [
    { real: 'New signup', kind: 'course.joined', line: 'Somebody joins a course', says: /\b(joins?|joined|signs? up (for|to)|starts?|buys?|enrolls? in) (a|the|my|our) (\w+ )?(course|program|training)\b/i },
    { real: 'Offer access granted', kind: 'course.access', line: 'A course is opened for somebody' },
    { real: 'Offer access removed', kind: 'course.off', line: 'A course is closed for somebody' },
    { real: 'Product started', kind: 'course.started', line: 'Somebody starts a course' },
    { real: 'Product completed', kind: 'course.done', line: 'Somebody finishes a course', says: /\b(finish(es|ed)?|completes?|completed|is done with|gets? through) (a|the|my|our) (\w+ )?(course|class|program|training)\b/i },
    { real: 'Category started', kind: 'lesson.started', only: 'part', line: 'Somebody starts a part of a course' },
    { real: 'Category completed', kind: 'lesson.done', only: 'part', line: 'Somebody finishes a part of a course' },
    { real: 'Lesson started', kind: 'lesson.started', line: 'Somebody starts a lesson', says: /\bstarts? (a|the|his|her) (\w+ )?lesson\b/i },
    { real: 'Lesson completed', kind: 'lesson.done', line: 'Somebody finishes a lesson', says: /\b(finish(es|ed)?|completes?|is done with) (a|the|his|her) (\w+ )?lesson\b/i },
  ]),
  ...g('Communities', [
    { real: 'Group access granted', kind: 'group.joined', line: 'Somebody comes into a group', says: /\b(joins?|joined|comes? into|gets? into) (a|the|my|our) (\w+ )?(group|community)\b/i },
    { real: 'Group access revoked', kind: 'group.left', line: 'Somebody is out of a group', says: /\b(leaves?|left|is out of) (a|the|my|our) (\w+ )?(group|community)\b/i },
    { real: 'Group post created', kind: 'group.post', line: 'Somebody writes in a group', says: /\b(writes?|posts?|posted) (something )?in (a|the|my|our) (group|community)\b/i },
    { real: 'Group comment created', kind: 'group.comment', line: 'Somebody comments in a group' },
    { real: 'Requested to join group', kind: 'group.asks', line: 'Somebody asks to come into a group', says: /\b(asks?|wants?|requests?) to join\b/i },
    { real: 'Member registered for group event', kind: 'event.joined', line: 'Somebody signs up for an event', says: /\b(signs? up|registers?|registered|signed up|comes?) (for|to) (an?|the|my|our) (event|open house|webinar|workshop|dinner)\b/i },
  ]),
  ...g('Certificates', [{ real: 'Certificates issued', kind: 'certificate', line: 'Somebody gets a certificate', says: /\bcertificates?\b/i }, { real: 'Badges issued', kind: 'certificate', only: 'badge', line: 'Somebody gets a badge' }]),
  ...g('Client portal', [
    { real: 'User login (client portal / memberships)', kind: 'portal.login', line: 'A customer signs in to his page', says: /\b(signs?|logs?|signed|logged) (in )?(in)?to (his|her|their|the|our|my) (portal|page|account)\b/i },
    { real: 'Client portal file uploaded', kind: 'portal.file', line: 'A customer sends in a file', says: /\b(uploads?|uploaded|sends? (us|me|in)|sent (us|me|in)) (a|the|his|her|their) (file|document|papers?|picture|photo)s?\b/i },
    { real: 'User signup (client portal / memberships)', kind: 'portal.signup', line: 'A customer opens his own page' },
    { real: 'Added to access role', kind: 'portal.role', only: 'on', line: 'Somebody may see more on his page' },
    { real: 'Removed from access role', kind: 'portal.role', only: 'off', line: 'Somebody may see less on his page' },
    { real: 'Access role ending soon', kind: 'portal.role', only: 'soon', line: "Somebody's access ends soon" },
  ]),
  ...g('Tickets', [
    { real: 'Ticket created', kind: 'ticket.created', line: 'A new ticket is opened' },
    { real: 'Ticket updated', kind: 'ticket.changed', line: 'A ticket changes', says: /\btickets? (is |gets? |was )?(changes?|changed|updated|solved|closed|done|finished|resolved)\b/i, narrow: ['What happened', 'Any change', [['solved', 'It is solved'], ['waiting', 'It waits for the customer'], ['urgent', 'It is urgent now']]] },
    { real: 'Ticket SLA breached', kind: 'ticket.late', line: 'A ticket waits too long', says: /\btickets?\b.*\b(too long|late|overdue)\b/i },
    { real: 'Ticket SLA warning', kind: 'ticket.late', only: 'soon', line: 'A ticket is about to be late' },
    { real: 'Customer replied to ticket', kind: 'ticket.wrote', line: 'A customer writes in a ticket', says: /\b(answers?|writes?|repl(y|ies)) (in|on|to) (a|the|his|her) ticket\b/i },
  ]),
  ...g('Communication', [
    { real: 'Transcript generated', kind: 'transcript', line: 'The words of a call are written down', says: /\btranscripts?\b/i },
    { real: 'Conversations SLA', kind: 'chat.waits', line: 'A customer waits too long for an answer', says: /\b(customer|client|somebody|someone|message|chat|text) (waits?|is waiting|has been waiting|sits?) (too long|for (an|our|my) answer)\b/i },
    { real: 'Google lead form submitted', kind: 'lead.ad', only: 'Google', line: 'Somebody fills in a form in a Google ad', says: /\bgoogle (lead )?(form|ad)s?\b|\b(form|ad)s? (on|from|in) (a )?google\b/i },
    { real: 'Facebook - Comment(s) on a post', kind: 'post.comment', needs: 'your Facebook page', line: 'Somebody comments on a post', says: /\bcomments? (on|under) (a|the|my|our) (post|picture|ad)\b/i },
    { real: 'Start IVR trigger', kind: 'ivr', line: 'Somebody calls us', says: /\b(phone menu|press(es)? (one|two|three|\d)\b)/i },
  ]),
  ...g('Field service', [
    { real: 'Field service job', kind: 'job.status', beta: true, field: true, line: 'A job is done' }, { real: 'Field service visit', kind: 'visit.status', beta: true, field: true, line: 'A visit changes' }, { real: 'Field service request', kind: 'request.created', beta: true, field: true, line: 'A new request comes in' },
  ]),
  ...g('Affiliate', [
    { real: 'Affiliate created', kind: 'partner.added', line: 'Somebody new brings us customers', says: /\b(new|becomes? an?) (affiliate|partner|referr?er)\b/i },
    { real: 'New affiliate sales', kind: 'partner.sale', line: 'A partner brings a sale', says: /\b(affiliate|partner|referral)\b.*\b(sale|sells?|buys?)\b/i },
    { real: 'Affiliate enrolled in campaign', kind: 'partner.campaign', line: 'A partner joins a campaign' },
    { real: 'Lead created', kind: 'partner.lead', line: 'A partner sends somebody', says: /\b(affiliate|partner) (sends|refers|recommends|brings) (us |me )?(a|somebody|someone|a new)\b/i },
  ]),
  ...g('Loyalty', [
    { real: 'Loyalty points earned', kind: 'loyalty', needs: 'the points switched on', line: 'A customer gets points', says: /\b(loyalty|bonus|reward) points?\b|\bgets? points\b/i }, { real: 'Loyalty reward issued', kind: 'loyalty', only: 'reward', needs: 'the points switched on', line: 'A customer gets a reward' }, { real: 'Loyalty points expiring soon', kind: 'loyalty', only: 'soon', needs: 'the points switched on', line: 'Points run out soon' },
  ]),
  ...g('Associations', [{ real: 'Association created', kind: 'link.made', beta: true, line: 'Two cards are put together' }]),
  ...g('Google Sheets', [{ real: 'New spreadsheet row', kind: 'sheet', beta: true, costs: true, line: 'A new line in Google Sheets', says: /\b(google )?(sheets?|spreadsheets?)\b/i }, { real: 'Updated spreadsheet row', kind: 'sheet', only: 'changed', beta: true, costs: true, line: 'A line in Google Sheets changes' }]),
  ...g('Slack', [{ real: 'New message posted to channel', kind: 'slack', costs: true, line: 'Somebody writes in Slack', says: /\bslack\b/i }]),
];

/** The one this trigger is, with its own narrowing first. */
export const startFor = (t: Pick<Trigger, 'kind' | 'only'>): Start | undefined => STARTS.find((x) => x.kind === t.kind && x.only && x.only === t.only) ?? STARTS.find((x) => x.kind === t.kind);
const OLD = new Set<string>(['birthday', 'contact.created', 'tag.added', 'list.date', 'call.missed', 'message.in', 'form.submitted', 'review.received', 'deal.won', 'deal.lost', 'deal.created', 'deal.stage', 'deal.still', 'invoice.overdue', 'invoice.sent', 'invoice.paid', 'document.signed', 'estimate.sent', 'estimate.accepted', 'job.status', 'visit.status', 'visit.scheduled', 'request.created', 'ticket.created']);
export const isMore = (k: TriggerKind): k is MoreTriggerKind => !OLD.has(k) && !k.startsWith('appointment.');
/** One of the rest, when his words plainly say it. */
export function startInWords(words: string): Pick<Trigger, 'kind' | 'only' | 'minutes'> | undefined {
  const x = STARTS.find((y) => y.says?.test(words)); if (!x) return undefined; const q = words.toLowerCase(); if (!isMore(x.kind)) return undefined;
  if (x.kind === 'clock') { const day = q.match(/\b(sunday|monday|tuesday|wednesday|thursday|friday)\b/)?.[1], only = yearly(q) ?? (day ? day[0].toUpperCase() + day.slice(1) : undefined) ?? (/month/.test(q) ? 'month' : /week/.test(q) ? 'Sunday' : undefined), at = q.match(/\bat (\d{1,2})(?::(\d\d))?\s*(am|pm)?/), h = at ? (Number(at[1]) % 12) + (at[3] === 'pm' || (!at[3] && Number(at[1]) < 7) ? 12 : 0) : /evening|night/.test(q) ? 17 : 9; return { kind: 'clock', ...(only ? { only } : {}), minutes: h * 60 + Number(at?.[2] ?? 0) }; }
  if (x.kind === 'score') { const n = q.match(/\b(\d{1,3})\b/)?.[1]; return { kind: 'score', only: `>${n ?? 50}` }; }
  if (x.kind === 'email.opened') return { kind: x.kind, ...(/click|press/.test(q) ? { only: 'clicked' } : /bounc|arrive/.test(q) ? { only: 'bounced' } : {}) };
  if (x.kind === 'ticket.changed') return { kind: x.kind, ...(/solved|closed|done|finished|resolved/.test(q) ? { only: 'solved' } : {}) };
  if (x.kind === 'subscription') return { kind: x.kind, ...(/fail|not go/.test(q) ? { only: 'failed' } : /end|cancel/.test(q) ? { only: 'ended' } : {}) };
  if (x.kind === 'call.done') return { kind: x.kind, ...(/\b(we|i) call/.test(q) ? { only: 'outbound' } : {}) };
  return { kind: x.kind, ...(x.only ? { only: x.only } : {}) };
}
const hour = (m = 540) => new Date(2026, 0, 1, 0, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
/** The sentence on the box for one of the rest. */
export function startLine(t: Trigger): string {
  if (t.kind === 'clock') return `${!t.only || t.only === 'day' ? 'Every day' : t.only === 'month' ? 'On the first of every month' : t.only.startsWith('year:') ? `Every year on ${MONTHS[+t.only.slice(5).split('-')[0] - 1]} ${t.only.split('-')[1]}` : `Every ${t.only}`} at ${hour(t.minutes)}`;
  if (t.kind === 'score') return t.only ? `The score of a customer goes over ${t.only.replace(/\D/g, '')}` : 'The score of a customer changes';
  if (t.kind === 'list.changed' && t.only) { const [l, v] = t.only.split(/:\s*/); return v ? `${l}: moves to "${v}"` : `Something on ${l} changes`; }
  const x = startFor(t); if (!x) return 'Something happens'; const how = !x.only && t.only ? x.narrow?.[2].find(([v]) => v === t.only)?.[1] : undefined; return how ? `${x.line}: ${how[0].toLowerCase()}${how.slice(1)}` : x.line;
}
