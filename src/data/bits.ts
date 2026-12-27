/** What he builds out of parts: an email, a page, a pop-up. Rows, columns in a row, and the parts in a column. Only the shape and what can be done with it; how it looks stands in modules/build. */
import type { ID } from '@/types';
import { newId } from '@/store/base';

export type BitKind = 'text' | 'head' | 'sub' | 'list' | 'image' | 'button' | 'line' | 'space' | 'social' | 'video' | 'logo' | 'timer' | 'product' | 'code' | 'foot' | 'faq' | 'progress' | 'form' | 'survey' | 'calendar' | 'map' | 'reviews' | 'menu' | /** A whole ready section of a page. */ 'part';
export type Side = 'left' | 'center' | 'right';
export interface Bit {
  id: ID; kind: BitKind; text?: string;
  /** Where a press leads: a page, a trigger link (`link:` and its id), an address, `next` in a funnel, `popup`, `call`. */ to?: string;
  /** A picture: his own, `design:` out of Creator Studio, or the words it's drawn from. */ src?: string; alt?: string;
  /** Which form, survey, calendar, clock or product. */ of?: ID;
  size?: number; bold?: boolean; italic?: boolean; under?: boolean; font?: string; color?: string; bg?: string; align?: Side; /** Above and below, in points. */ pad?: number; round?: number; /** Percent of the column. */ wide?: number; high?: number; tall?: number; space?: number;
  block?: import('@/types').PageBlock;
  /** How it comes in. */ anim?: 'fade' | 'up' | 'side' | 'grow';
  hide?: 'phone' | 'computer'; items?: { q: string; a: string }[]; on?: string[];
}
export interface Row { id: ID; cols: Bit[][]; /** Shares of the columns, 1 and 1 when nothing stands here. */ share?: number[]; bg?: string; pad?: number; hide?: 'phone' | 'computer'; /** Stays side by side on a phone too. */ side?: boolean; name?: string; anim?: Bit['anim']; /** From edge to edge: a ready section. */ full?: boolean }
/** What holds for the whole email. */
export interface MailLook { bg: string; paper: string; font: string; /** The letters of the headlines, when they are others. */ heads?: string; width: number; round: number; link: string }

