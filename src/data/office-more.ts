/** The deeper parts of marketing, sites and courses: emails one after the other, folders, what a course costs, news to the learners, who writes the blog, the chat boxes. Made out of the same business plan. */
import type { Contact, ID, Product } from '@/types';
import { siteOf } from './addresses';
import type { BusinessPlan } from './business';
import { at, DAY, MIN, startOfDay, weekday } from './hours';
import { int } from './rand';

/** Emails (or texts) that go out one after the other. `day` counts from the day somebody came in. */
export interface SequenceStep { id: ID; day: number; hour: number; by: 'email' | 'sms'; subject: string; body: string }
export interface Sequence { id: ID; name: string; on: boolean; /** Who gets in by himself: a tag, a source, or nobody. */ from: string; steps: SequenceStep[]; people: { contactId: ID; at: string; done: number; out?: boolean }[] }
export type FolderOf = 'snippets' | 'links' | 'campaigns' | 'forms' | 'surveys' | 'quizzes' | 'pages' | 'funnels' | 'webinars' | 'blog' | 'voiceAgents' | 'chatAgents' | 'templates' | 'stores';
export interface Folder { id: ID; name: string; of: FolderOf; ids: ID[] }
/** What people pay to get into one or more courses. */
export interface Offer { id: ID; name: string; /** It isn't shown under Discover in the portal, only by its link. */ hide?: boolean; courseIds: ID[]; kind: 'free' | 'once' | 'monthly' | 'parts'; price: number; parts?: number; on: boolean; sold: { contactId: ID; at: string }[] }
export interface CourseNews { id: ID; courseId: ID; title: string; body: string; at: string; to: number }
export interface CourseComment { id: ID; courseId: ID; lessonId: ID; by: ID; text: string; at: string; answer?: string; hidden?: boolean }
export interface Author { id: ID; name: string; about: string }
export interface BlogKind { id: ID; name: string }
export type ChatKind = 'all' | 'text' | 'live' | 'facebook' | 'instagram' | 'whatsapp' | 'voice';
export interface ChatWidget { id: ID; name: string; kind: ChatKind; on: boolean; at: string; seen: number; opened: number; talks: number; /** Its own look and words. What isn't here is as in the first box of the website. */ look?: Partial<ChatLook>; /** Only on these pages. None: on all. */ pages?: ID[]; /** Who wrote in it here, the newest first. */ who?: { contactId: ID; at: string; first: string; way: string }[] }
export interface ChatLook { color: string; side: 'left' | 'right'; greeting: string; asks: string[]; /** On top. None: the name of the business. */ title: string; /** The greeting stands beside the button before it's opened. */ peek: boolean; /** What it asks before the first words. */ form: ('phone' | 'email')[]; /** A line to tick: he may be texted. */ okay: boolean; thanks: string; /** What it says when nobody is there. */ away: string; /** The ways in the all-in-one box. */ ways: ChatWay[] }
export type ChatWay = 'chat' | 'text' | 'whatsapp' | 'call' | 'email';
/** One look of the business: the logo, the colors, the letters, and the way it talks. */
export interface Brand { id: ID; name: string; main: boolean; letters: string; colors: string[]; heads: string; text: string; tone: string[]; say: string; never: string; at: string }

/** A page where customers say a few words into their phone. */
export interface Collector { id: ID; name: string; asks: string[]; on: boolean; seen: number; at: string }

/** Affiliate Manager. What somebody gets for a customer he brings: a part of every bill, or one sum when the first bill is paid. `days`: paid out so many days after the money came in. */
export interface PartnerCampaign { id: ID; name: string; kind: 'percent' | 'flat'; amount: number; every: boolean; days: number; on: boolean; at: string; page: string; about: string }
/** Somebody who brings customers. His link carries his code; whoever comes over it stands under `brought`. */
export interface Partner { id: ID; name: string; email: string; phone: string; contactId?: ID; code: string; in: ID[]; at: string; off?: boolean; clicks: number; brought: { contactId: ID; at: string; campaign: ID }[] }
export interface Payout { id: ID; partnerId: ID; amount: number; at: string; how: 'Check' | 'Zelle' | 'Bank' | 'Credit' }
/** What a partner can send around: a picture, words for WhatsApp, an email. */
export interface PartnerMedia { id: ID; name: string; kind: 'words' | 'picture' | 'email'; words: string; at: string; campaign?: ID }

/** A funnel: pages one after the other. `in`: who went on from that step. */
export interface FunnelStep { id: ID; name: string; pageId: ID; /** A second page against the first: how many percent get it. */ other?: ID; split?: number; in: ID[] }
export interface Funnel { id: ID; name: string; steps: FunnelStep[]; at: string }

export interface OfficeMore { funnels: Funnel[]; partnerCampaigns: PartnerCampaign[]; partners: Partner[]; payouts: Payout[]; partnerMedia: PartnerMedia[]; collectors: Collector[]; sequences: Sequence[]; folders: Folder[]; offers: Offer[]; courseNews: CourseNews[]; courseTalk: CourseComment[]; authors: Author[]; blogKinds: BlogKind[]; chats: ChatWidget[]; brands: Brand[] }

