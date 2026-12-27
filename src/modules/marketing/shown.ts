/**
 * "Post a picture of the Weiss house on Instagram": the post is about that house, how far it is today and what comes next, and no advice about houses in general (PLAYED.md, 22).
 * It looks for it where it stands in his Kleegr: his own lists, then his board, then what he sells. Nothing found: his own words, as whole sentences.
 */
import type { StoreState } from '@/store/useStore';

/** What's in the way of the next step says how far it is. Only what everybody may read: no price, no trouble. */
const NOW: Record<string, string> = {
  Signed: 'It begins this week.', 'Foundation is in': 'We\'re digging, and the foundation comes next.', 'The old one is out': 'The old one comes out this week.', 'Frame and roof': 'The foundation is in, and now the frame goes up.', 'Pipes, electric, air': 'The roof is closed, and now the pipes and the wires go in.',
  'Walls are closed': 'The pipes and the wires are in, and now the walls get closed.', Finish: 'The walls are closed, and now come the floors, the tile and the paint.', 'Keys handed over': 'Only the last things are left, and then come the keys.',
};
const SEE = /^(?:an? |the |some |this |these )?(?:nice |good |new |few )?(?:photos?|pictures?|pics?|images?|videos?|clips?|films?) (?:of|from) (?:the |our |my |a |an )?(.+)$/i, SMALL = /^(?:the|a|an|of|and|for|in|on|at|new|old|our|my|job|project|work|from|with|today|this|week)$/i, BUILDS = /^(?:house|home|building|kitchen|bathroom|basement|extension|deck|roof|porch|addition)s?$/i;
const STREET = /\b(?:road|street|avenue|lane|court|drive|place|boulevard|way|hill)\b/i;
const words = (t: string) => t.toLowerCase().replace(/['\u2019]s\b/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !SMALL.test(w)), cap = (t: string) => t.replace(/^[a-z]/, (c) => c.toUpperCase());

/** The post for a picture of something of his, or '' when he didn't ask for a picture. */
export function seen(subject: string, s: Pick<StoreState, 'account' | 'lists' | 'opportunities' | 'contacts' | 'products'>): string {
  const it = subject.trim().replace(/[.!]+$/, '').match(SEE)?.[1]?.replace(/['\u2019]s\b/g, '') ?? ''; if (!it) return ''; const w = words(it), its = w.filter((x) => !BUILDS.test(x)), call = `Call us at ${s.account.phone}, or write us here.`, last = new Set(s.contacts.map((c) => c.lastName.toLowerCase()).filter((x) => x.length > 2));
  /** "weiss house": the name the way he writes it on the card. */ const name = it.split(/\s+/).map((x) => (last.has(x.toLowerCase()) || (STREET.test(it) && !BUILDS.test(x) && x.length > 2) ? cap(x.toLowerCase()) : x)).join(' '), many = /[^s]s$/i.test(name) && !/\b(?:address|business|glass)$/i.test(name);
  const the = STREET.test(name) && !BUILDS.test(name.split(' ').pop()!) ? name : `the ${name}`, kind = w.find((x) => BUILDS.test(x)), asks = kind ? `Are you thinking about a ${kind.replace(/s$/, '')} of your own? ` : 'Do you want one like it? ';
  for (const l of s.lists) { const title = l.fields[0], next = l.fields.find((f) => f.name === 'Next'); if (!title || !next || !its.length) continue; const r = l.rows.find((x) => { const own = new Set(words(String(x.values[title.id] ?? ''))); return its.every((y) => own.has(y)); }); if (r) { const how = NOW[String(r.values[next.id])]; return `This is how ${the} looks today. ${how ?? 'It goes on every day.'}\n\n${asks}${call}`; } }
  const deal = its.length && kind ? s.opportunities.find((o) => { const own = new Set(words(o.name)); return its.every((y) => own.has(y)); }) : undefined; if (deal) return `This is the ${name}. We worked on it as if it were our own.\n\n${asks}${call}`;
  const p = s.products.find((x) => { const own = words(x.name); return w.length && w.every((y) => own.some((z) => z.replace(/s$/, '') === y.replace(/s$/, ''))); }); if (p) return `${many ? 'Here they are' : 'Here it is'}: the ${name}.${p.price ? ` $${p.price.toLocaleString('en-US')}.` : ''}\n\n${many ? 'Do you want some? ' : 'Do you want one? '}${call}`;
  return `${many ? 'Here are' : 'Here is'} ${the}. Take a look, and tell us what you think.\n\n${call}`;
}
