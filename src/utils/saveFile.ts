/** Rows as a table file on the visitor's own computer. */
export function saveTable(name: string, rows: string[][]) {
  const text = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** A plain page or more as a PDF: a title, then lines. Written by hand, so nothing is loaded for it. */
export function savePdf(name: string, title: string, lines: string[]) {
  const safe = (s: string) => s.replace(/\u2013/g, '-').replace(/[^\x20-\x7e]/g, '').replace(/[\\()]/g, '\\$&');
  const pages: string[][] = [];
  for (let i = 0; i < Math.max(1, lines.length); i += 46) pages.push(lines.slice(i, i + 46));
  const objects: string[] = ['<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Kids [${pages.map((_, i) => `${4 + i * 2} 0 R`).join(' ')}] /Count ${pages.length} >>`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  pages.forEach((p, i) => {
    const text = `BT /F1 16 Tf 48 748 Td (${safe(title)}) Tj /F1 10 Tf 0 -26 Td ${p.map((l) => `(${safe(l)}) Tj 0 -14.500 Td`).join(' ')} ET`;
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`, `<< /Length ${text.length} >>\nstream\n${text}\nendstream`);
  });
  let out = '%PDF-1.4\n';
  const at = objects.map((o, i) => { const n = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return n; });
  const table = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([out], { type: 'application/pdf' }));
  a.download = `${name}.pdf`;
  a.click();
  URL.revokeObjectURL(a.href);
}
