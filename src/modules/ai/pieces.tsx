/** The AI, cut into pieces: the one that answers his customers, under his own rule. */
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, CalendarCheck, Check, ChevronRight, Globe, HelpCircle, Minus, Moon, PhoneIncoming, Plus, ShieldCheck, X } from 'lucide-react';
import type { AgentSession, ChatAgent, ID, OfficeAgent, VoiceAgent } from '@/types';
import type { Args, Kit, Piece } from '@/canvas/types';
import { canvas, useCanvas } from '@/canvas/state';
import { callIn } from '@/people/call';
import { dayKey } from '@/data/hours';
import { usedAi } from '@/store/ai';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';
import { Go, Picks } from '../office/Big';
import { answer } from './ask';
import { one, putPairs, readPages } from './knowledge/build';
import { buildOffice, nextRun, officeYes, runOffice } from './office';
import { addressOf } from './page';
import { PageView } from './PageView';
import { atHour, Face, useBottom } from './parts';
import { Lines, type Said } from './TalkDrawer';
import { noPrice, useAsk } from './tries';

const S = () => useStore.getState(), low = (x: unknown) => String(x ?? '').trim().toLowerCase();
/** The agent he names, else the first one. */
const which = (a: Args, k: Kit): ChatAgent | undefined => { const w = low(a.which), l = k.s.chatAgents; return (w && l.find((x) => x.name.toLowerCase().includes(w))) || l[0]; };

/** From one piece to the next, when he presses it. */
const to = (piece: string, args: Args) => { if (useCanvas.getState().on) void canvas.show(piece, args).catch(() => undefined); };

/** One line to write in, and it goes with Enter or the arrow. `ready`: these words stand in it already, he only sends them. */
export function Say({ label, onSend, off, tour, ready = '' }: { label: string; onSend: (words: string) => void; off?: boolean; tour?: string; ready?: string }) {
  const [words, setWords] = useState(ready); useEffect(() => setWords(ready), [ready]); const send = () => { const w = words.trim(); if (!w || off) return; setWords(''); onSend(w); };
  return <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex h-14 items-center gap-2 rounded-full border border-line-strong bg-surface pl-5 pr-2 focus-within:border-brand"><input value={words} onChange={(e) => setWords(e.target.value)} data-tour={tour} aria-label={label} placeholder={label} className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-gray" /><button type="submit" aria-label="Send" disabled={!words.trim() || off} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-white disabled:bg-brand-off"><ArrowUp size={22} /></button></form>;
}

/** His rule on top, and under it the talk: he asks as the customer, it answers and keeps to the rule. */
function Answers({ id }: { id: ID }) {
  const s = useStore(), agent = s.chatAgents.find((x) => x.id === id)!, { busy, ask } = useAsk(id), [from] = useState(() => (S().chatAgents.find((x) => x.id === id)?.tries ?? []).length), said = (agent.tries ?? []).slice(from), box = useBottom(`${said.length}${busy}`);
  const rule = agent.rules.find(noPrice), paid = s.products.find((p) => p.price > 0), asks = [paid && `How much is ${one(paid.name)}?`, 'Just roughly, a number?'].filter((x): x is string => !!x), next = asks.find((q) => !said.some((t) => t.who === 'you' && t.text === q));
  return (
    <div className="flex flex-col gap-3 bg-surface p-5 transition-[height] duration-500" style={{ height: said.length ? 372 : rule ? 164 : 228 }}>
      {rule ? <p className="flex items-center gap-3"><Face name={agent.name} size={42} /><span data-tour="ai.rules" className="animate-in flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl bg-good-soft pl-4 pr-1 text-lg font-semibold text-good"><ShieldCheck size={22} className="shrink-0" /><span className="min-w-0 flex-1 truncate">{rule}</span><button type="button" aria-label={`Take out: ${rule}`} onClick={() => s.updateChatAgent(id, { rules: agent.rules.filter((x) => x !== rule) })} className="grid h-11 w-10 shrink-0 place-items-center"><X size={20} /></button></span></p>
        : <><p className="flex items-center gap-3"><Face name={agent.name} size={42} /><b className="min-w-0 flex-1 truncate text-xl font-semibold text-ink">{agent.name}</b></p><Go tour="ai.newRule" run={() => s.tellAgent(id, 'Never say a price')}>Never say a price</Go></>}
      <div ref={box} className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto">
        {said.map((t, i) => <p key={i} className={`animate-in w-fit max-w-[90%] shrink-0 rounded-2xl px-4 py-2.5 text-base leading-[22px] ${t.who === 'you' ? 'ml-auto bg-brand text-white' : 'bg-[#f2f4f7] text-ink'}`}>{t.text}</p>)}
        {busy && <p role="status" className="text-base text-ink-gray">Writing...</p>}
      </div>
      <Say label="Write as a customer" ready={rule && !busy ? next : undefined} onSend={ask} off={busy} tour="ai.test" />
    </div>
  );
}

