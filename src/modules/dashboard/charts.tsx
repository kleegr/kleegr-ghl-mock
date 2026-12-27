import { useState } from 'react';
import { cx } from '@/utils';

/** The colors of the real charts: light blue, turquoise, violet, and quieter ones after that. */
export const CHART = ['#53b1fd', '#22ccee', '#8098f9', '#a48afb', '#73e2a3', '#fdb022', '#fd853a', '#f670c7'].map((c, i) => `var(--kc${i + 1}, ${c})`);      // a dashboard with a theme brings its own row (themes.ts)
export const DEAL = { open: CHART[0], won: CHART[1], lost: CHART[2], abandoned: '#d0d5dd' } as const;

/** $7.58M, $38.5K, $950 */
export function shortMoney(n: number): string {
  const cut = (v: number, unit: string) => `$${v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '')}${unit}`;
  if (n < 0) return `-${shortMoney(-n)}`;
  if (n >= 1e6) return cut(n / 1e6, 'M');
  if (n >= 1e4) return cut(n / 1e3, 'K');
  return `$${Math.round(n).toLocaleString('en-US')}`;
}
const tick = (n: number) => (n >= 1e6 ? `$${n / 1e6}M` : n >= 1e3 ? `$${n / 1e3}K` : `$${n}`);

export interface Part { key: string; label: string; value: number; color: string }

/** A ring in parts with a little air between them. A finger or the mouse on a part shows it in the middle. */
export function Ring({ parts, size = 150, width = 13, middle, label }: { parts: Part[]; size?: number; width?: number; middle: string; label: string }) {
  const [at, setAt] = useState<string | null>(null);
  const shown = parts.filter((p) => p.value > 0);
  const total = shown.reduce((s, p) => s + p.value, 0) || 1;
  const r = (size - width) / 2;
  const round = 2 * Math.PI * r;
  const gap = shown.length > 1 ? 3 : 0;
  const least = 7;
  let from = 0;
  const now = shown.find((p) => p.key === at);
  return (
    <div className="relative shrink-0 font-sans" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${shown.map((p) => `${p.label} ${p.value}`).join(', ')}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {shown.map((p) => {
          const len = Math.max(least, (p.value / total) * round);
          const seg = (
            <circle
              key={p.key} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={p.color} strokeWidth={at === p.key ? width + 3 : width}
              strokeDasharray={`${Math.max(2, len - gap)} ${round}`} strokeDashoffset={-from} className="transition-[stroke-width]"
              onMouseEnter={() => setAt(p.key)} onMouseLeave={() => setAt(null)} onClick={() => setAt(at === p.key ? null : p.key)}
            />
          );
          from += len;
          return seg;
        })}
      </svg>
      <span className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        <span>
          <span className="block text-2xl font-medium text-ink-strong">{now ? now.value.toLocaleString('en-US') : middle}</span>
          {now && <span className="block text-11 text-ink-gray">{now.label}</span>}
        </span>
      </span>
    </div>
  );
}

export function Legend({ parts, show = (p) => p.value.toLocaleString('en-US') }: { parts: Part[]; show?: (part: Part) => string }) {
  return (
    <ul className="space-y-2.5 font-sans">
      {parts.map((p) => (
        <li key={p.key} className="flex items-center gap-2 text-13 text-ink-strong">
          <span className="h-3 w-6 shrink-0 rounded-[3px]" style={{ background: p.color }} />
          <span className="min-w-0 truncate">{p.label} - {show(p)}</span>
        </li>
      ))}
    </ul>
  );
}

/** One share of a whole: a thick blue arc on a pale ring. */
export function ShareRing({ share, size = 210 }: { share: number; size?: number }) {
  const width = size * 0.063;
  const r = (size - width) / 2;
  const round = 2 * Math.PI * r;
  return (
    <div className="relative w-full font-sans" style={{ maxWidth: size }} role="img" aria-label={`${(share * 100).toFixed(2)} percent`}>
      <svg viewBox={`0 0 ${size} ${size}`} className="block h-auto w-full -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e4eaf7" strokeWidth={width} />
        {share > 0 && <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={CHART[0]} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${share * round} ${round}`} className="transition-[stroke-dasharray] duration-500" />}
      </svg>
      <span className="absolute inset-0 grid place-items-center text-2xl font-medium text-ink-strong">{`${(share * 100).toFixed(2).replace(/\.00$/, '')}%`}</span>
    </div>
  );
}

/** Round steps for a scale that begins at zero. */
function scale(max: number, steps = 7): number[] {
  if (max <= 0) return [0, 1000];
  const raw = max / steps;
  const ten = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * ten).find((s) => s >= raw) ?? raw;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}

/** Lying bars on a dollar scale, names slanted at the left, like the real card. */
export function LyingBars({ rows, className }: { rows: { label: string; value: number }[]; className?: string }) {
  const marks = scale(Math.max(...rows.map((r) => r.value)));
  const end = marks[marks.length - 1];
  return (
    <div className={cx('w-full pl-14 pr-6 font-sans', className)}>
      <div className="relative">
        {marks.map((m) => <span key={m} aria-hidden className="absolute bottom-0 top-0 w-px bg-line" style={{ left: `${(m / end) * 100}%` }} />)}
        {rows.map((r) => (
          <div key={r.label} className="relative flex h-[52px] items-center" title={`${r.label}: $${r.value.toLocaleString('en-US')}`}>
            <span className="absolute right-full mr-3 origin-center -rotate-45 text-xs text-ink-gray">{r.label}</span>
            <span className="h-[9px] rounded-full transition-[width] duration-500" style={{ background: CHART[0], width: r.value > 0 ? `max(5px, ${(r.value / end) * 100}%)` : 0 }} />
          </div>
        ))}
      </div>
      <div className="relative mt-3 h-4">
        {marks.map((m, i) => <span key={m} className={cx('absolute -translate-x-1/2 text-xs text-ink-gray', marks.length > 5 && i % 2 === 1 && 'hidden xl:inline')} style={{ left: `${(m / end) * 100}%` }}>{tick(m)}</span>)}
      </div>
    </div>
  );
}
