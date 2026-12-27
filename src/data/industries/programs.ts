/**
 * What Kleegr works with, and what it has itself: one true sentence for each program (Chaim, Dec 27, 1:40 PM: "if we can do it we can do it and if we can't do it we can't… we have to be really honest").
 * The list is connects.json, written by lane FACTS out of what the makers say on their own pages; a new one from there is copied over it whole, nothing is changed by hand. Everybody asks here, nobody has a sentence of his own:
 *   worksWith(said)   a whole sentence of his: "does it work with Jobber?", "we use QuickBooks", "and Zelle?". Nothing when he asked something else.
 *   programOf(name)   only the name ("quick books on my computer", "house call"). Nothing when nobody knows it.
 *   UNKNOWN           for a program nobody here knows. Never "it can be connected".
 *   paidFor(said)     what he pays somebody else for, and Kleegr has it.
 */
import LIST from './connects.json';
import { madeOf } from './made/now';

/** ready: he signs in once. team: ready, our team switches it on. bridge: through a service with its own price. build: the maker lets others in. ask: only if the maker agrees. */
export type State = 'ready' | 'team' | 'bridge' | 'build' | 'ask' | 'no' | 'unknown';
export interface Program {
  name: string; state: State; /** One sign-in and it runs, or our team switches it on. */ ready: boolean; /** The one sentence, yes or no first. */ line: string;
  /** Kleegr has it itself: what it's called, and what's true when he wants to keep his all the same. */ has?: string; keep?: string; /** What goes over, for the one who asks on. */ goes?: string; /** The page where he sees it. */ at: string; /** The orders that show it. */ show?: string[];
}
/** What he pays somebody else for today. `usual`: what a business of five, of twelve, mostly pays for it a month (their own price pages). */
export interface Paid { kind: string; line: string; at: string; show: string[]; byUse: boolean; usual?: { five: number; twelve: number } }
interface Row { name: string; hears: string; state: string; say: string; goes?: string; has?: string; keep?: string; everyday?: boolean }
interface Pay { kind: string; hears: string; say: string; page: string; show: string[]; byUse?: boolean; usual?: { five: number; twelve: number } }
interface Known extends Program { hears: RegExp; /** An ordinary word too. */ everyday: boolean }
const { programs, pays, unknown } = LIST as unknown as { programs: Row[]; pays: Pay[]; unknown: string };
export const UNKNOWN = unknown;
const PAGES = '/settings/integrations', heard = (h: string) => new RegExp(`(?:^|[^\\p{L}\\p{N}_])(?:${h})(?=[^\\p{L}\\p{N}_]|$)`, 'iu');
const PAYS: (Paid & { hears: RegExp })[] = pays.map((x) => ({ kind: x.kind, line: x.say, at: x.page, show: x.show, byUse: !!x.byUse, usual: x.usual, hears: heard(x.hears) }));
/** Where he sees it, when it isn't the list of programs. A program that lets nobody in: his list comes over as a file. */
const AT: [RegExp, string][] = [[/^(?:QuickBooks Online|Xero|Wave)$/, '/payments?tab=books'], [/^(?:Stripe|PayPal|Authorize\.net|NMI|Square)$/, '/payments?tab=integrations'], [/^Zelle$/, '/payments?tab=invoices'], [/^Fax$/, '/documents'], [/^(?:Telegram|Facebook|Instagram)$/, '/conversations'], [/^WhatsApp$/, '/settings/whatsapp'], [/^Google reviews$/, '/reputation'], [/calendar$/, '/calendars?tab=connections'], [/^Excel$/, '/contacts?tab=imports']];
const whole = (x: Row): Known => {
  const own = x.has ? PAYS.find((p) => p.kind === x.has) : undefined, state = x.state as State;
  const p = { name: x.name, state, ready: state === 'ready' || state === 'team', line: x.say, ...(x.has ? { has: x.has, keep: x.keep } : {}), ...(x.goes ? { goes: x.goes } : {}), at: own?.at ?? AT.find(([r]) => r.test(x.name))?.[1] ?? (state === 'no' ? '/contacts?tab=imports' : PAGES), ...(own ? { show: own.show } : {}), everyday: !!x.everyday };
  /* made when it's asked for: four hundred at once held up the start */ let r: RegExp | undefined; return Object.defineProperty(p, 'hears', { get: () => (r ??= heard(x.hears)) }) as Known;
};
const ALL: Known[] = programs.map(whole);
const TRADE: Record<string, string> = {
  'home-services': 'QuickBooks Online|Jobber|Housecall Pro|ServiceTitan', mortgage: 'Encompass|LendingPad|ARIVE|Google Calendar', construction: 'QuickBooks Online|Jobber|Google Calendar', electricians: 'QuickBooks Online|Jobber|ServiceTitan', 'solo-contractor': 'QuickBooks Online|Jobber|Google Calendar',
  staffing: 'Bullhorn|QuickBooks Online|Google Sheets', 'property-management': 'Buildium|QuickBooks Online|Outlook mail', insurance: 'EZLynx|QuickBooks Online|Outlook mail', accounting: 'QuickBooks Online|Xero|TaxDome', 'medical-dental': 'Open Dental|Google Calendar|QuickBooks Online', 'real-estate': 'Follow Up Boss|Dotloop|Google Calendar',
  retail: 'Square|Shopify|Lightspeed', 'salon-spa': 'Square|Mindbody|Google Calendar', 'auto-repair': 'Tekmetric|QuickBooks Online|Google Calendar', 'law-firm': 'Clio|QuickBooks Online|Outlook mail', restaurant: 'Toast|Square|QuickBooks Online', 'e-commerce': 'Shopify|WooCommerce|ShipStation',
  coaching: 'Zoom|Google Calendar|Kajabi', 'event-venue': 'HoneyBook|QuickBooks Online|Google Calendar', gym: 'Mindbody|ABC Trainerize|QuickBooks Online', 'marketing-agency': 'Facebook|LinkedIn|Slack', nonprofit: 'Donorbox|Bloomerang|QuickBooks Online', school: 'Google Calendar|QuickBooks Online|Google Sheets', 'travel-agency': 'Google Calendar|QuickBooks Online|Google Sheets',
}, KIND: Record<string, string> = {
  out: 'QuickBooks Online|Jobber|Google Calendar', in: 'Google Calendar|Square|QuickBooks Online', shop: 'Square|Shopify|QuickBooks Online', online: 'Shopify|WooCommerce|ShipStation', order: 'QuickBooks Online|Square|Google Calendar', cases: 'QuickBooks Online|Google Calendar|Outlook mail', rent: 'QuickBooks Online|Google Calendar|Square', class: 'Google Calendar|Zoom|QuickBooks Online',
  events: 'Google Calendar|HoneyBook|QuickBooks Online', broker: 'QuickBooks Online|Google Sheets|Outlook mail', shifts: 'Google Sheets|QuickBooks Online|Bullhorn', rides: 'QuickBooks Online|Google Calendar|Google Sheets',
};
const bare = ({ everyday: _e, ...x }: Known): Program => x as Program /* what it hears stays behind: it can't be copied */, kept = new Map<string, Program[]>();
/** The three or four he most likely works with. */
export function programsOf(key = ''): Program[] { const l = TRADE[key] ?? KIND[madeOf(key)?.pack.kind ?? ''] ?? KIND.out, was = kept.get(l); if (was) return was; const x = l.split('|').map((n) => bare(ALL.find((y) => y.name === n)!)); kept.set(l, x); return x; }

