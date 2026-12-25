/**
 * Four strong ones for every thing in Kleegr (lane 9). The named commands (deal.move, invoice.paid, task.done) stay the first choice; these are for whatever has none
 * of its own: take it away, change any field of it, the same once more, and new ones made up. What can be meant: things/. Which ones: which.ts, through many.ts.
 */
import { meant } from '@/assistant/one';
import { worker } from '@/assistant/hands/office';
import { focus } from '@/assistant/hands/screen';
import { dayName, readDay, readTime } from '@/assistant/time';
import { num } from '@/assistant/num';
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import { alike } from '@/parts/near';
import { mailOf } from '@/data/addresses';
import { PEOPLE, SOURCES, TOWNS } from '@/data/people';
import { nowIndustry } from '@/store/industry';
import type { Contact, Task } from '@/types';
import { fullName } from '@/utils';
import { newAmount } from './amount';
import { kindOf } from './of';
import { boardNow, stepsNow } from './things/board';
import { thing, things } from './things';
import { put } from './things/put';
import type { Field, Row, Thing } from './types';
import { called, choose } from './which';
import { stepMeant } from './step';
import { travel } from './travel';

const COPIES: Record<string, Parameters<typeof put>[1]> = { bill: 'invoices', estimate: 'estimates', paper: 'papers', card: 'opportunities', task: 'tasks', meeting: 'appointments' };
const str = (v: unknown) => String(v ?? '').trim(), usd = (n: number) => `$${n.toLocaleString('en-US')}`;
const theThing = (a: Args): Thing => { const t = thing(kindOf(a.what) ?? kindOf(a.which) ?? kindOf(a.who) ?? ''); if (!t) throw new Problem(`What is it: a customer, a card, a task, a bill, a price? I don't know what "${str(a.what) || 'that'}" is.`); return t; };
/** The one he means, when it's one. */
function one(t: Thing, words: string, c: Ctx): Row {
  const all = [...t.rows(c), ...(t.more?.(c) ?? [])], it = meant(all as { id: string }[]) ?? all.find((r) => r.id === words); if (it) return it; const l = choose(t, words, c).rows; if (l.length === 1) return l[0];
  const at = (r: Row) => +new Date(t.when?.(r, c) ?? r.updatedAt ?? r.createdAt ?? 0); if (new Set(l.map((r) => t.who?.(r, c) ?? r.id)).size === 1) return [...l].sort((x, y) => at(y) - at(x))[0];
  throw new Problem(`That's ${l.length}: ${l.slice(0, 3).map((r) => t.title(r, c)).join('; ')}${l.length > 3 ? ' and more' : ''}. Which one, or all of them?`);
}
const list = () => things.map((t) => (typeof t.one === 'string' ? t.one : t.key)).join(', ');

/** The field he means, and his words as a value for it. */
function fieldOf(t: Thing, words: string): Field { const l = (t.fields ?? []).filter((f) => f.set), w = words.toLowerCase(), f = l.find((x) => x.name === w) ?? l.find((x) => x.says.test(w)) ?? l.map((x) => ({ x, n: alike(w, x.name) })).sort((p, q) => q.n - p.n).find((x) => x.n > 0.6)?.x; if (!f) throw new Problem(`${words || 'That'} can't be changed there. There's ${l.map((x) => x.name).join(', ')}.`); return f; }
function valueOf(f: Field, said: string, was: unknown, c: Ctx): [unknown, string] {
  if (f.kind === 'money' || f.kind === 'number') { const n = newAmount(said, Number(was) || 0); if (n === undefined) throw new Problem(`How much should it be?`); return [n, f.kind === 'money' ? usd(n) : String(n)]; }
  if (f.kind === 'day') { const d = readDay(said), m = readTime(said); if (!d) throw new Problem(`Which day is that, ${said}?`); if (m !== undefined) d.setMinutes(m); return [d.toISOString(), dayName(d)]; }
  if (f.kind === 'worker') { const u = worker(c, said); return [u.id, u.name]; }
  if (f.kind === 'yes') { const no = /^(no|off|not|false|un\w+|stop)\b/i.test(said); return [!no, no ? 'off' : 'on']; }
  if (f.kind === 'pick') { const l = f.picks?.(c) ?? [], w = said.toLowerCase(), x = l.find((y) => y.name.toLowerCase() === w) ?? l.find((y) => y.name.toLowerCase().includes(w) || w.includes(y.name.toLowerCase())) ?? stepMeant(l.map((y, i) => ({ ...y, order: i })), said); if (!x) throw new Problem(`It can be ${l.map((y) => y.name).join(', ')}.`); return [x.id, x.name]; }
  return [said, `"${said}"`];
}

