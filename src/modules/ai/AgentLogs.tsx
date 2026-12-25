/** Agent Logs: every talk an agent had, on the phone and in the chats. Each one can be read. */
import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, Check, Columns3, Eye, Plus, RefreshCw, ScrollText, X } from 'lucide-react';
import { EmptyState, Tabs } from '@/components/ui/primitives';
import { Popover } from '@/modules/dashboard/Popover';
import { useStore } from '@/store/useStore';
import { useTab } from '@/utils/useTab';
import { dayKey } from '@/data/hours';
import type { AgentSession, ID } from '@/types';
import { cx } from '@/utils';
import { nameOf } from './askRead';
import { ThumbList } from './more/AskMore';
import { convId, longId, tokensOf, useWords } from './more/Logs';
import { atHour, booked, channelName, DayChart, handed, Head, inDays, onDate, SearchBox, TD, TH, useOpen } from './parts';
import { TalkDrawer } from './TalkDrawer';

const TABS = [{ id: 'sessions', label: 'Sessions' }, { id: 'contacts', label: 'Contacts' }, { id: 'metrics', label: 'Metrics' }, { id: 'monitor', label: 'Monitor' }];
const SPANS = [{ value: '7', label: '1 week' }, { value: '30', label: '1 month' }, { value: '90', label: '3 months' }];
const COLS = ['Agent name', 'Contact name', 'AI Product', 'Channel', 'Timestamp', 'Duration', 'Messages', 'What it did', 'Agent ID', 'Conversation ID', 'Tokens', 'Action'] as const;
type Col = (typeof COLS)[number];
const product = (x: AgentSession) => (x.channel === 'call' ? 'Voice AI' : 'Conversation AI');
const chip = 'inline-flex h-7 items-center gap-1.5 rounded-full border border-line-strong bg-surface px-2.5 text-13 text-ink-strong hover:bg-surface-sunken';

/** A list under a chip, one press picks. */
function Pick({ sign, value, options, onPick, label }: { sign: ReactNode; value: string; options: { value: string; label: string }[]; onPick: (v: string) => void; label: string }) {
  const [open, setOpen] = useState(false);
  return <Popover open={open} setOpen={setOpen} align="left" width="w-52" trigger={<button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className={chip}>{sign}</button>}><div className="max-h-72 overflow-y-auto py-1">{options.map((o) => <button key={o.value} type="button" onClick={() => { onPick(o.value); setOpen(false); }} className="flex h-9 w-full items-center justify-between gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken"><span className="truncate">{o.label}</span>{o.value === value && <Check size={15} className="text-brand" />}</button>)}</div></Popover>;
}

