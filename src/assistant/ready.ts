import { INDUSTRIES, type Industry } from '@/data/industries';
import { nowIndustry, openIndustry, whatClashes } from '@/store/industry';
import { useStore } from '@/store/useStore';

/* The trades that stand ready (lane 7), and what the voice and the brain know about the one that's open. */
/** Words that many trades have. A printing shop is no clothing store, a car rental no landlord, a car service with ten workers no staffing agency: with somebody else's word in front they don't count, and the AI makes that trade itself. */
const WIDE = /^(store|shop|retail|rentals?|rent out|books|returns|workers|practice|agents|electric|repairs|small jobs|odd jobs|just me|only me|by myself|on my own|self employed|one man|policies|buildings|panels|extensions|additions|placement|listings|patients|shoes|lighting|kitchens|cabinets|fix things)$/;
const PLAIN = /^(a|an|my|our|the|have|has|own|owns|run|runs|small|big|little|nice|new|old|of|in|retail|local|busy|clothing|clothes|kids?|children|childrens|s|shoe|shoes|gifts?|hat|hats|suit|suits|dress|fashion|men|mens|women|womens|ladies|baby|linen|furniture|houseware|housewares|judaica|apartment|apartments|house|houses|home|property|do|we|i|for|is|it|its|and|day|nurse|office|send|out|with|sell|general|doctor|doctors|dental|medical|electrical|car|insurance)$/;
const CARS = /\bcar (rentals?|repairs?|shop|store|service)\b/;
function hear(said: string, wide: boolean): Industry | undefined {
  const s = ` ${said.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `; let best: Industry | undefined, score = 0; if (!best && CARS.test(s)) wide = false;
  for (const x of INDUSTRIES) for (const w0 of [x.key.replace(/-/g, ' '), x.label.toLowerCase(), ...x.words]) {
    const w = w0.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), at = s.includes(` ${w} `) ? s.indexOf(` ${w} `) : w.length > 4 ? s.indexOf(` ${w}s `) : -1; if (at < 0 || w.length <= score) continue;
    if (WIDE.test(w)) { const before = s.slice(0, at).trim().split(' ').pop() || ''; if (!wide || (before && !PLAIN.test(before))) continue; }
    best = x; score = w.length;
  }
  return best;
}
/** What he does instead of what he is: "I build houses". Only when no word of a trade was in it. */
const DOES: [RegExp, string][] = [[/\b(build|building|redo|gut|remodel\w*|renovat\w*)\b.*\b(house|home|kitchen|basement|attic|bathroom|extension|apartment|office)s?\b/i, 'construction'], [/\bsell(ing)? (houses|homes|property|properties)\b/i, 'real-estate'], [/\b(own|rent|manag)\w*\b.*\b(buildings?|apartments?|houses|units)\b/i, 'property-management'], [/\bsell\w*\b.*\b(online|amazon|internet)\b/i, 'e-commerce'], [/\b(fix|repair)(ing)? (cars|trucks|vans)\b/i, 'auto-repair']];
/** His trade comes first in what he says, his people after it. */
export const tradeOf = (words: string) => { const x = hear(words.split(/[,.;:]|\bwith\b|\bme and\b/i)[0], true) ?? hear(words, false) ?? INDUSTRIES.find((y) => y.key === DOES.find(([r]) => r.test(words))?.[1]); return x?.key === 'construction' && /\b(just me|only me|by myself|on my own|one man|alone)\b/i.test(words) ? INDUSTRIES.find((y) => y.key === 'solo-contractor') ?? x : x; };
export const openTrade = (words: string, name = '') => openIndustry(words, name ? { name } : {});
const safe = <T,>(f: () => T, or: T): T => { try { return f(); } catch { return or; } };
/** What doesn't go together right now, out of the records. Gone when it's fixed. */
export const sticksOut = () => safe(() => whatClashes().map((c) => c.facts), [] as string[]);
/** How the page that only his trade has is built: 'shifts', 'phases'. */
export const nowView = () => safe(() => nowIndustry()?.special.view ?? '', '');
/** What bothers people in his trade, the way they'd say it: to tap when he doesn't want to talk. */
export const bothers = (/** what happened already isn't offered again */ over: Set<string> = new Set()) => safe(() => (nowIndustry()?.offers ?? []).filter((o) => o.kind !== 'only by you' && !over.has(o.say)).map((o) => o.say.split(/[.?:]\s|, want|\?/)[0].trim()).filter((x) => x.length < 62).slice(0, 4).map((x) => x[0].toUpperCase() + x.slice(1)), [] as string[]);
/** For the voice: what it can offer here, one at a time, in its own words. */
export function offersNow(): string {
  const x = nowIndustry(); if (!x) return '';
  return `His trade stands ready: ${x.label}. What you can offer him here, one at a time, the one that fits what he said, in your own words:\n${x.offers.map((o) => `- ${o.say} Afterwards: ${o.then}`).join('\n')}\nCareful: ${x.careful}`;
}
/** For the brain: the same, with what really happens and where it stands. */
export function tradeNow(): string {
  const x = nowIndustry(); if (!x) return ''; const o = orders();
  return [`HIS TRADE: ${x.label}. What the voice may have offered, and what to do then:`, ...x.offers.map((f) => `- "${f.say}" ${f.does} Page: ${f.opens === 'special' ? '/special' : f.opens}`), `The quiet one: ${x.quiet.facts}`, `The argument: ${x.argument.facts} Proof: ${x.argument.proof}`, ...sticksOut().map((f) => `Doesn't go together right now: ${f}`), ...(o.length ? [`Orders with people on them: ${o.map((r) => `${r.no}, ${r.client}, ${r.when}, has ${r.has} of ${r.asks} (${r.names.join(', ')})`).join('; ')}`] : [])].join('\n');
}

