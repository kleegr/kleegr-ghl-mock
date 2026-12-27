/** AI Studio's builder: words → a page out of the account's own services, prices, hours and reviews, and words → a change on it. */
import { siteName } from '@/modules/sites/build/site';
import { useStore, type StoreState } from '@/store/useStore';
import type { ID, ListField, PageBlock, Product, SitePage } from '@/types';
import { num } from '@/assistant/num';
import { dayEnd, MIN, workday } from '@/data/hours';
import { readDay } from '@/assistant/time';
import { newRow } from '@/data/bits';
import { knownAs, newId } from '@/store/base';

type Block = Omit<PageBlock, 'id'>;
type Kind = PageBlock['kind'];
export const money = (n: number) => usd(n);
const Cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w), usd = (n: number) => '$' + n.toLocaleString('en-US', n % 1 ? { minimumFractionDigits: 2 } : undefined), clean = (w: string) => w.replace(/[’`]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
const list = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] ?? '');

// ── the words for the parts of a page ─────────────────────────────────────
const PARTS: [Kind, RegExp, string][] = [
  ['booking', /\b(book(?:ing|ings|s|ed)?|appointments?|pick (?:a|their|the|an) (?:time|hour|slot|day)|schedule|reserv\w+|calendar|times)\b/, 'the booking'],
  ['form', /\b(forms?|fill (?:it |this |something )?(?:in|out)|leave (?:their|a|his|her|your) (?:number|name|details|message|info)|(?:ask|asks|asking) (?:me )?for (?:a |the )?(?:price|quote)|get (?:a |the )?(?:price|quote)|quotes?|estimates?|sign ?ups?|register|registration)\b/, 'the form'],
  ['reviews', /\b(reviews?|testimonials?|stars|what (?:people|customers|they|clients) (?:say|think|write))\b/, 'the reviews'],
  ['hours', /\b(hours|when we(?:'re| are) open|opening times?)\b/, 'your hours'],
  ['services', /\b(services|price ?lists?|what we (?:do|sell|offer|have)|menu|products|catalog|list of (?:prices|services))\b/, 'your services'],
  ['photo', /\b(photos?|pictures?|images?|gallery)\b/, 'the picture'],
  ['button', /\bbuttons?\b/, 'the button'],
  ['foot', /\b(address|phone number|footer|contact (?:info|details))\b/, 'your address and phone'],
  ['text', /\b(texts?|paragraphs?|words|lines?|sentences?)\b/, 'the text'],
  ['top', /\b(titles?|top part|head(?:line|er|ing)?s?|name on top|big letters|whole top)\b/, 'the title'],
];
const COLORS: [RegExp, string, string][] = [
  [/\b(navy|dark blue)\b/, '#1d3a6e', 'Dark blue'], [/\b(light blue|sky)\b/, '#0e8bd0', 'Light blue'], [/\bblue\b/, '#155eef', 'Blue'], [/\bdark green\b/, '#0b5d3b', 'Dark green'], [/\bgreen\b/, '#12805c', 'Green'], [/\b(teal|turquoise)\b/, '#0e8a8a', 'Teal'],
  [/\b(maroon|burgundy|dark red|wine)\b/, '#7a1f35', 'Dark red'], [/\bred\b/, '#c8322b', 'Red'], [/\b(orange)\b/, '#d9600f', 'Orange'], [/\b(gold|golden)\b/, '#a67c1e', 'Gold'], [/\byellow\b/, '#f2c230', 'Yellow'], [/\b(purple|violet)\b/, '#6938ef', 'Purple'],
  [/\b(pink|rose)\b/, '#c2407a', 'Pink'], [/\bbrown\b/, '#7a4a24', 'Brown'], [/\b(gr[ae]y|silver)\b/, '#475467', 'Gray'], [/\bbeige|cream|sand\b/, '#a58a63', 'Sand'], [/\bblack\b/, '#101828', 'Black'],
];
export const colorIn = (w: string) => COLORS.find(([re]) => re.test(w));
const partsIn = (w: string) => PARTS.filter(([, re]) => re.test(w)).map(([k]) => k);

// ── a clock that runs out ─────────────────────────────────────────────────
export const CLOCK = /\bcount(?:ing)?[- ]?downs?\b|\b(?:ticking |running )clock\b|\bclock (?:that|which) (?:runs|counts|ticks)\b|\b(?:a|the|with) (?:clock|timer)\b/;
/** When it's over: the day he says, so many hours or days from now, tonight, or else four working days on. */
export function overAt(w: string): number {
  const n = w.match(/\b(\d{1,3}) ?(hours?|days?)\b(?! ?(?:a|per) )/); if (/\b(tonight|midnight|today)\b/.test(w)) { const d = new Date(); d.setHours(23, 59, 0, 0); return +d; } if (n) return Date.now() + Number(n[1]) * (n[2][0] === 'h' ? 36e5 : 864e5);
  const part = w.match(/\b(?:until|till|through|ends?|over|by|before|to)\b (?:on )?(.+)/)?.[1], d = readDay(part ?? w) ?? readDay(w); return dayEnd(d && +d > Date.now() ? +d : workday(4));
}
const clockRow = (name: string, color: string, w: string): Block => { const at = overAt(w), t = useStore.getState().addTo('timers', { name: name.slice(0, 40), ends: new Date(at).toISOString(), color, top: `Only until ${new Date(at).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`, after: 'It\'s over. Call us, there\'s always a next one.' }); return { kind: 'rows', rows: [newRow(1, [{ id: newId('bit'), kind: 'timer', of: t.id, align: 'center' }])] }; };
const hasClock = (b: PageBlock) => b.kind === 'rows' && (b.rows ?? []).some((r) => r.cols.flat().some((x) => x.kind === 'timer'));

const NUMWORD = '(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|and)\\b';
/** "199", "$1,200", "one ninety-nine", "forty dollars". Not "30 days", not "January 5". */
export function priceIn(w: string): number | undefined {
  let m = w.match(/\$\s?(\d[\d,]*(?:\.\d\d)?)/) ?? w.match(/\b(\d[\d,]*(?:\.\d\d)?)\s*(?:dollars?|bucks|a month|a piece|each|per )/); if (m) return Number(m[1].replace(/,/g, ''));
  m = w.match(new RegExp(`\\b((?:(?!and )${NUMWORD}[ -]?){1,6})(dollars?|bucks)?`)); if (m) { const t = m[1].trim().split(/[ -]/); if (m[2] || t.length > 1) { const n = num(m[1].replace(/-/g, ' ')); if (n && n >= 5) return n; } }
  for (const x of w.matchAll(/(\w+ )?\b(\d[\d,]*)(?:\.\d\d)?\b(?!\s*(?:%|percent|days?|hours?|hrs?|minutes?|min\b|weeks?|months?|years?|people|st\b|nd\b|rd\b|th\b|am\b|pm\b|o'?clock|\/|:|stars?|reviews?|\d))/g)) { const n = Number(x[2].replace(/,/g, '')); if (n >= 10 && !/^(january|february|march|april|may|june|july|august|september|october|november|december|until|till|page|top|by|before|after|instead|of|was|than|route|size) $/.test(x[1] ?? '')) return n; }
  return undefined;
}

const DULL = new Set('the a an and or for of our my your we on in at to with new one page special sale offer deal service services visit call first time all from it is up'.split(' '));
const stem = (w: string) => w.replace(/(ings?|ed|es|s)$/, ''), bits = (w: string) => w.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((x) => x.length > 2 && !DULL.has(x)).map(stem);
/** The services he means: "boiler special" is everything with a boiler, "boiler tune-up" only that one. */
export function servicesIn(words: string, products: Product[]): Product[] {
  const w = new Set(bits(words)), l = products.map((p) => { const b = bits(p.name); return { p, n: b.filter((x) => w.has(x)).length, all: b.length }; }).filter((x) => x.n); if (!l.length) return [];
  const top = Math.max(...l.map((x) => x.n)), best = l.filter((x) => x.n === top), whole = best.filter((x) => x.n === x.all); return (whole.length ? whole : best).map((x) => x.p);
}

// ── what a form asks ──────────────────────────────────────────────────────
const f = (name: string, more: Partial<ListField> = {}): ListField => ({ id: `ff_${name.toLowerCase().replace(/[^a-z]+/g, '_')}`, name, type: 'text', ...more });
const ASKS: [RegExp, () => ListField][] = [
  [/\b(address|where (?:they|he|she) lives?|where it is|street)\b/, () => f('Address')], [/\b(what broke|what(?:'s| is) (?:broken|wrong)|the problem|what happened)\b/, () => f('What broke?')], [/\be-?mail\b/, () => f('Email')],
  [/\b(?:what|which|the|a) (?:day|date)\b|\bwhen (?:they|it|he|she)\b|\bdates?\b/, () => f('What day suits you?', { type: 'date' })], [/\bhow many(?: (people|guests|children|kids|rooms|pieces|boxes))?\b/, () => f('How many?', { type: 'number' })],
  [/\b(?:how|where) (?:they|he|she) (?:found|heard)\b/, () => f('How did you hear about us?')], [/\bchild(?:'s|s)? name|name of the (?:child|boy|girl)\b/, () => f('Child\'s name')], [/\bpark(ing)?\b/, () => f('Where can we park?')], [/\ballerg/, () => f('Any allergies?')], [/\bgrade|class\b/, () => f('Grade')], [/\bbudget\b/, () => f('Budget')], [/\bsize\b/, () => f('Size')], [/\bcolou?r they\b/, () => f('Color')], [/\b(company|business) name\b/, () => f('Company')],
];
const askedIn = (w: string) => [...[...w.matchAll(/\bwhen (?:the|their|his|her) ([a-z]+(?: [a-z]+)?) is\b/g)].map((m) => f(`When is the ${m[1]}?`, { type: 'date' })), ...ASKS.filter(([re]) => re.test(w)).map(([re, make]) => { const x = make(), n = x.name === 'How many?' ? w.match(re)?.[1] : undefined; return n ? f(`How many ${n}?`, { type: 'number' }) : x; })];
const formOf = (services: Product[], more: ListField[]): ListField[] => [f('Name', { must: true }), f('Phone', { must: true }), ...(services.length > 1 && !more.some((x) => x.name === 'What broke?') ? [f('What do you need?', { type: 'choice', options: services.slice(0, 8).map((x) => x.name) })] : []), ...more, f('Tell us more')];

// ── a new page ────────────────────────────────────────────────────────────
export interface Plan { /** What he said about the clock, when he wants one. */ clock?: string; name: string; blocks: Block[]; color?: string; dark?: boolean; say: string }
const KINDWORD = /^(landing|web|home|main|nice|simple|small|new|one|good|beautiful|short|little|booking|contact|price|prices|sales?|special|reviews?|quote|form|whole|full|my|our|own|single|quick|big|modern|clean|professional|dark|first|second|about|info|front|sign ?up)$/;
const STOPAT = /\s+(?:before|with|where|so|that|which|including|plus|only|just|until|till|through|in (?:blue|green|red|black|purple|dark|our|white|pink|orange|gold|navy)|and (?:a|an|let|the|they|people|customers|with|put|make|our|my|show|also|it|then)|they|people can)\b|[,.;:!?]|\s+(?:for |at |is |it's )?\$?\d[\d,]*(?![\d,]|\s*(?:days?|hours?|minutes?|%|percent|th\b|st\b|nd\b|rd\b))|\s+on (?:sunday|monday|tuesday|wednesday|thursday|friday|january|february|march|april|may|june|july|august|september|october|november|december|the \d)|\s+(?:for|at) (?:one|two|three|four|five|six|seven|eight|nine|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b/;
/** What the page is about: "for my boiler special, 199" → "Boiler special". */
function subject(w: string): string {
  const called = w.match(/\b(?:called|named|title(?:d)?|name it|call it)\s+"?([^",.]+)/i); if (called) return Cap(called[1].trim());
  const tidy = (x: string) => Cap(x.split(new RegExp(STOPAT, 'i'))[0].replace(/^(?:my|our|the|a|an|some|new|all)\s+/i, '').replace(/^(?:my|our|the)\s+/i, '').replace(/\s+(?:page|site|website|form)$/i, '').trim());
  const sell = w.match(/^(?:(?:help me|i want to|i need to|we want to|let's|can you|please) )?(?:sell|promote|advertise|push)\s+(.+)/i); if (sell) return tidy(sell[1]);
  const colon = w.match(/\b(?:page|site|website)\s*(?::|-|,)\s*([a-z].+)/i); if (colon && !/^(with|in|and|so|for|only)\b/i.test(colon[1])) { const t = tidy(colon[1]); if (t && !partsIn(t.toLowerCase()).length) return t; }
  const m = w.match(/\b(?:page|site|website|form|something|one|flyer|funnel)\b(?:(?!\b(?:where|that|with|which)\b)[^,.])*?\s(?:for|about|on|to (?:show|sell|advertise|push|promote))\s+(.+)/i); if (m) { const t = tidy(m[1]); if (t && !/^(people|customers|them|clients|me|us|everybody|booking|(my|our) (business|company)|(the )?(business|company|website|web)|prices?|quotes?|estimates?|a (price|quote))$/i.test(t)) return t; if (/business|company/i.test(t)) return ''; }
  const n = w.match(/(?:^|\b(?:make|build|create|need|want|do|give|have)\b(?: me| us)?(?: up)?\s+)(?:a |an |the |my |our )?([\w' -]+?)\s+(?:page|site|website)\b/i); if (n) { const t = n[1].split(' ').filter((x) => !KINDWORD.test(x.toLowerCase()) && !/^(a|an|the|me|us|make|build|create|need|want|do|i|we|please|can|you|could)$/i.test(x)).join(' '); if (t) return tidy(t + (/\b(special|sale)\b/i.test(n[1]) ? ` ${n[1].match(/special|sale/i)![0].toLowerCase()}` : '')); }
  return '';
}
/** What he adds in passing, to stand under the title: "until the end of January", "only for new customers", "free delivery". */
function extras(w: string): string[] {
  const out: string[] = []; const take = (re: RegExp) => { const m = w.match(re); if (m) out.push(Cap(m[0].trim().replace(/^(and|with) /i, ''))); };
  const say = w.match(/\b(?:say(?:s|ing)?|write|mention)(?: on it| there)? that (.+?)(?:[,.;]|$)/i); if (say) out.push(Cap(say[1].trim()));
  take(/\b\d{1,2}\s?(?:%|percent) off\b(?! )?[^,.;]*?(?=\s+(?:with|and|until|till|only|for \$)|[,.;]|$)/i); take(/\b(?:only |just )?(?:until|till|through|before) (?:the )?[\w' ]+?(?=\s+(?:with|and|where)\b|[,.;]|$)/i); take(/\b(?:only|just) for (?:new|old|returning|existing|local|our) [\w ]+?(?=\s+(?:with|and|where|until)\b|[,.;]|$)/i); take(/\bon (?:sunday|monday|tuesday|wednesday|thursday|friday|january|february|march|april|may|june|july|august|september|october|november|december)\b(?: \d{1,2}(?:st|nd|rd|th)?)?(?: at \d{1,2}(?::\d\d)?(?: ?[ap]m)?)?/i); take(/\bfree (?!time|hour|day|slot)[a-z]+(?: (?:delivery|visit|estimate|check|parts?))?\b/i); take(/\bno [\w ]+? needed\b/i);
  const was = w.match(/\binstead of \$?(\d[\d,]*)/i); if (was) out.push(`Instead of ${usd(Number(was[1].replace(/,/g, '')))}`);
  return [...new Set(out)].map((x) => x.replace(/\bi\b/g, 'I').replace(/\b(january|february|march|april|june|july|august|september|october|november|december|sunday|monday|tuesday|wednesday|thursday|friday|chanukah|purim|pesach|sukkos|shavuos)\b/gi, Cap));
}
const goodReviews = (s: StoreState) => s.reviews.filter((r) => r.rating >= 4 && r.text).length;
/** What stands under the title when there's a time to pick, or a form. */
const BOOK = 'Pick a time that suits you, right here.', WRITE = 'Write us what you need, and you\'ll hear from us today.';
export const NOTHERE = /\b(app|dashboard|calculator|game|quiz|chat ?bot|portal|shopping cart|web ?shop|store with|login|code|video)\b/i;

/** The color he says belongs to the button. */
const onButton = (q: string) => /\bbuttons?\b(?:(?! page\b| site\b| title\b|,|\.).){0,24}?\b(blue|green|red|black|purple|gold|golden|orange|pink|brown|gr[ae]y|navy|teal|yellow|maroon|silver|violet|turquoise|sand|beige)\b/.test(q) || /\b(blue|green|red|black|purple|gold|golden|orange|pink|brown|gr[ae]y|navy|teal|yellow|maroon|silver|violet|turquoise|sand|beige) buttons?\b/.test(q);
export function plan(words: string, s: StoreState): Plan | { ask: string } {
  const w = clean(words), q = w.toLowerCase(), site = /\b(home ?page|website|web ?site|whole (site|page)|landing page|front page)\b/.test(q), all = s.products.filter((p) => p.kind !== 'product'), about = subject(w), /* "for my wig salon": the whole business, not one service out of it */ firm = /\b(salon|shop|store|studio|office|firm|company|clinic|practice|school|camp|bakery|restaurant|agency|gym|business|center)$/i.test(about), named = firm || (site && !about) ? [] : servicesIn(about || q.replace(/\bservices?\b/g, ''), s.products), off = Number(q.match(/\b(\d{1,2}) ?(?:%|percent) off\b/)?.[1] ?? 0), whole = named.length === 1 && off ? named[0].price : 0, price = priceIn(q) ?? (whole ? Math.round(whole * (100 - off)) / 100 : undefined), parts = new Set(partsIn(q).filter((k) => !['text', 'button', 'top'].includes(k))), color = colorIn(q), /* "make the button green": the button, not the page */ paint = !!color && onButton(q), acc = s.account;
  if (/yiddish|hebrew|[\u0590-\u05ff]/i.test(w)) return { ask: 'I write pages in English. Make it with me in English, then press Visual edits and type any text the way you want it.' };
  if (NOTHERE.test(q) && !about && !parts.size) return { ask: `That one I can't build here. I make pages: a special, a booking page, a price list, a form, a whole home page. Which one?` };
  if (/\bbutton\b/.test(q) && !parts.size) parts.add('booking'); if (/\bcontact (us )?(page|form)\b|get in touch/.test(q)) parts.add('form'); if (/\bpric\w+ (page|list)\b|\b(page|list)\b.*\b(prices|costs?)\b/.test(q)) parts.add('services');
  const home = site && !about && price === undefined, known = home || about || price !== undefined || parts.size || named.length > 0 || /\b(page|site|form|about|special|sale)\b/.test(q);
  if (!known || w.length < 3) return { ask: 'What should the page be about? Say it like "a page for our winter special, 199, with a button to book".' };
  const only = !about && !home ? [...parts] : [], blank = !about && !home && !parts.size && price === undefined && named.length !== 1, extra = [...extras(w).filter((x) => !about.toLowerCase().includes(x.toLowerCase())), ...(whole ? [`Instead of ${usd(whole)}`] : [])], forms = askedIn(q); if (forms.length && !parts.has('booking')) parts.add('form'); if (home || blank || firm) ['services', 'reviews', 'booking', 'hours'].forEach((k) => parts.add(k as Kind));
  const NAMES: Partial<Record<Kind, string>> = { booking: 'Pick a time', form: /quote|price|estimate/.test(q) ? 'Ask for a price' : /sign ?up|regist/.test(q) ? 'Sign up' : 'Get in touch', services: 'What we do and what it costs', reviews: 'What people say about us', hours: 'When we\'re open' };
  const title = home || blank ? acc.name : about || (named.length === 1 && named[0].name) || (only[0] && NAMES[only[0]]) || (price !== undefined ? 'Our special' : acc.name); if (!parts.has('form') && !parts.has('booking') && !(only.length && !about)) parts.add('booking');
  const text = named.length === 1 && named[0].about ? [named[0].about.replace(/\.?$/, '.')] : home || blank ? [`${Cap(acc.trade)} in ${acc.town} and around.`] : [`From ${acc.name} in ${acc.town}.`], act = parts.has('booking') ? BOOK : parts.has('form') ? WRITE : '';
  const some = named.length ? named : all, ids = named.length ? named.map((p) => p.id) : undefined, blocks: Block[] = [{ kind: 'top', title, ...(paint ? { buttonColor: color![1] } : {}), text: [...extra.map((x) => x.replace(/\.?$/, '.')), ...text, act].filter(Boolean).join(' '), button: parts.has('booking') ? 'Pick a time' : parts.has('form') ? (/quote|price|estimate/.test(q) ? 'Ask for a price' : 'Write to us') : undefined, ...(price !== undefined ? { price } : named.length === 1 && named[0].price ? { price: named[0].price } : {}) }];
  if (parts.has('photo')) blocks.push({ kind: 'photo' });
  if (parts.has('services')) blocks.push({ kind: 'services', title: 'What we do', ...(ids && named.length > 1 ? { serviceIds: ids } : {}) });
  if (parts.has('booking')) blocks.push({ kind: 'booking', title: 'Pick a time', ...(ids ? { serviceIds: ids } : {}) });
  if (parts.has('form')) blocks.push({ kind: 'form', title: NAMES.form, fields: formOf(some, forms) });
  const added: string[] = []; if (goodReviews(s) > 1) { if (!parts.has('reviews')) added.push('your reviews'); blocks.push({ kind: 'reviews', title: 'What people say' }); } if (!parts.has('hours')) added.push('your hours'); blocks.push({ kind: 'hours', title: 'When we\'re open' }, { kind: 'foot' });
  const has = [CLOCK.test(q) ? 'a clock that counts down' : '', parts.has('booking') ? 'times to pick, straight on your calendar' : '', parts.has('form') ? `a form that asks ${list(blocks.find((b) => b.kind === 'form')!.fields!.filter((x) => x.name !== 'Tell us more').map((x) => x.name.replace(/\?$/, '').toLowerCase()))}` : '', parts.has('services') ? 'your services with the prices' : '', parts.has('photo') ? 'a place for a picture' : ''].filter(Boolean);
  return { clock: CLOCK.test(q) ? q : undefined, name: home || blank ? (home ? 'Home page' : 'New page') : title.slice(0, 48), blocks, color: paint ? undefined : color?.[1], dark: /\bdark\b(?! (blue|green|red))/.test(q) || undefined, say: `Here it is: ${title}${blocks[0].price !== undefined ? `, ${usd(blocks[0].price)}` : ''}${has.length ? `, with ${list(has)}` : ''}.${added.length ? ` I put in ${list(added)} too.` : ''}${NOTHERE.test(q) ? ' It\'s a page: apps and calculators I don\'t build.' : ''} Nobody sees it until you press Publish.` };
}

const born = new Map<ID, number>();
/** Made a moment ago: its parts come in one after the other. */
export const isFresh = (p: SitePage) => !p.versions.length && performance.now() - (born.get(p.id) ?? -1e9) < 9000;
type Said = { id?: ID; say: string };
const talked = (id: ID, turns: { who: 'you' | 'ai'; text: string }[]) => { const st = useStore.getState(), p = st.pages.find((x) => x.id === id); if (p) st.changePage(id, { talk: [...(p.talk ?? []), ...turns] }); };
/** A page out of his words. Without an id back, `say` asks what's missing. */
export function makePage(words: string): Said {
  const st = useStore.getState(), p = plan(words, st); if ('ask' in p) return { say: p.ask };
  const blocks = p.blocks.map((b) => (b.kind === 'form' ? { ...b, formId: st.addForm({ name: p.name, fields: b.fields! }).id } : b)); if (p.clock) blocks.splice(1, 0, clockRow(p.name, p.color ?? st.account.color, p.clock)); const page = st.addPage({ name: p.name, blocks, color: p.color, dark: p.dark, site: siteName(st.pages, p.name) });
  const taken = st.pages.map((x) => x.slug); if (taken.includes(page.slug)) { let n = 2; while (taken.includes(`${page.slug}-${n}`)) n++; st.changePage(page.id, { slug: `${page.slug}-${n}` }); }
  born.set(page.id, performance.now()); talked(page.id, [{ who: 'you', text: clean(words) }, { who: 'ai', text: p.say }]); return { id: page.id, say: p.say };
}

// ── a change ──────────────────────────────────────────────────────────────
interface Work { page: SitePage; s: StoreState; n: number; /** The part he just spoke of: "it". */ it?: Kind }
type Got = { page?: SitePage; say: string; ok?: boolean; back?: boolean; publish?: boolean };
const isPart = (b: PageBlock, k: Kind) => b.kind === k, body = (p: SitePage) => p.blocks.filter((b) => b.kind !== 'top' && b.kind !== 'foot');
const name = (b: PageBlock) => PARTS.find(([k]) => k === b.kind)![2], own = (b: PageBlock) => (b.kind === 'text' && b.title ? `"${b.title}"` : name(b));
const does = (b: PageBlock, one: string, more: string) => `${Cap(own(b))} ${/s$| and /.test(own(b)) ? more : one}`;
const patch = (p: SitePage, id: ID, x: Partial<PageBlock>): SitePage => ({ ...p, blocks: p.blocks.map((b) => (b.id === id ? { ...b, ...x } : b)) });
/** The part he means: "the last part", "the second text", "the reviews", or by the words that stand in it. */
function which(q: string, p: SitePage): PageBlock | undefined {
  const l = body(p), last = /\blast (part|one|section|thing|block|piece|bit)\b|\b(part|section) (at|on) the (bottom|end)\b/; if (last.test(q)) return l[l.length - 1]; if (/\bfirst (part|section|block)\b/.test(q)) return l[0];
  const nth = q.match(/\b(second|third|fourth) (part|section|text|block)\b/); if (nth) { const i = { second: 1, third: 2, fourth: 3 }[nth[1] as 'second']!; return (nth[2] === 'text' ? l.filter((b) => b.kind === 'text') : l)[i]; }
  for (const [k, re] of PARTS) if (re.test(q)) { const b = p.blocks.find((x) => isPart(x, k)); if (b) return b; }
  const t = q.replace(/\b(the|part|section|with|about|take|out|put|move)\b/g, ' ').trim(); return l.find((b) => b.title && t.length > 3 && (b.title.toLowerCase().includes(t) || q.includes(b.title.toLowerCase())));
}
const put = (p: SitePage, b: PageBlock, at: number): SitePage => { const l = p.blocks.filter((x) => x.id !== b.id); l.splice(at, 0, b); return { ...p, blocks: l }; };
const fresh = (w: Work, b: Block): PageBlock => ({ ...b, id: `pb_new_${w.page.id}_${w.page.versions.length}_${w.n++}` });
/** A new part goes where it belongs: before the hours and the address, booking and form right after the first parts. */
function add(w: Work, b: Block, q: string): SitePage {
  const n = fresh(w, b), p = w.page, foot = p.blocks.findIndex((x) => x.kind === 'foot'), end = foot < 0 ? p.blocks.length : foot; if (/\b(on|at|to) (the )?top\b|\bfirst\b/.test(q)) return put(p, n, 1); if (/\b(bottom|end|last)\b/.test(q)) return put(p, n, end);
  const near = q.match(/\b(under|below|after|above|over|before) (.+)/); if (near) { const by = which(near[2], p); if (by) { const i = p.blocks.indexOf(by); return put(p, n, Math.min(end, /under|below|after/.test(near[1]) ? i + 1 : Math.max(1, i))); } }
  const hours = p.blocks.findIndex((x) => x.kind === 'hours' || x.kind === 'reviews'); return put(p, n, b.kind === 'text' || b.kind === 'photo' ? 1 : (b.kind === 'booking' || b.kind === 'form' || b.kind === 'services') && hours > 0 ? hours : end);
}
const syncForm = (b: PageBlock) => { const st = useStore.getState(), form = st.forms.find((x) => x.id === b.formId); if (form && b.fields && form.fields !== b.fields) st.updateForm(form.id, { fields: b.fields }); };
const text = (w: string) => Cap(w.trim().replace(/^["']|["']$/g, '').replace(/^(?:that|this:?|:)\s+/i, '').trim());

function one(raw: string, w: Work): Got | undefined {
  const p = w.page, q = ` ${raw.toLowerCase().replace(/[.!?]+$/, '').trim()} `, top = p.blocks.find((b) => b.kind === 'top'), no = /\b(take|throw|cut|get) (?:\S+ ){0,6}?(out|off|away|down|rid)\b|\bremove|\bdelete|\bwithout\b|\bhide\b|\bno (?!more than)|\bdon'?t (need|want|show|like|ask)|\bskip\b|\blose\b|\bdrop\b/.test(q);
  if (/\b(go|put it|take it|take that|bring it) back\b(?! (to |on )?(the )?(top|in))|\bundo\b|\blike (it was )?before\b|\bthe way it was\b|\bchange it back\b/.test(q)) return { back: true, say: '' };
  if (/\b(unpublish|take it (offline|down)|not public|off the internet)\b/.test(q)) return { page: { ...p, published: false }, say: 'It\'s off the web again. Only you see it.', ok: true };
  if (/\bpublish|\bput it (live|online|on the (web|internet))|\bgo live\b|\bmake it (live|public)\b|\bput it out\b/.test(q)) return { publish: true, page: { ...p, published: true }, say: `It's live at ${addressOf(p, w.s)}.`, ok: true };

  if (CLOCK.test(q)) {
    const at = p.blocks.find(hasClock), t = at && w.s.timers.find((x) => x.id === at.rows!.flatMap((r) => r.cols.flat()).find((x) => x.kind === 'timer')!.of);
    if (no) return at ? { page: { ...p, blocks: p.blocks.filter((b) => b !== at) }, say: 'The clock is out.', ok: true } : { say: 'There\'s no clock on this page.' };
    if (t) { const over = overAt(q); useStore.getState().changeIn('timers', t.id, { ends: new Date(over).toISOString(), top: `Only until ${new Date(over).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}` }); return { page: { ...p }, say: `The clock runs until ${new Date(over).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} now.`, ok: true }; }
    return { page: add(w, clockRow(p.name, p.color, q), / (bottom|end) /.test(q) ? q : 'on top'), say: 'A clock counts down on it now.', ok: true };
  }

  // two parts change places
  if (/\b(swap|switch|exchange|change places|trade places)\b/.test(q)) { const l = partsIn(q).map((k) => p.blocks.find((b) => b.kind === k && k !== 'top' && k !== 'foot')).filter(Boolean) as PageBlock[]; if (l.length === 2) { const [a, b] = l; return { page: { ...p, blocks: p.blocks.map((x) => (x === a ? b : x === b ? a : x)) }, say: `${Cap(own(a))} and ${own(b)} changed places.`, ok: true }; } }
  // under the headline: the line below it, never the headline itself
  const below = raw.match(/^(?:please )?(?:write|say|put|add)(?: this| that)? (?:right )?(?:under|below|underneath) (?:the |my |our )?(?:headline|title|top|name)\b\s*[:,]?\s+"?(.+?)"?$/i) ?? raw.match(/^(?:right )?(?:under|below|underneath) (?:the |my |our )?(?:headline|title|top|name)\b,? (?:write|say|put|it (?:should|must) say)\s*:?\s+"?(.+?)"?$/i);
  if (below && top && !/^(?:a |an |the |our |my )?(?:\w+ )?(?:pictures?|photos?|forms?|buttons?|reviews|hours|services|prices?)\b.{0,20}$/i.test(below[1])) { const t = text(below[1]).replace(/([^.!?])$/, '$1.'); return { page: patch(p, top.id, { text: t }), say: `Under the title it says "${t}"`, ok: true }; }
  // "call it": the part he just spoke of
  const named = w.it && raw.match(/\b(?:call it|title it|name it|and it should say|write over it|write on it)\s*:?\s+"?(.+?)"?$/i), its = named && p.blocks.find((b) => b.kind === w.it);
  if (named && its) { const t = text(named[1]); return { page: patch(p, its.id, its.kind === 'button' ? { button: t } : { title: t }), say: `Over ${own(its).replace(/^"|"$/g, '')} it says "${t}" now.`, ok: true }; }

  // his own words, first: they may hold any other word
  let m = raw.match(/\binstead of "?(.+?)"? (?:write|put|say|it should say) "?(.+?)"?$/i) ?? raw.match(/\b(?:replace|change) "(.+?)" (?:with|to|by|into) "?(.+?)"?$/i); if (m) { const [, a, b] = m, hit = p.blocks.find((x) => [x.title, x.text, x.button].some((t) => t?.toLowerCase().includes(a.toLowerCase()))); if (!hit) return { say: `I don't see "${a}" on the page.` }; const swap = (t?: string) => t?.replace(new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), () => b); return { page: patch(p, hit.id, { title: swap(hit.title), text: swap(hit.text), button: swap(hit.button) }), say: `It says "${b}" now.`, ok: true }; }
  m = raw.match(/\b(?:the |on the )?button\b.*?(?:should say|says?|to say|to read|called|text to|to) "?(.+?)"?$/i) ?? raw.match(/\b(?:write|put|say) "?(.+?)"? on the button$/i); if (m && !colorIn(m[1].toLowerCase()) && !/^(book|the (top|bottom))/i.test(m[1].trim() + ' ') || (m && /say|write/i.test(m[0]))) { const b = p.blocks.find((x) => x.button) ?? top, t = text(m![1]); if (b) return { page: patch(p, b.id, { button: t }), say: `The button says "${t}" now.`, ok: true }; }
  m = raw.match(/\b(?:title|headline|heading|header|name on top)\b.*?(?:should (?:be|say|read)|to say|to be|says?|is|to|:)\s+"?(.+?)"?$/i) ?? raw.match(/\b(?:call it|title it|name it)\s+"?(.+?)"?$/i) ?? raw.match(/\bwrite "?(.+?)"? (?:as|for|in) the (?:title|headline)$/i); if (m && top && !/^(the )?(top|bottom|middle|left)\b|^(much |a bit |a little |very |too )?(bigger|smaller|larger|big|small)\b.{0,8}$/i.test(m[1])) { const t = text(m[1]); return { page: patch(p, top.id, { title: t }), say: `The title is "${t}" now.`, ok: true }; }
  m = raw.match(/\b(?:write|say|add (?:a )?(?:text|line|sentence|paragraph|note)(?: that says)?|put (?:in )?(?:a )?(?:text|line|sentence|note)(?: that says| in)?|a (?:text|line|sentence|note) that says|mention|tell them|it should say)\b:?\s*"?(.+?)"?$/i); if (m && m[1].split(' ').length > 1 && !/^(on|in|at) (the )?(top|bottom|end)$/i.test(m[1])) { let t = m[1], under = /(?: right)? (?:under|below) the title$/i.test(t); t = text(t.replace(/(?: right)? (?:under|below) the title$/i, '').replace(/ (?:on|at) (?:the )?(?:top|bottom|end)$/i, '')).replace(/([^.!?])$/, '$1.'); if (under && top) return { page: patch(p, top.id, { text: t }), say: `Under the title it says "${t}"`, ok: true }; return { page: add(w, { kind: 'text', text: t }, / (?:bottom|end)\s*$/.test(q) ? 'end' : ''), say: `It says "${t}" now.`, ok: true }; }

  // what the form asks
  const form = p.blocks.find((b) => b.kind === 'form'), about = askedIn(q), free = raw.match(/\b(?:a |another )?(?:field|question) (?:for|about|with) (?:the |their |a )?(.+)$/i), asks = /\b(ask|field|question|fill in|they (put|write)|leave (their|an?|his|her)|give (us )?(their|his|her))\b/.test(q) || (/\bwith\b|\badd\b/.test(q) && about.length > 0 && !partsIn(q).some((k) => k === 'photo' || k === 'foot'));
  if (asks && (about.length || free || /\b(phone|name|number)\b/.test(q)) && !/\bask (me )?for (a |the )?(price|quote)/.test(q)) {
    if (!form) { if (no) return { say: 'There\'s no form on this page.' }; const fields = formOf(w.s.products.filter((x) => x.kind !== 'product'), about.length ? about : free ? [f(Cap(free[1].trim()))] : []); return { page: add(w, { kind: 'form', title: 'Get in touch', fields }, q), say: `There's a form now. It asks ${list(fields.filter((x) => x.name !== 'Tell us more').map((x) => x.name.replace(/\?$/, '').toLowerCase()))}.`, ok: true }; }
    const now = form.fields ?? w.s.forms.find((x) => x.id === form.formId)?.fields ?? [], words = [...about.map((x) => x.name), ...(/\bphone\b/.test(q) ? ['Phone'] : [])]; if (no) { const left = now.filter((x) => !words.includes(x.name) && !(free && x.name.toLowerCase().includes(free[1].toLowerCase()))); if (left.length === now.length) return { say: 'The form doesn\'t ask that.' }; if (!left.some((x) => /name|phone|mail/i.test(x.name))) return { say: 'Then you couldn\'t reach them. I left it in.' }; return { page: patch(p, form.id, { fields: left }), say: `The form doesn't ask that any more.`, ok: true }; }
    const more = (about.length ? about : free ? [f(Cap(free[1].trim()))] : []).filter((x) => !now.some((y) => y.name === x.name)); if (!more.length) return { say: 'The form asks that already.', ok: true }; const end = now.findIndex((x) => x.name === 'Tell us more'), next = [...now]; next.splice(end < 0 ? now.length : end, 0, ...more); return { page: patch(p, form.id, { fields: next }), say: `The form asks it now: ${list(more.map((x) => x.name.replace(/\?$/, '')))}.`, ok: true };
  }

  // taking out more than one part, each of them named: "the reviews and the hours", "everything but the form"
  if (no) {
    const but = q.match(/\b(?:everything|all(?: of it)?|the rest)\b.*?\b(?:except|but|besides|apart from|other than)\b (.+)/), said = partsIn(but ? but[1] : q.replace(/\b(under|below|after|above|over|before) .+/, ' ')).filter((k): k is Kind => k !== 'top' && k !== 'text' && k !== 'button') as Kind[], gone = but ? body(p).filter((b) => !said.includes(b.kind)) : body(p).filter((b) => said.includes(b.kind)), prices = !but && /\bprices\b/.test(q) && !/\bprice ?lists?\b/.test(q);
    if (gone.length && (but ? said.length : gone.length + Number(prices) > 1)) { const left = p.blocks.filter((b) => !gone.includes(b)).map((b) => (prices && b.kind === 'services' ? { ...b, prices: false } : prices && b.kind === 'top' ? { ...b, price: undefined } : b)), works = left.some((b) => b.kind === 'booking' || b.kind === 'form'); return { page: { ...p, blocks: works ? left : left.map((b) => (b.kind === 'top' ? { ...b, button: undefined } : b)) }, say: `${Cap(list([...(prices ? ['the prices'] : []), ...new Set(gone.map(own))]))} are out.`, ok: true }; }
  }

  // prices
  if (/\bprices?\b|\bcosts?\b|\$|\bdollars\b|\binstead of \d/.test(q) || (/\b(make it|now|for|it's|put)\b/.test(q) && priceIn(q) !== undefined)) {
    const n = priceIn(q), lists = p.blocks.filter((b) => b.kind === 'services'), was = q.match(/\binstead of \$?(\d[\d,]*)/);
    if (no && n === undefined) { if (top?.price === undefined && !lists.some((b) => b.prices !== false)) return { say: 'There are no prices on this page.' }; return { page: { ...p, blocks: p.blocks.map((b) => (b.kind === 'top' ? { ...b, price: undefined } : b.kind === 'services' ? { ...b, prices: false } : b)) }, say: /\bprices\b/.test(q) || lists.length ? 'The prices are out.' : 'The price is out.', ok: true }; }
    const service = n !== undefined ? servicesIn(q, w.s.products) : []; if (n !== undefined && service.length === 1 && lists.length && !/special/.test(q)) return { say: `The prices in the list are your own price list. Change ${service[0].name} under Payments, Products, and it changes here too.` };
    if (n !== undefined && top) return { page: patch(p, top.id, { price: n, ...(was && top.text !== undefined ? { text: `Instead of ${usd(Number(was[1].replace(/,/g, '')))}. ${top.text.replace(/^Instead of \$[\d,]+\. /, '')}` } : {}) }), say: `It says ${usd(n)} now.`, ok: true };
    if (/\btop\b|\bfirst\b|\babove\b|\bover\b|\bup\b/.test(q) && top) { const only = lists[0]?.serviceIds?.length === 1 ? w.s.products.find((x) => x.id === lists[0].serviceIds![0]) : undefined, price = top.price ?? only?.price; if (price === undefined) return { say: 'Which price? Say it like "put 199 on top".' }; return { page: patch(p, top.id, { price, priceUp: true }), say: `${usd(price)} stands on top now, over the title.`, ok: true }; }
    if (/\bbig(ger)?\b|\blarger\b/.test(q) && top?.price !== undefined) return { page: patch(p, top.id, { size: 'huge' }), say: 'The price and the title are bigger now.', ok: true };
    if (/\b(back|show|add|put|with|see)\b/.test(q)) { if (!lists.length) return { page: add(w, { kind: 'services', title: 'What we do' }, q), say: 'Your services with their prices are on the page now.', ok: true }; return { page: { ...p, blocks: p.blocks.map((b) => (b.kind === 'services' ? { ...b, prices: true } : b)) }, say: 'The prices are back.', ok: true }; }
  }

  if (/\bphone number\b|\bcall us\b|\bcall button\b/.test(q) && !no) return { page: add(w, { kind: 'button', button: `Call ${w.s.account.phone}` }, /bottom|end/.test(q) ? 'end' : 'on top'), say: `There's a button to call ${w.s.account.phone} now.`, ok: true };
  if (/\b(headline|title)\b.*\b(shorter|better|longer|another|different|nicer|new)\b|\b(shorter|better|longer|another|different|nicer|new) (headline|title)\b/.test(q)) return { say: 'What should it say? Tell me the words, like "the headline should say We come tonight".' };
  if (!no && /\babout us\b|\bour story\b|\bwho we are\b/.test(q) && !p.blocks.some((b) => b.kind === 'text' && b.title === 'About us')) { const c = w.s.account; return { page: add(w, { kind: 'text', title: 'About us', text: `${c.name} in ${c.town}. You get the price in writing before anything starts, a text before we come, and an answer the same day.` }, q), say: 'There\'s a part about you now. Press on it to write it your way.', ok: true }; }
  // how it looks
  if (no && colorIn(q) && !/\bbutton|background\b/.test(q)) return { say: 'Which color would you like? Blue, dark green, red, gold, purple, or your own.' };
  if (/\b(another|second|new|one more) page\b/.test(q)) return { say: 'A new page you start under All projects, with the arrow on top. This one stays as it is.' };
  const own2 = /\bour (own )?colou?rs?\b|\bmy colou?rs?\b|\bcolou?rs? of (my|our)\b/.test(q), col = colorIn(q); if (col && !no && onButton(q) && top?.button) return { page: patch(p, top.id, { buttonColor: col[1] }), say: `The button is ${col[2].toLowerCase()} now.`, ok: true }; if ((own2 || col) && !no) return { page: { ...p, color: own2 ? w.s.account.color : col![1], ...(/\bblack\b/.test(q) && /\bbackground|page\b/.test(q) ? { dark: true } : {}) }, say: own2 ? 'It has your own color now.' : `${col![2]} now${/button/.test(q) ? ', the button and the top together' : ''}.`, ok: true };
  if (/\bdark(er)?\b|\bnight\b/.test(q) && !no) return p.dark ? { say: 'It\'s dark already. I can make it another color: "dark blue".' } : { page: { ...p, dark: true }, say: 'It\'s dark now.', ok: true };
  if (/\b(light(er)?|bright(er)?|white)\b/.test(q)) return { page: { ...p, dark: false }, say: 'It\'s light now.', ok: true };
  if (/\b(bigger|larger|big|huge|smaller|small|less big)\b/.test(q) && top && !/\b(photo|picture)\b/.test(q)) { const less = /smaller|\bsmall\b|less big/.test(q), size = less ? (top.size === 'huge' ? 'big' : undefined) : top.size ? 'huge' : 'big'; if (size === top.size) return { say: less ? 'It\'s as small as it goes.' : 'It\'s as big as it goes.' }; return { page: patch(p, top.id, { size }), say: `The title is ${less ? 'smaller' : 'bigger'} now.`, ok: true }; }

  // move, take out, put in
  const block = which(q.replace(/\b(under|below|after|above|over|before) .+/, ' '), p), moves = q.match(/\b(under|below|after|above|over|before) (.+)/), asked = partsIn(q).filter((k) => k !== 'top');
  if (!no && block && block.kind !== 'top' && block.kind !== 'foot' && (/\b(put|move|bring|want|have|should)\b.*\b(top|first|up|down|bottom|end|last|under|below|after|above|before)\b|^ (?:the )?\w+(?: \w+)? (on|to|at) (the )?(top|bottom) $/.test(q))) {
    const i = p.blocks.indexOf(block), foot = p.blocks.findIndex((b) => b.kind === 'foot'), end = foot < 0 ? p.blocks.length : foot, by = moves && which(moves[2], p); let to = i; if (by && by !== block) { const k = p.blocks.filter((b) => b !== block).indexOf(by); to = /under|below|after/.test(moves![1]) ? k + 1 : Math.max(1, k); } else if (/\btop\b|\bfirst\b/.test(q)) to = 1; else if (/\bbottom\b|\bend\b|\blast\b/.test(q)) to = end - 1; else to = /\bup\b/.test(q) ? Math.max(1, i - 1) : Math.min(end - 1, i + 1);
    if (to === i) return { say: `${does(block, 'stands', 'stand')} there already.`, ok: true }; const next = put(p, block, to); return { page: next, say: to === 1 && !by ? `${does(block, 'comes', 'come')} first now, right under the title.` : `${does(block, 'has', 'have')} moved.`, ok: true };
  }
  if (no && /\bbutton\b/.test(q) && top?.button && block?.kind !== 'button') return { page: patch(p, top.id, { button: undefined }), say: 'The button is out.', ok: true };
  if (no) { if (!block) return asked.length ? { say: `There's ${asked[0] === 'booking' ? 'no booking' : asked[0] === 'form' ? 'no form' : `no ${asked[0]}`} on this page.` } : undefined; if (block.kind === 'top') return { say: 'The title has to stay. What should it say?' }; const gone = block.kind === 'booking' || block.kind === 'form', other = p.blocks.some((b) => b !== block && (b.kind === 'booking' || b.kind === 'form')); const left = { ...p, blocks: p.blocks.filter((b) => b !== block) }; return { page: gone && !other && top ? patch(left, top.id, { button: undefined }) : left, say: `${does(block, 'is', 'are')} out.`, ok: true }; }
  const NEW: Partial<Record<Kind, [Block, string]>> = { booking: [{ kind: 'booking', title: 'Pick a time' }, 'They can book there now, and it stands on your calendar.'], form: [{ kind: 'form', title: 'Get in touch', fields: formOf(w.s.products.filter((x) => x.kind !== 'product'), about) }, 'There\'s a form now. Who fills it in becomes a contact.'], reviews: [{ kind: 'reviews', title: 'What people say' }, 'Your reviews are on it now.'], hours: [{ kind: 'hours', title: 'When we\'re open' }, 'Your hours are on it now.'], services: [{ kind: 'services', title: 'What we do' }, 'Your services are on it now.'], photo: [{ kind: 'photo' }, 'There\'s a place for a picture now. Press on it and pick yours.'], foot: [{ kind: 'foot' }, 'Your address and phone stand at the bottom now.'] };
  if (asked.includes('foot') && /\btop\b|\bfirst\b/.test(q)) { const c = w.s.account; return { page: add(w, { kind: 'text', title: 'Where we are', text: `${c.street}, ${c.town}, ${c.state} ${c.zip}\n${c.phone}` }, 'on top'), say: 'Your address and phone stand right under the title now.', ok: true }; }
  for (const k of asked) { const x = NEW[k]; if (!x) continue; if (k === 'reviews' && !goodReviews(w.s)) return { say: 'You have no good reviews to show yet.' }; const there = p.blocks.find((b) => b.kind === k); if (there && k !== 'photo') return { say: `${does(there, 'is', 'are')} on the page already.`, ok: true }; const next = add(w, x[0], q); return { page: top && !top.button && (k === 'booking' || k === 'form') ? patch(next, top.id, { button: k === 'booking' ? 'Pick a time' : 'Write to us' }) : next, say: x[1], ok: true }; }
  const service = servicesIn(q, w.s.products); if (service.length && /\b(add|put|show|with|on it|on there|too|also)\b/.test(q)) { const b = p.blocks.find((x) => x.kind === 'services'); if (!b) return { page: add(w, { kind: 'services', title: 'What we do', serviceIds: service.map((x) => x.id) }, q), say: `${list(service.map((x) => x.name))} ${service.length > 1 ? 'are' : 'is'} on it now.`, ok: true }; if (b.serviceIds) return { page: patch(p, b.id, { serviceIds: [...new Set([...b.serviceIds, ...service.map((x) => x.id)])] }), say: `${list(service.map((x) => x.name))} ${service.length > 1 ? 'are' : 'is'} on it now.`, ok: true }; }
  return undefined;
}
/** "Make it blue and put the price on top": two orders. What stands in quotes, or after "write", stays whole. */
export function orders(words: string): string[] {
  const w = clean(words).replace(/^(?:ok(?:ay)?|now|and|please|can you|could you|yes|good|nice|great)[, ]+/i, ''), kept: string[] = [], hid = w.replace(/"[^"]*"/g, (x) => { kept.push(x); return `§${kept.length - 1}§`; }).replace(/\b(swap|switch|exchange) (.+?) (?:and|with) (?=the |our |my |\w+$)/i, '$1 $2 & ').replace(/\b(take|get|cut|throw|put|move|bring) ((?:the |our |my )?[\w ]{3,24}?) and ((?:the |our |my )?[\w]{3,14}(?: [\w]{3,14})?) (out|off|away|down|up)\b/gi, '$1 $2 & $3 $4'), free = hid.search(/\b(write|say(?:s|ing)?|title to|should (?:be|say|read)|call it|mention|tell them)\b/i), head = free < 0 ? hid : hid.slice(0, free), tail = free < 0 ? '' : hid.slice(free);
  const l = head.split(/,(?!\d{3})\s*(?:and |then |also )?|;\s*|\.\s+|\s+then\s+|\s+and (?=(?:then|also|make|put|take|move|add|change|remove|with|without|bigger|smaller|darker|lighter|in|let|they|it|give|show|write|call|the|a|our|my|ask|delete|publish|have)\b)/i).map((x) => x.trim()).filter(Boolean); if (tail) { const glue = l.length && !/[,;.]\s*$|\band\s*$/i.test(head) ? l.pop() ?? '' : ''; l.push(`${glue} ${tail}`.trim()); }
  // "remove the reviews and the hours": the second one goes out too
  const m = l.map((x) => x.replace(/^(?:and|then|also)\s+|\s+and$/gi, '').replace(/§(\d+)§/g, (_, i) => kept[Number(i)])).filter(Boolean); return m.map((x, i) => (i && /^(the|our|my|all)( \w+){1,3}$/i.test(x) && /^(remove|delete|hide|drop|lose|skip)\b/i.test(m[i - 1]) ? `remove ${x}` : x));
}
export const addressOf = (p: SitePage, s: StoreState) => `${s.account.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}${p.slug === '/' ? '' : p.slug}`;
export const CAN = 'I can change colors, sizes and any text, move a part or take it out, and add booking, a form, reviews, hours, your services or a picture.';

/** The state the page was in before the last thing that wasn't itself a step back. -1 = there is none. */
export function before(p: SitePage): number {
  const v = p.versions, from = (blocks: PageBlock[], color: string, dark: boolean | undefined, i: number): number => { if (i >= v.length) return -1; if (v[i].words !== 'Went back') return i; for (let j = i + 1; j < v.length; j++) if (v[j].blocks === blocks && v[j].color === color && v[j].dark === dark) return from(blocks, color, dark, j + 1); return -1; };
  return from(p.blocks, p.color, p.dark, 0);
}
export function backTo(id: ID, version?: number): Said {
  const st = useStore.getState(), p = st.pages.find((x) => x.id === id); if (!p) return { say: 'That page is gone.' }; const i = version ?? before(p); if (i < 0) return { id, say: 'This is how it was in the beginning.' };
  const was = version === undefined ? p.versions[i].words : undefined; st.pageBack(id, i); const now = useStore.getState().pages.find((x) => x.id === id)!; now.blocks.forEach((b) => b.kind === 'form' && syncForm(b)); return { id, say: was ? `It's back to how it was before "${was}".` : 'It\'s back to that version.' };
}
/** Wishes one mustn't cut at the commas: "leave only the top, the form and our phone number", "We also come at night, put that where people see it". */
function wholeWish(words: string, w: Work): (Got & { rest?: string }) | undefined {
  const p = w.page, top = p.blocks.find((b) => b.kind === 'top'), only = words.match(/\b(?:(?:leave|keep) (?:only|just)|(?:only|just) (?:leave|keep)|nothing but|(?:i|we) only (?:want|need))\b (.+)$/i);
  if (only) {
    const cut = only[1].search(/[,;.]?\s+(?:and |then )(?=(?:make|put|move|change|write|add|let|call)\b)/i), named = (cut < 0 ? only[1] : only[1].slice(0, cut)).toLowerCase(), keep = new Set<Kind>(partsIn(named)); if (/\b(phone|number|address|where we are)\b/.test(named)) keep.add('foot'); keep.delete('top');
    const gone = body(p).filter((b) => !keep.has(b.kind)); if ((keep.size || /\btop\b|headline|title/.test(named)) && gone.length) { const left = p.blocks.filter((b) => !gone.includes(b)), works = left.some((b) => b.kind === 'booking' || b.kind === 'form'), stay = left.filter((b) => b.kind !== 'top').map(own); return { page: { ...p, blocks: works ? left : left.map((b) => (b === top ? { ...b, button: undefined } : b)) }, say: `Only ${list(['the top', ...stay])} ${stay.length ? 'are' : 'is'} left.`, ok: true, rest: cut < 0 ? '' : only[1].slice(cut).replace(/^[,;.\s]*(?:and|then) /i, '') }; }
  }
  const told = words.match(/^(.{6,120}?)[,.;:]?\s+(?:and |so |please )*(?:put|write|show|say|add) (?:that|this|it)(?: down| in)?(?: big| somewhere)? (?:where (?:people|everybody|everyone|they|customers|one|you) (?:can |will )?sees?(?: it| that)?|on (?:the )?(?:page|top|website|site)|there|big|at the top|in big letters)$/i);
  if (told && top && !partsIn(told[1].toLowerCase()).length) { const t = text(told[1].replace(/^(?:tell (?:people|them|everybody) (?:that )?|that )/i, '')).replace(/([^.!?])$/, '$1.'), was = (top.text ?? '').trim(); return { page: patch(p, top.id, { text: was ? `${was.replace(/([^.!?])$/, '$1.')} ${t}` : t }), say: `It stands right under the title now: "${t}"`, ok: true }; }
  return undefined;
}
/** Changes the page by his words, all in one step he can go back from. */
export function tellPage(id: ID, words: string): Said & { ok: boolean } {
  let st = useStore.getState(); const bare = st.pages.find((x) => x.id === id); if (!bare) return { ok: false, say: 'That page is gone.' };
  // a form from elsewhere: the page notes what it asks, so going back can put it right again
  if (bare.blocks.some((b) => b.kind === 'form' && !b.fields) && !/\b(back|undo)\b/i.test(words)) { st.changePage(id, { blocks: bare.blocks.map((b) => (b.kind === 'form' && !b.fields ? { ...b, fields: st.forms.find((x) => x.id === b.formId)?.fields } : b)) }); st = useStore.getState(); } const first = st.pages.find((x) => x.id === id)!;
  const w: Work = { page: first, s: st, n: 0 }, said: string[] = [], lost: string[] = []; let l = orders(words), back = false, ok = false;
  if (/yiddish|hebrew/i.test(words)) { const say = 'I write in English. Press Visual edits and type any text the way you want it.'; talked(id, [{ who: 'you', text: clean(words) }, { who: 'ai', text: say }]); return { id, ok: false, say }; }
  const whole = wholeWish(clean(words), w); if (whole) { w.page = whole.page!; ok = true; said.push(whole.say); l = whole.rest ? orders(whole.rest) : []; }
  for (const x of l) { const r = one(x, w), of = partsIn(` ${x.toLowerCase()} `).find((k) => k !== 'top' && k !== 'text'); if (of) w.it = of; if (!r) { lost.push(x); continue; } if (r.back) { back = true; continue; } if (r.page) w.page = r.page; ok ||= !!r.ok; said.push(r.say); }
  const kinds = new Set(w.page.blocks.map((b) => b.kind)), line = kinds.has('booking') ? BOOK : kinds.has('form') ? WRITE : ''; w.page = w.page === first ? first : { ...w.page, blocks: w.page.blocks.map((b) => (b.kind === 'top' && b.text && (b.text.includes(BOOK) || b.text.includes(WRITE)) ? { ...b, text: b.text.replace(BOOK, line).replace(WRITE, line).trim() } : b)) };
  if (back) { const r = backTo(id); said.unshift(r.say); ok = true; } else if (w.page !== first) {
    const next = { ...w.page, blocks: w.page.blocks.map((b) => (b.kind === 'form' && !b.formId ? { ...b, formId: st.addForm({ name: first.name, fields: b.fields! }).id } : b)) }, look = next.blocks !== first.blocks && JSON.stringify(next.blocks) !== JSON.stringify(first.blocks) || next.color !== first.color || !!next.dark !== !!first.dark;
    if (look) st.changePage(id, { blocks: next.blocks, color: next.color, dark: next.dark, published: next.published }, Cap(clean(words))); else st.changePage(id, { published: next.published }); next.blocks.forEach((b) => b.kind === 'form' && syncForm(b));
  }
  const say = [...said, ...(lost.length ? [`${said.length ? `"${Cap(lost[0])}" I didn't understand.` : 'I don\'t know how to do that one.'} ${CAN}`] : [])].join(' ') || CAN;
  talked(id, [{ who: 'you', text: clean(words) }, { who: 'ai', text: say }]); return { id, ok, say };
}
/** Three things worth trying next on this page. */
export function ideas(p: SitePage, s: StoreState): string[] {
  const has = (k: Kind) => p.blocks.some((b) => b.kind === k), top = p.blocks.find((b) => b.kind === 'top'), shown = p.blocks.find((b) => b.kind === 'services');
  return [!top?.size && 'Bigger title', top?.price !== undefined && !top.priceUp && 'Put the price on top', !has('booking') && 'Let them book a time', !p.dark && 'Make it dark', shown && shown.prices !== false && 'Take out the prices', !has('reviews') && goodReviews(s) > 0 && 'Add the reviews', !has('form') && 'Add a form', !has('photo') && 'Add a picture', p.color === s.account.color && 'Make it green', has('hours') && 'Take out the hours'].filter(Boolean).slice(0, 3) as string[];
}

/** Somebody books on the page: a contact, an appointment, and a text back with the time. */
export function bookOn(p: SitePage, x: { name: string; phone: string; at: number; service?: Product }): { contactId: ID; appointmentId: ID } {
  const st = useStore.getState(), [first, ...rest] = x.name.trim().split(/\s+/), known = knownAs(st.contacts, x.name, x.phone);
  const c = known ?? st.addContact({ firstName: rest.length ? first : '', lastName: rest.length ? rest.join(' ') : first, email: '', phone: x.phone, source: 'Website', tags: ['new'] }), title = x.service?.name ?? p.name, a = st.addAppointment({ calendarId: st.calendars[0].id, contactId: c.id, title, startTime: new Date(x.at).toISOString(), endTime: new Date(x.at + (x.service?.minutes ?? 45) * MIN).toISOString() });
  const when = new Date(x.at).toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }); st.write(c.id, `Hi ${c.firstName || c.lastName}, you're booked with ${st.account.name}: ${title}, ${when}. Something changed? Just answer here.`, { channel: 'sms', auto: 'Booking page' }); st.tell({ type: 'appointment', title: 'Booked on your page', body: `${x.name.trim()}, ${title}, ${when}.`, link: '/calendars' }); return { contactId: c.id, appointmentId: a.id };
}
