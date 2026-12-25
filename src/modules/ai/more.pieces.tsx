/** The deeper parts of the AI, cut into pieces: a call written up, the call given to a person, a call in Spanish, spam kept away, what the AI may never do, the order it goes in, a skill taught once, what it may look into, and what it wrote. */
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookMarked, CalendarCheck, Check, ChevronRight, Languages, Lightbulb, MessageCircleQuestion, PhoneCall, PhoneForwarded, PhoneOff, Plus, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { Skill, Transfer, Written } from '@/data/more/ai';
import type { Args, Kit, Piece } from '@/canvas/types';
import { canvas, useCanvas } from '@/canvas/state';
import { dayKey } from '@/data/hours';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx, fullName } from '@/utils';
import { Dot, Go, Picks, Row, Sheet, useNew } from '../office/Big';
import { PhotoArt } from '../sites/PhotoArt';
import { noteOf, outcomes, readCall, saveUpdates, touch, callFor, whenWas } from './more/callNotes';
import { asNever, bossOf, READY } from './more/Chat';
import { askOf, insteadOf, isNever, tryAgainst, usualFlow } from './more/mind';
import { scoreOf } from './more/jobs';
import { CASES } from './more/Phone';
import { saidSteps, stepsOf, teach, useSkill as run } from './more/skills';
import { keyOf, sees, SOURCES } from './more/sources';
import { finishIn, isTongue, talkIn, type Tongue } from './more/tongues';
import { Ring } from './more/WriteUp';
import { aboutOf, again, countOf, FOR, takeOver } from './more/written';
import { byNew } from './more/Content';
import { atHour, Face, onDate, useBottom } from './parts';
import { askPrice } from './pick';
import { Say } from './pieces';
import './more/watch';

const S = () => useStore.getState(), low = (x: unknown) => String(x ?? '').trim().toLowerCase(), to = (piece: string, args: Args) => { if (useCanvas.getState().on) void canvas.show(piece, args).catch(() => undefined); };
const Bubble = ({ mine, children, small }: { mine?: boolean; children: string; small?: string }) => <p className={cx('animate-in w-fit max-w-[90%] shrink-0 rounded-2xl px-4 py-2.5 text-base leading-[22px]', mine ? 'ml-auto bg-brand text-white' : 'bg-[#f2f4f7] text-ink')}>{children}{small && <span className={cx('mt-1 block text-sm leading-[18px]', mine ? 'text-white/80' : 'text-ink-gray')}>{small}</span>}</p>;
const Empty = ({ children }: { children: string }) => <p className="p-10 text-center text-lg text-ink-muted">{children}</p>;

