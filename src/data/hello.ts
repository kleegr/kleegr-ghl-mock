import { isGeneral } from './general';
import { hears } from './industries/hears';

/** How the phone AI picks up: his name, that it's the office's AI, one question. Twelve words at most after the name, so whoever calls gets to talk. */
const LINES: [RegExp, string][] = [
  [/solo-contractor|handyman|one man/i, 'He\'s on a job. I\'m his AI. What broke?'],
  [/home-services|plumb|heating|hvac/i, 'I\'m the office\'s AI. Do you have heat?'],
  [/electric/i, 'I\'m the office\'s AI. Do you have power?'],
  [/construction|contractor|builder|renovat|roof/i, 'I\'m the office\'s AI. What are we building?'],
  [/staffing/i, 'I\'m the office\'s AI. People, or work?'],
  [/property-management|property manag/i, 'I\'m the office\'s AI. Are you a tenant?'],
  [/insurance/i, 'I\'m the office\'s AI. Is everybody okay?'],
  [/accounting|bookkeep|tax/i, 'I\'m the office\'s AI. Did a letter come?'],
  [/real.?estate|realt/i, 'I\'m the office\'s AI. Buying or selling?'],
  [/mortgage|loan/i, 'I\'m the office\'s AI. A new house, or a better rate?'],
  [/\blaw|legal|attorney/i, 'I\'m the office\'s AI. Is there a date in court?'],
  [/medical|dental|dentist|doctor|clinic|therap/i, 'I\'m the office\'s AI. Does something hurt?'],
  [/auto|\bcars?\b|garage|mechanic/i, 'I\'m the office\'s AI. Does the car drive?'],
  [/wig|sheitel|hair|salon/i, 'I\'m the office\'s AI. A new one, or a wash and set?'],
  [/restaurant|cater|pizza|cafe|bakery/i, 'I\'m the office\'s AI. A table, or to go?'],
  [/gym|fitness/i, 'I\'m the office\'s AI. Do you want to come once and try?'],
  [/school|tutor/i, 'I\'m the office\'s AI. What grade?'],
  [/event-venue|event hall|wedding hall/i, 'I\'m the office\'s AI. What are you celebrating?'],
  [/coaching|consult/i, 'I\'m the office\'s AI. What\'s your business?'],
  [/marketing|advertis/i, 'I\'m the office\'s AI. What do you sell?'],
  [/travel/i, 'I\'m the office\'s AI. Where do you want to go?'],
  [/nonprofit|charity|fund\b/i, 'I\'m the office\'s AI. To help, or do you need help?'],
  [/retail|e-?commerce|online|store|shop/i, 'I\'m the office\'s AI. Is it about an order?'],
];
const lineFor = (l: [RegExp, string][], key: string, trade: string) => { const k = key || hears(trade).key || ''; return k ? l.find(([re]) => re.test(k))?.[1] : undefined; };
/** Garage doors, a taxi, lawn care: none of the 16, so it doesn't ask if the car drives. */
export const helloLine = (key = '', trade = '') => lineFor(LINES, key, trade) ?? 'I\'m the office\'s AI. What can I do for you?';
/** What somebody who calls there says first, for a card he can press or read out. */
const SAYS: [RegExp, string][] = [
  [/solo-contractor|handyman|one man/i, 'My bathroom door doesn\'t close.'], [/home-services|plumb|heating|hvac/i, 'No heat, and the baby is up.'], [/electric/i, 'Half the house is dark.'], [/construction|contractor|builder|renovat|roof/i, 'I want a new kitchen.'], [/staffing/i, 'I need four people for packing, Sunday to Thursday.'], [/property-management|property manag/i, 'Water comes through my ceiling.'], [/insurance/i, 'A pipe burst in my basement.'], [/accounting|bookkeep|tax/i, 'I got a letter from the IRS.'],
  [/real.?estate|realt/i, 'I want to sell my house.'], [/mortgage|loan/i, 'We found a house. What do I do now?'], [/\blaw|legal|attorney/i, 'I got a paper from the court.'], [/medical|dental|dentist|doctor|clinic|therap/i, 'Something hurts, since last night.'], [/auto|\bcars?\b|garage|mechanic/i, 'My car doesn\'t start.'], [/wig|sheitel|hair|salon/i, 'I need a wash and set.'], [/restaurant|cater|pizza|cafe|bakery/i, 'A table for four, please.'], [/gym|fitness/i, 'I want to come once and try it.'], [/school|tutor/i, 'Do you have a place in third grade?'], [/event-venue|event hall|wedding hall/i, 'They got engaged! Is a Sunday free?'], [/coaching|consult/i, 'I can\'t take one day off.'], [/marketing|advertis/i, 'I need a website.'], [/travel/i, 'A week in Miami, for two.'], [/nonprofit|charity|fund\b/i, 'I want to help. I have a car.'], [/retail|e-?commerce|online|store|shop/i, 'Where is my order?'],
];
export const firstWords = (key = '', trade = '') => lineFor(SAYS, key, trade) ?? 'I need somebody to come and look.';
/** How one says it on the phone: "Blue Valve", and not "Blue Valve Heating and Plumbing LLC". One word alone is nobody's company ("Rosen, good day", "Your, good day"): then it's said whole. */
export const short = (name: string) => { const legal = name.replace(/[\s,]+(?:LLC|Inc\.?|Corp\.?|Ltd\.?|Co\.)$/i, ''), x = legal.replace(/\s+(Company|Co|Services?|Heating and Plumbing|Construction|Management|Insurance|Staffing|Electric|Accounting)$/i, ''); return x.trim().includes(' ') ? x : legal; };
/** Nobody told what it's called yet: then it just says hello, and never "Your Company". */
export const helloIn = (name: string, key?: string, trade?: string) => `${isGeneral(name) ? 'Hello, good day' : `${short(name)}, good day`}. ${helloLine(key, trade)}`;
/** One of ours, so it may carry his new name. What he wrote there himself stays the way he wrote it. */
export const isOurs = (greeting: string) => /^.{2,60}, good day\. /.test(greeting) && LINES.some(([, x]) => greeting.endsWith(x)) || /what can i do for you\?$/i.test(greeting) || /^Thanks for calling .*This is the office's AI\.$/.test(greeting);
