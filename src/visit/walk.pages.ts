/**
 * Any page of his Kleegr by the words he has for it, without the thinking part: "show me the buses", "gift cards", "what about tasks?". First what only his trade has, then
 * everything in the menu. The places of the walk itself stand in walk.hears.ts. `node scripts/check-walk.mjs` tries them.
 */
import { NAV } from '@/components/shell/nav';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { called } from './called';
import { listLine } from './finds';
import { places, type Place } from './walk.hears';

export interface Page { path: string; line: string; /** It's a place of the walk: that one comes. */ place?: Place; /** What he called it, for the gate. */ by?: RegExp; of?: string }
/** What he hears when it stands there. Without a line of its own: its name. */
const LINES: [RegExp, string, string][] = [
  [/\btasks?\b|\bto.?do/i, '/productivity', 'Every task has a name on it, so nobody forgets.'], [/\bcompan(?:y|ies)\b/i, '/contacts?tab=companies', 'Here is every company, with the people in it.'], [/\bsocial\b|\bfacebook\b|\binstagram\b|\bposts?\b/i, '/marketing/email?tab=social', 'You write a post once, and it goes out everywhere.'],
  [/\b(?:email|text) (?:campaigns?|blasts?)\b|\bcampaigns?\b|\bnewsletters?\b|\bmarketing\b/i, '/marketing/email?tab=emails', 'You send one email here to everybody you pick.'], [/\bads?\b|\badvertis\w*/i, '/marketing/email?tab=ads', 'Here you see what your ads bring in.'],
  [/\bcourses?\b/i, '/memberships?tab=courses', 'Here you sell your own courses, and people watch them.'], [/\b(?:client |customer )?portal\b|\bmemberships?\b/i, '/memberships', 'Your customer signs in here and sees everything of theirs.'], [/\bcommunit(?:y|ies)\b/i, '/memberships?tab=communities', 'Here your people talk to each other.'], [/\bevents?\b/i, '/memberships?tab=events', 'Here are your events, and who signed up.'],
  [/\bsubscriptions?\b|\bmonthly payments?\b|\brecurring\b/i, '/payments?tab=subscriptions', 'Every month it gets paid by itself.'], [/\bgift ?cards?\b/i, '/payments?tab=gift-cards', 'You sell gift cards here, and people use them.'], [/\bcoupons?\b|\bdiscounts?\b/i, '/payments?tab=coupons', 'Here are your coupons, and who used them.'],
  [/\bproducts?\b|\bprice ?lists?\b|\binventory\b|\bstock\b/i, '/payments?tab=products', 'This is your price list, and every bill uses it.'], [/\bpayment links?\b/i, '/payments?tab=links', 'You send a link, and they pay.'], [/\btransactions?\b|\bcard payments?\b/i, '/payments?tab=transactions', 'Here is every payment that came in.'],
  [/\bchat (?:widget|bubble)\b|\bchat on my (?:web)?site\b/i, '/sites?tab=chat-widget', 'People chat on your website, and you answer it here.'], [/\bqr\b/i, '/sites?tab=qr-codes', 'People scan this code, and they land right here.'], [/\bblogs?\b/i, '/sites?tab=blogs', 'You write your blog right here.'], [/\bonline stores?\b|\bweb ?shop\b/i, '/sites?tab=stores', 'Your online store is in the same place.'],
  [/\bdashboard\b|\boverview\b|\bstart page\b|\bmain page\b/i, '/', 'This page shows your whole business at one look.'], [/\btickets?\b|\bcomplain\w*\b|\bhelp ?desk\b/i, '/tickets', 'Here is what went wrong, and who takes care.'], [/\bvoice ai\b|\bai (?:phone|voice|receptionist)\b/i, '/ai/voice', 'This is the AI that picks up your phone.'], [/\bask ai\b/i, '/ask-ai', 'You can ask it anything about your business.'], [/\bai\b|\bagents?\b|\brobots?\b|\bbots?\b/i, '/ai/conversation', 'This is the AI that answers your customers.'],
  [/\b(?:photos?|pictures?|media|files)\b/i, '/media', 'All your pictures and files are in here.'], [/\bsettings?\b/i, '/settings', 'Our team goes through these settings with you.'], [/\btime ?sheets?\b|\bhours worked\b/i, '/field-services/timesheets', 'Here you see who worked, and how long.'],
];
/** What his trade calls it, and the place that shows it. */
const HIS: Record<string, [RegExp, Place][]> = {
  insurance: [[/\brenewals?\b|\bpolic(?:y|ies)\b|\bmy book\b/i, 'own']], school: [[/\btuition\b/i, 'owe'], [/\bteachers?\b/i, 'team']], 'property-management': [[/\blate rent\b/i, 'owe'], [/\bmaintenance\b/i, 'own']], nonprofit: [[/\bdonat\w+\b|\bgifts?\b/i, 'bill'], [/\bpledges?\b/i, 'owe']],
  construction: [[/\bhouses?\b|\binspections?\b|\bsub(?:s|contractors?)\b/i, 'own']], 'home-services': [[/\bwarrant(?:y|ies)\b|\bboilers?\b/i, 'own']], mortgage: [[/\blocks?\b|\bclosings?\b/i, 'own']], 'law-firm': [[/\bdeadlines?\b|\bcourt dates?\b|\bhearings?\b/i, 'own']], retail: [[/\bspecial orders?\b|\borders?\b.{0,20}\b(?:come|came) in\b/i, 'own']],
};
const SMALL = new Set('kleegr a an the my our your his some any all and or of from to for with in on at it this that them me i we you they show see look open want wanna would like can could do does have has is are be how what about where which when who also too just only now then next please okay ok so yes yeah no well um uh let lets go give got get part side page thing things stuff else more there here up what\'s whats'.split(' '));
const stem = (w: string) => w.replace(/'s$/, '').replace(/ies$/, 'y').replace(/(?:ses|xes)$/, (x) => x.slice(0, -2)).replace(/s$/, ''), bag = (t: string) => (t.toLowerCase().replace(/[’`]/g, "'").match(/[a-z']{2,}/g) ?? []).filter((w) => !SMALL.has(w)).map(stem);
const SEES = /^\W*(?:(?:ok(?:ay)?|so|and|now|no|yes|yeah|well|please|but|just|can you|could you)\W+)*(?:show(?: me| us)?|open|let me see|let'?s see|i(?:'d| would)? (?:want|like) to see|go to|give me|what about|how about|where(?: is| are|'s)|do you have|you have|is there)\b/i;

/** The page he means, or nothing: then it's for the brain. Only when he wants to see something, or says nothing but its name. */
export function page(words: string): Page | undefined {
  const w = words.replace(/[’`]/g, "'").trim(), mine = bag(w), show = SEES.test(w), c = called(w); if (!c && (/^(?:no|not|nah)\b/i.test(w) || !mine.length || mine.length > (show ? 4 : 2) || (!show && w.split(/\s+/).length > 4) || /\b(?:how (?:many|much)|don'?t|never|add|make|new|delete|send|move|change)\b/i.test(w))) return undefined;
  for (const [r, k] of HIS[nowIndustry()?.key ?? ''] ?? []) if (r.test(w)) return { path: '', line: '', place: k, by: r };
  const lists = useStore.getState().lists.map((l) => ({ l, n: bag(l.many) })).map((x) => ({ ...x, hits: mine.filter((y) => x.n.includes(y)).length })).filter((x) => x.hits && x.hits === mine.length).sort((a, b) => a.n.length - b.n.length)[0]?.l;
  if (lists) return { path: `/lists/${lists.id}`, line: listLine(lists.many, lists.rows.length), of: `${lists.many} ${lists.one}` };
  if (c) return { ...c, of: w /* exactly that name, or nothing (called.ts) */ }; const x = LINES.find(([r]) => r.test(w)); if (x) return { path: x[1], line: x[2], by: x[0], of: NAV.flatMap((g) => g.pages).filter((p) => p.path === x[1]).map((p) => p.label).join(' ') }; if (places(w).length) return undefined;
  const all = NAV.flatMap((g) => [...(g.path ? [{ label: g.label, path: g.path }] : []), ...g.pages]), hit = all.find((p) => { const n = bag(p.label); return n.length > 0 && mine.every((y) => n.includes(y)); }); return hit ? { path: hit.path, line: `${hit.label} is right in here, a part of Kleegr.`, of: hit.label } : undefined;
}