/* ── the first sentence on the phone ── */
/** What it says when it picks up: big, his to change. Then he calls and hears it. */
function Hello({ id }: { id: ID }) {
  const s = useStore(), a = s.voiceAgents.find((x) => x.id === id)!, name = s.account.name, [was] = useState(a.greeting), box = useRef<HTMLTextAreaElement>(null);
  const ways = [['was', 'As it is', was], ['short', 'Short', `${name}, how can I help?`], ['warm', 'Warm', `Hi, you've reached ${name}. So good that you called! What can we do for you?`]] as const, now = ways.find((w) => w[2] === a.greeting)?.[0] ?? '';
  useEffect(() => { const e = box.current; if (e) { e.style.height = '0'; e.style.height = `${Math.max(96, Math.min(192, e.scrollHeight))}px`; } }, [a.greeting]);
  const call = () => { const who = s.contacts.find((c) => !c.dnd && c.phone && !c.tags.includes('team')); if (who) void callIn(who.id, { answered: 'ai', guest: true, straight: true }); };
  return (
    <div className="bg-surface text-ink">
      <p className="flex h-[60px] items-center gap-3 bg-gradient-to-r from-[#6172f3] via-[#7a5af8] to-[#ba24d5] px-5 text-lg font-semibold text-white"><PhoneIncoming size={24} /><span className="min-w-0 flex-1 truncate">{a.voice} picks up</span></p>
      <div className="flex flex-col gap-4 p-5">
        <textarea ref={box} aria-label="The first thing it says" data-tour="voice.greeting" maxLength={190} value={a.greeting} onChange={(e) => s.updateVoiceAgent(id, { greeting: e.target.value })} className="w-full resize-none bg-transparent text-2xl font-medium leading-8 text-ink outline-none" />
        <Picks of={ways.map(([k, w]) => [k, w] as const)} now={now as 'was'} put={(k) => s.updateVoiceAgent(id, { greeting: ways.find((w) => w[0] === k)![2] })} />
        <Go tour="voice.startCall" off={!a.greeting.trim()} run={call}><PhoneIncoming size={22} />Call it</Go>
      </div>
    </div>);
}

/* ── what it didn't know ── */
/** Yes and no, in the words that fit the question. */
function yesNo(q: string): [string, string] { const w = q.trim().toLowerCase(), on = (yes: string, no: string): [string, string] => [`Yes, ${yes}.`, `No, ${no}.`]; return /^(do|does) you\b/.test(w) ? on('we do', 'we don\'t') : /^can (you|we)\b/.test(w) ? (w.startsWith('can you') ? on('we can', 'we can\'t') : on('you can', 'you can\'t')) : /^can (i|my)\b/.test(w) ? on('you can', 'you can\'t') : /^can\b/.test(w) ? on('it can', 'it can\'t') : /^(is|are) there\b/.test(w) ? on('there is', 'there isn\'t') : /^is\b/.test(w) ? on('it is', 'it isn\'t') : ['Yes.', 'No.']; }
/** A question from a customer, open. He tells it once, and from then on it answers it itself. */
function Gap({ id }: { id: ID }) {
  const s = useStore(), g = s.gaps.find((x) => x.id === id)!, agent = s.chatAgents[0], known = !!g.answer, [says, setSays] = useState('');
  useEffect(() => { if (!known || !agent) return; const t = setTimeout(() => setSays(S().tryAgent(agent.id, g.q).text), 1100); return () => clearTimeout(t); }, [known]); // eslint-disable-line react-hooks/exhaustive-deps
  const [yes, no] = yesNo(g.q);
  return (
    <div className="bg-surface text-ink">
      <div className={cx('flex items-start gap-4 px-5 py-6 transition-colors duration-500', known ? 'bg-good-soft' : 'bg-[#fef0c7]')}><span className={cx('grid h-12 w-12 shrink-0 place-items-center rounded-full text-white transition-colors duration-500', known ? 'bg-good' : 'bg-[#dc6803]')}>{known ? <Check size={26} strokeWidth={3} /> : <HelpCircle size={28} />}</span><p className="min-w-0 flex-1 text-2xl font-semibold leading-8">{g.q}</p></div>
      {known ? (
        <div className="flex min-h-[112px] items-center gap-3 p-5">{agent && <Face name={agent.name} size={44} />}{says ? <p role="status" className="animate-in rounded-2xl bg-[#f2f4f7] px-4 py-3 text-lg leading-6" data-tour="knowledge.now">{says}</p> : <p className="text-lg text-ink-gray">Asked again...</p>}</div>
      ) : (
        <div className="flex flex-col gap-3 p-5"><div className="flex gap-3">{[yes, no].map((w) => <button key={w} type="button" data-tour="knowledge.tell" onClick={() => s.answerGap(id, w)} className="h-16 min-w-0 flex-1 rounded-2xl border-2 border-line-strong px-2 text-lg font-semibold">{w}</button>)}</div><Say label="Or in your words" onSend={(w) => s.answerGap(id, /[.!?]$/.test(w) ? w : `${w}.`)} tour="knowledge.answer" /></div>
      )}
    </div>);
}

