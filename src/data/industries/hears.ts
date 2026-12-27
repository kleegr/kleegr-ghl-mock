/**
 * What he does, in his own words, and which of the 16 that is. A word of a trade counts only when it's the thing itself: garage doors are no car shop, a pool
 * repair is no handyman, a school bus no car service (COVERAGE.md, A1). Three answers: that's the one · it isn't sure, so he's asked · none of them, then the AI
 * makes his business out of his own words. `node scripts/check-hears.mjs` tries them all.
 */
export interface Words {
  /** That's it, whatever stands in front: immigration lawyer, sushi restaurant. */
  strong: string;
  /** That's it, when nothing strange stands in front. Otherwise he's asked. */
  mid?: string;
  /** Words many trades have: with somebody else's word in front they don't count at all. */
  wide?: string;
  /** What may stand behind it: wig repair, drain cleaning. */
  after?: string;
}
const HEARS: Record<string, Words> = {
  staffing: { strong: 'security guards|security guard company|guard company|guard agency|guards|staffing|staffing agency|temp agency|employment agency|recruiting agency|nurses agency|nursing agency|day labor|send out workers|sends out workers|send workers|placement agency', mid: 'temps|temp workers|recruiting|recruiter', wide: 'workers|placement', after: 'agency' },
  construction: { strong: 'construction management|construction manager|construction managers|construction company|general contractor|general contracting|building company|building contractor|home improvement|home improvements|remodeling|remodel|renovation|renovations|kitchens and bathrooms|kitchens and basements|basements and kitchens|kitchens and baths|bathrooms and kitchens|kitchen and bath', mid: 'construction|contractor|contractors|contracting', wide: 'builder|builders|basements|extensions|additions|attics', after: 'contractor|contractors' },
  'home-services': { strong: 'plumbing|plumber|plumbers|hvac|air conditioning|heating and cooling|plumbing and heating|heating and plumbing|heating and air|home services', mid: 'heating|cooling|boiler|boilers|furnace|furnaces|drain|drains|water heater|water heaters|ac', after: 'repair|repairs|cleaning|installation|installations|install|contractor|contractors|maintenance|technician' },
  electricians: { strong: 'electrician|electricians|electrical contractor|electrical contracting|electrical work|electrical company|electric contractor|electric company|ev chargers|car chargers', mid: 'electrical|electric work', wide: 'electric|wiring|generators', after: 'repair|repairs|installation|installations|contractor|contractors' },
  'solo-contractor': { strong: 'handyman|handy man|one man and a van|odd jobs|small jobs|small repairs|home repairs|house repairs', wide: 'repairs|fix things' },
  'property-management': { strong: 'property management|property manager|property managers|landlord|landlords|real estate management|building management|manage buildings|manage apartments|manage properties|rent out apartments|rent out houses|own buildings|rental buildings|rental apartments', mid: 'apartments|tenants', wide: 'buildings|rentals|rental|rent out' },
  insurance: { strong: 'insurance|insurance agency|insurance agent|insurance broker|insurance brokerage|insurance office', wide: 'policies|underwriting', after: 'agency|agencies|agent|agents|broker|brokers|brokerage' },
  accounting: { strong: 'accounting|accountant|accountants|cpa|cpa firm|bookkeeping|bookkeeper|bookkeepers|tax office|tax preparer|tax preparation|tax returns|tax firm|do taxes|do the books|do books|keep books', mid: 'taxes|tax services|tax work', after: 'firm' },
  'medical-dental': { strong: 'therapist group|therapists group|therapy agency|therapy group|therapists|early intervention|speech therapist|speech therapists|speech therapy|dentist|dentists|dental office|dental practice|dental clinic|orthodontist|oral surgeon|doctor|doctors|doctor s office|medical office|medical practice|medical clinic|medical center|health center|pediatrician|physical therapy|physical therapist|chiropractor|optometrist|eye doctor|urgent care|therapist|podiatrist|dermatologist|therapy', mid: 'dental|medical|clinic', wide: 'patients|practice', after: 'practice' },
  'real-estate': { strong: 'real estate syndicator|real estate syndication|syndicator|house flipper|flip houses|flipping houses|buy and flip|buy buildings|buy houses|buy apartment buildings|real estate agent|real estate agents|real estate broker|real estate brokers|real estate office|real estate agency|real estate brokerage|realtor|realtors|realty|buy and sell houses|houses for sale|sell houses|sell homes|selling houses|selling homes' },
  mortgage: { strong: 'mortgage|mortgages|mortgage broker|mortgage brokers|home loans|home loan|loans for houses|loan officer', mid: 'refinance|refinancing', after: 'broker|brokers|lender|lenders|loans|banker' },
  retail: { strong: 'clothing store|clothes store|childrens store|children s store|children s clothing|kids store|kids clothing|boutique|department store', wide: 'store|stores|shop|retail|clothing|clothes|shoes', after: 'store|stores|shop' },
  'e-commerce': { strong: 'online store|online stores|e commerce|ecommerce|web shop|webshop|online shop|shopify|shopify store|sell online|sells online|selling online|online sales|amazon seller|amazon store|sell on amazon|selling on amazon|online business', after: 'store' },
  'salon-spa': { strong: 'wig|wigs|wig salon|wig store|sheitel|sheitels|sheitel macher|shaitel|shaitels|wash and set', after: 'repair|repairs|salon|store|shop|styling|stylist|washing|cutting|macher|maker' },
  'auto-repair': { strong: 'auto repair|auto repairs|car repair|car repairs|truck repair|auto shop|car shop|body shop|auto body|auto body shop|tire shop|oil change|oil changes|fix cars|fixing cars|repair cars|car mechanic|auto mechanic|car garage|transmissions|transmission repair', mid: 'mechanic|mechanics|tires|brakes', after: 'shop|repair' },
  'law-firm': { strong: 'law firm|law office|law practice|lawyer|lawyers|attorney|attorneys', mid: 'law|legal|legal work', after: 'firm|office' },
  restaurant: { strong: 'restaurant|restaurants|cafe|coffee shop|pizza shop|pizza store|pizzeria|steakhouse|catering|caterer|caterers|party room|party hall|takeout', wide: 'pizza|grill|food|sushi', after: 'hall' },
};
/** Not sure, and one question settles it. The word alone, or with these in front. */
const ASKS: [words: RegExp, key: string, question: string][] = [
  [/^(hair |beauty )?salons?$|^hair(dresser|dressers| dresser)?$/, 'salon-spa', 'Wigs, or haircuts?'],
  [/^(used |new )?(cars?|autos?|automotive|trucks)( business| company)?$/, 'auto-repair', 'You fix them, or you sell them?'],
  [/^(auto |car )?garages?$/, 'auto-repair', 'Cars, or garage doors?'],
  [/^(\w+ )?real estate( investor| investors| investing| investments| business| company| developer)?$/, 'real-estate', 'You sell houses, or you rent them out?'],
  [/^\w+ (contractor|contractors|contracting)$/, 'construction', 'You do the whole house, or only one part of it?'],
  [/^(?:the )?houses$|^homes$/, 'real-estate', 'You build them, or you sell them?'],
  [/^(kitchen )?cabinets$/, 'construction', 'You put them in, or you sell them?'],
];
const set = (t: string) => new Set(t.split(/[|\s]+/).filter(Boolean));
/** Words that say nothing about the trade. */
const PLAIN = set('install i m re ve s d we my our it its is are am be a an the this that there do does doing have has had own owns owned run runs manage work works working as just only mostly mainly actually so um uh well yeah yes hi hello hey like kind sort of called name small big bigger little nice good new old local busy family general residential commercial private full licensed certified custom kosher professional independent all also some few couple one two three four five six ten of in business company kids kid children childrens men mens women womens ladies baby home house homes houses office offices apartment apartments city town sell sells selling make makes making open opened started regular real basic whole own');
/** What may always stand behind it. */
const AFTER = set('business businesses company companies co inc llc corp guy guys man men people person owner owners team here too also mostly mainly now etc stuff things work jobs job service services office offices s');
const CUT = /\b(for|in|at|to|near|from|with|who|that|which|where|because|since|by|until|under|around)\b.*$/;
const clean = (t: string) => t.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').replace(/\bput(s|ting)? (in|up)\b/g, 'install').trim();
/** "I'm in real estate" is what he does, "a store in Monsey" is where. */
const inIt = (t: string) => { const w = t.split(' '), i = w.indexOf('in'); return i > 0 && i < w.length - 1 && w.slice(0, i).every((x) => PLAIN.has(x)) ? w.slice(i + 1).join(' ') : t; };
const craft = ([key, w]: [string, Words]) => ({ key, after: set(w.after ?? ''), l: (['strong', 'mid', 'wide'] as const).flatMap((how) => (w[how] ?? '').split('|').filter(Boolean).map((x) => ({ how, x: x.split(' ') }))) });
const CRAFT = Object.entries(HEARS).map(craft);
/** A trade that brings its own words with it (kit.ts, `hears`). `first`: it wins when another one has the very same words, because it's the closer one: a toy store before a store. */
export function learn(key: string, w: Words & { ask?: [RegExp, string][] }, first = false) { if (CRAFT.some((c) => c.key === key)) return; CRAFT[first ? 'unshift' : 'push'](craft([key, w])); w.ask?.forEach(([re, q]) => ASKS.push([re, key, q])); }
type Found = { key: string; how: 'strong' | 'mid' | 'wide' | 'maybe'; n: number };
function look(t: string[], first: boolean): Found | undefined {
  let best: Found | undefined; const rank = { strong: 3, mid: 2, wide: 1, maybe: 0 };
  for (const c of CRAFT) for (const { how, x } of c.l) for (let i = 0; i + x.length <= t.length; i++) {
    if (!x.every((w, j) => t[i + j] === w) || (how === 'wide' && !first)) continue; let j = i + x.length; while (t[j] && c.after.has(t[j])) j++; if (t[j] && !AFTER.has(t[j])) continue;      // the word only says what kind of something else it is
    const odd = !!t[i - 1] && !PLAIN.has(t[i - 1]) && !/^\d+$/.test(t[i - 1]), is = how === 'strong' ? 'strong' : !odd ? how : how === 'mid' ? 'maybe' : undefined; if (!is) continue;
    const f: Found = { key: c.key, how: is, n: x.join(' ').length }; if (!best || rank[f.how] > rank[best.how] || (rank[f.how] === rank[best.how] && f.n > best.n)) best = f;
  }
  return best;
}
export interface Heard { /** One of the 16, for sure. */ key?: string; /** Not sure: which one it could be, and the question that settles it. */ ask?: { key: string; question: string } }
/** `label`: how the 16 are called, for the question. */
export function hears(said: string, label: (key: string) => string = (k) => k): Heard {
  const whole = clean(said).split(' ').filter(Boolean); if (!whole.length) return {};
  // words with an "and" or an "on" in them first, before the sentence is cut into pieces
  const full = look(whole, true); if (full?.how === 'strong' && CRAFT.find((c) => c.key === full.key)!.l.some((y) => y.x.some((w) => /^(and|on|for|out)$/.test(w)) && whole.join(' ').includes(y.x.join(' ')))) return { key: full.key };
  const parts = said.split(/[,.;:!?\n]+|\band\b|\bplus\b|\bbut\b|&/i).map((p) => inIt(clean(p)).replace(CUT, '').trim()).filter(Boolean); let ask: Heard['ask'];
  for (const [i, p] of parts.entries()) {
    const t = p.split(' '), f = look(t, i === 0); if (f && f.how !== 'maybe') return { key: f.key }; if (ask) continue;
    let k = 0; while (k < t.length - 1 && PLAIN.has(t[k]) && !/^(new|real)$/.test(t[k])) k++; const bare = t.slice(k).join(' '), q = ASKS.find(([re]) => re.test(bare)); if (q) ask = { key: q[1], question: q[2] }; else if (f) ask = { key: f.key, question: `Is that ${label(f.key).toLowerCase()}, or something of its own?` };
  }
  return ask ? { ask } : {};
}
