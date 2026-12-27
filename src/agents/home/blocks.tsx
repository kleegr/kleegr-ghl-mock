/** How each of the first pages is drawn (ways.ts). Every block is a section with a name, so that a scene can bring one after the other (acts/build/up.ts, demo/overview.ts), and a press on anything opens where it really stands. */
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { ChannelMark } from '@/modules/ai/parts';
import { FieldMap } from '@/modules/field/map/FieldMap';
import type { Card, Cell, Group, Tag } from '@/data/industries/kit';
import type { Channel } from '@/types';
import { cx, initials, money } from '@/utils';
import { shortDay, until, type Num, type What } from './read';

type Opens = (id: string) => void; const DAY = 864e5;
const Box = ({ name, kind, className, children }: { name: string; kind: string; className?: string; children: ReactNode }) => <section data-widget={kind} aria-label={name} className={cx('hm-box', className)}>{children}</section>;
const Pill = ({ tag }: { tag?: Tag }) => (tag ? <span className="hm-pill" data-tone={tag[1]}>{tag[0]}</span> : null);
const two = (n: string) => initials(...(n.split(/\s+/).filter((_, i, l) => i === 0 || i === l.length - 1) as [string, string?]));

export function Nums({ list, go }: { list: Num[]; go: (to: string) => void }) {
  return <div className="hm-nums" data-n={list.length}>{list.map((n) => <Box key={n.name} kind="metric" name={n.name} className="hm-num"><button onClick={() => go(n.to)}><span>{n.name}</span><p className="text-[30px]" data-bad={n.bad || undefined}>{n.value}</p>{n.under && <small>{n.under}</small>}</button></Box>)}</div>;
}
/** One thing with everything on it that counts: a ticket. `steps`: how far it is, a dot for each. */
function Ticket({ c, opens }: { c: Card; opens: Opens }) {
  const l = c.dots ?? [], [a, b] = c.done ?? [0, 0];
  return <button className="hm-ticket" data-id={c.id} data-bad={c.bad || c.tag?.[1] === 'bad' || undefined} onClick={() => opens(c.id)}>
    {c.at && <span className="hm-at"><b>{c.at}</b>{c.atUnder && <i>{c.atUnder}</i>}</span>}<b className="hm-t">{c.title}</b>{c.under && <span className="hm-u">{c.under}</span>}
    {l.length > 0 && <span className="hm-dots">{l.map((d, i) => <i key={i} data-tone={d[1]} title={d[0]} />)}</span>}{!!b && <span className="hm-bar"><i style={{ width: `${(a / b) * 100}%` }} /></span>}
    {(c.tag || c.sum) && <span className="hm-end"><Pill tag={c.tag} />{c.sum && <b>{c.sum}</b>}</span>}</button>;
}
const Few = ({ g, n = 3, opens }: { g?: Group; n?: number; opens: Opens }) => (g?.cards.length ? <Box kind="more" name={g.title} className="hm-few"><h2>{g.title}<i>{g.cards.length}</i></h2><div style={{ gridTemplateColumns: `repeat(${Math.min(n, g.cards.length)},minmax(0,1fr))` }}>{g.cards.slice(0, n).map((c) => <Ticket key={c.id} c={{ ...c, dots: undefined }} opens={opens} />)}</div></Box> : null);

