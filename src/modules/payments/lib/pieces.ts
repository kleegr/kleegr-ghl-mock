/** A paper piece by piece: what can stand in it, how the values in {{ }} get filled, and blocks that are ready. No screen in here: the store reads it too. */
import type { Account, Contact, ID, Paper, PaperPiece, Product } from '@/types';
import { newId } from '@/store/base';

export type Kind = PaperPiece['kind'];
export const FILL: Kind[] = ['signature', 'field', 'date', 'initials', 'check', 'card'];
export const isField = (k: Kind) => FILL.includes(k);
export const NAMES: Record<Kind, string> = { heading: 'Heading', text: 'Text', list: 'List', image: 'Image', video: 'Video', table: 'Table', products: 'Product list', break: 'Page break', signature: 'Signature', field: 'Text Field', date: 'Date', initials: 'Initials', check: 'Checkbox', card: 'Card Details' };
const P = (kind: Kind, x: Partial<PaperPiece> = {}): PaperPiece => ({ id: newId('pc'), kind, ...x });
const nameOf = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : '');

export function fresh(kind: Kind, products: Product[]): PaperPiece {
  if (kind === 'heading') return P(kind, { text: 'Heading' });
  if (kind === 'text') return P(kind, { text: 'Write here.' });
  if (kind === 'list') return P(kind, { text: 'First\nSecond\nThird' });
  if (kind === 'table') return P(kind, { rows: [['What', 'When', 'Who'], ['', '', ''], ['', '', '']] });
  if (kind === 'products') { const p = products.find((x) => x.price > 0); return P(kind, { items: p ? [{ productId: p.id, name: p.name, qty: 1, unitPrice: p.price }] : [] }); }
  if (kind === 'field') return P(kind, { text: 'Phone number', must: true });
  if (kind === 'check') return P(kind, { text: 'I read it and agree', must: true });
  return P(kind, isField(kind) ? { must: true } : {});
}
/** The text of an older paper, taken apart. */
export function piecesOf(d: Pick<Paper, 'title' | 'body' | 'pieces'>): PaperPiece[] {
  if (d.pieces) return d.pieces;
  const parts = d.body.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean).map((x) => { const l = x.split('\n'); return l.length > 1 && l.every((y) => /^(•|-|\d+\.)\s/.test(y)) ? P('list', { text: l.map((y) => y.replace(/^(•|-|\d+\.)\s+/, '')).join('\n') }) : P('text', { text: x }); });
  return [P('image', { photo: 'logo' }), P('heading', { text: d.title || 'Untitled' }), ...(parts.length ? parts : [P('text', { text: '' })]), P('signature', { must: true })];
}
/** What counts of a product list: all of it but what he may choose and didn't. */
export const chosen = (x: Pick<PaperPiece, 'items'>) => (x.items ?? []).filter((q) => !q.pick || q.picked);
/** The lines for the bill. */
export const linesOf = (l: PaperPiece[]) => l.flatMap((x) => (x.kind === 'products' ? chosen(x) : [])).map(({ pick: _p, picked: _d, ...q }) => q);
const plain = (x: PaperPiece) => x.kind === 'list' ? (x.text ?? '').split('\n').filter(Boolean).map((y, i) => `${i + 1}. ${y}`).join('\n') : x.kind === 'products' ? chosen(x).map((q) => `${q.qty} x ${q.name}: ${(q.qty * q.unitPrice).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}`).join('\n') : x.text ?? '';
/** What the rest of Kleegr reads: only the words. The first heading is the title already. */
export function wordsOf(l: PaperPiece[]) {
  const top = l.findIndex((y) => y.kind === 'heading');
  return l.filter((x, i) => ['text', 'list', 'products'].includes(x.kind) || (x.kind === 'heading' && i !== top)).map(plain).filter((x) => x.trim()).join('\n\n');
}
export const sumOf = (l: PaperPiece[]) => Math.round(l.flatMap((x) => (x.kind === 'products' ? chosen(x) : [])).reduce((n, q) => n + q.qty * q.unitPrice, 0) * 100) / 100;
export const hasProducts = (l: PaperPiece[]) => l.some((x) => x.kind === 'products');
/** Page by page. */
export const pagesOf = (l: PaperPiece[]) => l.reduce<PaperPiece[][]>((a, x) => { if (x.kind === 'break') a.push([]); else a[a.length - 1].push(x); return a; }, [[]]);
export const joined = (pages: PaperPiece[][]) => pages.flatMap((p, i) => (i ? [P('break'), ...p] : p));

/** The values one can put between {{ and }}. */
export type Values = Record<string, string>;
export function valuesOf(d: Partial<Paper>, a: Account, c?: Contact): Values {
  const at = new Date(d.createdAt ?? Date.now()), no = [...(d.id ?? 'new')].reduce((n, x) => (n * 31 + x.charCodeAt(0)) % 9000, 7) + 10000;
  return { 'document.createdDate': at.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), 'document.refNumber': `P${String(no).padStart(7, '0')}`, 'document.subAccountName': a.name, 'contact.name': nameOf(c) || 'the customer', 'contact.first_name': c?.firstName || 'there', 'contact.phone': c?.phone ?? '', 'contact.email': c?.email ?? '', ...Object.fromEntries((d.values ?? []).map((v) => [`document.${v.name}`, v.value])) };
}
export const filled = (text: string, v: Values) => text.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (all, k: string) => v[k] ?? all);