/* ── new ones, made up ── */
const FIRST = ['Yossi', 'Chaya', 'Michael', 'Rivky', 'Ari', 'Laura', 'Menachem', 'Suri', 'Daniel', 'Bluma', 'Peter', 'Yides', 'Anthony', 'Shaindy', 'Mendel', 'Karen', 'Hillel', 'Gail', 'Nuchem', 'Elena'], LAST = ['Adler', 'Bloom', 'Cohen', 'Deutsch', 'Ehrlich', 'Fogel', 'Glick', 'Hoffman', 'Itzkowitz', 'Jensen', 'Kohn', 'Landau', 'Mermelstein', 'Nussbaum', 'Oberlander', 'Pollak', 'Rand', 'Steiner', 'Teller', 'Unger', 'Vogel', 'Wagner', 'Zucker', 'Marino', 'Keller', 'Burns', 'Ortiz', 'Parker', 'Reyes', 'Dunn'];
function newPeople(n: number, c: Ctx): Contact[] {
  const s = c.store(), have = new Set(s.contacts.map((p) => fullName(p))), family = new Set(s.contacts.map((p) => p.lastName)), pool: [string, string][] = [...PEOPLE.filter(([, l]) => !family.has(l)), ...LAST.filter((l) => !family.has(l)).map((l, i) => [FIRST[(i * 7) % FIRST.length], l] as [string, string])]; const had = new Set([...have, ...pool.map(([f, l]) => `${f} ${l}`)]); for (let i = 0; i < 1800 && pool.length < n + 60; i++) { const x: [string, string] = [FIRST[(i * 3 + 1) % FIRST.length], LAST[(i * 7 + Math.floor(i / FIRST.length)) % LAST.length]], k = `${x[0]} ${x[1]}`; if (!had.has(k)) { had.add(k); pool.push(x); } }
  const by = s.contacts.length, at = Date.now(); return pool.filter(([f, l]) => !have.has(`${f} ${l}`)).slice(0, n).map(([firstName, lastName], i) => ({ id: `c_new_${at}_${i}`, firstName, lastName, email: mailOf(`${firstName} ${lastName}`), phone: `(845) 555-01${String((by * 7 + i * 13) % 100).padStart(2, '0')}`, tags: ['new'], source: SOURCES[(by + i) % SOURCES.length], ownerId: s.users[i % s.users.length]?.id ?? 'u_me', dnd: false, createdAt: new Date(at - i * 1000).toISOString(), lastActivityAt: new Date(at - i * 1000).toISOString(), customFields: {}, town: TOWNS[(by + i) % TOWNS.length][0], zip: TOWNS[(by + i) % TOWNS.length][1] }));
}
const MAKES: Record<string, (n: number, a: Args, c: Ctx) => Promise<Row[]>> = {
  person: async (n, _, c) => { const l = newPeople(n, c); for (const [i, p] of l.entries()) await travel(p.id, () => c.patch({ contacts: [p, ...c.store().contacts] }), i, l.length); return l; },
  card: async (n, a, c) => { const s = c.store(), b = boardNow(c), step = (a.step && stepMeant(b.stages, str(a.step))) || stepsNow(c)[0], open = new Set(s.opportunities.filter((o) => o.pipelineId === b.id).map((o) => o.contactId)), who = s.contacts.filter((p) => !open.has(p.id)), more = who.length < n ? newPeople(n - who.length, c) : [], all = [...who, ...more].slice(0, n), like = s.plan.deals.length ? s.plan.deals : []; if (more.length) c.patch({ contacts: [...more, ...c.store().contacts] });
    const l = all.map((p, i) => { const d = like[(i * 3 + 1) % Math.max(1, like.length)] as unknown as { what?: string; title?: string; name?: string; amount?: number; price?: number } | undefined, sv = s.products[i % Math.max(1, s.products.length)], w = str(d?.what ?? d?.title ?? d?.name) || sv?.name.toLowerCase() || 'new'; return { id: `opp_new_${Date.now()}_${i}`, name: `${p.lastName}, ${w}`, contactId: p.id, pipelineId: b.id, stageId: step.id, monetaryValue: Number(d?.amount ?? d?.price ?? sv?.price ?? 0), status: 'open' as const, ownerId: s.users[i % s.users.length].id, followers: [], source: p.source, tags: [], activity: { calls: 0, sms: 0, emails: 0, notes: 0, tasks: 0, appointments: 0 }, lastActivityAt: new Date().toISOString(), createdBy: 'You', createdAt: new Date(Date.now() - i).toISOString(), updatedAt: new Date().toISOString() }; });
    for (const [i, o] of l.entries()) await travel(o.id, () => c.patch({ opportunities: [o, ...c.store().opportunities] }), i, l.length); return l; },
  task: async (n, a, c) => { const s = c.store(), said = str(a.name), t0 = Date.now(), like = said ? [said] : [...s.plan.tasks, ...s.contacts.slice(0, 12).map((p) => `Call ${fullName(p)} back`)].filter((x) => !s.tasks.some((t) => t.title === x)), day = readDay(str(a.when)) ?? new Date(), l: Task[] = Array.from({ length: n }, (_, i) => ({ id: `t_new_${t0}_${i}`, title: like[i % Math.max(1, like.length)] ?? 'Call back', dueDate: new Date(new Date(day).setHours(9 + (i % 8), 0, 0, 0)).toISOString(), assigneeId: s.users[i % s.users.length].id, priority: 'medium' as const, status: 'open' as const, column: 'todo' as const, createdAt: new Date().toISOString() })); for (const [i, t] of l.entries()) await travel(t.id, () => c.patch({ tasks: [t, ...c.store().tasks] }), i, l.length); return l; },
};