const low = (w: string) => w.replace(/[\u2018\u2019`]/g, "'").replace(/\s+/g, ' ').trim();
/** One look for all of them: in most sentences there is none, and four hundred looks were a tenth of a second. */ let any: RegExp | undefined;
/** Every program in his words, in the order he said them: the first name that fits counts, from top to bottom, and what it took is gone for the next one. */
function named(said: string): { x: Known; at: number; w: string }[] {
  let w = low(said); const out: { x: Known; at: number; w: string }[] = []; any ??= heard(programs.map((x) => x.hears).join('|')); if (!any.test(w)) return out;
  for (const x of ALL) { const m = x.hears.exec(w); if (!m) continue; const lead = m[0].length - m[0].replace(/^[^\p{L}\p{N}]/u, '').length, at = m.index + lead, it = w.slice(at, m.index + m[0].length); out.push({ x, at, w: it }); w = `${w.slice(0, at)}${'\u0001'.repeat(it.length)}${w.slice(at + it.length)}`; }
  return out.sort((a, b) => a.at - b.at);
}
/** The one he named, however it was heard ("quick books", "house call"). Nothing when nobody here read about it: then it's UNKNOWN, never "it can be connected". */
export function programOf(said: string): Program | undefined { const x = named(said)[0]?.x; return x && bare(x); }

/** He asks whether it goes together, or says he works with it. An ordinary word (Wave, Square, Monday) needs that said right at the name; the others may stand a few words on. */
const LINK = "works?|working|connect(?:s|ed|ing)?|integrat(?:e|es|ed|ing|ion)|sync(?:s|ed|ing|hronize)?|talks?|speaks?|hook(?:s|ed)?(?: \\w+)?(?: up)?|link(?:s|ed)?|tied?|plugs?|compatible|get along|go(?:es)? together|play(?:s)? nice(?:ly)?";
const BEFORE = new RegExp(`\\b(?:${LINK})\\b(?: [\\w']+){0,3} (?:with|to|into|and|on|in|for)(?: [\\w']+){0,4} $|\\b(?:pull|bring|import|export|move|send|get|take|put|push|copy|transfer)(?:s|ing)?\\b(?: [\\w']+){0,6} (?:from|out of|over from|in|into|to)(?: [\\w']+){0,2} $`, 'i');
const USES = /\b(?:use|uses|using|used|have|has|had|got|(?:'m|'re|am|are|is|were|was|run|runs|running|work|works|live|lives|do (?:it|this|that|everything|my \w+|our \w+)) (?:on|with|in|out of|off)|pay(?:s|ing)? for|paying|switched to|keep(?:s|ing)?|stay(?:s|ing)? (?:with|on)|love|like|is in|are in|is on|are on|everything in|do you (?:take|do|support|accept)|you (?:take|support|accept|offer)|pay\w* (?:\w+ ){0,3}(?:with|by|through|over))(?: [\w']+){0,3} $/i;
const TIGHT = new RegExp(`\\b(?:(?:works?|working|integrat(?:e|es|ed|ion)|connect(?:s|ed)?|sync(?:s|ed)?|talks?|speaks?|hook(?:s|ed)? (?:it )?up|link(?:s|ed)?|compatible|get along|go together)(?: it| this| that| up)? (?:with|to|into)|use|uses|using|used|run (?:it |everything )?on|runs on|pay(?:s|ing)? for|paying|switched to|works? (?:in|out of))(?: my| our| the| his)? $`, 'i');
/** What may come after an ordinary word when it is the program: "we use Toast for the orders" yes, "we use toast crumbs" no. */
const AFTER = /^\s*(?:$|[.,;:!?)]|(?:and|or|but|for|to|now|already|today|right now|too|also|because|since|so|which|that|does|do|can|is|it|as|at|here|there|with|instead|pos|register|app|account|system|program|software|board)\b)/i;
/** "Jobber, does it work with that?" */ const BACK = new RegExp(`\\b(?:${LINK})\\b.{0,20}\\b(?:with|to|into) (?:them|that|it|those|these|this|both)\\b`, 'i');
const ALONE = /^\W*(?:(?:and|or|also|so|ok|okay|then|even|what about|how about|and what about|with|my|our|the|for)\s+)*$/i, REST = /^\W*(?:(?:too|also|as well|then|or not|maybe|online|account|system|program|please)\W*)*$/i;
const KEEP = /\b(?:keep(?:ing)?|stay(?:ing)? (?:with|on)|hold on to|don'?t want to (?:leave|change|switch|give up|lose|stop)|not (?:leaving|switching|changing|giving up)|stuck with|locked in|have to use|must use)\b/i;
/** A name nobody here knows, and he asks for it: "does it work with Shtibelsoft?", "our Bikurim program". */
const ASKED = new RegExp(`\\b(?:works?|integrates?|integrate|connects?|connected|syncs?|talks?|hook(?: it)? up|links?|compatible|get along|go together)(?: it| this| that)? (?:with|to|into) (?:my |our |the |his |a )?(.{2,40}?)(?: (?:too|also|as well|or not|here|now|today))?\\s*[?.!]*$`, 'i');
const THING = /\s*\b(?:programs?|systems?|software|apps?|platform|crm|pos)\b.*$/i;
/** Not a program at all, he asks something else. */
const PLAIN = /^(?:(?:my|our|the|his|her|their|your|a|an|any|all|other|another|what|whatever|every|this|that|these|those|it|them|him|her|me|us|you|people|everybody|anybody|somebody|someone|customers?|clients?|phones?|cell ?phones?|iphones?|androids?|tablets?|ipads?|computers?|laptops?|macs?|windows|chrome|email|emails|calendars?|bank|banks|credit cards?|cards?|website|store|office|team|guys|workers|family|wife|partner|number|numbers|list|yiddish|hebrew|spanish|english|russian|shabb?\w*|yom tov|internet|wifi|texts?|voice|ai|robots?|one|two|three|more|big|small|kosher|flip|business|businesses|job|jobs|new|old|own|same|real|person|human|humans|kids|men|women|night|day|days|money|cash|checks?|accountant|bookkeeper|lawyer|insurance|suppliers?|vendors?|drivers?|office|secretary|printer|scanner|camera|cameras|car|truck|trucks|speaker|headset|home|school|shul)\b[\s,']*)+/i;
export interface Works { /** What he hears, word for word. */ say: string; /** The page where it stands. */ at: string; /** The orders that show it (tools/deeds.ts, `work.run`). */ show: string[]; /** Which ones he named, `state` 'unknown' for one nobody here knows. */ programs: Program[] }
export const nobodyKnows = (name = ''): Program => ({ name, state: 'unknown', ready: false, line: UNKNOWN, at: PAGES });
/**
 * THE ONE TO ASK, with a whole sentence of his. He asks whether it goes together with a program, or says he uses one: that program's own sentence, and the page. Two programs in one breath: both, each by its name.
 * He says he wants to keep his: what's true then. A name nobody knows: UNKNOWN, by that name. Nothing at all when he asked something else ("can it post on Facebook?", "are you open Monday?").
 */
export function worksWith(said: string): Works | undefined {
  const w = low(said), l = named(w).filter(({ x, at, w: it }) => { const before = w.slice(0, at), after = w.slice(at + it.length), odd = x.everyday && !/[ .]/.test(it.trim()); return odd ? (TIGHT.test(before) || (!!x.has && KEEP.test(before))) && AFTER.test(after) : BACK.test(after) || (ALONE.test(before) && REST.test(after)) || BEFORE.test(before) || USES.test(before); });
  if (l.length) {
    // the one with "work with" pulls in the others beside it: "does it work with QuickBooks and Jobber?"
    const first = l[0].at, more = named(w).filter((y) => !l.some((z) => z.x === y.x) && !y.x.everyday && y.at > first && /^(?:[\s,]|\band\b|\bor\b|\bmy\b|\bour\b|\bthe\b|\u0001)*$/i.test(gap(w, first, y.at))), all = [...l, ...more].sort((a, b) => a.at - b.at).slice(0, 3), keep = KEEP.test(w);
    const p = all.map(({ x }) => bare(x)), one = (x: Program) => (keep && x.keep) || x.line; return { say: p.length === 1 ? one(p[0]) : p.map((x) => `${x.name}: ${one(x)}`).join(' '), at: p[0].at, show: p[0].show ?? [], programs: p };
  }
  const m = ASKED.exec(w), it = m?.[1].trim() ?? ''; if (!m) return undefined; const name = it.replace(THING, '').trim(), says = THING.test(it), rest = name.replace(PLAIN, '').trim(), proper = /(?:^|\s)\p{Lu}[\p{L}\p{N}]+/u.test(rest) || /\d/.test(rest);
  if (!says && !(rest && proper && rest.split(' ').length < 4)) return undefined; const p = nobodyKnows(rest && rest.split(' ').length < 4 ? rest : ''); return { say: p.line, at: p.at, show: [], programs: [p] };
}
/** What stands between two names, with the names in between blotted out. */
const gap = (w: string, from: number, to: number) => { let t = w.slice(from, to); for (const x of ALL) t = t.replace(new RegExp(x.hears.source, 'giu'), ' \u0001 '); return t; };
/** What he pays somebody else for, by the kind of thing or by a name: "we pay for Podium", "what about an answering service?". The first that fits. */
export function paidFor(said: string): Paid | undefined { const x = PAYS.find((y) => y.hears.test(low(said))); if (!x) return undefined; const { hears: _h, ...p } = x; return p; }
/** All of it, for the one who asks "what can I stop paying for?". */
export const PAID: Paid[] = PAYS.map(({ hears: _h, ...p }) => p);
export const PROGRAMS: Program[] = ALL.map(bare);
