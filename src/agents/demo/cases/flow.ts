/**
 * How a case is written down: who does what with one press, what the customer reads, and what lies on whose screen afterwards. The presses, the undoing, the finger beside the visit are show.ts; what the customer and the office
 * write to each other stands in his real inbox by itself. The cases for all kinds of businesses: kinds.ts.
 */
import type { Act, Card, Case, Line, Who } from '../show';
import { show } from '../show';
import { contact, hears, S, writes } from '../his';

type Paper = Omit<NonNullable<Line['paper']>, 'scene'>;
export interface Step {
  id: string; who: string; /** Who has something new because of it. */ to: string[]; say: string;
  /** What stands in the talk with the customer because of this press. `paper`: something to sign, to pay or to pick, for the scene named in `next`. */ chat?: { from: 'he' | 'us'; text: string; paper?: Paper & { next: string } }[];
  /** New on somebody's screen. `next`: the scene its button plays. */ gives?: (Omit<Card, 'id' | 'state' | 'scene'> & { next?: string })[];
  /** What becomes of a card that lies there: by the scene of its button. */ turns?: [scene: string, did: string][];
  /** In his real Kleegr, besides the messages. */ real?: () => void; did: string;
  /** He presses the other button. */ no?: { did: string; card: string; chat?: string; turns?: [scene: string, did: string][] };
}
export interface Flow { id: string; title: string; people: (Who | undefined | false)[]; first?: string; /** What lies there before anything happens. */ begin?: Step['gives']; steps: (Step | undefined | false)[] }

export function flow(f: Flow): Case {
  const people = f.people.filter((p): p is Who => !!p), steps = f.steps.filter((s): s is Step => !!s && people.some((p) => p.id === s.who)), has = (id: string) => people.some((p) => p.id === id), who = people.find((p) => p.kind === 'customer')?.contact;
  const give = (l: Step['gives']) => (l ?? []).filter((c) => has(c.who)).forEach(({ next, ...c }) => show.card({ ...c, scene: next }));
  const say = (l: Step['chat']) => (l ?? []).forEach(({ from, text, paper }) => { show.line(from, text, paper && { ...paper, scene: paper.next }); if (from === 'he') hears(who, text); else writes(who, text); });
  const acts = steps.map((s): Act => ({
    id: s.id, who: s.who, types: people.find((p) => p.id === s.who)?.kind === 'customer' && s.chat?.[0]?.from === 'he' && !steps.some((q) => q.chat?.some((l) => l.paper?.next === s.id)) ? s.chat[0].text : undefined, sees: s.to.filter((x) => has(x) && x !== s.who), say: s.say, out: !!s.chat?.some((l) => l.from === 'us'), words: (s.chat ?? []).map((l) => `${l.from === 'he' ? 'the customer writes' : 'goes out'}: ${l.text}${l.paper ? ` [${l.paper.title}, ${l.paper.press}]` : ''}`).join(' '),
    act: () => { show.turn(s.id, 'yes'); (s.turns ?? []).forEach(([k, did]) => show.turn(k, 'yes', { did })); s.real?.(); say(s.chat); give(s.gives); return s.did; },
    no: s.no && (() => { const n = s.no!; show.turn(s.id, 'no', { did: n.card }); (n.turns ?? []).forEach(([k, did]) => show.turn(k, 'yes', { did })); if (n.chat) say([{ from: 'us', text: n.chat }]); return n.did; }),
  }));
  return { id: f.id, title: f.title, people, first: f.first ?? '', begin: () => give(f.begin), acts };
}
/** A bill in his real Kleegr, paid or not. */
export function billed(id: string | undefined, name: string, price: number, paid = false): void {
  if (!id || !contact(id) || price <= 0) return;
  const v = S().addInvoice({ contactId: id, name, items: [{ name, unitPrice: price, qty: 1 }], status: 'sent' }); if (paid) S().payInvoice(v.id, 'card');
}
