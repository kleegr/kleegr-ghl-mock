/**
 * A file put to a question of Ask AI: out of his computer, his Media, his Documents, or one that's ready here. A sheet is really read
 * (its lines counted, a column added up, a name found), a text by its own words, and the paper written by hand is written out. Nothing
 * leaves the browser. His own photo isn't read at the booth, and it says so. `node scripts/check-ai-gaps.mjs`
 */
import type { MediaFile } from '@/data/office';
import { findPassages, keys } from '@/data/passages';
import { nowIso, usd } from '@/store/base';
import { useStore, type StoreState } from '@/store/useStore';
import type { Answer, Deed, Go, ID, InvoiceLineItem, KnowledgeDoc, Paper } from '@/types';
import { fullName } from '@/utils';
import { filled, piecesOf, valuesOf, wordsOf } from '@/modules/payments/lib/pieces';
import { ownFiles, readFile } from '../knowledge/readFile';
import { csvRows, sheetOf } from './sheet';
import { noteOf, type Note } from './hand';

type S = StoreState;
export type FileKind = 'sheet' | 'text' | 'note' | 'photo' | 'closed';
export interface Put { id: ID; name: string; kind: FileKind; at: string; from: 'his' | 'media' | 'papers' | 'ready'; head?: string[]; rows?: string[][]; text?: string; note?: Note; /** Where it stands in here. */ go?: Go }
/** His own pictures: they stay in this window. */
export const shots = new Map<ID, string>();
/** Somebody new: nothing of the one before stays. It begins to watch with the first picture. */
let watches = false; const watch = () => { if (watches) return; watches = true; useStore.subscribe((s, was) => { if (s.visitor === was.visitor || !shots.size) return; for (const u of shots.values()) try { URL.revokeObjectURL(u); } catch { /* gone already */ } shots.clear(); }); };
const S0 = () => useStore.getState();
export const readPref = <T,>(s: Pick<S, 'prefs'>, id: string, usual: T): T => { const v = s.prefs.find((p) => p.id === id)?.value; if (typeof v !== 'string') return usual; try { return JSON.parse(v) as T; } catch { return usual; } };
export const keepPref = (id: string, x: unknown) => S0().setPref(id, JSON.stringify(x));
export const filesOf = (s: Pick<S, 'prefs'>): Put[] => readPref<Put[]>(s, 'ask.files', []);
export const fileOf = (s: Pick<S, 'prefs'>, id?: ID) => (id ? filesOf(s).find((f) => f.id === id) : undefined);
/** Kept once: the same one put in twice is the same one. */
export function keepFile(f: Omit<Put, 'at'>): Put { const l = filesOf(S0()), x = { ...f, at: nowIso() }; keepPref('ask.files', [x, ...l.filter((y) => y.id !== f.id)].slice(0, 40)); return x; }
export const dropFile = (id: ID) => { shots.delete(id); keepPref('ask.files', filesOf(S0()).filter((f) => f.id !== id)); };

