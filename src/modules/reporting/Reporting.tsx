/** Reports. Every number is counted out of what stands in the system right now, never typed in. */
import { useMemo, useState } from 'react';
import { ArrowLeft, Check, CircleDollarSign, Download, Plus, RefreshCw, Sparkles, UserPlus, Users, X } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { nowIso } from '@/store/base';
import { roll } from '@/data/rand';
import { DAY } from '@/data/hours';
import { useFocus } from '@/utils/useFocus';
import { usePagePath, useTab } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { cx, fullName } from '@/utils';
import { nameOf, numbers, partsOf } from './numbers';
import { ownLabel, OwnPart, ownParts } from './own';
import { Under } from '../marketing/more/bits';
import { asRows, ICON, useTime } from './more/bits';
import { Best, BEST_COLS } from './more/Best';
import { CALL_COLS, Calls } from './more/Calls';
import { best, callRows, callsFor, visitRows } from './more/facts';
import { isState, VISIT_COLS, Visits } from './more/Visits';
import { Bars, Curve, Lines, WideCurve } from '../office/Charts';
import { Box, day, INPUT, Number as Stat, Page, Pill, say, Table, usd } from '../office/kit';

const TABS = [{ id: 'custom', label: 'Custom reports' }, { id: 'google', label: 'Google Ads' }, { id: 'meta', label: 'Meta Ads' }, { id: 'attribution', label: 'Attribution' }, { id: 'calls', label: 'Call' }, { id: 'agents', label: 'Agent' }, { id: 'appointments', label: 'Appointment' }, { id: 'local', label: 'Local Marketing Audit' }];
type Row = Record<string, string | number>;
function useNumbers(days: number, until?: number) { const s = useStore(); return useMemo(() => numbers(s, days, until), [s, days, until]); }
type N = ReturnType<typeof numbers>;
const out = (name: string, rows: Row[]) => { if (!rows.length) return say('Nothing to download'); const k = Object.keys(rows[0]), csv = [k, ...rows.map((r) => k.map((x) => r[x]))].map((l) => l.map((x) => `"${String(x ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `${name}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); say(`Saved as ${name}.csv`); };

export function Reporting() {
  const [tab, setTab] = useTab(TABS, 'custom'), time = useTime(), [open, setOpen] = useState<ID | null>(null), n = useNumbers(time.n, time.until), pref = (id: string) => String(n.s.prefs.find((p) => p.id === id)?.value ?? '');
  useFocus('report', (id) => { setTab('custom'); setOpen(id ?? null); });
  usePagePath('Reporting', TABS, tab, (t) => { setTab(t); setOpen(null); });
  const rows = (): Row[] => (tab === 'attribution' ? n.sources.map((x) => ({ Source: x.id, Customers: x.people, Deals: x.deals, Won: x.won, Money: x.money })) : tab === 'calls' ? asRows(callsFor(callRows(n.s, n.calls), pref('reports.calls.only')), CALL_COLS) : tab === 'agents' ? asRows(best(n.s, time.n, pref('reports.best.pipeline'), time.until), BEST_COLS) : tab === 'appointments' ? asRows(visitRows(n.s, n.apps).filter((x) => isState(x, pref('reports.visits.only'))), VISIT_COLS) : n.s.ads.map((a) => ({ Ad: a.name, Place: a.place, Spent: a.spent, Clicks: a.clicks, Leads: a.leads })));
  const down = () => out(tab, rows());
  return (
    <Page tour="reporting.page" big={tab === 'calls' || tab === 'attribution' || tab === 'appointments'} title={{ calls: 'Call report', attribution: 'Attribution report', appointments: 'Appointment reporting' }[tab as 'calls'] ?? TABS.find((t) => t.id === tab)?.label ?? 'Reports'} right={tab === 'google' || tab === 'meta' ? <>{time.range}<Button data-tour="reporting.export" variant="secondary" onClick={down}><Download size={15} />Download</Button></> : undefined}>
      <div data-tour="reporting.tabs">
        {tab === 'custom' && <Custom n={n} open={open} setOpen={setOpen} range={time.range} />}{(tab === 'google' || tab === 'meta') && <AdsReport place={tab === 'google' ? 'google' : 'facebook'} days={time.n} />}{tab === 'attribution' && <Attribution n={n} range={time.range} down={down} />}{tab === 'calls' && <Calls n={n} range={time.range} down={down} />}{tab === 'agents' && <Best days={time.n} until={time.until} range={time.range} down={down} />}{tab === 'appointments' && <Visits n={n} range={time.range} down={down} />}{tab === 'local' && <Audit />}
      </div>
    </Page>
  );
}

/** The parts a report of his own can have. */
const PARTS: Record<string, { label: string; draw: (n: N) => React.ReactNode }> = {
  money: { label: 'Money that came in', draw: (n) => <><p className="px-4 pt-4 text-[28px] font-semibold text-ink">{usd(Math.round(n.income))}</p><Bars data={n.incomeLine} money height={170} color="#079455" /></> },
  customers: { label: 'New customers', draw: (n) => <><p className="px-4 pt-4 text-[28px] font-semibold text-ink">{n.fresh.length}</p><Bars data={n.freshLine} height={170} /></> },
  deals: { label: 'Open deals by step', draw: (n) => { const p = n.s.pipelines[0]; return <Lines show={(x) => usd(x)} data={p?.stages.map((st) => ({ key: st.id, label: st.name, n: n.s.opportunities.filter((o) => o.stageId === st.id && o.status === 'open').reduce((a, o) => a + o.monetaryValue, 0) })).filter((x) => x.n) ?? []} />; } },
  sources: { label: 'Where customers come from', draw: (n) => <Lines color="#6938ef" data={n.sources.slice(0, 7).map((x) => ({ key: x.id, label: x.id, n: x.people }))} /> },
  people: { label: 'Who did how much', draw: (n) => <Lines color="#0e7490" data={n.team.map((t) => ({ key: t.id, label: t.u.name, n: t.messages + t.calls + t.apps + t.tasks })).filter((x) => x.n)} /> },
  calls: { label: 'Calls', draw: (n) => <><p className="px-4 pt-4 text-sm text-ink-muted"><b className="text-[28px] font-semibold text-ink">{n.calls.length}</b> calls, {n.calls.filter((c) => c.direction === 'missed').length} missed</p><Bars data={n.callLine} height={150} color="#e04f16" /></> },
  appointments: { label: 'Appointments', draw: (n) => <Lines color="#155eef" data={(['confirmed', 'showed', 'no_show', 'cancelled'] as const).map((k) => ({ key: k, label: { confirmed: 'Still to come or not marked', showed: 'Came', no_show: 'Didn\'t come', cancelled: 'Cancelled' }[k], n: n.apps.filter((a) => a.status === k).length }))} /> },
  reviews: { label: 'Reviews', draw: (n) => { const l = n.s.reviews.filter((r) => n.inside(r.createdAt)); return <div className="p-4"><p className="text-[28px] font-semibold text-ink">{l.length ? (l.reduce((a, r) => a + r.rating, 0) / l.length).toFixed(1) : 'None'} <span className="text-base text-[#fdb022]">★</span></p><p className="text-sm text-ink-gray">{l.length} new, {l.filter((r) => !r.replied).length} without an answer</p></div>; } },
  bills: { label: 'Bills that are late', draw: (n) => { const l = n.s.invoices.filter((v) => v.status === 'overdue'); return <div className="p-4"><p className="text-[28px] font-semibold text-bad">{usd(l.reduce((a, v) => a + v.total, 0))}</p><div className="mt-2 space-y-1.5">{l.slice(0, 5).map((v) => { const c = n.s.contacts.find((x) => x.id === v.contactId); return <p key={v.id} className="flex justify-between text-13"><span className="text-ink-muted">{c ? fullName(c) : v.number}</span><b className="font-semibold text-ink">{usd(v.total)}</b></p>; })}</div></div>; } },
};

/** One of these, or his own list, each line by itself. */
const partOf = (k: string, n: N): { label: string; draw: (n: N) => React.ReactNode; wide?: boolean } | undefined => { const label = PARTS[k] ? undefined : ownLabel(k, n.s); return PARTS[k] ?? (label ? { label, draw: (x) => <OwnPart k={k} s={x.s} />, wide: true } : undefined); };

function Custom({ n, open, setOpen, range }: { n: N; range: React.ReactNode; open: ID | null; setOpen: (id: ID | null) => void }) {
  const l = useStore((s) => s.reports), { addTo, changeIn, dropFrom } = useStore.getState(), r = l.find((x) => x.id === open), [ask, setAsk] = useState('');
  const make = (words = '') => { const x = addTo('reports', { name: words ? nameOf(words) : 'New report', parts: partsOf(words, ownParts(words, n.s)), createdAt: nowIso() }); setAsk(''); setOpen(x.id); };
  if (r) return (
    <div data-id={r.id}><div className="mb-4 flex flex-wrap items-center gap-2"><button type="button" aria-label="Back" onClick={() => setOpen(null)} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface"><ArrowLeft size={17} /></button><input aria-label="Name" value={r.name} onChange={(e) => changeIn('reports', r.id, { name: e.target.value })} className={cx('h-9 min-w-[260px] rounded-md border border-transparent bg-transparent px-2 text-lg font-semibold text-ink outline-none hover:border-line-strong focus:border-brand focus:bg-surface', /* a long name has the line for itself */ r.name.length > 26 && 'flex-1 basis-[calc(100%-44px)]')} /><span className="flex-1" />{range}<select aria-label="Add a part" value="" onChange={(e) => changeIn('reports', r.id, { parts: [...r.parts, e.target.value] })} className={cx(INPUT, '!w-auto')}><option value="">Add a part</option>{Object.entries(PARTS).filter(([k]) => !r.parts.includes(k)).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
      <div className="grid items-start gap-4 md:grid-cols-2">{r.parts.flatMap((k) => { const p = partOf(k, n); return p ? [{ k, p }] : []; }).map(({ k, p }) => <Box key={k} data-id={`part_${k}`} className={p.wide ? 'md:col-span-2' : undefined} title={p.label} right={<button type="button" aria-label={`Take out: ${p.label}`} onClick={() => changeIn('reports', r.id, { parts: r.parts.filter((x) => x !== k) })} className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={15} /></button>}>{p.draw(n)}</Box>)}</div></div>
  );
  return (
    <div><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-ink-gray">Your own numbers on one page, the way you want to see them.</p><Button onClick={() => make()}><Plus size={16} />New report</Button></div>
      <div className="mb-5 flex gap-2 rounded-lg border border-[#d9d6fe] bg-ai-soft p-3"><input value={ask} onChange={(e) => setAsk(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask.trim() && make(ask)} aria-label="What do you want to see?" placeholder="Show me the money, the late bills and who did how much" className={INPUT} /><Button className="!border-[#6938ef] !bg-[#6938ef]" onClick={() => make(ask || 'Money, late bills and who did how much')}><Sparkles size={15} />Build it</Button></div>
      {!l.length && <First make={(p, name) => { const x = addTo('reports', { name, parts: p, createdAt: nowIso() }); setOpen(x.id); }} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{l.map((x) => <article key={x.id} data-id={x.id} role="button" tabIndex={0} onClick={() => setOpen(x.id)} className="cursor-pointer rounded-lg border border-line bg-surface p-4 shadow-card hover:border-brand"><h3 className="text-[15px] font-semibold text-ink">{x.name}</h3><p className="mt-1 text-13 text-ink-gray">{x.parts.flatMap((k) => partOf(k, n)?.label ?? []).join(', ')}</p><p className="mt-3 flex items-center justify-between text-xs text-ink-gray">Made {day(x.createdAt)}<button type="button" className="font-medium text-bad" onClick={(e) => { e.stopPropagation(); dropFrom('reports', x.id); }}>Delete</button></p></article>)}</div>
      {l.length > 0 && <div className="mt-8"><h2 className="mb-3 text-base font-semibold text-ink">Start from a template</h2><Ready make={(p, name) => { const x = addTo('reports', { name, parts: p, createdAt: nowIso() }); setOpen(x.id); }} /></div>}
    </div>
  );
}

/** Reports that are ready to start from. */
function Ready({ make }: { make: (parts: string[], name: string) => void }) {
  const l: [string, string, string[]][] = [['Money', 'What came in, and what is late', ['money', 'bills']], ['Sales', 'Open deals, and where customers come from', ['deals', 'sources', 'customers']], ['The team', 'Calls, appointments and who did how much', ['people', 'calls', 'appointments']]];
  return <div className="grid gap-4 text-left sm:grid-cols-3">{l.map(([k, w, p]) => <button key={k} type="button" onClick={() => make(p, k)} className="rounded-lg border border-line bg-surface p-4 text-left hover:border-brand"><svg viewBox="0 0 200 56" className="mb-3 h-14 w-full rounded-md bg-surface-sunken p-2" preserveAspectRatio="none" aria-hidden>{p.length === 2 ? <path d="M0 46 28 34 58 38 92 20 128 26 164 8 200 14" fill="none" stroke="#155eef" strokeWidth="3" vectorEffect="non-scaling-stroke" /> : [30, 44, 22, 52, 36, 48, 28].map((h, i) => <rect key={i} x={6 + i * 28} y={56 - h} width="16" height={h} rx="2" fill={i % 2 ? '#84adff' : '#155eef'} />)}</svg><b className="block text-15 font-semibold text-ink">{k}</b><span className="mt-1 block text-13 text-ink-gray">{w}</span></button>)}</div>;
}
/** Nothing made yet: what a report can be, and three to start from. */
function First({ make }: { make: (parts: string[], name: string) => void }) {
  return <div className="rounded-lg border border-line bg-surface px-6 pb-8 pt-10 text-center"><svg viewBox="0 0 160 84" className="mx-auto w-[190px]" aria-hidden><rect x="22" y="8" width="116" height="66" rx="7" fill="#fff" stroke="#d0d5dd" /><path d="M34 60 54 44l18 8 22-26 16 10 16-14" fill="none" stroke="#2e90fa" strokeWidth="2.500" strokeLinejoin="round" /><g fill="#d1e9ff"><rect x="34" y="18" width="26" height="6" rx="3" /><rect x="34" y="28" width="16" height="5" rx="2.500" /></g><circle cx="138" cy="66" r="14" fill="#155eef" /><path d="M138 60v12M132 66h12" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /></svg><h2 className="mt-4 text-xl font-semibold text-ink">Turn your data into insights that drive growth</h2><p className="mx-auto mt-1.5 max-w-[460px] text-sm leading-5 text-ink-muted">Put the numbers you look at every week on one page.</p><Button className="mt-5" onClick={() => make(['money', 'customers'], 'My first report')}><Plus size={16} />Create your first report</Button>
    <div className="mt-8"><Ready make={make} /></div></div>;
}

/** The ads run for a month; of a shorter time it's as much as falls into it. */
function AdsReport({ place, days }: { place: 'google' | 'facebook'; days: number }) {
  const part = Math.min(1, days / 30), bit = (n: number) => Math.round(n * part), l = useStore((s) => s.ads).filter((a) => a.place === place).map((a) => (part < 1 ? { ...a, spent: bit(a.spent), seen: bit(a.seen), clicks: bit(a.clicks), leads: bit(a.leads) } : a)), go = useGo(), t = (k: 'spent' | 'seen' | 'clicks' | 'leads') => l.reduce((a, x) => a + x[k], 0), line = (k: string, sum: number) => { const w = Array.from({ length: 12 }, (_, i) => 0.6 + roll(`${place}${k}${i}`) * 0.8), all = w.reduce((a, b) => a + b, 0); let past = 0, put = 0; /* few of them: whole ones, spread over the days, and together exactly the sum above */ return w.map((x, i) => { past += (x / all) * sum; const n = Math.round(past) - put; put += n; return { label: day(Date.now() - (11 - i) * (Math.min(30, days) / 12) * DAY), n }; }); };
  return (
    <div className="space-y-5">
      <div data-tour="reporting.charts" className="grid gap-4 md:grid-cols-3">{([['Impressions', t('seen'), '#6938ef'], ['Clicks', t('clicks'), '#06aed4'], ['Conversions', t('leads'), '#66c61c']] as const).map(([k, v, c]) => <Box key={k}><div className="p-4"><p className="text-sm font-medium text-ink-gray">{k}</p><p className="mb-2 mt-1 text-[28px] font-semibold leading-9 text-ink">{v.toLocaleString('en-US')}</p><Curve data={line(k, v)} color={c} /></div></Box>)}</div>
      <div data-tour="reporting.kpis" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Client spends" value={usd(t('spent'))} small="what the ads cost" /><Stat label="Average CPC" value={t('clicks') ? usd(Math.round((t('spent') / t('clicks')) * 100) / 100) : '$0'} /><Stat label="Cost per conversion" value={t('leads') ? usd(Math.round(t('spent') / t('leads'))) : '$0'} /><Stat label="Conversion rate" value={`${t('clicks') ? ((t('leads') / t('clicks')) * 100).toFixed(1) : 0}%`} /></div>
      <div data-tour="reporting.table"><Table rows={l} onRow={() => go('/marketing/email?tab=ads')} cols={[{ head: 'Ad', wide: true, cell: (x) => <b className="font-semibold">{x.name}</b> }, { head: 'Clicks', right: true, cell: (x) => x.clicks.toLocaleString('en-US') }, { head: 'Cost', right: true, cell: (x) => usd(x.spent) }, { head: 'CPC', right: true, cell: (x) => (x.clicks ? usd(Math.round((x.spent / x.clicks) * 100) / 100) : ''), hide: 'sm' }, { head: 'CTR', right: true, cell: (x) => (x.seen ? `${((x.clicks / x.seen) * 100).toFixed(1)}%` : ''), hide: 'sm' }, { head: 'Leads', right: true, cell: (x) => x.leads }, { head: 'Spend per conversion', right: true, cell: (x) => (x.leads ? usd(Math.round(x.spent / x.leads)) : ''), hide: 'sm' }, { head: 'Status', cell: (x) => <Pill tone={x.on ? 'green' : 'gray'}>{x.on ? 'Runs' : 'Stopped'}</Pill> }]} /></div>
    </div>
  );
}

/** Where the money, the people and the deals came from: the first place they came through, or the last one. */
function Attribution({ n, range, down }: { n: N; range: React.ReactNode; down: () => void }) {
  const [last, setLast] = useState(false), [part, setPart] = useState<'money' | 'people' | 'deals'>('money'), [step, setStep] = useState('Day'), s = n.s;
  const fresh = n.fresh.length, won = s.opportunities.filter((o) => o.status === 'won' && n.inside(o.updatedAt ?? o.createdAt)), money = won.reduce((a, o) => a + o.monetaryValue, 0), src = (c?: { id: string; source: string }) => (!c ? 'Direct' : last && roll(`${c.id}last`) < 0.3 ? 'Conversations' : c.source);
  const items = part === 'money' ? won.map((o) => ({ at: o.updatedAt ?? o.createdAt, n: o.monetaryValue, from: src(s.contacts.find((c) => c.id === o.contactId)) })) : part === 'people' ? n.fresh.map((c) => ({ at: c.createdAt, n: 1, from: src(c) })) : s.opportunities.filter((o) => n.inside(o.createdAt)).map((o) => ({ at: o.createdAt, n: 1, from: src(s.contacts.find((c) => c.id === o.contactId)) }));
  const by = [...items.reduce((m, x) => m.set(x.from, (m.get(x.from) ?? 0) + x.n), new Map<string, number>())].sort((a, b) => b[1] - a[1]), wide = step === 'Day' ? DAY : step === 'Week' ? 7 * DAY : 30 * DAY, most = Math.max(2, Math.min(step === 'Day' ? 31 : 14, Math.ceil((n.end - n.from) / wide))), line = Array.from({ length: most }, (_, i) => { const z = n.end - (most - 1 - i) * wide; return { label: day(z), n: items.filter((x) => +new Date(x.at) > z - wide && +new Date(x.at) <= z).reduce((a, x) => a + x.n, 0) }; }), show = (x: number) => (part === 'money' ? usd(Math.round(x)) : x.toLocaleString('en-US'));
  return (
    <div className="space-y-4" data-tour="reporting.attribution">
      <div className="flex flex-wrap items-center gap-2">{range}<span className="flex-1" />{([[false, 'First attribution'], [true, 'Last attribution']] as const).map(([k, w]) => <button key={w} type="button" aria-pressed={last === k} onClick={() => setLast(k)} className={cx('h-9 rounded-md border bg-surface px-4 text-sm font-medium', last === k ? 'border-brand text-brand-link' : 'border-line-strong text-ink-strong')}>{w}</button>)}<span className="mx-2 h-6 w-px bg-line" /><button type="button" aria-label="Refresh data" title="Refresh data" className={ICON} onClick={() => say('Everything counted again')}><RefreshCw size={16} /></button></div>
      <div className="grid gap-4 sm:grid-cols-3">{([['Revenue closed', usd(Math.round(money)), CircleDollarSign], ['Opportunities won', won.length, Users], ['Total leads', fresh, UserPlus]] as const).map(([k, v, I]) => <div key={k} className="rounded-lg border border-line bg-surface p-6 shadow-card"><I size={26} className="text-ink" /><p className="mt-3 text-base text-ink-muted">{k}</p><p className="mt-1 text-[30px] font-semibold leading-10 text-ink">{v}</p></div>)}</div>
      <Under label="What is counted" list={[['money', 'Revenue'], ['people', 'Leads'], ['deals', 'Opportunities']]} at={part} set={setPart} />
      <Box title={{ money: 'Revenue generated', people: 'Leads that came in', deals: 'Opportunities made' }[part]} right={<select aria-label="By" value={step} onChange={(e) => setStep(e.target.value)} className={cx(INPUT, '!w-[180px]')}><option>Day</option><option>Week</option><option>Month</option></select>}><div className="px-5 py-4"><WideCurve data={line} show={show} /></div></Box>
      <Box title={{ money: 'Revenue by source', people: 'Leads by source', deals: 'Opportunities by source' }[part]} right={<button type="button" aria-label="Download" title="Download" data-tour="reporting.export" onClick={down} className={ICON}><Download size={16} /></button>}><Lines color="#2e90fa" show={show} data={by.slice(0, 8).map(([k, v]) => ({ key: k, label: k, n: v }))} /></Box>
      <Table rows={n.sources} cols={[{ head: 'Source', wide: true, cell: (x) => <b className="font-semibold">{x.id}</b> }, { head: 'Leads', right: true, cell: (x) => x.people }, { head: 'New in this time', right: true, cell: (x) => x.fresh, hide: 'sm' }, { head: 'Opportunities', right: true, cell: (x) => x.deals, hide: 'sm' }, { head: 'Won', right: true, cell: (x) => x.won }, { head: 'Paid', right: true, cell: (x) => usd(Math.round(x.money)) }]} /></div>
  );
}

function Audit() {
  const s = useStore(), go = useGo(), mean = s.reviews.reduce((a, r) => a + r.rating, 0) / Math.max(1, s.reviews.length), wrong = s.listings.filter((x) => !x.right).length, wait = s.reviews.filter((r) => !r.replied).length, week = s.posts.filter((p) => +new Date(p.at) > Date.now() - 7 * DAY && +new Date(p.at) < Date.now()).length;
  const l: { label: string; ok: boolean; text: string; to: string }[] = [{ label: 'Same address and phone everywhere', ok: !wrong, text: wrong ? `Wrong in ${wrong} places` : 'Right in all of them', to: '/reputation?tab=listings' }, { label: 'Four stars or more', ok: mean >= 4, text: `${mean.toFixed(1)} from ${s.reviews.length} reviews`, to: '/reputation?tab=overview' }, { label: 'Every review answered', ok: !wait, text: wait ? `${wait} still wait` : 'All of them', to: '/reputation?tab=reviews' }, { label: 'Google listing complete', ok: s.google.every((g) => g.done), text: `${s.google.filter((g) => g.done).length} of ${s.google.length} steps`, to: '/reputation?tab=gbp' }, { label: 'A page for every service', ok: s.pages.length >= 4, text: `${s.pages.length} pages on the website`, to: '/sites?tab=websites' }, { label: 'People can book by themselves', ok: s.pages.some((p) => p.blocks.some((b) => b.kind === 'booking' || /time/i.test(b.button ?? ''))), text: 'The button leads to your calendar', to: '/sites?tab=websites' }, { label: 'Something new every week', ok: week > 0, text: `${week} posts in the last 7 days`, to: '/marketing/email?tab=social' }, { label: 'Chat on the website', ok: s.chatBox.on, text: s.chatBox.on ? 'On' : 'Off', to: '/sites?tab=chat-widget' }];
  const score = Math.round((l.filter((x) => x.ok).length / l.length) * 100);
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[300px_1fr]"><Box><div className="flex flex-col items-center p-6 text-center"><svg viewBox="0 0 120 120" className="w-40" role="img" aria-label={`${score} out of 100`}><circle cx="60" cy="60" r="50" fill="none" stroke="#f2f4f7" strokeWidth="12" /><circle cx="60" cy="60" r="50" fill="none" stroke={score > 75 ? '#079455' : '#f79009'} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${score * 3.14} 314`} transform="rotate(-90 60 60)" /><text x="60" y="68" textAnchor="middle" fontSize="28" fontWeight="600" fill="#101828">{score}</text></svg><p className="mt-3 text-[15px] font-semibold text-ink">How well people find {s.account.name}</p><p className="mt-1 text-13 text-ink-gray">Every point you settle here counts at once.</p></div></Box>
      <Box title="What was checked"><div className="divide-y divide-line">{l.map((x) => <div key={x.label} className="flex items-center gap-3 px-4 py-3.5"><span className={cx('grid h-6 w-6 shrink-0 place-items-center rounded-full text-white', x.ok ? 'bg-good' : 'bg-bad')}>{x.ok ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} />}</span><span className="flex-1"><span className="block text-sm font-semibold text-ink">{x.label}</span><span className="text-13 text-ink-gray">{x.text}</span></span><Button size="sm" variant="secondary" onClick={() => go(x.to)}>{x.ok ? 'Look' : 'Fix it'}</Button></div>)}</div></Box></div>
  );
}