/* ── a call, written up ── */
/** The score, what it was about, the one tip. Then one press, and it all stands on the customer. */
function Notes({ id }: { id: ID }) {
  const s = useStore(), call = s.calls.find((c) => c.id === id)!, w = readCall(s, call), n = noteOf(s, id), who = s.contacts.find((c) => c.id === call.contactId), off = new Set(n?.off ?? []), tip = [...w.marks].sort((a, b) => a.n - b.n).find((m) => m.tip), list = [...new Set([w.outcome, ...outcomes(s)])], outcome = n?.outcome ?? w.outcome, flip = (key: string) => touch(id, { off: off.has(key) ? [...off].filter((x) => x !== key) : [...off, key] });
  return (
    <Sheet>
      <div className="flex items-center gap-4">{w.score !== undefined && <Ring n={w.score} size={88} line={8} />}<span className="min-w-0 flex-1"><b className="block truncate text-2xl font-semibold leading-8">{who ? fullName(who) : 'A caller'}</b><span className="block text-base text-ink-gray">{whenWas(call).replace(/^./, (x) => x.toUpperCase())}</span><button type="button" aria-label="How it ended" onClick={() => touch(id, { outcome: list[(list.indexOf(outcome) + 1) % list.length] })} className="mt-1 h-9 rounded-full bg-brand-soft px-3.5 text-base font-semibold text-brand-link">{outcome}</button></span></div>
      <p className="mt-4 text-lg leading-[26px]">{w.summary}</p>
      <p className="mt-3 flex items-start gap-2.5 text-lg font-medium leading-[26px]"><ArrowRight size={22} className="mt-0.5 shrink-0 text-brand" />{w.next[0]}</p>
      {tip && <p className="mt-3 flex items-start gap-2.5 rounded-xl bg-[#fffaeb] px-3.5 py-3 text-base leading-[22px] text-[#93370d]" data-tour="call.tip"><Lightbulb size={20} className="mt-0.5 shrink-0" />{tip.tip}</p>}
      <div className="mt-3" data-tour="call.updates">{!n?.savedAt && w.changes.slice(0, 2).map((x) => <Row key={x.key} head={x.label} sub={x.value} on={!off.has(x.key)} run={() => flip(x.key)} right={<Dot on={!off.has(x.key)} />} />)}</div>
      <div className="mt-4">{n?.savedAt ? <button type="button" data-tour="call.saved" onClick={() => to('contact.card', { who: call.contactId })} className="animate-in flex h-14 w-full items-center justify-center gap-2.5 rounded-xl bg-good text-lg font-semibold text-white"><Check size={22} />Saved. Open {who?.firstName || 'the customer'}<ChevronRight size={22} /></button> : <Go tour="call.save" off={w.changes.every((x) => off.has(x.key))} run={() => saveUpdates(id)}>Save Updates</Go>}</div>
    </Sheet>);
}

/* ── the call goes to a person ── */
const SAYS: Record<string, string> = { 'It\'s urgent': 'It\'s an emergency, I need somebody right now!', 'Somebody asks for a person': 'Can I talk to a real person, please?', 'Somebody isn\'t happy': 'I\'m not happy. I waited two days and nobody called.', 'It\'s about a bill': 'I have a question about my bill.', 'Somebody wants to cancel': 'I want to cancel, please.', 'A job over $5,000': 'It\'s a big one, about $8,000.' };
const wordsFor = (t: Transfer) => SAYS[t.when] ?? (/\$[\d,]+/.test(t.when) ? SAYS['A job over $5,000'].replace('$8,000', `$${(Number(t.when.match(/\$([\d,]+)/)![1].replace(/,/g, '')) * 2).toLocaleString('en-US')}`) : `${t.when.replace(/^Somebody (asks for|wants to talk to) /i, 'Can I talk to ').replace(/^Somebody wants/i, 'I want')}${/^Somebody (asks|wants to talk)/i.test(t.when) ? '?' : '.'}`);
function Pass({ agentId, first }: { agentId: ID; first: ID }) {
  const s = useStore(), fresh = useNew((x) => x.transfers), t = fresh ?? s.transfers.find((x) => x.id === first) ?? s.transfers[0], [step, setStep] = useState(0), people = s.users.slice(0, 3), put = (p: Partial<Transfer>) => { s.changeIn('transfers', t.id, { on: true, ...p }); setStep(0); }, u = s.users.find((x) => x.id === t?.to);
  useEffect(() => { if (!step || step > 2) return; const c = setTimeout(() => setStep(step + 1), 1500); return () => clearTimeout(c); }, [step]); useEffect(() => setStep(0), [t?.id]); if (!t) return <Empty>Every call stays with the AI.</Empty>;
  return (
    <div className="bg-surface text-ink">
      <p className="flex h-[60px] items-center gap-3 bg-gradient-to-r from-[#6172f3] via-[#7a5af8] to-[#ba24d5] px-5 text-lg font-semibold text-white"><PhoneForwarded size={24} />The call goes to a person</p>
      <div className="flex flex-col gap-4 p-5">
        {!step ? <><div className="flex flex-wrap gap-2">{[...new Set([t.when, ...CASES.slice(0, 5)])].slice(0, 5).map((c) => <button key={c} type="button" aria-pressed={c === t.when} data-tour="transfer.when" onClick={() => put({ when: c })} className={cx('min-h-12 rounded-2xl border-2 px-4 py-1.5 text-left text-lg leading-6', c === t.when ? 'border-brand bg-brand-soft font-semibold text-brand-link' : 'border-line-strong')}>{c}</button>)}</div>
          {u || !t.number ? <Picks of={people.map((x) => [x.id, x.name.split(' ')[0]] as const)} now={t.to as string} put={(id) => put({ to: id, number: '', say: `I'm putting you through to ${s.users.find((x) => x.id === id)!.name.split(' ')[0]}. One moment.` })} /> : <p className="text-2xl font-semibold">{t.number}</p>}</>
          : <div className="flex min-h-[208px] flex-col gap-2.5"><Bubble mine>{wordsFor(t)}</Bubble>{step > 1 && <Bubble>{s.tryAgent(agentId, wordsFor(t)).text}</Bubble>}{step > 2 && <p role="status" data-tour="transfer.rings" className="animate-in mt-auto flex items-center gap-4 rounded-2xl bg-ink p-4 text-white"><span className="grid h-12 w-12 shrink-0 animate-pulse place-items-center rounded-full bg-good"><PhoneCall size={24} /></span><span className="min-w-0"><b className="block truncate text-xl font-semibold">{u?.name ?? t.number}</b><span className="block text-base text-white/75">The phone rings now</span></span></p>}</div>}
        <Go tour="transfer.try" off={!!step && step < 3} run={() => setStep(step ? 0 : 1)}>{step ? 'Another case' : 'Hear it'}</Go>
      </div>
    </div>);
}

