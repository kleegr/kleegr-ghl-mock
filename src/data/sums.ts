import type { ListField, ListRow, OwnList } from '@/types';
/** Counts a field like "[people] / [at a table]" out of the others. Knows plus, minus, times, divided, brackets and up(). Never runs any code. */
export function count(sum: string, get: (name: string) => number): number | undefined {
  const t = sum.toLowerCase().match(/\[[^\]]+\]|\d+(?:\.\d+)?|up|[-+*/()x×÷]/g) ?? []; let i = 0; const eat = (s: string) => (t[i] === s ? (i++, true) : false);
  const atom = (): number => { if (eat('-')) return -atom(); if (eat('up')) { eat('('); const v = add(); eat(')'); return Math.ceil(v - 1e-9); } if (eat('(')) { const v = add(); eat(')'); return v; } const x = t[i++]; if (x === undefined) return NaN; return x[0] === '[' ? get(x.slice(1, -1).trim()) : Number(x); };
  const mul = (): number => { let v = atom(); for (;;) { if (eat('*') || eat('x') || eat('×')) v *= atom(); else if (eat('/') || eat('÷')) { const d = atom(); v = d ? v / d : NaN; } else return v; } };
  const add = (): number => { let v = mul(); for (;;) { if (eat('+')) v += mul(); else if (eat('-')) v -= mul(); else return v; } };
  const v = add(); return Number.isFinite(v) && i >= t.length ? Math.round(v * 100) / 100 : undefined;
}
/** What stands in a field, counted when it's a sum. */
export function valueOf(list: OwnList, row: ListRow, f: ListField, deep = 0): string | number | boolean {
  if (f.type !== 'sum' || deep > 4) return row.values[f.id] ?? '';
  return count(f.sum ?? '', (name) => { const g = list.fields.find((x) => x.name.toLowerCase() === name); return g ? Number(String(valueOf(list, row, g, deep + 1)).replace(/[^\d.-]/g, '')) || 0 : 0; }) ?? '';
}
