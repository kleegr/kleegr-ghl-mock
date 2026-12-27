/** The places of the walk (walk.ts), and the words he has for them. Only words in here, so that a check can read it without the page. */
export type Place = 'home' | 'own' | 'paper' | 'from' | 'more' | 'program' | 'work' | 'day' | 'talk' | 'bill' | 'owe' | 'price' | 'people' | 'forgot' | 'night' | 'stars' | 'week' | 'site' | 'team' | 'first' | 'helper' | 'time' | 'today' | 'hard' | 'solve' | 'tasks' | 'sick' | 'stand' | 'steps' | 'person' | 'found';

/** "Scheduling, invoicing, billing": which places he names, in his order. */
const HEARS: [Place, RegExp][] = [
  ['day', /\b(schedul\w*|calendars?|appointments?|dispatch\w*|booking|bookings|showings|deliver(?:y|ies)|reservations?|who goes where|the day)\b/gi], ['price', /\b(estimat\w*|quot(?:e|es|ing)|proposals?|pricing jobs)\b/gi], ['bill', /\b(invoic\w*|bill(?:s|ing)?|payments?|get(?:ting)? paid|charg\w+)\b/gi],
  ['owe', /\b(owes?|owing|collect\w*|chas\w+|late pay\w*|who (?:didn'?t|hasn'?t) pa(?:y|id))\b/gi], ['talk', /\b(text(?:s|ing)?|messag\w*|whats ?app|emails?|communicat\w*|inbox|chats?)\b/gi], ['night', /\b(phones?|calls?|answering|voicemails?|missed)\b/gi],
  ['forgot', /\b(automat\w*|follow(?:ing)?[ -]?ups?|reminders?|by itself|workflows?)\b/gi], ['people', /\b(customers?|clients?|contacts?|crm|patients|members|tenants)\b/gi], ['stars', /\b(reviews?|google|reputation|stars)\b/gi], ['week', /\b(reports?|numbers|statistics|analytics|profits?)\b/gi],
  ['paper', /\b(contracts?|agreements?|documents?|paperwork|signatures?|signing|e-?sign\w*|waivers?)\b/gi],
  ['helper', /\b(voice ?notes?|(?:own|personal|my|private) assistant)\b/gi],
  ['home', /\b(dashboards?|home ?page|start page|main page|overview)\b/gi], ['site', /\b(web ?sites?|landing pages?|forms?|funnels?)\b/gi], ['team', /\b(staff|employees|team|workers|my guys|crew)\b/gi], ['work', /\b(jobs?|projects?|leads?|intakes?|prospects?|cases|matters|pipelines?|boards?|orders|track(?:ing)?|organiz\w+|everything i do)\b/gi],
];
export function places(words: string): Place[] { const w = words.replace(/[’`]/g, "'").replace(/\b(?:customers?|clients?|people|tenants|patients|members|everybody) (?=who (?:still )?(?:owes?|didn'?t pay|hasn'?t paid|haven'?t paid))/gi, ''); return HEARS.flatMap(([k, r]) => { r.lastIndex = 0; const m = r.exec(w); return m ? [{ k, i: m.index }] : []; }).sort((a, b) => a.i - b.i).flatMap((x) => (x.k === 'bill' && /\binvoic/i.test(w) && /\bbill(?:s|ing)?\b/i.test(w) && !/\bow(?:e|es|ing)\b/i.test(w) ? ['bill', 'owe'] as Place[] : [x.k])); /* "invoicing, billing" are two for him: the bill goes out, and who still owes */ }

/** The patterns of these places, for the gate. */
places.of = (l: Place[]): RegExp[] => HEARS.filter(([k]) => l.includes(k) || (k === 'bill' && l.includes('owe'))).map(([, r]) => r);
/** The words themselves that name a place. */
places.words = (t: string): string[] => HEARS.flatMap(([, r]) => { r.lastIndex = 0; return t.match(r) ?? []; }).sort((a, b) => b.length - a.length);

/** Programs people work with, said any way. */
const KNOWN = /\b(quick ?books|encompass|calyx|lending ?pad|byte|xero|service ?titan|house ?call ?pro|jobber|build ?ertrend|co ?construct|app ?folio|build ?ium|yardi|sales ?force|hub ?spot|excel|google (?:calendar|sheets|drive)|outlook|zapier|shopify|woo ?commerce|clio|my ?case|dentrix|open ?dental|eagle ?soft|ezlynx|applied epic|hawksoft|mind ?body|stripe|square|clover|toast|mail ?chimp|monday|trello|asana|slack|whats ?app|facebook|instagram|zillow|zoho|drake|lacerte|pro ?series|ultra ?tax)\b/i;
/** What a question like that is made of, for the gate. */
export const CONNECTS = [KNOWN, /\b(?:integrat\w*|sync\w*|hook(?:ed)?|plug(?:s|ged)?|connect\w*|link(?:ed)?|works?|together|talks?|goes?|go|come|over|import|take|everything|system|software|program|crm|app|have|use|already|what about|how about|can|could|does|do|will|you guys|kleegr|my|also|with|it|this|that|online|desktop|account|books?|keep|still)\b/i];
/** "Can I connect it to my system?", "does it work with QuickBooks?": he wants to keep what he has. `name`: which one, when he says it. */
export function connects(said: string): { name?: string } | undefined {
  const w = said.replace(/[’`]/g, "'").trim(), name = w.match(KNOWN)?.[1]; if (w.split(/\s+/).length > 26) return undefined;
  if (/\b(?:integrat\w*|sync\w*|hook(?:ed)? (?:it )?up|plug(?:s|ged)? in(?:to)?)\b/i.test(w) || (/\b(?:connect\w*|link(?:ed)?|works? (?:together )?with|talks? to|go(?:es)? (?:together )?with|come over from|import from|take (?:it |everything )?over from)\b/i.test(w) && (name || /\b(?:system|software|program|crm|app|what (?:i|we) (?:have|use)|los)\b/i.test(w)))) return name ? { name } : {};
  return name && /^\W*(?:(?:i|we) (?:already )?(?:have|use|work with|got|am on|are on)|(?:and |but )?what about|how about|do(?:es)? (?:you|it) (?:have|do|take))\b/i.test(w) && w.split(/\s+/).length < 10 && !/^(?:whats ?app|excel|facebook|instagram)$/i.test(name) ? { name } : undefined;
}
