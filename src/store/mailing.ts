/** What becomes of a campaign: who gets it and when, who opens it, presses in it, writes back or takes himself off. Written down for every person when it goes out; a number counts whose moment has come, and what has to happen then happens (the message is read, the link is pressed, he gets no more emails). */
import type { Campaign, Contact, ID } from '@/types';
import type { StoreState } from './useStore';
import { roll } from '@/data/rand';
import { overRest } from '@/data/hours';
import { allBits, merged } from '@/data/bits';
import type { Get, Set as Put } from './base';

export interface Hit { id: ID; at: number; /** Which version of an A/B test. */ v?: number; /** Never arrived. */ no?: boolean; open?: number; click?: number; /** What he pressed. */ on?: string; off?: number; back?: number; words?: string; read?: number; /** It's on its way already. */ out?: boolean; /** Paused: so long after the next portion. */ left?: number }
export interface Version { subject: string; preview?: string; body?: string }
/** An A/B test: the versions beside the first, how many percent try it out, how long, and what wins. */
export interface MailTest { more: Version[]; share: number; hours: number; by: 'open' | 'click' }
/** In portions: so many, every so many minutes, on these days. */
export interface Pace { size: number; every: number; days?: number[] }
export type Got = 'to' | 'delivered' | 'open' | 'click' | 'off' | 'bounced' | 'back' | 'unopened' | 'waits' | 'ordered';

const MIN = 6e4, HOUR = 36e5, GRID = [5e3, 9e3, 15e3, 24e3, 38e3, 6e4, 95e3, 15e4, 24e4, 42e4, 12e5, 1 * HOUR, 3 * HOUR, 7 * HOUR, 20 * HOUR, 44 * HOUR];
/** When it happens after it came in: many in the first minutes, a few the next day. In steps, so that ten people can come at once. */
const wait = (key: string, slow = 0) => GRID[Math.min(GRID.length - 1, Math.floor(roll(key) ** 1.35 * 13) + slow)];
/** Off for this channel, or for everything. */
export const silent = (c: Contact, type: Campaign['type']) => c.dnd || c.customFields[type === 'email' ? 'dnd Email' : 'dnd Text messages'] === true;
/** Why somebody on the list doesn't get it. */
export const left = (c: Contact, type: Campaign['type']): '' | 'off' | 'address' => (silent(c, type) ? 'off' : (type === 'email' ? !c.email : !c.phone) ? 'address' : '');

/** Lists he filtered himself (CRM, Smart Lists): that page tells who stands on one. */
export const lister: { of?: (name: string) => Contact[]; names?: () => string[] } = {};
/** "Everybody", or several with a plus between: "Tag: regular + Town: Monsey + List: Owes money + Only: c_1,c_4". Everybody once. */
export function audienceOf(s: StoreState, words: string, type?: Campaign['type']): Contact[] {
  const out = new Map<ID, Contact>(), l = s.contacts.filter((c) => (type ? !left(c, type) : !c.dnd));
  for (const part of words.split(/\s\+\s/)) {
    const w = part.trim().toLowerCase(), v = w.split(':').slice(1).join(':').trim(), ids = w.startsWith('only:') ? new Set(part.split(':').slice(1).join(':').trim().split(',')) : null, listed = w.startsWith('list:') ? new Set((lister.of?.(part.split(':').slice(1).join(':').trim()) ?? []).map((c) => c.id)) : null;
    for (const c of l) if (ids ? ids.has(c.id) : listed ? listed.has(c.id) : w.startsWith('tag:') ? c.tags.some((t) => t.toLowerCase() === v) : w.startsWith('from:') ? c.source.toLowerCase() === v : w.startsWith('town:') ? c.town?.toLowerCase() === v : true) out.set(c.id, c);
  }
  return [...out.values()];
}
/** How it's written over the campaign. */
export const audienceWords = (words = 'Everybody', s?: StoreState) => words.split(/\s\+\s/).map((p) => { if (!p.startsWith('Only:')) return p; const l = p.slice(5).trim().split(','), c = s?.contacts.find((x) => x.id === l[0]); return l.length === 1 && c ? `${c.firstName} ${c.lastName}`.trim() : `${l.length} contacts`; }).join(', ');

