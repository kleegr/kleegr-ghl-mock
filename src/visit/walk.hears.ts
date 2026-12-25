/** The places of the walk (walk.ts), and the words he has for them. Only words in here, so that a check can read it without the page. */
export type Place = 'own' | 'paper' | 'work' | 'day' | 'talk' | 'bill' | 'owe' | 'price' | 'people' | 'forgot' | 'night' | 'stars' | 'week' | 'site' | 'team';

/** "Scheduling, invoicing, billing": which places he names, in his order. */
const HEARS: [Place, RegExp][] = [
  ['day', /\b(schedul\w*|calendars?|appointments?|dispatch\w*|booking|bookings|showings|deliver(?:y|ies)|reservations?|who goes where|the day)\b/gi], ['price', /\b(estimat\w*|quot(?:e|es|ing)|proposals?|pricing jobs)\b/gi], ['bill', /\b(invoic\w*|bill(?:s|ing)?|payments?|get(?:ting)? paid|charg\w+)\b/gi],
  ['owe', /\b(owes?|owing|collect\w*|chas\w+|late pay\w*|who (?:didn'?t|hasn'?t) pa(?:y|id))\b/gi], ['talk', /\b(text(?:s|ing)?|messag\w*|whats ?app|emails?|communicat\w*|inbox|chats?)\b/gi], ['night', /\b(phones?|calls?|answering|voicemails?|missed)\b/gi],
  ['forgot', /\b(automat\w*|follow(?:ing)?[ -]?ups?|reminders?|by itself|workflows?)\b/gi], ['people', /\b(customers?|clients?|contacts?|crm|patients|members|tenants)\b/gi], ['stars', /\b(reviews?|google|reputation|stars)\b/gi], ['week', /\b(reports?|numbers|dashboard|statistics|analytics|profits?)\b/gi],
  ['paper', /\b(contracts?|agreements?|documents?|paperwork|signatures?|signing|e-?sign\w*|waivers?)\b/gi],
  ['site', /\b(web ?sites?|landing pages?|forms?|funnels?)\b/gi], ['team', /\b(staff|employees|team|workers|my guys|crew)\b/gi], ['work', /\b(jobs?|projects?|leads?|intakes?|prospects?|cases|matters|pipelines?|boards?|orders|track(?:ing)?|organiz\w+|everything i do)\b/gi],
];
export function places(words: string): Place[] { const w = words.replace(/[’`]/g, "'").replace(/\b(?:customers?|clients?|people|tenants|patients|members|everybody) (?=who (?:still )?(?:owes?|didn'?t pay|hasn'?t paid|haven'?t paid))/gi, ''); return HEARS.flatMap(([k, r]) => { r.lastIndex = 0; const m = r.exec(w); return m ? [{ k, i: m.index }] : []; }).sort((a, b) => a.i - b.i).flatMap((x) => (x.k === 'bill' && /\binvoic/i.test(w) && /\bbill(?:s|ing)?\b/i.test(w) && !/\bow(?:e|es|ing)\b/i.test(w) ? ['bill', 'owe'] as Place[] : [x.k])); /* "invoicing, billing" are two for him: the bill goes out, and who still owes */ }

/** The words themselves that name a place. */
places.words = (t: string): string[] => HEARS.flatMap(([, r]) => { r.lastIndex = 0; return t.match(r) ?? []; }).sort((a, b) => b.length - a.length);
