import type { FormDef, ID, SitePage } from '@/types';
import { startOfDay } from '@/data/hours';
import { roll } from '@/data/rand';
import { isMade } from '@/store/base';

/** Visits aren't counted here one by one. The days make the whole of the last three weeks, the pages share it, and the funnels show the same three weeks. */
export function traffic(pages: SitePage[], forms: FormDef[]) {
  const rows = forms.flatMap((f) => f.rows), today = startOfDay(Date.now());
  const days = Array.from({ length: 21 }, (_, i) => { const d = today - (20 - i) * 864e5, n = rows.filter((r) => startOfDay(+new Date(r.at)) === startOfDay(d)).length; return { d, n, v: new Date(d + 432e5).getDay() === 6 ? Math.round(roll(`v${i}`) * 4) : Math.round(9 + roll(`v${i}`) * 14) + n * 7 }; });
  const all = days.reduce((a, x) => a + x.v, 0), of = (p: SitePage) => forms.find((f) => f.id === p.blocks.find((b) => b.kind === 'form')?.formId), sent = (p: SitePage) => (isMade(p.id) ? rows.filter((r) => r.page === p.id) : of(p)?.rows.filter((r) => +new Date(r.at) >= days[0].d && (!r.page || r.page === p.id)) ?? []), came = (p: SitePage) => sent(p).length;
  const on = pages.filter((p) => p.published && !isMade(p.id)), weigh = (p: SitePage) => (p.slug === '/' ? 14 : 5) + came(p) + roll(p.id) * 3, sum = on.reduce((a, p) => a + weigh(p), 0); let left = all;
  const each = new Map(on.map((p, i) => { const v = i === on.length - 1 ? left : Math.round((all * weigh(p)) / sum); left -= v; return [p.id, v] as const; }));
  return { days, all, sent, came, page: (id: ID) => (each.get(id) ?? 0) + (pages.find((p) => p.id === id)?.seen ?? 0) };
}
