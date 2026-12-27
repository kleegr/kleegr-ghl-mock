/**
 * The head behind Ask AI in writing. It never says a number by heart: it asks the tables of the account (tables.ts, sql.ts),
 * the system counts, and only what came out may stand in the answer. What it wants to do waits for his yes.
 * What it's told lies on the server. Without the server there's no head, and the counting in modules/ai/ask.ts answers.
 */
import type { Deed, Go } from '@/types';
import { addDays, dayKey, startOfDay } from '@/data/hours';
import { fullName } from '@/utils';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { ask, Brain } from '../brain';
import { listing } from '../mind';
import { num } from '../num';
import type { Command, Store } from '../types';
import { run, say as cell, type Result, type Table } from './sql';
import { describe, tablesOf } from './tables';

export interface Turned { who: 'he' | 'you'; text: string }
export interface Told { say: string; points: string[]; result?: Result; table?: Table; next: string[]; deeds: Deed[]; /** what was looked at, for the test */ looked: string[] }
/** The hand that carries out what waited for a yes. The assistant puts itself in here (Assistant.tsx). */
export const Hands = {
  commands: null as (() => Command[]) | null, run: null as ((name: string, args: Record<string, unknown>) => Promise<{ ok: boolean; did: string; say: string }>) | null,
  /** What was said out loud before, so "and last week?" means something there too. */ talk: null as (() => Turned[]) | null,
  /** What the last spoken answer offered to do. His next yes does it. */ offer: null as { at: number; yes: () => Promise<string>; /** only when the voice asked about that just now */ about?: RegExp } | null,
};
/** What he said last, in his own words: "Tuesdays the phone has to leave me alone" closes no business. */
export const lastSaid = (): string => { const l = Hands.talk?.() ?? []; for (let i = l.length - 1; i >= 0; i--) if (l[i].who === 'he') return l[i].text; return ''; };
export const canAsk = () => Brain.ready() && Brain.writes;

/** These belong to the talk out loud, not to a page he writes on. */
const NOT = /^(customer\.|crowd\.close|screen\.(press|fill|point)|start\.again|ask\.numbers|ask\.away|phone\.(say|pick-up|hang-up)|call\.comes-in|message\.(comes-in|send|send-waiting|many)|text\.many|watch\.(pace|what|price)|whatsapp\.ask|business\.fit|demo\.book|take\.back|invoice\.remind)/;
const MINE = `text: writes to one person or to several, each gets it with the own first name. Needs to (a list of full names), words ("Hi {first}, ..."). May have channel (sms, whatsapp, email).
invoice.remind: a friendly text about the open bills, with the amount and a link to pay. May have to (a list of full names; without it everybody who owes).`;
let made = { of: null as unknown, list: '' };
const commands = () => { const l = Hands.commands?.() ?? []; if (made.of !== l.length) made = { of: l.length, list: `COMMANDS\n${MINE}\n${listing(l.filter((c) => !NOT.test(c.name) && !c.off))}` }; return made.list; };

