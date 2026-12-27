/**
 * "WHAT DO YOU PAY FOR TODAY?" (Chaim, Dec 27, 1:40 PM: "a very important point to showcase how many, a lot of people, are paying. From the phone system itself a lot of money"). Whatever he named himself stands there in one list, with what
 * people usually pay for it, or his own number the moment he says one. Then one after the other goes away, and in the same moment the real page that does it stands there. What he needs stays and connects.
 * What must hold: only what HE named. The sum is what he pays today, it never becomes "you save". No word against another company, no sign of one, no color of one. The program of his trade: our team checks that one with him.
 * What Kleegr has for each kind, what it doesn't have, and where every price was read: lane FACTS, Dec 27.
 */
import { notHis } from '../profile/two';
import { create } from 'zustand';
import { programOf } from '@/data/industries/programs';
import type { Hands, Notes, PlanScene } from '../index';
import { small } from '../small';
import { calm, lights, stands } from './stage';
import { all } from '@/acts/build/raise';

interface Kind { id: string; /** What it does, in two words. */ name: string; /** Their names, and what everybody calls it. */ hears: RegExp; /** Everyday words: only when he says he uses it. */ also?: RegExp; /** More everyday still: only when he speaks of paying for it. */ paid?: RegExp; /** What people pay a month, by how many they are. */ usual?: (people: number) => number; /** Another program of the same kind costs something else. 0: they don't print a price. */ but?: [RegExp, number | ((people: number) => number)][]; /** The one line while the real page stands there. */ say: string; /** The feature that shows it (tools/features.ts), or the page. */ shows: string; /** Our team looks at it with him. */ look?: boolean }
const each = (price: number, most = 12) => (n: number) => Math.round(price * Math.max(1, Math.min(n, most)));
export const KINDS: Kind[] = [
  { id: 'phone', name: 'Phone system', hears: /ring ?central|vonage|grass ?hopper|8 ?x ?8|dial ?pad|open ?phone|\bquo\b|nextiva|ooma|go ?to ?connect|zoom phone|phone (?:system|company|bill)s?/i, paid: /\bphones?\b|phone lines?/i, usual: each(30), but: [[/open ?phone|\bquo\b/i, each(19)], [/zoom phone/i, each(18)], [/grass ?hopper/i, 32], [/vonage|8 ?x ?8|dial ?pad|nextiva|ooma|go ?to ?connect/i, 0]], say: 'The phone is in Kleegr. Minutes go by use.', shows: 'missed' },
  { id: 'jobs', name: 'Job program', hears: /\bjobber|house ?call(?: ?pro)?|\bwork ?iz|service ?titan|service ?fusion/i, usual: (n) => (n <= 1 ? 79 : 189), but: [[/jobber/i, (n) => (n <= 1 ? 49 : 0)], [/work ?iz|service ?titan|service ?fusion/i, 0]], say: 'Jobs and the crew\u2019s day are in here too.', shows: 'dispatch', look: true },
  { id: 'answers', name: 'Somebody who picks up', hears: /answering service|smith ?\.? ?ai|answer ?connect|dialzara|virtual receptionist/i, also: /\bruby\b|receptionist/i, usual: () => 255, but: [[/smith|answer ?connect|dialzara/i, 0]], say: 'Kleegr picks up, day and night. By the minute.', shows: 'phone' },
  { id: 'list', name: 'Customer list', hears: /hub ?spot|sales ?force|pipe ?drive|zoho|follow ?up ?boss|less ?annoying/i, also: /c\.?r\.?m\.?|copper/i, usual: each(25, 5), but: [[/hub ?spot/i, each(20, 5)], [/pipe ?drive|zoho|follow|less|copper/i, 0]], say: 'That\u2019s what Kleegr is. We bring them over.', shows: 'customer' },
  { id: 'texts', name: 'Texts to many', hears: /slick ?text|simple ?texting|ez ?texting|text(?:ing)? (?:program|service|blast)s?/i, usual: () => 79, but: [[/simple|ez/i, 0]], say: 'One text to all of them. Texts go by use.', shows: 'text-all' },
  { id: 'reviews', name: 'Reviews', hears: /podium|bird ?eye|nice ?job|review (?:program|software|service)/i, usual: () => 95, but: [[/podium|bird/i, 0]], say: 'It asks for the review, right after the job.', shows: 'reviews' },
  { id: 'sign', name: 'Signing papers', hears: /docu ?-?sign|d[ao]c?k[iy] ?sign|panda ?doc|hello ?sign|drop ?box sign|adobe sign|e-?sign(?:ing|ature)?s?\b/i, usual: (n) => (n >= 10 ? 90 : 45), but: [[/drop ?box|hello/i, 15], [/panda|adobe/i, 0]], say: 'They sign it in Kleegr, with a finger.', shows: 'sign' },
  { id: 'posts', name: 'Posts', hears: /hoot ?suite|social (?:media )?(?:planner|program|scheduler)/i, also: /\bbuffer\b|sprout/i, usual: () => 99, but: [[/buffer/i, 6], [/sprout/i, 0]], say: 'One post, and it\u2019s out on all of them.', shows: 'social' },
  { id: 'courses', name: 'Courses', hears: /kajabi|teachable|thinkific|skool/i, usual: () => 179, but: [[/teachable/i, 89], [/skool/i, 99], [/thinkific/i, 0]], say: 'Your courses can live in here too.', shows: 'course' },
  { id: 'offers', name: 'Pages for one offer', hears: /click ?funnels?|lead ?pages|un ?bounce|landing pages?/i, usual: () => 97, but: [[/lead|un ?bounce|landing/i, 29]], say: 'One page for one offer. That\u2019s in here.', shows: '/sites?tab=funnels' },
  { id: 'tasks', name: 'Tasks', hears: /\basana\b|monday ?(?:\.|dot) ?com|click ?up|trello|\bjira\b|base ?camp|todo ?ist/i, also: /\bmonday\b/i, usual: each(12), but: [[/asana/i, each(13)], [/click|trello|jira|base|todo/i, 0]], say: 'Who does what, until when. In here.', shows: 'tasks' },
  { id: 'requests', name: 'Complaints', hears: /zen ?desk|fresh ?desk|help ?scout|help ?desk/i, usual: each(30, 2), but: [[/fresh/i, 0]], say: 'Every complaint gets a name and a clock.', shows: 'complaint' },
  { id: 'booking', name: 'Booking online', hears: /calendly|acuity|setmore|square appointments|simply ?book|booksy|booking (?:app|program|software|site)/i, usual: () => 34, but: [[/calendly/i, each(10, 5)], [/setmore|square|simply|booksy/i, 0]], say: 'They pick a time themselves, right in here.', shows: 'booking' },
  { id: 'web', name: 'Website', hears: /\bwix\b|square ?space|go ?daddy|word ?press|web ?site (?:builder|company)/i, usual: () => 39, but: [[/wix/i, 36], [/go ?daddy/i, 10], [/word|company/i, 0]], say: 'Your website can live in here too.', shows: 'website' },
  { id: 'emails', name: 'Emails to all', hears: /mail ?chimp|constant ?contact|klaviyo|active ?campaign|convert ?kit|email (?:marketing|blast|program)s?/i, usual: () => 20, but: [[/constant/i, 35], [/klaviyo|active|convert/i, 0]], say: 'One mail to your whole list. In here.', shows: 'email' },
  { id: 'forms', name: 'Forms', hears: /jot ?form|type ?form|survey ?monkey/i, usual: () => 39, but: [[/survey/i, 0]], say: 'They fill it in, and it\u2019s on the customer.', shows: 'form' },
  { id: 'chat', name: 'Chat on the website', hears: /live ?chat|tidio|\btawk\b|web ?site chat|chat ?(?:bot|widget)/i, also: /\bintercom\b|\bdrift\b/i, usual: () => 25, but: [[/tidio/i, 33], [/tawk|intercom|drift|bot|widget/i, 0]], say: 'The chat on your website is in here too.', shows: 'website-chat' },
  { id: 'whatsapp', name: 'WhatsApp for the office', hears: /\bwati\b|respond ?\.? ?io|trengo|whats ?app (?:program|inbox)/i, usual: () => 64, but: [[/respond/i, 99], [/trengo/i, 0]], say: 'The whole office answers from one number.', shows: 'whatsapp' },
  { id: 'ads', name: 'Which ad rings', hears: /call ?rail|call ?tracking/i, usual: () => 50, say: 'You see which ad rings. That\u2019s in here.', shows: 'ads' },
  { id: 'bridge', name: 'Moving things over', hears: /zapier|\bmake ?(?:\.|dot) ?com|integromat/i, usual: () => 74, but: [[/make|integromat/i, 0]], say: 'What happens in Kleegr needs no bridge.', shows: 'by-itself' },
];
/** What he needs stays: his books, his register, his store, his mail. */
const STAYS: [RegExp, string][] = [[/quick ?books?|\bqbo\b|xero/i, 'Bookkeeping'], [/shopify|woo ?commerce|amazon|ebay/i, 'Store online'], [/\b(?:square|clover|toast|light ?speed)\b|cash register|\bpos\b/i, 'Register'], [/google calendar|outlook|gmail|office 365/i, 'Mail and calendar'], [/\badp\b|gusto|paychex/i, 'Payroll'], [/encompass|ez ?lynx|yardi|dentrix|open ?dental|hha ?exchange|builder ?trend|procore|app ?folio|buildium|clio/i, 'Program of your trade'], [/stripe|authorize ?\.? ?net|cardknox|sola\b/i, 'Card company']];
export interface Row { id: string; kind: string; /** The name he said, if he said one. */ his: string; /** What he pays a month. His own number, else what people usually pay; 0 = they don't print it. */ price: number; own: boolean; is: 'goes' | 'look' | 'stays'; does?: Kind }
const USES = /\b(?:we|i|they)(?:'re| are|'m| am)? (?:use|using|have|got|pay|paying|work with|run|on|keep)|\buses?\b|\bpay(?:ing)?\b|\bpaid\b|\bsubscri|\$|dollars|a month/i;
const PAYS = /\bpay(?:s|ing)?\b|\bpaid\b|\$|\d\s?(?:dollars?|bucks|a month|a year)|\bcosts?\b|\bbills?\b.{0,20}\b(?:crazy|high|much)/i;
const title = (w: string) => w.trim().replace(/\s+/g, ' ').replace(/\b[a-z]/g, (c) => c.toUpperCase()).replace(/Quickbooks|Quick Books/i, 'QuickBooks').replace(/Docusign|Docu Sign|Docu-Sign|Da?c?k[iy] ?Sign/i, 'Docusign').replace(/Hubspot/i, 'HubSpot').replace(/Ring ?central/i, 'RingCentral').replace(/Mail ?chimp/i, 'Mailchimp').replace(/House ?call ?pro/i, 'Housecall Pro').replace(/Woo ?commerce/i, 'WooCommerce').replace(/Nice ?job/i, 'NiceJob').replace(/Bird ?eye/i, 'Birdeye').replace(/^Pos$/i, '').replace(/Phones?(?: (?:System|Company|Bill|Line)s?)?|Texting \w+|Text \w+|Crm|C\.R\.M\.?|Website \w+|Answering Service|Email \w+|Cash Register|Receptionist|Landing Pages?|Help ?Desk|Review \w+|Booking \w+|Social .*|E-?sign\w*|Whats ?App \w+/i, '').trim();
/** His own number, when it stands in the same breath: "$200 a month for the phones", "docusign costs us 45". */
const sum = (w: string): number => { const m = /\$\s?(\d[\d,]*(?:\.\d+)?)|\b(\d[\d,]*(?:\.\d+)?)\s?(?:dollars?|bucks|a month|per month|monthly|a year|yearly)/i.exec(w); if (!m || /\b(?:a person|per person|per user|each|apiece)\b/i.test(w)) return 0; const n = Number((m[1] ?? m[2]).replace(/,/g, '')); return /a year|yearly|per year/i.test(w) ? Math.round(n / 12) : n; };
/** Everything he named, each kind once, in the order the most expensive one goes first. Only his own words count. */
export function paysOf(n: Notes): Row[] {
  const out = new Map<string, Row>(), people = n.size.people ?? 5, said = [...n.today, ...n.said.filter((x) => x.who === 'he' && !notHis(x.text, n.trade)).map((x) => x.text)];
  for (const t of said) { let last: Row | undefined; for (const w of t.replace(/\u2019/g, "'").split(/(?<=[.!?;])\s+|,\s+|\s+(?:and|plus|also|then|but)\s+/)) {
    const uses = n.today.includes(t) || USES.test(t); let named = false;
    for (const k of KINDS) { const m = k.hears.exec(w) ?? (uses ? k.also?.exec(w) : null) ?? (PAYS.test(t) ? k.paid?.exec(w) : null); if (!m) continue; named = true; const own = sum(w), but = k.but?.find(([r]) => r.test(m[0]))?.[1], usual = but !== undefined ? (typeof but === 'number' ? but : but(people)) : k.usual?.(people) ?? 0, was = out.get(k.id); out.set(k.id, last = { id: k.id, kind: k.name, his: title(m[0]) || was?.his || '', price: own || (was?.own ? was.price : usual), own: !!own || !!was?.own, is: k.look ? 'look' : 'goes', does: k }); }
    for (const [r, kind] of STAYS) { const m = r.exec(w); if (m && (uses || !/^(?:square|clover|toast)$/i.test(m[0])) && !out.has(kind)) out.set(kind, { id: kind, kind, his: (programOf(/quick ?books/i.test(m[0]) ? w : m[0])?.name ?? title(m[0])).replace(/^QuickBooks Online$/, 'QuickBooks'), price: 0, own: false, is: 'stays' }); }
    /* "The phone bill is crazy, 3600 a year" */ const own = named ? 0 : sum(w); if (own && last) { last.price = own; last.own = true; }
  } }
  const l = [...out.values()], rank = { goes: 0, look: 1, stays: 2 }; return l.sort((a, b) => rank[a.is] - rank[b.is] || b.price - a.price);
}
export const usd = (x: number) => `$${x.toLocaleString('en-US')}`;
/** What stands on the glass while the list is there (screens/Pays.tsx). `done`: which ones went already. */
export const usePays = create<{ rows: Row[]; done: boolean }>()(() => ({ rows: [], done: false }));
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
/** So many real pages at most: he sees the biggest ones, all of them stand in the list. */ const MOST = 4;
/** The scenes. One thing alone gets no list, only its page. Nothing Kleegr has for him: no scenes. */
export function pays(n: Notes): (PlanScene & { list?: boolean })[] {
  const rows = paysOf(n), goes = rows.filter((r) => r.is === 'goes'), look = rows.filter((r) => r.is === 'look'), stays = rows.filter((r) => r.is === 'stays'); if (!goes.length) return [];
  const page = (r: Row): PlanScene => ({ id: r.id, page: r.does!.shows.startsWith('/') ? r.does!.shows : '', what: `${r.kind}: the real page that does it`, say: r.does!.say, why: 'he pays for it today', need: '', secs: 5, async do(h: Hands) {
    calm(); const s = r.does!.shows; if (!s.startsWith('/')) { const x = await h.run('feature.show', { what: s }); if (!x.ok) return ''; await h.wait(s === 'sign' ? 5200 : 4200); return 'It stands there.'; }
    small.add(s); await h.go(s); const first = () => all('[data-shell] main tbody tr, [data-shell] main [data-id]').find((e) => e.offsetParent !== null); if (!(await stands(h, first))) return ''; await h.wait(500); await lights(h, first); await h.wait(2300); return 'It stands there.'; } });
  if (rows.length < 2) return [page(goes[0])];
  const key = rows.length, has = goes.slice(0, MOST), left = stays[0], list = (id: string, say: string, ms: number, done: boolean) => ({ id, list: true, page: 'team', what: done ? 'the list again: what goes, what stays' : 'what he pays for today, in one list', say, why: 'he named it himself', need: '', secs: Math.round(ms / 1000), async do(h: Hands) { usePays.setState({ rows, done }); await h.wait(ms); return 'The list stands there.'; } });
  const books: PlanScene[] = stays.some((r) => r.his === 'QuickBooks') ? /* the one on his computer is another story, nothing is said about it */ [{ id: 'books', page: '/settings/integrations', what: 'QuickBooks stays, and the bills go over', say: 'QuickBooks stays. Every bill goes over to it.', why: 'he keeps it', need: '', secs: 5, async do(h: Hands) { calm(); const x = await h.run('feature.show', { what: 'quickbooks' }); if (!x.ok) return ''; await h.wait(3600); return 'It stands there.'; } }] : [];
  return [list(`paylist${key}`, 'That\u2019s what you pay for today.', 1600 + rows.length * 450, false), ...has.map(page), ...books, list(`payleft${key}`, `${COUNT[goes.length] ?? goes.length} ${goes.length === 1 ? 'login' : 'logins'} less.${left ? ` ${left.his || left.kind} stays.` : look[0] ? ` ${look[0].his || 'One'} we check with you.` : ''}`, 4200, true)];
}
