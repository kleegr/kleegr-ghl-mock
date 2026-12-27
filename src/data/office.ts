/** Everything of the office and marketing pages, made out of the same business plan. Made up; nothing on a Friday afternoon or a Saturday. */
import type { Contact, FormDef, ID, Product, Project, User } from '@/types';
import { siteOf } from './addresses';
import type { BusinessPlan } from './business';
import type { OfficeWords } from './industries/office-words';
import { at, DAY, MIN, startOfDay, weekday, workday } from './hours';
import { chance, int, pick } from './rand';
import { officeMore, type OfficeMore } from './office-more';
import { aiMore, type AiMore } from './more/ai';
import { bookMore, type BookMore } from './more/book';
import { moneyMore, type MoneyMore } from './more/money';
import { peopleMore, type PeopleMore } from './more/people';

export * from './office-more';
export * from './more/ai';
export * from './more/book';
export * from './more/money';
export * from './more/people';

export interface Doc { id: ID; kind: 'doc' | 'sop'; title: string; body: string; steps?: string[]; by: ID; updatedAt: string; status?: 'draft' | 'review' | 'approved' | 'archived' }
export interface Goal { id: ID; name: string; dueAt: string; projectIds: ID[]; target: number; now: number; unit: string }
export type Place = 'facebook' | 'instagram' | 'linkedin' | 'google' | 'youtube' | 'pinterest' | 'threads' | 'tiktok';
/** What somebody wrote under a post, and what he answered. */
export interface PostTalk { id: ID; who: string; words: string; at: string; answer?: string; hidden?: boolean }
export interface SocialPost { id: ID; text: string; to: Place[]; at: string; status: 'draft' | 'planned'; picture?: string; likes: number; answers: number; /** The first line under it, by himself. */ first?: string; /** Comes again by itself. */ again?: 'day' | 'week' | 'month'; /** Somebody has to say yes before it goes out. */ waits?: boolean; /** Out of the queue that never runs empty. */ queue?: boolean; /** What people wrote under it, once he answered or hid something. */ talk?: PostTalk[]; /** Other words for one place. */ own?: Partial<Record<Place, string>>; /** More pictures than the first. */ pics?: string[]; video?: boolean; kind?: 'post' | 'story' | 'reel'; /** Who has to say yes, and what was said to him; what he wrote when he said no. */ by?: ID; note?: string; denied?: string; /** All that belong to one repeating post. */ series?: ID; /** Where it couldn't go out. */ failed?: Place[]; /** The button on the Google listing. */ button?: string }
export interface TriggerLink { id: ID; name: string; to: string; clicks: { contactId: ID; at: string }[] }
export interface MediaFile { id: ID; name: string; folder: string; kind: 'picture' | 'pdf' | 'sheet' | 'video'; kb: number; at: string; contactId?: ID; /** What it shows, when it was made in Creator Studio. */ look?: string }
export interface Quiz { q: string; options: string[]; right: number }
export interface Lesson { id: ID; title: string; minutes: number; text: string; quiz?: Quiz[]; homework?: string; /** The chapter it's in. */ mod?: ID; video?: string; pic?: string; files?: { name: string; src?: string }[]; /** Nobody sees it yet. */ off?: boolean; /** How much of the quiz has to be right, in percent. */ pass?: number }
/** A learner: what's done, how the quizzes went, what he sent in, and when he was there last. */
export interface Learner { contactId: ID; at: string; done: ID[]; last?: string; marks?: Record<ID, number>; wrote?: Record<ID, { text: string; at: string; ok?: boolean; back?: string }>; nudged?: string }
export interface Course { id: ID; name: string; about: string; price: number; published: boolean; lessons: Lesson[]; students: Learner[]; createdAt: string; cover?: string; /** Chapters. A chapter can open some days after somebody joined. */ mods?: { id: ID; name: string; days?: number; off?: boolean }[]; teacher?: { name?: string; about?: string } }
export interface GroupPost { id: ID; by: ID; text: string; at: string; likes: number; answers: { id: ID; by: ID; text: string; at: string }[]; title?: string; pic?: string; /** In which channel. None: the first one. */ in?: ID; pinned?: boolean; /** Who pressed the heart since it's here. */ hearts?: ID[] }
export interface Group { id: ID; name: string; about: string; members: ID[]; posts: GroupPost[]; cover?: string; channels?: { id: ID; name: string; /** Only the office writes there. */ only?: boolean }[]; /** Asks first, and is let in by hand. */ closed?: boolean; asks?: ID[]; /** Who helps to keep order. */ heads?: ID[]; courses?: ID[]; seen?: number }
/** Kinds of tickets, each with its own price. Without them there's one price for everybody. */
export interface Ticket { id: ID; name: string; price: number; /** How many of them there are; without it as many as there are places. */ many?: number }
export interface OfficeEvent { tickets?: Ticket[]; id: ID; name: string; about: string; place: string; at: string; places: number; price: number; guests: { contactId: ID; at: string; here?: boolean; /** What he paid. */ paid?: number; /** Which ticket he took. */ ticket?: ID }[]; cover?: string; /** Which words go out by themselves. None said: all of them. */ tells?: { day?: boolean; hour?: boolean; after?: boolean }; /** Who was invited, by text or email. */ asked?: { contactId: ID; at: string }[]; seen?: number; /** What was asked while it was on. */ talk?: { by: ID; text: string; at: string; answer?: string }[] }
export interface PortalLogin { id: ID; contactId: ID; invitedAt: string; lastAt?: string }
export interface SavedReport { id: ID; name: string; parts: string[]; createdAt: string }
export interface QrCode { id: ID; name: string; to: string; scans: number; /** How it looks. */ look?: { color?: string; back?: string; logo?: boolean; frame?: 'none' | 'line' | 'box'; words?: string }; /** Every scan since it's here, the newest first. */ hits?: { at: string; by?: ID }[]; /** The words a text or an email starts with. */ says?: string }
export interface BlogPost { id: ID; title: string; body: string; published: boolean; at: string; authorId?: ID; kindId?: ID; /** What stands under it in Google. */ line?: string; /** Built out of parts. */ rows?: import('./bits').Row[]; cover?: string; tags?: string[]; seen?: number; /** The day it goes online by itself. */ plan?: string }
export interface Ad { id: ID; name: string; place: 'google' | 'facebook'; budget: number; on: boolean; spent: number; seen: number; clicks: number; leads: number; words: string; head?: string; pic?: string; button?: string; goal?: 'leads' | 'visits' | 'messages'; /** Where a press leads: a form, a page, the booking. */ to?: string; /** Miles around the town, and who sees it. */ near?: number; ages?: [number, number]; from?: string; until?: string; /** Google and Facebook look at it first. */ review?: boolean; at?: string; /** Who came by it, the newest first. */ who?: { contactId: ID; at: string }[] }
export interface Clip { id: ID; contactId: ID; at: string; status: 'sent' | 'came'; seconds?: number; words?: string; onSite?: boolean }
/** The same name, address and number everywhere, or not. */
export interface Listing { id: ID; place: string; /** Only when another one stands there. */ phone: string; right: boolean; what?: string }
export interface GoogleStep { id: ID; label: string; help: string; done: boolean; text?: string }
/** An address that leads somewhere else, and his own domains. */
export interface Redirect { id: ID; from: string; to: string; used: number; at?: string }
export interface Domain { id: ID; name: string; for: string; ok: boolean }
/** Given to whoever finished. */
export interface Certificate { id: ID; name: string; courseId: ID; words: string; given: { contactId: ID; at: string; /** How often it was looked at and passed on. */ seen?: number; shared?: number }[]; look?: { style?: 'classic' | 'modern' | 'dark'; color?: string; head?: string; sign?: string; role?: string; seal?: boolean } }
export interface Timer { id: ID; name: string; ends: string; color: string; /** It runs from the moment each one opens it, so many minutes. */ minutes?: number; ink?: string; /** Which parts stand on it. */ units?: ('days' | 'hours' | 'minutes' | 'seconds')[]; round?: number; /** What stands there when it's over. None: zeros. */ after?: string; /** Words over it. */ top?: string }


