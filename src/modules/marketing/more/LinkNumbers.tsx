/** Who pressed which link, by day. */
import { useState } from 'react';
import type { TriggerLink } from '@/data/office';
import { useStore } from '@/store/useStore';
import { startOfDay } from '@/data/hours';
import { useGo } from '@/components/shell/useGo';
import { cx, fullName } from '@/utils';
import { Box, day, dayTime, INPUT, Number as Stat, Table } from '../../office/kit';
import { Bars, Since, within } from './bits';

export function LinkNumbers({ l }: { l: TriggerLink[] }) {
  const contacts = useStore((s) => s.contacts), go = useGo(), [days, setDays] = useState('30'), [one, setOne] = useState(''), hits = l.filter((x) => !one || x.id === one).flatMap((x) => x.clicks.filter((k) => within(k.at, days)).map((k, i) => ({ ...k, id: `${x.id}${i}`, link: x.name }))).sort((a, b) => (a.at < b.at ? 1 : -1));
  const n = Math.min(30, Number(days)), row = Array.from({ length: n }, (_, i) => { const d = new Date(startOfDay(Date.now())); d.setDate(d.getDate() - (n - 1 - i)); return { d: +d, n: hits.filter((h) => startOfDay(+new Date(h.at)) === +d).length }; }), top = Math.max(1, ...row.map((r) => r.n));
  return (
    <div className="space-y-5" data-tour="links.numbers"><div className="flex flex-wrap gap-2"><Since value={days} set={setDays} /><select aria-label="Which link" value={one} onChange={(e) => setOne(e.target.value)} className={cx(INPUT, '!w-auto')}><option value="">All links</option>{l.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
      <div className="grid gap-4 sm:grid-cols-3"><Stat label="Pressed" value={hits.length} /><Stat label="People" value={new Set(hits.map((h) => h.contactId)).size} /><Stat label="More than once" value={new Set(hits.filter((h, i) => hits.findIndex((x) => x.contactId === h.contactId) !== i).map((h) => h.contactId)).size} /></div>
      <div className="grid gap-5 lg:grid-cols-[1fr_380px]"><Box title="By day"><div className="flex h-[180px] items-end gap-1 px-4 pb-3 pt-6">{row.map((r) => <span key={r.d} title={`${day(r.d)}: ${r.n}`} className="flex h-full flex-1 flex-col items-center justify-end gap-1"><span className="w-full rounded-t bg-brand" style={{ height: `${(r.n / top) * 82}%` }} /><span className="text-[10px] text-ink-gray">{n > 14 && new Date(r.d).getDate() % 2 ? '' : new Date(r.d).getDate()}</span></span>)}</div></Box><Box title="By link"><Bars rows={l.map((x): [string, number] => [x.name, x.clicks.filter((k) => within(k.at, days)).length]).sort((a, b) => b[1] - a[1])} /></Box></div>
      <Table rows={hits} onRow={(h) => go('/contacts', ['contact', h.contactId])} empty="Nobody in these days." cols={[{ head: 'Who', wide: true, cell: (h) => { const c = contacts.find((x) => x.id === h.contactId); return <b className="font-semibold">{c ? fullName(c) : 'Somebody'}</b>; } }, { head: 'Link', cell: (h) => h.link }, { head: 'When', cell: (h) => <span className="text-ink-muted">{dayTime(h.at)}</span> }]} />
    </div>
  );
}
