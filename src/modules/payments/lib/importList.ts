export interface Row { name: string; price: number; minutes?: number; service: boolean }
/** A price list as people have it: "Name, price, minutes" on each line, commas, semicolons or tabs. A line of headings is left out. */
export function readList(text: string): { rows: Row[]; bad: string[] } {
  const rows: Row[] = [], bad: string[] = [];
  text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    const cells = (line.match(/("([^"]|"")*"|[^,;\t]*)([,;\t]|$)/g) ?? []).map((c) => c.replace(/[,;\t]$/, '').trim().replace(/^"(.*)"$/, '$1').replace(/""/g, '"')).filter((c, k, l) => c || k < l.length - 1);
    const at = cells.findIndex((c, k) => k > 0 && /^\$?\s*\d[\d,]*(\.\d+)?$/.test(c));
    if (at < 0) { if (i || !/name|price|item|service|product/i.test(line)) bad.push(line); return; }
    const minutes = Number(cells[at + 1]?.match(/^\d+/)?.[0]) || undefined;
    rows.push({ name: cells.slice(0, at).filter(Boolean).join(', '), price: Number(cells[at].replace(/[^\d.]/g, '')), minutes, service: !!minutes });
  });
  return { rows: rows.filter((r) => r.name), bad };
}