/* ── it reads his website ── */
/** His page, a light goes over it once, and out come the questions with their answers. */
function Reads() {
  const s = useStore(), page = [...s.pages].filter((p) => p.published).map((p) => ({ p, n: readPages(s, [p]).length })).sort((a, b) => b.n - a.n)[0]?.p, [step, setStep] = useState<'page' | 'reads' | 'has'>('page'), [open, setOpen] = useState('');
  useEffect(() => { if (step !== 'reads') return; const t = setTimeout(() => { const n = S(), base = n.bases[0]; if (base) { putPairs(base.id, readPages(n, n.pages.filter((p) => p.published))); n.updateBase(base.id, { links: n.pages.filter((p) => p.published).map((p) => p.id) }); } setStep('has'); }, 1900); return () => clearTimeout(t); }, [step]);
  if (!page) return <p className="p-10 text-center text-lg text-ink-muted">No page on the website yet.</p>; const all = readPages(s, s.pages.filter((p) => p.published));
  return (
    <div className="bg-[#eef1f6] text-ink">
      <div className="flex h-[68px] items-center gap-2 px-3"><p className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-surface pl-4 pr-3 text-base"><Globe size={20} className="shrink-0 text-ink-gray" /><span className="truncate">{addressOf(page, s).split('/')[0].replace(/^www\./, '')}</span></p>
        {step !== 'has' && <button type="button" data-tour="knowledge.read" disabled={step === 'reads'} onClick={() => setStep('reads')} className="h-12 shrink-0 rounded-full bg-brand px-5 text-base font-semibold text-white disabled:bg-brand-off">Read it</button>}</div>
      {step !== 'has' ? (
        <div className="relative h-[270px] overflow-hidden bg-surface"><div aria-hidden className="pointer-events-none"><PageView page={page} /></div>{step === 'reads' && <span className="kl-reads absolute inset-x-0 top-0 h-24 border-b-4 border-brand bg-gradient-to-b from-transparent to-brand/25" />}</div>
      ) : (
        <div className="bg-surface px-5 pb-4 pt-3"><p className="flex items-baseline gap-3 pb-1"><b className="text-[40px] font-semibold leading-[48px] text-brand-link">{all.length}</b><span className="text-lg text-ink-muted">answers it has now</span></p>
          <div className="max-h-[208px] overflow-y-auto">{all.map((x, i) => <button key={x.q} type="button" aria-expanded={open === x.q} onClick={() => setOpen(open === x.q ? '' : x.q)} className="block w-full border-t border-line py-3 text-left" style={{ animation: `fade-in .35s ${0.1 + Math.min(i, 5) * 0.14}s both` }}><span className="flex items-center gap-2 text-lg font-medium leading-7"><span className="min-w-0 flex-1 truncate">{x.q}</span><Plus size={22} className={cx('shrink-0 text-ink-gray transition-transform', open === x.q && 'rotate-45')} /></span>{open === x.q && <span className="animate-in mt-1 block text-base leading-[22px] text-ink-muted">{x.a}</span>}</button>)}</div></div>
      )}
    </div>);
}

