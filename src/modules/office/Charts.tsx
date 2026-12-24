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
