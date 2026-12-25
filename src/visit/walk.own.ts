/**
 * What goes wrong in his trade every week, and the rule in his own Automations that ends it, run once in front of him on the real page (Chaim, Dec 25, 1:42 PM: only the real
 * Kleegr, his trade is only in what stands in it). One question he knows from his own week, his answer, and then it runs. `node scripts/check-walk.mjs` plays every one and
 * fails when the rule isn't there any more.
 */
export interface Own { /** The question he knows. */ asks: string; picks: string[]; /** The rule's name. */ rule: string; /** What he hears when it ran. */ then: string; /** With whom, when not just anybody will do. */ who?: string }
const o = (asks: string, rule: string, then: string, picks: string[] = ['Nobody', 'Me, too late', 'The office']): Own => ({ asks, picks, rule, then });
export const OWN: Record<string, Own> = {
  construction: o('Your estimate is out, and he doesn\'t answer. Who asks again?', 'Estimate, no answer', 'It asks him, by itself. Until he says yes or no.', ['Nobody', 'Me, too late', 'My wife']),
  'home-services': o('Who remembers whose yearly service is due?', 'Service is due', 'It does. The text goes out by itself, a month before.', ['Nobody', 'Me', 'The office']),
  electricians: o('The power goes off tomorrow. Who tells the customer?', 'Power goes off tomorrow', 'It does, the day before, by itself.'),
  'solo-contractor': o('You\'re on a ladder, and it rings. What happens?', 'You\'re on a ladder, water is coming', 'It answers, and puts him on your calendar.', ['It rings out', 'I climb down', 'My wife']),
  'property-management': o('The rent is late. Who makes that call?', 'Rent is late', 'It asks, nicely. You don\'t have to.', ['Me', 'Nobody', 'The office']),
  insurance: o('Who remembers every renewal, two months before?', 'Renews in 60 days', 'It does. He hears it from you, two months before.', ['Nobody', 'Me, too late', 'My girl in the office']),
  accounting: o('One paper is missing for the return. Who chases it?', 'A paper is missing', 'It asks for every paper, by its name.', ['Me', 'My secretary', 'Nobody']),
  'medical-dental': o('Somebody can\'t come today. Who fills that hour?', 'Can\'t come', 'It asked six people, the same minute.', ['The front desk', 'Nobody', 'It stays empty']),
  'real-estate': o('They saw the house, and then nothing. Who asks them?', 'After they saw it', 'It asks, the same evening.', ['Nobody', 'Me, if I remember', 'My secretary']),
  retail: o('Her special order came in. Who tells her?', 'It came in', 'It does, the same minute.', ['Nobody', 'The girl at the counter', 'Me']),
  'salon-spa': o('Her box is ready. Who tells her?', 'The box is ready', 'It does, the same minute.', ['Nobody', 'I call her', 'She calls me']),
  'auto-repair': o('The car is ready. Who tells him?', 'It\'s ready', 'It does, the same minute.', ['He calls me', 'I call him', 'Nobody']),
  'law-firm': o('You sent the letter, and it isn\'t signed. Who asks?', 'The letter isn\'t signed', 'It asks him, by itself.'),
  mortgage: o('The rate lock ends in five days. Who catches that?', 'The lock ends in 5 days', 'Your team hears it, every time, five days before.', ['Nobody', 'Me, I hope', 'My processor']),
  restaurant: o('Who asks them how many people it\'ll be in the end?', 'The last number', 'It does, four days before.', ['Nobody', 'Me', 'They call me']),
  'e-commerce': o('Their last order must be empty by now. Who asks them?', 'Must be empty by now', 'It asks, and one word is enough.', ['Nobody', 'They come back', 'Me']),
  coaching: o('Somebody liked your offer, and then nothing. Who asks?', 'Offer, no answer', 'It does, nicely, five days later.', ['Nobody', 'I don\'t like to', 'Me']),
  'event-venue': o('Your contract is out, and nobody signs. Who asks?', 'Contract, no answer', 'It does, before somebody else wants the date.'),
  gym: o('Somebody didn\'t come for ten days. Who notices?', 'Ten days without a visit', 'The coach hears it, before they\'re gone.', ['Nobody', 'The coach', 'Me']),
  'marketing-agency': o('Your work waits a week for his yes. Who asks?', 'It waits for a yes', 'It asks him, nicely, by itself.', ['Me', 'Nobody', 'We wait']),
  nonprofit: o('Somebody gave tonight. Who says thank you?', 'Thank you in the same minute', 'It does, the same minute, with a receipt.', ['Me, next week', 'The secretary', 'Nobody']),
  school: o('They came to look, and then nothing. Who asks them?', 'After they came to see us', 'It does, the day after.', ['Nobody', 'The secretary', 'Me']),
  'travel-agency': o('A passport runs out before the trip. Who looks?', 'Passport runs out', 'It does, half a year before.', ['Nobody', 'They should', 'Me']),
  staffing: o('Somebody can\'t come tomorrow. Who finds another one?', 'Can\'t come', 'It asks everybody who\'s free, at once.', ['Me, at night', 'Nobody', 'The office']),
};
