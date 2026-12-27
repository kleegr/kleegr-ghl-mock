import { hangs } from '@/visit/early';
import { askIndustry, findIndustry, INDUSTRIES } from '@/data/industries';
import { door, ownOf, tradeWords, type Own } from '@/data/industries/made/link';
import { likely, madeBy, madeFrom, madeOf } from '@/data/industries/made/now';
import { vague } from '@/data/industries/made/thing';
import { nowIndustry, openIndustry, whatClashes } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { Brain } from './brain';
import { goOnFitting } from './fit';

/* The trades that stand ready (lane 7), and what the voice and the brain know about the one that's open. */
/** What he does instead of what he is: "I build houses". Only when no word of a trade was in it. */
const DOES: [RegExp, string][] = [[/^\W*(?:(?:so|well|yeah) )?(?:i|we)(?:'m| am|'re| are)? ?(?:build|building)\W*$|\bground ?-?up\b|\b(?:a lot of|many|my|our|\d+|with) (?:subs|sub ?contractors)\b|\bjob ?sites\b/i, 'construction'], [/^\W*(?:property|properties|units)\W*$|\b(?:hundred|thousand|\d{2,}) (?:units|apartments|doors)\b/i, 'property-management'], [/^\W*(?:i|we) print\b/i, 'own-print-shop'], [/\b(build|building|redo|gut|remodel\w*|renovat\w*)\b.*\b(house|home|kitchen|basement|attic|bathroom|extension|apartment|office)s?\b/i, 'construction'], [/\bsell(ing)? (houses|homes|property|properties)\b/i, 'real-estate'], [/\b(own|rent|manag)\w*\b.*\b(buildings?|apartments?|houses|units)\b/i, 'property-management'], [/\bsell\w*\b.*\b(online|amazon|internet)\b/i, 'e-commerce'], [/\b(fix|repair)(ing)? (cars|trucks|vans)\b/i, 'auto-repair'],
  // said by what comes in and goes out, and nobody names the trade
  [/\b(?:do|does|doing) (?:\w+ )?(?:nails|lashes|eyebrows|make-?up|facials|hair)\b/i, 'salon-spa'], [/\b(?:do|does|doing|bring|file|prepare) (?:\w+ ){0,3}(?:taxes|tax returns|the books|payroll|bookkeeping)\b/i, 'accounting'], [/\b(?:place|send|supply|provide|staff)\b.*\b(?:nurses|aides|therapists|temps|workers|home attendants)\b.*\b(?:in|to|for)\b/i, 'staffing'],
  [/\b(?:fly|send|book|bring)\w*\b.*\b(?:tickets?|hotels?|flights?|vacations?|cruises?)\b/i, 'travel-agency'], [/\bbuy (?:houses|buildings|properties)\b.*\brent\b/i, 'property-management'], [/^(?:amazon|ebay|online store|i'?m on amazon)$/i, 'e-commerce'], [/\b(?:give out|pack|distribute) (?:\w+ )?(?:food packages|food boxes|packages for (?:families|yom ?tov))\b|\b(?:chesed|gemach|tzedakah|food pantry)\b/i, 'nonprofit']];
/** One word that's a whole business when nothing else stands with it: "cleaning" is offices, but car cleaning isn't. */
const ALONE: [RegExp, string][] = [[/^(?:(?:i|we|he|she|my|our|it'?s|have|has|own|run|do|does|a|an|the|in|small|commercial|husband|wife|and|i'?m|just|only)\s+)*cleaning(?:\s+(?:compan(?:y|ies)|services?|business|crews?|work|for|offices?))*[.!]?$/i, 'own-office-cleaning']];
/** The big ones, said the way they say it (Chaim, Dec 27: "most of our businesses are real businesses, not plain bakeries"). Behind everything else, so a paper goods wholesaler stays what he is. The first one that's there counts. */
const BIG: [RegExp, string[]][] = [[/\b(?:real estate |property )?develop(?:er|ers|ment|ments)\b(?<!(?:software|web|app|website|game|business) develop\w*)/i, ['own-developer', 'construction']], [/\b(?:wholesal\w*|distribut(?:or|ors|ion|ing)|importers?|imports?)\b/i, ['own-wholesale', 'own-wholesaler', 'own-paper-goods']], [/\b(?:lend(?:er|ers|ing)|hard money|private loans)\b/i, ['mortgage']], [/\b(?:logistics|freight|shipping company)\b/i, ['own-trucking']], [/\b(?:nursing homes?|assisted living|rehab(?: centers?)?)\b/i, ['own-nursing-home', 'own-home-care']], [/\b(?:manufactur\w*|factor(?:y|ies))\b/i, ['own-manufacturer', 'own-factory']], [/\bstores\b|\bretail(?:er|ers)?\b/i, ['retail']]];
/** "Four furniture stores" is the furniture store, four times. */
const one = (w: string) => w.replace(/\b(?:a )?(?:chain|group|bunch|couple|few) of\b/i, 'a').replace(/\b(store|shop|market|supermarket|warehouse|showroom|dealership|office|center|company|restaurant|station|laundromat|home|school|clinic|practice|salon|gym|hotel)s\b/gi, '$1').replace(/\bcompanies\b/gi, 'company').replace(/\bagencies\b/gi, 'agency').replace(/\bbakeries\b/gi, 'bakery').replace(/\bpharmacies\b/gi, 'pharmacy');
/** His trade comes first in what he says, his people after it. Only when it's sure (data/industries/hears.ts), garage doors are no car shop. */
/** "Six furniture stores and one warehouse": what he names first is what he is. */ const headOf = (w: string) => { const h = w.split(/\s+(?:and|with|plus)\s+|[,;.]/)[0].trim(); return h !== w.trim() && /\bstores?\b|\bshops?\b/i.test(h) && !/\b(?:online|web)\b/i.test(h) ? madeBy(one(h))?.industry ?? findIndustry(one(h)) : undefined; };
/** He sends people to work somewhere: whatever they are, bookkeepers or nurses, his business is the sending. */ const PLACES = /^\W*(?:(?:so|well|yeah) )?(?:i|we) (?:place|staff|send out|find jobs for|recruit)\b (?!an? order|orders|ads?\b).*\b(?:people|workers|secretar\w+|bookkeepers|nurses|temps|staff|help|men|women|girls|guys|accountants|drivers)\b(?!.*\bclean)/i;
const FIRST: [RegExp, string][] = [[/^\W*(?:(?:so|well|yeah) )?(?:i|we)(?:'m|'re| am| are)? (?:an? )?(?:real estate |property )?developers?\b|\b(?:i|we) build (?!\w+ for\b)(?:\w+ ){0,2}(?:buildings?|houses|homes|apartments|townhouses|developments)\b/i, 'construction'], [/^\W*(?:(?:so|well|yeah) )?(?:i|we) (?:send out|place|staff|have) .*\b(?:aides|home attendants|caregivers)\b/i, 'own-home-care'], [PLACES, 'staffing'], [/^\W*(?:i|we) (?:manage|own|rent out|run) .*\b(?:apartments|units|buildings|doors)\b/i, 'property-management'], [/\b(?:plumbing|electric(?:al)?|building|roofing|heating|lumber|hvac) (?:supply|supplies|supplier)\b/i, 'own-building-supplies']];
export const tradeOf = (said: string) => { const own = ownOf(said), words = tradeWords(said, own); if (own && !words) return undefined; const x = shelf_(FIRST.find(([r]) => r.test(said))?.[1]) ?? headOf(words) ?? findIndustry(words) ?? madeBy(words)?.industry ?? (askIndustry(words) ? undefined : shelf_(DOES.find(([r]) => r.test(words))?.[1]) ?? madeOf(ALONE.find(([r]) => r.test(words.trim()))?.[1])?.industry) ?? (one(words) !== words ? findIndustry(one(words)) ?? madeBy(one(words))?.industry : undefined) ?? big(words) ?? firstPart(words); return x?.key === 'construction' && /\b(just me|only me|by myself|on my own|one man|alone)\b/i.test(words) ? INDUSTRIES.find((y) => y.key === 'solo-contractor') ?? x : x; };
/** "A cleaning company, eighty cleaners": what he is comes first, the count behind it. */ const firstPart = (w: string): ReturnType<typeof shelf_> => { const h = w.split(/[,;]|\. /)[0].trim(); return h && h !== w.trim() ? tradeOf(h) : undefined; };
const shelf_ = (k?: string) => (k ? INDUSTRIES.find((y) => y.key === k) ?? madeOf(k)?.industry : undefined);
const big = (w: string) => { for (const k of BIG.find(([r]) => r.test(w))?.[1] ?? []) { const x = INDUSTRIES.find((y) => y.key === k) ?? madeOf(k)?.industry; if (x) return x; } return undefined; };
/** It could be one of the 16, and it could be something else: this settles it. "Wigs, or haircuts?" */
export const tradeAsk = (words: string) => (tradeOf(words) ? undefined : askIndustry(words));
export const openTrade = (words: string, name = '') => { const x = openIndustry(words, name ? { name } : {}); if (x && madeOf(x.key)) goOnFitting(x.key, name || door.name(x.key)); return x; };
/** A business nobody prepared, out of his own words (lane 12). It stands there at once, and the AI makes it better while the talk goes on. Without the AI the closest one from the shelf is better than a thin one. */
export const tradeFrom = (said: string) => { const words = tradeWords(said) || said; return tradeOf(said) ?? ((!Brain.ready() && likely(words)) || madeFrom(words)).industry; };
/**
 * His own name or his link in what he said ("monseyglass.com", "it's called Blue Moon"): it stands over the door from now on. `open`: his trade, when it stands there already, then
 * the name goes on right away and nothing else changes. Nobody is asked about him and no page is opened, it's all in the words. `does` empty: he still has to say what he does.
 */
export function signs(said: string, open = ''): Own | undefined {
  const own = ownOf(said); if (!own) return undefined; const x = tradeOf(said), mine = !!open && (!x || x.key === open), here = mine && nowIndustry()?.key === open; door.put(own.name, mine ? open : x?.key ?? ''); if (here) useStore.getState().setAccount({ name: own.name }); return { ...own, does: tradeWords(said, own) };
}
/** Does he say what he does? For whoever just asked him: "I tune pianos", "ice cream truck", but not "what do you mean?", "I don't know", "show me". */
export const saysBusiness = (words: string) => { const own = ownOf(words); if (own) return !!tradeWords(words, own); const t = words.trim().toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' '), n = t.split(' ').length; return n < 40 && !/\?\s*$/.test(words) && !NOTHING.test(t) && !hangs(words) && (!vague(words) || !!tradeOf(words)) && (/\b(i|we|my (husband|wife|father|brother|son))( \w+){0,2} (do|does|has|sell|fix|make|have|own|run|rent|teach|clean|build|install|deliver|drive|import|design|print|repair|train|bake|cook|write|buy|ship|help|work|tune|grow|lease|polish|check|raise|supply|manufacture|plan|organize|manage|supply|import|breed|paint|cut|sew|take|bring|move|pack|collect|restore|publish|record|translate|train)(s|es)?\b|\b(business|company|store|shop|office|agency|service|broker)\b|\bi'?m (a|an|in|the)\b/.test(t) || (n < 6 && /[a-z]{4,}/.test(t))); };
const NOTHING = /\b(?:my|our) (?:business|company|store|office|shop) (?:is|was|went|got|has been|gets) (?!(?:an?|in|called|named|the|about|for)\b)\w+|^(yes|yeah|no|nah|ok|okay|sure|hello|hi|hey|what|why|how|who|where|when|wait|stop|nothing|none|show|tell|let|can|could|do you|are you|is (it|this|that)|give|go|next|more|please|thanks?|thank you|maybe|i (don'?t|want|need|like|think|know|just want|would|can|can'?t|see|love|hate|am just)|i'?m (just|only|not|here|looking|good|fine|walking)|just looking|not (now|really)|nobody|somebody|something|different|other|all|both|one)\b/;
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
export function tradeNow(/** he leads and nothing is offered: then the offers are only in the way */ led = false): string {
  const x = nowIndustry(); if (!x) return ''; const o = orders();
  return [...(led ? [`HIS TRADE: ${x.label}`] : [`HIS TRADE: ${x.label}. What the voice may have offered, and what to do then:`, ...x.offers.map((f) => `- "${f.say}" ${f.does} Page: ${f.opens === 'special' ? '/special' : f.opens}`)]), `The quiet one: ${x.quiet.facts}`, `The argument: ${x.argument.facts} Proof: ${x.argument.proof}`, ...sticksOut().map((f) => `Doesn't go together right now: ${f}`), ...(o.length ? [`Orders with people on them: ${o.map((r) => `${r.no}, ${r.client}, ${r.when}, has ${r.has} of ${r.asks} (${r.names.join(', ')})`).join('; ')}`] : [])].join('\n');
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