export const commands: Command[] = [
  { name: 'record.delete', does: `takes away any thing, one, some or all: "delete the two late tasks", "all the drafts", "everybody from Monsey". It can always come back with take.back. What: ${list()}`, needs: { what: 'what kind of thing', who: 'which: a name, words out of it, or "all", "the late ones", "all but Weiss"' }, screen: (a) => thing(kindOf(a.what) ?? '')?.page ?? '',
    of: (a) => kindOf(a.what) ?? kindOf(a.who), by: 'who', now: 'gone',
    run(a, c) { const t = theThing(a); if (!t.remove) throw new Problem(`${called(t, 2, c)} can't be deleted in Kleegr.`); const r = one(t, str(a.who), c), name = t.title(r, c); t.remove([r], c); if ([...t.rows(c), ...(t.more?.(c) ?? [])].some((x) => x.id === r.id)) throw new Problem(`${name} can't go, that's the last one there.`); return { did: `${name} is gone` }; } },
  { name: 'record.change', does: `changes what stands on any thing, on one, some or all of them, when no other command does it. What: ${list()}. Fields, like: name, amount, day, worker, priority, source, on or off`, needs: { what: 'what kind of thing', who: 'which: a name, or "all", "the late ones"', field: 'what of it: name, amount, due day, worker, priority', to: 'the new value, his words; an amount may be "10% more"' }, screen: (a) => thing(kindOf(a.what) ?? '')?.page ?? '',
    of: (a) => kindOf(a.what), by: 'who', now: (a) => `: ${str(a.field)} is ${str(a.to)} now`,
    run(a, c) { const t = theThing(a), r = one(t, str(a.who), c), f = fieldOf(t, str(a.field)), was = f.get(r, c), [v, says] = valueOf(f, str(a.to), was, c), name = t.title(r, c); f.set!(r, v, c); return { did: `${name}: ${f.name} is ${says} now`, point: { id: r.id } }; } },
  { name: 'record.copy', does: `the same once more: copies any thing. What: ${things.filter((t) => t.copy).map((t) => (typeof t.one === 'string' ? t.one : t.key)).join(', ')}`, needs: { what: 'what kind of thing', who: 'which: a name, or "all"', 'name?': 'what the new one is called', 'for?': 'another customer it should stand on' }, screen: (a) => thing(kindOf(a.what) ?? '')?.page ?? '',
    of: (a) => kindOf(a.what), by: 'who', now: 'copied',
    run(a, c) { const t = theThing(a); if (!t.copy) throw new Problem(`${called(t, 2, c)} can't be copied in Kleegr.`); const r = one(t, str(a.who), c), x = t.copy(r, str(a.name), c); if (a.for && 'contactId' in x) { const p = c.make(str(a.for)), key = COPIES[t.key]; if (key) put(c, key, x.id, { contactId: p.id }); } const n = [...t.rows(c), ...(t.more?.(c) ?? [])].find((y) => y.id === x.id) ?? x; return { did: `copied: ${t.title(n, c)}`, point: { id: n.id } }; } },
  { name: 'record.make', does: 'makes up as many new ones as he says, to play with: "add ten customers", "give me fifty people", "five more cards", "twenty tasks". One with a name: contact.add, deal.add, task.add', needs: { what: 'customers, cards or tasks', how_many: 'the number', 'step?': 'cards: at which step', 'name?': 'tasks: the words', 'when?': 'tasks: which day' }, screen: (a) => thing(kindOf(a.what) ?? '')?.page ?? '',
    async run(a, c) { const t = theThing(a), m = MAKES[t.key], n = Math.min(100, Math.max(1, Math.round(num(a.how_many) ?? 5))); if (!m) throw new Problem(`I can make up customers, cards and tasks. Which one?`); if (t.key === 'person') await focus(c, 'contact', 'list', 'contacts.list'); const l = await m(n, a, c), all = t.rows(c).length; return { did: `${l.length} new ${called(t, l.length, c)}: ${l.slice(0, 3).map((r) => t.title(r, c)).join('; ')}${l.length > 3 ? ` and ${l.length - 3} more` : ''}. That makes ${all}${(num(a.how_many) ?? 0) > 100 ? '. A hundred at a time is the most here' : ''}`, point: l[0] && { id: l[0].id } }; } },
];
