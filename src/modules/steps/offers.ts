/**
 * Lane 12. What could come next, for THIS owner: two or three things that fit him, none he saw already, none he turned down.
 * An offer is a piece (src/canvas), the button for it (four words at most) and the line that is said before it comes. `for`: how much it fits
 * everybody, and then who gets more of it (KIND below). So a business nobody prepared gets the right ones too: it only has to say what kind it is.
 */
import { pieces } from '@/canvas/list';
import type { ID } from '@/types';

/** o goes out to them · i they come in, with a time · g sells goods · w sells online · c cases and papers · r rents out · t classes, groups, members · f food and parties · b brings two together · s people on shifts */
export type Kind = 'o' | 'i' | 'g' | 'w' | 'c' | 'r' | 't' | 'f' | 'b' | 's';
export const KIND: Record<string, string> = {
  construction: 'o', 'solo-contractor': 'o', 'home-services': 'o', electricians: 'o', 'property-management': 'r', staffing: 'sb', insurance: 'c', accounting: 'c', 'medical-dental': 'i', 'real-estate': 'b', retail: 'g', 'salon-spa': 'ig', 'auto-repair': 'ig', 'law-firm': 'c', mortgage: 'cb', restaurant: 'f', 'e-commerce': 'wg',
  coaching: 'ti', 'event-venue': 'fr', gym: 'ti', 'marketing-agency': 'c', nonprofit: 'tc', school: 't', 'travel-agency': 'bc',
};
export type Area = 'messages' | 'phone' | 'customers' | 'board' | 'calendar' | 'itself' | 'ai' | 'money' | 'known' | 'site' | 'office' | 'field' | 'own';
export interface Offer { piece: string; area: Area; pick: string; say: string; fits: string; args?: Record<string, unknown> }
const T = `
messages|talk|Texts and WhatsApp|Where did they write you? Text, WhatsApp or email? Watch.|4
messages|inbox|Who waits for me?|Want to see who's waiting for you right now?|3
messages|whatsapp|WhatsApp in the office|Your WhatsApp. Now the whole office can answer.|3
messages|whatsapp.voice|A voice note, written|A voice note. You read it, you don't have to listen.|2
messages|email|My emails in it|They wrote you an email. It stands here, with the customer.|2 c3
messages|asked|Ask eight at once|One can't come. Eight get asked. Pick one.|1 s6 i3 o2 t2
messages|status.write|WhatsApp Status|Post it. And now look who's looking.|2 g4 f4 w3
messages|status.seen|Who saw my Status|These looked, and said nothing. Press one.|1 g3 f3
messages|status.best|When they look|Now you know when they look at your Status.|0 g1 f1
messages|ready.words|Ready answers|What do you write ten times a day? Once is enough.|2
phone|call|The phone, picked up|Go ahead, call your own office.|5
phone|call.missed|A missed call|You missed one. Watch what they get.|4 o5 i5
phone|voicemail|Voicemail, to read|You don't have to listen. Read it.|2
phone|agent.voice|What the AI says|This is the first thing they hear. Say it your way.|1
customers|contact.card|One customer, everything|Everything about one customer, before you pick up.|3 c4
customers|contact.find|Find anybody|Two letters of a name. There they are.|2
customers|contact.note|A private note|Write what you really think. The customer never sees it.|1
customers|contact.list|A list that fills itself|Everybody who didn't come back. Watch them line up.|3 g4 i4
customers|contact.excel|My old Excel|Your old Excel, in one move. This one's mine, yours comes in the same way.|2 c3
customers|contact.twins|One person, twice|The same man, twice. With two phone numbers.|1
customers|contact.company|A company, its people|One company, and everybody who calls you from there.|1 c3 b2 s3
customers|contact.labels|Labels|One word on a customer, and you find all of them.|1
board|deal.board|The board|Every one of them, and where it's stuck.|5
board|deal.card|One that waits|This one stands there too long. Now it says something.|3
board|deal.lost|Lost, and why|You lost it. Want to know why, the last ten times?|2 c3 o3
board|month|This month's money|This is what comes in this month, if they all say yes.|3
calendar|day|The calendar|What's on today? One look.|4 i6 f5 t4 o4
calendar|book|They book alone|You sleep, they book. Only hours you're really free.|3 i6 t4 c3 g1 w0
calendar|book.deposit|A deposit when booking|They pay a little now, so they come.|2 i5 r4 f5 w0 g0
calendar|class|Places in a group|Ten places, nine taken. Who gets the last one?|0 t7 f2
itself|rule|Text them by itself|Three boxes: when it happens, how long to wait, what goes out.|4
itself|rule.sets|What one text starts|One message comes in. Watch what happens by itself.|4
itself|rule.say|Say it, it's built|Say what should happen. It writes the steps.|3
itself|rule.ready|Ready ones for me|Some that fit your business. Which one first?|2
itself|rule.week|A week goes by|A whole week, in twenty seconds. Look what goes out.|2
itself|rule.friday|Friday it rests|Friday at one it goes to sleep. Sunday it goes on.|2
itself|rule.list|What runs by itself|All that runs by itself, each with a switch.|1
itself|rule.did|Who got what|Who got what, and who answered. Look.|1
itself|rule.rest|Closed for a few days|You close for a week. So does all of this.|1
ai|agent.talk|The AI that answers|Be a difficult customer. Go.|4
ai|knowledge.gap|What it doesn't know|One question it couldn't answer. You tell it once.|2
ai|knowledge.reads|It reads my website|It reads your website, so you don't have to explain yourself.|2
ai|agent.log|Every word it said|Every word it said, to read. Nothing behind your back.|1
ai|ai.limit|A limit in dollars|You say fifty dollars. At fifty it stops.|1
ai|office.morning|Answers every morning|The same answer every morning. Nobody has to call you.|2
ai|office.job|Office work by itself|It does the boring part of the office.|2 c3
ai|own.claude|In Claude or ChatGPT|You already ask an AI things? Now ask it about your customers.|1
money|invoice.owing|Who owes me?|Want to see what's yours, and isn't here yet?|5 w1 g2
money|estimate.yes|A price and a yes|One yes on the phone, and the bill writes itself.|3 o6 f5 c4 b3 g2 w0
money|invoice.pay|A bill, by text|Say who and how much. It's on their phone.|4 w1
money|paper.sign|Sign on the phone|Sign here. With your finger.|3 r6 c6 o5 b5 f4 t3 g0 w0
money|invoice.thirds|Three payments|A third, a third, a third. Nobody counts on his fingers.|2 o6 f4 r1
money|invoice.monthly|The same bill monthly|It's the first of the month. You didn't write one bill.|2 r6 t5 c4 s2 o1
money|pay.monthly|What comes in monthly|All that comes in by itself, every month.|1 t4 r3
money|price.list|My price list|Your prices, once. Then everybody in the office says the same number.|2 g3 i3
money|pay.link|A link to pay|One link. They pay, you see it.|3 g4 t3
money|gift.card|Gift cards|A gift card, and what's still on it.|0 g4 w4 i3 f3
money|coupon|A coupon|Ten percent, only until Thursday. And only once.|0 g4 w5 f2 i2
money|cart.left|Left without paying|Somebody filled a cart and left. Watch who comes back.|0 w8 g2
money|order.out|Orders to pack|Paid, and waiting to be packed.|0 w7 g3
money|own.books|QuickBooks|Your accountant gets it without calling you.|2 c2 o3
known|review.ask|Ask for a review|The work is done. Ask now, in a week it's forgotten.|4
known|review.answer|A bad review|Somebody wasn't so happy. Don't write anything yet. Let it write first.|2
known|review.stars|My stars|This is what they read before they call you.|1
known|review.site|Reviews on my website|The good ones belong on your website.|1
known|text.many|One text to many|One text. To everybody, or only to one town.|3 g5 f4 t4 w4
known|email.many|One email to all|One mail to all your customers. And you see who answers.|2 w4 g3 t3 c3
known|post|One post, everywhere|One post. Facebook, Instagram, your Google page. Once.|2 g3 f3
known|post.week|A week of posts|Five posts, for the whole week. One press.|1 g2 f2
known|ad|An ad on Google|What you give a day, and who asked for it. Press plus.|2 o3 i3
known|offer.clock|An offer that ends|An offer without an end is no offer. This one runs.|1 g3 w4
known|link|Who pressed the link|Be the customer, press the link. Now look who pressed it.|1
known|listings|My number, everywhere|Your old number still stands somewhere. One press.|1 i2 g2
site|page|My website|Your page, the way it looks on a phone.|3
site|form|A form that lands here|Be the customer, fill it in. Then look what the office has.|3 c4
site|chatbox|A chat on my website|Be the customer. Ask it what you cost.|3 w4
site|visits|Who looked at it|These looked at your website. Did anybody tell you?|1 w3
site|quiz|A few questions first|A few questions, and you know what they want before you call.|1 c3 b3 f2
site|form.answers|What they wrote|Who filled something in, and what did they say? Here.|1
site|survey|How did we do?|How was it? One press, and you know.|1 i2 f2
site|portal|Their own page|This is what your customer sees. A bill, a paper, the next time.|2 c5 r5 t3
site|app|My own app|Your name and your sign, on their phone.|1 t3 g2
site|shop|A small shop|Your shelf, open at two in the morning.|1 g5 w4 i1 o0
site|files|Pictures and papers|Your pictures and papers, by the customer. Not in somebody's phone.|2 o4 c4 r3
site|course|Lessons on video|You explain the same thing to everybody? Once, on video.|0 t5 c1
site|event|An evening with places|They signed up, and now they come in. Press who's here.|0 t5 f4
office|tasks|A task, said out loud|Say it. Before you forget it.|4
office|project|A project, step by step|Something big, in small steps. Who does what, and which day.|2 o3 c3 f4
office|ticket|A complaint|This one still waits for an answer. Let it write.|2 r5 w3 g2
office|just|What just happened|You were on the phone for ten minutes. This happened.|2
office|morning|My first number|What do you want to see first in the morning? Only that.|3
office|report|My numbers|What came in this month? And from where? Press Where.|3
office|own.who|Who may see what|He sees his work. Not your money.|2 o3
office|own.leaves|Somebody leaves|Somebody left on Friday. The customers didn't.|2 b3 c3
office|pocket|In my pocket|Everything you saw, on your phone.|2
field|work.day|Who's where today|Who's where today, and who's sitting in the van?|0 o7
field|work.onway|On my way|He presses one button in the van. They get a text.|0 o6
field|work.request|A picture turns into work|They sent a picture. Make it a job.|0 o4
field|work.done|Done, the bill is out|He's still in the driveway, and the bill is there.|0 o6
field|work.job|The checklist|Did he turn the water back on? He has to tick it.|0 o3
field|work.route|The shortest way|The same stops. Less driving.|0 o4
field|work.sick|Somebody is sick|One man is out. All his customers. Watch.|0 o4
field|work.hours|Hours for payroll|Friday noon, and the hours are counted.|0 o3 s2
field|work.area|Where I work|This town yes, that one no. It won't book you there.|0 o2
own|thing.lines|Only my business has this|This is only for a business like yours.|5
own|own.list|My own list|What do you have in a notebook? It gets its own list.|4
own|own.date|A date that speaks up|A date is coming. Who tells them?|3 c5 r5 i2
own|own.field|My own field|What do you ask everybody? It gets its own place.|2
own|own.look|My name and color|Your name on top. And your color on everything they see.|3
own|own.menu|Only what I need|What don't you need? Say it, and it's gone.|3
`;
export const OFFERS: Offer[] = T.trim().split('\n').map((l) => { const [area, piece, pick, say, fits] = l.split('|'); return { area: area as Area, piece, pick, say, fits }; });
const weight = (o: Offer, kinds: string) => { const [all, ...more] = o.fits.split(' '), w = new Map(more.map((x) => [x[0], Number(x.slice(1))])); const l = [...kinds].map((k) => w.get(k)).filter((x): x is number => x !== undefined); return l.length ? Math.max(...l) : Number(all); };
/** What he wants most (troubles.ts) pulls its own areas up. */
const WANT: Record<string, Area[]> = { more: ['phone', 'messages', 'known', 'site', 'board'], paid: ['money', 'itself', 'board'], less: ['calendar', 'field', 'office', 'itself', 'own'] };
/** What leads on from what: the area behind it comes easier. */
const THEN: Partial<Record<Area, Area[]>> = { messages: ['phone', 'itself', 'customers'], phone: ['calendar', 'ai', 'messages'], board: ['money', 'itself'], calendar: ['messages', 'field', 'money'], money: ['itself', 'known', 'board'], known: ['site', 'messages'], site: ['phone', 'customers', 'ai'], itself: ['messages', 'money', 'ai'], office: ['own', 'calendar'], field: ['money', 'office'], own: ['itself', 'customers'], ai: ['phone', 'site'], customers: ['known', 'board'] };

