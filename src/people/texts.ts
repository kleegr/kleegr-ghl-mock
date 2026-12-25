/**
 * Somebody new who writes gets the same head as somebody new who calls (desk.ts): what it is, the street, the name, two
 * free hours, the card on the board. The AI's answer goes out by itself or waits as a suggestion, the way his agent is set.
 */
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { ownThing } from '@/store/ai';
import { withUs } from '@/data/answers';
import { deskNow, fresh, moveCard, nobody, turn, type Notes } from './desk';

const kept = new Map<ID, Notes>(); let of = '';
/** The next visitor's Malky Stern isn't the last one's. */
const talks = { get now() { const s = useStore.getState(), k = `${s.demoRevision} ${s.plan.kit}`; if (k !== of) { of = k; kept.clear(); } return kept; }, get: (id: ID) => talks.now.get(id), has: (id: ID) => talks.now.has(id), set: (id: ID, n: Notes) => talks.now.set(id, n) };
/** The AI asked him something, and he answers that. */
export const inDesk = (id: ID): boolean => { const n = talks.get(id); return !!n && !n.answered && n.turns > 0; };
/** What was said in his talk so far. */
export const notesOf = (id: ID): Notes => { let n = talks.get(id); if (!n) talks.set(id, (n = fresh())); return n; };
/** What's said on the phone, as one writes it. */
export const written = (line: string) => line.replace(/ You'll get a text\./, ' You get a reminder before.').replace(/ ?Anything else\?$/, '').replace(/ to this number\b/, ' here').replace(/\bcall me back\b/, 'write me').replace(/ text with (a picture|everything)\b/, ' text').trim();

/** He came just now, and this is the first thing he writes. One of his rules may have made a card for it already. */
const fresher = (id: ID) => { const s = useStore.getState(), c = s.contacts.find((x) => x.id === id), mine = new Set(s.conversations.filter((x) => x.contactId === id).map((x) => x.id)); return !!c?.createdAt && Math.abs(Date.now() - +new Date(c.createdAt)) < 6e5 && !s.invoices.some((x) => x.contactId === id) && !s.appointments.some((x) => x.contactId === id) && s.messages.filter((x) => mine.has(x.conversationId) && x.direction === 'inbound').length < 2; };

/** This will be a talk with the AI: he's new, and it knows what to ask him. */
export const starts = (id: ID, words: string): boolean => { const c = useStore.getState().contacts.find((x) => x.id === id); return !!c && !withUs(c.tags) && !talks.has(id) && (nobody(id) || fresher(id)) && deskNow().topics.some((t) => t.re.test(words)); };
ownThing.starts = starts;
ownThing.desk = (id, words, before, greeted, any) => {
  const c = useStore.getState().contacts.find((x) => x.id === id); if (!c || withUs(c.tags)) return undefined; let n = talks.get(id); if (n?.answered) return undefined;
  if (!n) { if (!starts(id, words) && !(any && deskNow().topics.some((t) => t.re.test(words)))) return undefined; n = fresh(); talks.set(id, n); }
  const first = n.turns === 0, r = turn(id, n, words, before), said = written(r.line); if (!said) return undefined; const line = first && /^(today|tomorrow|\w+day) at \d/i.test(said) ? `Sure, gladly. ${said}` : first && !greeted && /^(what|which|when|how|by when|since when)\b[^.!?]*\?$/i.test(said) ? `We can help with that. ${said}` : said; if (r.at) moveCard(n, r.at);
  return { text: first && !greeted && c.firstName && !/^(new|you|caller)\b/i.test(c.firstName) && !/911/.test(line) ? `Hi ${c.firstName}! ${line}` : line, ...(r.at ? { at: r.at, title: n.title } : {}) };
};
