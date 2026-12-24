/** Saves a file on this computer. A PDF is made here, plain lines on letter paper, nothing leaves the page. */
export const saveFile = (name: string, body: BlobPart, type: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
export const csv = (rows: string[][]) => rows.map((r) => r.map((x) => `"${x.replace(/"/g, '""')}"`).join(',')).join('\n');
const clean = (s: string) => s.replace(/[^\x20-\x7e]/g, '').replace(/([\\()])/g, '\\$1');
/** `widths` in points, 540 across in all. */
export function pdf(title: string, head: string[], rows: string[][], widths: number[]) {
  const per = 40, pages = Math.max(1, Math.ceil(rows.length / per)), out: string[] = [], at: number[] = [], add = (s: string) => { at.push(out.join('').length + 9); out.push(`${at.length} 0 obj\n${s}\nendobj\n`); };
  const line = (cells: string[], y: number, bold: boolean) => { let x = 36; return cells.map((c, i) => { const w = widths[i], t = clean(c).slice(0, Math.floor(w / 4.6)), s = `BT /${bold ? 'B' : 'F'} 9 Tf ${x} ${y} Td (${t}) Tj ET\n`; x += w; return s; }).join(''); };
  add('<< /Type /Catalog /Pages 2 0 R >>'); add(`<< /Type /Pages /Count ${pages} /Kids [${Array.from({ length: pages }, (_, i) => `${5 + i * 2} 0 R`).join(' ')}] >>`); add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'); add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  for (let p = 0; p < pages; p++) { const body = `BT /B 16 Tf 36 742 Td (${clean(title)}) Tj ET\n${line(head, 714, true)}0.8 w 36 706 m 576 706 l S\n${rows.slice(p * per, p * per + per).map((r, i) => line(r, 690 - i * 16, false)).join('')}`; add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${6 + p * 2} 0 R /Resources << /Font << /F 3 0 R /B 4 0 R >> >> >>`); add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`); }
  const text = out.join(''), head_ = '%PDF-1.4\n'; return `${head_}${text}xref\n0 ${at.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer << /Size ${at.length + 1} /Root 1 0 R >>\nstartxref\n${head_.length + text.length}\n%%EOF`;
}
