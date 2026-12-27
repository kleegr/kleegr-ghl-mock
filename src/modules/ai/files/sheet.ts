/** The lines of a table somebody gives in: .csv, and the first sheet of an Excel file. */
import { letters, part } from '../knowledge/readFile';

export function csvRows(text: string): string[][] {
  const top = text.split('\n')[0], cut = /\t/.test(top) ? '\t' : /;/.test(top) ? ';' : ',', out: string[][] = []; let row: string[] = [], x = '', q = false;
  for (const c of `${text.replace(/\r/g, '')}\n`) { if (c === '"') q = !q; else if (c === cut && !q) { row.push(x.trim()); x = ''; } else if (c === '\n' && !q) { row.push(x.trim()); x = ''; if (row.some(Boolean)) out.push(row); row = []; } else x += c; } return out;
}
/** "BC12" is column 54. */
const col = (at: string) => [...at.replace(/\d+/g, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
export async function sheetOf(buf: ArrayBuffer): Promise<string[][]> {
  const words = [...((await part(buf, 'xl/sharedStrings.xml')) ?? '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => letters([...m[1].matchAll(/<t[^>]*>([^<]*)<\/t>/g)].map((x) => x[1]).join(''))), xml = (await part(buf, 'xl/worksheets/sheet1.xml')) ?? '';
  return [...xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map((r) => { const l: string[] = []; for (const c of r[1].matchAll(/<c r="([A-Z]+\d+)"([^>]*)>([\s\S]*?)<\/c>/g)) { const v = c[3].match(/<v>([^<]*)<\/v>/)?.[1] ?? c[3].match(/<t[^>]*>([^<]*)<\/t>/)?.[1] ?? ''; l[col(c[1])] = /t="s"/.test(c[2]) ? words[Number(v)] ?? '' : letters(v); } return Array.from(l, (x) => x ?? ''); }).filter((r) => r.some(Boolean));
}
