/**
 * What goes wrong in his trade every week, and the rule in his own Automations that ends it, run once in front of him on the real page. `says` is the one whole sentence when it
 * ran: at most ten everyday words, and true (Chaim, Dec 25, 3:36 PM). `node scripts/check-walk.mjs` fails when the rule isn't there any more.
 */
export interface Own { /** On a button. */ name: string; /** The rule's name. */ rule: string; says: string; /** With whom, when not just anybody will do. */ who?: string }
const o = (name: string, rule: string, says: string): Own => ({ name, rule, says });
export const OWN: Record<string, Own> = {
  construction: o('No answer yet', 'Estimate, no answer', 'Nobody answered your price, so Kleegr asked again.'),
  'home-services': o('Yearly service', 'Service is due', 'The yearly service is due, so Kleegr told the customer.'),
  electricians: o('Power goes off', 'Power goes off tomorrow', 'The power goes off tomorrow, so Kleegr told the customer.'),
  'solo-contractor': o('No answer yet', 'Price, no answer', 'Nobody answered your price, so Kleegr asked again.'),
  'property-management': o('Something broke', 'Something broke', 'A tenant has a leak, and your repair man knows.'),
  insurance: o('Certificates', 'Needs a certificate', 'A customer needs a certificate, and your office knows already.'),
  accounting: o('Missing papers', 'A paper is missing', 'A paper was missing, so Kleegr asked for it.'),
  'medical-dental': o('Somebody cancels', 'Can\'t come', 'A patient cancelled, so Kleegr asked six others to come.'),
  'real-estate': o('After the showing', 'After they saw it', 'They saw the house, so Kleegr asked them about it.'),
  retail: o('The order came in', 'It came in', 'The order came in, so Kleegr told the customer.'),
  'salon-spa': o('It\'s ready', 'The box is ready', 'It\'s ready to pick up, so Kleegr told the customer.'),
  'auto-repair': o('The car is ready', 'It\'s ready', 'The car is ready, so Kleegr told the customer.'),
  'law-firm': o('Not signed yet', 'The letter isn\'t signed', 'Your letter wasn\'t signed, so Kleegr asked again.'),
  mortgage: o('The rate ends', 'The lock ends in 5 days', 'This rate ends in five days, so Kleegr warned you.'),
  restaurant: o('How many come?', 'The last number', 'The party is close, so Kleegr asked how many come.'),
  'e-commerce': o('Where is my order?', 'Somebody asks where it is', 'A customer asked about an order, and your office knows.'),
  coaching: o('No answer yet', 'Offer, no answer', 'Nobody answered your offer, so Kleegr asked again.'),
  'event-venue': o('Not signed yet', 'Contract, no answer', 'Your contract wasn\'t signed, so Kleegr asked again.'),
  gym: o('Somebody stops coming', 'Ten days without a visit', 'A member stopped coming, so Kleegr told the coach.'),
  'marketing-agency': o('Waiting for a yes', 'It waits for a yes', 'Your client didn\'t say yes yet, so Kleegr asked again.'),
  nonprofit: o('Say thank you', 'Thank you in the same minute', 'Somebody gave money, so Kleegr sent thanks and a receipt.'),
  school: o('After the visit', 'After they came to see us', 'A family came to look, so Kleegr wrote to them.'),
  'travel-agency': o('Passports', 'Passport runs out', 'A passport runs out soon, so Kleegr told the traveler.'),
  staffing: o('Somebody can\'t come', 'Can\'t come', 'A worker can\'t come, and your office knows right away.'),
};
