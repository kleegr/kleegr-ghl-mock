/** Reports. Every number is counted out of what stands in the system right now, never typed in. */
import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Download, Plus, Sparkles, X } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { nowIso } from '@/store/base';
import { roll } from '@/data/rand';
import { DAY } from '@/data/hours';
import { useFocus } from '@/utils/useFocus';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { cx, fullName } from '@/utils';
import { nameOf, numbers, partsOf } from './numbers';
import { Bars, Curve, Lines } from '../office/Charts';
import { Box, day, dayTime, Head, INPUT, Number as Stat, Page, Pill, say, Table, usd } from '../office/kit';

const TABS = [{ id: 'custom', label: 'Custom reports' }, { id: 'google', label: 'Google Ads' }, { id: 'meta', label: 'Meta Ads' }, { id: 'attribution', label: 'Attribution' }, { id: 'calls', label: 'Call' }, { id: 'agents', label: 'Agent' }, { id: 'appointments', label: 'Appointment' }, { id: 'local', label: 'Local Marketing Audit' }];
type Row = Record<string, string | number>;
function useNumbers(days: number) { const s = useStore(); return useMemo(() => numbers(s, days), [s, days]); }
type N = ReturnType<typeof numbers>;
const out = (name: string, rows: Row[]) => { if (!rows.length) return say('Nothing to download'); const k = Object.keys(rows[0]), csv = [k, ...rows.map((r) => k.map((x) => r[x]))].map((l) => l.map((x) => `"${String(x ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `${name}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); say(`Saved as ${name}.csv`); };

export function Reporting() {
  const [tab, setTab] = useState('custom'), [days, setDays] = useState(30), [open, setOpen] = useState<ID | null>(null), n = useNumbers(days);
  useFocus('report', (id) => { setTab('custom'); setOpen(id ?? null); });
  usePagePath('Reporting', TABS, tab, (t) => { setTab(t); setOpen(null); });
  const rows = (): Row[] => (tab === 'attribution' ? n.sources.map((x) => ({ Source: x.id, Customers: x.people, Deals: x.deals, Won: x.won, Money: x.money })) : tab === 'calls' ? n.calls.map((c) => { const p = n.s.contacts.find((y) => y.id === c.contactId); return { When: dayTime(c.createdAt), Who: p ? fullName(p) : '', Direction: c.direction, Seconds: c.durationSec }; }) : tab === 'agents' ? n.team.map((t) => ({ Name: t.u.name, Messages: t.messages, Calls: t.calls, Appointments: t.apps, 'Tasks done': t.tasks, 'Won deals': t.won })) : tab === 'appointments' ? n.apps.map((a) => ({ When: dayTime(a.startTime), What: a.title, Status: a.status })) : n.s.ads.map((a) => ({ Ad: a.name, Place: a.place, Spent: a.spent, Clicks: a.clicks, Leads: a.leads })));
  return (
    <Page tour="reporting.page" title={TABS.find((t) => t.id === tab)?.label ?? 'Reports'} right={tab !== 'local' && <><select data-tour="reporting.dateRange" aria-label="How far back" value={days} onChange={(e) => setDays(Number(e.target.value))} className={cx(INPUT, '!w-auto')}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option><option value={365}>Last 12 months</option></select><Button data-tour="reporting.export" variant="secondary" onClick={() => out(tab, rows())}><Download size={15} />Download</Button></>}>
      <div data-tour="reporting.tabs">
        {tab === 'custom' && <Custom n={n} open={open} setOpen={setOpen} />}{(tab === 'google' || tab === 'meta') && <AdsReport place={tab === 'google' ? 'google' : 'facebook'} />}{tab === 'attribution' && <Attribution n={n} />}{tab === 'calls' && <Calls n={n} />}{tab === 'agents' && <Agents n={n} />}{tab === 'appointments' && <Appointments n={n} />}{tab === 'local' && <Audit />}
      </div>
    </Page>
  );
}

const Say = ({ children }: { children: React.ReactNode }) => <div data-tour="reporting.aiSummary" className="flex items-start gap-3 rounded-lg border border-[#d9d6fe] bg-ai-soft px-4 py-3 text-sm leading-6 text-ink-strong"><Sparkles size={17} className="mt-1 shrink-0 text-[#6938ef]" /><p>{children}</p></div>;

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

function Custom({ n, open, setOpen }: { n: N; open: ID | null; setOpen: (id: ID | null) => void }) {
  const l = useStore((s) => s.reports), { addTo, changeIn, dropFrom } = useStore.getState(), r = l.find((x) => x.id === open), [ask, setAsk] = useState('');
  const make = (words = '') => { const x = addTo('reports', { name: words ? nameOf(words) : 'New report', parts: partsOf(words), createdAt: nowIso() }); setAsk(''); setOpen(x.id); };
  if (r) return (
    <div data-id={r.id}><div className="mb-4 flex flex-wrap items-center gap-2"><button type="button" aria-label="Back" onClick={() => setOpen(null)} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface"><ArrowLeft size={17} /></button><input aria-label="Name" value={r.name} onChange={(e) => changeIn('reports', r.id, { name: e.target.value })} className="h-9 min-w-[260px] rounded-md border border-transparent bg-transparent px-2 text-lg font-semibold text-ink outline-none hover:border-line-strong focus:border-brand focus:bg-surface" /><span className="flex-1" /><select aria-label="Add a part" value="" onChange={(e) => changeIn('reports', r.id, { parts: [...r.parts, e.target.value] })} className={cx(INPUT, '!w-auto')}><option value="">Add a part</option>{Object.entries(PARTS).filter(([k]) => !r.parts.includes(k)).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
      <div className="grid items-start gap-4 md:grid-cols-2">{r.parts.filter((k) => PARTS[k]).map((k) => <Box key={k} data-id={`part_${k}`} title={PARTS[k].label} right={<button type="button" aria-label={`Take out: ${PARTS[k].label}`} onClick={() => changeIn('reports', r.id, { parts: r.parts.filter((x) => x !== k) })} className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={15} /></button>}>{PARTS[k].draw(n)}</Box>)}</div></div>
  );
  return (
    <div><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-ink-gray">Your own numbers on one page, the way you want to see them.</p><Button onClick={() => make()}><Plus size={16} />New report</Button></div>
      <div className="mb-5 flex gap-2 rounded-lg border border-[#d9d6fe] bg-ai-soft p-3"><input value={ask} onChange={(e) => setAsk(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask.trim() && make(ask)} aria-label="What do you want to see?" placeholder="Show me the money, the late bills and who did how much" className={INPUT} /><Button className="!border-[#6938ef] !bg-[#6938ef]" onClick={() => make(ask || 'Money, late bills and who did how much')}><Sparkles size={15} />Build it</Button></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{l.map((x) => <article key={x.id} data-id={x.id} role="button" tabIndex={0} onClick={() => setOpen(x.id)} className="cursor-pointer rounded-lg border border-line bg-surface p-4 shadow-card hover:border-brand"><h3 className="text-[15px] font-semibold text-ink">{x.name}</h3><p className="mt-1 text-13 text-ink-gray">{x.parts.filter((k) => PARTS[k]).map((k) => PARTS[k].label).join(', ')}</p><p className="mt-3 flex items-center justify-between text-xs text-ink-gray">Made {day(x.createdAt)}<button type="button" className="font-medium text-bad" onClick={(e) => { e.stopPropagation(); dropFrom('reports', x.id); }}>Delete</button></p></article>)}</div>
    </div>
  );
}

function AdsReport({ place }: { place: 'google' | 'facebook' }) {
  const l = useStore((s) => s.ads).filter((a) => a.place === place), go = useGo(), t = (k: 'spent' | 'seen' | 'clicks' | 'leads') => l.reduce((a, x) => a + x[k], 0), line = (k: string, sum: number) => { const w = Array.from({ length: 12 }, (_, i) => 0.6 + roll(`${place}${k}${i}`) * 0.8), all = w.reduce((a, b) => a + b, 0); let past = 0, put = 0; /* few of them: whole ones, spread over the days, and together exactly the sum above */ return w.map((x, i) => { past += (x / all) * sum; const n = Math.round(past) - put; put += n; return { label: day(Date.now() - (11 - i) * 2.5 * DAY), n }; }); };
  return (
    <div className="space-y-5">
      <div data-tour="reporting.charts" className="grid gap-4 md:grid-cols-3">{([['Impressions', t('seen'), '#6938ef'], ['Clicks', t('clicks'), '#06aed4'], ['Conversions', t('leads'), '#66c61c']] as const).map(([k, v, c]) => <Box key={k}><div className="p-4"><p className="text-sm font-medium text-ink-gray">{k}</p><p className="mb-2 mt-1 text-[28px] font-semibold leading-9 text-ink">{v.toLocaleString('en-US')}</p><Curve data={line(k, v)} color={c} /></div></Box>)}</div>
      <div data-tour="reporting.kpis" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Spent" value={usd(t('spent'))} /><Stat label="Average CPC" value={t('clicks') ? usd(Math.round((t('spent') / t('clicks')) * 100) / 100) : '$0'} /><Stat label="Cost per conversion" value={t('leads') ? usd(Math.round(t('spent') / t('leads'))) : '$0'} /><Stat label="Conversion rate" value={`${t('clicks') ? ((t('leads') / t('clicks')) * 100).toFixed(1) : 0}%`} /></div>
      <div data-tour="reporting.table"><Table rows={l} onRow={() => go('/marketing/email?tab=ads')} cols={[{ head: 'Ad', wide: true, cell: (x) => <b className="font-semibold">{x.name}</b> }, { head: 'Clicks', right: true, cell: (x) => x.clicks.toLocaleString('en-US') }, { head: 'Cost', right: true, cell: (x) => usd(x.spent) }, { head: 'CPC', right: true, cell: (x) => (x.clicks ? usd(Math.round((x.spent / x.clicks) * 100) / 100) : ''), hide: 'sm' }, { head: 'CTR', right: true, cell: (x) => (x.seen ? `${((x.clicks / x.seen) * 100).toFixed(1)}%` : ''), hide: 'sm' }, { head: 'Leads', right: true, cell: (x) => x.leads }, { head: 'Status', cell: (x) => <Pill tone={x.on ? 'green' : 'gray'}>{x.on ? 'Runs' : 'Stopped'}</Pill> }]} /></div>
    </div>
  );
}

function Attribution({ n }: { n: N }) {
  const best = n.sources[0], most = [...n.sources].sort((a, b) => b.people - a.people)[0];
  return (
    <div className="space-y-5" data-tour="reporting.attribution">{best && <Say>Most money came through <b>{best.id}</b>: {usd(best.money)} from {best.people} customers.{most.id !== best.id && <> Most people come through <b>{most.id}</b>, {most.people}.</>}</Say>}
      <div className="grid gap-5 lg:grid-cols-2"><Box title="Customers by source"><Lines data={[...n.sources].sort((a, b) => b.people - a.people).map((x) => ({ key: x.id, label: x.id, n: x.people }))} /></Box><Box title="Money by source"><Lines color="#079455" show={(x) => usd(Math.round(x))} data={n.sources.map((x) => ({ key: x.id, label: x.id, n: x.money }))} /></Box></div>
      <Table rows={n.sources} cols={[{ head: 'Source', wide: true, cell: (x) => <b className="font-semibold">{x.id}</b> }, { head: 'Customers', right: true, cell: (x) => x.people }, { head: 'New in this time', right: true, cell: (x) => x.fresh, hide: 'sm' }, { head: 'Deals', right: true, cell: (x) => x.deals, hide: 'sm' }, { head: 'Won', right: true, cell: (x) => x.won }, { head: 'Paid', right: true, cell: (x) => usd(Math.round(x.money)) }]} /></div>
  );
}

function Calls({ n }: { n: N }) {
  const go = useGo(), miss = n.calls.filter((c) => c.direction === 'missed'), ok = n.calls.filter((c) => c.direction !== 'missed'), avg = ok.length ? Math.round(ok.reduce((a, c) => a + c.durationSec, 0) / ok.length) : 0, back = miss.filter((c) => n.s.messages.some((m) => m.direction === 'outbound' && +new Date(m.createdAt) >= +new Date(c.createdAt) && n.s.conversations.find((k) => k.id === m.conversationId)?.contactId === c.contactId)).length, hours = Array.from({ length: 10 }, (_, i) => ({ label: new Date(2026, 0, 4, 9 + i).toLocaleTimeString('en-US', { hour: 'numeric' }).replace(' ', '').toLowerCase(), n: n.calls.filter((c) => new Date(c.createdAt).getHours() === 9 + i).length }));
  return (
    <div className="space-y-5"><div data-tour="reporting.kpis" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Calls" value={n.calls.length} /><Stat label="Picked up" value={n.calls.length ? `${Math.round((ok.length / n.calls.length) * 100)}%` : '0%'} small={`${ok.filter((c) => c.ai).length} by the AI`} /><Stat label="Missed" value={miss.length} tone={miss.length ? 'red' : undefined} small={miss.length ? `${back} got a text back` : undefined} /><Stat label="How long" value={`${Math.floor(avg / 60)}:${String(avg % 60).padStart(2, '0')}`} small="minutes, on average" /></div>
      <div className="grid gap-5 lg:grid-cols-2"><Box title="By day"><Bars data={n.callLine} /></Box><Box title="By hour"><Bars data={hours} color="#e04f16" /></Box></div>
      <Table rows={[...n.calls].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))} onRow={(c) => go('/phone', ['call', c.id])} cols={[{ head: 'Customer', wide: true, cell: (c) => { const p = n.s.contacts.find((x) => x.id === c.contactId); return <b className="font-semibold">{p ? fullName(p) : 'Unknown'}</b>; } }, { head: 'When', cell: (c) => <span className="text-ink-muted">{dayTime(c.createdAt)}</span> }, { head: 'Kind', cell: (c) => <Pill tone={c.direction === 'missed' ? 'red' : c.direction === 'inbound' ? 'green' : 'blue'}>{c.direction === 'missed' ? 'Missed' : c.direction === 'inbound' ? 'Came in' : 'Went out'}</Pill> }, { head: 'Who picked up', cell: (c) => (c.ai ? 'The phone AI' : n.s.users.find((u) => u.id === c.answeredBy)?.name ?? ''), hide: 'sm' }, { head: 'Long', right: true, cell: (c) => `${Math.floor(c.durationSec / 60)}:${String(c.durationSec % 60).padStart(2, '0')}`, hide: 'sm' }]} /></div>
  );
}

