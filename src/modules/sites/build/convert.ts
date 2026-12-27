/** A page is a row of sections. The ready ones (top, services, reviews...) stay what they are, so that the AI knows them by name; between them stands what he builds out of single parts. The builder sees all of it as rows. */
import type { PageBlock } from '@/types';
import type { Bit, Row } from '@/data/bits';
import { newRow } from '@/data/bits';
import { newId } from '@/store/base';
import type { StoreState } from '@/store/useStore';

/** What came out of the builder keeps its rows, so that one step back finds the same ones again. */
const kept = new WeakMap<PageBlock[], Row[]>();
export function toRows(blocks: PageBlock[]): Row[] {
  const had = kept.get(blocks); if (had) return had; const l = blocks.flatMap((b): Row[] => (b.kind === 'rows' ? b.rows ?? [] : [{ id: `r_${b.id}`, full: true, cols: [[{ id: b.id, kind: 'part', block: b, hide: b.hide }]] }])); kept.set(blocks, l); return l;
}
export function fromRows(rows: Row[]): PageBlock[] {
  const out: PageBlock[] = []; for (const r of rows) { const p = r.full ? r.cols[0]?.[0] : undefined; if (p?.kind === 'part' && p.block) { out.push({ ...p.block, id: p.id, hide: p.hide }); continue; } const last = out[out.length - 1]; if (last?.kind === 'rows') last.rows = [...last.rows!, r]; else out.push({ id: `pb_${r.id}`, kind: 'rows', rows: [r] }); } kept.set(out, rows); return out;
}
const bit = (kind: Bit['kind'], x: Partial<Bit> = {}): Bit => ({ id: newId('bit'), kind, ...x });
/** Takes a ready section apart, so that every word and button in it can be moved and styled by itself. */
export function apart(b: PageBlock, s: StoreState, color: string, dark?: boolean): Row[] {
  const soft = dark ? '#cbd5e1' : '#475467', head = (x: Partial<Bit> = {}) => bit('head', { text: b.title ?? '', size: 30, ...x }), side = b.align ?? 'center', all = { pad: b.pad ?? 44, bg: b.bg }, to = (w = '') => (/time|book|appointment/i.test(w) ? '/book' : /price|sign|form/i.test(w) ? 'form' : '/book');
  switch (b.kind) {
    case 'top': return [newRow(1, [bit('head', { text: b.title, size: b.size === 'huge' ? 72 : b.size ? 56 : 44, color: '#ffffff', align: b.align }), ...(b.text ? [bit('text', { text: b.text, size: 18, color: '#ffffff', align: b.align })] : []), ...(b.button ? [bit('button', { text: b.button, to: to(b.button), bg: '#ffffff', color: '#101828', align: b.align ?? 'left', tall: 14 })] : [])], { bg: b.bg ?? color, pad: b.pad ?? 72, name: 'Top' })];
    case 'text': return [newRow(1, [head({ size: 28, align: b.align }), bit('text', { text: b.text, align: b.align, color: dark ? soft : undefined })], { ...all, name: b.title })];
    case 'photo': return [newRow(1, [bit('image', { src: b.src ?? `${b.title ?? ''} ${s.account.trade}`, alt: b.title }), ...(b.title ? [bit('text', { text: b.title, size: 14, color: soft })] : [])], { ...all, pad: b.pad ?? 28, name: 'Picture' })];
    case 'button': return [newRow(1, [bit('button', { text: b.button ?? b.title, to: to(b.button), align: side })], { ...all, pad: b.pad ?? 24, name: 'Button' })];
    case 'services': { const l = (b.serviceIds ? s.products.filter((p) => b.serviceIds!.includes(p.id)) : s.products.filter((p) => p.kind === 'service')).slice(0, 6), rows: Row[] = [newRow(1, [head({ align: b.align })], { ...all, pad: 36, name: b.title })]; for (let i = 0; i < l.length; i += 3) rows.push({ ...newRow(3, [], { bg: b.bg, pad: 12 }), cols: [0, 1, 2].map((k) => (l[i + k] ? [bit('product', { of: l[i + k].id, to: '/book' })] : [])) }); return rows; }
    case 'reviews': return [newRow(1, [head({ align: b.align }), bit('reviews')], { ...all, name: b.title })]; case 'form': return [newRow(1, [head({ align: 'center' }), ...(b.text ? [bit('text', { text: b.text, align: 'center', color: soft })] : []), bit('form', { of: b.formId })], { ...all, bg: b.bg ?? `${color}12`, name: b.title })];
    case 'booking': return [newRow(1, [head({ align: 'center' }), bit('calendar', { text: b.button ?? 'Pick a time' })], { ...all, name: b.title })]; case 'hours': return [{ ...newRow(2, [], { ...all, name: b.title }), cols: [[head({ size: 26 }), bit('text', { text: `{business}\n${s.account.street}, ${s.account.town}, ${s.account.state} ${s.account.zip}\n{business phone}` })], [bit('map')]] }];
    case 'foot': return [newRow(1, [bit('text', { text: b.text ?? `{business}, ${s.account.street}, ${s.account.town}. {business phone}`, size: 14, color: soft }), bit('social', { align: 'left', size: 28 })], { ...all, pad: b.pad ?? 28, name: 'Bottom line' })];
    default: return b.rows ?? [];
  }
}
