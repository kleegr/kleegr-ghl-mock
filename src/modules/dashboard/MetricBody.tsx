/** A card out of the gallery (gallery.ts) or one of his own (custom.ts), drawn: a number, a ring, bars, a line over the days, or a table. */
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { anyMetric } from './custom';
import { Nothing, Tip } from './bits';
import { CHART, Legend, Ring, shortMoney } from './charts';
import type { Shown } from './gallery';
import type { MetricsCtx } from './metrics';

const time = (n: number) => { const s = Math.round(n), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h}h ${m}m` : m ? `${m}m ${s % 60}s` : `${s}s`; };
const word = (n: number, as?: string) => (as === 'money' ? (n >= 0 && n < 100 && n % 1 ? `$${n.toFixed(2)}` : shortMoney(n)) : as === 'percent' ? `${(n * 100).toFixed(1).replace(/\.0$/, '')}%` : as === 'time' ? time(n) : as === 'stars' ? n.toFixed(1) : Math.round(n).toLocaleString('en-US'));
const AXIS = { tick: { fontSize: 12, fill: '#607179', fontFamily: 'Inter, sans-serif' }, tickLine: false, axisLine: false } as const;

export function Draw({ x, name = '' }: { x: Shown; name?: string }) {
  /* "Over the goal: -$31K" is a riddle */ if ('n' in x && x.n < 0 && /^(?:over|against) the goal/i.test(name)) return <div className="grid min-h-[84px] flex-1 place-items-center p-4"><p className="font-sans text-[32px] font-medium leading-10 text-[#334155]">{word(-x.n, x.as)} under</p></div>;
  if ('n' in x) return <div className="grid min-h-[84px] flex-1 place-items-center p-4"><p className="font-sans text-[32px] font-medium leading-10 text-[#334155]">{word(x.n, x.as)}</p></div>;
  if ('line' in x) return x.line.every(([, n]) => !n) ? <Nothing /> : (
    <div className="min-h-[180px] flex-1 px-3 pb-4 pt-5"><ResponsiveContainer width="100%" height="100%"><LineChart data={x.line.map(([day, n]) => ({ day, n }))} margin={{ top: 4, right: 12, bottom: 0, left: 0 }}>
      <CartesianGrid vertical={false} stroke="#eaecf0" /><XAxis dataKey="day" {...AXIS} minTickGap={32} /><YAxis {...AXIS} width={x.as === 'money' ? 56 : 36} allowDecimals={false} tickFormatter={(n: number) => (x.as === 'money' ? shortMoney(n) : String(n))} /><Tooltip content={<Tip dollars={x.as === 'money'} />} />
      <Line type="monotone" dataKey="n" name="" stroke={CHART[0]} strokeWidth={2} dot={false} isAnimationActive={false} />
    </LineChart></ResponsiveContainer></div>);
  if ('heads' in x) return !x.rows.length ? <Nothing /> : (
    <div className="min-h-0 flex-1 overflow-auto p-4"><table className="w-full text-sm text-ink-strong"><thead><tr className="h-10 bg-surface-sunken text-left text-ink-muted [&>th]:whitespace-nowrap [&>th]:border-b [&>th]:border-line [&>th]:px-3 [&>th]:font-semibold">{x.heads.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{x.rows.map((r, i) => <tr key={i} className="h-11 border-b border-line last:border-0">{r.map((c, j) => <td key={j} className="max-w-[220px] truncate px-3">{c}</td>)}</tr>)}</tbody></table></div>);
  const l = x.parts.filter(([, n]) => n > 0), all = l.reduce((a, [, n]) => a + n, 0), top = Math.max(1, ...l.map(([, n]) => n)); if (!l.length) return <Nothing />;
  if (x.lying) return (
    <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-5 font-sans">{l.map(([k, n], i) => <li key={k} className="grid grid-cols-[minmax(80px,34%)_1fr_auto] items-center gap-3 text-13 text-ink-strong"><span className="truncate" title={k}>{k}</span><span className="h-[9px] rounded-full" style={{ width: `${(n / top) * 100}%`, background: CHART[i % CHART.length] }} /><b className="font-medium tabular-nums">{word(n, x.as)}</b></li>)}</ul>);
  const parts = l.map(([k, n], i) => ({ key: k, label: k, value: n, color: CHART[i % CHART.length] }));
  return <div className="flex flex-1 flex-wrap items-center justify-evenly gap-6 px-4 py-5"><Ring parts={parts} size={133} width={12} middle={word(all, x.as)} label="" /><Legend parts={parts} show={(p) => word(p.value, x.as)} /></div>;
}

export function MetricBody({ id, ctx }: { id?: string; ctx: MetricsCtx }) {
  const s = useStore(), m = anyMetric(id, s);
  return m ? <Draw name={m.name} x={m.of({ s: { ...s, ...ctx.data }, c: ctx })} /> : <Nothing words="This card was taken away" />;
}

/** "Elements": a title, a few words, a page from outside, a picture. */
export function ElementBody({ kind, text, onText }: { kind: 'title' | 'text' | 'embed' | 'image'; text?: string; /** while the dashboard is changed */ onText?: (t: string) => void }) {
  const field = 'h-full w-full resize-none bg-transparent outline-none placeholder:text-ink-subtle';
  if (kind === 'title') return onText ? <input aria-label="Title" defaultValue={text} onBlur={(e) => onText(e.target.value)} placeholder="Title" className={cx(field, 'px-4 text-xl font-semibold text-ink')} /> : <h2 className="flex h-full items-center px-4 text-xl font-semibold text-ink">{text || 'Title'}</h2>;
  if (kind === 'text') return onText ? <textarea aria-label="Text box" defaultValue={text} onBlur={(e) => onText(e.target.value)} placeholder="Write something for your team" className={cx(field, 'p-4 text-sm leading-6 text-ink-strong')} /> : <p className="whitespace-pre-wrap p-4 text-sm leading-6 text-ink-strong">{text}</p>;
  if (kind === 'embed') return <div className="flex h-full flex-col p-4">{onText && <input aria-label="Address of the page" defaultValue={text} onBlur={(e) => onText(e.target.value)} placeholder="Paste the address of a page" className="field mb-3 h-9 w-full" />}<div className="grid flex-1 place-items-center rounded-lg border border-line bg-surface-sunken p-4 text-center text-sm text-ink-gray">{text ? <span className="max-w-full truncate font-medium text-ink-strong">{text.replace(/^https?:\/\//, '')}</span> : 'The page stands here'}</div></div>;
  return <label className="relative grid h-full min-h-[120px] place-items-center overflow-hidden rounded-lg">{text ? <img src={text} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <span className="text-sm font-medium text-ink-gray">{onText ? 'Press to choose a picture' : ''}</span>}{onText && <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => onText(String(r.result)); r.readAsDataURL(f); }} />}</label>;
}
