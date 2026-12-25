/** The other big pieces: which rules there are, the ready ones, making one with a sentence, who went through, a week of it, and the days it rests. The store and the players are the ones of the real pages. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Check, ChevronLeft, ChevronRight, Moon, Play, Plus, RotateCcw } from 'lucide-react';
import { canvas } from '@/canvas/state';
import { Stars } from '@/components/shell/TopBar';
import { Avatar } from '@/components/ui/primitives';
import { addDays, ANY, at, dayKey, nextOpen, OPEN, startOfDay } from '@/data/hours';
import { REST, restsOf, type Rest } from '@/data/rests';
import { byPress } from '@/frame/steady';
import { newId } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { ID, Workflow } from '@/types';
import { cx, fullName } from '@/utils';
import { build } from '../BuildWithAi';
import { hearWell } from '../brain';
import { how } from '../builder/RunsTabs';
import { ruleFor, somebody } from '../cast';
import { KindIcon } from '../kinds';
import { those } from '../many';
import { usePlay } from '../play';
import { Switch } from '../shared';
import { already, makeStarter, starters } from '../starters';
import { count, endWeek, startWeek, stopWeek, useWeek } from '../week';
import { outcome } from '../words';
import { Big, brief, Head, Round as Turn, useBehind, WIDE } from './bits';
import './near.css';

const openRule = (id: ID) => { usePlay.setState({ near: id }); void canvas.show('rule', { name: id }).catch(() => undefined); };
const Round = ({ children }: { children: React.ReactNode }) => <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-link">{children}</span>;

/** What runs by itself, each with its switch. The ones he just asked for stand first, and so does whatever comes while he looks: a copy, a ready one, one that's back. */
export function Rules({ first }: { first?: string }) {
  const all = useStore((s) => s.workflows), toggle = useStore((s) => s.switchWorkflow), [whole, setWhole] = useState(false), there = useRef(new Set(all.map((w) => w.id))), top = useMemo(() => { const l = first ? those(first) : []; return l.length === all.length ? [] : (l.length ? l : first ? [ruleFor(first)].filter((w): w is Workflow => !!w) : []).map((w) => w.id); }, [first]); // eslint-disable-line react-hooks/exhaustive-deps
  const order = useMemo(() => { const best = ['call.missed', 'deal.stage', 'appointment.before', 'invoice.overdue', 'appointment.done'], at = (w: Workflow) => { const i = best.indexOf(w.triggers?.[0]?.kind ?? ''); return (!there.current.has(w.id) ? -99 : top.includes(w.id) ? -30 : 0) + (i < 0 ? 9 : i) + (w.show ? 3 : 0) + (/no answer|isn't signed|waits/i.test(w.name) ? -0.5 : 0); }; const l = [...all].filter((w) => w.steps?.length).sort((a, b) => at(a) - at(b)), kinds = new Set<string>(), one: Workflow[] = [], rest: Workflow[] = []; for (const w of l) { const k = w.triggers?.[0]?.kind ?? ''; (kinds.has(k) ? rest : one).push(w); kinds.add(k); } return [...one, ...rest].map((w) => w.id); }, [top, all.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = order.map((id) => all.find((w) => w.id === id)).filter((w): w is Workflow => !!w), show = whole ? rows : rows.slice(0, 4), on = rows.filter((w) => w.status === 'published').length;
  return (
    <div data-real data-tour="automations.nearList" className="flex flex-col bg-surface" style={{ width: WIDE, height: whole ? 350 : undefined }}>
      <div className="flex items-center justify-between pr-4"><Head>Runs by itself</Head><b key={on} className="near-turn pt-3.5 text-[17px] font-semibold tabular-nums text-good">{on} on</b></div>
      {!rows.length && <p className="grid h-[150px] place-items-center px-6 text-center text-[17px] leading-6 text-ink-muted">Nothing runs by itself now.</p>}
      <ul className={cx('min-h-0 px-2 pb-2', whole && 'flex-1 touch-pan-y overflow-y-auto overscroll-contain')}>
        {show.map((w) => { const on = w.status === 'published'; return (
          <li key={w.id} data-id={w.id} className="near-in flex min-h-[60px] items-center gap-3 border-t border-line px-2">
            <button type="button" onClick={() => openRule(w.id)} className="flex min-w-0 flex-1 touch-manipulation items-center gap-3 py-1.5 text-left"><KindIcon trigger={w.triggers?.[0]?.kind} size={38} className={on ? '' : 'opacity-50 grayscale'} /><span className="min-w-0 flex-1"><span className={cx('line-clamp-2 text-[17px] font-semibold leading-[21px]', on ? 'text-ink' : 'text-ink-gray')}>{w.name}</span></span></button>
            <span className="near-switch"><Switch on={on} onChange={(x) => toggle(w.id, x)} label={on ? `Switch off ${w.name}` : `Switch on ${w.name}`} /></span>
          </li>); })}
      </ul>
      {!whole && rows.length > 4 && <button type="button" {...byPress(() => setWhole(true))} className="mx-auto mb-3 h-9 rounded-full border border-line-strong px-4 text-[15px] font-medium text-ink-muted">{rows.length - 4} more</button>}
    </div>
  );
}

/** Three he doesn't have yet. A press, and it stands there as boxes. */
const WANTED = ['noshow', 'bad', 'birthday', 'still', 'cancelled', 'booked', 'new', 'quiet', 'review', 'done', 'overdue', 'price', 'missed'];
export function Ready() {
  const workflows = useStore((s) => s.workflows), account = useStore((s) => s.account), all = useMemo(() => starters(useStore.getState()).filter((x) => !already(x, useStore.getState().workflows)).sort((a, b) => (WANTED.indexOf(a.id) + 1 || 99) - (WANTED.indexOf(b.id) + 1 || 99)), [account, workflows.length]), [whole, setWhole] = useState(false);
  return (
    <div data-real data-tour="automations.nearReady" className="flex flex-col bg-surface" style={{ width: WIDE, height: whole ? 350 : undefined }}>
      <Head>Ready to use</Head>
      <ul className={cx('min-h-0 space-y-2 px-3 pb-3', whole && 'flex-1 touch-pan-y overflow-y-auto overscroll-contain')}>
        {(whole ? all : all.slice(0, 3)).map((x) => <li key={x.id}><button type="button" data-id={x.id} onClick={() => { const w = makeStarter(x.id); if (w) openRule(w.id); }} className="flex min-h-[74px] w-full touch-manipulation items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2 text-left shadow-card active:bg-brand-soft"><KindIcon trigger={x.trigger.kind} size={40} /><span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold leading-[21px] text-ink">{x.name}</span>{x.about.split(' ').length < 10 && <span className="mt-0.5 line-clamp-2 text-[14px] leading-[18px] text-ink-gray">{x.about}</span>}</span><Round><Plus size={22} strokeWidth={2.4} /></Round></button></li>)}
      </ul>
      {!whole && all.length > 3 && <button type="button" {...byPress(() => setWhole(true))} className="mx-auto mb-3 h-9 rounded-full border border-line-strong px-4 text-[15px] font-medium text-ink-muted">{all.length - 3} more</button>}
    </div>
  );
}

/** He says it, it builds itself. The short ones to press stand for a whole sentence. */
const SAY: [string, string][] = [
  ["Didn't show up? Offer a new time.", "When somebody doesn't show up, wait 1 hour, text them \"Hi {first}, we missed you. Want another time?\", wait 2 days for an answer, and if they didn't answer make a task to call them"],
  ['Two stars? Tell me right away.', 'When a review with 2 stars comes in, tell me right away, then make a task to call them today'],
  ['Birthday? Send a good word.', 'When it\'s a customer\'s birthday, text them "Happy birthday, {first}! All the best from {business}."'],
];
export function Say() {
  const [words, setWords] = useState(''), [reads, setReads] = useState(false), ready = words.trim().length > 8 && !reads;
  const go = async (said: string) => { if (reads) return; setReads(true); try { const plan = await hearWell(said); usePlay.setState({ near: null }); await canvas.show('rule', { when: said, steps: said }); await build(plan, said, (id) => usePlay.setState({ near: id }), { pace: 520 }); } finally { setReads(false); } };
  return (
    <div data-real data-tour="automations.nearSay" className="bg-surface px-3 pb-3 pt-3.5" style={{ width: WIDE }}>
      <h2 className="flex items-center gap-2.5 px-1 text-[19px] font-semibold leading-6 tracking-[-0.01em] text-ink"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#9333ea] to-[#7c32f5] text-white"><Stars size={22} /></span>What should happen by itself?</h2>
      <form className="mt-3 flex items-end gap-2 rounded-xl border border-line-strong p-2 focus-within:border-[#9e77ed]" onSubmit={(e) => { e.preventDefault(); if (ready) void go(words.trim()); }}>
        <textarea aria-label="What should happen by itself?" rows={2} value={words} onChange={(e) => setWords(e.target.value)} placeholder="When somebody calls, text them ..." className="min-w-0 flex-1 resize-none border-0 bg-transparent px-1 text-[17px] leading-[23px] text-ink outline-none placeholder:text-ink-gray" />
        <button type="submit" disabled={!ready} aria-label="Build it" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#7c32f5] text-white disabled:bg-[#d6bbfb]"><ArrowUp size={22} strokeWidth={2.4} /></button>
      </form>
      <ul className="mt-2.5 space-y-2">{SAY.map(([say, all]) => <li key={say}><button type="button" disabled={reads} onClick={() => { setWords(say); void go(all); }} className="min-h-[48px] w-full touch-manipulation rounded-xl bg-[#f4ebff] px-3.5 py-2 text-left text-[16px] font-semibold leading-5 text-[#5b21b6] active:bg-[#e9d7fe]">{say}</button></li>)}</ul>
    </div>
  );
}

/** Who is in it, where he stands, and what happened with him. */
export function Did({ name, who }: { name?: string; who?: string }) {
  const near = usePlay((s) => s.near), workflows = useStore((s) => s.workflows), contacts = useStore((s) => s.contacts), runs = useStore((s) => s.runs), wordsFor = useStore((s) => s.wordsFor);
  const w = (name ? ruleFor(name) : undefined) ?? workflows.find((x) => x.id === near && runs.some((r) => r.workflowId === x.id)) ?? ruleFor(), [open, setOpen] = useState<ID | null>(null);
  const l = useMemo(() => { const mine = runs.filter((r) => r.workflowId === w?.id && r.ended !== 'Test closed' && contacts.some((c) => c.id === r.contactId)), on = mine.filter((r) => !r.endedAt), said = mine.filter((r) => r.ended === 'Customer answered'), rest = mine.filter((r) => !on.includes(r) && !said.includes(r)); return [...new Set([...mine.filter((r) => r.contactId === who), ...on.slice(0, 2), ...said.slice(0, 2), ...rest])].slice(0, 4); }, [runs, w?.id, who]); // eslint-disable-line react-hooks/exhaustive-deps
  const r = l.find((x) => x.id === open), of = (id: ID) => contacts.find((c) => c.id === id), day = (t: string) => new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), short = (t: string) => t.replace(/^Stopped, customer answered$/, 'Answered').replace(/^Waits for an answer until .*/, 'Waits').replace(/^Goes on .*/, 'Waits').replace(/^Finished$/, 'Done');
  return (
    <div data-real data-tour="automations.nearDid" className="bg-surface" style={{ width: WIDE }}>
      {r ? <>
        <button type="button" {...byPress(() => setOpen(null))} className="flex w-full items-center gap-2 px-3 pb-2 pt-3.5 text-left text-[19px] font-semibold leading-6 text-ink"><ChevronLeft size={24} className="text-ink-gray" />{fullName(of(r.contactId)!)}</button>
        <ol className="near-in space-y-2.5 px-4 pb-4">{r.log.slice(0, 5).map((x, i) => <li key={i} className="flex gap-3"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-good-soft text-good"><Check size={15} strokeWidth={3} /></span><span className="min-w-0 flex-1"><span className="flex items-baseline justify-between gap-2"><b className="min-w-0 truncate text-[16px] font-semibold leading-5 text-ink">{x.step}</b><span className="shrink-0 text-[14px] text-ink-gray">{day(x.at)}</span></span><span className="line-clamp-2 text-[15px] leading-[19px] text-ink-muted">{brief(w ? outcome(w, r, i, wordsFor) : x.did)}</span></span></li>)}</ol>
      </> : <>
        <Head>{w?.name ?? 'Who went through'}</Head>
        <ul className="px-2 pb-2">{l.map((x) => { const h = how(x), c = of(x.contactId)!; return <li key={x.id}><button type="button" data-id={x.id} onClick={() => setOpen(x.id)} className="flex min-h-[60px] w-full touch-manipulation items-center gap-3 border-t border-line px-2 text-left"><Avatar name={fullName(c)} size="md" /><span className="min-w-0 flex-1 truncate text-[17px] font-semibold text-ink">{fullName(c)}</span><span className={cx('shrink-0 rounded-full px-2.5 text-[14px] font-medium leading-7', h.tone)}>{short(h.text)}</span></button></li>; })}{!l.length && <li className="px-2 py-8 text-center text-[16px] text-ink-gray">Nobody yet.</li>}</ul>
      </>}
    </div>
  );
}

/** A week goes by: one day, one thing at a time, and nothing from Friday noon until Sunday. */
export function Week() {
  const week = useWeek((s) => s.week), contacts = useStore((s) => s.contacts), l = week?.lines.filter((x) => !x.quick).pop(), n = week ? count(week) : null, start = () => void startWeek(null, 950, 3);
  useEffect(() => () => { if (useWeek.getState().week) endWeek(); }, []); useBehind('rule.week', () => { if (useWeek.getState().week) endWeek(); });
  const from = week?.from ?? Date.now(), days = useMemo(() => Array.from({ length: 8 }, (_, i) => addDays(startOfDay(from), i)).filter((d) => new Date(d).getDay() !== 6), [from]), now = week ? dayKey(week.now) : dayKey(Date.now()), c = l && contacts.find((x) => x.id === l.who), over = !!week && week.state !== 'going';
  return (
    <div data-real data-tour="automations.nearWeek" className="bg-surface px-4 pb-4 pt-3.5" style={{ width: WIDE }}>
      <h2 key={now} className="near-turn text-[25px] font-semibold leading-8 tracking-[-0.01em] text-ink">{new Date(week?.now ?? Date.now()).toLocaleDateString('en-US', { weekday: 'long' })}</h2>
      <div className="mt-2 flex gap-1">{days.map((d) => { const k = dayKey(d); return <i key={k} className={cx('h-2 flex-1 rounded-full transition-colors', k === now ? 'bg-brand' : k < now && week ? 'bg-brand-line' : 'bg-line')} />; })}</div>
      <div className="mt-4 h-[132px]">
        {!week ? <div className="grid h-full place-items-center text-center text-[17px] leading-6 text-ink-muted">What goes out by itself in one week?</div>
          : over && n ? <div className="near-in grid h-full grid-cols-2 gap-3">{([[n.out, 'went out by themselves'], [n.answered, 'customers answered']] as const).map(([x, y]) => <p key={y} className="grid place-items-center content-center rounded-xl bg-brand-soft px-2 text-center"><b className="text-[44px] font-semibold leading-[50px] tabular-nums text-brand-link">{x}</b><span className="text-[15px] font-medium leading-[19px] text-ink-muted">{y}</span></p>)}</div>
            : l && <div key={l.id} className="near-in"><p className="flex items-center gap-2.5">{l.kind === 'quiet' ? <span className="grid h-10 w-10 place-items-center rounded-full bg-[#f5f2ff] text-[#5925dc]"><Moon size={20} /></span> : <Avatar name={c && fullName(c)} size="md" />}<b className="min-w-0 truncate text-[17px] font-semibold text-ink">{c ? fullName(c) : 'Somebody'}</b></p><p className={cx('mt-2 w-fit max-w-full rounded-xl px-3 py-2 text-[16px] leading-[21px]', l.kind === 'out' ? 'bg-brand text-white' : 'bg-[#f2f4f7] text-ink')}><span className="line-clamp-3">{brief(l.text)}</span></p></div>}
      </div>
      <div className="mt-3">{!week || over ? <Big on={start}>{over ? <RotateCcw size={19} /> : <Play size={19} className="fill-white" />}{over ? 'Once more' : 'Let a week go by'}</Big> : <Big soft on={stopWeek}>{n?.out ?? 0} went out so far</Big>}</div>
    </div>
  );
}

/** Closed for some days: nothing new starts then, and afterwards it goes on by itself. */
export function Pause() {
  const s = useStore(), kept = restsOf(s)[0], next = useMemo(() => { let d = addDays(startOfDay(Date.now()), 1); while ([5, 6].includes(new Date(d).getDay())) d = addDays(d, 1); return d; }, []), [from, setFrom] = useState(next), [days, setDays] = useState(4), rests = !!kept;
  const say = (t: number) => new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), a = kept ? startOfDay(+new Date(kept.from)) : from, last = kept ? addDays(startOfDay(+new Date(kept.to) - 1), 0) : addDays(from, days - 1), skip = (d: number, by: 1 | -1) => (new Date(d).getDay() === 6 ? addDays(d, by) : d);
  const row = (label: string, t: number, less: () => void, more: () => void, off?: boolean) => <div className="flex items-center gap-2 rounded-xl border border-line px-3 py-2.5"><span className="min-w-0 flex-1"><span className="block text-[14px] font-medium leading-[18px] text-ink-gray">{label}</span><b key={t} className="near-turn block text-[20px] font-semibold leading-7 text-ink">{say(t)}</b></span>{!rests && [<Step key="l" label={`${label} a day earlier`} on={less} off={off}><ChevronLeft size={24} strokeWidth={2.4} /></Step>, <Step key="m" label={`${label} a day later`} on={more}><ChevronRight size={24} strokeWidth={2.4} /></Step>]}</div>;
  const save = () => { const iso = (t: number) => `${dayKey(t)}T00:00`; s.setPref(REST, JSON.stringify([{ id: newId('rest'), from: iso(from), to: iso(addDays(from, days)), which: [] } satisfies Rest])); };
  const until = skip(last, -1);
  return (
    <div data-real data-tour="automations.nearPause" className="space-y-2.5 bg-surface px-3 pb-3" style={{ width: WIDE }}>
      <h2 className="flex items-center gap-2.5 px-1 pt-3.5 text-[19px] font-semibold leading-6 tracking-[-0.01em] text-ink"><Moon size={24} className="text-[#5925dc]" />{rests ? 'Everything rests' : 'Closed for some days?'}</h2>
      {row('From', a, () => setFrom(skip(Math.max(next, addDays(from, -1)), -1)), () => setFrom(skip(addDays(from, 1), 1)), from <= next)}
      {row('Until', until, () => setDays(Math.max(1, days - (new Date(addDays(from, days - 2)).getDay() === 6 ? 2 : 1))), () => setDays(Math.min(14, days + (new Date(addDays(from, days)).getDay() === 6 ? 2 : 1))), days <= 1)}
      {rests ? <Big soft on={() => s.setPref(REST, '')}>Go on again</Big> : <Big on={save}>Let everything rest</Big>}
    </div>
  );
}
function Step({ children, label, on, off }: { children: React.ReactNode; label: string; on: () => void; off?: boolean }) { return <button type="button" aria-label={label} disabled={off} {...byPress(() => { if (!off) on(); })} className="grid h-11 w-11 shrink-0 touch-manipulation place-items-center rounded-full bg-brand-soft text-brand-link disabled:opacity-40">{children}</button>; }

/** Friday at one it goes to sleep. He moves the hour a text is due, and sees when it really goes out: the same rule about hours that every automation keeps. */
export function Friday() {
  const s = useStore(), w = useMemo(() => ruleFor(), [s.workflows.length]), l = w?.steps ?? [], k = l.findIndex((y) => ['sms', 'whatsapp'].includes(y.kind) && y.text), days = l.slice(0, Math.max(0, k)).some((y) => (y.minutes ?? 0) >= 360), hours = w?.hours ?? (days ? s.account.hours ?? OPEN : ANY); // eslint-disable-line react-hooks/exhaustive-deps
  const dues = useMemo(() => { let f = startOfDay(Date.now()); while (new Date(f).getDay() !== 5) f = addDays(f, 1); return [at(addDays(f, -1), 840), at(addDays(f, -1), 1260), at(f, 660), at(f, 775), at(f, 785)]; }, []), [i, setI] = useState(dues.length - 1), [rests, setRests] = useState(false), due = dues[i], goes = nextOpen(due, hours), waits = goes > due;
  useEffect(() => { setRests(false); const t = setTimeout(() => setRests(true), 1100); return () => clearTimeout(t); }, [i]);
  const say = (t: number) => new Date(t).toLocaleDateString('en-US', { weekday: 'long' }), hour = (t: number) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), who = w && somebody(w), text = l[k]?.text ?? 'We come tomorrow. Are you home?';
  return (
    <div data-real data-tour="automations.nearFriday" className="bg-surface px-4 pb-4 pt-3.5" style={{ width: WIDE }}>
      <p className="text-[14.5px] font-medium leading-[18px] text-ink-gray">The text is due</p>
      <div className="mt-1 flex h-12 items-center justify-between"><Turn less label="Earlier" off={!i} on={() => setI(i - 1)} calls={i === dues.length - 1} /><p key={due} className="near-turn text-center text-[24px] font-semibold leading-8 text-ink">{say(due)} <span className="tabular-nums">{hour(due)}</span></p><Turn label="Later" off={i === dues.length - 1} on={() => setI(i + 1)} /></div>
      <p className={cx('mt-3 w-fit max-w-full rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-[17px] leading-[23px] transition-colors duration-500', rests && !waits ? 'bg-brand text-white' : 'bg-[#f2f4f7] text-ink')}><span className="line-clamp-2">{brief(who ? s.wordsFor(who.id, text, w!.id) : text)}</span></p>
      <div className="mt-3 h-[58px]">{rests && <p role="status" className={cx('near-in flex h-full items-center gap-3 rounded-xl px-3.5', waits ? 'bg-[#f5f2ff] text-[#5925dc]' : 'bg-good-soft text-good')}>{waits ? <Moon size={26} /> : <Check size={26} strokeWidth={3} />}<b className="text-[19px] font-semibold leading-6">{waits ? `Goes out ${say(goes)}, ${hour(goes)}` : 'Goes out right away'}</b></p>}</div>
    </div>
  );
}
