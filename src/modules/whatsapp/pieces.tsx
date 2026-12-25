/** WhatsApp Status, cut into pieces: write one and post it, who looks, the week ahead, the best hour. */
import { useState } from 'react';
import { Check, Eye, Heart, Send } from 'lucide-react';
import type { ID, WaStatus } from '@/types';
import type { Piece } from '@/canvas/types';
import { useStore } from '@/store/useStore';
import { canSee, STATUS_COLORS, statusState } from '@/store/phone';
import { cx, fullName } from '@/utils';
import { bestTime, hourName } from './insight';
import { DAYS } from './bits';

const S = () => useStore.getState(), out = () => S().statuses.filter((s) => statusState(s) === 'posted').sort((a, b) => +new Date(b.at) - +new Date(a.at));
const PICK = ['#0f9d78', '#2563eb', '#6d28d9', '#be185d', '#ea580c', '#1f2937'];

/** Who opened it, the newest on top. A press on somebody writes to them. */
function Looks({ s }: { s: WaStatus }) {
  const contacts = useStore((x) => x.contacts), never = useStore((x) => x.phoneRules.neverShow), all = Math.max(canSee(s, contacts, never).length, s.viewers.length), l = [...s.viewers].reverse().filter((v) => contacts.some((c) => c.id === v.contactId)).slice(0, 4), [wrote, setWrote] = useState<ID[]>([]);
  return (
    <div className="bg-white p-5 text-[#111b21]">
      <p className="flex items-center gap-3 text-[#008069]"><Eye size={30} /><b className="text-[40px] font-semibold leading-[44px] tabular-nums text-[#111b21]">{s.viewers.length}</b><span className="text-lg text-[#54656f]">of {all} looked</span></p>
      <div className="mt-3 h-[224px] overflow-hidden">{l.map((v) => { const c = contacts.find((x) => x.id === v.contactId)!, said = s.replies.find((r) => r.contactId === c.id)?.words, yes = wrote.includes(c.id); return (
        <button key={c.id} type="button" data-id={c.id} disabled={yes || c.dnd} onClick={() => { S().writeViewers([c.id], `Hi {first}, you saw our Status. Should I call you about it?`); setWrote([...wrote, c.id]); }} className="animate-in flex h-14 w-full items-center gap-3 border-b border-black/5 text-left last:border-0"><span className="min-w-0 flex-1"><span className="block truncate text-lg leading-6">{fullName(c)}</span>{said && <span className="block truncate text-base leading-5 text-[#008069]">{said}</span>}</span>{s.likes?.includes(c.id) && <Heart size={20} className="shrink-0 fill-[#e11d48] text-[#e11d48]" />}<span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-full', yes ? 'bg-[#e7f6f1] text-[#008069]' : 'bg-[#008069] text-white')} aria-label={yes ? 'Written' : `Write to ${fullName(c)}`}>{yes ? <Check size={20} /> : <Send size={18} />}</span></button>); })}</div>
    </div>
  );
}
/** The words on their color, as big as on a phone. One press and it's out, and the eyes come in under it. */
function Write({ start }: { start: string }) {
  const [had] = useState(() => new Set(S().statuses.map((s) => s.id))), [words, setWords] = useState(start), [color, setColor] = useState(PICK[0]), s = useStore((x) => x.statuses.find((y) => !had.has(y.id) && statusState(y) === 'posted'));
  if (s) return <><div className="flex min-h-[112px] items-center justify-center px-6 py-4 text-center text-[21px] font-semibold leading-7 text-white" style={{ background: s.color }}>{s.words}</div><Looks s={s} /></>;
  return (
    <div style={{ background: color }} className="flex flex-col gap-4 p-5 text-white transition-colors duration-300">
      <textarea aria-label="Your words" data-tour="status.words" value={words} rows={4} onChange={(e) => setWords(e.target.value.slice(0, 160))} placeholder="Your words" className="w-full resize-none bg-transparent py-4 text-center text-[26px] font-semibold leading-9 text-white outline-none placeholder:text-white/60" />
      <div className="flex justify-between">{PICK.map((c) => <button key={c} type="button" aria-label="Another color" aria-pressed={c === color} onClick={() => setColor(c)} className={cx('h-11 w-11 rounded-full border-[3px]', c === color ? 'border-white' : 'border-white/35')} style={{ background: c }} />)}</div>
      <button type="button" data-tour="status.send" disabled={!words.trim()} onClick={() => S().addStatus({ words: words.trim(), color })} className="flex h-14 items-center justify-center gap-2.5 rounded-xl bg-white text-lg font-semibold text-[#111b21] disabled:opacity-60"><Send size={20} />Post it</button>
    </div>
  );
}
/** The last ones, by day, as bars: when his people look. */
function Best() {
  const all = useStore((s) => s.statuses), l = all.map((s) => ({ ...s, viewers: s.viewers.filter((v) => { const d = new Date(v.at); return d.getDay() !== 6 && !(d.getDay() === 5 && d.getHours() > 11); }) })), b = bestTime(l), [plan, setPlan] = useState(false), last = out().find((s) => !s.kind); if (!b) return <p className="p-10 text-center text-lg text-[#54656f]">Nobody looked yet.</p>;
  const days = DAYS.slice(0, 6).map((d, i) => ({ d: d.slice(0, 3), n: l.reduce((a, s) => a + s.viewers.filter((v) => new Date(v.at).getDay() === i).length, 0) })), top = Math.max(1, ...days.map((x) => x.n));
  return (
    <div className="bg-white p-6 text-[#111b21]"><p className="text-lg text-[#54656f]">They look the most</p><p className="text-[28px] font-semibold leading-9">{DAYS[b.day]}, {hourName(b.hour)}</p>
      <div className="mt-5 flex h-[130px] items-end gap-3">{days.map((x, i) => <span key={x.d} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"><span className="w-full rounded-t-lg" style={{ height: `${(x.n / top) * 78}%`, minHeight: 4, background: i === b.day ? '#008069' : '#cfe9e1' }} /><span className="text-base text-[#54656f]">{x.d}</span></span>)}</div>
      <button type="button" disabled={plan} onClick={() => { S().addStatus({ words: last?.words ?? 'Two places are open this week. Who wants one?', color: last?.color ?? STATUS_COLORS[0], at: new Date(b.next).toISOString() }); setPlan(true); }} className="mt-5 flex h-14 w-full items-center justify-center gap-2.5 rounded-xl bg-[#008069] text-lg font-semibold text-white disabled:bg-[#e7f6f1] disabled:text-[#008069]">{plan ? <><Check size={20} />It goes out then</> : 'Post the next one then'}</button></div>
  );
}
const idea = (words: unknown) => String(words ?? '').trim() || out().find((s) => !s.kind && s.words.length < 90)?.words || 'Two places are open this week. Who wants one?';
export const pieces: Piece[] = [
  { name: 'status.write', shows: 'a WhatsApp Status, big, and after posting who looks at it', needs: { 'words?': 'what stands on it, short' }, at: '/whatsapp-status', wide: 370, draw: (a) => <Write key={String(a.words ?? '')} start={idea(a.words)} />,
    try: 'pick a color and press Post it', for: ['status.post'], next: ['status.seen', 'talk'] },
  { name: 'status.seen', shows: 'who looked at his last Status, one after the other, and who answered', at: '/whatsapp-status', wide: 370, draw: () => <Seen />,
    try: 'press a name, and they get a message', for: ['status.*'], next: ['talk', 'status.best'] },
  { name: 'status.best', shows: 'the day and the hour when his customers look the most', at: '/whatsapp-status?tab=insights', wide: 370, draw: () => <Best />,
    try: 'press the button, the next one goes out then', for: ['status.best-time'], next: ['status.write'] },
];
function Seen() { const [id] = useState(() => out()[0]?.id), s = useStore((x) => x.statuses.find((y) => y.id === id)); return s ? <Looks s={s} /> : <p className="p-10 text-center text-lg text-[#54656f]">No Status went out yet.</p>; }
