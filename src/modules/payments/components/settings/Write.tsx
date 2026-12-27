/** Words with a small bar over them: bold, italic, link, list. The marks stand in the words; an email program shows them, a text goes without them. */
import { useRef, useState, type ReactNode } from 'react';
import { Bold, Italic, Link2, List } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { AREA, FIELD } from '../parts';

export function Write({ label, value, set, rows = 4 }: { label: string; value: string; set: (v: string) => void; rows?: number }) {
  const box = useRef<HTMLTextAreaElement>(null), [link, setLink] = useState<{ a: number; b: number; to: string } | null>(null);
  const at = () => { const e = box.current, n = value.length; return e ? [e.selectionStart ?? n, e.selectionEnd ?? n] : [n, n]; }, put = (a: number, b: number, x: string) => { set(value.slice(0, a) + x + value.slice(b)); setTimeout(() => { box.current?.focus(); box.current?.setSelectionRange?.(a, a + x.length); }, 0); };
  /** Marks what he picked, or the word he stands in. Pressed again, the mark comes off. */
  const round = (m: string, usual: string) => { let [a, b] = at(); if (a === b) { while (a > 0 && /\S/.test(value[a - 1])) a--; while (b < value.length && /\S/.test(value[b])) b++; } const w = value.slice(a, b); put(a, b, w.startsWith(m) && w.endsWith(m) && w.length > 2 * m.length ? w.slice(m.length, -m.length) : `${m}${w.trim() || usual}${m}`); };
  const list = () => { const [x, y] = at(), a = value.lastIndexOf('\n', x - 1) + 1, e = value.indexOf('\n', y), b = e < 0 ? value.length : e, l = value.slice(a, b).split('\n'), on = l.every((q) => q.startsWith('- ')); put(a, b, l.map((q) => (on ? q.slice(2) : `- ${q}`)).join('\n')); };
  const b = (name: string, I: typeof Bold, run: () => void) => <button type="button" aria-label={name} title={name} onMouseDown={(e) => e.preventDefault()} onClick={run} className="grid h-9 w-9 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><I size={16} /></button>;
  return (
    <div className="rounded-lg border border-line-strong focus-within:border-brand" data-tour="payments.write">
      <div role="toolbar" aria-label={`For ${label}`} className="flex items-center gap-1 border-b border-line px-1.5 py-1">{b('Bold', Bold, () => round('**', 'bold'))}{b('Italic', Italic, () => round('_', 'italic'))}{b('Link', Link2, () => { const [x, y] = at(); setLink({ a: x, b: y, to: 'https://' }); })}{b('List', List, list)}</div>
      {link && <form className="flex items-center gap-2 border-b border-line p-2" onSubmit={(e) => { e.preventDefault(); if (link.to.length < 10) return; put(link.a, link.b, `[${value.slice(link.a, link.b).trim() || 'Press here'}](${link.to.trim()})`); setLink(null); }}><input autoFocus aria-label="Where the link leads" value={link.to} onChange={(e) => setLink({ ...link, to: e.target.value })} className={FIELD} /><Button type="submit" disabled={link.to.length < 10}>Put it in</Button></form>}
      <textarea ref={box} aria-label={label} rows={rows} value={value} onChange={(e) => set(e.target.value)} className={`${AREA} !rounded-t-none !border-0 !shadow-none focus:!ring-0`} />
    </div>
  );
}
const inline = (t: string): ReactNode[] => t.split(/(\*\*[^*\n]+\*\*|\b_[^_\n]+_\b|(?<!\w)_[^_\n]+_|\[[^\]\n]+\]\([^)\s]+\))/).filter((x) => x !== undefined && x !== '').map((x, i) => { const l = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(x); return l ? <span key={i} title={l[2]} className="font-medium text-brand-link underline">{l[1]}</span> : /^\*\*.+\*\*$/.test(x) ? <b key={i} className="font-semibold text-ink">{x.slice(2, -2)}</b> : /^_.+_$/.test(x) ? <i key={i}>{x.slice(1, -1)}</i> : <span key={i}>{x}</span>; });
/** The way it looks in the email. */
export function Written({ text }: { text: string }) {
  const out: ReactNode[] = []; let l: string[] = []; const flush = () => { if (l.length) out.push(<ul key={out.length} className="my-1 list-disc pl-5">{l.map((x, i) => <li key={i}>{inline(x)}</li>)}</ul>); l = []; };
  for (const x of text.split('\n')) { if (x.startsWith('- ')) l.push(x.slice(2)); else { flush(); out.push(<p key={out.length} className="min-h-[1em]">{inline(x)}</p>); } } flush(); return <>{out}</>;
}