export interface OrderNow { no: string; day: string; client: string; when: string; has: number; asks: number; names: string[]; ids: string[]; /** asked, and nothing settled yet */ asked: string[] }
/** The coming orders, and who stands on them. Only trades that put people on orders have these. */
export function orders(): OrderNow[] {
  return safe(() => {
    const x = nowIndustry(), s = useStore.getState(); if (!x?.special.uses.orders || !x.special.uses.seats) return []; const list = (many: string) => s.lists.find((l) => l.many === many), O = list(x.special.uses.orders), E = list(x.special.uses.seats); if (!O || !E) return [];
    const at = (l: typeof O, r: (typeof O.rows)[number], n: string) => { const k = l.fields.find((y) => y.name === n); return k ? r.values[k.id] : undefined; }, name = (id: unknown) => { const c = s.contacts.find((y) => y.id === id); return c ? `${c.firstName} ${c.lastName}`.trim() : ''; }, today = new Date().toLocaleDateString('en-CA');
    return O.rows.map((r) => { const no = String(r.values[O.fields[0].id]), on = E.rows.filter((e) => String(at(E, e, 'Order')) === no && ['Yes', 'Came'].includes(String(at(E, e, 'Said')))), day = String(at(O, r, 'Day') || '').slice(0, 10), c = at(O, r, 'Client'); return { no, client: name(c) || String(c || ''), day, when: `${day ? new Date(day + 'T12:00').toLocaleDateString('en-US', { weekday: 'long' }) : ''} ${at(O, r, 'From') || at(O, r, 'Starts') || at(O, r, 'Hour') || ''}`.trim(), has: Number(at(O, r, 'Has')) || on.length, asks: Number(at(O, r, 'Asks for')) || 0, names: on.map((e) => name(at(E, e, 'Worker'))).filter(Boolean), ids: on.map((e) => String(at(E, e, 'Worker'))), asked: E.rows.filter((e) => String(at(E, e, 'Order')) === no && String(at(E, e, 'Said')) === 'Asked').map((e) => String(at(E, e, 'Worker'))) }; }).filter((o) => o.day >= today).sort((a, b) => a.day.localeCompare(b.day)).slice(0, 6);
  }, []);
}