const long = (d: number) => new Date(d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
function moment(s: Store): string {
  const now = new Date(), t = startOfDay(+now), wk = addDays(t, -now.getDay()), y = now.getFullYear(), m = now.getMonth(), k = (d: number | Date) => dayKey(+d), mon = (n: number) => `${k(new Date(y, m + n, 1))} to ${k(new Date(y, m + n + 1, 0))}`, me = s.users.find((u) => u.isCurrentUser);
  return `THIS MOMENT
${long(+now)}, ${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}. Today is ${k(t)}, yesterday ${k(addDays(t, -1))}, tomorrow ${k(addDays(t, 1))}.
The next days: ${Array.from({ length: 12 }, (_x, i) => { const d = addDays(t, i + 1); return `${new Date(d).toLocaleDateString('en-US', { weekday: 'long' })} ${k(d)}`; }).join(', ')}.
This week ${k(wk)} to ${k(addDays(wk, 6))}, last week ${k(addDays(wk, -7))} to ${k(addDays(wk, -1))}, next week ${k(addDays(wk, 7))} to ${k(addDays(wk, 13))}. This month ${mon(0)}, last month ${mon(-1)}, next month ${mon(1)}.
The business: ${s.account.name}${nowIndustry() ? `, ${nowIndustry()!.label.toLowerCase()}` : ''}. He who writes: ${me?.name ?? s.account.owner}, ${me?.title ?? 'the owner'}.`;
}
const rowsText = (r: Result, max: number) => r.rows.slice(0, max).map((x) => x.cells.map((c, i) => cell(c, r.cols[i].kind) || '-').join(' | ')).join('\n') + (r.rows.length > max ? `\n(and ${r.rows.length - max} more)` : '');
/** What came out, the way the head gets to read it, with the totals already there. */
export function came(r: Result, n: number): string {
  const all = r.rows.length > 1 ? r.cols.flatMap((c, i) => { if (c.kind !== 'money' && c.kind !== 'number') return []; const v = r.rows.map((x) => x.cells[i]).filter((x): x is number => typeof x === 'number'); return v.length > 1 && !/^(in since|year|number|order|we bill|we pay|minutes|days|stars|up to)/i.test(c.name) ? [`${c.name} ${cell(Math.round(v.reduce((a, b) => a + b, 0) * 100) / 100, c.kind)}`] : []; }) : [];
  return `#${n}: ${r.rows.length === 0 ? 'nothing' : `${r.rows.length} ${r.rows.length === 1 ? 'line' : 'lines'}`}${r.rows.length ? `\n${r.cols.map((c) => c.name).join(' | ')}\n${rowsText(r, 40)}` : ''}${all.length ? `\nAll together: ${all.join(', ')}` : ''}`;
}

type Kind = 'SQL' | 'SAY' | 'POINT' | 'SHOW' | 'DO' | 'NEXT';
function lines(text: string): { k: Kind; t: string }[] {
  const out: { k: Kind; t: string }[] = []; for (const raw of text.replace(/([^\n])\b(SQL|SAY|POINT|SHOW|DO|NEXT):\s/g, '$1\n$2: ').split('\n')) { const l = raw.trim(); if (!l || /^```/.test(l)) continue; const m = l.match(/^[\s*#>-]*(SQL|SAY|POINT|SHOW|DO|NEXT)\**\s*:\**\s*(.*)$/i); if (m) out.push({ k: m[1].toUpperCase() as Kind, t: m[2].trim() }); else if (out.length && out[out.length - 1].k === 'SQL') out[out.length - 1].t += ` ${l}`; }
  return out;
}
const tidy = (t: string) => t.replace(/\s*[\u2013\u2014]\s*/g, ', ').replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();
const digits = (t: string) => [...t.replace(/(\d),(?=\d{3})/g, '$1').matchAll(/\d+(?:\.\d+)?/g)].map((m) => String(Number(m[0])));
const COUNT = /\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty)\b/gi;
/** A number or a name in the answer that stands nowhere in what came out. */
export function loose(t: string, known: string, people: string[]): string | undefined {
  const k = new Set(digits(known)), low = ` ${known.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;
  for (const n of digits(t.replace(/\b24 ?\/ ?7\b/g, ''))) if (!k.has(n)) return `the number ${n}`;
  for (const m of t.matchAll(COUNT)) { const n = num(m[1]); if (n !== undefined && !k.has(String(n)) && !low.includes(` ${m[1].toLowerCase()} `)) return `the number ${m[1]}`; }
  for (const p of people) for (const w of p.split(' ')) if (w.length > 3 && new RegExp(`\\b${w}\\b`).test(t) && !low.includes(` ${w.toLowerCase()} `)) return `the name ${w}`;
  return undefined;
}

const obj = (t: string): Record<string, unknown> => { const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0) return {}; for (const x of [t.slice(a, b + 1), t.slice(a, b + 1).replace(/[“”]/g, '"').replace(/,\s*}/g, '}')]) try { const v = JSON.parse(x); if (v && typeof v === 'object') return v as Record<string, unknown>; } catch { /* the next way */ } return {}; };
const listOf = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : typeof v === 'string' ? v.split(/,| and /) : []).map((x) => x.trim()).filter(Boolean);
/** One order as a card that waits for a yes. */
export function deedOf(t: string, s: Store, all: Command[], /** the people the answer is about */ about: string[] = [], /** the sums that stood beside them, column by column */ sums: number[][] = []): Deed | string {
  const name = t.match(/^[\w.-]+/)?.[0].toLowerCase() ?? '', args = obj(t), end = t.lastIndexOf('}'), after = tidy(t.slice(end + 1).replace(/^[\s|]+/, '')), who = (n: string) => s.contacts.find((c) => fullName(c).toLowerCase() === n.toLowerCase()) ?? s.contacts.find((c) => c.lastName.toLowerCase() === n.toLowerCase().split(' ').pop());
  if (name === 'text' || name === 'message.send') {
    const to = listOf(args.to ?? args.who).map(who), ids = [...new Set(to.filter((c) => c && !c.dnd).map((c) => c!.id))], words = String(args.words ?? '').replace(/([.!?,])\s*[\u2013\u2014]\s*/g, '$1 ').replace(/\s*[\u2013\u2014]\s*/g, ', ').trim(); if (!ids.length) return `nobody with that name, or he wants no messages: ${listOf(args.to ?? args.who).join(', ')}`; if (!words) return 'the words are missing';
    const hole = words.match(/\[[^\]]{1,40}\]|\{(?!first\})[^}]*\}/)?.[0]; if (hole) return `the text has a hole in it, ${hole}. Write the real words, and when each one has another amount or day, one DO text for each person`;
    // One text to several with a sum that belongs to only one of them would tell the others a wrong number.
    if (ids.length > 1) for (const m of words.match(/\$[\d,.]*\d/g) ?? []) { const n = Number(m.replace(/[$,]/g, '')); if (sums.some((l) => l.includes(n) && l.some((x) => x !== n))) return `the text says ${m} to all of them, but each has another amount. One DO text for each person, with the own amount`; }
    const c = s.contacts.find((x) => x.id === ids[0])!, last = s.conversations.filter((v) => v.contactId === ids[0] && !v.group).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0]?.channel, asked = String(args.channel ?? '').toLowerCase(), ch = /mail/.test(asked) ? 'email' : /whats/.test(asked) ? 'whatsapp' : /sms|text/.test(asked) ? 'sms' : ids.length === 1 && last && last !== 'call' ? last : 'sms';
    return { kind: 'message', title: ids.length === 1 ? `${{ email: 'Email', whatsapp: 'WhatsApp' }[ch as string] ?? 'Text'} to ${fullName(c)}` : `Text to ${ids.length} people`, to: ids, words: ids.length === 1 ? words.replace(/\{first\}/g, c.firstName || c.lastName) : words, channel: ch, risk: 'message' };
  }
  if (name === 'invoice.remind') {
    const only = (listOf(args.to ?? args.who).length ? listOf(args.to ?? args.who) : about).map(who).filter(Boolean).map((c) => c!.id), open = s.invoices.filter((v) => (v.status === 'sent' || v.status === 'overdue') && (!only.length || only.includes(v.contactId)) && !s.contacts.find((c) => c.id === v.contactId)?.dnd), to = [...new Set(open.map((v) => v.contactId))]; if (!to.length) return 'nobody of them has an open bill';
    const sum = open.reduce((n, v) => n + v.total, 0); return { kind: 'remind', title: `Reminder to ${to.length === 1 ? fullName(s.contacts.find((c) => c.id === to[0])!) : `${to.length} customers`}, ${to.length === 1 ? '' : 'together '}${cell(sum, 'money')}`, to, words: 'Hi {first}, a friendly reminder about {amount}. You can pay right from your phone. Any question, just write.', risk: 'message' };
  }
  const c = all.find((x) => x.name === name); if (!c) return `there's no command ${name}`; const miss = Object.keys(c.needs ?? {}).filter((k) => !k.endsWith('?') && (args[k] === undefined || args[k] === '')); if (miss.length) return `${name} needs ${miss.join(', ')}`;
  return { kind: 'do', title: after || c.does.split(/[:.,]/)[0], to: [], run: { name, args }, risk: /cancel|delete|lost|remove|take/.test(name) ? 'delete' : /invoice|paid|gift|estimate\.send|price/.test(name) ? 'money' : 'change' };
}

