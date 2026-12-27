/**
 * Dates and numbers in words, fast. The browser builds a new formatter for every single toLocaleDateString, and a business that opens has
 * two hundred of them: up to 150 thousandths of a second in which the screen stands still. Here each kind is built once and kept.
 * The words stay exactly the same (scripts/check-quick.mjs holds them against the browser's own).
 */
type Opt = Intl.DateTimeFormatOptions & Record<string, unknown>;
const DAY = ['weekday', 'year', 'month', 'day'], TIME = ['dayPeriod', 'hour', 'minute', 'second', 'fractionalSecondDigits'], D3 = { year: 'numeric', month: 'numeric', day: 'numeric' }, T3 = { hour: 'numeric', minute: 'numeric', second: 'numeric' };
const dates = new Map<string, Intl.DateTimeFormat>(), numbers = new Map<string, Intl.NumberFormat>(), has = (o: Opt | undefined, l: string[]) => !!o && l.some((k) => o[k] !== undefined);
const plain = (l: unknown) => l === undefined || typeof l === 'string';
function kept(kind: 'd' | 't' | 'a', l: string | undefined, o: Opt | undefined): Intl.DateTimeFormat {
  const key = `${kind}${l ?? ''}${o ? JSON.stringify(o) : ''}`, was = dates.get(key); if (was) return was;
  const need = kind === 'd' ? (has(o, DAY) ? {} : D3) : kind === 't' ? (has(o, TIME) ? {} : T3) : has(o, DAY) || has(o, TIME) ? {} : { ...D3, ...T3 };
  const f = new Intl.DateTimeFormat(l, { ...o, ...need } as Intl.DateTimeFormatOptions); dates.set(key, f); return f;
}
let on = false;
export function quickWords(): void {
  if (on) return; on = true; const P = Date.prototype as unknown as Record<string, (this: Date, l?: unknown, o?: Opt) => string>;
  for (const [name, kind] of [['toLocaleDateString', 'd'], ['toLocaleTimeString', 't'], ['toLocaleString', 'a']] as const) {
    const own = P[name];
    P[name] = function (this: Date, l?: unknown, o?: Opt) { return plain(l) && !(o && (o.dateStyle || o.timeStyle)) && !Number.isNaN(this.getTime()) ? kept(kind, l as string | undefined, o).format(this) : (own as (...a: unknown[]) => string).apply(this, [l, o]); };
  }
  const N = Number.prototype as unknown as Record<string, (this: number, l?: unknown, o?: Record<string, unknown>) => string>, own = N.toLocaleString;
  N.toLocaleString = function (this: number, l?: unknown, o?: Record<string, unknown>) { if (!plain(l)) return (own as (...a: unknown[]) => string).apply(this, [l, o]); const key = `${(l as string) ?? ''}${o ? JSON.stringify(o) : ''}`; let f = numbers.get(key); if (!f) numbers.set(key, (f = new Intl.NumberFormat(l as string | undefined, o as Intl.NumberFormatOptions))); return f.format(Number(this)); };
}