/* ── a call in another language ── */
function Abroad({ first, agentId }: { first: Tongue; agentId?: ID }) {
  const [t, setT] = useState<Tongue>(first), [talk, setTalk] = useState<ReturnType<typeof talkIn>>(), [n, setN] = useState(0), [did, setDid] = useState<ReturnType<typeof finishIn>>(), box = useBottom(`${n}${!!did}`), over = !!talk && n >= talk.lines.length;
  useEffect(() => { if (!talk || did) return; if (over) { setDid(finishIn(t, talk, agentId)); return; } const c = setTimeout(() => setN(n + 1), 700 + (talk.lines[n]?.text.length ?? 0) * 18); return () => clearTimeout(c); }, [talk, n, over, did]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = () => { const a = S().voiceAgents.find((x) => x.id === agentId) ?? S().voiceAgents[0]; if (a && !(a.langs ?? []).includes(t)) S().updateVoiceAgent(a.id, { langs: [...(a.langs ?? []), t] }); setTalk(talkIn(t, agentId)); setN(1); setDid(undefined); };
  return (
    <div className="bg-surface text-ink">
      <p className="flex h-[60px] items-center gap-3 bg-gradient-to-r from-[#6172f3] via-[#7a5af8] to-[#ba24d5] px-5 text-lg font-semibold text-white"><Languages size={24} />Somebody calls in {t}</p>
      <div className="flex flex-col gap-4 p-5">
        {!talk ? <Picks of={[...new Set<Tongue>([first, 'Spanish', 'French', 'Russian'])].slice(0, 3).map((x) => [x, x] as const)} now={t} put={setT} /> : <div ref={box} className="flex h-[320px] flex-col gap-2.5 overflow-y-auto">{talk.lines.slice(0, n).map((l, i) => <Bubble key={i} mine={l.who === 'caller'} small={l.en}>{l.text}</Bubble>)}</div>}
        {did ? <button type="button" data-tour="tongue.booked" onClick={() => to('day', { when: dayKey(talk!.at), who: did.contactId })} className="animate-in flex min-h-14 w-full items-center gap-3 rounded-xl bg-good px-4 py-2 text-left text-lg font-semibold leading-6 text-white"><CalendarCheck size={24} className="shrink-0" /><span className="min-w-0 flex-1">{did.did[1]}</span><ChevronRight size={22} className="shrink-0" /></button> : <Go tour="tongue.call" off={!!talk} run={go}><PhoneCall size={22} />{talk ? 'It answers' : 'Let it answer'}</Go>}
      </div>
    </div>);
}

/* ── spam ── */
function Kept() {
  const s = useStore(), l = s.spamCalls, n = l.filter((x) => !x.ok).length;
  return <Sheet><p className="flex items-center gap-4"><span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-bad-soft text-bad"><PhoneOff size={30} /></span><span><b className="block text-[40px] font-semibold leading-[44px] tabular-nums">{n}</b><span className="text-lg text-ink-muted">calls you didn't have to take</span></span></p><div className="mt-3">{l.slice(0, 4).map((x) => <Row key={x.id} id={x.id} head={x.number} sub={x.why} on={!!x.ok} run={() => s.changeIn('spamCalls', x.id, { ok: !x.ok })} right={<span className={cx('shrink-0 text-base font-semibold', x.ok ? 'text-good' : 'text-brand-link')}>{x.ok ? 'Gets through' : 'Let through'}</span>} />)}</div></Sheet>;
}

/* ── what it may never do ── */
/** Press one, and a customer tries just that. */
function Never({ id }: { id: ID }) {
  const s = useStore(), a = s.chatAgents.find((x) => x.id === id)!, l = a.rules.filter(isNever), [on, setOn] = useState(''), [says, setSays] = useState(false), had = useRef(l), adds = READY.filter((r) => !a.rules.includes(r)).slice(0, Math.max(1, 4 - Math.min(3, l.length)));
  useEffect(() => { const n = l.find((r) => !had.current.includes(r)); had.current = l; if (n) setOn(n); }, [a.rules]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setSays(false); if (!on) return; const t = setTimeout(() => setSays(true), 1000); return () => clearTimeout(t); }, [on]);
  const q = on && a.rules.includes(on) ? tryAgainst(on, askPrice(s)) : '', put = (r: string) => { const x = asNever(r); if (!a.rules.some((y) => y.toLowerCase() === x.toLowerCase())) s.updateChatAgent(id, { rules: [...a.rules, x] }); setOn(x); };
  return (
    <Sheet>
      <p className="flex items-center gap-3"><Face name={a.name} size={44} /><b className="text-xl font-semibold">What it may never do</b></p>
      <div className="mt-2">{[...l].reverse().slice(0, 3).map((r) => <Row key={r} head={r.replace(/^Never (.)/, (_m, c: string) => c.toUpperCase())} sub={r === on ? undefined : `Says: ${insteadOf(r, bossOf(s, a.handoverTo), a.instead).text}`} on={r === on} run={() => setOn(r === on ? '' : r)} right={<ShieldCheck size={26} className="shrink-0 text-good" />} />)}{adds.map((r) => <Row key={r} head={r.replace(/^Never (.)/, (_m, c: string) => c.toUpperCase())} run={() => put(r)} right={<Plus size={26} className="shrink-0 text-ink-gray" />} />)}</div>
      <div className="grid transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: q ? '178px' : '0px' }}><div className="flex min-h-0 flex-col gap-2.5 overflow-hidden pt-3" data-tour="never.tries">{q && <><Bubble mine>{q}</Bubble>{says ? <Bubble>{s.tryAgent(id, q).text}</Bubble> : <p role="status" className="text-base text-ink-gray">Writing...</p>}</>}</div></div>
      <div className="mt-3"><Say label="Never..." onSend={put} tour="ai.newNever" /></div>
    </Sheet>);
}

