/**
 * What he does, out of his own sentence, for a business nobody prepared: the verb, the thing, and what it's called on a button. "I fix espresso machines" is a repair, the thing is
 * espresso machines, and the button says "Espresso machine repair". "I have a cheese factory" sells cheese. "I'm a court reporter" is a person: he sells hours, not court reporters.
 */
export type Verb = 'fix' | 'clean' | 'make' | 'sell' | 'rent' | 'put in' | 'teach' | 'bring' | 'test' | 'write' | 'buy' | 'wrap' | 'person' | 'do';
export interface Said { verb: Verb; thing: string; /** On the button. */ trade: string }

const up = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const VERBS: [Verb, RegExp][] = [
  ['fix', /^(?:fix|repair|service|restore|refinish|rebuild|sharpen|tune|calibrate|refurbish)(?:s|es|ing)?\b(?: up)?/i], ['clean', /^(?:clean|wash|polish|steam|sanitize|disinfect|power ?wash)(?:s|es|ing)?\b(?: out| up)?/i], ['rent', /^(?:rent(?: out)?|lease(?: out)?|hire out|lend(?: out)?)(?:s|ing)?\b(?: out)?/i],
  ['put in', /^(?:install|put in|put up|put down|set up|lay|hang|mount|dig|drill)(?:s|ing)?\b/i], ['teach', /^(?:teach|train|coach|tutor)(?:es|s|ing)?\b/i], ['bring', /^(?:deliver|bring|transport|ship|haul|move|carry)(?:s|ing)?\b/i], ['test', /^(?:test|check|inspect|measure)(?:s|ing)?\b/i], ['write', /^(?:write|draft|edit|translate|proofread|program)(?:s|ing)?\b/i],
  ['buy', /^(?:buy(?! and sell)|collect|pick up)(?:s|ing)?\b/i], ['wrap', /^(?:wrap|paint|print on|embroider|engrave|decorate|pack)(?:s|ing)?\b/i], ['sell', /^(?:buy and sell|sell|supply|distribute|import|export|stock|store|offer|market|raise|grow|breed)(?:s|es|ing)?\b/i], ['make', /^(?:make|build|manufacture|produce|design|print|bake|cook|sew|craft|frame|create|assemble|cater|roast|bottle|publish|knit|weave|cut|mold|press)(?:s|es|ing|d)?\b/i], ['do', /^(?:do|does|doing|run|running|operate|manage|handle|offer|organi[sz]e|plan)(?:s|ing)?\b/i],
];
/** Who does it, not what is done. */
const PERSON = /\b(?:\w+(?:er|or|ist|yst|ian|ant|man|woman|grapher|maid|dj)|mohel|badchan|shadchan|sofer|cook|chef|notary|architect|judge|coach|nurse|aide|tutor|mc)s?$/i, NOPERSON = /\b(?:computer|printer|water|paper|flower|cover|poster|sticker|corner|dumpster|trailer|generator|elevator|door|floor|letter|silver|leather|copper|timber|lumber|butter|motor|tractor|scooter|container|charger|filter|freezer|cooler|heater|boiler|color|mirror|plant|restaurant|toner|summer|winter|center|order|folder|banner|shower|trouser|number|power|laser|rubber|tower|liner|speaker|scanner|copier|air ?conditioner|dryer|washer|human|german)s?$/i;
/** Where he does it isn't the thing: a cheese factory sells cheese. */
const GOODS = /\s+(?:factory|factories|plant|warehouse|wholesaler|wholesale|manufacturer|manufacturing|distributor|distribution|importer|maker|makers|store|stores|shop|shops|stand|farm|farms|outlet|showroom|market|supplier|dealer|dealership|gemach)$/i, PLACE = /\s+(?:company|companies|co|business|businesses|service|services|agency|office|firm|operation|outfit|industry|trade)$/i;
const MANY = /\b(?:egg|diamond|hat|shoe|toy|book|flower|uniform|tire|candle|shirt|pillow|wig|tie|bag|box|rug|carpet|window|door|truck|car|suit|dress|gift|gown|battery|phone|computer|bike|lamp|sign|label|basket|cake|salad|frame|mattress|stroller|machine|tool|part)$/i;
/** "elevator repair", "propane delivery": the noun says what the verb would. */
const NOUN: [Verb, RegExp][] = [['fix', /\s+(?:repairs?|repairing|restorations?)$/i], ['clean', /\s+(?:cleaning|cleanings|washing)$/i], ['rent', /\s+rentals?$/i], ['put in', /\s+(?:installations?|installing)$/i], ['bring', /\s+(?:deliver(?:y|ies)|delivering)$/i], ['test', /(?<!background)\s+(?:testing|tests|inspections?|checks)$/i], ['teach', /\s+(?:lessons|classes|training)$/i], ['sell', /(?<!estate|garage|tag)\s+sales$/i]];

