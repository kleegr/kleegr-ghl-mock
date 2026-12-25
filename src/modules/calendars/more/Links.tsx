/** Calendars > Connections: his other calendar and where a video talk happens. What stands over there closes the hour here. */
import { useState } from 'react';
import { CalendarDays, History, Plus, Video } from 'lucide-react';
import type { CalendarLink, LinkWith } from '@/data/more/book';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { broughtBy, dropLink, LINKS, linkUp, setLink } from '@/store/plans';
import { rulesOf } from '@/store/fieldRules';
import { Button } from '@/components/ui/primitives';
import { Google } from '../../field/settings/Google';
import { Parts } from '../../marketing/more/bits';
import { Box, dayTime, Dots, Drawer, Field, Head, INPUT, Pill, say, Switch } from '../../office/kit';
import { cx } from '@/utils';

const TABS = [['calendar', 'Calendars'], ['video', 'Video conferencing'], ['google', 'Google organic booking']] as const;
/** The first letter in the color one knows it by. */
export const LinkMark = ({ w, size = 40 }: { w: LinkWith; size?: number }) => { const c = { google: '#1a73e8', outlook: '#0f6cbd', icloud: '#3395ff', zoom: '#0b5cff', meet: '#00832d', teams: '#5558af' }[w], I = LINKS[w].video ? Video : CalendarDays; return <span className="grid shrink-0 place-items-center rounded-xl" style={{ width: size, height: size, background: `${c}18`, color: c }}><I size={Math.round(size * 0.5)} /></span>; };

export function Connections() {
  const s = useStore(), [at, setAt] = useState<(typeof TABS)[number][0]>('calendar'), [who, setWho] = useState<ID | ''>(''), [log, setLog] = useState(false), [add, setAdd] = useState(false), rows = s.calendarLinks.filter((l) => !!LINKS[l.with].video === (at === 'video') && (!who || l.userId === who));
  const lines = s.calendarLinks.flatMap((l) => l.log.map((x, i) => ({ ...x, id: `${l.id}${i}`, l }))).sort((a, b) => b.at.localeCompare(a.at));
  return (
    <div data-tour="calendars.connections" className="h-full overflow-y-auto px-4 py-5 sm:px-7">
      <Head title="Connections" sub="Your other calendars, and where you talk by video."><select aria-label="Whose" value={who} onChange={(e) => setWho(e.target.value)} className={cx(INPUT, '!w-auto')}><option value="">Everybody</option>{s.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select><Button variant="secondary" onClick={() => setLog(true)}><History size={15} />Activity log</Button>{at !== 'google' && <Button data-tour="connections.add" onClick={() => setAdd(true)}><Plus size={16} />Add new</Button>}</Head>
      <Parts label="Parts of connections" list={TABS} at={at} set={setAt} />
      {at === 'google' ? <Google r={rulesOf(s)} set={s.setFieldRules} /> : (
        <div className="grid gap-4 lg:grid-cols-2">{rows.map((l) => <One key={l.id} l={l} />)}{!rows.length && <p className="rounded-lg border border-line bg-surface py-14 text-center text-sm text-ink-gray lg:col-span-2">{at === 'video' ? 'No video connected yet.' : 'No calendar connected yet.'}</p>}</div>)}
      {log && <Drawer open onClose={() => setLog(false)} title="Activity log">{lines.length ? <ul className="divide-y divide-line">{lines.map((x) => <li key={x.id} className="flex items-center gap-3 py-3 text-sm"><LinkMark w={x.l.with} size={30} /><span className="min-w-0 flex-1 text-ink">{x.words}<span className="block text-13 text-ink-gray">{LINKS[x.l.with].name}, {s.users.find((u) => u.id === x.l.userId)?.name}</span></span><span className="text-13 text-ink-gray">{dayTime(x.at)}</span></li>)}</ul> : <p className="py-10 text-center text-sm text-ink-gray">Nothing happened yet.</p>}</Drawer>}
      {add && <Add video={at === 'video'} close={() => setAdd(false)} />}
    </div>
  );
}
function One({ l }: { l: CalendarLink }) {
  const s = useStore(), n = broughtBy(l.id).length, k = LINKS[l.with], flip = (title: string, line: string, on: boolean, f: (v: boolean) => void) => <label className="flex items-center gap-3 px-4 py-3 text-sm text-ink"><span className="flex-1">{title}<span className="block text-13 text-ink-gray">{line}</span></span><Switch label={title} on={on} onChange={f} /></label>;
  return (
    <Box data-id={l.id}><div className="flex items-center gap-3 p-4"><LinkMark w={l.with} /><span className="min-w-0 flex-1"><b className="block text-15 font-semibold text-ink">{k.name}</b><span className="block truncate text-13 text-ink-gray">{l.address}, {s.users.find((u) => u.id === l.userId)?.name}</span></span><Pill tone={l.on ? 'green' : 'gray'}>{l.on ? 'Connected' : 'Off'}</Pill><Dots label={`More for ${k.name}`} items={[{ label: l.on ? 'Switch off' : 'Switch on', run: () => { setLink(l.id, { on: !l.on }); say(l.on ? 'Off' : 'Connected'); } }, { label: 'Take it off', bad: true, run: () => { dropLink(l.id); say(`${k.name} is taken off`); } }]} /></div>
      {!k.video && <div className="divide-y divide-line border-t border-line">{flip('What stands there closes the hour here', n ? `${n} hours are closed by it right now. Nobody here sees what it is.` : 'Nobody here sees what it is, only that it\'s taken.', l.busy, (busy) => setLink(l.id, { busy }))}{flip('What\'s booked here stands there too', 'With the name and the address.', l.write, (write) => setLink(l.id, { write }))}</div>}
      {k.video && <p className="border-t border-line px-4 py-3 text-13 text-ink-gray">{k.line}</p>}</Box>
  );
}
function Add({ video, close }: { video: boolean; close: () => void }) {
  const s = useStore(), l = (Object.keys(LINKS) as LinkWith[]).filter((w) => !!LINKS[w].video === video), [w, setW] = useState<LinkWith>(l[0]), [who, setWho] = useState(s.users.find((u) => u.isCurrentUser)?.id ?? s.users[0].id), u = s.users.find((x) => x.id === who), mail = `${(u?.name ?? 'me').split(' ')[0].toLowerCase()}@${s.account.website.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]}`;
  return <Drawer open onClose={close} title={video ? 'Connect video' : 'Connect a calendar'} foot={<Button onClick={() => { const r = linkUp(w, who, mail); say(`${LINKS[w].name} is connected`, r.closed ? `${r.closed} hours closed by themselves.` : undefined); close(); }}>Connect</Button>}><div className="space-y-4"><div className="space-y-2">{l.map((x) => <button key={x} type="button" aria-pressed={w === x} onClick={() => setW(x)} className={cx('flex w-full items-center gap-3 rounded-lg border p-3 text-left', w === x ? 'border-brand bg-brand-soft/50 ring-1 ring-brand' : 'border-line-strong')}><LinkMark w={x} /><span className="min-w-0"><b className="block text-sm font-semibold text-ink">{LINKS[x].name}</b><span className="block text-13 text-ink-gray">{LINKS[x].line}</span></span></button>)}</div><Field label="Whose"><select className={INPUT} value={who} onChange={(e) => setWho(e.target.value)}>{s.users.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field></div></Drawer>;
}
