/** What he told the one who talks (the card, src/mind) becomes the notes the beats are chosen by. Only his own words. He is somebody else now, or his business was another one: the notes begin anew. */
import { visitor, type Notes } from '../index';
import { newWhole } from '../demo/whole';

export interface Card { does: string; sells: string[]; size: string; troubles: string[]; uses: string[]; name: string; company: string; trade?: string }
const WORD: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100, couple: 2, few: 3 };
/** "3 crew members", "two stores and ten people", "just me". */
export function sizeOf(w: string): Notes['size'] {
  const out: Notes['size'] = {}; if (/\b(?:just|only) me\b|\bby myself\b|\balone\b|one[- ]man/i.test(w)) out.people = 1;
  for (const m of w.toLowerCase().matchAll(/(\d[\d,]*|\b(?:a )?(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|hundred|couple|few)\b)(?: of)?((?: (?!and\b|with\b|in\b)[a-z-]+){1,3})/g)) { const n = Number(m[1].replace(/,/g, '')) || WORD[m[1].replace(/^a /, '')] || 0; if (!n) continue; if (/stores?|shops?|offices?|locations?|branch|places?|restaurants?/.test(m[2])) out.places ??= n; else if (/jobs?|projects?|orders?|loads?|apartments?|units?|buildings?|homes?|houses?|trucks?|vans?|cars?|customers?|clients?|students?|kids|children|patients?|families/.test(m[2])) { if (!/trucks?|vans?|cars?/.test(m[2])) out.jobs ??= n; } else out.people ??= n; }
  if (out.people === undefined && !out.places && !out.jobs) { const n = Number(/\b\d{1,4}\b/.exec(w)?.[0] ?? 0); if (n) out.people = n; } return out;
}
export function tells(c: Card, talk: { who: 'he' | 'you'; text: string }[] = []): Notes {
  const was = visitor.get().notes; const same = !!c.trade && was.trade === c.trade; /* the profiler (profile/leads.ts) wrote it down already, in his longer words */ if (was.does && !same && was.does.toLowerCase() !== c.does.toLowerCase()) { visitor.fresh(); newWhole(); } const n = visitor.get().notes, size = sizeOf(c.size);
  const does = same && n.does ? n.does : c.does; if (n.does !== does || n.name !== c.company || c.troubles.some((x) => !n.hurts.includes(x)) || c.uses.some((x) => !n.today.includes(x)) || JSON.stringify({ ...n.size, ...size }) !== JSON.stringify(n.size) || (c.name && n.called !== c.name)) visitor.note({ does, name: c.company, hurts: c.troubles, today: c.uses, size, ...(c.name ? { called: c.name } : {}) });
  if (same && n.said.length) return visitor.get().notes; const seen = new Set(visitor.get().notes.said.map((x) => x.text)); talk.slice(-30).forEach((x) => { if (!seen.has(x.text)) visitor.said(x.who, x.text); }); return visitor.get().notes;
}