export interface OfficeData extends OfficeMore, MoneyMore, BookMore, AiMore, PeopleMore {
  docs: Doc[]; goals: Goal[]; posts: SocialPost[]; links: TriggerLink[]; files: MediaFile[]; courses: Course[]; groups: Group[]; events: OfficeEvent[];
  portal: PortalLogin[]; reports: SavedReport[]; qrCodes: QrCode[]; blog: BlogPost[]; ads: Ad[]; timers: Timer[]; clips: Clip[]; listings: Listing[]; google: GoogleStep[]; redirects: Redirect[]; domains: Domain[]; certificates: Certificate[]; surveys: FormDef[]; quizzes: FormDef[];
  /** What the shop shows on the website, and the box to write in. */
  shop: { open: boolean; hidden: ID[]; note: string; /** These stand in it, and what he adds himself. */ show?: ID[]; /** How it looks and how often it was opened. */ look?: { title?: string; color?: string; cols?: 2 | 3 | 4; picture?: string; button?: string; sort?: 'name' | 'price' | 'new' }; seen?: number }; chatBox: { on: boolean; greeting: string; color: string; side: 'left' | 'right'; asks: string[] };
}

const low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

export function officeData(p: BusinessPlan, x: { contacts: Contact[]; users: User[]; products: Product[]; projects: Project[] }): OfficeData {
  const now = Date.now(), today = startOfDay(now), iso = (t: number) => new Date(t).toISOString(), C = (i: number) => x.contacts[i % x.contacts.length], office = x.users.filter((u) => !u.field);
  const past = (key: string, from: number, to: number) => iso(Math.min(now - 7 * MIN, weekday(at(today - int(key, from, to) * DAY + 3 * 3600e3, int(`${key}t`, 545, 1050))))), soon = (days: number, minute: number) => { let d = workday(days, now); if (minute > 720 && new Date(d).getDay() === 5) d = workday(1, d); return iso(at(d, minute)); }; // never a Friday evening
  const S = x.products.filter((s) => s.kind === 'service'), s = (i: number) => S[i % S.length], n = (i: number) => low(s(i).name), one = low(p.work.one), many = low(p.work.many), town = p.town, last = office[1]?.name.split(' ')[0] ?? 'the office', own: OfficeWords | undefined = p.office && JSON.parse(JSON.stringify(p.office).replace(/\{town\}/g, town));

  const docs: Doc[] = ([
    ['doc', 'What we charge', S.slice(0, 8).map((q) => `${q.name}: ${q.price ? `$${q.price.toLocaleString('en-US')}` : 'no charge'}`).join('\n'), undefined],
    ['doc', 'Questions customers ask', p.faq.map((q) => `${q.q}\n${q.a}`).join('\n\n'), undefined],
    ['sop', 'Somebody calls for the first time', 'So that nobody gets lost between the phone and the board.', ['Ask for the name and what it\'s about', `Put it on the board "${p.board.name}"`, 'Offer two times, not "when is good for you?"', 'Send the time by text before you hang up']],
    ['sop', 'A customer isn\'t happy', 'First listen, then write it down, then fix it.', ['Open a ticket while you\'re on the phone', `Give it to ${last}`, 'Say when he hears from us, and keep it', 'Call after it\'s done, not only text']],
    ['sop', 'Friday, before we close', 'Half an hour, at 12:30.', ['Every message answered', `Sunday's ${many} have a person and an hour`, 'Phones go to the AI from one o\'clock', 'Lights, alarm, doors']],
  ] as const).map(([kind, title, body, steps], i) => ({ id: `docu_${i + 1}`, kind, title, body, steps: steps ? [...steps] : undefined, by: office[i % office.length].id, updatedAt: past(`dc${i}`, 2, 60) }));

  const goals: Goal[] = [
    { id: 'goal_1', name: `50 ${many} in a month`, dueAt: soon(20, 1080), projectIds: [], target: 50, now: int('g1', 28, 44), unit: many },
    { id: 'goal_2', name: p.projects[0] ?? 'New website', dueAt: soon(32, 1080), projectIds: x.projects.slice(0, 1).map((q) => q.id), target: 100, now: 0, unit: '%' },
    { id: 'goal_3', name: '100 reviews', dueAt: soon(60, 1080), projectIds: [], target: 100, now: int('g3', 61, 84), unit: 'reviews' },
  ];

  const POST: [string, Place[], string?][] = [
    [own?.posts[0] ?? `Monday special: ${n(1)}. Three places left this week. Write us "Monday" and it's yours.`, ['facebook', 'instagram'], s(1).name],
    [own?.posts[1] ?? `${s(2).name}: that's what people in ${town} ask us for the most. Write us, and you get the price.`, ['instagram', 'facebook', 'google'], s(2).name],
    [`"${p.reviews[0]?.words ?? 'They texted me the minute it was ready.'}" Thank you! That made our week.`, ['facebook', 'google']],
    [`Did you know? You can pick your own time, also at eleven at night. The link is in our profile.`, ['instagram', 'threads']],
    [own?.posts[2] ?? `${s(3).name}: how far ahead do you have to ask? A few days is best. In a hurry, call us.`, ['facebook', 'google'], s(3).name],
    [`We're looking for one more person for the office in ${town}. Do you know somebody?`, ['linkedin', 'facebook']],
    [own?.posts[3] ?? `Open on Sunday from nine. ${s(0).name}: call or write, we answer the same day.`, ['google', 'facebook'], s(0).name],
    [own?.posts[4] ?? `New this month: ${n(4)}. Ask us what it costs, you get the price in writing.`, ['instagram', 'facebook'], s(4).name],
  ];
  const plan = [-18, -16, -14, -13, -11, -9, -8, -6, -5, -3, -1, 1, 2, 4, 5, 7, 9, 11];
  const posts: SocialPost[] = plan.map((d, i) => { const [text, to, picture] = POST[(i * 3 + 1) % POST.length], day = workday(d, now), old = d < 0; return { id: `post_${i + 1}`, text, to, picture, status: i === 14 ? 'draft' as const : 'planned' as const, at: iso(at(day, new Date(day).getDay() === 5 ? 630 : [660, 1020, 720, 600][i % 4])), likes: old ? int(`pl${i}`, 14, 96) : 0, answers: old ? int(`pc${i}`, 1, 14) : 0 }; });

  const links: TriggerLink[] = ([['Pick a time', '/book'], ['Price list', '/prices'], [`Offer: ${own?.offer ?? n(1)}`, '/sign-up']] as const).map(([name, to], i) => ({ id: `link_${i + 1}`, name, to, clicks: Array.from({ length: 5 + i * 3 }, (_, k) => ({ contactId: C(k * 3 + i).id, at: past(`lk${i}${k}`, k, k * 2 + 2) })) }));

  const F: [string, string, MediaFile['kind'], number][] = [['Logo.png', 'Logo', 'picture', 48], ['Logo, white.png', 'Logo', 'picture', 41], [`${s(1).name}, before.jpg`, 'Pictures', 'picture', 1840], [`${s(1).name}, after.jpg`, 'Pictures', 'picture', 2110], [`${s(2).name}.jpg`, 'Pictures', 'picture', 1660], [`${s(3).name}.jpg`, 'Pictures', 'picture', 1490], ['Price list.pdf', 'Papers', 'pdf', 212], ['Agreement, blank.pdf', 'Papers', 'pdf', 164], ['Insurance letter.pdf', 'Papers', 'pdf', 98], [`Old customers.xlsx`, 'Papers', 'sheet', 76], ['Walk through the shop.mp4', 'Videos', 'video', 18400]];
  const files: MediaFile[] = F.map(([name, folder, kind, kb], i) => ({ id: `file_${i + 1}`, name, folder, kind, kb, at: past(`fi${i}`, i * 3, i * 9 + 5), contactId: folder === 'Pictures' ? C(i * 2 + 1).id : undefined }));

  const lesson = (id: string, title: string, minutes: number, text: string) => ({ id, title, minutes, text });
  const learner = (k: string, l: { id: ID }[], count: number, from: number) => Array.from({ length: count }, (_, i) => ({ contactId: C(from + i * 3).id, at: past(`${k}${i}`, 4, 60), done: l.slice(0, int(`${k}d${i}`, 0, l.length)).map((q) => q.id) }));
  const l1 = [lesson('ls_1', 'Welcome, and how this works', 4, 'Short lessons, one a day. At the end you know more about it than most people.'), lesson('ls_2', own?.course[1] ?? 'What you should know before you begin', 9, 'Three questions to ask before you say yes, and the two answers that should worry you.'), lesson('ls_3', 'What it really costs', 7, 'What is in the price, what isn\'t, and what you can leave out.'), lesson('ls_4', 'How to keep it good for years', 11, 'Five minutes a month. A list to print out is under this lesson.'), lesson('ls_5', 'Questions people asked us', 6, p.faq.map((q) => `${q.q} ${q.a}`).join('\n'))];
  const l2 = [lesson('ls_6', 'Your first day', 8, `Where things are, who does what, and who you ask. ${last} knows everything.`), lesson('ls_7', 'How we talk to customers', 12, 'Say the name. Offer two times. Never leave somebody without the next step.'), lesson('ls_8', `How a ${one} goes through the board`, 10, `The steps: ${p.board.steps.slice(0, -2).join(', ')}.`), lesson('ls_9', 'Friday, and before the holidays', 5, 'What has to be done by one o\'clock, and what the AI does after that.')];
  const courses: Course[] = [
    { id: 'course_1', name: own?.course[0] ?? `Good to know: ${n(1)}`, about: 'Free for our customers. Five short lessons.', price: 0, published: true, lessons: l1, students: learner('c1', l1, 9, 2), createdAt: past('cc1', 60, 200) },
    { id: 'course_2', name: 'New at our place', about: 'For everybody who starts here. The first week in four lessons.', price: 0, published: true, lessons: l2, students: learner('c2', l2, 4, 11).map((q, i) => (i ? q : { ...q, done: l2.map((x) => x.id) })), createdAt: past('cc2', 60, 200) },
  ];
  const groups: Group[] = [{ id: 'group_1', name: `Customers of ${p.name}`, about: 'Ask, answer, and be the first to hear what\'s new.', members: Array.from({ length: 18 }, (_, i) => C(i * 2 + 1).id), posts: [
    { id: 'gp_1', by: 'u_me', text: own?.group[0] ?? 'We have a few places free on Monday. First come, first served.', at: past('gp1', 1, 2), likes: 7, answers: [{ id: 'ga_1', by: C(3).id, text: own ? 'Is there still something open?' : 'Is ten o\'clock still open?', at: past('ga1', 1, 1) }, { id: 'ga_2', by: 'u_me', text: own ? 'There is. I\'ll text you.' : 'It is. I\'ll text you the link.', at: past('ga2', 0, 1) }] },
    { id: 'gp_2', by: C(5).id, text: own?.group[1] ?? `Who had this here already: ${n(2)}? How was it?`, at: past('gp2', 4, 6), likes: 3, answers: [{ id: 'ga_3', by: C(9).id, text: own?.group[2] ?? 'Very good. We go back every time.', at: past('ga3', 3, 4) }] },
    { id: 'gp_3', by: 'u_me', text: 'The new price list is under Files. Nothing went up.', at: past('gp3', 9, 12), likes: 12, answers: [] }] }];
  const guest = (k: string, count: number, from: number) => Array.from({ length: count }, (_, i) => ({ contactId: C(from + i * 2).id, at: past(`${k}${i}`, 1, 14) }));
  const events: OfficeEvent[] = [
    { id: 'ev_1', name: 'Open house', about: `Come in, look around, ask what you want. Coffee and cake are on us.`, place: `20 Union Road, ${town}`, at: soon(7, 1110), places: 40, price: 0, guests: guest('e1', 17, 1) },
    { id: 'ev_3', name: own?.online[0] ?? `Online: your questions about ${n(1)}`, about: own?.online[1] ?? 'Half an hour on the screen, and then your questions. The link comes by text.', place: 'Online', at: soon(4, 1200), places: 100, price: 0, guests: guest('e3', 23, 2) },
    { id: 'ev_2', name: own?.evening[0] ?? 'Evening for customers', about: own?.evening[1] ?? 'Look around, see what\'s new, and time for questions.', place: `20 Union Road, ${town}`, at: soon(14, 1140), places: 24, price: 18, guests: guest('e2', 9, 4) },
  ];
  const portal: PortalLogin[] = Array.from({ length: 11 }, (_, i) => ({ id: `pl_${i + 1}`, contactId: C(i * 3 + 1).id, invitedAt: past(`po${i}`, 10, 90), lastAt: chance(`pv${i}`, 0.75) ? past(`pw${i}`, 0, 9) : undefined }));
  const reports: SavedReport[] = [{ id: 'rep_1', name: 'Sunday morning', parts: ['money', 'deals', 'sources', 'people'], createdAt: past('rp1', 20, 60) }];
  const qrCodes: QrCode[] = [['On the counter: pick a time', '/book', 74], ['On the bill: a review', '/review', 131], ['At the door: sign up', '/sign-up', 48]].map(([name, to, scans], i) => ({ id: `qr_${i + 1}`, name: String(name), to: String(to), scans: Number(scans) }));
  const blog: BlogPost[] = (own?.blog ?? [[`${s(1).name}: three questions to ask first`, `Most people ask what it costs. That's the second question.\n\nThe first one is: do I need it now? The third one: what happens if I wait a year?\n\nCall us and we tell you honestly, also when the answer is "not yet".`], ['What happens after you call us', `You call. We offer two times. You get the price in writing before anything starts.\n\nThen it's our turn, and you get a text when it's done.`], ['Why we text before we come', 'Because nobody likes to wait at home all morning. Such a small thing.']]).map(([title, body], i) => ({ id: `blog_${i + 1}`, title, body, published: i < 2, at: past(`bl${i}`, i * 14 + 3, i * 20 + 9) }));
  const ads: Ad[] = ([['google', own?.ads[0][0] ?? `${s(1).name} in ${town}`, 25, true], ['facebook', own?.ads[1][0] ?? s(2).name, 15, true], ['google', own?.ads[2][0] ?? `${s(0).name}, this week`, 20, false]] as const).map(([place, name, budget, on], i) => { const key = own ? p.kit ?? '' : '', days = [21, 12, 30][i], seen = budget * days * int(`as${i}${key}`, own ? 24 : 38, 55), clicks = Math.round(seen * [0.041, 0.018, 0.036][i]), leads = Math.max(2, Math.round(clicks * (own ? int(`al${i}${key}`, 25, 70) / 1000 : 0.06))); return { id: `ad_${i + 1}`, name, place, budget, on, spent: Math.round(budget * days * 0.94), seen, clicks, leads, words: own?.ads[i][1] ?? 'You see the price before you decide. Call, write, or pick a time.' }; });
  const timers: Timer[] = [{ id: 'timer_1', name: `Offer: ${own?.offer ?? n(1)}`, ends: soon(5, 1080), color: p.color }];
  const clips: Clip[] = [{ id: 'clip_1', contactId: C(7).id, at: past('vd1', 5, 20), status: 'came', seconds: 38, onSite: true, words: own ? `${own.clips[0]} ${p.name}, I tell everybody.` : `We called on a Sunday morning, and by Monday it was done. They told us the price before they started, and that's what we paid. ${p.name}, I tell everybody.` }, { id: 'clip_2', contactId: C(16).id, at: past('vd2', 9, 30), status: 'came', seconds: 24, words: own?.clips[1] ?? 'I\'m not easy to please. But they called back, they came on time, and it was done right the first time.' }, { id: 'clip_3', contactId: C(22).id, at: past('vd3', 1, 4), status: 'sent' }];
  const listings: Listing[] = ['Google', 'Facebook', 'Apple Maps', 'Bing', 'Yelp', 'Yellow Pages', 'Waze', 'Foursquare', 'Nextdoor', 'Better Business Bureau'].map((place, i) => ({ id: `lst_${i + 1}`, place, right: ![3, 5, 7].includes(i), phone: i === 5 ? '(845) 555-0142' : '', what: i === 3 ? 'Says open on Saturday' : i === 5 ? 'Old phone number' : i === 7 ? 'Old address' : undefined }));
  const google: GoogleStep[] = [['Name, address and phone', 'Word for word like on the website.', true], ['Hours, also before the holidays', 'Closed Friday afternoon and Saturday, so nobody stands at a locked door.', true], ['What you do', `Every one of your ${S.length} services with its price.`, true], ['A description', 'Two or three sentences with the words people look for.', false], ['Twelve pictures', 'Of the work and the place, not of people.', false], ['Answer every review', 'Also the good ones, and the same week.', false], ['A post every week', 'The Social Planner puts it there by itself.', true]].map(([label, help, done], i) => ({ id: `gbp_${i + 1}`, label: String(label), help: String(help), done: !!done }));
  const mark = ['Very good', 'Good', 'So so', 'Not good'], surveys: FormDef[] = [{ id: 'survey_1', name: 'How did we do?', createdAt: past('sv1', 40, 120), thanks: 'Thank you! We read every one.', button: 'Send', fields: [{ id: 'sv_1', name: 'Your name', type: 'text' }, { id: 'sv_2', name: 'How was it?', type: 'choice', options: mark, must: true }, { id: 'sv_3', name: own?.kept ?? 'Did we come on time?', type: 'yesno' }, { id: 'sv_4', name: 'Anything we should do better?', type: 'text' }], rows: Array.from({ length: 12 }, (_, i) => { const c = C(i * 4 + 2); return { id: `sr_${i + 1}`, at: past(`sr${i}`, i, i * 3 + 2), contactId: c.id, values: { sv_1: `${c.firstName} ${c.lastName}`, sv_2: pick(`sm${i}`, [mark[0], mark[0], mark[0], mark[1], mark[1], mark[2]]), sv_3: chance(`so${i}`, 0.85) ? 'Yes' : 'No', sv_4: i % 4 === 1 ? 'A text when you\'re running late.' : '' } }; }) }];
  const site = siteOf(p.name), redirects: Redirect[] = [['/offer', '/sign-up', 212], ['/time', '/book', 87], ['/review', 'Google, write a review', 131], ['/old-prices', '/', 44]].map(([from, to, used], i) => ({ id: `rd_${i + 1}`, from: String(from), to: String(to), used: Number(used) })), domains: Domain[] = [{ id: 'dom_1', name: site, for: 'Website', ok: true }, { id: 'dom_2', name: `mail.${site}`, for: 'Emails', ok: true }];
  const certificates: Certificate[] = [{ id: 'cert_1', name: 'New at our place, finished', courseId: 'course_2', words: 'knows how we work, and is ready for the first customer.', given: courses[1].students.filter((q) => q.done.length === l2.length).map((q) => ({ contactId: q.contactId, at: q.at })) }];
  const times: string[] = own?.quiz.times ?? ['Today', 'This week', 'A while ago', 'I just want to know'], most = own?.quiz.most ?? S.slice(0, 4).map((q) => q.name);
  const quizzes: FormDef[] = [{ id: 'quiz_1', name: 'What do you need?', createdAt: past('qz1', 40, 120), button: 'Show me', thanks: own?.quiz.thanks ?? 'Thank you! We call you with two times.', fields: [{ id: 'qz_1', name: 'Your name', type: 'text', must: true }, { id: 'qz_2', name: own?.quiz.when ?? 'When did it start?', type: 'choice', options: times, must: true }, { id: 'qz_3', name: own?.quiz.yes ?? 'Did somebody look at it already?', type: 'yesno' }, { id: 'qz_4', name: 'What sounds most like you?', type: 'choice', options: most }], rows: Array.from({ length: 7 }, (_, i) => { const c = C(i * 5 + 3); return { id: `qr_r${i + 1}`, at: past(`qzr${i}`, i, i * 4 + 2), contactId: c.id, values: { qz_1: `${c.firstName} ${c.lastName}`, qz_2: pick(`qza${i}`, times.slice(0, 3)), qz_3: chance(`qzb${i}`, 0.4) ? 'Yes' : 'No', qz_4: most[i % most.length] } }; }) }];
  const cart = own && [...own.shop.only, ...(own.shop.add ?? []).map(([name]) => name)], shop = { open: true, hidden: [], note: own?.shop.note ?? 'Pick it up here, or we bring it along.', show: cart && x.products.filter((q) => cart.includes(q.name)).map((q) => q.id) }, chatBox = { on: true, greeting: `Hi! What can we do for you?`, color: p.color, side: 'right' as const, asks: ['What does it cost?', 'When can you come?', 'Where are you?'] };
  return { docs, goals, posts, links, files, courses, groups, events, portal, reports, qrCodes, blog, ads, timers, clips, listings, google, redirects, domains, certificates, surveys, quizzes, shop, chatBox, ...officeMore(p, x, { courses, blog, links }), ...moneyMore(p, x), ...bookMore(p, x), ...aiMore(p, x), ...peopleMore(p, x) };
}