/** One of them: "knives" is a knife. */
export const single = (s: string): string => s.replace(/(\w+)$/, (w) => (/^(glasses|clothes|scissors|pants|news|series|gas|bus|sales|goods|matches)$/i.test(w) || /ss$/i.test(w) ? w : /(kni|li|wi|shel|lea|hal|wol)ves$/i.test(w) ? w.replace(/ives$/i, 'ife').replace(/ves$/i, 'f') : /ies$/i.test(w) && w.length > 4 ? w.replace(/ies$/i, 'y') : /(x|ch|sh|ss|zz)es$/i.test(w) ? w.slice(0, -2) : /[^aiou]s$/i.test(w) || /[aeo]es$/i.test(w) || /[aeiou]{1}s$/i.test(w) ? w.slice(0, -1) : w));

export function hear(said: string): Said {
  let t = said.replace(/[.!?].*$/s, '').replace(/[’]/g, "'").replace(/\s+/g, ' ').trim();
  t = t.replace(/^(?:(?:hi|hey|well|so|um|uh|yeah|ok(?:ay)?|now|listen)[, ]+)*/i, '').replace(/^(?:ich |mir )?(?:verkoif|hob a gesheft (?:fun|mit)|farkoif) /i, 'sell ').replace(/^(?:ich |mir )?mach /i, 'make ').replace(/^(?:ich |mir )?hob a /i, 'have a ');
  t = t.replace(/^(?:me and my \w+|my (?:wife|husband|father|mother|brother|sister|son|daughter|father[- ]in[- ]law|brother[- ]in[- ]law|family|company|business)(?: and (?:i|me))?|i|we|he|she|they|my|our)\b(?!')\s*(?:mostly|mainly|basically|just|also|only|currently)?\s*/i, '');
  const is = t.match(/^(?:(?:i|we|he|she|they)'?(?:m|re|s)|am|are|is)\s+(?:actually |basically )?(?:(?:a|an|the)\s+)?(.+)$/i), owns = /^(?:have|has|own|owns|got|started|opened|be)\b/i.test(t);
  t = (is ? is[1] : t).replace(/^(?:have|has|own|owns|got|started|opened|work (?:in|with|as)|be|in the business of|in)\s+/i, '').replace(/^(?:(?:a|an|the|my|our|some|small|little|own|new|big|family|owner of|company (?:for|that does)|business (?:for|that does)|store (?:for|that sells)|shop (?:for|that does))\s+)*/i, '');
  t = t.replace(/^(?:(?:\d+|one|two|three|four|five|six|seven|ten|a few|several|couple of) )/i, '').replace(/^(?:fleet|chain|line|network|group|team|couple|bunch) of\s+/i, '');
  let verb: Verb = is && !/^in\b/i.test(is[1]) && !/ing\b/i.test(t.split(' ')[0]) ? 'person' : 'do'; const rest = (re: RegExp) => re.test(t) && /^[a-z0-9]/i.test(t.replace(re, '').trim()) && !/^(?:and|or|shop|store|business|company|for|to|at|by)\b/i.test(t.replace(re, '').trim()), v = VERBS.find(([, re]) => rest(re)); if (v) { verb = v[0]; t = t.replace(v[1], '').trim(); if (v[0] === 'do') { const w = VERBS.find(([k, re]) => k !== 'do' && /ing$/i.test(t.split(' ')[0]) && re.test(t) && t.replace(re, '').trim()); if (w) { verb = w[0]; t = t.replace(w[1], '').trim(); } } }
  // "raise chickens and sell the eggs": the eggs; "collect old clothes and sell them": the old clothes
  const sells = t.match(/^(.+?) (?:and|then) sell(?:ing|s)? (?:the |our |my )?(.+)$/i); if (sells) { verb = 'sell'; t = /^(?:them|it|those)\b/i.test(sells[2]) ? sells[1] : sells[2]; }
  t = t.replace(/^(?:(?:a|an|the|my|our|some|small|little|own|all kinds of|all sorts of|all types of|any kind of|different|people(?:'s)?|out)\s+)+/i, '');
  // for whom, where and with what isn't the thing
  const cut = t.replace(/^(\w.{2,}?),? (?:for|to|at|from|with|by|in|on|around|near|under|over|through|so|that|which|who|because|since|out of|all over|how to|before|after|during|every|when|where)\b.*$/i, '$1').replace(/^(\w.{2,}?) only\b.*$/i, '$1').replace(/,.*$/, '').replace(/\s+(?:for a living|around here|locally|online|overseas|abroad|together|myself|ourselves)$/i, '').trim(); if (cut.length > 2) t = cut;
  if (verb === 'teach' && /\bto (?:drive|play|fly|ride|speak|read|write|cook|sew|swim|draw|paint|bake) (\w+(?: \w+)?)/i.test(said)) t = said.replace(/^.*\bto (drive|play|fly|ride|speak|read|write|cook|sew|swim|draw|paint|bake) (\w+(?: \w+)?).*$/i, (_, a, b) => (/play|speak/i.test(a) ? b : `${single(b)} ${a.replace(/e$/i, '')}ing`)); const teach = verb === 'teach' && /^(?:people|kids|children|boys|girls|adults|men|women|teenagers)$/i.test(t) ? said.match(/\b(?:to|how to|in)\s+(\w+(?: \w+){0,2})/i)?.[1] : undefined; if (teach) t = teach;
  const back = NOUN.find(([, re]) => re.test(` ${t}`) && t.split(' ').length > 1); if (back && (verb === 'do' || verb === 'sell')) { verb = back[0]; t = t.replace(back[1], ''); }
  let place = false; for (let i = 0; i < 3 && t.split(' ').length > 1; i++) { if (GOODS.test(` ${t}`)) { place = true; t = t.replace(GOODS, '').trim(); } else if (PLACE.test(` ${t}`)) t = t.replace(PLACE, '').trim(); else break; } if (/\bsuppl(?:y|ies)$/i.test(t)) place = true; t = t.replace(/^wholesale\s+/i, () => { place = true; return ''; }).replace(/\s+(?:and|or|of)$/i, ''); if (verb === 'do' && /\bbusiness\b/i.test(said) && MANY.test(t)) place = true;
  if (!back) { const b2 = NOUN.find(([, re]) => re.test(` ${t}`) && t.split(' ').length > 1); if (b2 && verb === 'do') { verb = b2[0]; t = t.replace(b2[1], ''); } }
  if (verb === 'do' && PERSON.test(t) && !NOPERSON.test(t) && (is || !owns) && !place) verb = 'person'; if (verb === 'person' && (place || NOPERSON.test(t))) verb = 'do'; if (verb === 'do' && place) verb = 'sell';
  let thing = t.split(' ').slice(0, 5).join(' ').replace(/\s+(?:and|or|of|the|a)$/i, '') || 'work'; if (verb === 'sell' && MANY.test(thing)) thing = /(x|ss|ch|sh)$/i.test(thing) ? `${thing}es` : /[^aeiou]y$/i.test(thing) ? thing.replace(/y$/i, 'ies') : `${thing}s`;
  const one = /\band\b/.test(thing) ? thing : single(thing), name = up(verb === 'fix' ? (/\bsharpen/i.test(said) ? `${one} sharpening` : /\btun(?:e|ing)\b/i.test(said) ? `${one} tuning` : `${one} repair`) : verb === 'clean' ? (/polish/i.test(said) ? `${one} polishing` : /\bwash/i.test(said) ? `${one} washing` : `${one} cleaning`) : verb === 'rent' ? `${one} rental` : verb === 'put in' ? thing : verb === 'teach' ? `${one} lessons` : verb === 'bring' ? `${one} delivery` : verb === 'test' ? `${one} testing` : verb === 'write' ? (/translat/i.test(said) ? `${one} translation` : thing) : verb === 'buy' ? thing : verb === 'wrap' ? (/wrap/i.test(said) ? `${one} wrapping` : /paint/i.test(said) ? `${one} painting` : thing) : thing);
  return { verb, thing: /^[A-Z][a-z']/.test(thing) && !/^(?:DJ|TV|LED|VoIP)/.test(thing) ? thing[0].toLowerCase() + thing.slice(1) : thing, trade: name.length > 34 ? up(thing).slice(0, 34) : name };
}

/** He said that he has something, and not what: "I have a business", "we do all kinds of things". Nothing opens on that, she asks what it is. */
const VAGUE = /^(?:(?:own|good|big|small|family|new|nice|local|private|lot of|few|two|three|four|five|other|different)\s+)*(?:business(?:es)?|company|companies|firm|office|stuff|things?|something|anything|everything|nothing|work|jobs?|services?|start-?\s?up|owner|business\s?(?:man|woman|owner)|boss|manager|ceo|president|partner|entrepreneur|self[- ]employed|sales|wholesale|products?|customers?|people|money|deals?|two|three|do|does|sell|make|fix|run|have|own|a lot|lot)$/i;
export const vague = (said: string): boolean => VAGUE.test(hear(said).thing.trim());

/** How big it is, so that a forklift doesn't cost forty-eight dollars. */
const SIZE: [0 | 1 | 2 | 4, RegExp][] = [
  [4, /\b(?:forklift|truck|car|van|vehicle|boat|tractor|building|house|home|kitchen|roof|generator|elevator|pool|trailer|bus|buse|plane|land|machinery|excavator|crane|boiler|deck|addition|extension|villa|bungalow|colony|apartment|well|ambulance)s?$/i],
  [0, /\b(?:label|bag|pen|pencil|candle|egg|card|button|sticker|cookie|cup|newspaper|key|snack|candy|chocolate|juice|soda|bread|challah|bagel|cake|donut|spice|tea|cheese|milk|fish|meat|fruit|vegetable|pickle|herring|kugel|salad|sock|tight|napkin|tape|box|boxe|flyer|magnet|balloon|vitamin|soap|ice cream|popcorn|nut|oil|honey|water|coffee|kippah|yarmulke|tag|bottle|screw|battery|batterie|gravel|topsoil|salt|matzah?|esrog|flag|toy|book)s?\b/i],
  [2, /\b(?:machine|bed|mattresse?|piano|furniture|sukkahs?|door|window|tank|hearing aid|couche?|sofa|table|cabinet|closet|fridge|refrigerator|oven|freezer|floor|fence|awning|sign|scaffolding|copier|safe|playground|stroller|bench|shul|shtreimel|sefer torah|chandelier|curtain|software|website|app|equipment|motor|engine|solar|server|kiosk|counter|beam|steel|organ|alarm|starter|playset|elevator)s?$/i],
];
export const sizeOf = (thing: string): 0 | 1 | 2 | 4 => { const heads = thing.split(/\s+and\s+|,\s*/); return SIZE.find(([n, re]) => (n ? heads.some((x) => re.test(x.trim())) : re.test(thing)))?.[0] ?? 1; };
/** A price for that size, round the way people write prices. */
export const priced = (n: number, by: number): number => { const v = n * by; return v < 1 ? 1 : v < 12 ? Math.round(v) : v < 100 ? Math.round(v / 5) * 5 : v < 1000 ? Math.round(v / 10) * 10 : v < 10_000 ? Math.round(v / 50) * 50 : Math.round(v / 500) * 500; };

/** What a person does, as work: a court reporter does court reporting. */
export const doing = (who: string): string => { const l = who.toLowerCase(); return /investigator$/.test(l) ? l.replace(/or$/, 'ions') : /analyst$/.test(l) ? l.replace(/yst$/, 'ysis') : /grapher$/.test(l) ? l.replace(/er$/, 'y') : /(?:er|or)$/.test(l) && l.length > 5 ? l.replace(/(?:er|or)$/, 'ing').replace(/([bdgmnprt])\1ing$/, '$1$1ing') : /ant$/.test(l) ? l.replace(/ant$/, 'ing') : /therapist$/.test(l) ? l.replace(/ist$/, 'y') : /ist$/.test(l) ? `a ${l}` : `a ${l}`; };
const title = (t: string) => t.split(' ').map((x, i) => (i && /^(and|of|the|for|in)$/i.test(x) ? x.toLowerCase() : up(x))).join(' '), hash = (t: string) => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
/** A name over the door until he says his own. */
export function nameFor(h: Said, kind: string): string {
  const short = h.thing.split(' ').length > 3 || /\band\b/.test(h.thing) ? h.thing.replace(/^.*\band\b /, '').split(' ').slice(-2).join(' ') : h.thing, T = title(h.verb === 'person' ? doing(h.thing).replace(/^a /, '') : /^(sell|make|buy|do|put in|wrap)$/.test(h.verb) ? short : h.trade), i = hash(h.trade) % 3;
  const n = (kind === 'shop' || kind === 'online' ? [`${T} on Main`, `Route 59 ${T}`, `Hillside ${T}`] : kind === 'out' ? [`Valley ${T}`, `North Side ${T}`, `Hudson ${T}`] : [`${T} on Main`, `Hillside ${T}`, `Ridge Road ${T}`])[i];
  return n.length < 31 ? n : T.length < 31 ? T : title(h.thing.split(' ').slice(-2).join(' ')).slice(0, 30).trim();
}