export function AgentLogs() {
  const s = useStore(), [params] = useSearchParams(), go = useOpen(), [tab, setTab] = useTab('Agent Logs', TABS), [q, setQ] = useState(''), [days, setDays] = useState('30'), [down, setDown] = useState(true), [agent, setAgent] = useState(''), [kind, setKind] = useState(''), [channel, setChannel] = useState(''), [who, setWho] = useState('');
  const [open, setOpen] = useState<ID | null>(params.get('open')), [adding, setAdding] = useState(false), [cols, setCols] = useState<Col[]>(COLS.filter((c) => !/ID|Tokens/.test(c))), [picking, setPicking] = useState(false), [page, setPage] = useState(1), [size, setSize] = useState(10), [turn, setTurn] = useState(0);
  const all = [...s.chatAgents, ...s.voiceAgents], agentName = (x: AgentSession) => all.find((a) => a.id === x.agentId)?.name ?? 'Removed agent', last = s.sessions.find((x) => x.id === open);
  const more2 = useWords(inDays(s.sessions, Number(days)).filter((x) => (!who || x.contactId === who) && (!agent || x.agentId === agent) && (!kind || product(x) === kind) && (!channel || x.channel === channel) && `${nameOf(s, x.contactId)} ${agentName(x)} ${x.did.join(' ')} ${channelName(x.channel)} ${longId(x.agentId)} ${convId(x)}`.toLowerCase().includes(q.toLowerCase()))), l = more2.l.sort((a, b) => (+new Date(b.at) - +new Date(a.at)) * (down ? 1 : -1));
  const people = Array.from(new Set(l.map((x) => x.contactId))).map((id) => ({ id, mine: l.filter((x) => x.contactId === id) }));
  const many = tab === 'contacts' ? people.length : l.length, pages = Math.max(1, Math.ceil(many / size)), at = Math.min(page, pages), from = (at - 1) * size, has = (c: Col) => cols.includes(c), step = 'h-8 rounded border border-line px-2.5 text-13 font-medium text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle disabled:hover:bg-transparent';
  const reset = (f: () => void) => () => { f(); setPage(1); };
  /** What can be added, and what each one offers. */
  const more = [{ id: 'Agent name', now: agent, set: setAgent, of: all.map((a) => ({ value: a.id, label: a.name })) }, { id: 'AI Product', now: kind, set: setKind, of: ['Voice AI', 'Conversation AI'].map((v) => ({ value: v, label: v })) }, { id: 'Channel', now: channel, set: setChannel, of: Array.from(new Set(s.sessions.map((x) => x.channel))).map((v) => ({ value: v, label: channelName(v) })) }, { id: 'Agent ID', now: agent && '', set: setAgent, of: all.map((a) => ({ value: a.id, label: longId(a.id) })) }, { id: 'Contact name', now: who, set: setWho, of: Array.from(new Set(s.sessions.map((x) => x.contactId))).map((v) => ({ value: v, label: nameOf(s, v) })).sort((a, b) => a.label.localeCompare(b.label)) }];
  const monitor = [{ name: 'Answered by itself', n: l.filter((x) => !handed(x)).length }, { name: 'Handed to a person', n: l.filter((x) => handed(x)).length }, { name: 'Booked an appointment', n: l.filter((x) => booked(x)).length }];
  const cell: Record<Col, (x: AgentSession) => ReactNode> = {
    'Agent name': (x) => <td className={TD}><span title={agentName(x)} className="block max-w-[150px] truncate lg:max-w-[230px]">{agentName(x)}</span></td>,
    'Contact name': (x) => <td className={cx(TD, 'whitespace-nowrap font-medium text-brand-link')}>{nameOf(s, x.contactId)}</td>,
    'AI Product': (x) => <td className={cx(TD, 'whitespace-nowrap')}>{product(x)}</td>,
    Channel: (x) => <td className={cx(TD, 'whitespace-nowrap')}>{channelName(x.channel)}</td>,
    Timestamp: (x) => <td className={cx(TD, 'whitespace-nowrap')}>{onDate(x.at)}, {atHour(x.at)}</td>,
    Duration: (x) => <td className={cx(TD, 'hidden whitespace-nowrap lg:table-cell')}>{x.minutes} min</td>,
    Messages: (x) => <td className={TD}>{x.messages}</td>,
    'What it did': (x) => <td className={TD}><span title={x.did.join(', ') || 'Answered'} className="block max-w-[180px] truncate lg:max-w-[260px] 2xl:max-w-[420px]">{x.did.join(', ') || 'Answered'}</span></td>,
    'Agent ID': (x) => <td className={cx(TD, 'whitespace-nowrap text-13 text-ink-gray')}>{longId(x.agentId)}</td>,
    'Conversation ID': (x) => <td className={cx(TD, 'whitespace-nowrap text-13 text-ink-gray')}>{convId(x)}</td>,
    Tokens: (x) => <td className={cx(TD, 'tabular-nums')}>{tokensOf(x).toLocaleString('en-US')}</td>,
    Action: (x) => <td className={TD}><button type="button" aria-label={`Read the talk with ${nameOf(s, x.contactId)}`} title="Read it" className="grid h-8 w-8 place-items-center rounded text-ink-muted hover:bg-line"><Eye size={16} /></button></td>,
  };
  return (
    <div data-tour="logs.page" className="px-6 pb-10 pt-6">
      <Head title="Agent Logs" line="View and manage agent activity logs." />
      <Tabs tabs={TABS} active={tab} onChange={(t) => { setTab(t); setPage(1); }} className="mt-[18px] !gap-5 [&>button]:!font-medium" />
      <div className="my-3.5 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setDown(!down)} title={down ? 'Newest first' : 'Oldest first'} className={cx(chip, 'border-transparent bg-surface-behind')}>{down ? <ArrowDown size={14} /> : <ArrowUp size={14} />}Timestamp</button><span aria-hidden className="h-4 w-px bg-line" />
        <Pick label="How far back" value={days} options={SPANS} onPick={(v) => reset(() => setDays(v))()} sign={<>Timestamp <b className="font-medium text-ink">{SPANS.find((x) => x.value === days)?.label}</b></>} />
        {more.filter((f) => f.now).map((f) => <span key={f.id} className={chip}>{f.id} <b className="font-medium text-ink">{f.of.find((o) => o.value === f.now)?.label}</b><button type="button" aria-label={`Take out the filter ${f.id}`} onClick={reset(() => f.set(''))} className="-mr-1 grid h-5 w-5 place-items-center rounded-full text-ink-gray hover:bg-line"><X size={12} /></button></span>)}{more2.chips}
        <Popover open={adding} setOpen={setAdding} align="left" width="w-60" trigger={<button type="button" aria-expanded={adding} onClick={() => setAdding(!adding)} className={chip}><Plus size={14} />Add Filter</button>}><div className="max-h-80 overflow-y-auto py-1.5">{more2.inputs}{more.map((f) => <div key={f.id}><p className="px-3 pb-1 pt-2 text-xs font-medium text-ink-gray">{f.id}</p>{f.of.map((o) => <button key={o.value} type="button" onClick={() => { f.set(o.value); setAdding(false); setPage(1); }} className="flex h-8 w-full items-center justify-between gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken"><span className="truncate">{o.label}</span>{f.now === o.value && <Check size={15} className="text-brand" />}</button>)}</div>)}</div></Popover>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button type="button" aria-label="Load again" title="Load again" onClick={() => setTurn(turn + 1)} className="grid h-9 w-9 place-items-center rounded border border-line-strong text-ink-muted hover:bg-surface-sunken"><RefreshCw key={turn} size={16} className={turn ? 'animate-[spin_.6s_linear_1]' : undefined} /></button>
          {tab === 'sessions' && <Popover open={picking} setOpen={setPicking} width="w-56" trigger={<button type="button" aria-expanded={picking} onClick={() => setPicking(!picking)} className="flex h-9 items-center gap-2 rounded border border-line-strong px-3 text-sm font-medium text-ink-strong hover:bg-surface-sunken"><Columns3 size={16} />{cols.length}/{COLS.length} Columns</button>}><div className="py-1.5">{COLS.map((c) => <label key={c} className="flex h-9 cursor-pointer items-center gap-2.5 px-3 text-sm text-ink-strong hover:bg-surface-sunken"><input type="checkbox" className="tick" checked={has(c)} disabled={has(c) && cols.length === 1} onChange={() => setCols(COLS.filter((x) => (x === c ? !has(c) : has(x))))} />{c}</label>)}</div></Popover>}
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} label="Search logs" className="w-56" />
        </div>
      </div>
      {tab === 'metrics' ? (
        <div className="space-y-4"><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[['Talks', l.length], ['Messages', l.reduce((t, x) => t + x.messages, 0)], ['Appointments booked', l.reduce((t, x) => t + booked(x), 0)], ['Handed to a person', l.reduce((t, x) => t + handed(x), 0)]].map(([a, b]) => <div key={a} className="rounded-lg border border-line p-4 shadow-card"><p className="text-sm font-medium text-ink-muted">{a}</p><p className="mt-1.5 text-[26px] font-medium leading-8 text-ink">{b}</p></div>)}</div><DayChart title="Talks" days={Number(days)} unit="talks" count={(d) => l.filter((x) => dayKey(x.at) === d).length} /></div>
      ) : tab === 'monitor' ? (
        <div className="space-y-4"><div className="grid gap-4 md:grid-cols-3">{monitor.map((m) => <div key={m.name} className="rounded-lg border border-line p-4 shadow-card"><p className="text-sm font-medium text-ink-muted">{m.name}</p><p className="mt-1.5 text-[26px] font-medium leading-8 text-ink">{l.length ? Math.round((m.n / l.length) * 100) : 0}%</p><p className="text-13 text-ink-gray">{m.n} of {l.length} talks</p></div>)}</div>
          <div className="overflow-x-auto rounded-lg border border-line"><table className="w-full"><thead><tr>{['Agent name', 'AI Product', 'Talks', 'By itself', 'Handed over', 'Last talk'].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead><tbody>{all.map((a) => { const mine = l.filter((x) => x.agentId === a.id), off = mine.filter((x) => handed(x)).length, newest = [...mine].sort((x, y) => +new Date(y.at) - +new Date(x.at))[0]; return <tr key={a.id} data-id={a.id} onClick={() => { setAgent(a.id); setTab('sessions'); setPage(1); }} className="cursor-pointer hover:bg-surface-sunken"><td className={cx(TD, 'font-medium text-brand-link')}>{a.name}</td><td className={TD}>{s.voiceAgents.some((v) => v.id === a.id) ? 'Voice AI' : 'Conversation AI'}</td><td className={TD}>{mine.length}</td><td className={TD}>{mine.length - off}</td><td className={TD}>{off}</td><td className={cx(TD, 'whitespace-nowrap')}>{newest ? `${onDate(newest.at)}, ${atHour(newest.at)}` : 'None yet'}</td></tr>; })}</tbody></table></div><ThumbList /></div>
      ) : (<>
        <div className="overflow-x-auto rounded-lg border border-line"><table className="w-full" data-tour="logs.table">
          <thead><tr>{(tab === 'contacts' ? ['Contact name', 'Talks', 'Messages', 'What came out', 'Last one'] : cols).map((h) => <th key={h} className={cx(TH, h === 'Duration' && 'hidden lg:table-cell')}>{h}</th>)}</tr></thead>
          <tbody>
            {tab === 'contacts' ? people.slice(from, from + size).map((p) => <tr key={p.id} data-id={p.id} onClick={() => go({ path: '/contacts', focus: ['contact', p.id] })} className="cursor-pointer hover:bg-surface-sunken"><td className={cx(TD, 'font-medium text-brand-link')}>{nameOf(s, p.id)}</td><td className={TD}>{p.mine.length}</td><td className={TD}>{p.mine.reduce((t, x) => t + x.messages, 0)}</td><td className={TD}>{Array.from(new Set(p.mine.flatMap((x) => x.did))).join(', ') || 'Answered'}</td><td className={cx(TD, 'whitespace-nowrap')}>{onDate(p.mine[0].at)}, {atHour(p.mine[0].at)}</td></tr>)
              : l.slice(from, from + size).map((x) => <tr key={x.id} data-id={x.id} onClick={() => setOpen(x.id)} className="cursor-pointer hover:bg-surface-sunken">{cols.map((c) => <Cell key={c}>{cell[c](x)}</Cell>)}</tr>)}
            {!l.length && <tr><td colSpan={9}><EmptyState icon={<ScrollText />} title="No logs yet" body={q || agent || kind || channel ? 'Nothing fits this search.' : 'Agent logs will appear here when activity occurs.'} /></td></tr>}
          </tbody>
        </table></div>
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2.5 text-13 text-ink-strong"><span className="mr-auto text-ink-muted">{many ? `${from + 1}-${Math.min(from + size, many)}` : '0-0'} of {many}</span><span>Rows per page</span><select aria-label="Rows per page" value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }} className="h-8 rounded border border-line-strong bg-surface px-1.5 text-sm">{[10, 20, 50].map((n) => <option key={n}>{n}</option>)}</select><button type="button" className={step} disabled={at <= 1} onClick={() => setPage(at - 1)}>Previous</button><span className="grid h-8 min-w-8 place-items-center rounded border border-brand px-2 font-medium text-brand-link">{at}</span><button type="button" className={step} disabled={at >= pages} onClick={() => setPage(at + 1)}>Next</button></div>
      </>)}
      {last && <TalkDrawer key={last.id} session={last} onClose={() => setOpen(null)} />}
    </div>
  );
}
const Cell = ({ children }: { children: ReactNode }) => <>{children}</>;