/* ── a talk of last night ── */
const saidIn = (x: AgentSession): Said[] => (S().calls.find((c) => c.id === x.callId)?.lines ?? x.lines ?? []).map((l) => ({ who: l.who === 'us' ? 'us' : 'them', text: l.text }));
/** The newest one it had when the office was closed, best one that ended on the calendar. */
const night = (k: Kit): AgentSession | undefined => { const late = k.s.sessions.filter((x) => { const h = new Date(x.at).getHours(); return (h >= 18 || h < 7) && saidIn(x).length > 3; }), good = (x: AgentSession) => x.did.some((d) => /^Booked/i.test(d)); return late.find((x) => good(x) && Date.now() - +new Date(x.at) < 8 * 864e5) ?? late.find(good) ?? late[0] ?? k.s.sessions.find((x) => saidIn(x).length > 3); };
const evening = (iso: string) => { const d = new Date(iso), y = new Date(); y.setDate(y.getDate() - 1); return dayKey(+d) === dayKey(+y) ? 'Last night' : `${d.toLocaleDateString('en-US', { weekday: 'long' })} night`; };
function Night({ x }: { x: AgentSession }) {
  const s = useStore(), who = s.contacts.find((c) => c.id === x.contactId), [lines] = useState(() => saidIn(x)), [n, setN] = useState(1), over = n >= lines.length, box = useBottom(n), did = x.did.find((d) => /book|moved/i.test(d)) ?? x.did[0];
  useEffect(() => { if (over) return; const t = setTimeout(() => setN(n + 1), 650 + (lines[n - 1]?.text.length ?? 0) * 14); return () => clearTimeout(t); }, [n, over, lines]);
  const date = s.appointments.filter((a) => a.contactId === x.contactId && a.status !== 'cancelled').sort((a, b) => +new Date(b.startTime) - +new Date(a.startTime))[0];
  return (
    <div className="bg-[#101a33] text-white">
      <div className="flex items-center gap-4 px-5 pb-4 pt-5"><Moon size={34} className="shrink-0 text-[#fdb022]" fill="currentColor" /><span className="min-w-0"><b className="block text-2xl font-semibold leading-8">{atHour(x.at)}</b><span className="block truncate text-base text-white/75">{evening(x.at)}, {who ? fullName(who) : 'somebody'}</span></span></div>
      <div ref={box} className="h-[236px] overflow-y-auto rounded-t-2xl bg-surface px-4 py-4 [&_.text-sm]:text-base [&_.text-sm]:leading-[22px] [&_.text-xs]:text-sm"><Lines lines={lines.slice(0, n)} us="Your AI" them={who?.firstName || 'Customer'} /></div>
      <button type="button" disabled={!over} onClick={() => to(date ? 'day' : 'contact.card', date ? { when: dayKey(+new Date(date.startTime)), visit: date.id } : { who: x.contactId })} className={cx('flex h-[68px] w-full items-center gap-3 px-5 text-left text-lg font-semibold transition-colors duration-500', over ? 'bg-good text-white' : 'bg-surface text-transparent')}><CalendarCheck size={26} className="shrink-0" /><span className="min-w-0 flex-1 truncate">{did}</span><ChevronRight size={24} className="shrink-0" /></button>
    </div>);
}