export function Block({ d, opens }: { d: What; opens: Opens }) {
  switch (d.way) {
    case 'road': return <>
      <Box kind="map" name="The map" className="hm-map"><FieldMap tour="home.map" air={90} className="h-full" pins={d.men.flatMap((m) => m.stops.map((s) => ({ id: s.id, spot: s.spot, color: m.user.avatarColor, name: s.name, label: s.label })))} ways={d.men.map((m) => ({ id: m.user.id, color: m.user.avatarColor, spots: [...(m.user.home ? [m.user.home] : []), ...m.stops.map((s) => s.spot)] }))} homes={d.men.flatMap((m) => (m.user.home ? [{ spot: m.user.home, color: m.user.avatarColor, name: m.user.name }] : []))} onPin={() => opens('/calendars')} /><span className="hm-day">{d.day}</span></Box>
      <div className="hm-men" style={{ gridTemplateColumns: `repeat(${d.men.length},minmax(0,1fr))` }}>{d.men.map((m) => <Box key={m.user.id} kind="man" name={m.user.name}><h2><i style={{ background: m.user.avatarColor }}>{two(m.user.name)}</i>{m.user.name.split(' ')[0]}</h2>{m.stops.slice(0, 3).map((s) => <button key={s.id} data-id={s.id} onClick={() => opens('/calendars')}><b>{s.at}</b><span>{s.name}</span><small>{s.what}</small></button>)}{m.stops.length > 3 && <em>and {m.stops.length - 3} more</em>}</Box>)}</div></>;
    case 'bars': {
      const w = d.to - d.from, at = (t: number) => Math.max(0, Math.min(100, ((t - d.from) / w) * 100)), t0 = new Date().setHours(0, 0, 0, 0), marks: number[] = []; for (let t = d.steps === 7 ? t0 - Math.floor((t0 - d.from) / (7 * DAY)) * 7 * DAY : d.from; t < d.to; t += (d.steps === 7 ? 7 : Math.max(1, Math.round(w / DAY / 7))) * DAY) marks.push(t);
      return <Box kind="bars" name="Day by day" className="hm-bars" ><div className="hm-line" aria-hidden><span />{<div>{marks.map((t) => <i key={t} style={{ left: `${at(t)}%` }} data-now={until(t) === 0 || undefined}>{until(t) === 0 ? 'Today' : at(t) > 5 && at(t) < 97 ? shortDay(t) : ''}</i>)}</div>}</div>
        <div className="hm-tracks">{d.tracks.map((k) => <div key={k.name} className="hm-track"><button onClick={() => opens(k.runs[0].id)}><b>{k.name}</b><small>{k.under}</small></button><div>{marks.map((t) => <u key={t} style={{ left: `${at(t)}%` }} data-now={until(t) === 0 || undefined} />)}{k.runs.map((r) => <button key={r.id} data-id={r.id} className="hm-run" data-late={r.late || undefined} style={{ left: `${at(r.from)}%`, width: `${Math.max(9, at(r.to + DAY) - at(r.from))}%` } as CSSProperties} onClick={() => opens(r.id)}><i style={{ width: `${r.done * 100}%` }} /><span>{r.done >= 1 ? <Check size={15} /> : `${Math.round(r.done * 100)}%`}</span></button>)}</div></div>)}</div></Box>;
    }
    case 'doors': return <div className="hm-blocks" data-n={d.blocks.length}>{d.blocks.map((b) => <Box key={b.name} kind="doors" name={b.name}><h2>{b.name}<i>{b.under}</i></h2><div>{b.doors.map((x) => <button key={x.id} data-id={x.id} className="hm-door" data-tone={x.tone} onClick={() => opens(x.id)}><b>{x.name}</b><span>{x.who || (x.tone === 'open' ? '' : x.sum)}</span>{x.tone !== 'good' && <small>{x.words}</small>}</button>)}</div></Box>)}</div>;
    case 'hours': case 'rooms': case 'weeks': case 'checks': case 'shelf': return <><Table d={d} opens={opens} />{(d.way === 'shelf' || (d.way === 'rooms' ? d.grid.rows.length < 5 : d.grid.rows.length < 6 && !d.lies)) && <Few g={d.more} opens={opens} />}</>;
    case 'due': return <Box kind="due" name="What comes next" className="hm-due">{d.cards.map((c) => { const n = /(\d+) days/.exec(c.atUnder ?? '')?.[1], late = /late/.test(c.atUnder ?? ''); return <button key={c.id} data-id={c.id} onClick={() => opens(c.id)} data-late={late || undefined}><span className="hm-big">{n ? <><b>{n}</b><i>{late ? 'days late' : 'days'}</i></> : <><b className="hm-word">{c.at}</b><i>{c.atUnder}</i></>}</span><span className="hm-what"><b>{c.title}</b><small>{c.under}</small></span><span className="hm-end">{c.sum && <b>{c.sum}</b>}<Pill tag={c.tag} /></span></button>; })}</Box>;
    case 'seats': return <Box kind="seats" name="Who goes" className="hm-seats">{d.seats.map((s) => <button key={s.id} data-id={s.id} onClick={() => opens(s.id)}><span className="hm-when"><b>{s.day}</b><small>{s.hours}</small></span><span className="hm-what"><b>{s.title}</b><small>{s.under}</small></span><span className="hm-chairs">{Array.from({ length: Math.min(8, s.asks) }, (_, i) => <i key={i} data-open={i >= s.has || undefined}>{i < s.has ? (s.names[i] ? two(s.names[i]) : <Check size={16} strokeWidth={3} />) : ''}</i>)}</span><span className="hm-pill" data-tone={s.has >= s.asks ? 'good' : 'bad'}>{s.asks === 1 ? (s.has ? 'Covered' : 'Nobody yet') : s.has >= s.asks ? 'All set' : `${s.asks - s.has} missing`}</span></button>)}</Box>;
    case 'shop': { const top = Math.max(1, ...d.days.map((x) => x.sum));
      return <><Box kind="sales" name="Seven days" className="hm-sales"><button onClick={() => opens('/payments?tab=invoices')}><span>Came in, seven days</span><p className="text-[32px]">{money(Math.round(d.sum))}</p><div>{d.days.map((x) => <i key={x.name} data-now={x.name === 'Today' || undefined}><em>{x.sum ? money(Math.round(x.sum)) : ''}</em><b style={{ height: `${Math.max(2, (x.sum / top) * 100)}%` }} /><small>{x.name}</small></i>)}</div></button></Box>
        <div className="hm-duo">{d.goods.length > 0 && <Box kind="goods" name="What\u2019s left" className="hm-goods"><h2>What&rsquo;s left</h2>{d.goods.map((g) => <div key={g.name} data-low={g.low || undefined}><span>{g.name}</span><b>{g.left}</b><i><u style={{ width: `${Math.max(3, g.of * 100)}%` }} /></i></div>)}</Box>}{d.groups.slice(0, d.goods.length ? 1 : 2).map((g) => <Box key={g.title} kind="more" name={g.title} className="hm-stack"><h2>{g.title}<i>{g.cards.length}</i></h2>{g.cards.slice(0, 3).map((c) => <Ticket key={c.id} c={{ ...c, dots: undefined }} opens={opens} />)}</Box>)}</div></>; }
    case 'tickets': return <div className="hm-lanes" style={{ gridTemplateColumns: `repeat(${d.groups.length},minmax(0,1fr))` }}>{d.groups.map((g) => <Box key={g.title} kind="lane" name={g.title}><h2>{g.title}<i>{g.cards.length}</i></h2>{g.cards.slice(0, 4).map((c) => <Ticket key={c.id} c={c} opens={opens} />)}</Box>)}</div>;
    case 'homes': return <div className="hm-homes">{d.homes.map((h) => <Box key={h.id} kind="home" name={h.title}><button data-id={h.id} onClick={() => opens(h.id)}><span className="hm-pill" data-tone={h.tone}>{h.tag}</span><p className="text-[28px]">{h.price}</p><b>{h.title}</b><small>{h.under}</small></button></Box>)}</div>;
    case 'talks': return <Box kind="talks" name="Who waits" className="hm-talks">{d.talks.map((t) => <button key={t.id} data-id={t.id} onClick={() => opens(t.id)} data-waits={t.waits || undefined}><ChannelMark channel={t.channel as Channel} size={42} /><span className="hm-what"><b>{t.name}</b><small>{t.words}</small></span><span className="hm-end"><i>{t.at}</i>{t.waits && <span className="hm-pill" data-tone="blue">Waits</span>}</span></button>)}</Box>;
  }
}
/** Names or hours at the left, and what's there. A cell can go over several. Every cell has its place, because a table with the hours on top is turned here: hours always go down. */
function Table({ d, opens }: { d: Extract<What, { way: 'hours' | 'weeks' | 'rooms' | 'checks' | 'shelf' }>; opens: Opens }) {
  const g = d.grid, bare = d.way === 'shelf', turn = !!d.lies, days = d.way === 'hours' && !turn && g.cols.some(([a, b]) => /\d/.test(`${a} ${b ?? ''}`)); let y = 0, was = '';
  const heads: { a: string; b?: string }[] = turn ? g.rows.map((r) => ({ a: r.title, b: r.under })) : g.cols.map(([a, b]) => ({ a, b })), sides: { id: string; a: string; b?: string; y: number; head?: string }[] = [], put: { c: Cell; x: number; y: number; w: number; h: number }[] = [];
  if (turn) g.cols.slice(0, 9).forEach(([a, b], i) => sides.push({ id: `c${i}`, a: `${a} ${b ?? ''}`.trim(), y: i }));
  g.rows.forEach((r, ri) => {
    const head = d.way === 'rooms' && r.group && r.group !== was ? r.group.replace(/, up to 0$/, '') : undefined; if (r.group) was = r.group; if (head) y++; if (!turn) sides.push({ id: r.id, a: r.title, b: r.under, y, head });
    let at = 0; const most = turn ? Math.min(9, g.cols.length) : g.cols.length; for (const c of r.cells) { if (at >= most) break; const span = Math.min(c.span ?? 1, most - at); put.push(turn ? { c, x: ri, y: at, w: 1, h: span } : { c, x: at, y, w: span, h: 1 }); at += span; } y++;
  });
  return <Box kind="table" name={d.head ?? 'The table'} className={`hm-table hm-${d.way}`}><div className="hm-grid" style={{ gridTemplateColumns: `${bare ? '0' : d.way === 'hours' ? '78px' : d.way === 'weeks' ? '156px' : '118px'} repeat(${heads.length},minmax(0,1fr))` }}>
    {!bare && <><span className="hm-head hm-corner" style={{ gridArea: '1/1' }}>{d.way === 'hours' && !days ? d.head?.split(',')[0] : ''}</span>{heads.map((h, i) => <span key={i} className="hm-head" style={{ gridArea: `1/${i + 2}` }}>{d.way === 'hours' && !days && <i>{h.a.replace(/^Dr\. /, '')[0]}{turn && /\d/.exec(h.a)?.[0]}</i>}<b>{h.a}</b>{h.b && !/invalid/i.test(h.b) && <small>{h.b}</small>}</span>)}</>}
    {sides.map((r) => <Fragment key={r.id}>{r.head && <h2 className="hm-room" style={{ gridArea: `${r.y + 1}/1/auto/-1` }}>{r.head}</h2>}<span className="hm-row" style={{ gridArea: `${r.y + 2}/1` }}>{!bare && <><b>{r.a}</b>{r.b && d.way !== 'hours' && <small>{r.b}</small>}</>}</span></Fragment>)}
    {put.map(({ c, x, y: y0, w, h }, i) => { const has = !!(c.words || c.under); return <button key={i} disabled={!c.id || c.id.startsWith('free')} data-id={c.id} className="hm-cell" data-tone={c.tone ?? 'none'} data-has={has ? '' : undefined} data-long={w > 1 || undefined} style={{ gridArea: `${y0 + 2}/${x + 2}/span ${h}/span ${w}` }} onClick={() => c.id && opens(c.id)}>{has && (d.way === 'checks' && c.tone === 'good' && /^(?:signed|yes|done|paid|closed|all)$/i.test(c.words ?? '') ? <Check size={22} strokeWidth={3} /> : <><b>{c.words}</b>{c.under && <small>{d.way === 'rooms' ? c.under.replace(/^(\d+), .*/, '$1 people') : c.under}</small>}</>)}</button>; })}
  </div></Box>;
}