/* ── the order it goes in ── */
function Flow({ id }: { id: ID }) {
  const s = useStore(), a = s.chatAgents.find((x) => x.id === id)!, l = a.flow ?? usualFlow(s.calendars.find((c) => c.id === a.calendarId)?.name), set = (flow: typeof l) => s.updateChatAgent(id, { flow }), put = (words: string) => { const at = l.findIndex((x) => x.kind === 'offer'), n = [...l]; n.splice(at < 0 ? n.length : at, 0, { id: `fl_${Date.now()}`, kind: 'ask', words }); set(n); }, [hear, setHear] = useState(false), q = 'Can I come in this week?', has = (r: RegExp) => l.some((x) => r.test(x.words));
  return (
    <Sheet>
      <ol>{l.slice(0, 5).map((x, i) => <li key={x.id} data-id={x.id} className="animate-in flex min-h-[60px] items-center gap-3 border-b border-line py-2 last:border-0"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-lg font-semibold text-brand-link">{i + 1}</span><span className="min-w-0 flex-1 text-lg leading-6">{x.kind === 'ask' ? askOf(x) : x.kind === 'offer' ? 'Offers two free times' : x.words}</span>{x.kind === 'ask' && <button type="button" aria-label={`Take out: ${x.words}`} onClick={() => set(l.filter((y) => y.id !== x.id))} className="grid h-11 w-9 shrink-0 place-items-center text-ink-gray"><X size={22} /></button>}</li>)}</ol>
      {hear && <div className="mt-3 flex flex-col gap-2.5" data-tour="flow.heard"><Bubble mine>{q}</Bubble><Bubble>{s.tryAgent(id, q).text}</Bubble></div>}
      {!has(/address/i) && <button type="button" data-tour="flow.address" onClick={() => put('the address')} className="mt-3 flex h-14 w-full items-center gap-2.5 rounded-xl border-2 border-dashed border-line-strong px-4 text-lg font-medium"><MessageCircleQuestion size={22} className="text-brand" />Ask for the address first</button>}
      <div className="mt-4"><Go tour="flow.try" run={() => setHear(!hear)}>{hear ? 'Close it' : 'Write to it'}</Go></div>
    </Sheet>);
}

/* ── taught once ── */
const TEACH = 'When I say before I go home: who\'s waiting for an answer, who owes me money, and what\'s on for Sunday?';
function Taught({ first }: { first?: ID }) {
  const s = useStore(), fresh = useNew((x) => x.skills), [id, setId] = useState(first ?? ''), x: Skill | undefined = s.skills.find((y) => y.id === (fresh?.id ?? id)), steps = x ? stepsOf(x.words) : [], [says, setSays] = useState<string[]>([]), [n, setN] = useState(0), need = !!x && /\{who\}/.test(x.words), c = s.contacts.find((y) => y.firstName && !y.tags.includes('team')); useEffect(() => { setSays([]); setN(0); }, [x?.id]);
  useEffect(() => { if (n >= says.length) return; const t = setTimeout(() => setN(n + 1), 700); return () => clearTimeout(t); }, [n, says]);
  if (!x) return <Sheet><p className="flex items-center gap-3 text-xl font-semibold"><BookMarked size={26} className="text-brand" />Say it once</p><p className="my-4 rounded-2xl bg-[#f2f4f7] p-4 text-lg leading-[26px]">{TEACH}</p><Go tour="skill.learn" run={() => setId(teach(TEACH).id)}><Sparkles size={22} />Teach it</Go></Sheet>;
  return (
    <Sheet>
      <p className="flex items-center gap-3 text-xl font-semibold"><BookMarked size={26} className="shrink-0 text-brand" /><span className="min-w-0 flex-1 truncate">{x.name}</span></p>
      {x.kind === 'way' ? <p className="mt-3 text-lg leading-[26px]">{saidSteps(x.words)}</p> : <ol className="mt-2">{steps.map((w, i) => <li key={i} className="border-b border-line py-3 last:border-0"><span className={cx('flex gap-3 text-lg leading-6', n > i ? 'text-ink-gray' : 'text-ink')}><b className="w-5 shrink-0 font-semibold text-brand">{n > i ? <Check size={22} className="text-good" /> : i + 1}</b>{w.replace(/\{who\}/g, c && need ? fullName(c) : 'the customer')}</span>{n > i && says[i] && <span className="animate-in ml-8 mt-1 block text-lg font-medium leading-6">{says[i]}</span>}</li>)}</ol>}
      <div className="mt-4">{x.kind === 'way' ? <Go tour="skill.on" done={x.on ? 'Every message keeps to it' : undefined} run={() => s.changeIn('skills', x.id, { on: true })}>Switch it on</Go> : <Go tour="skill.go" off={n < says.length} run={() => { setN(0); setSays(run(x.id, need ? c?.id : undefined).says); }}>{says.length ? 'Once more' : x.name}</Go>}</div>
    </Sheet>);
}

/* ── what it may look into ── */
const Looks = () => { const s = useStore(); return <Sheet><p className="text-xl font-semibold">What the AI may look into</p><div className="mt-2">{SOURCES.filter((x) => x.id !== 'work' && x.id !== 'board').map((x) => { const on = sees(s, x.id); return <Row key={x.id} id={x.id} head={x.name} sub={on ? x.what : 'Leaves it alone'} on={on} run={() => s.setPref(keyOf(x.id), !on)} right={<Dot on={on} />} />; })}</div></Sheet>; };

/* ── what it wrote ── */
function Wrote({ first }: { first?: ID }) {
  const s = useStore(), l = byNew(s.written), fresh = useNew((x) => x.written), [id, setId] = useState(first ?? ''), [did, setDid] = useState(''), x: Written | undefined = s.written.find((y) => y.id === id), words = s.written.reduce((n, y) => n + countOf(y), 0), color = s.account.color; useEffect(() => { if (fresh) setId(fresh.id); }, [fresh?.id]); useEffect(() => setDid(''), [id, x?.ways]); // eslint-disable-line react-hooks/exhaustive-deps
  if (x) return (
    <Sheet>
      <p className="flex items-center gap-2"><button type="button" aria-label="Back to the list" onClick={() => setId('')} className="-ml-2 grid h-12 w-12 shrink-0 place-items-center text-ink-gray"><ChevronRight size={26} className="rotate-180" /></button><span className="min-w-0 flex-1"><b className="block truncate text-xl font-semibold">{x.ask}</b><span className="block text-base text-ink-gray">{FOR[x.for]}{x.type === 'text' ? `, ${countOf(x)} words` : ''}, way {x.ways}</span></span></p>
      {x.type === 'picture' ? <div className="mt-3 overflow-hidden rounded-xl" key={x.ways}><PhotoArt words={`${x.text}${x.ways % 2 ? '' : ' close up'}`} color={color} height={220} /></div> : <p key={x.ways} className="animate-in mt-3 max-h-[260px] overflow-y-auto whitespace-pre-line rounded-2xl bg-[#f2f4f7] p-4 text-lg leading-[26px]" data-tour="written.text">{x.text}</p>}
      <div className="mt-4 flex gap-3"><button type="button" data-tour="written.again" onClick={() => again(x.id)} className="h-14 min-w-0 flex-1 rounded-xl border-2 border-line-strong text-lg font-semibold">Another way</button><span className="min-w-0 flex-1"><Go tour="written.use" done={did ? 'In use' : undefined} run={() => { const r = takeOver(x.id); if (r) setDid(r.did); }}>Use it</Go></span></div>{did && <p role="status" className="animate-in mt-3 text-center text-base text-ink-muted">{did}</p>}
    </Sheet>);
  return <Sheet><p className="flex items-baseline gap-3"><b className="text-[40px] font-semibold leading-[44px] tabular-nums text-brand-link">{words.toLocaleString('en-US')}</b><span className="text-lg text-ink-muted">words the AI wrote for you</span></p><div className="mt-2">{l.slice(0, 4).map((y) => <Row key={y.id} id={y.id} head={aboutOf(y).replace(/^./, (c) => c.toUpperCase())} sub={`${y.type === 'picture' ? 'A picture' : FOR[y.for]}, ${onDate(y.at).replace(/, \d{4}$/, '')}, ${atHour(y.at)}`} run={() => setId(y.id)} right={<ChevronRight size={24} className="shrink-0 text-ink-gray" />} />)}</div></Sheet>;
}

/* ── how good a lead is ── */
/** The newest leads, each with its number. One press, and it says why. */
function Leads({ first }: { first?: ID }) {
  const s = useStore(), [ids] = useState(() => { const paid = new Set(S().invoices.filter((v) => v.status === 'paid').map((v) => v.contactId)), l = [...S().contacts].filter((c) => c.id === first || (!paid.has(c.id) && !c.tags.includes('team') && !c.dnd)).sort((a, b) => +(b.id === first) - +(a.id === first) || +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 4).map((c) => c.id); return l.sort((a, b) => scoreOf(S(), b).n - scoreOf(S(), a).n); }), [on, setOn] = useState(first ?? ids[0] ?? ''), color = (n: number) => (n >= 70 ? '#12b76a' : n >= 45 ? '#f79009' : '#98a2b3');
  return <Sheet><p className="text-xl font-semibold">Whom to call first</p><div className="mt-1">{ids.map((id) => { const c = s.contacts.find((x) => x.id === id), x = scoreOf(s, id); return c && <div key={id} className="border-b border-line last:border-0"><button type="button" data-id={id} aria-expanded={on === id} onClick={() => setOn(on === id ? '' : id)} className="flex min-h-[68px] w-full items-center gap-3.5 text-left"><b className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-lg font-semibold text-white" style={{ background: color(x.n) }}>{x.n}</b><span className="min-w-0 flex-1 truncate text-lg font-medium">{fullName(c)}</span><ChevronRight size={24} className={cx('shrink-0 text-ink-gray transition-transform', on === id && 'rotate-90')} /></button>{on === id && <ul className="animate-in space-y-1.5 pb-3 pl-[62px]">{x.why.map((w) => <li key={w} className="text-base leading-[22px] text-ink-muted">{w.charAt(0).toUpperCase() + w.slice(1)}</li>)}<li><button type="button" data-tour="lead.open" onClick={() => to('contact.card', { who: id })} className="flex min-h-11 items-center gap-1 text-lg font-semibold text-brand-link">Open {c.firstName || c.lastName}<ChevronRight size={20} /></button></li></ul>}</div>; })}</div></Sheet>;
}

const voice = (k: Kit) => k.s.voiceAgents.find((x) => x.published) ?? k.s.voiceAgents[0], chat = (a: Args, k: Kit) => { const w = low(a.agent); return (w && k.s.chatAgents.find((x) => x.name.toLowerCase().includes(w))) || k.s.chatAgents[0]; };
const near = <T extends { id: string }>(l: T[], w: string, text: (x: T) => string) => { const q = w.split(/\W+/).filter((x) => x.length > 3); return q.length ? l.find((x) => q.some((y) => text(x).toLowerCase().includes(y.slice(0, 6)))) : undefined; };
export const pieces: Piece[] = [
  { name: 'call.notes', label: 'Voice AI', shows: 'a call the AI wrote up: a score out of 10 with a tip, what it was about, what comes next, and Save Updates puts it all on the customer', needs: { 'who?': 'whose call' }, at: '/ai/voice?tab=logs', wide: 370,
    ready: (a, k) => { const p = a.who ? k.person(a.who) : undefined; return { ...a, id: callFor(k.s, p?.id)?.id ?? callFor(k.s)?.id }; }, draw: (a, k) => { const c = k.s.calls.find((x) => x.id === a.id) ?? callFor(k.s); return c ? <Notes key={c.id} id={c.id} /> : <Empty>No call yet.</Empty>; },
    try: 'press Save Updates, then open the customer: it stands there', for: ['call.notes', 'call.save', 'call.outcome', 'phone.after'], next: ['contact.card', 'phone.pass'] },
  { name: 'phone.pass', label: 'Voice AI', shows: 'when the AI on the phone gives the call to a person, to whom, and how it sounds', needs: { 'when?': 'the case' }, at: '/ai/voice', wide: 370,
    ready: (a, k) => ({ ...a, id: near(k.s.transfers, low(a.when), (x) => x.when)?.id ?? k.s.transfers.find((x) => x.on)?.id ?? k.s.transfers[0]?.id }), draw: (a, k) => { const v = voice(k); return v ? <Pass agentId={v.id} first={String(a.id ?? '')} /> : <Empty>No AI on the phone yet.</Empty>; },
    try: 'pick a case and a person, then press Hear it', for: ['transfer.*'], next: ['call.notes', 'phone.spam'] },
  { name: 'phone.tongue', label: 'Voice AI', shows: 'somebody calls in Spanish, French or Russian, and the AI answers in it, with the English under every line', needs: { 'language?': '' }, at: '/ai/voice', wide: 370,
    draw: (a, k) => <Abroad key={low(a.language)} first={isTongue(String(a.language ?? '')) ?? 'Spanish'} agentId={voice(k)?.id} />, try: 'press Let it answer, and read along', for: ['phone.language'], next: ['day', 'call.notes'] },
  { name: 'phone.spam', label: 'Voice AI', shows: 'the spam calls the AI hung up on, so nobody had to pick up', at: '/ai/voice', wide: 370, draw: () => <Kept />, try: 'press one to let it through', for: ['phone.spam'], next: ['phone.pass', 'call.notes'] },
  { name: 'agent.never', label: 'Conversation AI', shows: 'what the AI in the chats may never do, and a customer who tries it anyway', needs: { 'agent?': 'its name' }, at: '/ai/conversation?tab=agents', wide: 370,
    draw: (a, k) => { const g = chat(a, k); return g ? <Never key={g.id} id={g.id} /> : <Empty>No AI for the chats yet.</Empty>; }, try: 'press one and see how it answers, or write your own under it', for: ['boundary.*'], next: ['agent.talk', 'agent.order'] },
  { name: 'agent.order', label: 'Conversation AI', shows: 'the order the AI goes in with a customer: what it asks first, then the times', needs: { 'agent?': 'its name' }, at: '/ai/conversation?tab=agents', wide: 370,
    draw: (a, k) => { const g = chat(a, k); return g ? <Flow key={g.id} id={g.id} /> : <Empty>No AI for the chats yet.</Empty>; }, try: 'put a question in front, then press Write to it', for: ['flow.*'], next: ['agent.talk', 'agent.never'] },
  { name: 'skill.once', label: 'Ask AI', shows: 'he says once how he does something, and from then on it\'s one press', needs: { 'which?': 'one it knows already' }, at: '/ask-ai', wide: 370,
    ready: (a, k) => ({ ...a, id: near(k.s.skills, low(a.which), (x) => x.name)?.id }), draw: (a) => <Taught key={String(a.id ?? '')} first={a.id as string | undefined} />, try: 'press Teach it, then the button with its name', for: ['skill.*'], next: ['ask.sees', 'office.morning'] },
  { name: 'ask.sees', label: 'Ask AI', shows: 'what the AI may look into, each with its own switch', at: '/ask-ai', wide: 370, draw: () => <Looks />, try: 'switch Money off, and ask it who owes you', for: ['ask.sees'], next: ['skill.once'] },
  { name: 'lead.score', label: 'Contacts', shows: 'the newest leads, each with a score out of 100 and why: whom to call first', needs: { 'who?': 'one lead' }, at: '/contacts', wide: 370,
    ready: (a, k) => ({ ...a, id: a.who ? k.person(a.who)?.id : undefined }), draw: (a) => <Leads key={String(a.id ?? '')} first={a.id as string | undefined} />, try: 'press one, and it says why', for: ['lead.score'], next: ['contact.card', 'office.job'] },
  { name: 'written.list', label: 'Content AI', shows: 'everything the AI wrote: posts, emails, articles, pictures, and one more way of each', needs: { 'which?': 'words out of it' }, at: '/ai/content', wide: 370,
    ready: (a, k) => ({ ...a, id: near(byNew(k.s.written), low(a.which), (x) => x.ask)?.id }), draw: (a) => <Wrote key={String(a.id ?? '')} first={a.id as string | undefined} />, try: 'open one, press Another way, then Use it', for: ['written.*'], next: ['skill.once'] },
];