export const initialsOf = (name: string) => name.split(/\s+/).map((w) => w[0] ?? '').join('').slice(0, 3).toUpperCase();
/** What stands in the fields after he signed. What he didn't put in, Kleegr knows from his card. */
export function answered(l: PaperPiece[], given: Record<ID, string> = {}, c?: Contact): PaperPiece[] {
  const name = nameOf(c), today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const known = (x: PaperPiece) => {
    const w = x.text ?? '';
    if (x.kind === 'date') return today;
    if (x.kind === 'initials') return initialsOf(name);
    if (x.kind === 'check') return x.must ? 'yes' : '';
    if (x.kind === 'card') return 'Card ending 4242';
    return /phone|number|cell/i.test(w) ? c?.phone ?? '' : /mail/i.test(w) ? c?.email ?? '' : /name/i.test(w) ? name : '';
  };
  return l.map((x) => (x.kind === 'products' && x.items?.some((q) => q.pick) ? { ...x, items: x.items.map((q, i) => (q.pick && `${x.id}.${i}` in given ? { ...q, picked: !!given[`${x.id}.${i}`] } : q)) } : isField(x.kind) && x.kind !== 'signature' ? { ...x, answer: given[x.id] || known(x) || undefined } : x));
}

/** Blocks that are ready, with his own business in them. */
export interface Block { id: string; name: string; make: () => PaperPiece[] }
export function blocks(a: Account, products: Product[], people: { name: string; title?: string }[]): Block[] {
  const l = products.filter((p) => p.price > 0), two = l.slice(0, 2), usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  return [
    { id: 'about', name: 'About Us', make: () => [P('image', { photo: 'logo' }), P('heading', { text: `About ${a.name}` }), P('text', { text: `We're in ${a.town || 'the neighborhood'}, and we pick up the phone. One person looks after you from the first call until it's done, and the price you sign is the price you pay.` })] },
    { id: 'benefits', name: 'What you get', make: () => [P('heading', { text: 'What you get' }), P('list', { text: 'One price, in writing, before we start\nA message the day before, and when we\'re on the way\nPictures when it\'s done\nOne number to call when something comes up' })] },
    { id: 'plans', name: 'Choose a plan', make: () => [P('heading', { text: 'Choose a plan' }), P('table', { rows: [['', ...two.map((p) => p.name)], ['Price', ...two.map((p) => usd(p.price))], ['Half when you sign', ...two.map((p) => usd(p.price / 2))], ['Warranty', ...two.map(() => 'One year')]] })] },
    { id: 'team', name: 'Meet the team', make: () => [P('heading', { text: 'Meet the team' }), P('table', { rows: [['Name', 'What for'], ...people.slice(0, 4).map((u) => [u.name, u.title || 'Office'])] })] },
    { id: 'prices', name: 'Prices', make: () => [P('heading', { text: 'Prices' }), P('products', { items: l.slice(0, 3).map((p) => ({ productId: p.id, name: p.name, qty: 1, unitPrice: p.price })) })] },
    { id: 'table', name: 'Price table', make: () => [P('heading', { text: 'What it costs' }), P('table', { rows: [['', 'Price', 'What it is'], ...l.slice(0, 6).map((p) => [p.name, usd(p.price), (p.about ?? '').split(/(?<=[.!?])\s/)[0].slice(0, 70)])] })] },
    { id: 'warranty', name: 'Warranty', make: () => [P('heading', { text: 'Warranty' }), P('text', { text: `We stand behind what we do. If something isn't right with ${l[0] ? `the ${l[0].name.replace(/^the /i, '')}` : 'it'} within one year, call us${a.phone ? ` at ${a.phone}` : ''}, and we make it right at no charge.` }), P('list', { text: 'It covers our work and what we put in\nIt does not cover damage from outside, or work somebody else did after us\nKeep this paper, it is your proof' })] },
    { id: 'steps', name: 'How it goes', make: () => [P('heading', { text: 'How it goes' }), P('list', { text: 'You sign here, on your phone\nWe call the same day and pick the time together\nWe do the work and show you pictures\nYou look it over, and only then the rest is due' })] },
    { id: 'terms', name: 'Terms', make: () => [P('heading', { text: 'Terms' }), P('text', { text: 'Half is due when you sign, the rest when it\'s done. If something comes up that wasn\'t agreed on, we ask you first. You can cancel until two days before.' }), P('check', { text: 'I read it and agree', must: true })] },
    { id: 'sign', name: 'Signature and date', make: () => [P('signature', { must: true }), P('date', { must: true })] },
  ];
}
export const again = (l: PaperPiece[]) => l.map((x) => ({ ...x, id: newId('pc') }));
