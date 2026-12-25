/** Trigger links, Analyze: from one day to another, how often each link was pressed. A press on a line says who. */
import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { TriggerLink } from '@/data/office';
import { useStore } from '@/store/useStore';
import { DAY, dayEnd, dayKey, startOfDay } from '@/data/hours';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { cx, fullName } from '@/utils';
import { dayTime, Drawer, INPUT, say, Table } from '../../office/kit';

const at = (k: string) => { const [y, m, d] = k.split('-').map(Number); return +new Date(y, m - 1, d); };
export function LinkNumbers({ l }: { l: TriggerLink[] }) {
  const contacts = useStore((s) => s.contacts), go = useGo(), [from, setFrom] = useState(dayKey(startOfDay(Date.now()) - 30 * DAY)), [to, setTo] = useState(dayKey(Date.now())), [one, setOne] = useState(''), [turn, setTurn] = useState(false);
  const inside = (iso: string) => +new Date(iso) >= at(from) && +new Date(iso) <= dayEnd(at(to)), rows = l.map((x) => ({ id: x.id, name: x.name, hits: x.clicks.filter((k) => inside(k.at)).sort((a, b) => (a.at < b.at ? 1 : -1)) })).sort((a, b) => b.hits.length - a.hits.length).map((x, i) => ({ ...x, i: i + 1 })), x = rows.find((r) => r.id === one);
  return (
    <div data-tour="links.numbers">
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="text-13 font-medium text-ink-strong">Start date<input type="date" value={from} max={to} onChange={(e) => e.target.value && setFrom(e.target.value)} className={cx(INPUT, 'mt-1 block !w-auto')} /></label>
        <label className="text-13 font-medium text-ink-strong">End date<input type="date" value={to} min={from} onChange={(e) => e.target.value && setTo(e.target.value)} className={cx(INPUT, 'mt-1 block !w-auto')} /></label>
        <Button variant="secondary" onClick={() => { setTurn(true); setTimeout(() => { setTurn(false); say('Up to date'); }, 700); }}><RefreshCw size={15} className={turn ? 'animate-spin' : undefined} />Refresh Analytics Data</Button>
      </div>
      <Table rows={rows} onRow={(r) => setOne(r.id)} empty="No link yet." cols={[{ head: 'Index', cell: (r) => <span className="text-ink-muted">{r.i}</span> }, { head: 'Name', wide: true, cell: (r) => <span className="text-ink-strong">{r.name}</span> }, { head: 'Clicks', cell: (r) => r.hits.length }]} />
      {x && <Drawer open onClose={() => setOne('')} title={x.name}><p className="mb-3 text-sm text-ink-muted">Pressed {x.hits.length === 1 ? 'once' : `${x.hits.length} times`} in these days.</p><div className="divide-y divide-line rounded-lg border border-line">{x.hits.map((k, i) => { const c = contacts.find((y) => y.id === k.contactId); return <button key={i} type="button" onClick={() => c && go('/contacts', ['contact', c.id])} className="flex w-full justify-between px-3 py-2.5 text-sm hover:bg-surface-sunken"><span className="font-medium text-ink">{c ? fullName(c) : 'Somebody'}</span><span className="text-ink-gray">{dayTime(k.at)}</span></button>; })}{!x.hits.length && <p className="px-3 py-6 text-center text-sm text-ink-gray">Nobody in these days.</p>}</div></Drawer>}
    </div>
  );
}
