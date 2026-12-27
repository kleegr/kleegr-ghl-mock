/** ACT 5, THE END. Words: TALK. Chaim, Dec 27: "They should have the option": a demo on the spot, a phone number for a reminder, or the code. Nothing is booked for real here, and no message goes out to anybody: that's his yes, later. */
import type { Act } from '@/director/types';
import { nav } from '@/canvas/state';
/** What he picked, by finger or in his own words: which way the page for it opens. */
export const wayOf = (w = ''): 'type' | 'code' | '' => (/\b(?:code|scan|camera|qr)\b/i.test(w) ? 'code' : /\b(?:no|nope|not now|later|nothing|just looking)\b/i.test(w) && !/remind/i.test(w) ? '' : /\b(?:demo|book|yes|sure|ok(?:ay)?|here|spot|remind\w*|number|phone|call|text|first|second)\b/i.test(w) ? 'type' : '');
export const act: Act = { id: 'end', title: 'The end', stops: () => [
  { id: 'yours', name: 'All of yours', view: 'light', say: (c) => `That\u2019s ${c.knows.name || 'your business'}, all of it in one place.`, least: 1200, ask: { key: 'ends', q: 'A free demo right here, a reminder on your phone, or the code?', answers: ['A demo, right here', 'Remind me', 'The code'] } },
  { id: 'way', name: 'Your demo', skip: (c) => !wayOf(c.knows.ends) || nav.path().startsWith('/free-demo'), view: 'kleegr', do: async (c) => { await c.run('demo.book', { way: wayOf(c.knows.ends) }); }, least: 300 },
] };