export function officeMore(p: BusinessPlan, x: { contacts: Contact[]; products: Product[] }, o: { courses: { id: ID; name: string; price: number; lessons: { id: ID }[] }[]; blog: { id: ID }[]; links: { id: ID }[] }): OfficeMore {
  const now = Date.now(), iso = (t: number) => new Date(t).toISOString(), C = (i: number) => x.contacts[i % x.contacts.length], ago = (key: string, from: number, to: number) => iso(Math.min(now - 9 * MIN, weekday(at(startOfDay(now) - int(key, from, to) * DAY + 3 * 3600e3, int(`${key}t`, 560, 1040)))));
  const S = x.products.filter((q) => q.kind === 'service'), s = (i: number) => (S[i % S.length] ?? x.products[0])?.name ?? 'our work', web = siteOf(p.name), low = (w: string) => (/^[A-Z][a-z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w);
  const step = (id: string, day: number, hour: number, by: 'email' | 'sms', subject: string, body: string): SequenceStep => ({ id, day, hour, by, subject, body });
  const sequences: Sequence[] = [
    { id: 'seq_1', name: 'New customer, the first two weeks', on: true, from: 'Tag: new', steps: [
      step('sq_1', 0, 600, 'email', '{first}, good to have you', `Hi {first},\n\nThank you for writing to us. A person reads every message here, and you get an answer the same day.\n\nIf it can't wait, call us or just answer this email.\n\n${p.name}`),
      step('sq_2', 2, 660, 'email', `What people ask us about ${low(s(1))}`, `Hi {first},\n\nThree questions we hear every week:\n\n1. What does it cost? You get the price in writing before anything starts.\n2. When can you come? Most of the time this week.\n3. What if something isn't right? Then we make it right.\n\nPick a time: ${web}/book`),
      step('sq_3', 5, 690, 'sms', '', `Hi {first}, still thinking about it? Just answer here, a person reads it. ${p.name}`),
      step('sq_4', 12, 660, 'email', 'One thing before we leave you alone', `Hi {first},\n\nNow isn't the time? No problem. When it is, this is the shortest way: ${web}/book\n\n${p.name}`),
    ], people: [[1, 0], [3, 1], [6, 2], [9, 5], [12, 6], [14, 9], [17, 13], [20, 15]].map(([i, d]) => ({ contactId: C(i).id, at: ago(`sq${i}`, d, d), done: d >= 12 ? 4 : d >= 5 ? 3 : d >= 2 ? 2 : 1, ...(i === 9 ? { out: true } : {}) })) },
    { id: 'seq_2', name: 'Was here, then quiet', on: false, from: 'Nobody by himself', steps: [
      step('sq_5', 0, 630, 'email', '{first}, how is everything?', `Hi {first},\n\nIt's been a while. Is everything still the way it should be? If not, write back one line.\n\n${p.name}`),
      step('sq_6', 7, 660, 'email', `This month: ${low(s(2))}`, `Hi {first},\n\nWe have a few places open for ${low(s(2))} this month. You were here before, so you hear it first.\n\n${web}/book`),
    ], people: [] },
  ];
  const c1 = o.courses[0], c2 = o.courses[1], L = c1?.lessons ?? [];
  const offers: Offer[] = c1 ? [
    { id: 'off_1', name: 'For customers, free', courseIds: [c1.id], kind: 'free', price: 0, on: true, sold: Array.from({ length: 6 }, (_, i) => ({ contactId: C(i * 3 + 2).id, at: ago(`of${i}`, 3, 60) })) },
    { id: 'off_2', name: 'Everything we teach, one price', courseIds: o.courses.map((q) => q.id), kind: 'once', price: 149, on: true, sold: Array.from({ length: 4 }, (_, i) => ({ contactId: C(i * 5 + 4).id, at: ago(`og${i}`, 5, 80) })) },
    { id: 'off_3', name: 'A question any time, by the month', courseIds: [c1.id], kind: 'monthly', price: 29, on: false, sold: [] },
  ] : [];
  const courseNews: CourseNews[] = c1 ? [{ id: 'news_1', courseId: c1.id, title: 'A new lesson is there', body: 'It\'s short, seven minutes. Tell us what else you\'d like to know.', at: ago('cn1', 4, 8), to: 9 }, ...(c2 ? [{ id: 'news_2', courseId: c2.id, title: 'We start on Monday at nine', body: 'Go through the first two lessons before. Coffee is on us.', at: ago('cn2', 12, 20), to: 4 }] : [])] : [];
  const courseTalk: CourseComment[] = c1 && L.length ? [
    { id: 'ct_1', courseId: c1.id, lessonId: L[Math.min(1, L.length - 1)].id, by: C(5).id, text: 'Is that the same for a small place?', at: ago('ck1', 1, 3) },
    { id: 'ct_2', courseId: c1.id, lessonId: L[0].id, by: C(8).id, text: 'Short and clear, thank you!', at: ago('ck2', 5, 9), answer: 'Thank you! The next one is just as short.' },
  ] : [];
  const authors: Author[] = [{ id: 'au_1', name: p.owner, about: `Runs ${p.name}. Writes the way he talks to customers.` }, { id: 'au_2', name: 'The office', about: 'Prices, days, papers: everything one asks before one starts.' }];
  const blogKinds: BlogKind[] = [{ id: 'bk_1', name: 'Before you decide' }, { id: 'bk_2', name: 'How it works' }, { id: 'bk_3', name: 'News' }];
  const chats: ChatWidget[] = [{ id: 'chat_1', name: 'On every page', kind: 'all', on: true, at: ago('cw1', 30, 90), seen: 1284, opened: 211, talks: 74 }, { id: 'chat_2', name: 'Only on the price page', kind: 'text', on: false, at: ago('cw2', 10, 25), seen: 163, opened: 38, talks: 12 }];
  const brands: Brand[] = [{ id: 'brand_1', name: p.name, main: true, letters: 'Inter', colors: [p.color, '#0f172a', '#f8fafc'], heads: 'Inter', text: 'Inter', tone: ['Friendly', 'Short', 'Plain words'], say: 'The price in writing before we start. A person answers the same day.', never: 'Cheapest, guaranteed, act now', at: ago('br1', 20, 70) }];
  const folders: Folder[] = [{ id: 'fold_1', name: 'For the phone', of: 'snippets', ids: [] }, ...(o.links[2] ? [{ id: 'fold_2', name: 'Offers', of: 'links' as const, ids: [o.links[2].id] }] : []), ...(o.blog[0] ? [{ id: 'fold_3', name: 'For the website', of: 'blog' as const, ids: [o.blog[0].id] }] : [])];
  const collectors: Collector[] = [{ id: 'coll_1', name: 'After the work', asks: ['What did we do for you?', 'How was it?', 'Would you send your brother to us?'], on: true, seen: 31, at: ago('co1', 20, 60) }];
  // who brings customers: a few he knows. The ones who came by a word of somebody ("Referral") came over them.
  const partnerCampaigns: PartnerCampaign[] = [
    { id: 'pc_1', name: 'Send us a customer', kind: 'percent', amount: 10, every: false, days: 14, on: true, at: ago('pc1', 110, 130), page: '/', about: 'Ten percent of the first bill, as soon as it\'s paid.' },
    { id: 'pc_2', name: 'For the trade', kind: 'flat', amount: 75, every: false, days: 30, on: true, at: ago('pc2', 60, 80), page: '/book', about: 'For everybody who works with the same customers.' },
  ];
  const sent = x.contacts.filter((c) => c.source === 'Referral').slice(0, 14), give = x.contacts.filter((c) => c.source !== 'Referral' && c.firstName && !c.dnd), P = [4, 11, 18, 25].map((i) => give[i % Math.max(1, give.length)]).filter((c, i, l) => c && l.indexOf(c) === i), short = (c: Contact) => `${c.firstName}${c.lastName.slice(0, 1)}`.toLowerCase().replace(/[^a-z]/g, '');
  const over = (i: number) => (_: Contact, k: number) => (i === 0 ? k % 2 === 0 : i === 1 ? k % 4 === 1 : i === 2 ? k % 4 === 3 : false);
  const partners: Partner[] = P.map((c, i) => ({ id: `part_${i + 1}`, name: `${c.firstName} ${c.lastName}`.trim(), email: c.email, phone: c.phone, contactId: c.id, code: `${short(c)}${i + 1}`, in: [i === 1 ? 'pc_2' : 'pc_1'], at: ago(`pt${i}`, 70, 100), clicks: [64, 41, 18, 0][i] ?? 0, brought: sent.filter(over(i)).map((y) => ({ contactId: y.id, at: y.createdAt, campaign: i === 1 ? 'pc_2' : 'pc_1' })) }));
  const partnerMedia: PartnerMedia[] = [
    { id: 'pm_1', name: 'A few words for WhatsApp', kind: 'words', words: `I use ${p.name} myself and I'm happy with them. Tell them I sent you: {link}`, at: ago('pm1', 50, 70) },
    { id: 'pm_2', name: 'Picture with the link', kind: 'picture', words: `${p.name}. ${s(0)}.`, at: ago('pm2', 40, 60) },
    { id: 'pm_3', name: 'Email to a friend', kind: 'email', words: `Hi,\n\nyou asked me who does ${low(s(0))} for us. It's ${p.name}, and I'd take them again.\n\nHere's the link: {link}`, at: ago('pm3', 20, 40), campaign: 'pc_1' },
  ];
  const funnels: Funnel[] = [{ id: 'fun_1', name: `From the first question to a time`, at: ago('fu1', 6, 20), steps: [{ id: 'fs_1', name: 'Sign up', pageId: 'page_2', in: [] }, { id: 'fs_2', name: 'Pick a time', pageId: 'book', in: [] }] }];
  return { funnels, partnerCampaigns, partners, payouts: [], partnerMedia, collectors, sequences, folders, offers, courseNews, courseTalk, authors, blogKinds, chats, brands };
}