/* ── the limit ── */
/** What it cost so far, and how far it may go. He pulls the end of it with his finger. */
function Limit() {
  const u = useStore((s) => s.aiUsage), used = usedAi(u), [most] = useState(() => Math.max(100, Math.ceil(Math.max(u.limit, used) * 1.6 / 50) * 50)), bar = useRef<HTMLDivElement>(null), [held, setHeld] = useState(false), stopped = used >= u.limit, at = Math.min(1, u.limit / most);
  const put = (n: number) => S().setAiLimit(Math.max(0, Math.min(most, Math.round(n / 5) * 5))), pull = (x: number) => { const r = bar.current!.getBoundingClientRect(); put(((x - r.left) / r.width) * most); };
  return (
    <div className="bg-surface px-6 pb-7 pt-6 text-ink">
      <p className="flex items-baseline justify-between"><b className="text-[56px] font-semibold leading-[60px] tabular-nums">${Math.round(used)}</b><span className="text-xl text-ink-muted">used this month</span></p>
      <div className="relative mt-[74px]" ref={bar} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); pull(e.clientX); }} onPointerMove={(e) => held && pull(e.clientX)} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} style={{ touchAction: 'none' }}>
        <span className="block h-7 overflow-hidden rounded-full bg-[#eaecf0]"><span className="block h-full bg-[#c7d7fe]" style={{ width: `${at * 100}%` }} /></span>
        <span className={cx('absolute left-0 top-0 h-7 rounded-l-full transition-colors', stopped ? 'rounded-r-full bg-bad' : 'bg-brand')} style={{ width: `${(Math.min(used, stopped ? u.limit : used) / most) * 100}%` }} />
        <button type="button" role="slider" aria-label="The most it may cost in a month" aria-valuemin={0} aria-valuemax={most} aria-valuenow={u.limit} data-tour="usage.pull" onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 5 : e.key === 'ArrowLeft' ? -5 : 0; if (d) put(u.limit + d); }} className="absolute top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-white bg-ink shadow-pop" style={{ left: `${at * 100}%` }}><span className="flex gap-1.5"><i className="h-5 w-1 rounded bg-white/70" /><i className="h-5 w-1 rounded bg-white/70" /></span></button>
        <span className="pointer-events-none absolute -top-[62px] -translate-x-1/2 rounded-xl bg-ink px-4 text-xl font-semibold leading-10 text-white" style={{ left: `clamp(38px, ${at * 100}%, calc(100% - 38px))` }}>${u.limit}</span>
      </div>
      <p role="status" className={cx('mt-9 text-lg font-medium leading-6', stopped ? 'text-bad' : 'text-ink')}>{stopped ? 'It stopped. The phone rings at your place, and the chats wait for you.' : `$${Math.round(u.limit - used)} more, and it stops by itself.`}</p>
    </div>);
}

/* ── a helper with a switch ── */
/** It sleeps until he switches it on. Then it does its first one right there, and what goes to a customer waits for his yes. */
function Helper({ id }: { id: ID }) {
  const s = useStore(), a = s.officeAgents.find((x) => x.id === id)!, [had] = useState(() => new Set(a.runs.map((r) => r.id))), run = a.runs.find((r) => r.id && !had.has(r.id)), words = run?.deed?.words ?? run?.text;
  useEffect(() => { if (!a.on || run) return; const t = setTimeout(() => runOffice(id), 1100); return () => clearTimeout(t); }, [a.on]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={cx('px-6 pb-6 pt-7 text-center text-ink transition-colors duration-700', a.on ? 'bg-[#d1e9ff]' : 'bg-[#eaecf0]')}>
      <div className="flex items-center gap-5 text-left"><span className={cx('shrink-0 transition-all duration-700', !a.on && 'opacity-60 grayscale')}><Face name={a.name} size={84} /></span><p className="min-w-0 flex-1 text-xl font-semibold leading-7">{a.about}</p></div>
      <button type="button" role="switch" aria-checked={a.on} aria-label={`${a.name} is on`} data-tour="office.switch" onClick={() => s.updateOfficeAgent(id, { on: !a.on })} className={cx('relative mt-6 h-[68px] w-full rounded-full text-xl font-semibold transition-colors duration-300', a.on ? 'bg-brand pr-14 text-white' : 'bg-[#98a2b3] pl-14 text-white')}>{a.on ? 'On' : 'Off'}<span className={cx('absolute top-1.5 h-14 w-14 rounded-full bg-white shadow-pop transition-[left] duration-300', a.on ? 'left-[calc(100%-62px)]' : 'left-1.5')} /></button>
      {a.on && run && (
        <div className="animate-in mt-5 rounded-2xl bg-surface p-4 text-left shadow-pop" data-tour="office.first">
          <p className="text-lg font-semibold leading-6">{run.deed?.title ?? run.did}</p>{words && <p className="mt-1.5 line-clamp-4 whitespace-pre-line text-base leading-[22px] text-ink-muted">{words}</p>}
          {run.deed && <div className="mt-3.5"><Go tour="office.yes" done={run.state === 'done' ? 'It went out' : undefined} run={() => officeYes(id, run.id!)}>Yes, send it</Go></div>}
        </div>)}
    </div>);
}

