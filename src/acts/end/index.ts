/** ACT 5, THE END. Words: TALK. Chaim, Dec 27, 1:06 AM: "They should have the option": a demo on the spot, a phone number for a reminder, or the code. Nothing is booked for real here, and no message goes out to anybody: that's his yes, later. */
import type { Act } from '@/director/types';
import { Ends } from './Ends';
/** What he picked, by finger or in his own words: which way the page for it opens. */
export const wayOf = (w = ''): 'type' | 'code' | 'remind' | '' => (/\b(?:code|scan|camera|qr)\b/i.test(w) ? 'code' : /\b(?:remind\w*|later|text me|another time|after the show)\b/i.test(w) ? 'remind' : /\b(?:no|nope|not now|nothing|just looking)\b/i.test(w) ? '' : /\b(?:demo|book|yes|sure|ok(?:ay)?|here|spot|number|phone|call|text|first|second)\b/i.test(w) ? 'type' : '');
export const act: Act = { id: 'end', title: 'The end', Own: Ends, picks: true, stops: () => [
  { id: 'yours', name: 'All of yours', view: 'own', say: (c) => `That\u2019s ${c.knows.name || 'your business'}, all of it in one place.`, least: 1200, ask: { key: 'ends', q: 'Want a free demo, a reminder, or the code?', answers: ['A demo, right here', 'Remind me', 'The code'] } },
  { id: 'way', name: 'Your demo', skip: (c) => !wayOf(c.knows.ends), view: 'own', do: async (c) => { await c.run('demo.book', { way: wayOf(c.knows.ends) }); }, least: 300 },
] };