export interface Him { trade: string; kinds?: string; want?: string; shown: string[]; no: string[]; /** Areas he said no to. */ noArea: Area[]; /** Pages his business doesn't have (kit.ts, away). */ away: string[]; id?: ID }
const at = (o: Offer) => { const a = pieces().get(o.piece)?.at; return typeof a === 'string' ? a.split('?')[0] : ''; };
/** The best ones for him now, each from another corner of Kleegr. */
export function fitting(h: Him, n = 3): Offer[] {
  const kinds = h.kinds ?? KIND[h.trade] ?? '', by = new Map(OFFERS.map((o) => [o.piece, o])), last = [...h.shown].reverse().map((p) => by.get(p)?.area).find(Boolean), seen = (a: Area) => h.shown.filter((p) => by.get(p)?.area === a).length;
  const l = OFFERS.filter((o) => pieces().has(o.piece) && !h.shown.includes(o.piece) && !h.no.includes(o.piece) && weight(o, kinds) > 0 && !h.away.some((x) => x && at(o) === x.split('?')[0]))
    .map((o) => ({ o, w: weight(o, kinds) + (h.want && WANT[h.want]?.includes(o.area) ? 1.5 : 0) + (last && THEN[last]?.includes(o.area) ? 1.2 : 0) - seen(o.area) * 1.1 - (last === o.area ? 1.5 : 0) - (h.noArea.includes(o.area) ? 4 : 0) })).sort((a, b) => b.w - a.w);
  const out: Offer[] = []; for (const { o } of l) { if (out.length === n) break; if (!out.some((x) => x.area === o.area)) out.push(o); } for (const { o } of l) { if (out.length >= n) break; if (!out.includes(o)) out.push(o); } return out;
}