function Agents({ n }: { n: N }) {
  const top = [...n.team].sort((a, b) => b.won - a.won)[0];
  return (
    <div className="space-y-5">{top?.won ? <Say><b>{top.u.name}</b> closed the most: {usd(top.won)}. {n.team.filter((t) => t.open > 5).map((t) => t.u.name.split(' ')[0]).join(' and ') || 'Nobody'} {n.team.filter((t) => t.open > 5).length > 1 ? 'have' : 'has'} more than five open tasks.</Say> : null}
      <Table rows={n.team} cols={[{ head: 'Name', wide: true, cell: (t) => <span className="flex items-center gap-2.5 font-semibold"><span className="grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: t.u.avatarColor }}>{t.u.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>{t.u.name}</span> }, { head: 'Messages', right: true, cell: (t) => t.messages }, { head: 'Chats', right: true, cell: (t) => t.chats, hide: 'md' }, { head: 'Calls', right: true, cell: (t) => t.calls, hide: 'sm' }, { head: 'Appointments', right: true, cell: (t) => t.apps, hide: 'sm' }, { head: 'Tasks done', right: true, cell: (t) => t.tasks }, { head: 'Open', right: true, cell: (t) => t.open, hide: 'md' }, { head: 'Won deals', right: true, cell: (t) => usd(t.won) }]} />
      <div className="grid gap-5 lg:grid-cols-2"><Box title="Won deals"><Lines color="#079455" show={(x) => usd(x)} data={n.team.filter((t) => t.won).map((t) => ({ key: t.id, label: t.u.name, n: t.won }))} /></Box><Box title="Messages written"><Lines data={n.team.filter((t) => t.messages).map((t) => ({ key: t.id, label: t.u.name, n: t.messages }))} /></Box></div></div>
  );
}

function Appointments({ n }: { n: N }) {
  const go = useGo(), was = n.apps.filter((a) => a.status !== 'cancelled'), came = n.apps.filter((a) => a.status === 'showed').length, not = n.apps.filter((a) => a.status === 'no_show').length, next = n.s.appointments.filter((a) => !a.blocked && a.status === 'confirmed' && +new Date(a.startTime) > Date.now()), week = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((label, i) => ({ label, n: was.filter((a) => new Date(a.startTime).getDay() === i).length }));
  return (
    <div className="space-y-5"><div data-tour="reporting.kpis" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Appointments" value={was.length} /><Stat label="Came" value={came + not ? `${Math.round((came / (came + not)) * 100)}%` : '0%'} small={`${not} didn't`} /><Stat label="Cancelled" value={n.apps.length - was.length} /><Stat label="Still to come" value={next.length} small={next[0] ? `next ${dayTime(next[0].startTime)}` : undefined} /></div>
      <div className="grid gap-5 lg:grid-cols-2"><Box title="Which day"><Bars data={week} /></Box><Box title="By calendar"><Lines data={n.s.calendars.map((c) => ({ key: c.id, label: c.name, n: was.filter((a) => a.calendarId === c.id).length }))} /></Box></div>
      <Table rows={[...n.apps].reverse()} onRow={(a) => go('/calendars', ['appointment', a.id])} cols={[{ head: 'Customer', wide: true, cell: (a) => { const c = n.s.contacts.find((x) => x.id === a.contactId); return <b className="font-semibold">{c ? fullName(c) : ''}</b>; } }, { head: 'What', cell: (a) => a.title }, { head: 'When', cell: (a) => <span className="text-ink-muted">{dayTime(a.startTime)}</span> }, { head: 'Status', cell: (a) => <Pill tone={a.status === 'showed' ? 'green' : a.status === 'no_show' ? 'red' : a.status === 'cancelled' ? 'gray' : 'blue'}>{{ showed: 'Came', no_show: 'Didn\'t come', cancelled: 'Cancelled', confirmed: 'Confirmed', unconfirmed: 'Unconfirmed' }[a.status]}</Pill> }]} /></div>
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
