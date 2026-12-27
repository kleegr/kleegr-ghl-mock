/** "Test Audio": a call with the agent as a written talk, line by line, with the clock running. When it's over, it stands in the calls and what was agreed is real. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Check, Mic, Phone, PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { useStore } from '@/store/useStore';
import type { ID, VoiceAgent } from '@/types';
import { low, PhoneTalk, type Why } from './call';
import { both, isTongue, TongueTalk } from './more/tongues';
import { clockOf, lineMs, Lines, type Said } from './TalkDrawer';
import { useBottom, useOpen } from './parts';
import { noteTest } from './testCalls';
import { PhoneFace, Ringing } from './PhoneFace';

type End = NonNullable<ReturnType<PhoneTalk['finish']>>; /** An ordinary call, or one in another language. */ type Talk = Pick<PhoneTalk, 'over' | 'next' | 'hear'> & { lines: { who: 'caller' | 'us'; text: string; en?: string }[]; finish: (sec?: number) => End | undefined };
export function TestCall({ agent, onCall }: { agent: VoiceAgent; onCall?: (callId: ID) => void }) {
  const s = useStore(), open = useOpen(), services = s.products.filter((p) => p.kind === 'service'), [why, setWhy] = useState(services[0]?.id ?? 'unknown'), [talk, setTalk] = useState<Talk | null>(null), [lines, setLines] = useState<Said[]>([]), [sec, setSec] = useState(0), [end, setEnd] = useState<End | null>(null), [mine, setMine] = useState(''), [way, setWay] = useState<'web' | 'phone'>('web'), [number, setNumber] = useState(''), [bad, setBad] = useState(''), [rings, setRings] = useState(false), began = useRef(0), timer = useRef(0), live = useRef(false), box = useBottom(lines.length);
  const show = (t: Talk) => setLines(t.lines.map((l) => ({ who: l.who === 'us' ? 'us' : 'them', text: both(l) })));
  const finish = useCallback((t: Talk) => { window.clearTimeout(timer.current); const e = t.finish((performance.now() - began.current) / 1000); setTalk(null); setEnd(e ?? null); if (e?.contactId) noteTest(e.callId); }, []);
  useEffect(() => { if (!talk) return; const t = window.setInterval(() => setSec((performance.now() - began.current) / 1000), 250); return () => window.clearInterval(t); }, [talk]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** The caller speaks, then the AI, each as long as the words take. */
  const go = (t: Talk) => {
    timer.current = window.setTimeout(() => {
      if (live.current) return; if (t.over) { finish(t); return; } const w = t.next(); if (!w) return;
      const before = t.lines.length; t.hear(w); const all = t.lines; setLines(all.slice(0, before + 1).map((l) => ({ who: l.who === 'us' ? 'us' : 'them', text: both(l) })));
      timer.current = window.setTimeout(() => { show(t); go(t); }, lineMs(w));
    }, lineMs(t.lines[t.lines.length - 1].text));
  };
  /** Only 555 numbers ring here, and what rings is the phone on the screen. */
  const dial = () => { const d = number.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); if (d.length < 7) { setBad('Type the whole number, with the area code.'); return; } if (d.slice(-7, -4) !== '555') { setBad('Here at the booth only a made-up number rings, one with 555 in it, like 845 555 0123. In your own Kleegr it calls your real phone.'); return; } setBad(''); setNumber(`(${(d.length === 10 ? d.slice(0, 3) : '845')}) 555-${d.slice(-4)}`); setRings(true); };
  const start = () => { setRings(false); const tongue = isTongue(why), t: Talk = tongue ? new TongueTalk(tongue, agent.id) : new PhoneTalk(useStore.getState, agent.id, (services.some((p) => p.id === why) ? 'service' : why) as Why, { serviceId: why }); live.current = why === 'self'; began.current = performance.now(); setSec(0); setEnd(null); setTalk(t); show(t); if (why !== 'self') go(t); };
  /** He takes over as the caller: the script stops, and it answers him. */
  const speak = () => { const w = mine.trim(); if (!w || !talk) return; live.current = true; window.clearTimeout(timer.current); setMine(''); talk.hear(w); const n = talk.lines.length; setLines(talk.lines.slice(0, n - 1).map((l) => ({ who: l.who === 'us' ? 'us' : 'them', text: both(l) }))); timer.current = window.setTimeout(() => { show(talk); if (talk.over) timer.current = window.setTimeout(() => finish(talk), 1800); }, 800); };
  const stop = () => { if (!talk) return; if (talk.lines.length < 2) { window.clearTimeout(timer.current); setTalk(null); setLines([]); return; } finish(talk); };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-lg bg-surface" data-tour="voice.test">
      <div className="flex h-9 shrink-0 items-center justify-between bg-gradient-to-r from-[#a5a8ff] via-[#c4a1ff] to-[#d977d9] px-4 text-sm font-medium text-white">Test Audio{talk && <span className="tabular-nums" role="timer">{clockOf(sec)}</span>}</div>
      {!talk && !end && rings && <Ringing from={s.account.name} number={s.phoneNumbers.find((x) => x.id === agent.numberId)?.number ?? s.phoneNumbers[0]?.number ?? s.account.phone} to={number} onAnswer={start} onNo={() => setRings(false)} />}
      {!talk && !end && !rings && (
        <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-5 py-6 text-center">
          <label className="w-full text-left text-sm font-medium text-ink">Who calls?<SelectField tall label="Who calls" className="mt-2 w-full" value={why} onChange={setWhy} options={[...services.slice(0, 5).map((p) => ({ value: p.id, label: `Somebody asks about ${low(p.name)}` })), { value: 'unknown', label: 'Somebody asks what it doesn\'t know' }, { value: 'angry', label: 'Somebody who isn\'t happy' }, ...(agent.langs ?? []).map((t) => ({ value: t, label: `Somebody who speaks ${t}` })), { value: 'spam', label: 'Somebody nobody wants to talk to' }, { value: 'self', label: 'I\'m the caller' }]} /></label>
          <div role="tablist" aria-label="How to try it" className="mt-5 flex w-full rounded-lg bg-[#f2f4f7] p-1">{([['web', 'Web Call'], ['phone', 'Phone Call']] as const).map(([k, w]) => <button key={k} type="button" role="tab" aria-selected={way === k} data-tour={`voice.way.${k}`} onClick={() => { setWay(k); setBad(''); }} className={`h-9 flex-1 rounded-md text-sm font-semibold ${way === k ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted'}`}>{w}</button>)}</div>
          {way === 'web' ? <><span className="mt-7 grid h-[68px] w-[68px] place-items-center rounded-full bg-brand-soft"><span className="grid h-12 w-12 place-items-center rounded-full bg-[#d1e0ff] text-ink"><Mic size={20} /></span></span>
          <p className="mt-4 text-base font-semibold text-ink">Start Web Call</p><p className="mt-1.5 max-w-[260px] text-13 leading-5 text-ink-gray">You read along while they talk. You can cut in and be the caller yourself. What it books really stands on your calendar.</p>
          <Button variant="secondary" className="mt-6 w-full rounded-lg" onClick={start} data-tour="voice.startCall"><Mic size={15} />Start Web Call</Button></>
          : <form className="mt-6 w-full text-left" onSubmit={(e) => { e.preventDefault(); dial(); }}><label className="block text-sm font-medium text-ink">Test by calling your phone<input type="tel" value={number} onChange={(e) => { setNumber(e.target.value); setBad(''); }} aria-label="Your phone number" placeholder="845 555 0123" data-tour="voice.number" className="field mt-2 h-11 text-base" /></label><p role="status" className={`mt-2 text-13 leading-5 ${bad ? 'text-bad' : 'text-ink-gray'}`}>{bad || 'Nothing really rings at the booth. The call comes on the phone here on the screen. In your own Kleegr your real phone rings.'}</p><Button type="submit" className="mt-4 w-full rounded-lg" data-tour="voice.callMe"><Phone size={15} />Call me</Button></form>}
        </div>
      )}
      {(talk || end) && (
        <div ref={box} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {way === 'phone' ? <PhoneFace number={number} time={clockOf(sec)} over={!talk}><Lines lines={lines} us={agent.voice} them={why === 'self' ? 'You' : 'Caller'} /></PhoneFace> : <Lines lines={lines} us={agent.voice} them="Caller" />}
          {end && (
            <div className="mt-4 rounded-lg border border-line bg-surface-sunken p-3.5" data-tour="voice.result">
              <p className="text-13 font-semibold text-ink-strong">The call is over, {clockOf(sec)}</p><p className="mt-1 text-sm text-ink-muted">{end.summary}</p>
              <ul className="mt-2.5 space-y-1">{end.did.map((d) => <li key={d} className="flex items-start gap-2 text-sm text-ink"><Check size={15} className="mt-0.5 shrink-0 text-good" />{d}</li>)}</ul>
              <div className="mt-3 flex flex-wrap gap-2">
                {end.contactId && <Button size="sm" variant="secondary" onClick={() => { const v = useStore.getState().conversations.find((c) => c.contactId === end.contactId); open({ path: '/conversations', focus: v ? ['conversation', v.id] : undefined }); }}>Open in the inbox</Button>}
                {end.did.some((d) => /^Booked/.test(d)) && <Button size="sm" variant="secondary" onClick={() => { const a = [...useStore.getState().appointments].filter((x) => x.contactId === end.contactId).sort((x, y) => (y.createdAt ?? '').localeCompare(x.createdAt ?? ''))[0]; open({ path: '/calendars', focus: a ? ['appointment', a.id] : undefined }); }}><CalendarDays size={14} />See the calendar</Button>}
                {onCall && end.contactId && <Button size="sm" variant="ghost" onClick={() => onCall(end.callId)}>Read the call</Button>}
              </div>
            </div>
          )}
        </div>
      )}
      {talk && (
        <div className="shrink-0 border-t border-line p-3">
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); speak(); }}><input value={mine} onChange={(e) => setMine(e.target.value)} aria-label="Say something as the caller" placeholder="Say something as the caller" className="field h-10" data-tour="voice.say" /><button type="button" onClick={stop} data-tour="voice.hangUp" aria-label="Hang up" className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-bad px-3 text-13 font-semibold text-white hover:bg-bad/90"><PhoneOff size={15} />Hang up</button></form>
        </div>
      )}
      {end && !talk && <div className="shrink-0 border-t border-line p-3"><Button className="w-full rounded-lg" onClick={() => { setEnd(null); setLines([]); }}>New call</Button></div>}
    </div>
  );
}