const pref = (s: StoreState, id: string, usual: boolean) => { const v = s.prefs.find((p) => p.id === id)?.value; return typeof v === 'boolean' ? v : usual; };
/** What can be pressed in it, as [the words, where it goes]. */
export function pressable(c: Campaign): [string, string][] {
  if (c.rows) return allBits(c.rows).filter((b) => (b.kind === 'button' || b.kind === 'image' || b.kind === 'product' || b.kind === 'video') && (b.kind === 'button' || b.to)).map((b) => [b.text || b.alt || (b.kind === 'product' ? 'Product' : b.kind === 'video' ? 'Video' : 'Picture'), b.to ?? '/book']);
  if (c.type === 'email') return [['Pick a time', '/book']]; const m = c.content.body.match(/\S+\.\w{2,}\/\S+|https?:\/\/\S+/); return m ? [[m[0], m[0]]] : [];
}
const BACK = ['Yes, please call me', 'Sounds good. When can you do it?', 'Thanks! Not now, but keep me on the list', 'How much would it be for me?', 'Yes. Next week is good', 'Can you send me more about it?'];
/** Subjects are not alike: short ones, a question, his name in it are opened more. */
const pull = (subject = '', key = '') => 0.4 + roll(`${key}${subject}`) * 0.14 + (/\{(first|full name)\}/.test(subject) ? 0.05 : 0) + (/\?/.test(subject) ? 0.03 : 0) - (subject.length > 60 ? 0.07 : 0) - (/[A-Z]{5,}|!!|\$\$|free/i.test(subject) ? 0.08 : 0);

export function planHits(c: Campaign, to: Contact[], s: StoreState, now = Date.now()): Hit[] {
  const mail = c.type === 'email', links = pressable(c), stop = pref(s, 'mail.stop', true), n = to.length, t = c.test && mail && n >= 4 && c.test.more.length ? c.test : undefined, tried = t ? Math.max(t.more.length + 1, Math.round((n * t.share) / 100)) : n, versions = t ? [{ subject: c.content.subject ?? '' }, ...t.more] : [{ subject: c.content.subject ?? '' }], days = c.pace?.days;
  const slot = (i: number) => { if (!c.pace) return now; const every = c.pace.every * MIN; let at = now + Math.floor(i / c.pace.size) * every; if (days?.length) for (let k = 0; k < 7 && !days.includes(new Date(at).getDay()); k++) at += 24 * HOUR; return i < c.pace.size ? at : overRest(at); };
  const one = (p: Contact, i: number, at: number, v?: number): Hit => {
    const k = `${c.id}${p.id}`, subject = versions[v ?? 0].subject, h: Hit = { id: p.id, at, ...(v !== undefined ? { v } : {}) };
    if (roll(`${k}no`) < (mail ? 0.022 : 0.012)) return { ...h, no: true };
    if (!mail) { h.read = at + wait(`${k}r`); if (roll(`${k}b`) < (c.agent ? 0.45 : 0.15) || (c.agent && i === Math.min(1, n - 1))) { h.back = at + wait(`${k}bt`, (c.agent ? 1 : 3) + Math.min(6, Math.floor(i / 9))); h.words = BACK[Math.floor(roll(`${k}w`) * BACK.length)]; } else if (roll(`${k}s`) < 0.02) { h.back = at + wait(`${k}bt`, 5); h.words = 'STOP'; h.off = h.back; } if (links.length && roll(`${k}c`) < 0.2) { h.click = at + wait(`${k}ct`, 2); h.on = links[Math.floor(roll(`${k}l`) * links.length)][0]; } return h; }
    if (roll(`${k}o`) < pull(subject, `v${v ?? 0}`)) { h.open = at + wait(`${k}ot`); const m = links.length ? Math.min(0.44, 0.2 + links.length * 0.05) : 0; if (roll(`${k}c`) < m) { const o = GRID.find((g) => at + g > h.open!) ?? GRID[15]; h.click = at + o; h.on = links[Math.floor(roll(`${k}l`) ** 1.6 * links.length)][0]; } else if (stop && roll(`${k}s`) < 0.03) h.off = h.open + 4e3; }
    return h;
  };
  if (!t) return to.map((p, i) => one(p, i, slot(i)));
  const first = to.slice(0, tried).map((p, i) => one(p, i, now, i % versions.length)), end = now + t.hours * HOUR, best = winner(first, versions.length, t.by, end);
  return [...first, ...to.slice(tried).map((p, i) => one(p, i, end, best))];
}
export function winner(hits: Hit[], n: number, by: 'open' | 'click', until = Date.now()): number { const rate = Array.from({ length: n }, (_, v) => { const l = hits.filter((h) => h.v === v && !h.no); return l.length ? l.filter((h) => (h[by] ?? Infinity) <= until).length / l.length : 0; }); return rate.indexOf(Math.max(...rate)); }

