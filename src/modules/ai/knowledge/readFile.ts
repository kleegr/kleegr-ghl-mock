/** The words in a file somebody gives a knowledge base: plain text, a web page, a table (.csv), a Word document. Read right here in the browser, it goes nowhere. */
import type { StoreState } from '@/store/useStore';
import { hours } from './build';

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '-', mdash: '-', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', copy: '' };
export const letters = (x: string) => x.replace(/&(#x?[\da-f]+|\w+);/gi, (all, k: string) => (k[0] === '#' ? String.fromCodePoint(/^#x/i.test(k) ? parseInt(k.slice(2), 16) : Number(k.slice(1))) : NAMED[k.toLowerCase()] ?? all)), neat = (x: string) => letters(x).replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
const strip = (x: string): string => neat(x.replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, '').replace(/\s+/g, ' ').replace(/<\/(p|div|li|h\d|tr|section|article)>/gi, '\n\n').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' '));
/** "Boiler service,219" under "Service,Price" is "Service: Boiler service. Price: 219". */
export function tableWords(text: string): string {
  const top = text.split('\n')[0], cut = /\t/.test(top) ? '\t' : /;/.test(top) ? ';' : ',';
  const line = (l: string): string[] => { const out: string[] = []; let x = '', q = false; for (const c of l) { if (c === '"') q = !q; else if (c === cut && !q) { out.push(x.trim()); x = ''; } else x += c; } return [...out, x.trim()]; };
  const rows = text.replace(/\r/g, '').split('\n').filter((l) => l.trim()).map(line), head = rows[0] ?? [];
  return rows.slice(1).map((r) => r.map((c, i) => (c ? `${head[i] ? `${head[i]}: ` : ''}${c}` : '')).filter(Boolean).join('. ')).join('\n\n');
}
/** One part out of a zip, which is what a Word document is. */
export async function part(buf: ArrayBuffer, want: string): Promise<string | undefined> {
  const v = new DataView(buf), u = new Uint8Array(buf); let e = u.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) return undefined;
  let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true);
  for (let i = 0; i < n && v.getUint32(p, true) === 0x02014b50; i++) {
    const long = v.getUint16(p + 28, true), name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + long));
    if (name === want) {
      const packed = v.getUint16(p + 10, true) === 8, size = v.getUint32(p + 20, true), at = v.getUint32(p + 42, true), from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = u.slice(from, from + size); if (!packed) return new TextDecoder().decode(raw);
      return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw' as CompressionFormat))).text();
    }
    p += 46 + long + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return undefined;
}
/** Word keeps the words in <w:t>, a line ends with </w:p>. */
const wordOf = (xml: string): string => neat(xml.split('</w:p>').map((p) => [...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(tab|br)\/?>/g)].map((m) => m[1] ?? ' ').join('')).join('\n'));
export async function readFile(f: File): Promise<string | undefined> {
  const kind = /\.(\w+)$/.exec(f.name)?.[1].toLowerCase() ?? (f.type === 'text/plain' ? 'txt' : '');
  try {
    if (['txt', 'md', 'markdown', 'text'].includes(kind)) return (await f.text()).replace(/^#+ /gm, ''); if (['csv', 'tsv'].includes(kind)) return tableWords(await f.text()); if (['html', 'htm'].includes(kind)) return strip(await f.text());
    if (kind === 'docx') { const x = await part(await f.arrayBuffer(), 'word/document.xml'); return x ? wordOf(x) : undefined; }
  } catch { return undefined; }
  return undefined;
}
/** Files the business has anyway, out of what stands in the account: so a base can be tried without looking for a file first. */
export function ownFiles(s: StoreState): { name: string; text: string }[] {
  const a = s.account, l = s.products.filter((p) => p.price > 0);
  return [
    { name: 'Price list.csv', text: l.map((p) => `${p.name}: $${p.price.toLocaleString('en-US')}${p.about ? `. ${p.about}` : ''}`).join('\n\n') },
    { name: 'Hours and address.txt', text: `${hours(s)}\n\nWe are at ${a.street}, ${a.town}, ${a.state} ${a.zip}. The phone is ${a.phone}, and the email is ${a.email}.` },
    { name: 'Paying and changing.txt', text: 'You can pay by card, check, cash or bank transfer. Every bill has a link, and you can pay right from your phone.\n\nAn appointment can be moved or cancelled until the evening before. Write back to the text you got, or call.\n\nIf something isn\'t right, tell us within a week, and we make it right.' },
  ];
}