/** The answer without the offer behind it, for a place where nobody can press yes. */
export const plainSay = (x: Told) => (x.deeds.length ? x.say.replace(/\s*(Should|Shall|Do you want|Want) [^?]*\?\s*$/i, '').trim() || x.say : x.say);
export interface HeadOptions { before: Turned[]; /** "Looking in Orders and Cards" */ onLook?: (words: string) => void; signal?: AbortSignal }
export async function askHead(words: string, o: HeadOptions): Promise<Told> {
  const s = useStore.getState() as Store, tables = tablesOf(s), all = Hands.commands?.() ?? [], people = s.contacts.map(fullName), list = `${commands()}\n\nTABLES\n${describe(tables, s.lists.length)}\nNAMES in customers: ${people.join(', ')}`;
  const lying = (k: string) => tables.find((t) => t.key === k)?.rows.map((r) => Object.values(r.v).filter(Boolean).join(': ')) ?? [], page = [lying('his_numbers').length ? `ON HIS FIRST PAGE, before his eyes\n${lying('his_numbers').join('\n')}` : '', lying('attention').length ? `WHAT DOESN'T GO TOGETHER RIGHT NOW\n${lying('attention').join('\n')}` : ''].filter(Boolean).join('\n\n');
  const talk = o.before.slice(-8).map((t) => `${t.who === 'he' ? 'He' : 'You'}: ${t.text}`).join('\n'), got: { sql: string; r?: Result; why?: string }[] = [], looked: string[] = []; let why = '';
  for (let round = 0; round < 5; round++) {
    const out = got.map((g, i) => (g.r ? `${g.sql}\n${came(g.r, i + 1)}` : `${g.sql}\n#${i + 1}: didn't work, ${g.why}`)).join('\n\n');
    const now = `${moment(s)}\n\n${page}\n\nTHE TALK BEFORE\n${talk || '(nothing yet)'}\n\nHE WRITES NOW: """${words}"""${got.length ? `\n\nWHAT CAME OUT\n${out}` : ''}${why ? `\n\n${why}` : ''}${got.length ? round >= 3 ? '\n\nAnswer now, no SQL any more.' : '' : '\n\nFirst look it up with SQL, if it\'s about his business.'}`;
    const a = lines((await ask(now, { kind: 'ask', list, first: 12_000, all: 26_000, signal: o.signal })).text), q = a.filter((l) => l.k === 'SQL').slice(0, 5); why = '';
    if (q.length && round < 4) {
      const fresh = [...new Set(q.map((l) => l.t.replace(/[;\s]*(#[^']*)?$/, '')))].filter((x) => !got.some((g) => g.r && g.sql === x)); if (!fresh.length && !a.some((l) => l.k === 'SAY')) { why = 'All of that stands above already. Answer now with SAY.'; continue; }
      const mine = fresh.map((sql) => { try { return { sql, r: run(sql, tables) }; } catch (e) { return { sql, why: (e as Error).message.slice(0, 400) }; } }), names = [...new Set(mine.flatMap((g) => (g.r ? tables.filter((t) => new RegExp(`\\b(from|join)\\s+"?${t.key}\\b`, 'i').test(g.sql)).map((t) => ({ 'his numbers': 'your first page', attention: 'what needs you', 'who works when': 'the week' })[t.name] ?? t.name) : [])))];
      if (names.length) o.onLook?.(`Looking in ${names.slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' and $1')}`); got.push(...mine); looked.push(...mine.map((g) => `${g.sql}  >  ${g.r ? g.r.rows.length : g.why}`)); if ((round < 3 && mine.length) || !a.some((l) => l.k === 'SAY')) continue;
    }
    let say = a.filter((l) => l.k === 'SAY').map((l) => tidy(l.t)).join(' '), points = a.filter((l) => l.k === 'POINT').map((l) => tidy(l.t)).filter((t) => t.length > 8).slice(0, 4); const shown = [...got].reverse().find((g) => g.r?.rows.length && g.r.cols.some((c) => c.kind === 'person'))?.r, at = shown?.cols.findIndex((c) => c.kind === 'person') ?? -1, doing = a.filter((l) => l.k === 'DO').map((l) => deedOf(l.t, s, all, shown ? shown.rows.map((x) => String(x.cells[at] ?? '')).filter(Boolean) : [], shown ? shown.cols.flatMap((c, i) => (c.kind === 'money' ? [shown.rows.map((x) => Number(x.cells[i]))] : [])) : [])), bad = doing.filter((d): d is string => typeof d === 'string'), deeds = doing.filter((d): d is Deed => typeof d !== 'string').slice(0, 6);
    if (!say && !deeds.length) { why = 'Your last answer had no SAY line.'; looked.push('no SAY'); continue; } if (bad.length && round < 3) { why = `That DO doesn't work: ${bad.join('; ')}. Write your whole answer again.`; looked.push(why); continue; }
    const known = `${got.filter((g) => g.r).map((g, i) => `${came(g.r!, i + 1)} ${g.r!.rows.map((x) => x.cells.join(' ')).join(' ')}`).join(' ')} ${words} ${talk} ${page} ${moment(s)} ${a.filter((l) => l.k === 'DO').map((l) => l.t).join(' ')} ${got.map((g) => g.sql).join(' ')} ${s.users.map((u) => u.name).join(' ')} ${s.account.name}`, wrong = [say, ...points].map((t) => loose(t, known, people)).find(Boolean);
    if (wrong && round < 3) { why = `Your last answer said: "${say}" But ${wrong} doesn't stand in what came out. Look it up with SQL, or say it without. Write your whole answer again.`; looked.push(why); continue; }
    if (wrong) { points = points.filter((t) => !loose(t, known, people)); say = say.split(/(?<=[.?!])\s+/).filter((t) => !loose(t, known, people)).join(' '); }
    const n = Number(a.find((l) => l.k === 'SHOW')?.t.match(/\d+/)?.[0] ?? NaN), fits = (r?: Result) => !!r && r.rows.length > 0 && (r.rows.length > 1 || r.cols.length > 1), pick = Number.isFinite(n) ? (n > 0 ? got[n - 1]?.r : undefined) : [...got].reverse().find((g) => fits(g.r) && g.r!.rows.length > 1)?.r, result = fits(pick) ? pick : undefined;
    if (!say) say = result ? `${result.rows.length} ${result.rows.length === 1 ? 'line' : 'lines'}, here they are.` : 'That one I can\'t say for sure from what stands in here.';
    return { say, points, result, table: result && tables.find((t) => t.key === result.table), next: a.filter((l) => l.k === 'NEXT').map((l) => tidy(l.t).replace(/^"|"$/g, '')).filter((t) => t.length < 70).slice(0, 3), deeds, looked };
  }
  throw { code: 'long', text: '' };
}
export type { Go };
