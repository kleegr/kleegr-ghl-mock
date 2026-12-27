/**
 * Lane 12. A business in about ninety short lines: "KEY: a | b | c". The AI writes them out of a few words when nobody prepared that business, and the same
 * lines stand ready for many more trades (shelf.ts). build.ts makes the whole Kleegr out of them, story.ts the visit. What the lines leave out comes from
 * the KIND of business (kinds.ts), never from another trade.
 * The lines carry what only this trade knows: words, prices, what goes wrong. Names, days, sums and who works on a Friday are ours, so they always add up.
 */
import type { FieldType } from '@/types';
import { deepOf, FIRMS } from './deep';
import { KINDS, kindOf, pricesOf, type KindName } from './kinds';
import { doing, hear, nameFor, single } from './thing';
import { knownOf, others } from './known';

export interface Price { name: string; price: number; minutes: number; about?: string }
export interface Column { name: string; type: FieldType; options?: string[] }
export interface Item { title: string; values: string[]; stands: string }
export interface Act { from: string; label: string; to: string; text: string; back: string }
export interface Rule { name: string; when: string; text: string }
export interface Pack {
  kind: KindName; /** On a button: "Sewing machine repair" */ trade: string; /** In the owner's words. */ does: string; name: string; town: string; one: string; many: string;
  steps: string[]; /** Where a price waits for an answer, and where it goes with a yes. */ waits: string; yes: string;
  prices: Price[]; extras: { name: string; price: number }[];
  /** Somebody who got a price or asked, and then nothing. `why`: what it really was, in five to nine words. */
  quiet: { what: string; price: number; days: number; text: string; back: string; why: string };
  owes: { what: string; price: number; days: number; back: string };
  /** Somebody who says he never agreed, and the line on the paper he signed. */
  claim: { what: string; price: number; words: string; line: string; back: string };
  /** The message that always comes at a bad moment: it's about this line of his list. */
  mess: { words: string; row: number; then: string };
  call: { words: string; what: string };
  jobs: { what: string; price: number; step: number }[];
  list: { many: string; one: string }; columns: Column[]; stands: string[]; rows: Item[]; acts: Act[];
  visits: string[]; calendars: string[]; chats: { channel: string; words: string[] }[]; tickets: { title: string; words: string }[]; tasks: string[]; projects: { name: string; about: string }[];
  reviews: { stars: number; words: string }[]; know: { q: string; a: string }[]; gaps: string[]; rules: Rule[]; paper: { title: string; body: string }; team: { title: string; out: boolean }[];
  statuses: string[]; form: { question: string; options: string[] }; asks: string; hello: string; snippets: { name: string; words: string }[]; firms: { kind: string; what: string }[]; news: { name: string; words: string }[]; careful: string;
  /** Who plays in the stories: stays the same when the rest gets better. */ cast?: number; /** Every line as it came, for a correction. */ lines?: string;
}
export type Half = Partial<Pack> & { /** The words people use for it (shelf only). */ hears?: { strong: string; mid?: string }; };

const KEYS = 'KIND|TRADE|NAME|TOWN|WORK|STEP|WAITS|PRICE|EXTRA|QUIET|OWES|CLAIM|MESS|CALL|JOB|LIST|COLUMN|STANDS|ROW|ACT|VISIT|CALENDAR|CHAT|TICKET|TASK|PROJECT|REVIEW|KNOW|GAP|RULE|PAPER|TEAM|STATUS|FORM|ASKS|HELLO|SNIPPET|FIRM|NEWS|CAREFUL|HEARS';
const LINE = new RegExp(`^[\\s*#>-]*(${KEYS})\\**\\s*(?:\\[\\d+\\])?\\s*:\\s*(.+)$`, 'i');
/** "$1,250", "380 to 450", "about 90": the first number. */
export const sum = (v = ''): number => { const m = String(v).replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(\.\d+)?/); return m ? Math.round(Number(m[0]) * 100) / 100 : 0; };
/** "in 3 days", "-2", "today": days from today. */
export const days = (v = '', or = 0): number => { const t = v.trim().toLowerCase(); if (/^today|^tonight|^now/.test(t)) return 0; if (/^tomorrow/.test(t)) return 1; if (/^yesterday/.test(t)) return -1; const m = t.match(/-?\d{1,4}/); return m ? Number(m[0]) * (/ago|late/.test(t) && !m[0].startsWith('-') ? -1 : 1) : or; };
const up = (v: string) => (v ? v[0].toUpperCase() + v.slice(1) : v), TYPE: Record<string, FieldType> = { date: 'date', day: 'date', number: 'number', count: 'number', money: 'money', word: 'text', text: 'text', choice: 'choice' };
const some = (v?: string) => (v && !/^\W*$|^(none|no|n\/a)$/i.test(v) ? v : '');