/** "Only the calendar": the piece he means, by the words people use for it. A whole page when there's no piece for it. */
const CALLED: [RegExp, string][] = [
  [/calendar|appointments?|schedule|my day|today/, 'day'], [/board|pipeline|deals?|jobs?|leads?/, 'deal.board'], [/who owes|unpaid|owing|money|get(ting)? paid|late (bills|payers)/, 'invoice.owing'], [/invoices?|bills?|billing/, 'invoice.owing'], [/estimates?|quotes?|prices?|proposals?/, 'estimate.yes'],
  [/whats ?app/, 'whatsapp'], [/status/, 'status.write'], [/e-?mails?|gmail|outlook/, 'email'], [/texts?|sms|messages?|chats?|inbox|conversations?/, 'talk'], [/phones?|calls?|calling/, 'call'], [/voice ?mails?/, 'voicemail'], [/customers?|contacts?|clients?|patients?|people|names/, '/contacts'],
  [/automations?|by itself|automatic(ally)?|workflows?|rules?/, 'rule.list'], [/reviews?|stars|google page|reputation/, 'review.ask'], [/tasks?|to ?dos?|to-dos?/, 'tasks'], [/projects?/, 'project'], [/tickets?|complaints?|help ?desk/, 'tickets'], [/reports?|numbers|statistics|dashboard/, 'report'],
  [/web ?sites?|landing page|my page/, 'page'], [/forms?/, 'form'], [/booking( page)?|book (online|alone)/, 'book'], [/contracts?|agreements?|sign(ing|ature)?s?|documents?|papers?/, 'paper.sign'], [/ads?|advertis(ing|ements?)/, 'ad'], [/posts?|social|facebook|instagram/, 'post'], [/ai|robot|assistant|bot/, 'agent.talk'],
  [/routes?|drivers?|crews?|workers?|field/, 'work.day'], [/pictures?|files?|photos?/, 'files'], [/menu/, 'own.menu'], [/store|shop/, 'shop'], [/coupons?/, 'coupon'], [/gift cards?/, 'gift.card'],
];
export function thing(said: string, lists: string[] = []): { piece: string; args: Record<string, unknown> } | undefined {
  const w = said.toLowerCase().replace(/[^a-z0-9 -]/g, ' ').trim(); if (!w) return undefined; const own = lists.find((x) => w.includes(x.toLowerCase()) || w.includes(x.toLowerCase().replace(/s$/, ''))); if (own) return { piece: 'own.list', args: { list: own } };
  const hit = CALLED.find(([re, p]) => new RegExp(`\\b(?:${re.source})\\b`).test(w) && (p.startsWith('/') || pieces().has(p))); return hit && { piece: hit[1], args: {} };
}