export const mapBits = (rows: Row[], f: (b: Bit) => Bit | null): Row[] => rows.map((r) => ({ ...r, cols: r.cols.map((c) => c.map(f).filter((b): b is Bit => !!b)) }));
export const allBits = (rows: Row[]): Bit[] => rows.flatMap((r) => r.cols.flat());
export const bitOf = (rows: Row[], id: ID | null) => (id ? allBits(rows).find((b) => b.id === id) : undefined);
export const rowOf = (rows: Row[], id: ID | null) => rows.find((r) => r.id === id || r.cols.some((c) => c.some((b) => b.id === id)));
export const setBit = (rows: Row[], id: ID, x: Partial<Bit>) => mapBits(rows, (b) => (b.id === id ? { ...b, ...x, id } : b));
export const setRow = (rows: Row[], id: ID, x: Partial<Row>) => rows.map((r) => (r.id === id ? { ...r, ...x, id } : r));
export const newRow = (n: number, bits: Bit[] = [], x: Partial<Row> = {}): Row => ({ id: newId('row'), cols: Array.from({ length: n }, (_, i) => (i ? [] : bits)), ...x });
const freshBit = (b: Bit): Bit => ({ ...b, id: newId('bit') });
export const freshRow = (r: Row): Row => ({ ...r, id: newId('row'), cols: r.cols.map((c) => c.map(freshBit)) });
export const freshRows = (l: Row[]) => l.map(freshRow);
/** Where something is let go: `row:<id>:<column>:<place>` in a column, `gap:<place>` between two rows. */
export function dropAt(rows: Row[], b: Bit, to: string): Row[] {
  let [w, id, c, n] = to.split('|'); if (w === 'row' && (b.kind === 'part' || rows.find((r) => r.id === id)?.full)) { const i = rows.findIndex((r) => r.id === id); [w, id] = ['gap', String(i + (b.kind === 'part' || Number(n) > 0 ? 1 : 0))]; }
  if (w === 'gap') { const i = Number(id), l = [...rows]; l.splice(i, 0, newRow(1, [b], b.kind === 'part' ? { full: true } : {})); return l; }
  return rows.map((r) => (r.id === id ? { ...r, cols: r.cols.map((col, i) => { if (i !== Number(c)) return col; const l = [...col]; l.splice(Number(n), 0, b); return l; }) } : r));
}
/** Moves one that's there: taken out and put in again, the empty row it leaves goes. */
export function moveBit(rows: Row[], id: ID, to: string): Row[] {
  const b = bitOf(rows, id); if (!b) return rows; if (b.kind === 'part') { const [w, r, , n] = to.split('|'), own = rowOf(rows, id)!; return moveRow(rows, own.id, w === 'gap' ? Number(r) : rows.findIndex((x) => x.id === r) + (Number(n) > 0 ? 1 : 0)); } const from = rowOf(rows, id)!, [w, rid, c, n] = to.split('|'); let place = to;
  if (w === 'row' && rid === from.id) { const col = from.cols[Number(c)], i = col?.findIndex((x) => x.id === id) ?? -1; if (i >= 0 && i < Number(n)) place = `row|${rid}|${c}|${Number(n) - 1}`; }
  const mark = { ...b, id: `${id}~` }, put = dropAt(mapBits(rows, (x) => (x.id === id ? null : x)), mark, place), l = mapBits(put, (x) => (x.id === mark.id ? b : x));
  return from.cols.flat().length === 1 ? l.filter((r) => r.id !== from.id || r.cols.flat().length) : l;
}
export const moveRow = (rows: Row[], id: ID, to: number): Row[] => { const i = rows.findIndex((r) => r.id === id); if (i < 0) return rows; const l = rows.filter((r) => r.id !== id); l.splice(Math.max(0, Math.min(l.length, to > i ? to - 1 : to)), 0, rows[i]); return l; };
/** One step up or down: inside its column, then into the row above or below. */
export function stepBit(rows: Row[], id: ID, way: -1 | 1): Row[] {
  const r = rowOf(rows, id); if (!r) return rows; if (r.full) { const i = rows.indexOf(r); return moveRow(rows, r.id, way < 0 ? i - 1 : i + 2); } const ci = r.cols.findIndex((c) => c.some((b) => b.id === id)), col = r.cols[ci], i = col.findIndex((b) => b.id === id), ri = rows.indexOf(r);
  if (col[i + way]) return moveBit(rows, id, `row|${r.id}|${ci}|${way < 0 ? i - 1 : i + 2}`);
  if (ci + way >= 0 && ci + way < r.cols.length) return moveBit(rows, id, `row|${r.id}|${ci + way}|${way < 0 ? r.cols[ci + way].length : 0}`);
  const next = rows[ri + way]; return next ? moveBit(rows, id, `row|${next.id}|${way < 0 ? next.cols.length - 1 : 0}|${way < 0 ? next.cols[next.cols.length - 1].length : 0}`) : rows;
}
export const copyBit = (rows: Row[], id: ID): [Row[], ID] => { const r = rowOf(rows, id), b = bitOf(rows, id); if (!r || !b) return [rows, id]; if (r.full) { const x = freshRow(r), l = [...rows]; l.splice(rows.indexOf(r) + 1, 0, x); return [l, x.cols[0][0].id]; } const n = freshBit(b), ci = r.cols.findIndex((c) => c.some((x) => x.id === id)); return [dropAt(rows, n, `row|${r.id}|${ci}|${r.cols[ci].findIndex((x) => x.id === id) + 1}`), n.id]; };
export const dropBit = (rows: Row[], id: ID) => (rowOf(rows, id)?.full ? rows.filter((r) => r !== rowOf(rows, id)) : mapBits(rows, (b) => (b.id === id ? null : b)));
/** Another number of columns: what stood in the ones that go moves into the last that stays. */
export const splitRow = (r: Row, n: number, share?: number[]): Row => ({ ...r, share, cols: Array.from({ length: n }, (_, i) => (i === n - 1 ? r.cols.slice(i).flat() : r.cols[i] ?? [])) });
/** What it says, without the look: for the conversation, for who reads it as plain words, for the AI. */
export const wordsOf = (rows: Row[]): string => allBits(rows).filter((b) => ['head', 'sub', 'text', 'list', 'button', 'faq'].includes(b.kind)).map((b) => (b.kind === 'faq' ? (b.items ?? []).map((x) => `${x.q}\n${x.a}`).join('\n\n') : (b.text ?? '').trim())).filter(Boolean).join('\n\n');

/** The words that turn into something else for everybody who gets it. */
export const MERGE: [string, string][] = [['Contact', '{first}'], ['Contact', '{last}'], ['Contact', '{full name}'], ['Contact', '{email}'], ['Contact', '{phone}'], ['Contact', '{town}'], ['User', '{owner}'], ['Account', '{business}'], ['Account', '{business phone}'], ['Account', '{website}'], ['Calendar', '{booking link}']];
export interface Known { firstName: string; lastName: string; email?: string; phone?: string; town?: string }
export function merged(t: string, c: Known | undefined, a: { name: string; owner: string; phone: string; website: string }): string {
  if (!t.includes('{')) return t; const m: Record<string, string> = { first: c?.firstName || c?.lastName || 'there', first_name: c?.firstName || c?.lastName || 'there', 'contact.first_name': c?.firstName || c?.lastName || 'there', last: c?.lastName ?? '', 'full name': c ? `${c.firstName} ${c.lastName}`.trim() : 'there', email: c?.email ?? '', phone: c?.phone ?? '', town: c?.town ?? '', owner: a.owner, business: a.name, 'business phone': a.phone, website: a.website, 'booking link': `${a.website}/book` };
  return t.replace(/\{\{?\s*([\w. ]+?)\s*\}?\}/g, (all, k: string) => m[k.toLowerCase()] ?? all);
}
