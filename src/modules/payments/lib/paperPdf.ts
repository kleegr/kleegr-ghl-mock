/** An invoice or an estimate as a real PDF, laid out like the paper on the screen: his name and address, the things on it, the sums, the parts it's paid in, his terms. Written by hand, nothing is loaded for it. */
import { NOWHERE } from '@/data/general';
import type { Account } from '@/types';
import { taxWords } from '@/store/commerce';
import { saveBlob } from '@/utils/saveBlob';
import type { SheetData } from '../components/Sheet';
import { cash, lateWords, longDay } from './words';

/** How wide Helvetica is, in thousandths, near enough to set numbers under each other. */
const WIDE = (c: string) => (/[iljI.,:;'|!]/.test(c) ? 250 : /[frt()\- /[\]]/.test(c) ? 320 : /[mwMW%@]/.test(c) ? 860 : /[A-Z&]/.test(c) ? 680 : 556);
const width = (s: string, size: number) => ([...s].reduce((n, c) => n + WIDE(c), 0) * size) / 1000;
const plain = (s: string) => s.replace(/[\u2013\u2014]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u00d7/g, 'x').replace(/[^\x20-\x7e]/g, '');
const wrap = (s: string, size: number, room: number): string[] => s.split('\n').flatMap((p) => { const out: string[] = []; let l = ''; for (const w of p.split(' ')) { const t = l ? `${l} ${w}` : w; if (l && width(t, size) > room) { out.push(l); l = w; } else l = t; } return [...out, l]; });
/** Pages of 612 by 792: `text` and `rule` count from the top, a new page starts by itself. */
class Paper {
  pages: string[][] = [[]]; y = 56;
  need(room: number) { if (this.y + room > 740) { this.pages.push([]); this.y = 56; } }
  text(s: string, x: number, o: { size?: number; bold?: boolean; right?: boolean; gray?: boolean } = {}) { const { size = 10, bold, right, gray } = o, w = plain(s); this.pages[this.pages.length - 1].push(`BT ${gray ? '0.4 0.44 0.52' : '0.06 0.09 0.16'} rg /${bold ? 'F2' : 'F1'} ${size} Tf ${(right ? x - width(w, size) * (bold ? 1.06 : 1) : x).toFixed(1)} ${(792 - this.y).toFixed(1)} Td (${w.replace(/[\\()]/g, '\\$&')}) Tj ET`); }
  rule(from = 48, to = 564, dark?: boolean) { this.pages[this.pages.length - 1].push(`${dark ? '0.2 0.24 0.32' : '0.88 0.9 0.93'} RG 0.8 w ${from} ${(792 - this.y).toFixed(1)} m ${to} ${(792 - this.y).toFixed(1)} l S`); }
  file(): string {
    const o = ['<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Kids [${this.pages.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}] /Count ${this.pages.length} >>`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'];
    this.pages.forEach((p, i) => { const t = p.join('\n'); o.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`, `<< /Length ${t.length} >>\nstream\n${t}\nendstream`); });
    let out = '%PDF-1.4\n'; const at = o.map((x, i) => { const n = out.length; out += `${i + 1} 0 obj\n${x}\nendobj\n`; return n; }), table = out.length;
    return `${out}xref\n0 ${o.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${o.length + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF`;
  }
}

export function billPdf(a: Account, b: SheetData): string {
  const p = new Paper(), c = b.contact, invoice = b.kind === 'invoice', things = b.items.filter((l) => l.unitPrice >= 0), off = b.items.filter((l) => l.unitPrice < 0), paid = b.stamp === 'Paid';
  p.text(invoice ? 'INVOICE' : 'ESTIMATE', 564, { size: 22, bold: true, right: true }); p.text(a.name, 48, { size: 14, bold: true }); p.y += 16;
  for (const l of [a.phone, ...(a.town === NOWHERE ? [] : [a.street, [a.town, a.state, a.zip].filter(Boolean).join(' ')]), a.website]) if (l) { p.text(l, 48, { gray: true }); p.y += 13; }
  p.y += 6; p.rule(); p.y += 20; const top = p.y;
  p.text('Billed to', 48, { bold: true }); for (const l of [c && `${c.firstName} ${c.lastName}`.trim(), c?.phone, c?.email, c?.street, c?.town]) if (l) { p.y += 13; p.text(l, 48, { gray: true }); } const low = p.y; p.y = top;
  for (const [k, v] of [[invoice ? 'Invoice No' : 'Estimate No', b.number], ['Issue Date', longDay(b.issued)], [invoice ? 'Due Date' : 'Expiry Date', longDay(b.until)], ...(b.fields ?? [])]) { p.text(k, 330, { bold: true }); p.text(v, 564, { right: true, gray: true }); p.y += 14; } p.y = Math.max(low, p.y) + 24;
  p.text('Item', 48, { bold: true }); p.text('Price', 390, { bold: true, right: true }); p.text('Qty', 450, { bold: true, right: true }); p.text('Subtotal', 564, { bold: true, right: true }); p.y += 8; p.rule(48, 564, true); p.y += 16;
  for (const l of things) { const words = wrap(plain(l.name), 10, 270); p.need(words.length * 13 + 20); p.text(cash(l.unitPrice), 390, { right: true }); p.text(String(l.qty), 450, { right: true }); p.text(cash(l.qty * l.unitPrice), 564, { right: true }); words.forEach((w, i) => { if (i) p.y += 13; p.text(w, 48); }); if (l.about) for (const w of wrap(plain(l.about), 9, 270)) { p.y += 12; p.text(w, 48, { size: 9, gray: true }); } p.y += 9; p.rule(); p.y += 15; }
  const sum = (k: string, v: string, bold?: boolean) => { p.need(18); p.text(k, 340, { bold: true }); p.text(v, 564, { right: true, bold }); p.y += 17; };
  p.y += 4; sum('Subtotal', cash(things.reduce((t, l) => t + l.qty * l.unitPrice, 0))); off.forEach((l) => sum(l.name || 'Discount', `- ${cash(-l.qty * l.unitPrice)}`)); if (b.tax) sum(taxWords(b.taxed), cash(b.tax)); if (b.lateFee) sum('Late fee', cash(b.lateFee)); if (b.tip) sum('Tip', cash(b.tip)); if (b.cardFee) sum('Processing charge', cash(b.cardFee)); if (b.came && !paid) { sum('Total', cash(b.total)); sum('Amount Paid', cash(b.came)); }
  sum(`${paid ? 'Amount Paid' : 'Amount Due'} (USD)`, cash(paid || !invoice ? b.total : Math.max(0, b.total - (b.came ?? 0))), true);
  if (b.plan?.length) { p.need(40 + b.plan.length * 16); p.y += 12; p.text('Payment Schedule', 48, { bold: true }); p.y += 8; p.rule(); p.y += 15; for (const x of b.plan) { p.text(x.name, 48); p.text(x.state === 'paid' ? 'Paid' : longDay(x.dueAt), 330, { gray: true }); p.text(cash(x.amount), 564, { right: true }); p.y += 16; } }
  if (b.stamp) { p.need(30); p.y += 14; p.text(`${b.stamp.toUpperCase()}${b.stampAt ? `, ${longDay(b.stampAt)}` : ''}`, 48, { size: 13, bold: true }); p.y += 10; }
  for (const w of [b.note, b.late && !paid ? lateWords(b.late) : '']) if (w) { p.y += 12; for (const l of wrap(plain(w), 9.5, 516)) { p.need(14); p.text(l, 48, { size: 9.5, gray: true }); p.y += 13; } }
  return p.file();
}
export const downloadBill = (a: Account, b: SheetData) => saveBlob(`${b.number}.pdf`, new Blob([billPdf(a, b)], { type: 'application/pdf' }));
/** The slip for the box: what's in it and where it goes, without prices. */
export function slipPdf(a: Account, o: { number: string; at: string; from: string[]; to: string[]; things: { name: string; qty: number }[]; track?: string }): string {
  const p = new Paper(); p.text(a.name, 48, { size: 15, bold: true }); p.text('Packing slip', 564, { size: 15, right: true }); p.y += 26; p.rule(); p.y += 20; const top = p.y;
  p.text('Ships from', 48, { bold: true }); for (const l of o.from) { p.y += 13; p.text(l, 48, { gray: true }); } const low = p.y; p.y = top; p.text('Ships to', 300, { bold: true }); for (const l of o.to) { p.y += 13; p.text(l, 300, { gray: true }); } p.y = Math.max(low, p.y) + 26;
  for (const [k, v] of [['Order', o.number], ['Order date', longDay(o.at)], ...(o.track ? [['Tracking number', o.track]] : [])]) { p.text(k, 48, { bold: true }); p.text(v, 160, { gray: true }); p.y += 14; } p.y += 14;
  p.text('Item', 48, { bold: true }); p.text('Qty', 564, { bold: true, right: true }); p.y += 8; p.rule(48, 564, true); p.y += 16; for (const l of o.things) for (const [i, w] of wrap(plain(l.name), 10, 440).entries()) { p.need(20); p.text(w, 48); if (!i) p.text(String(l.qty), 564, { right: true }); p.y += 16; }
  return p.file();
}
export const downloadSlip = (a: Account, o: Parameters<typeof slipPdf>[1]) => saveBlob(`packing-slip-${o.number}.pdf`, new Blob([slipPdf(a, o)], { type: 'application/pdf' }));
/** A paper to sign, page by page as its words stand. */
export function downloadPaper(title: string, words: string, signed?: string) { const p = new Paper(); p.text(title, 48, { size: 16, bold: true }); p.y += 28; for (const l of wrap(words.split('\n').map(plain).join('\n'), 10.5, 516)) { p.need(16); p.text(l, 48, { size: 10.5 }); p.y += 15; } if (signed) { p.need(40); p.y += 24; p.text(signed, 48, { bold: true }); } saveBlob(`${title.replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-').toLowerCase() || 'document'}.pdf`, new Blob([p.file()], { type: 'application/pdf' })); }