/* ── what's there to pick ── */
const priceRows = (s: S) => s.products.filter((p) => p.price > 0).map((p) => [p.name, p.category ?? (p.kind === 'product' ? 'Goods' : 'Work'), String(p.price)]);
const oldRows = (s: S) => s.contacts.filter((c) => c.lastName).slice(0, 60).map((c) => { const l = s.invoices.filter((v) => v.contactId === c.id && v.status === 'paid'); return [fullName(c), c.phone, c.town ?? '', String(l.length), String(l.reduce((t, v) => t + v.total, 0))]; });
export const paperWords = (s: S, d: Paper) => filled(wordsOf(piecesOf(d)), valuesOf(d, s.account, s.contacts.find((c) => c.id === d.contactId)));
export function fromMedia(s: S, f: MediaFile): Omit<Put, 'at'> {
  const is = { id: `m_${f.id}`, name: f.name, from: 'media' as const, go: { path: '/media' } }; if (f.kind === 'picture' || f.kind === 'video') return { ...is, kind: 'photo' };
  if (/^old customers/i.test(f.name)) return { ...is, kind: 'sheet', head: ['Name', 'Phone', 'Town', 'Bills', 'Paid all together'], rows: oldRows(s) }; if (/^price list/i.test(f.name)) return { ...is, kind: 'text', text: ownFiles(s)[0].text };
  if (/^agreement/i.test(f.name)) { const d = s.papers.find((x) => x.status !== 'archived'); if (d) return { ...is, kind: 'text', text: wordsOf(piecesOf(d)).replace(/\{\{[^}]*\}\}/g, '________') }; }
  if (/insurance/i.test(f.name)) return { ...is, kind: 'text', text: `This letter says that ${s.account.name}, ${s.account.street}, ${s.account.town}, is insured for its work.\n\nGeneral liability: $1,000,000 for one accident, and $2,000,000 for all of them together.\n\nIt runs until December 31, ${new Date().getFullYear() + 1}. Whoever needs his own name on it asks the office, and gets it the same day.` };
  return { ...is, kind: 'closed' };
}
export const fromPaper = (s: S, d: Paper): Omit<Put, 'at'> => ({ id: `p_${d.id}`, name: `${d.title}, ${fullName(s.contacts.find((c) => c.id === d.contactId) ?? { firstName: '', lastName: 'nobody yet' })}`, kind: 'text', from: 'papers', text: `${paperWords(s, d)}${d.value ? `\n\nAll together: ${usd(d.value)}.` : ''}\n\n${{ draft: 'It wasn\'t sent yet.', waiting: 'It was sent, and it waits to be signed.', completed: `It's signed${d.signedAt ? `, on ${new Date(d.signedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}` : ''}.`, archived: 'It\'s in the archive.' }[d.status]}`, go: { path: '/documents', focus: ['document', d.id] } });
export function handOne(s: S): Omit<Put, 'at'> | undefined { const note = noteOf(s); return note && { id: 'ready_note', name: 'Order on paper.jpg', kind: 'note', from: 'ready', note }; }
export const ready = (s: S): Omit<Put, 'at'>[] => { const n = handOne(s); return [...(n ? [n] : []), { id: 'ready_prices', name: 'Price list.csv', kind: 'sheet', from: 'ready', head: ['Name', 'Kind', 'Price'], rows: priceRows(s) }, { id: 'ready_bills', name: 'Bills.csv', kind: 'sheet', from: 'ready', head: ['Number', 'Customer', 'Town', 'Total', 'Stands'], rows: s.invoices.slice(0, 80).map((v) => { const c = s.contacts.find((x) => x.id === v.contactId); return [v.number, c ? fullName(c) : '', c?.town ?? '', String(v.total), v.status]; }) }]; };
/** By a name he says: "the old customers sheet", "the agreement with Klein", "the handwritten order". */
export function findFile(s: S, said: string): Omit<Put, 'at'> | undefined {
  const w = said.toLowerCase(); if (/hand|note\b|on paper|scribbl|photo of an order/.test(w)) return handOne(s); const has = keys(said).filter((x) => !/^(file|paper|pdf|sheet|list)$/.test(x)), all = [...filesOf(s), ...ready(s), ...s.files.filter((f) => f.kind !== 'video').map((f) => fromMedia(s, f)), ...s.papers.filter((d) => d.status !== 'archived').map((d) => fromPaper(s, d))];
  const l = all.map((f) => ({ f, n: has.filter((x) => f.name.toLowerCase().includes(x)).length + (f.kind === 'sheet' && /sheet|excel|csv|spread/.test(w) ? 0.5 : 0) })).sort((a, b) => b.n - a.n)[0]; return l?.n ? l.f : undefined;
}
/** One he picked on his computer or took with his phone. */
export async function takeFile(f: File): Promise<Put> {
  const id = `h_${Date.now().toString(36)}${f.size.toString(36)}`, is = { id, name: f.name, from: 'his' as const }, end = /\.(\w+)$/.exec(f.name)?.[1].toLowerCase() ?? '';
  if (f.type.startsWith('image/') || /^(jpe?g|png|heic|webp|gif)$/.test(end)) { try { watch(); shots.set(id, URL.createObjectURL(f)); } catch { /* it goes without the picture */ } return keepFile({ ...is, kind: 'photo' }); }
  try { const t = ['csv', 'tsv'].includes(end) ? csvRows(await f.text()) : end === 'xlsx' ? await sheetOf(await f.arrayBuffer()) : undefined; if (t?.length) return keepFile({ ...is, kind: 'sheet', head: t[0], rows: t.slice(1, 3000) }); } catch { /* not one it can open */ }
  const text = ['csv', 'tsv', 'xlsx'].includes(end) ? undefined : await readFile(f); return keepFile(text?.trim() ? { ...is, kind: 'text', text: text.slice(0, 60_000) } : { ...is, kind: 'closed' });
}

/* ── what it reads in it ── */
const num = (c: string) => { const x = Number(c.replace(/[$,\s]/g, '')); return c.trim() && Number.isFinite(x) ? x : undefined; }, low = (w: string) => w.toLowerCase(), plain = (w: string) => ` ${low(w).replace(/[^a-z0-9]+/g, ' ').trim()} `;
/** Columns one can add up: numbers, and not a phone or a house number. */
const sums = (f: Put) => (f.head ?? []).flatMap((h, i) => { const l = (f.rows ?? []).map((r) => r[i] ?? '').filter((x) => x.trim()); return l.length && !/phone|zip|number|^id$|date|street/i.test(h) && l.filter((x) => num(x) !== undefined).length > l.length * 0.6 ? [i] : []; });
const money = (h: string) => /price|total|paid|amount|cost|sum|value|owe|balance|\$/i.test(h), show = (h: string, n: number) => (money(h) ? usd(Math.round(n * 100) / 100) : (Math.round(n * 100) / 100).toLocaleString('en-US'));
const named = (f: Put, r: string[]) => r.find((c, i) => /name|customer|who|what|item|product/i.test(f.head?.[i] ?? '') && c.trim()) ?? r[0];
const tableOf = (f: Put, rows: string[][]): Answer['table'] => ({ head: f.head ?? [], right: sums(f), rows: rows.slice(0, 40).map((r, i) => ({ id: `r${i}`, cells: (f.head ?? []).map((h, k) => { const n = num(r[k] ?? ''); return n !== undefined && money(h) ? usd(n) : r[k] ?? ''; }) })) });
const LINES = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? 'line' : 'lines'}`;

