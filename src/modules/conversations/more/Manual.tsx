/** Conversations, "Manual actions": the calls and texts of today in one list. "Let's Start" goes through them one customer at a time. */
import { useState } from 'react';
import { ListChecks, MessageSquareText, PhoneCall, Play, X } from 'lucide-react';
import type { ID } from '@/types';
import type { Turn } from '@/data/more/people';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { usePref } from '@/modules/settings/usePref';
import { useGo } from '@/components/shell/useGo';
import { cx } from '@/utils';
import { day, Drawer, Field, INPUT, Pill, say, Table } from '../../office/kit';
import { Round } from './Round';
import { addTurn, done, keep, nowIn, send, skip, start, stop, turnsOf, useRound, WAY, whoIs } from './turns';

const STATE = { waiting: ['Pending', 'orange'], done: ['Done', 'green'], skipped: ['Skipped', 'gray'] } as const;
export function Manual() {
  const s = useStore(), go = useGo(), r = useRound(), [flow, setFlow] = usePref('manual.flow', ''), [who, setWho] = usePref('manual.who', ''), [ticked, setTicked] = useState<ID[]>([]), [adding, setAdding] = useState<{ who: string; way: Turn['way']; why: string } | null>(null), [give, setGive] = useState<ID[] | null>(null);
  const all = turnsOf(s), rows = all.filter((t) => (!flow || t.from === flow) && (!who || t.by === who)), open = rows.filter((t) => t.state === 'waiting' && +new Date(t.at) <= Date.now() + 864e5 / 2), on = ticked.filter((id) => rows.some((t) => t.id === id && t.state === 'waiting')), chosen = rows.filter((t) => on.includes(t.id)), flows = [...new Set(all.map((t) => t.from))], staff = s.users.filter((u) => u.status !== 'disabled');
  const begin = (l: Turn[]) => { setTicked([]); start(l); }, half = cx(INPUT, '!w-auto max-w-[220px]');
  const table = <Table step={20} rows={rows} onRow={(t) => (t.state === 'waiting' ? begin([t]) : go('/conversations', ['conversation', t.contactId]))} empty={all.length ? 'Nothing with these filters.' : 'Nobody has to be called today.'}
    cols={[
      { head: 'Contacts', wide: true, cell: (t) => <span className="flex items-center gap-2.5"><input type="checkbox" className="tick" aria-label={`Choose ${whoIs(s, t)}`} disabled={t.state !== 'waiting'} checked={on.includes(t.id)} onClick={(e) => e.stopPropagation()} onChange={() => setTicked(on.includes(t.id) ? on.filter((x) => x !== t.id) : [...on, t.id])} /><Avatar name={whoIs(s, t)} size="xs" /><span className="min-w-0"><b className="block truncate font-medium text-ink">{whoIs(s, t)}</b><span className="block max-w-[340px] truncate text-13 text-ink-gray" title={t.note ?? t.why}>{t.note ?? t.why}</span></span></span> },
      { head: 'Workflow', hide: 'md', cell: (t) => <span className="block max-w-[190px] truncate">{t.from}</span> }, { head: 'Assigned To', hide: 'sm', cell: (t) => s.users.find((u) => u.id === t.by)?.name ?? 'Nobody' },
      { head: 'Type', cell: (t) => <span className="flex items-center gap-1.5">{t.way === 'call' ? <PhoneCall size={15} className="text-good" /> : <MessageSquareText size={15} className="text-ai" />}{WAY[t.way]}</span> },
      { head: 'Status', cell: (t) => <Pill tone={STATE[t.state][1]}>{t.state === 'done' ? t.came ?? 'Done' : STATE[t.state][0]}</Pill> }, { head: 'Date Added', hide: 'lg', cell: (t) => (+new Date(t.at) > Date.now() ? `For ${day(t.at)}` : day(t.at)) },
    ]}
    menu={(t) => (t.state === 'waiting' ? [{ label: t.way === 'call' ? 'Call now' : 'Open the text', run: () => begin([t]) }, { label: 'Give to', run: () => setGive([t.id]) }, { label: 'It\'s done', run: () => { done(t, t.way === 'call' ? 'Talked to them' : 'Done'); say('Done'); } }, { label: 'Skip', run: () => { skip(t); } }] : [{ label: 'Open the talk', run: () => go('/conversations', ['conversation', t.contactId]) }])} />;
  return (
    <div data-tour="manual.page" className="flex h-full min-h-0 bg-surface">
      <div className="min-w-0 flex-1 overflow-y-auto p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2.5"><div className="mr-auto"><h1 className="text-lg font-semibold text-ink">Manual actions</h1><p className="text-13 text-ink-gray">{open.length ? `${open.length} to call or to write to today. One after the other is the fastest way.` : 'Everybody is called and answered.'}</p></div>
          <select aria-label="Select Workflow" value={flow} onChange={(e) => setFlow(e.target.value)} className={half}><option value="">All workflows</option>{flows.map((x) => <option key={x}>{x}</option>)}</select>
          <select aria-label="Select Assignee" value={who} onChange={(e) => setWho(e.target.value)} className={half}><option value="">Everybody</option>{staff.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
          <Button variant="secondary" onClick={() => setAdding({ who: '', way: 'call', why: '' })}>Add</Button><Button data-tour="manual.start" disabled={!open.length} onClick={() => begin(chosen.length ? chosen : open)}><Play size={15} />Let's Start{chosen.length ? ` (${chosen.length})` : ''}</Button></div>
        <div className="mb-3 flex flex-wrap items-center gap-3 text-sm"><label className="flex items-center gap-2 text-ink-strong"><input type="checkbox" className="tick" checked={open.length > 0 && on.length >= open.length} onChange={(e) => setTicked(e.target.checked ? open.map((t) => t.id) : [])} />Select all</label>
          {on.length > 0 && <><span className="font-medium text-brand">{on.length} chosen</span><Button size="xs" variant="secondary" onClick={() => setGive(on)}>Give to</Button>{chosen.some((t) => t.way !== 'call' && t.words) && <Button size="xs" variant="secondary" onClick={() => { const l = chosen.filter((t) => t.way !== 'call' && t.words); l.forEach((t) => send(t, t.words!)); setTicked([]); say(`${l.length} sent`); }}>Send the texts</Button>}<Button size="xs" variant="secondary" onClick={() => { chosen.forEach(skip); setTicked([]); say(`${chosen.length} skipped`); }}>Skip</Button></>}</div>
        {table}
      </div>
      {r.on && <aside aria-label="One after the other" className="animate-in w-[400px] shrink-0 overflow-y-auto border-l border-line bg-surface p-5 max-[900px]:absolute max-[900px]:inset-0 max-[900px]:z-20 max-[900px]:w-full"><p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink"><ListChecks size={17} />{nowIn(s, r) ? 'One after the other' : 'Done'}<button type="button" aria-label="Stop" onClick={stop} className="ml-auto grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={17} /></button></p><Round />{!nowIn(s, r) && <Button className="w-full" variant="secondary" onClick={stop}>Back to the list</Button>}</aside>}
      {give && <Drawer open width={420} onClose={() => setGive(null)} title="Who does it?"><div className="space-y-1.5">{staff.map((u) => <button key={u.id} type="button" onClick={() => { rows.filter((t) => give.includes(t.id)).forEach((t) => keep(t, { by: u.id })); setGive(null); setTicked([]); say(`${u.name} has ${give.length === 1 ? 'it' : 'them'}`); }} className="flex h-11 w-full items-center gap-2.5 rounded-lg border border-line px-3 text-left text-sm font-medium text-ink hover:border-line-strong"><Avatar name={u.name} size="xs" />{u.name}</button>)}</div></Drawer>}
      {adding && <Drawer open width={420} onClose={() => setAdding(null)} title="Somebody to call or write to" foot={<><Button variant="secondary" onClick={() => setAdding(null)}>Cancel</Button><Button disabled={!adding.who} onClick={() => { const c = s.contacts.find((x) => x.id === adding.who)!; addTurn(c, { way: adding.way, why: adding.why.trim() || (adding.way === 'call' ? 'Call back' : 'Write to them') }); setAdding(null); say('It stands on the list'); }}>Add</Button></>}>
        <div className="space-y-4"><Field label="Who"><select aria-label="Who" value={adding.who} onChange={(e) => setAdding({ ...adding, who: e.target.value })} className={INPUT}><option value="">Pick somebody</option>{[...s.contacts].filter((c) => !c.dnd).sort((a, b) => a.lastName.localeCompare(b.lastName)).map((c) => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}</select></Field><Field label="How"><select aria-label="How" value={adding.way} onChange={(e) => setAdding({ ...adding, way: e.target.value as Turn['way'] })} className={INPUT}>{Object.entries(WAY).map(([k, w]) => <option key={k} value={k}>{w}</option>)}</select></Field><Field label="Why"><input value={adding.why} onChange={(e) => setAdding({ ...adding, why: e.target.value })} className={INPUT} placeholder="Call back about the price" /></Field></div></Drawer>}
    </div>
  );
}
