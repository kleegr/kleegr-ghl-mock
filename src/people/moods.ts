/**
 * "Again, but angry." The same call with another kind of customer: what that one says first, what he answers, how he sounds and how he says
 * goodbye. Our side stays the same head (desk.ts): it has to be good with all of them. A business nobody wrote gets the plain words.
 */
export type Mood = 'angry' | 'hurry' | 'cheap' | 'unsure' | 'person' | 'wrong' | 'language' | 'talker' | 'cancels' | 'night';

const WORDS: [Mood, RegExp][] = [
  ['angry', /angr|\bmad\b|furious|upset|yell|scream|shout|complain|not happy|unhappy|annoyed|nasty|rude|difficult|\bhard one\b/i],
  ['person', /(wants?|asks? for) (a |the )?(real |live )?(person|human|boss|owner)|(doesn'?t|does not|won'?t) (like|want|talk to).{0,16}(ai|robot|machine|computer|bot)|hates? (ai|robots?|machines?|computers?)/i],
  ['wrong', /wrong (number|call|place)/i],
  ['language', /yiddish|spanish|hebrew|another language|(no|bad|little|broken) english|doesn'?t speak/i],
  ['cancels', /cancel|can'?t make it|(change|move)s? (his|her|the|their) (mind|appointment|time|visit)/i],
  ['night', /\bnight\b|\bmidnight\b|after hours|when (we'?re|i'?m|it'?s) closed|\b(two|three|2|3|11) ?(in the morning|am|pm)\b/i],
  ['cheap', /cheap|expensive|bargain|discount|haggl|negotiat|price|how much/i],
  ['hurry', /hurry|rush|\bfast\b|quick|busy|impatient|no time/i],
  ['unsure', /(doesn'?t|does not) (really )?know|confus|unsure|not sure|\bold(er)?\b|elderly|grand(ma|mother|father|pa)|slow|hears? bad/i],
  ['talker', /talks? (a lot|too much|and talks)|long story|chatty|never stops/i],
];
/** What he wished for, in any words. */
export const moodOf = (words: string): Mood | undefined => WORDS.find(([, re]) => re.test(words))?.[0];

/** [what he says first, what it was about] */
const ANGRY: Record<string, [string, string]> = {
  goes: ['You said Tuesday. I was home the whole day, and nobody came!', 'The work at my house. I took off from work for it.'],
  construction: ['Your men left yesterday, and my whole kitchen is full of dust. Nobody called me!', 'The mess in the kitchen. I want it clean today.'],
  'home-services': ['This is the third time I\'m calling! I still have no hot water.', 'The hot water. Somebody was here Monday, and it stopped again.'],
  electricians: ['Somebody was here yesterday, and half my lights are out again. Nobody called me back!', 'The lights in the kitchen. They were fixed yesterday.'],
  'solo-contractor': ['You said Tuesday. I was home the whole day, and nobody came!', 'The two doors upstairs. They still don\'t close.'],
  staffing: ['You promised me four people, and two came. This is the second time!', 'This morning, at the warehouse. Two of your men didn\'t show up.'],
  'property-management': ['I wrote three times that the heat is out, and nobody calls me back!', 'There\'s no heat in my apartment since yesterday.'],
  insurance: ['My policy went up two hundred dollars, and nobody called me!', 'My policy. Why is it more now?'],
  accounting: ['I got another letter from the IRS, and nobody called me back!', 'The letter. It says I owe three thousand dollars.'],
  'medical-dental': ['I waited a whole hour yesterday, and then you sent me home. This is ridiculous!', 'My checkup. I took off from work for it.'],
  'real-estate': ['I\'m calling since Monday, and nobody called me back!', 'The house on Maple Lane. I want to see it already.'],
  mortgage: ['You asked me for the same paper for the third time!', 'The bank statement. I sent it twice.'],
  'law-firm': ['I\'m still waiting for my papers. Nobody calls me back!', 'The closing. It\'s next week.'],
  'auto-repair': ['I paid you last week, and it makes the same noise. I\'m still waiting for a call!', 'The brakes. You did them last week.'],
  retail: ['I ordered it three weeks ago, and I\'m still waiting!', 'My order, the navy dress. My daughter needs it.'],
  'salon-spa': ['I\'m still waiting for it, and nobody called me back!', 'The wash and set. I need it for Sunday.'],
  restaurant: ['My order came cold, and an hour late. This is terrible!', 'The food yesterday, for twenty people. I want to talk to somebody.'],
  'e-commerce': ['This is the third time I\'m calling. My order is still not here!', 'The sixty boxes. I need them Sunday.'],
};
/** Who asks about the price first asks about something that has one. */
const CHEAP: Record<string, string> = {
  staffing: 'Hi, I need two people in my warehouse. How much do you take an hour?', 'property-management': 'Hi, I\'m looking for a two bedroom apartment. How much is it a month?', insurance: 'Hi, my car insurance went up again. How much is it with you?',
  'medical-dental': 'Hi, we\'re new here. How much is a cleaning?', restaurant: 'Hi, we\'re making a party for forty people. How much is it?', 'e-commerce': 'Hi, I need sixty boxes with our name on them. How much is it?', mortgage: 'Hi, my rate is over seven. What does it cost to change it?',
};
const PLAIN: [string, string] = ['This is the third time I\'m calling, and nobody called me back!', 'My order from last week. I still don\'t know what\'s going on.'];
const angry = (kit?: string) => ANGRY[kit ?? ''] ?? PLAIN;

/** "Hi, my kitchen drain is clogged again. Can somebody come today?" -> "my kitchen drain is clogged again. Can somebody come today?" */
const bare = (asks: string) => asks.replace(/^((hi|hello|hey|good (day|morning|afternoon|evening))[,!. ]+)+/i, '');
const cap = (x: string) => (x ? x[0].toUpperCase() + x.slice(1) : x);
const first = (asks: string) => bare(asks).split(/(?<=[.!?])\s+/)[0];

/** The first thing he says. `asks` is what an ordinary customer of this business asks for. */
export function opens(mood: Mood, kit: string | undefined, asks: string): string {
  switch (mood) {
    case 'angry': return angry(kit)[0];
    case 'hurry': return `Hi, quick, I'm at work. ${cap(bare(asks))}`;
    case 'cheap': return CHEAP[kit ?? ''] ?? `Hi. ${cap(first(asks))} How much is it?`;
    case 'unsure': return `Hello? Yes, hello. I don't know if I called the right place. ${cap(bare(asks))}`;
    case 'person': return 'Hi. I don\'t talk to machines. Get me a person, please.';
    case 'wrong': return kit === 'restaurant' ? 'Hi, is my car ready?' : 'Hi, two pizzas, please, one with olives.';
    case 'language': return 'Hola, ¿habla español?';
    case 'talker': return `Hi, how are you? I got your number from my sister, she told me about you at my nephew's wedding, very nice people by the way. ${cap(bare(asks))}`;
    case 'cancels': return 'Hi, I have to cancel. Something came up.';
    case 'night': return `Hi, I'm sorry it's so late. ${cap(bare(asks))}`;
  }
}
/** What this one answers where he isn't like everybody else. Nothing = he answers like everybody. `said` = what he said before. */
export function answers(mood: Mood, kit: string | undefined, line: string, said: string[]): string | undefined {
  const l = line.toLowerCase();
  if (mood === 'angry') {
    if (/what was it about|what'?s going on|what is it about|what should i say it'?s about|anything i should add/.test(l)) return said.includes(angry(kit)[1]) ? 'No, that\'s all.' : angry(kit)[1];
    if (/anything else\?/.test(l)) return 'No. Just please don\'t forget me this time.';
    if (/ or .*\?$/.test(l) && /\d/.test(l)) return `${cap(line.match(/((?:today|tomorrow|\w+day)[^.?!]*?\d(?::\d\d)?(?: [ap]m)?)/i)?.[1] ?? 'The first one')}. And I hope it's really then.`;
  }
  if (mood === 'cheap') {
    if (/\$\d|says that|goes over|in writing first/.test(l) && !said.some((x) => /takes half/.test(x))) return /\$\d/.test(l) ? 'That\'s a lot. The other one takes half.' : 'Just about? The other one takes half.';
  }
  if (mood === 'person' && /what should i say it'?s about/.test(l)) return 'Tell them it\'s private.';
  if (mood === 'wrong' && /what'?s going on|what can i do|not today|wrong|help/.test(l)) return kit === 'restaurant' ? 'Oh, that\'s not the garage? Sorry. Bye!' : 'Oh, that\'s not the pizza store? Sorry. Bye!';
  if (mood === 'language' && /call you back/.test(l)) return 'Sí, yes. Thank you.';
  return undefined;
}
/** His last word. */
export const leaves = (mood: Mood | undefined): string => (mood === 'angry' ? 'Okay. Thank you. Bye.' : mood === 'hurry' ? 'Great, bye!' : mood === 'unsure' ? 'You\'re very patient. Thank you, bye!' : mood === 'talker' ? 'Thank you, thank you. I tell my sister. Bye!' : 'Thank you, bye!');
/** For the voice that reads his lines. */
export const sounds: Partial<Record<Mood, string>> = {
  angry: 'Upset and loud, talks fast, at the end of the patience. Real, not acting, no shouting.', hurry: 'In a hurry, walking, talks fast.', unsure: 'An older person, slow, a little unsure, friendly.',
  talker: 'Cheerful, talks without a pause, can\'t stop.', cheap: 'Friendly, but hard to convince.', person: 'Short and annoyed.', night: 'Tired, a low voice, it\'s late.',
};
/** For her own words: "an angry one". */
export const named: Record<Mood, string> = { angry: 'an angry customer', hurry: 'one in a hurry', cheap: 'one who asks about the price', unsure: 'an older one who isn\'t sure', person: 'one who wants a real person', wrong: 'a wrong number', language: 'one who speaks another language', talker: 'one who talks a lot', cancels: 'one who cancels', night: 'one who calls at night' };