const seeded = new WeakMap<Campaign, Hit[]>();
/** Everybody it went to. The ones that stood there from the start get it worked out so that it says what their numbers say. */
export function hitsOf(c: Campaign, s: StoreState): Hit[] {
  if (c.hits) return c.hits; if (c.status !== 'sent' || !c.sentAt) return []; const had = seeded.get(c); if (had) return had;
  const at = +new Date(c.sentAt), m = c.metrics, l = audienceOf(s, c.audience ?? 'Everybody', c.type).slice(0, Math.max(0, c.audienceSize)), links = pressable(c), by = (k: string) => [...l].sort((a, b) => roll(`${c.id}${a.id}${k}`) - roll(`${c.id}${b.id}${k}`)), n = l.length, gone = new Set(by('no').slice(0, Math.max(0, Math.min(2, n - (m.delivered ?? n)))).map((x) => x.id)), ok = by('o').filter((x) => !gone.has(x.id)), opens = new Set(ok.slice(0, Math.round((m.openRate ?? 0) * ok.length)).map((x) => x.id)), clicks = new Set(ok.slice(0, Math.round((m.clickRate ?? 0) * ok.length)).map((x) => x.id)), offs = new Set(ok.slice(-Math.max(1, Math.round((m.optOutRate ?? 0) * ok.length))).slice(0, Math.round((m.optOutRate ?? 0) * ok.length)).map((x) => x.id)), backs = new Set(by('b').slice(0, Math.round((m.replyRate ?? 0) * ok.length)).map((x) => x.id));
  const out = l.map((p): Hit => { const k = `${c.id}${p.id}`, h: Hit = { id: p.id, at }; if (gone.has(p.id)) h.no = true; else { h.read = at + 5e4; if (opens.has(p.id)) h.open = at + 2e4 + roll(k) ** 3 * 40 * HOUR; if (clicks.has(p.id)) { h.click = (h.open ?? at) + 3e4 + roll(`${k}c`) * 2e5; h.on = (links[Math.floor(roll(`${k}l`) * links.length)] ?? ['Pick a time'])[0]; } if (offs.has(p.id)) h.off = at + HOUR; if (backs.has(p.id)) h.back = at + 5e4 + roll(`${k}b`) ** 2 * 9 * HOUR; } return h; });
  seeded.set(c, out); return out;
}
/** The people behind a number. */
export function gotOf(c: Campaign, s: StoreState, what: Got, now = Date.now()): Hit[] {
  const l = hitsOf(c, s).filter((h) => what === 'to' || what === 'waits' || h.left === undefined), in_ = (t?: number) => t !== undefined && t <= now;
  switch (what) {
    case 'to': return l; case 'waits': return l.filter((h) => h.at > now || h.left !== undefined); case 'bounced': return l.filter((h) => h.no && in_(h.at)); case 'delivered': return l.filter((h) => !h.no && in_(h.at));
    case 'open': return l.filter((h) => in_(h.open)); case 'click': return l.filter((h) => in_(h.click)); case 'off': return l.filter((h) => in_(h.off)); case 'back': return l.filter((h) => in_(h.back) && h.words !== 'STOP'); case 'unopened': return l.filter((h) => !h.no && in_(h.at) && !in_(h.open));
    case 'ordered': { const days = Number(String(s.prefs.find((p) => p.id === 'mail.window')?.value ?? '7').split(' ')[0]) * 24 * HOUR, only = pref(s, 'mail.clickonly', false); const said = (id: string, usual: string) => String(s.prefs.find((p) => p.id === id)?.value ?? usual), wares = said('mail.which', 'All campaigns') !== 'All campaigns', fits = (x: Campaign) => !wares || allBits(x.rows ?? []).some((b) => b.kind === 'product'), way = said('mail.count', 'The last email he opened'), start = (h?: Hit) => (h ? (only ? h.click : h.open ?? h.click) : undefined); if (!fits(c)) return [];
      return l.filter((h) => { const from = start(h); if (!in_(from)) return false; const paid = s.invoices.filter((v) => v.contactId === h.id && v.paidAt).map((v) => +new Date(v.paidAt!)).filter((t) => t >= from! && t <= Math.min(now, from! + days)); if (!paid.length || way.startsWith('Every')) return !!paid.length;
        const rest = s.campaigns.filter((x) => x.id !== c.id && x.type === 'email' && x.status === 'sent' && fits(x)).map((x) => start(hitsOf(x, s).find((y) => y.id === h.id))).filter((t): t is number => t !== undefined); return paid.some((t) => !rest.some((o) => o <= t && o + days >= t && (way.startsWith('The first') ? o < from! : o > from!))); }); }
  }
}
export function counted(c: Campaign, s: StoreState, now = Date.now()) {
  const l = hitsOf(c, s), z = { to: l.length, delivered: 0, bounced: 0, open: 0, click: 0, off: 0, back: 0, waits: 0 }, in_ = (t?: number) => t !== undefined && t <= now;
  for (const h of l) { if (h.at > now || h.left !== undefined) { z.waits++; continue; } if (h.no) { z.bounced++; continue; } z.delivered++; if (in_(h.open)) z.open++; if (in_(h.click)) z.click++; if (in_(h.off)) z.off++; if (in_(h.back) && h.words !== 'STOP') z.back++; }
  return z;
}
export const share = (n: number, of: number) => (of ? n / of : 0);