/* ── the same answer every week ── */
const HOURS = ['7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM'];
const owesJob = (l: OfficeAgent[]) => l.find((a) => /who owes me/i.test(`${a.name} ${a.about}`));
/** The hour, big, his to turn. Under it what comes at that hour, with today's names. */
function Morning({ id }: { id: ID }) {
  const s = useStore(), a = s.officeAgents.find((x) => x.id === id)!, [day, hour] = a.starts.split(', '), i = Math.max(0, HOURS.indexOf(hour)), turn = (by: number) => s.updateOfficeAgent(id, { starts: `${day}, ${HOURS[Math.max(0, Math.min(HOURS.length - 1, i + by))]}` }), r = answer('who owes me money', s), rows = r.table?.rows ?? [];
  const Turn = 'grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-white/40 text-white disabled:opacity-30';
  return (
    <div className="bg-gradient-to-b from-[#b93815] to-[#f38744] p-5 text-white">
      <p className="text-center text-lg font-semibold">{day}</p>
      <p className="mb-5 mt-1 flex items-center justify-between"><button type="button" aria-label="Earlier" disabled={!i} onClick={() => turn(-1)} className={Turn}><Minus size={26} /></button><b key={hour} className="animate-in text-[46px] font-semibold leading-[52px] tabular-nums">{hour}</b><button type="button" aria-label="Later" disabled={i === HOURS.length - 1} onClick={() => turn(1)} className={Turn}><Plus size={26} /></button></p>
      <div className="rounded-2xl bg-surface p-4 text-ink shadow-pop"><p className="text-lg font-semibold leading-6">{r.say}</p>{rows.slice(0, 3).map((x) => <p key={x.cells.join()} className="mt-2 flex justify-between gap-3 border-t border-line pt-2 text-base"><span className="min-w-0 truncate">{x.cells[0]}</span><span className="shrink-0 font-medium tabular-nums">{x.cells.find((c, n) => n && /\$/.test(c)) ?? ''}</span></p>)}</div>
      <button type="button" data-tour="office.switch" aria-pressed={a.on} onClick={() => s.updateOfficeAgent(id, { on: !a.on })} className={cx('mt-4 flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl text-lg font-semibold', a.on ? 'bg-ink text-white' : 'bg-white text-ink')}>{a.on ? <><Check size={22} />{nextRun(a, s)}</> : `Tell me every ${day.replace(/^Every /, '')}`}</button>
    </div>);
}
const voice = (a: Args, k: Kit): VoiceAgent | undefined => { const w = low(a.which), l = k.s.voiceAgents; return (w && l.find((x) => x.name.toLowerCase() === w)) || l.find((x) => x.published) || l[0]; };
/** The helper he named, else the one that asks for reviews, else the first one that's off. */
const helper = (a: Args, k: Kit): OfficeAgent | undefined => { const w = low(a.which).split(/\W+/).filter((x) => x.length > 3), l = k.s.officeAgents.filter((x) => x !== owesJob(k.s.officeAgents) || w.length); return (w.length ? l.find((x) => w.some((y) => `${x.name} ${x.about}`.toLowerCase().includes(y.slice(0, 6)))) : undefined) ?? l.find((x) => /review/i.test(x.name)) ?? l[0]; };

