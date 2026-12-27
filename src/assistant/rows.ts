/**
 * The four deeds every list needs, said once: change, copy, delete, read out. One, some or all of them, in his words (which.ts).
 * A module says what stands in its list and what can be changed on it, and gets `area.change`, `area.copy`, `area.delete`, `area.list`.
 */
import type { FocusKind } from '@/types';
import type { StoreState } from '@/store/useStore';
import { area } from './areas';
import { focus } from './hands/screen';
import { Problem, type Args, type Command, type Ctx } from './types';
import { counted, dayFor, each, names, some, which, type Kind } from './which';
import { readDay, readTime } from './time';
import { at, startOfDay, workday } from '@/data/hours';
import { spoken } from '@/store/base';

export const str = (v: unknown) => String(v ?? '').trim(), yes = (v: unknown) => !!v && !/^(no|false|off)/i.test(str(v)), cut = (v: unknown) => (Array.isArray(v) ? v.map(str) : str(v).split(/\s*;\s*|\n/)).map((x) => x.trim()).filter(Boolean), Big = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
/** Not more of it than one can listen to. */
export const tiny = (w: string, n = 44) => { const x = w.replace(/^["“]+/, '').replace(/["”]/g, ''); return x.length > n ? `${x.slice(0, n - 2).replace(/[\s,.]+\S*$/, '')}...` : x; };
export interface Rows<T extends { id: string }> {
  area: string; kind: (s: StoreState) => Kind<T>; screen: Command['screen'];
  /** What "all" and "late" can mean here, for the AI: 'the planned ones, on Facebook'. */ like: string;
  /** One of them in one line, for the ear. */ line: (x: T, s: StoreState) => string;
  /** What can be changed: how the AI fills it in, and what comes of it. */ set: Record<string, [says: string, to: (v: string, x: T, c: Ctx, a: Args) => Partial<T>]>;
  put: (c: Ctx, id: string, p: Partial<T>) => void; drop: (c: Ctx, id: string) => void;
  /** Its own piece shows one of them well. */ alone?: boolean;
  /** Without it there's no copy. */ copy?: (c: Ctx, x: T, name: string) => T;
  open?: FocusKind; /** Another word instead of "change", where that one is taken. */ change?: string; /** Behind "gone". */ gone?: string;
}
/** "On Facebook too", right after he made it: that one, he doesn't have to name it. */
function justNow<T extends { id: string }>(k: Kind<T>): T[] | undefined { const l = k.pool.map((x) => ({ x, at: x.id.match(/new_(\d{12,})_(\d+)/) })).filter((y) => y.at && Date.now() - Number(y.at[1]) < 6e5).sort((p, q) => Number(q.at![1]) - Number(p.at![1]) || Number(q.at![2]) - Number(p.at![2])); return l.length ? [l[0].x] : undefined; }
export function rows<T extends { id: string }>(r: Rows<T>): Command[] {
  area<T>(r.area, { kind: r.kind, fact: (x, s) => r.line(x, s).replace(/^"[^"]*"[,:]? ?/, ''), screen: typeof r.screen === 'function' ? r.screen({}) : r.screen ?? '/', alone: r.alone });
  const K = (c: Ctx) => r.kind(c.store()), probe = { one: '', many: '' }, now = (c: Ctx, x: T) => K(c).pool.find((y) => y.id === x.id) ?? x, ALL = `one, some or all, in his words${/^by /.test(r.like) ? '' : `, also ${r.like}`}`; Object.assign(probe, WORDS[r.area] ?? { one: r.area, many: `${r.area}s` });
  const show = async (c: Ctx, x: T) => { if (r.open) await focus(c, r.open, x.id, { id: x.id, text: K(c).name(now(c, x)) }); else await c.hand.ring({ id: x.id, text: K(c).name(now(c, x)) }); };
  return [
    { name: `${r.area}.${r.change ?? 'change'}`, alter: `${probe.many}${/^by /.test(r.like) || !r.like ? '' : `; ${r.like}`}`, does: `changes ${probe.many}`, needs: { which: ALL, ...Object.fromEntries(Object.entries(r.set).map(([k, [says]]) => [`${k}?`, says])) }, screen: r.screen,
      async run(a, c) {
        const l = str(a.which) ? which(K(c), a.which) : justNow(K(c)) ?? which(K(c), a.which), f = Object.entries(r.set).filter(([k]) => str(a[k])); if (!f.length) throw new Problem(`What should change on ${l.length === 1 ? 'it' : 'them'}?`); if (l.length === 1) await show(c, l[0]);
        const pool = K(c).pool, stood = new Map(pool.map((x, i) => [x.id, i])), new_ = (x: T): T => { const p = K(c).pool; return p.find((y) => y.id === x.id) ?? (p.length === pool.length ? p[stood.get(x.id)!] : undefined) ?? x; }, was = new Map(l.map((x) => [x.id, JSON.stringify(now(c, x))])); await each(l, (x) => { for (const [k, [, to]] of f) r.put(c, x.id, to(str(a[k]), now(c, x), c, a)); }); const n = l.filter((x) => JSON.stringify(new_(x)) !== was.get(x.id)); if (!n.length) throw new Problem(l.length === 1 ? 'It stands like that already.' : 'They all stand like that already.');
        return { did: n.length === 1 ? r.line(new_(n[0]), c.store()) : `${counted(n.length, K(c))} changed. The first: ${r.line(new_(n[0]), c.store())}`, point: { id: new_(n[0]).id, text: K(c).name(new_(n[0])) } };
      } },
    ...(r.copy ? [{ name: `${r.area}.copy`, same: probe.many, does: `makes the same ${probe.one} once more`, needs: { which: '', 'name?': '', 'times?': '' }, screen: r.screen, async run(a: Args, c: Ctx) { const l = which(K(c), a.which), k = Math.max(1, Math.min(20, Number(str(a.times).match(/\d+/)?.[0] ?? 1))), made: T[] = []; await each(l.flatMap((x) => Array.from({ length: k }, () => x)), (x) => { made.push(r.copy!(c, x, made.length ? '' : Big(str(a.name)))); }); await show(c, made[0]); return { did: made.length === 1 ? `a second one: ${r.line(now(c, made[0]), c.store())}` : `${made.length} more ${K(c).many}: ${names(made.map((x) => tiny(K(c).name(now(c, x)))), 2)}`, point: { id: made[0].id, text: K(c).name(now(c, made[0])) } }; } } satisfies Command] : []),
    { name: `${r.area}.delete`, same: probe.many, does: `deletes ${probe.many}`, needs: { which: 'as in change' }, screen: r.screen, async run(a, c) { const l = which(K(c), a.which), k = K(c); if (l.length === 1) await c.hand.ring({ id: l[0].id, text: k.name(l[0]) }); await each(l, (x) => r.drop(c, x.id)); const left = K(c).pool.length; return { did: `${l.length === 1 ? `gone: ${tiny(k.name(l[0]))}` : `${counted(l.length, k)} are gone: ${names(l.map((x) => tiny(k.name(x))), 2)}`}${r.gone ? `, ${r.gone}` : ''}. ${left ? `${counted(left, k)} left` : `There's no ${k.one} any more`}. "Take that back" brings ${l.length === 1 ? 'it' : 'them'} back` }; } },
    { name: `${r.area}.list`, same: probe.many, does: `reads ${probe.many} out`, needs: { 'which?': '' }, screen: r.screen, looks: true, async run(a, c) { const k = K(c), w = str(a.which), l = w ? some(k, w) : k.shown; if (l.length === 1 && w) await show(c, l[0]); return { did: l.length ? `${counted(l.length, k)}${l.length === 1 ? ': ' : '. '}${l.slice(0, 5).map((x) => r.line(x, c.store())).join('; ')}${l.length > 5 ? ', and more' : ''}` : w ? `no ${k.one} like that. There are ${k.pool.length}` : `no ${k.one} yet`, point: l[0] && { id: l[0].id } }; } },
  ];
}
/** The day and the hour he means for something that has both: "Monday at 2", "two days later", "at five" keep what he didn't say. Never on Shabbos. */
export function whenFor(said: string, old = Date.now() + 864e5): string {
  const f = dayFor(said, readDay, workday, (t) => t), m = readTime(said), was = new Date(old), d = f ? +new Date(f(was.toISOString())) : m === undefined ? NaN : +startOfDay(old); if (Number.isNaN(d)) throw new Problem(`Which day is "${said}"?`);
  const day = workday(0, d), min = m ?? was.getHours() * 60 + was.getMinutes(); return new Date(at(day, new Date(day).getDay() === 5 ? Math.min(min, 720) : min)).toISOString();
}
/** "Dec 28 at 11:00 AM". */
export const onDay = (iso: string) => spoken(+new Date(iso));
/** Tells the hands that these know one, some and all by themselves. */
export const own = (l: Command[]): Command[] => l.map((c) => ({ ...c, all: true }) as Command);
/** His words for what an area is called differently. */
const WORDS: Record<string, { one: string; many: string }> = { rental: { one: 'thing to rent out', many: 'halls, rooms and machines to rent out' }, rentextra: { one: 'add-on to a rental', many: 'add-ons to a rental' }, rentfee: { one: 'fee on rentals', many: 'fees on every rental' }, hoursplan: { one: 'plan of hours', many: 'plans of hours' }, callink: { one: 'connected calendar', many: 'his connected calendars and video' }, meetplace: { one: 'place to meet', many: 'places to meet' }, note: { one: 'note about a customer', many: 'notes about customers' }, customfield: { one: 'field of his own', many: 'fields of his own' }, closed: { one: 'closed time', many: 'closed time in the calendar' }, calgroup: { one: 'group of calendars', many: 'groups of calendars' }, worked: { one: 'line of worked hours', many: 'worked hours' }, word: { one: 'custom value', many: 'custom values, words that fill in everywhere' }, number: { one: 'phone number of the business', many: 'phone numbers of the business' }, snippet: { one: 'ready answer', many: 'ready answers' }, fact: { one: 'answer the AI knows', many: 'questions and answers the AI knows' }, base: { one: 'knowledge base', many: 'knowledge bases of the AI' }, aitext: { one: 'text the AI reads', many: 'texts and files the AI reads' }, agent: { one: 'AI for the chats', many: 'AI agents for the chats' }, voice: { one: 'AI for the phone', many: 'AI agents for the phone' }, mailabout: { one: 'kind of email', many: 'kinds of emails customers can leave' }, why: { one: 'reason one is lost', many: 'reasons why a deal is lost' }, room: { one: 'room or thing', many: 'rooms and equipment' }, mailkind: { one: 'email to start from', many: 'emails to start from, templates' }, area: { one: 'area', many: 'areas where his people go' }, chatbox: { one: 'chat box', many: 'chat boxes for the website' }, clips: { one: "page for customers' videos", many: 'pages where customers say a few words on video' }, smartlist: { one: 'list of customers', many: 'smart lists of customers' }, dashboard: { one: 'dashboard', many: 'dashboards' }, post: { one: 'post on Facebook, Instagram, Google', many: 'posts on Facebook, Instagram, Google' }, mailing: { one: 'email or text that goes to many', many: 'emails and texts that go to many' }, blog: { one: 'blog article', many: 'blog articles' }, qr: { one: 'QR code', many: 'QR codes' }, clicks: { one: 'trigger link', many: 'trigger links' }, course: { one: 'course', many: 'courses' }, group: { one: 'group', many: 'groups for customers' }, redirect: { one: 'redirect', many: 'redirects' }, timer: { one: 'countdown', many: 'countdowns' }, form: { one: 'form, survey or quiz', many: 'forms, surveys and quizzes' }, page: { one: 'web page', many: 'web pages' },
  deallist: { one: 'saved list of deals', many: 'saved lists of deals' }, turn: { one: 'call or text that\'s waiting for a person', many: 'calls and texts of today (manual actions)' }, score: { one: 'rule for points', many: 'rules for the points of customers' }, tie: { one: 'tie between two people', many: 'ties between people and companies' }, column: { one: 'column the AI fills', many: 'columns the AI fills' }, tint: { one: 'color rule', many: 'color rules in the list of customers' }, faces: { one: 'way a customer\'s page looks', many: 'ways a customer\'s page looks' }, answers: { one: 'rule how fast to answer', many: 'rules how fast to answer' },
  collection: { one: 'group of products', many: 'groups of products' }, stars: { one: 'review of a product', many: 'what customers wrote about products' }, remind: { one: 'reminder for open bills', many: 'the reminders that go out by themselves for open bills' }, billfield: { one: 'field on the bills', many: 'his own fields on the bills' }, zone: { one: 'shipping zone', many: 'shipping zones' }, pickup: { one: 'pickup place', many: 'pickup places' }, publicpaper: { one: 'paper with a link', many: 'papers anybody can sign over a link' }, template: { one: 'template', many: 'bills and papers kept to start from' } };
/** A piece of the other forms: rows whose name is all there is. */
export const plainKind = <T extends { id: string }>(one: string, many: string, pool: T[], name: (x: T) => string, more: Partial<Kind<T>> = {}): Kind<T> => ({ one, many, pool, shown: pool, name, ...more });