/** What falls due between two moments: the next portion goes out, somebody opens, presses, answers, takes himself off. */
export function* mailingDue(get: Get, set: Put, from: number, to: number): Generator<{ at: number; run: () => void }> {
  const inside = (t?: number) => t !== undefined && t > from && t <= to;
  for (const c of get().campaigns) {
    if (c.status !== 'sent' || !c.hits || !c.sentAt || +new Date(c.sentAt) > to) continue;
    const at = new Map<number, Hit[]>(), put = (t: number, h: Hit) => { const l = at.get(t); if (!l) at.set(t, [h]); else if (!l.includes(h)) l.push(h); };
    for (const h of c.hits) if (h.left === undefined) for (const t of [h.at, h.open, h.click, h.off, h.back, h.read]) if (inside(t)) put(t!, h);
    for (const [t, l] of at) yield { at: t, run: () => happens(get, set, c.id, t, l) };
  }
}
function happens(get: Get, set: Put, id: ID, t: number, l: Hit[]): void {
  const c = get().campaigns.find((x) => x.id === id); if (!c) return; const on = new Set((c.hits ?? []).map((h) => h.id)); l = l.filter((h) => on.has(h.id)); const mail = c.type === 'email', now = l.filter((h) => h.at === t && !h.out); if (now.length) carry(get, set, c, now);
  const read = new Set(l.filter((h) => (mail ? h.open : h.read) === t).map((h) => h.id));
  if (read.size && (!mail || pref(get(), 'mail.opens', true))) { const talks = new Map(get().conversations.map((v) => [v.id, v.contactId])); set((s) => ({ messages: s.messages.map((m) => (m.ref?.id === id && m.status !== 'read' && m.status !== 'failed' && read.has(talks.get(m.conversationId) ?? '') ? { ...m, status: 'read' as const } : m)) })); }
  for (const h of l) {
    if (h.click === t) { const to = pressable(c).find((x) => x[0] === h.on)?.[1] ?? '', link = get().links.find((x) => `link:${x.id}` === to || (/\/l\/\d+/.test(to) && to.endsWith(`/l/${x.id.replace(/\D/g, '').slice(-4)}`))); if (link) set((s) => ({ links: s.links.map((x) => (x.id === link.id ? { ...x, clicks: [{ contactId: h.id, at: new Date(t).toISOString() }, ...x.clicks] } : x)) })); if (mail) get().emit('email.opened', { contactId: h.id, only: 'clicked' }); }
    if (h.back === t && h.words) get().hear(h.id, h.words, { channel: c.type === 'email' ? 'email' : 'sms' });
    if (h.off === t) { set((s) => ({ contacts: s.contacts.map((p) => (p.id === h.id ? { ...p, customFields: { ...p.customFields, [mail ? 'dnd Email' : 'dnd Text messages']: true } } : p)) })); }
  }
  const x = get().campaigns.find((y) => y.id === id); if (x) { const z = counted(x, get(), t), d = Math.max(1, z.delivered); set((s) => ({ campaigns: s.campaigns.map((y) => (y.id === id ? { ...y, metrics: { delivered: z.delivered, openRate: z.open / d, clickRate: z.click / d, replyRate: z.back / d, optOutRate: z.off / d, bounceRate: z.bounced / Math.max(1, z.to) } } : y)) })); }
}
/** The words that somebody gets, out of the version he's in. */
export const versionOf = (c: Campaign, v = 0) => (v && c.test?.more[v - 1] ? { subject: c.test.more[v - 1].subject || c.content.subject, preview: c.test.more[v - 1].preview ?? c.content.preview, body: c.test.more[v - 1].body || c.content.body } : c.content);
/** It goes out to these. */
export function carry(get: Get, set: Put, c: Campaign, l: Hit[]): void {
  const s = get(), a = s.account, by = new Map(s.contacts.map((p) => [p.id, p])), failed = new Set<ID>(), off = new Set<ID>();
  for (const h of l) { const p = by.get(h.id); if (!p || (h.at > +new Date(c.sentAt ?? 0) + 5e3 && silent(p, c.type))) { off.add(h.id); continue; } const w = versionOf(c, h.v), m = get().write(p.id, merged(w.body ?? '', p, a), { channel: c.type === 'email' ? 'email' : 'sms', subject: w.subject ? merged(w.subject, p, a) : undefined, auto: (c.agent && s.chatAgents.find((x) => x.id === c.agent)?.name) || c.name, ref: { kind: 'campaign', id: c.id } }); if (h.no && m) failed.add(m.id); }
  if (failed.size) set((x) => ({ messages: x.messages.map((m) => (failed.has(m.id) ? { ...m, status: 'failed' as const } : m)) }));
  // whoever took himself off before his turn came gets nothing, so he doesn't count either
  if (off.size) set((x) => ({ campaigns: x.campaigns.map((y) => (y.id === c.id && y.hits ? { ...y, hits: y.hits.filter((h) => !off.has(h.id)), audienceSize: Math.max(0, y.audienceSize - off.size) } : y)) }));
}
/** Somebody opens it, presses in it or takes himself off right now, on the letter that's open on the screen. */
export function touch(get: Get, set: Put, id: ID, who: ID, what: 'open' | 'click' | 'off', on?: string): void {
  const c = get().campaigns.find((x) => x.id === id); if (!c || c.status !== 'sent') return; const t = Date.now(), hits = hitsOf(c, get()), h = hits.find((x) => x.id === who); if (!h || h.no || ((h[what] ?? Infinity) <= t && what !== 'click')) return;
  const n: Hit = { ...h, open: Math.min(h.open ?? t, t), ...(what === 'click' ? { click: t, on } : what === 'off' ? { off: t } : {}) }; if (what === 'open') n.open = t;
  set((s) => ({ campaigns: s.campaigns.map((x) => (x.id === id ? { ...x, hits: hits.map((y) => (y.id === who ? n : y)) } : x)) })); happens(get, set, id, t, [{ ...n, at: 0, open: t }]);
}
/** An A/B test ends now, not when its hours are over: the best version goes to the rest. */
export function endTest(get: Get, set: Put, id: ID): void {
  const c = get().campaigns.find((x) => x.id === id), now = Date.now(); if (!c?.hits || !c.test) return; const n = c.test.more.length + 1, tried = c.hits.filter((h) => h.at <= now), rest = c.hits.filter((h) => h.at > now), v = winner(tried, n, c.test.by), p = new Map(get().contacts.map((x) => [x.id, x]));
  if (!rest.length) return; const again = planHits({ ...c, test: undefined, pace: undefined, content: { ...c.content, subject: versionOf(c, v).subject } }, rest.map((h) => p.get(h.id)!).filter(Boolean), get(), now).map((h) => ({ ...h, v, out: true }));
  set((s) => ({ campaigns: s.campaigns.map((x) => (x.id === id ? { ...x, hits: [...tried, ...again] } : x)) })); carry(get, set, { ...c, hits: [...tried, ...again] }, again);
}
/** In portions: the rest waits, or goes on where it stopped. */
export function pause(get: Get, set: Put, id: ID, on: boolean): void {
  const now = Date.now(), c = get().campaigns.find((x) => x.id === id); if (!c?.hits) return; const next = Math.min(...c.hits.filter((h) => h.at > (on ? now : 0)).map((h) => h.at));
  if (on) { set((s) => ({ campaigns: s.campaigns.map((x) => (x.id === id ? { ...x, paused: true, hits: x.hits!.map((h) => (h.at > now ? { ...h, left: h.at - next } : h)) } : x)) })); return; }
  const move = (h: Hit): Hit => { if (h.left === undefined) return h; const to = now + h.left + 1500, d = to - h.at, m = (t?: number) => (t === undefined ? undefined : t + d); return { ...h, left: undefined, at: to, open: m(h.open), click: m(h.click), off: m(h.off), back: m(h.back), read: m(h.read) }; };
  set((s) => ({ campaigns: s.campaigns.map((x) => (x.id === id ? { ...x, paused: false, hits: x.hits!.map(move) } : x)) }));
}
export const newVersion = (): Version => ({ subject: '' });
