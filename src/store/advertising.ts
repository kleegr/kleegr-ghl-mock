/** An ad that runs: Google or Facebook look at it first, then every hour some see it, some press, the money goes, and now and then somebody leaves his name. Only while it's on, only on its days, and never over the day of rest. */
import type { Ad } from '@/data/office';
import type { FormDef } from '@/types';
import type { StoreState } from './useStore';
import { HERS, HIS, NAMES } from '@/data/making';
import { mailOf } from '@/data/addresses';
import { roll } from '@/data/rand';
import { overRest } from '@/data/hours';
import { isMade, type Get, type Set as Put } from './base';

const MIN = 6e4, HOUR = 36e5, BIT = 15 * MIN;
/** How many out of a thousand press, and what one who asks costs about. */
const RATE = { google: 41, facebook: 18 } as const, COST = { google: 9, facebook: 6 } as const;
export const reachOf = (x: Pick<Ad, 'budget' | 'place' | 'near' | 'ages'>) => { const wide = Math.min(1.25, 0.7 + (x.near ?? 15) / 60) * (x.ages ? Math.min(1, 0.45 + (x.ages[1] - x.ages[0]) / 80) : 1); return { seen: Math.round(x.budget * (x.place === 'google' ? 24 : 62) * wide), clicks: Math.max(1, Math.round((x.budget * (x.place === 'google' ? 24 : 62) * wide * RATE[x.place]) / 1000)), asks: Math.max(1, Math.round(x.budget / COST[x.place])) }; };
export const runs = (x: Ad, t = Date.now()) => x.on && !x.review && (!x.from || t >= +new Date(x.from)) && (!x.until || t <= +new Date(x.until));
/** Somebody nobody knows: a name nobody has here yet, a number that belongs to nobody. */
export function somebody(s: StoreState, key: string): { first: string; last: string; phone: string; email: string } {
  for (let i = 0; i < 40; i++) { const k = `${key}${i}`, w = roll(`${k}w`) < 0.67 ? 0 : 1, l = roll(`${k}h`) < 0.5 ? HERS[w] : HIS[w], first = l[Math.floor(roll(`${k}f`) * l.length)], n = NAMES[w] ?? NAMES[0], last = n[Math.floor(roll(`${k}l`) * n.length)]; if (s.contacts.some((c) => c.firstName === first && c.lastName === last) && i < 39) continue; let d = 100 + Math.floor(roll(`${k}p`) * 99); while (d < 199 && s.contacts.some((c) => c.phone?.endsWith(`555-0${d}`))) d++; return { first, last, phone: `(845) 555-0${d}`, email: mailOf(`${first} ${last}`) }; }
  return { first: 'Somebody', last: 'New', phone: '(845) 555-0100', email: mailOf('somebody new') };
}
/** What he writes into the form, so it's a whole answer. */
export function fills(f: FormDef, p: { first: string; last: string; phone: string; email: string }, key: string): Record<string, string> { return Object.fromEntries(f.fields.flatMap((q): [string, string][] => { const n = q.name.toLowerCase(); if (['head', 'words', 'terms', 'hidden', 'captcha', 'image', 'line'].includes(q.look ?? '') || q.type === 'signature') return []; if (/first name/.test(n)) return [[q.id, p.first]]; if (/last name/.test(n)) return [[q.id, p.last]]; if (/name/.test(n)) return [[q.id, `${p.first} ${p.last}`]]; if (q.look === 'phone' || /phone|number|cell/.test(n)) return [[q.id, p.phone]]; if (q.look === 'email' || /mail/.test(n)) return [[q.id, p.email]]; if (q.options?.length) return [[q.id, q.options[Math.floor(roll(`${key}${q.id}`) * q.options.length)]]]; if (q.type === 'yesno') return [[q.id, 'Yes']]; if (q.type === 'number') return [[q.id, String(1 + Math.floor(roll(`${key}${q.id}`) * 4))]]; if (q.type === 'text') return [[q.id, 'Can you call me back today?']]; return []; })); }
const ASKS = ['Hi, I saw your ad. What does it cost?', 'Is this still on? I\'d like to have it this week.', 'Saw you on Facebook. Do you come to us too?', 'Can somebody call me about this?'];
function arrives(get: Get, set: Put, id: string, at: number) {
  const s = get(), x = s.ads.find((y) => y.id === id); if (!x) return; const p = somebody(s, `${id}${x.who?.length ?? 0}`), from = x.place === 'google' ? 'Google' : 'Facebook', page = x.to?.startsWith('/sites/') ? s.pages.find((q) => `/sites/${q.slug.replace(/^\//, '') || 'home'}` === x.to) : undefined, form = s.forms.find((f) => f.id === (x.to?.startsWith('form:') ? x.to.slice(5) : page?.blocks.find((b) => b.formId)?.formId)) ?? s.forms[0]; let who: string;
  if (x.goal === 'messages') { const c = s.addContact({ firstName: p.first, lastName: p.last, phone: '', email: '', source: from, tags: ['new'] }); who = c.id; get().hear(c.id, ASKS[Math.floor(roll(`${id}${at}`) * ASKS.length)], { channel: 'facebook' }); }
  else if (form) { who = get().submitForm(form.id, fills(form, p, `${id}${at}`)); get().updateContact(who, { source: from }); if (page) set((z) => ({ forms: z.forms.map((f) => (f.id === form.id ? { ...f, rows: f.rows.map((r, i) => (i ? r : { ...r, page: page.id })) } : f)) })); }
  else who = s.addContact({ firstName: p.first, lastName: p.last, phone: p.phone, email: p.email, source: from, tags: ['new'] }).id;
  set((z) => ({ ads: z.ads.map((y) => (y.id === id ? { ...y, leads: y.leads + 1, clicks: Math.max(y.clicks, y.leads + 1), seen: Math.max(y.seen, (y.leads + 1) * 12), who: [{ contactId: who, at: new Date(at).toISOString() }, ...(y.who ?? [])] } : y)) }));
}
export function* adsDue(get: Get, set: Put, from: number, to: number): Generator<{ at: number; run: () => void }> {
  for (const x of get().ads) {
    if (!isMade(x.id) || !x.at) continue; const start = +new Date(x.at);
    if (x.review) { const t = start + 25e3; if (t > from && t <= to) yield { at: t, run: () => { set((s) => ({ ads: s.ads.map((y) => (y.id === x.id ? { ...y, review: false } : y)) })); get().tell({ type: 'task', title: 'The ad runs', body: x.name, link: '/marketing/email?tab=ads' }); } }; }
    if (!x.on) continue; const open = Math.max(start + 25e3, x.from ? +new Date(x.from) : 0), end = x.until ? +new Date(x.until) : Infinity, day = reachOf(x), rests = (t: number) => overRest(t) !== t, awake = (t: number) => { const h = new Date(t).getHours(); return h >= 7 && h < 23; };
    // a quarter of an hour at a time: seen, pressed, paid
    let n = 0; for (let t = Math.max(open + 40e3, from - ((from - open) % BIT)); t <= to && n < 400; t += BIT) { n += 1; if (t <= from || t > end || t < open || rests(t) || !awake(t)) continue; const k = 0.5 + roll(`${x.id}${t}`), at = t; yield { at, run: () => set((s) => ({ ads: s.ads.map((y) => (y.id !== x.id || !y.on ? y : { ...y, spent: Math.round((y.spent + y.budget / 64) * 100) / 100, seen: y.seen + Math.round((day.seen / 64) * k), clicks: y.clicks + (roll(`c${x.id}${at}`) < (day.clicks / 64) % 1 ? 1 : 0) + Math.floor(day.clicks / 64) })) })) }; }
    if (x.goal === 'visits' && !x.to?.startsWith('/sites/')) continue; const gap = (16 * HOUR) / (day.asks * (x.goal === 'visits' ? 0.4 : 1)); let t = open + 70e3; for (let i = 0; i < 400 && t <= to; i++) { if (t > from && t <= end) { const at = overRest(t), id = x.id; if (at === t && (awake(t) || !i)) yield { at, run: () => { if (get().ads.find((y) => y.id === id)?.on) arrives(get, set, id, at); } }; } t += gap * (0.4 + roll(`${x.id}g${i}`) * 1.2); }
  }
}
