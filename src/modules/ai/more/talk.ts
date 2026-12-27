/**
 * Trying an agent as a customer: it keeps the thread. A problem told in one line gets the next question of this trade ("What street is it?"),
 * then two free hours; "how much is that?" is about what he just said; an hour he names himself is taken. Nothing is written into the system here.
 * What it asks for each trade is the same as on the phone (people/desk.ts).
 */
import { readDay, readTime } from '@/assistant/time';
import { isPrice, meant, type Reply } from '@/data/answers';
import { shelf } from '@/data/everyday';
import { askHim } from '@/data/spoken';
import { MIN, startOfDay } from '@/data/hours';
import { deskNow, type Topic } from '@/people/desk';
import { either, timesIn } from '@/people/times';
import { ownThing } from '@/store/ai';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { Product } from '@/types';

const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w), low = (w: string) => (/^(Today|Tomorrow|Tonight)\b/.test(w) ? w[0].toLowerCase() + w.slice(1) : w), usd = (n: number) => `$${n.toLocaleString('en-US')}`;
const TITLE = "(?:(?:[Mm]rs?|[Mm]s|[Dd]r)\\.? )?", WORD_ = "(?!(?:Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Today|Tomorrow|Shabbos|Yes|No|Ok|Okay|Sure|The|Can|Could|What|When|How|Why|Where|Who|Is|Do|Does|Are|I|My|We|In|At|On|And|A|An)\\b)[A-Z][a-z'-]+", NAME = new RegExp(`^(?:[Hh]i,? |[Hh]ello,? |[Yy]es,? |[Hh]ey,? )*(?:[Mm]y name is|[Tt]his is|[Ii]'?m|[Ii]t'?s|[Nn]ame'?s) (${TITLE}${WORD_}(?: ${WORD_})?)\\b`), BARE = new RegExp(`^(${TITLE}${WORD_}(?: ${WORD_})?)\\b`), STREET = /\b\d{1,5}[a-z]? (?:[A-Z][a-z']+ ?){1,3}|\b(street|avenue|road|lane|drive|court|boulevard|terrace)\b/;
const PHONE = /\(?\d{3}\)?[-. ]?\d{3}[-. ]?\d{4}|\b\d{3}[-. ]\d{4}\b/, SOON = /\b(sooner|earlier|as soon as|asap|right away|today|tonight|this (morning|afternoon))\b/i, REMARK = /^(yes|yeah|yep|no|nope|ok|okay|sure|thanks|thank you|bye|hi|hello|hey|good|great|perfect|fine|not sure|i don'?t know)[\s,.!]*$/i;
const WHEN = /\b(today|tomorrow|(next|this) (week|month)|(sun|mon|tues|wednes|thurs|fri)day|january|february|march|april|asap|right away|by the)\b/i;
const MANY = /\b(\d{1,3}|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty|sixty|a hundred)\b(?! ?(am|pm|o'?clock))/i;
const HURTS = /\b(hurts?|pain|broke|broken|leak|leaking|no (heat|hot water|power)|clogged|stuck|doesn'?t|isn'?t|not working|swollen|accident|stopped)\b/i, GLAD = /buying|having|getting married|new (baby|house|home|store|office)|bar mitzvah|wedding/i;

const WHO = 'so you get a text with it?', asked = (x: string) => /\bname\b[^?]*\?$|under\?$/i.test(x);
/** The name he gave: said by himself, or right after we asked for it. */
export function nameIn(w: string, history: string[]): string | undefined { const l = [...history, w]; for (let i = l.length - 1; i >= 0; i -= 2) { const x = l[i], m = x.match(NAME) ?? (i > 0 && asked(l[i - 1]) && !/^\d|^(yes|no|ok)\b/i.test(x) ? x.match(BARE) : null); if (m) return m[1]; } return undefined; }
export const isStreet = (w: string) => STREET.test(w) && /^\d/.test(w.trim());
const firstOf = (name: string) => (/^(mrs?|ms|dr)\.? /i.test(name) ? name.replace(/^m/, 'M').replace(/^d/, 'D') : name.split(' ')[0]);
/** Something he sells that has one of these words in its name: "I'm buying a house" is the closing, "buying or selling". */
const COMMON = /^(what|when|where|which|with|your|have|does|much|need|want|would|like|about|there|this|that|from|come|could|please|today|tomorrow|take|make|send|look|they|them|some|good|time|long|here|home|house|work|office|company|phone|card|name|number|first|month|year|week|price|cost)$/;
const loosely = (x: string): Product | undefined => { const l = x.toLowerCase().split(/[^a-z]+/).filter((y) => y.length > 3 && !COMMON.test(y)).map((y) => y.replace(/(ings?|s)$/, '')); return l.length ? useStore.getState().products.find((p) => p.price > 0 && l.some((y) => new RegExp(`\\b${y}`, 'i').test(p.name))) : undefined; };
const near = (x: string): Topic | undefined => { const p = loosely(x); return p && !/\?\s*$/.test(x) ? { re: /./, title: p.name, then: 'time', asks: [['name', 'What\'s your name?']] } : undefined; };
/** What he wrote under Goals, as the questions it asks one after the other: "Where", "A picture", "Find out how many rooms", "Get a name and a phone number". */
type Asks = NonNullable<Topic['asks']>;
export const goalAsks = (goals: string[] = []): Asks => goals.flatMap((g): Asks => {
  const w = g.trim().replace(/[.!]+$/, ''), l = w.toLowerCase(), q = (slot: string, x: string): Asks => [[slot as Asks[number][0], x]]; if (/^(answer|offer|book|be|never|don'?t|stop|send|tell|say|pass|write)\b/.test(l)) return [];
  if (/\bname\b/.test(l) && /\b(number|phone)\b/.test(l)) return q('name', 'What\'s your name, and a number we can text?'); if (/\bname\b/.test(l)) return q('name', 'What\'s your name?'); if (/\b(picture|photo)s?\b/.test(l)) return q('in', 'Can you send me a picture of it?'); if (/^(what( is it| they (want|need))?)$/.test(l)) return q('what', 'What is it exactly?'); if (/^where( is it)?$/.test(l)) return q('place', 'Where is it?'); if (/^(by )?when$|^the date$/.test(l)) return q('by', 'When do you need it?'); if (/\bbudget\b/.test(l)) return q('who', 'What\'s your budget?'); if (/\baddress\b/.test(l)) return q('street', 'What\'s the address?');
  const own = w.match(/^(?:ask|find out|learn|check|hear)(?: them| him| her| people| customers| everybody)?(?: first)? ((?:how|what|when|where|which|who|whether|if|why)\b.+)$/i)?.[1]; if (own) { const x = askHim(own.replace(/^if something (\w+?)s$/i, 'does something $1')); return q('did', `${x[0].toUpperCase()}${x.slice(1)}`); }
  const noun = w.match(/^(?:ask (?:for|about)|find out|get|collect|take) (?:the |their |his |her |a |an )?([a-z' -]{3,30})$/i)?.[1]; return noun && !/\b(sale|deal|customer|appointment|booking|review)s?\b/i.test(noun) ? q('did', `What's your ${noun.toLowerCase()}?`) : [];
});
function talk(words: string, history: string[], r: Reply, k: { free: string[]; noPrice: boolean; asks: boolean; goals?: string[] }): Reply | undefined {
  const w = words.trim(), last = history[history.length - 1] ?? '', side = (x: number) => history.filter((_, i) => (history.length - 1 - i) % 2 === x), his = side(1).reverse(), ours = side(0), s = useStore.getState(), d = deskNow(), boss = s.account.owner.split(' ')[0];
  /* "do you have a loaner while mine is in repair?" is about the loaner, not about a repair */ const core = (all: string) => (all.trim().split(/(?<=[.!?])\s+/).pop() ?? all).match(/^(?:so,? |hi,? |and )?(?:do|does) (?:you|he|they)(?: guys)? (?:also )?(?:have|carry|sell|offer|(?:do|make|fix|repair|clean|install|build)) (.+?)\?+$/i)?.[1]?.split(/ (?:while|when|if|for|in|with|that|because|where|instead)\b/i)[0];
  const G = goalAsks(k.goals), offers = !k.goals?.length || k.goals.some((g) => /\b(offer|book|time|appointment|calendar|visit)\b/i.test(g)), led = (x: Topic): Topic => (G.length ? { ...x, asks: x.title && x.asks?.some(([y]) => y !== 'name') && !G.some(([y]) => y === 'place' || y === 'what') ? [...x.asks.filter(([y]) => y !== 'name'), ...G, ...(G.some(([y]) => y === 'name') ? [] : x.asks.filter(([y]) => y === 'name'))] : G, then: x.then === 'now' ? 'now' : offers ? 'time' : 'office', end: x.then === 'now' ? x.end : 'That\'s everything I need. You hear from us today.' } : x);
  /* the first goal is what it opened with: "Do you still want it?", and he begins with the answer */ if (!history.length && G[0]?.[0] === 'did' && /^(yes|yeah|no|nope|i (can|can'?t|still|don'?t)|sorry|not)\b/i.test(w)) return talk(words, ['', G[0][1]], r, k);
  const one = (x: string) => x.replace(/\b(\w{3,})ies\b/gi, '$1y').replace(/\b(\w{3,}[^s])s\b/gi, '$1'), topic = (y: string, z = y.replace(NAME, '').replace(/^[\s.,!]+(and |from )?/, ''), c = core(z)): Topic | undefined => { if (z.length < 5 || REMARK.test(z)) return undefined; const x = c ?? z, t = d.topics.find((u) => u.re.test(x)) ?? d.topics.find((u) => u.re.test(one(x))); /* "do you do solar water heaters?": nobody here knows about solar, so it isn't promised */ if (c && t && c.toLowerCase().split(/[^a-z]+/).some((v) => v.length > 3 && !COMMON.test(v) && !t.re.test(v) && !t.re.test(one(v)) && !s.products.some((p) => p.name.toLowerCase().includes(v.slice(0, 5))))) return undefined; const got = t ?? (c ? undefined : near(x)); return got ? led(got) : G.length && !c && !/\?\s*$/.test(z) && z.length > 9 && !BARE.test(z) && !PHONE.test(z) && !STREET.test(z) ? led({ re: /./, title: '', then: 'office' }) : undefined; }, all = his.map((x) => ({ x, t: topic(x) })).filter((x) => x.t), old = all.find((x) => x.t!.title) ?? all[all.length - 1], fresh = topic(w), now = fresh?.title || !old ? fresh : undefined, t = now ?? old?.t, about = now ? w : old?.x ?? '';
  const say = (x: Topic['say']) => (typeof x === 'function' ? x(about) : x ?? ''), title = t ? (typeof t.title === 'function' ? t.title(about) : t.title) : '', fill = (x: string) => x.replace(/BOSS|Mendy(?= sees| knows)/g, boss);
  const hers = nameIn(w, history), named = hers && firstOf(hers), thanks = `Thank you${named ? `, ${named}` : ''}`;
  if (now?.title === 'Danger') return { text: typeof now.end === 'string' ? now.end : r.text, hand: true };
  const never = d.never?.find(([re]) => re.test(w)); if (never && (r.gap || r.offers)) return { text: fill(never[1]), hand: true };
  if (r.kept) return undefined;
  const known = [...his, w].some((x) => PHONE.test(x)), booked = [...ours].reverse().find((x) => /you're in(?: for)?\b/i.test(x)), when = booked && (booked.match(/^(.+?), you're in\b/) ?? booked.match(/\bYou're in for (.+?)\.(?: |$)/))?.[1], whose = `${hers ? `What's your phone number, ${named}` : 'What\'s your name and phone number'}, ${WHO}`;
  const offered = /\bor\b.*\?/.test(last) && timesIn(last).length > 1, time = timesIn(w)[0], hour = (x: string) => readTime(`at ${x.replace(/^.* at /, '')}`), exact = !!time && /\d/.test(time) && hour(time) !== undefined;
  // two hours of its own kind (a table at seven), or two that were offered before he asked something in between: he takes one of them
  const before = offered ? last : /\b(first|second|earlier|later) one\b|^(ok |okay |yes,? )?the (first|second)\b/i.test(w) && !booked ? [...ours].reverse().find((x) => /\bor\b.*\?/.test(x) && timesIn(x).length > 1) : undefined;
  if (before && (t?.hours || !offered) && !/\b(other|another)\b/i.test(w)) {
    const l = timesIn(before), i = /\b(second|later|last)\b/i.test(w) ? 1 : exact ? l.findIndex((x) => hour(x) === hour(time)) : /^(yes|ok|okay|sure|good|perfect|great)\b|\b(first|earlier)\b/i.test(w) ? 0 : -1, m = i >= 0 ? hour(l[i]) : undefined, day = i >= 0 ? readDay(l[i]) ?? readDay(l[0]) ?? new Date() : new Date();
    if (m !== undefined) { const at = +startOfDay(+day) + m * MIN; return { text: `You're in for ${spoken(at)}. ${hers && known ? 'You\'ll get a text in a minute. Anything else?' : whose}`, takes: 0, at }; }
  }
  if (r.takes !== undefined && !/Anything else\?$/.test(r.text)) return undefined;
  // he's in: whose name it is, once, so the text gets to somebody
  if (r.takes !== undefined) return hers && known ? undefined : { ...r, text: r.text.replace(/You'll get a text in a minute\. Anything else\?$/, whose) };
  if (last.endsWith(WHO) && /^(no|nope|not now|later)\b/i.test(w)) return { text: 'No problem, you\'re in anyway. Anything else?' };
  if (last.endsWith(WHO) && !/\?/.test(w)) return PHONE.test(w) ? { text: `${thanks}. It's all written down${when ? `: ${low(when)}` : ''}. The text is on its way. Anything else?` } : /^(ok |okay |great )?(thanks|thank you|bye|good|great|perfect)\b/i.test(w) ? { text: `You're in. ${when ? `See you ${low(when)}!` : 'Have a good day!'}` } : STREET.test(w) ? { text: `Got it, I wrote it down. And your phone number, ${WHO}` } : named ? { text: `${thanks}. And your phone number, ${WHO}` } : undefined;
  if (/^(no|nope|that'?s (it|all)|nothing)\b/i.test(w) && /Anything else\?$/.test(last)) return { text: when ? `Good. See you ${low(when)}!` : 'Good. Have a nice day!' };
  if (k.asks) return undefined; /* he set his own first question on the agent: that one leads */
  // what it costs and how long it takes: of what they're talking about
  const mine = meant(w.toLowerCase(), s.products), thing = [w, ...his, title].map((x) => meant(x.toLowerCase(), s.products)[0]).find(Boolean) ?? (t?.today ? s.products.find((p) => /\btoday\b|same day|emergency|urgent/i.test(p.name)) : undefined) ?? his.map(loosely).find(Boolean) ?? (t && d.goes ? s.products.find((p) => /\blooks?$/i.test(p.name)) : undefined), price = isPrice(w), long = /\bhow long\b/i.test(w) && !/open|business|been/i.test(w), two = k.free.length > 1;
  if (price && thing && !k.noPrice && !mine.length && (his.length > 0 || r.gap)) { const put = !booked && !shelf(thing, s.account.trade); return { text: `${thing.name} is ${thing.price ? usd(thing.price) : 'free'}. ${!put ? 'Anything else?' : two ? `Should I put you in, ${either(k.free)}?` : 'Should I put you in?'}`, offers: put && two }; }
  if (long && thing?.minutes && r.gap) return { text: `${thing.name} takes about ${thing.minutes < 60 ? `${thing.minutes} minutes` : thing.minutes === 60 ? 'an hour' : `${Math.round(thing.minutes / 30) / 2} hours`}.` };
  if (exact && !offered && !booked && (t || ours.some((x) => timesIn(x).length > 1)) && (r.gap || r.offers) && !price) return { text: `${cap(time)}, you're in. See you then!`, own: true };
  const next = (lead: string, from: Topic): Reply => {
    const l = lead.trim() ? `${lead.trim()} ` : '', q = from.asks?.find(([slot, x]) => !ours.some((o) => o.endsWith(x)) && !(slot === 'name' && hers) && !(slot === 'rooms' && MANY.test(about)) && !(slot === 'what' && (loosely(about) || meant(about.toLowerCase(), s.products).length)) && !(slot === 'by' && [...his, w].some((y) => WHEN.test(y))) && !(slot === 'street' && [...his, w].some((y) => STREET.test(y)))); if (q) return { text: `${l}${q[1]}` };
    if (from.then !== 'time') return { text: `${l}${fill(typeof from.end === 'function' ? from.end({ need: about }) : from.end ?? (from.then === 'now' ? 'Somebody calls you in a few minutes.' : 'You hear from us today.'))}`, hand: true };
    const free = from.hours ? from.hours([...[...his].reverse(), w].join(' ')).slice(0, 2).map((x) => spoken(x)) : k.free; return free.length > 1 ? { text: `${l}${from.today ? 'The first I have is' : 'I have'} ${either(free)}. Which is better?`, offers: true } : { text: `${l}Somebody calls you today with a time.`, hand: true };
  };
  // the answer to the question we just asked
  if (/^(Do|Are) you still\b/.test(last) && /^(no|nope|not)\b/i.test(w)) return { text: 'No problem, thank you for telling me. If you need us, we\'re here.' };
  if (!old && G.some(([, x]) => last.endsWith(x)) && !/\?/.test(w)) return next(/\b(can'?t|cannot|won'?t)\b|sorry/i.test(w) ? 'No problem.' : 'Good.', led({ re: /./, title: '', then: 'office' }));
  if (old && old.t!.asks?.some(([, x]) => last.endsWith(x)) && !/\?/.test(w)) return next(asked(last) && named ? `${thanks}.` : STREET.test(w) ? 'Got it.' : /\b(can'?t|cannot|won'?t)\b|sorry/i.test(w) ? 'No problem.' : /^(no|nope)\b/i.test(w) ? 'Okay.' : 'Good.', old.t!);
  if (NAME.test(w) && named && now && !booked) return next(`${thanks}. ${say(now.say)}`, now);
  if (NAME.test(w) && named) return old && !booked ? next(`${thanks}.`, old.t!) : { text: `${thanks}. I wrote it down. ${booked ? 'Anything else?' : 'What can we do for you?'}` };
  if (STREET.test(w) && /^\d/.test(w) && (r.gap || r.offers)) return old && !booked ? next('Got it.', old.t!) : { text: 'Got it, I wrote it down. Anything else?' };
  if (PHONE.test(w) && r.gap) return { text: `${thanks}, I have the number. ${booked ? 'Anything else?' : 'You hear from us today.'}`, hand: !booked };
  // something new he tells: this trade's own way to take it
  if (now && !booked && G.length && !r.hand && r.takes === undefined && !ours.some((o) => G.some(([, x]) => o.endsWith(x))) && (!/\?\s*$/.test(w) || price)) return next(HURTS.test(w) ? 'I\'m sorry to hear that.' : 'Gladly.', now);
  const comes = /\b(come|visit|appointment|book|available|when)\b.*\?/i.test(w); if (now && !booked && (r.gap || (/^(Sure|Got it)\b/.test(r.text) && !/\?$/.test(last) && !price && !SOON.test(w) && !time && !comes))) return next(say(now.say) || (HURTS.test(w) ? 'I\'m sorry to hear that.' : GLAD.test(w) ? 'Mazel tov!' : ''), now);
  if (old && r.gap && SOON.test(w) && two) return { text: `The first I have is ${either(k.free)}. Which is better?`, offers: true };
  return undefined;
}
ownThing.talk = talk;
ownThing.who = (words, history) => { const n = nameIn(words, history); return n && [...history, words].some((x) => PHONE.test(x)) ? undefined : `${n ? `What's your phone number, ${firstOf(n)}` : 'What\'s your name and phone number'}, ${WHO}`; };