/** Reads as far as the lines go. Can be called again and again while they still come in. `done`: the last line is whole too. */
export function read(text: string, done = true, clean: (t: string) => string = (t) => t): Half {
  const p: Half = {}, all = text.split('\n'), add = <K extends keyof Half>(k: K, v: unknown) => { ((p[k] as unknown[] | undefined) ??= [] as never) as unknown[]; (p[k] as unknown[]).push(v); };
  for (const raw of done ? all : all.slice(0, -1)) {
    const m = raw.match(LINE); if (!m) continue; const k = m[1].toUpperCase(), w = m[2].split('|').map((x) => clean(x.trim()).trim()), [a, b, c, d, e, f] = w; if (!a) continue;
    if (k === 'KIND') p.kind = kindOf(a); else if (k === 'TRADE') { p.trade = up(a).slice(0, 34); if (b) p.does = up(b); } else if (k === 'NAME') p.name = a.replace(/["“”.]/g, '').slice(0, 34); else if (k === 'TOWN') p.town = a; else if (k === 'WORK') { p.one = up(a).slice(0, 22); p.many = up(b || `${a}s`).slice(0, 22); }
    else if (k === 'STEP') { const l = a.includes(';') ? m[2].split(';').map((x) => clean(x.trim())).filter(Boolean) : w; p.steps = [...(p.steps ?? []), ...l].slice(0, 9); } else if (k === 'WAITS') { p.waits = a; if (b) p.yes = b; }
    else if (k === 'PRICE') add('prices', { name: up(a), price: sum(b), minutes: sum(c), ...(d ? { about: d } : {}) }); else if (k === 'EXTRA') add('extras', { name: up(a), price: sum(b) });
    else if (k === 'QUIET' && e) p.quiet = { what: a, price: sum(b), days: Math.min(40, Math.max(8, Math.abs(days(c, 16)))), text: d, back: e, why: f ?? '' }; else if (k === 'OWES' && d) p.owes = { what: a, price: sum(b), days: Math.min(60, Math.max(9, Math.abs(days(c, 19)))), back: d };
    else if (k === 'CLAIM' && e) p.claim = { what: a, price: sum(b), words: c, line: d, back: e }; else if (k === 'MESS') p.mess = { words: a, row: Math.max(1, sum(b)), then: c ?? '' }; else if (k === 'CALL') p.call = { words: a, what: b ?? '' };
    else if (k === 'JOB') add('jobs', { what: a, price: sum(b), step: Math.max(1, sum(c)) }); else if (k === 'LIST') p.list = { many: up(a).slice(0, 24), one: up(b || a.replace(/s$/, '')).slice(0, 24) };
    else if (k === 'COLUMN') { const t = TYPE[(b ?? 'word').toLowerCase().split(/[ (/]/)[0]] ?? 'text', o = t === 'choice' ? (c ?? '').split('/').map((x) => up(x.trim())).filter(Boolean) : undefined; if (some(a) && !/^(customer|client|status|stands)/i.test(a)) add('columns', { name: up(a).slice(0, 24), type: o && o.length < 2 ? 'text' : t, ...(o && o.length > 1 ? { options: o } : {}) }); }
    else if (k === 'STANDS') p.stands = m[2].split(/[/|;]/).map((x) => up(clean(x.trim()))).filter(Boolean).slice(0, 6); else if (k === 'ROW') add('rows', { title: up(a), values: w.slice(1, -1), stands: up(w[w.length - 1]) });
    else if (k === 'ACT' && d) add('acts', { from: up(a), label: up(b), to: up(c), text: d, back: e ?? '' }); else if (k === 'VISIT') add('visits', up(a)); else if (k === 'CALENDAR') add('calendars', up(a).slice(0, 26));
    else if (k === 'CHAT') { if (b) add('chats', { channel: a.toLowerCase().split(' ')[0], words: w.slice(1).filter(Boolean) }); } else if (k === 'TICKET') add('tickets', { title: up(a), words: b || a }); else if (k === 'TASK') add('tasks', up(a)); else if (k === 'PROJECT') add('projects', { name: up(a), about: b ?? '' });
    else if (k === 'REVIEW') { if (b) add('reviews', { stars: Math.min(5, Math.max(1, sum(a) || 5)), words: b }); } else if (k === 'KNOW') { if (b) add('know', { q: a, a: b }); } else if (k === 'GAP') add('gaps', a); else if (k === 'RULE') { if (c) add('rules', { name: up(a), when: b, text: c }); }
    else if (k === 'PAPER') p.paper = { title: up(a), body: b ?? '' }; else if (k === 'TEAM') add('team', { title: up(a), out: /out|yes|drives|goes/i.test(b ?? '') }); else if (k === 'STATUS') add('statuses', a); else if (k === 'FORM') p.form = { question: a, options: (b ?? '').split(/[;/]/).map((x) => up(x.trim())).filter(Boolean).slice(0, 6) };
    else if (k === 'ASKS') p.asks = a; else if (k === 'HELLO') p.hello = a; else if (k === 'SNIPPET') { if (b) add('snippets', { name: up(a), words: b }); } else if (k === 'FIRM') add('firms', { kind: up(a), what: b ?? '' }); else if (k === 'NEWS') { if (b) add('news', { name: up(a), words: b }); } else if (k === 'CAREFUL') p.careful = m[2]; else if (k === 'HEARS') p.hears = { strong: a.replace(/\s*,\s*/g, '|'), ...(b ? { mid: b.replace(/\s*,\s*/g, '|') } : {}) };
  }
  return p;
}

const usd = (n: number) => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }), low = (s: string) => (/^[A-Z][a-z']/.test(s) && !/^(I|I'm|DJ|TV)\b/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const near = (l: string[], w: string) => l.find((x) => x.toLowerCase() === w.toLowerCase()) ?? l.find((x) => x.toLowerCase().includes(w.toLowerCase()) || w.toLowerCase().includes(x.toLowerCase()));
/** Everything that's missing, out of what's there. A business always stands, also when only "I fix sewing machines" is known. */
export function whole(half: Half, said = ''): Pack {
  const does = half.does || up(said.trim().replace(/[.!?]+$/, '')) || half.trade || 'My business', kind = half.kind ?? kindOf(said || does), K = KINDS[kind], H = hear(said || half.trade || does), what = low(H.verb === 'person' ? doing(H.thing) : H.thing), One = half.one || K.one, one = low(One), Many = half.many || K.many, trade = half.trade || up(H.trade);
  const stepsOk = (half.steps?.length ?? 0) >= 5, steps = stepsOk ? half.steps! : K.steps, step = (w: string | undefined, or: number) => (w && near(steps.slice(0, -2), w)) || steps[Math.min(or, steps.length - 3)], waits = step(half.waits, stepsOk ? 2 : K.waits), yes = step(half.yes, steps.indexOf(waits) + 1);
  // nobody wrote a price for him yet: what people of that trade know, six things, or his own thing six ways
  const known = !half.prices?.length && !half.trade ? knownOf(H, kind)?.lines : undefined, own = known?.slice(0, 3).map(([name, price]) => ({ name, price, minutes: K.minutes }));
  const prices: Price[] = (own ?? half.prices ?? []).filter((x) => x.name).map((x) => ({ ...x, minutes: x.minutes || K.minutes })); for (const [name, price, minutes] of half.trade && !said ? K.prices(what) : pricesOf(kind, said || does)) { if (prices.length >= 4) break; if ((!own || !price) && !prices.some((x) => x.name.toLowerCase() === name.toLowerCase())) prices.push({ name: up(name), price, minutes }); }
  const paid = prices.filter((x) => x.price), P = (i: number) => paid[i % paid.length] ?? prices[0], fair = (n: number, i: number) => n || P(i).price;
  const more6 = half.prices?.length || half.trade ? [] : known?.slice(3) ?? others(H, kind, single(what), [0, 1, 2].map((i) => P(i).price) as [number, number, number]), pool = [...paid.slice(0, 3).map((x): [string, number] => [x.name, x.price]), ...more6], J = (i: number) => (more6.length ? pool[(pool.length > 6 ? [0, 3, 1, 5, 2, 4, 0, 6, 3, 7, 1, 5] : [0, 3, 1, 5, 2, 4, 0, 1, 3, 5, 4, 2])[i] % pool.length] : undefined);
  const stands = (half.stands?.length ?? 0) >= 3 ? half.stands! : K.stands, columns = half.columns?.length ? half.columns.slice(0, 6) : K.columns, list = half.list ?? { many: K.list.many(what), one: K.list.one }; if (!columns.some((x) => x.type === 'date')) columns.push({ name: 'For', type: 'date' });
  const rows: Item[] = (half.rows ?? []).filter((x) => x.title).map((x, i) => ({ ...x, stands: near(stands, x.stands) ?? stands[i % (stands.length - 1)] })); for (let i = 0; rows.length < 8 && i < 9; i++) rows.push({ title: J(i)?.[0] ?? P(i).name, values: columns.map((x) => (x.type === 'date' ? String([0, 1, 3, -1, 5, 2, 8, 12, 4][i]) : x.type === 'money' ? String(J(i)?.[1] ?? P(i).price) : x.type === 'number' ? String(1 + (i % 4)) : x.options ? x.options[i % x.options.length] : '')), stands: stands[[0, 1, 1, 0, 2, 0, stands.length - 1, 1, 2][i] % stands.length] });
  const acts: Act[] = (half.acts ?? []).map((x) => ({ ...x, from: near(stands, x.from) ?? '', to: near(stands, x.to) ?? '' })).filter((x) => x.from && x.to); stands.slice(0, -1).forEach((s, i) => { if (!acts.some((x) => x.from === s)) acts.push({ from: s, label: i === stands.length - 2 ? stands[i + 1] : `Now: ${low(stands[i + 1])}`, to: stands[i + 1], text: `Hi {first}, about ${K.his} ({what}): ${low(stands[i + 1])} now.`, back: 'Great, thank you!' }); });
  const quiet = half.quiet ?? { what: P(1).name, price: P(1).price * (P(1).price < 60 ? 3 : 1), days: 16, text: '', back: '', why: '' }, owes = half.owes ?? { what: P(2).name, price: P(2).price, days: 19, back: 'Just paid it. Sorry, I forgot!' };
  if (!quiet.text) quiet.text = `Hi {first}, the price for ${/^\d/.test(quiet.what) ? quiet.what : low(quiet.what)} is still good. Should we do it?`; if (!quiet.back) quiet.back = 'Yes! I thought you\'d call me. Let\'s do it.'; if (!quiet.why) quiet.why = 'They were waiting for you to call.'; quiet.price = fair(quiet.price, 1); owes.price = fair(owes.price, 2);
  const claim = half.claim ?? { what: P(0).name, price: P(0).price, words: `I never agreed to ${usd(P(0).price)}.`, line: `${P(0).name}: ${usd(P(0).price)}, everything included.`, back: 'You\'re right, I see it. I\'m paying now.' }; claim.price = fair(claim.price, 0);
  const row = rows[Math.min(rows.length, Math.max(1, half.mess?.row ?? 1)) - 1], mess = half.mess ? { ...half.mess, row: rows.indexOf(row) + 1, then: half.mess.then || 'And you stop what you\'re doing, and go look.' } : { words: K.asks(what), row: 1, then: 'And you stop what you\'re doing, and go look.' };
  if (row.stands === stands[stands.length - 1]) row.stands = stands[1]; // whoever asks where his thing is hasn't got it yet
  const jobs = (half.jobs ?? []).filter((x) => x.what).map((x, i) => ({ ...x, price: fair(x.price, i), step: Math.min(steps.length, x.step) })); for (let i = 0; jobs.length < 10 && i < 12; i++) jobs.push({ what: J(i)?.[0] ?? P(i).name, price: J(i)?.[1] ?? P(i).price * (i % 3 === 2 ? 2 : 1), step: [1, 2, 4, 1, 3, 5, 2, 1, 4, 3, 1, 2][i] });
  const D = deepOf(kind), more = K.chats({ what, one, p: P, usd }), chats = [...(half.chats ?? []), ...more].slice(0, 9), web = more.find((x) => x.channel === 'webchat'); if (web && !chats.some((x) => x.channel === 'webchat')) chats[chats.length - 1] = web;
  const extras = [...(half.extras ?? []), ...(half.extras?.length ? [] : more6.slice(0, 3).map(([name, price]) => ({ name, price })))]; for (const [name, price] of D.extras) if (extras.length + prices.length < 6) extras.push({ name, price });
  const firms = [...(half.firms?.length ? half.firms.slice(0, 3) : K.firms)]; for (const f of FIRMS[kind]) if (firms.length < 5 && !firms.some((x) => x.kind.toLowerCase() === f.toLowerCase())) firms.push({ kind: f, what: 'Regular customer' });
  const know = [...(half.know ?? []), ...([['When are you open?', K.hours], ['How can I pay?', 'From your phone, by card, check or cash.'], [`How much is ${low(P(0).name)}?`, `${usd(P(0).price)}.`], ['Do I have to pay right away?', 'A part at the start, the rest at the end.']] as [string, string][]).map(([q, a]) => ({ q, a }))].filter((x, i, l) => l.findIndex((y) => y.q.toLowerCase().slice(0, 14) === x.q.toLowerCase().slice(0, 14)) === i).slice(0, 7);
  // the hours are the system's own: what the AI made up about them can't stand beside it
  for (const x of know) if (/open|hours/i.test(x.q)) x.a = K.hours;
  return {
    kind, trade, does, name: half.name || nameFor(H, kind), town: half.town || 'Monsey', one: One, many: Many, steps, waits, yes, prices, extras, quiet, owes, claim, mess, call: { words: half.call?.words || K.call(what), what: half.call?.what || up(what) }, jobs, list, columns, stands, rows, acts,
    visits: [...(half.visits ?? []), ...prices.map((x) => x.name)].slice(0, 9), calendars: [...(half.calendars ?? []), ...K.calendars].slice(0, 3), chats, tickets: [...(half.tickets ?? []), ...K.tickets].slice(0, 3), tasks: [...(half.tasks ?? []), ...K.tasks(what)].slice(0, 8), projects: [...(half.projects ?? []), ...K.projects].slice(0, 3),
    reviews: [...(half.reviews ?? []), ...K.reviews(what)].slice(0, 7), know, gaps: [...(half.gaps ?? []), 'Can I pay in three payments?', 'Do you also work on Sunday evening?'].slice(0, 2), rules: half.rules ?? [], paper: half.paper?.body ? half.paper : { title: half.paper?.title || 'Agreement', body: `What we said, in writing: ${low(P(1).name)}, ${usd(P(1).price)}. Half when we start, half when it's done.` },
    team: (half.team?.length ?? 0) >= 3 ? half.team!.slice(0, 4) : K.team, statuses: [...(half.statuses ?? []), ...K.statuses(what)].slice(0, 3), form: half.form?.options.length ? half.form : { question: 'What do you need?', options: prices.slice(0, 5).map((x) => x.name) }, asks: half.asks || K.asksNew(what), hello: half.hello || K.hello(what),
    snippets: [...(half.snippets ?? []), { name: 'Hours', words: K.hours }, { name: 'Thank you', words: 'Thank you, {first}! It was good to work with you. If anything comes up, just write here.' }].slice(0, 5), firms, news: [...(half.news ?? []), ...D.news.map(([name, words]) => ({ name, words })), { name: 'It\'s time again', words: 'Hi {first}, it\'s been a while. Need anything? Write here, and you hear from us today.' }].slice(0, 3), careful: half.careful || 'Kleegr keeps the people, the work, the messages and the money. It doesn\'t do the work itself.',
  };
}
