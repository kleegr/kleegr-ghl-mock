/** Connectors: what Ask AI may look into. Every part of his own Kleegr with its own switch, and the apps outside that are connected in the settings. */
import type { StoreState } from '@/store/useStore';

export interface Source { id: string; name: string; what: string; /** The answers that come out of it (modules/ai/ask.ts). */ topics: string[] }
export const SOURCES: Source[] = [
  { id: 'people', name: 'Customers', what: 'Who they are, where they come from, who\'s new', topics: ['who', 'which', 'new', 'source', 'best', 'quiet', 'rules', 'forms'] },
  { id: 'talks', name: 'Messages and calls', what: 'Who waits for an answer, missed calls, what was said', topics: ['waiting', 'silent', 'calls', 'aidid', 'gaps'] },
  { id: 'calendar', name: 'Calendar', what: 'Appointments, free times, who didn\'t come', topics: ['appointments', 'free', 'noshow'] },
  { id: 'money', name: 'Money', what: 'Bills, payments, what sells, what it costs', topics: ['owe', 'income', 'sells', 'price', 'estimates', 'aicost'] },
  { id: 'board', name: 'Deals', what: 'The board, what\'s stuck, what was won', topics: ['deals', 'stuck', 'won', 'campaigns'] },
  { id: 'work', name: 'Jobs and tasks', what: 'Who works where, what isn\'t planned, to dos, tickets', topics: ['jobs', 'crew', 'unplanned', 'papers', 'tasks', 'tickets'] },
  { id: 'reviews', name: 'Reviews', what: 'What they say about you', topics: ['reviews'] },
];
/** Outside apps Ask AI works with, by the same switch as in the settings. */
export const OUTSIDE = ['google', 'calendar', 'outlook', 'quickbooks', 'sheets', 'slack', 'zoom'];
export const keyOf = (id: string) => `ask.sees.${id}`;
export const sees = (s: Pick<StoreState, 'prefs'>, id: string) => s.prefs.find((p) => p.id === keyOf(id))?.value !== false;
/** The switched-off part this answer would come out of. */
export const shut = (s: Pick<StoreState, 'prefs'>, topic?: string): Source | undefined => (topic ? SOURCES.find((x) => x.topics.includes(topic) && !sees(s, x.id)) : undefined);
export const sourceFor = (w: string): Source | undefined => { const q = w.toLowerCase(); return SOURCES.find((x) => x.name.toLowerCase() === q) ?? SOURCES.find((x) => ({ people: /customer|contact|people|client|patient/, talks: /messag|call|inbox|text|conversation/, calendar: /calendar|appointment|schedule/, money: /money|bill|invoice|payment|price|income/, board: /deal|board|pipeline|opportunit/, work: /job|task|work|ticket|crew/, reviews: /review|star/ } as Record<string, RegExp>)[x.id].test(q)); };