function sheetAsk(f: Put, q: string): Answer | undefined {
  const rows = f.rows ?? [], head = f.head ?? [], w = plain(q), cols = sums(f), is = (x: string) => { const p = plain(x); return p.trim().length > 2 && num(x) === undefined && w.includes(p); };
  // "how many are from Monsey", "add up what Klein paid": only the lines where that stands
  const hits = head.flatMap((h, i) => { const l = [...new Set(rows.map((r) => (r[i] ?? '').trim()))].filter(is).sort((a, b) => b.length - a.length); return l.length ? [{ h, i, v: l[0] }] : []; }), hit = hits[0], some = hit ? rows.filter((r) => hits.every((x) => plain(r[x.i] ?? '').includes(plain(x.v)))) : rows, of = hit ? ` with ${hits.map((x) => x.v).join(' and ')}` : '';
  const col = cols.find((i) => keys(head[i]).some((k) => keys(q).includes(k))) ?? cols[cols.length - 1], next = [...(cols.length ? [`Add up ${low(head[cols[cols.length - 1]])}`] : []), ...(rows.length ? [`Find ${named(f, rows[Math.min(3, rows.length - 1)])}`] : []), 'How many lines are in it?'], say = (x: string, l?: string[][]): Answer => ({ topic: 'file', say: x, table: l?.length ? tableOf(f, l) : undefined, next: next.filter((n) => low(n) !== low(q.trim())) });
  const all = (i: number, l: string[][]) => l.reduce((t, r) => t + (num(r[i] ?? '') ?? 0), 0);
  if (/\b(most|highest|biggest|largest|dearest|most expensive|best|top|least|lowest|smallest|cheapest)\b/i.test(q) && col !== undefined && some.length) { const up = !/least|lowest|smallest|cheapest/i.test(q), l = [...some].sort((a, b) => ((num(b[col] ?? '') ?? 0) - (num(a[col] ?? '') ?? 0)) * (up ? 1 : -1)), t = l[0]; return say(`${named(f, t)} has the ${up ? 'most' : 'least'}: ${show(head[col], num(t[col] ?? '') ?? 0)} (${low(head[col])}).`, l.slice(0, 5)); }
  if (/\baverage|on average|the middle\b/i.test(q) && col !== undefined && some.length) return say(`${head[col]} is ${show(head[col], all(col, some) / some.length)} on average, over ${LINES(some.length)}${of}.`);
  if (/\b(add (it |them )?(up|together)|adds? up|sum|total|all together|altogether|how much|together)\b/i.test(q) && !(hit && /how much (is|does|for)\b/i.test(q))) return col === undefined ? say(`There's no column with numbers in ${f.name}. The columns are ${head.join(', ')}.`) : say(`${head[col]} adds up to ${show(head[col], all(col, some))}, over ${LINES(some.length)}${of}.`, hit ? some : undefined);
  if (/\bhow many|\bcount\b|number of|how long is/i.test(q)) return say(hit ? `${LINES(some.length)} ${some.length === 1 ? 'has' : 'have'} ${hits.map((x) => x.v).join(' and ')} in ${some.length === 1 ? 'it' : 'them'}, out of ${rows.length}.` : `${LINES(rows.length)}, and ${head.length} columns: ${head.join(', ')}.`, hit ? some : undefined);
  if (/what('?s| is| stands)? ?(in|on|this|it|there)|read (it|this|that)|look (at|over)|tell me about (it|this)|sum it up|^\W*$/i.test(q) && !hit) return say(`${LINES(rows.length)} with ${head.join(', ')}.${cols.length ? ` ${head[cols[cols.length - 1]]} adds up to ${show(head[cols[cols.length - 1]], all(cols[cols.length - 1], rows))}.` : ''}`, rows.slice(0, 6));
  const k = keys(q.replace(/\b(find|show|look|search|where|who|give|line|sheet|file|list)\b/gi, ' ')), l = rows.map((r) => ({ r, n: k.filter((x) => low(r.join(' ')).includes(x)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n), top = l.filter((x) => x.n === l[0].n).map((x) => x.r); if (!k.length) return undefined;
  if (!top.length) return undefined; return top.length === 1 ? say(`${named(f, top[0])}: ${head.map((h, i) => (top[0][i]?.trim() && top[0][i] !== named(f, top[0]) ? `${low(h)} ${num(top[0][i]) !== undefined && money(h) ? usd(num(top[0][i])!) : top[0][i]}` : '')).filter(Boolean).join(', ')}.`) : say(`${LINES(top.length)} ${top.length === 1 ? 'fits' : 'fit'}.`, top);
}
const docOf = (f: Put): KnowledgeDoc => ({ id: f.id, base: '', kind: 'text', title: f.name, text: f.text, at: f.at });
function textAsk(f: Put, q: string): Answer | undefined {
  const text = f.text ?? '', parts = text.split(/\n\s*\n/).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean), open = f.go ? { ...f.go, label: f.from === 'papers' ? 'Open the paper' : 'Open Media' } : undefined, next = ['Which amounts stand in it?', 'Which days stand in it?', 'What does it say, in short?'], say = (x: string, lines?: string[]): Answer => ({ topic: 'file', say: x, lines: lines?.length ? lines : undefined, open, next: next.filter((n) => low(n) !== low(q.trim())) });
  const with_ = (r: RegExp) => [...new Set(parts.flatMap((p) => p.split(/(?<=[.!?]) (?=[A-Z])/)).filter((p) => r.test(p)))].slice(0, 6), AMOUNT = /\$ ?\d|\b\d+ ?(dollars|percent|%)/i, DAY = /\b(sun|mon|tues|wednes|thurs|fri)day\b|\b(january|february|march|april|may|june|july|august|september|october|november|december) \d|\b\d{1,2}\/\d{1,2}\b|\b\d+ (days?|weeks?|months?|years?)\b/i;
  if (/\b(amounts?|sums?|prices|money|numbers)\b/i.test(q) && /which|what|all|any|stand/i.test(q)) { const l = with_(AMOUNT); return say(l.length ? `These amounts stand in ${f.name}:` : `No amount stands in ${f.name}.`, l); }
  if (/\b(which|what|any|all)\b.*\b(days?|dates?|deadlines?)\b/i.test(q)) { const l = with_(DAY); return say(l.length ? `These days and times stand in ${f.name}:` : `No day stands in ${f.name}.`, l); }
  if (/in short|what does it say|what('?s| is| stands)? ?(in|on) (it|this|there)|what is (it|this)|read (it|this|that)|look (at|over)|sum it up|summary|^\W*$/i.test(q)) return say(`${f.name}, ${text.split(/\s+/).filter(Boolean).length.toLocaleString('en-US')} words. It says:`, parts.filter((p) => p.length > 24).slice(0, 4).map((p) => (p.length > 190 ? `${p.slice(0, 190).replace(/\s+\S*$/, '')}...` : p)));
  const l = findPassages(q, [docOf(f)]).slice(0, 2).map((p) => p.text); if (l.length) return say(`${f.name} says: "${l[0]}"`, l.slice(1));
  const k = keys(q), near = parts.map((p) => ({ p, n: k.filter((x) => low(p).includes(x)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n)[0]; return near && near.n >= Math.max(1, Math.ceil(k.length / 2)) ? say(`${f.name} says: "${near.p.length > 320 ? `${near.p.slice(0, 320).replace(/\s+\S*$/, '')}...` : near.p}"`) : undefined;
}
/** Which of the three fits this business best comes first. */
export const TURN = [['job', 'Make a job of it'], ['order', 'Make an order of it'], ['bill', 'Make a bill of it']] as const;
export const turnsFor = (n: Note, s: S): string[] => { const wares = n.lines.filter((x) => s.products.find((p) => p.id === x.p)?.kind === 'product').length >= n.lines.length / 2; return (wares ? [1, 2, 0] : [0, 2, 1]).map((i) => TURN[i][1]); };
const noteSum = (n: Note) => n.lines.reduce((t, x) => t + x.qty * x.price, 0);
export function noteAsk(f: Put, s: S): Answer { const n = f.note!, x = n.lines[n.unsure.line]; return { topic: 'file', say: `It's an order from ${n.by}, written by hand on ${n.date}. ${n.lines.length} things, wanted by ${n.day}, and somebody should call first.`, lines: [`Look over it once: the ${x.qty} before "${low(x.name)}" could also be a ${n.unsure.or}. I took ${x.qty}.`, 'The prices don\'t stand on the paper, they come out of your own price list.'], table: { head: ['What', 'How many', 'Price', 'Together'], right: [1, 2, 3], rows: [...n.lines.map((y, i) => ({ id: `n${i}`, cells: [y.name, String(y.qty), usd(y.price), usd(y.qty * y.price)], go: y.p ? { path: '/payments?tab=products' } : undefined })), { id: 'all', cells: ['All together', '', '', usd(noteSum(n))] }] }, next: turnsFor(n, s) }; }
const photoSay = (f: Put): Answer => ({ topic: 'file', say: f.from === 'his' ? 'Your own photo I don\'t read here at the booth. It stays on this screen and goes nowhere.' : `${f.name} is a picture, and pictures I don't read here at the booth.`, lines: ['In your own Kleegr you add it the same way, and it writes out what stands on it. With a clear hand that works, mostly. Look over it once, a number or a name can come out wrong.', 'There\'s an order on paper ready here, to see how it goes.'], next: ['Read the order written by hand'] });
/** What it says about a file. `only`: nothing when it isn't in there, so somebody else can answer. */
export function fileAsk(f: Put, q: string, s: S, only = false): Answer | undefined {
  if (f.kind === 'note') return only && !/\b(it|paper|note|order|hand|wr[io]te|written|read)\b/i.test(q) ? undefined : noteAsk(f, s); if (f.kind === 'photo') return only ? undefined : photoSay(f);
  if (f.kind === 'closed') return only ? undefined : { topic: 'file', say: `${f.name} I can't open here at the booth. A table, a text or a Word file I can.`, lines: ['In your own Kleegr it reads PDFs too.'], next: ['Read the order written by hand'] };
  const a = f.kind === 'sheet' ? sheetAsk(f, q) : textAsk(f, q); if (a || only) return a; return { topic: 'file', say: `Nothing about that stands in ${f.name}.`, lines: [f.kind === 'sheet' ? `The columns are ${f.head?.join(', ')}.` : 'I only say what really stands there.'], next: f.kind === 'sheet' ? ['How many lines are in it?', `Add up ${low(f.head?.[sums(f).slice(-1)[0]] ?? 'it')}`] : ['What does it say, in short?', 'Which amounts stand in it?'] };
}
/** A job, an order or a bill out of the paper: the card he says yes on. */
export function turnInto(what: (typeof TURN)[number][0], f: Put): Deed { const n = f.note!, many = `${n.lines.length} ${n.lines.length === 1 ? 'thing' : 'things'}`; return { kind: 'paper', name: what, ref: f.id, to: [n.who], amount: noteSum(n), title: `${{ job: 'Job', order: 'Order', bill: 'Invoice' }[what]} for ${n.by}: ${many}, ${usd(noteSum(n))}`, risk: what === 'bill' ? 'money' : 'change' }; }
export const turnIn = (w: string): (typeof TURN)[number][0] | undefined => { const q = low(w); return !/\b(make|put|turn|create|write|do|open)\b/.test(q) || !/\b(it|this|that|note|paper|them)\b/.test(q) ? undefined : /\b(bill|invoice)\b/.test(q) ? 'bill' : /\bjobs?\b|\bvisit\b/.test(q) ? 'job' : /\border\b/.test(q) ? 'order' : undefined; };
/** It really gets made, line by line. */
export function doTurn(d: Deed): { did: string; go?: Go } {
  const s = S0(), n = fileOf(s, d.ref)?.note ?? noteOf(s); if (!n) return { did: 'That paper isn\'t here any more.' }; const items = n.lines.map((x) => ({ name: x.name, qty: x.qty, unitPrice: x.price, productId: x.p })), by = `Wanted by ${n.day}. Call first.`;
  if (d.name === 'job') { const j = s.addJob({ contactId: n.who, title: n.lines[0].name, lines: n.lines.map((x) => ({ productId: x.p, name: x.name, qty: x.qty, rate: x.price, kind: s.products.find((p) => p.id === x.p)?.kind ?? 'service' })) as never }); s.addJobNote(j.id, `From a paper written by hand. ${by}`); return { did: `${j.number} for ${n.by} is there, with ${n.lines.length} lines, and the note "${by}"`, go: { path: '/field-services/jobs', focus: ['job', j.id] } }; }
  const v = s.addInvoice({ contactId: n.who, items: items as (InvoiceLineItem & { unitPrice: number })[], status: d.name === 'order' ? 'sent' : 'draft', name: n.lines.length > 1 ? `${n.lines[0].name} and ${n.lines.length - 1} more` : n.lines[0].name, ...(d.name === 'order' ? { order: { from: 'shop' } } : {}) } as Parameters<S['addInvoice']>[0]); s.addContactNote(n.who, `Order on paper, ${v.number}. ${by}`);
  return d.name === 'order' ? { did: `The order for ${n.by} is in, ${v.number}, ${usd(v.total)}. It isn't paid yet`, go: { path: '/payments?tab=orders', focus: ['invoice', v.id] } } : { did: `${v.number} for ${n.by} is written, ${usd(v.total)}. It's a draft, nothing went out yet`, go: { path: '/payments', focus: ['invoice', v.id] } };
}