/** In his own Kleegr at the end: which AI he has, and that it's on. Nothing else of that page. */
const AGENTS = '[data-tour="ai.agentsList"]', LIST = { hide: `[data-tour="aiAgents.page"] :is([role="tablist"],[data-tour="ai.knowledge"],[data-tour="ai.agentsList.foot"]),[data-tour="aiAgents.page"] div:has(> [aria-label="Search agents"]),[data-tour="aiAgents.page"] div:has(> div > [aria-label="As a list"]),${AGENTS} :is(th,td):is(:first-child,:nth-child(n+4))`, look: { [`${AGENTS} :is(td,th)`]: 'height:52px;font-size:16px;line-height:22px' } };
export const pieces: Piece[] = [
  { name: 'agent.talk', shows: 'the AI that answers his customers: his rule on top, and a talk with it where he plays the customer', needs: { 'which?': 'its name' }, at: '/ai/conversation?tab=agents', wide: 380,
    draw: (a, k) => { const g = which(a, k); return g ? <Answers key={g.id} id={g.id} /> : <p className="p-10 text-center text-lg text-ink-muted">No AI for the chats yet.</p>; },
    try: 'press Never say a price, then ask it for a price as the customer', end: LIST, for: ['agent.set', 'agent.try', 'agent.new', 'agent.*'], next: ['knowledge.gap', 'agent.log'] },
  { name: 'agent.voice', shows: 'the first sentence the AI says when it picks up the phone, big, his to change', needs: { 'which?': 'its name' }, at: '/ai/voice', wide: 380,
    draw: (a, k) => { const g = voice(a, k); return g ? <Hello key={g.id} id={g.id} /> : <p className="p-10 text-center text-lg text-ink-muted">No AI on the phone yet.</p>; },
    try: 'change the sentence, then press Call it and be the customer', next: ['call', 'agent.log'] },
  { name: 'knowledge.gap', label: 'Knowledge Base', shows: 'a question a customer asked and the AI couldn\'t answer; he tells it once, and it knows', needs: { 'question?': 'words out of the question' }, at: '/ai/knowledge', wide: 380,
    ready: (a, k) => { const w = low(a.question), l = k.s.gaps, g = (w && l.find((x) => x.q.toLowerCase().includes(w.slice(0, 18)))) || l.find((x) => !x.answer) || l[0]; return { ...a, id: g?.id }; },
    draw: (a, k) => { const g = k.s.gaps.find((x) => x.id === a.id) ?? k.s.gaps.find((x) => !x.answer) ?? k.s.gaps[0]; return g ? <Gap key={g.id} id={g.id} /> : <p className="p-10 text-center text-lg text-ink-muted">It could answer everything so far.</p>; },
    try: 'press Yes or No, or write the answer; it gets asked again and knows it', for: ['knowledge.gaps', 'knowledge.add'], next: ['knowledge.reads', 'agent.talk'] },
  { name: 'knowledge.reads', label: 'Knowledge Base', shows: 'his website goes in, and the questions with their answers come out', at: '/ai/knowledge', wide: 380, draw: () => <Reads />,
    try: 'press Read it, then press a question', for: ['knowledge.make', 'knowledge.*'], next: ['agent.talk', 'knowledge.gap'] },
  { name: 'agent.log', shows: 'one talk the AI had when the office was closed, every word, and what came out of it', at: '/ai/voice?tab=logs', wide: 380,
    ready: (a, k) => ({ ...a, id: night(k)?.id }), draw: (a, k) => { const x = k.s.sessions.find((y) => y.id === a.id) ?? night(k); return x ? <Night key={x.id} x={x} /> : <p className="p-10 text-center text-lg text-ink-muted">No talk yet.</p>; },
    try: 'read it, then press the green line to see it on the calendar', next: ['day', 'agent.voice'] },
  { name: 'ai.limit', shows: 'what the AI cost this month, and the limit where it stops by itself', at: '/ai/usage', wide: 380, draw: () => <Limit />,
    try: 'pull the round handle, that is where it stops', for: ['ai.limit'], next: ['agent.log'] },
  { name: 'office.job', label: 'Managed Agents', shows: 'one little helper of the AI that does an office job by itself, asleep until he switches it on', needs: { 'which?': 'its name or what it does' }, at: (a, k) => `/ai/managed/${helper(a, k)?.id ?? ''}`, wide: 380,
    ready: (a, k) => ({ ...a, id: helper(a, k)?.id }), draw: (a, k) => { const x = k.s.officeAgents.find((y) => y.id === a.id) ?? helper(a, k); return x ? <Helper key={x.id} id={x.id} /> : <p className="p-10 text-center text-lg text-ink-muted">No helper yet.</p>; },
    try: 'switch it on, and look at the first thing it did', for: ['office.switch', 'office.*'], next: ['office.morning', 'review.ask'] },
  { name: 'office.morning', label: 'Managed Agents', shows: 'the same answer every Sunday at the hour he picks: who owes him', at: '/ai/managed', wide: 380,
    ready: (a, k) => { const has = owesJob(k.s.officeAgents), made = has ?? (() => { const b = buildOffice('Every Sunday at 9 tell me who owes me money', k.s); return b.make ? k.s.addOfficeAgent({ ...b.make, on: false }) : undefined; })(); if (made && !/^Every \w+day, /.test(made.starts)) S().updateOfficeAgent(made.id, { starts: 'Every Sunday, 9:00 AM' }); return { ...a, id: made?.id }; },
    draw: (_a, k) => { const x = owesJob(k.s.officeAgents); return x ? <Morning key={x.id} id={x.id} /> : null; },
    try: 'turn the hour with plus and minus, then press the button under it', next: ['invoice.card', 'office.job'] },
];
