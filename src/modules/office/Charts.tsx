/** Quiet charts out of the store's own numbers. */
import { cx } from '@/utils';

export function Bars({ data, color = '#155eef', height = 200, money }: { data: { label: string; n: number; tip?: string }[]; color?: string; height?: number; money?: boolean }) {
  const top = Math.max(1, ...data.map((d) => d.n)), many = data.length > 16, show = (n: number) => (money ? (n >= 1000 ? `$${(n / 1000).toFixed(n >= 9950 ? 0 : 1)}k` : `$${Math.round(n)}`) : String(n));
  return <div className="flex items-end gap-2 px-4 pb-3 pt-7" style={{ height }}>{data.map((d, i) => <div key={`${d.label}${i}`} title={d.tip ?? `${d.label}: ${show(d.n)}`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">{!many && <span className="text-xs font-medium text-ink-muted">{d.n ? show(d.n) : ''}</span>}<span className="w-full max-w-[46px] rounded-t" style={{ height: `${(d.n / top) * 76}%`, minHeight: 2, background: color, opacity: d.n ? 1 : 0.18 }} /><span className={cx('truncate text-[11px] text-ink-gray', many && i % 4 > 0 && 'invisible')}>{d.label}</span></div>)}</div>;
}
export function Lines({ data, color = '#155eef', show = String }: { data: { label: React.ReactNode; key: string; n: number }[]; color?: string; show?: (n: number) => string }) {
  const top = Math.max(1, ...data.map((d) => d.n));
  return <div className="space-y-2.5 p-4">{data.map((d) => <p key={d.key} className="flex items-center gap-3 text-13"><span className="w-[34%] truncate text-ink-muted">{d.label}</span><span className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-sunken"><span className="block h-full rounded-full" style={{ width: `${(d.n / top) * 100}%`, background: color }} /></span><b className="min-w-[44px] text-right font-semibold text-ink">{show(d.n)}</b></p>)}{!data.length && <p className="py-6 text-center text-sm text-ink-gray">Nothing in this time.</p>}</div>;
}
export function Curve({ data, color = '#155eef' }: { data: { label: string; n: number }[]; color?: string }) {
  const top = Math.max(1, ...data.map((d) => d.n)), P = data.map((d, i) => [(i / Math.max(1, data.length - 1)) * 300, 84 - (d.n / top) * 74]);
  return <svg viewBox="0 0 300 100" className="w-full" role="img" aria-label="Over time"><path d={`M0 86 ${P.map((p) => `L${p[0]} ${p[1]}`).join(' ')} L300 86 Z`} fill={color} opacity=".14" /><polyline points={P.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth="1.800" /><text x="0" y="98" fontSize="8" fill="#667085">{data[0]?.label}</text><text x="300" y="98" fontSize="8" textAnchor="end" fill="#667085">{data[data.length - 1]?.label}</text></svg>;
}
/** A ring with the sum in the middle and what it's made of beside it, as on the real reports. */
export function Ring({ data, word = 'Total', size = 176, none }: { data: { label: string; n: number; color: string }[]; word?: string; size?: number; none?: string }) {
  const l = data.filter((d) => d.n > 0), all = l.reduce((a, d) => a + d.n, 0); let past = 0;
  return <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-6"><svg viewBox="0 0 120 120" style={{ width: size }} role="img" aria-label={`${word}: ${all}`}><circle cx="60" cy="60" r="47" fill="none" stroke="#d0d5dd" strokeWidth="13" />{l.map((d) => { const part = (d.n / all) * 295.3, x = <circle key={d.label} cx="60" cy="60" r="47" fill="none" stroke={d.color} strokeWidth="13" strokeDasharray={`${Math.max(0.5, part - (l.length > 1 ? 1.5 : 0))} 295.3`} strokeDashoffset={-past} transform="rotate(-90 60 60)" />; past += part; return x; })}<text x="60" y={word ? 57 : 65} textAnchor="middle" fontSize={word ? 11 : 16} fontWeight="600" fill="#101828">{word || all.toLocaleString('en-US')}</text>{word && <text x="60" y="73" textAnchor="middle" fontSize="13" fill="#344054">{all.toLocaleString('en-US')}</text>}</svg>
    {l.length ? <div className="space-y-2">{l.map((d) => <p key={d.label} className="flex items-center gap-2 text-13 text-ink-muted"><span className="h-2.5 w-4 rounded-sm" style={{ background: d.color }} />{d.label} - <b className="font-semibold text-ink">{d.n.toLocaleString('en-US')}</b></p>)}</div> : none && <p className="text-13 text-ink-gray">{none}</p>}</div>;
}
export const RING = ['#53b1fd', '#22ccee', '#7a5af8', '#fdb022', '#66c61c', '#f97066', '#98a2b3'];
