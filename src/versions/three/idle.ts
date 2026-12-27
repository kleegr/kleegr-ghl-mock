/**
 * NOBODY THERE (version 3; Chaim, Dec 27, 1:06 AM: "The light looks around and calls people over", an excited salesman, and funny). An owner's day drawn in one line that never stops: the phone rings, somebody
 * else picks up, it's booked, it's done, it's paid, and he had lunch. Then the line opens, the real Kleegr stands there, and the ring rolls through all of it: everything in one place. At most five words at a time.
 */
import type { Act, Stop } from '@/director/types';
interface Scene { id: string; /** What the line is; '' = the ring that looks at them. */ pic: string; words: string; ms: number; laughs?: boolean }
export const STORY: Scene[] = [
  { id: 'hey', pic: '', words: 'Hey. You.', ms: 3000 }, { id: 'rings', pic: 'phone', words: 'The phone rings.', ms: 2700 }, { id: 'busy', pic: 'ai', words: 'You\u2019re busy. I pick up.', ms: 2700 }, { id: 'booked', pic: 'calendar', words: 'Booked for 8:00.', ms: 2400 }, { id: 'goes', pic: 'truck', words: 'Your guys know where to go.', ms: 2800 },
  { id: 'bill', pic: 'paper', words: 'The bill went out.', ms: 2300 }, { id: 'paid', pic: 'money', words: 'Paid.', ms: 2400 }, { id: 'stars', pic: 'star', words: 'Five stars.', ms: 2200 }, { id: 'lunch', pic: '', words: 'And you? You had lunch.', ms: 3400, laughs: true },
];
const PAGES: [string, string][] = [['inbox', '/conversations'], ['day', '/calendars'], ['board', '/opportunities'], ['bills', '/payments']];
export const idle: Act = { id: 'idle', title: 'Nobody there', loop: true, stops: () => [
  ...STORY.map((x): Stop => ({ id: x.id, name: x.words, view: 'own', least: x.ms })),
  ...PAGES.map(([id, page]): Stop => ({ id: `k-${id}`, name: 'All of it', page, least: 2300 })),
  { id: 'ask', name: 'You', view: 'own', least: 3400 },
] };
STORY.push({ id: 'ask', pic: '', words: 'What do you do?', ms: 3400 });
