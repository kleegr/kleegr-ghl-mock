/** "Upload": Kleegr's own files, never the window of the tablet. Every field that takes a file comes here by itself; what he picks goes in as if he had uploaded it. */
import { useEffect, useRef, useState } from 'react';
import { FileText, Sheet as SheetIcon, Type } from 'lucide-react';
import { useStore, type StoreState } from '@/store/useStore';
import { PhotoArt } from '@/modules/sites/PhotoArt';
import { Modal } from './Modal';

interface Want { box: HTMLInputElement; about: string }
interface Pick { id: string; name: string; say: string; picture?: string; make: (tile: HTMLElement) => Promise<File> | File }
const two = (n: number) => String(n).padStart(2, '0'), day = (t: string | number) => { const d = new Date(t); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; }, cell = (x: unknown) => { const w = String(x ?? ''); return /[",]/.test(w) ? `"${w.replace(/"/g, '""')}"` : w; };
/** People nobody here knows yet, so that something really comes in. */
const NEW: [string, string, string][] = [['Shulem Gutman', '(845) 555-0181', 'shulem@gutmanhome.net'], ['Rivka Lefkowitz', '(845) 555-0182', 'rivka@lefkowitz.net'], ['Daniel Harris', '(914) 555-0183', 'dan@harrisbuilt.net'], ['Esty Neiman', '(845) 555-0184', 'esty@neimanhome.net'], ['Mark Sullivan', '(201) 555-0185', 'mark@sullivanco.net']];
/** The list that this window can read: people, prices, orders, reviews, bills or his team. */
function list(s: StoreState, about: string): { name: string; text: string } {
  const goods = s.products.filter((p) => p.price > 0), g = (i: number) => goods[i % Math.max(1, goods.length)], ago = (n: number) => day(Date.now() - n * 864e5), rows = (head: string, l: unknown[][]) => [head, ...l.map((r) => r.map(cell).join(', '))].join('\n');
  if (/review|star/i.test(about) && g(0)) return { name: 'reviews.csv', text: rows('Product, Customer, Stars, Review, Day', NEW.slice(0, 3).map(([n], i) => [g(i).name, n, 5 - (i % 2), ['Exactly what we needed', 'Very good, came on time', 'We would take it again'][i], ago(9 + i * 6)])) };
  if (/\border/i.test(about) && g(0)) return { name: 'orders.csv', text: rows('Customer, Product, How many, Day', NEW.slice(0, 4).map(([n], i) => [n, g(i).name, 1 + (i % 3), ago(3 + i * 4)])) };
  if (/invoice|bill/i.test(about) && g(0)) return { name: 'invoices.csv', text: rows('Customer, What for, Amount, Due, Paid', NEW.slice(0, 4).map(([n], i) => [n, g(i).name, g(i).price.toFixed(2), day(Date.now() + (i * 7 - 10) * 864e5), i ? 'open' : 'paid'])) };
  if (/staff|team/i.test(about)) return { name: 'team.csv', text: rows('Name, Title, Phone, Email', NEW.slice(0, 3).map(([n, p, e], i) => [n, ['Office', 'Out in the field', 'Out in the field'][i], p, e])) };
  if (/product|service|price|item/i.test(about)) return { name: 'price list.csv', text: rows('Name, Price', goods.slice(0, 4).map((p) => [`${p.name}, on short notice`, Math.round(p.price * 1.2).toFixed(2)])) };
  return { name: 'customers.csv', text: rows('Name, Phone, Email', NEW) };
}
/** What stands on the tile, as a real picture. */
function drawn(tile: HTMLElement, name: string, color: string) {
  const icon = [...tile.querySelectorAll('svg')].at(-1);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="700" viewBox="0 0 1000 700"><rect width="1000" height="700" fill="#fff"/><rect width="1000" height="700" fill="${color}" opacity=".18"/><circle cx="820" cy="140" r="260" fill="${color}" opacity=".12"/><path d="M0 560 Q250 390 500 525 T1000 455 V700 H0 Z" fill="${color}" opacity=".2"/><g transform="translate(380 230) scale(10)" fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${icon?.innerHTML ?? ''}</g></svg>`;
  return new File([svg], `${name.replace(/\.\w+$/, '')}.svg`, { type: 'image/svg+xml' });
}

export function OwnFiles() {
  const [want, setWant] = useState<Want | null>(null), shelf = useRef<HTMLDivElement>(null), s = useStore();
  useEffect(() => {
    const hear = (e: Event) => {
      const box = e.target as HTMLInputElement; if (box?.localName !== 'input' || box.getAttribute('type') !== 'file') return;
      e.preventDefault(); const room = box.closest('[role="dialog"]') ?? box.closest('section') ?? box.parentElement; setWant({ box, about: `${room?.querySelector('h1,h2')?.textContent ?? ''} ${room?.getAttribute('aria-label') ?? ''} ${window.location.hash}${window.location.pathname}` });
    };
    document.addEventListener('click', hear, true); return () => document.removeEventListener('click', hear, true);
  }, []);
  // a window under it shuts when a finger comes down beside it: this one lies on top of it, so that doesn't count
  useEffect(() => { const e = shelf.current?.closest('[role="dialog"]')?.parentElement ?? shelf.current; if (!e) return; const stop = (x: Event) => x.stopPropagation(), l = ['mousedown', 'pointerdown', 'touchstart']; l.forEach((k) => e.addEventListener(k, stop)); return () => l.forEach((k) => e.removeEventListener(k, stop)); }, [want]);
  if (!want) return null;
  const takes = (want.box.getAttribute('accept') ?? '').toLowerCase(), any = !takes, pics = any || /image|\.png|\.jpg/.test(takes), pdfs = any || /pdf/.test(takes), sheets = any || /csv|\.txt|text\//.test(takes), html = /\.html/.test(takes), fonts = /\.ttf|\.otf/.test(takes), color = s.account.color;
  const sheet = list(s, want.about), l: Pick[] = [
    ...(pics ? [...s.files.filter((f) => f.kind === 'picture' && !f.look?.startsWith('design:')).map((f) => [f.look && !/^(?:data|blob|https?):/.test(f.look) ? f.look : f.name, f.name]), ...s.products.slice(0, 6).map((p) => [p.name, `${p.name}.jpg`])].slice(0, 9).map(([words, name], i): Pick => ({ id: `p${i}`, name, say: 'Picture', picture: words, make: (t) => drawn(t, name, color) })) : []),
    ...(sheets ? [{ id: 'list', name: sheet.name, say: 'Spreadsheet', make: () => new File([sheet.text], sheet.name, { type: 'text/csv' }) }] : []),
    ...(html ? [{ id: 'html', name: 'our last email.html', say: 'Email', make: () => new File([`<h1>${s.account.name}</h1><p>Hi {{contact.first_name}},</p><p>Thank you for being our customer. This month we have something good for you.</p>`], 'our last email.html', { type: 'text/html' }) }] : []),
    ...(fonts ? ['Montserrat', 'Lora', 'Heebo'].map((f): Pick => ({ id: f, name: `${f}.ttf`, say: 'Font', make: () => new File([f], `${f}.ttf`, { type: 'font/ttf' }) })) : []),
    ...(pdfs ? s.files.filter((f) => f.kind === 'pdf').slice(0, 8).map((f): Pick => ({ id: f.id, name: f.name, say: `PDF, ${f.kb} KB`, make: () => new File(['%PDF-1.4\n%%EOF'], f.name, { type: 'application/pdf' }) })) : []),
  ];
  const take = async (x: Pick, tile: HTMLElement) => { const f = await x.make(tile), d = new DataTransfer(); d.items.add(f); const { box } = want; setWant(null); box.files = d.files; box.dispatchEvent(new Event('change', { bubbles: true })); };
  const pictures = l.filter((x) => x.picture), others = l.filter((x) => !x.picture);
  return (
    <Modal open onClose={() => setWant(null)} title="Media Storage" size="md" top>
      <div ref={shelf} data-own-files="">
        {pictures.length > 0 && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{pictures.map((x) => <button key={x.id} type="button" data-id={x.id} onClick={(e) => void take(x, e.currentTarget)} className="overflow-hidden rounded-lg border border-line text-left hover:border-brand"><PhotoArt words={x.picture!} color={color} height={110} /><span className="block truncate px-2.5 py-2 text-13 text-ink">{x.name}</span></button>)}</div>}
        {others.length > 0 && <div className="mt-4 divide-y divide-line rounded-lg border border-line first:mt-0">{others.map((x) => { const I = x.say === 'Spreadsheet' ? SheetIcon : x.say === 'Font' ? Type : FileText; return <button key={x.id} type="button" data-id={x.id} onClick={(e) => void take(x, e.currentTarget)} className="flex min-h-[52px] w-full items-center gap-3 px-3.5 py-2 text-left hover:bg-surface-sunken"><I size={19} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{x.name}</span><span className="shrink-0 text-13 text-ink-gray">{x.say}</span></button>; })}</div>}
      </div>
    </Modal>
  );
}
