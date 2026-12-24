import { BatteryFull, Check, ChevronLeft, PhoneOff, Send, Signal, Wifi } from 'lucide-react';
import { Phone } from '@/people/Phone';
import { useStore } from '@/store/useStore';
import { usd } from '@/store/base';
import { cx } from '@/utils';
import { signUpForm, startOf, useWatch, watch, whatOf } from './director';

const clock = (t: number) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M/, '');

/** The customer's side: what he does, and what comes back to him. Once he's in the system it's his own phone, the same one as everywhere. */
export function HisPhone() {
  const { scene, shown, contactId, since } = useWatch(), here = useStore((s) => s.contacts.some((c) => c.id === contactId));
  if (scene === 'messages' && since > 0 && here && contactId) return <Phone contactId={contactId} />;
  return (
    <div data-tour="watch.phone" className="flex h-[620px] max-h-full w-[306px] shrink-0 flex-col rounded-[46px] bg-[#15171c] p-[9px] shadow-[0_24px_48px_-12px_rgb(16_24_40/0.35)] ring-1 ring-black/40">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[38px] bg-white">
        <div className="relative flex h-10 shrink-0 items-center justify-between bg-[#f6f6f8] px-6 text-13 font-semibold text-[#111]"><span>{clock(shown || Date.now())}</span><span className="absolute left-1/2 top-1/2 h-[18px] w-[78px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#15171c]" /><span className="flex items-center gap-1"><Signal size={13} /><Wifi size={13} /><BatteryFull size={16} /></span></div>
        {scene === 'form' ? <SignUp /> : scene === 'call' ? <Calling /> : scene === 'pay' || scene === 'estimate' ? <Paper /> : <Writing />}
        <div className="flex h-4 shrink-0 items-center justify-center bg-[#f6f6f8]"><span className="h-1 w-24 rounded-full bg-black/70" /></div>
      </div>
    </div>
  );
}

function Business({ sub }: { sub?: string }) {
  const a = useStore((s) => s.account);
  return <div className="flex items-center gap-2.5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white" style={{ background: a.color }}>{a.logoText}</span><span className="min-w-0"><span className="block truncate text-sm font-semibold text-ink">{a.name}</span><span className="block truncate text-xs text-ink-gray">{sub ?? a.phone}</span></span></div>;
}

/** Before he's in the system: he writes his first text. */
function Writing() {
  const { contactId, phase, typed, words, workflowId, who } = useWatch(), all = useStore((s) => s.messages), talks = useStore((s) => s.conversations), free = phase === 'ready' || phase === 'hands', box = free ? words : typed;
  const mine = new Set(talks.filter((c) => c.contactId === contactId).map((c) => c.id)), list = all.filter((m) => mine.has(m.conversationId) && !m.event && !m.draft && m.channel !== 'call').slice(-5);
  return (
    <>
      <div className="flex shrink-0 items-center gap-1 border-b border-black/5 bg-[#f6f6f8] px-3 pb-2 pt-1"><ChevronLeft size={20} className="text-[#2f7cf6]" /><Business /></div>
      <div data-said className="no-bar flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-hidden px-3 py-3">{list.map((m) => <span key={m.id} className={cx('max-w-[84%] rounded-[18px] px-3 py-2 text-sm leading-[19px]', m.direction === 'inbound' ? 'self-end rounded-br-[5px] bg-[#34a853] text-white' : 'self-start rounded-bl-[5px] bg-[#e9e9ee] text-[#111]')}>{m.body}</span>)}</div>
      <form className="flex shrink-0 items-end gap-2 bg-[#f6f6f8] px-3 py-2" onSubmit={(e) => { e.preventDefault(); if (words.trim()) void watch.start({ workflowId, who, words, hands: true }); }}>
        {free ? <textarea aria-label="His text" data-tour="watch.words" rows={Math.min(4, 1 + Math.floor(words.length / 25))} value={words} onChange={(e) => useWatch.setState({ words: e.target.value, phase: 'hands' })} className="min-h-[36px] min-w-0 flex-1 resize-none rounded-[18px] border border-line-strong bg-white px-3 py-2 text-sm leading-[19px] text-ink outline-none focus:border-brand" /> : <span className={cx('min-h-[36px] min-w-0 flex-1 rounded-[18px] border border-line-strong bg-white px-3 py-2 text-sm leading-[19px]', box ? 'text-ink' : 'text-ink-subtle')}>{box || 'Text message'}</span>}
        <button type="submit" aria-label="Send the text" data-tour="watch.send" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#34a853] text-white"><Send size={16} /></button>
      </form>
    </>
  );
}

function SignUp() {
  const { phase, words, who, typed, since } = useWatch(), account = useStore((s) => s.account), forms = useStore((s) => s.forms), form = signUpForm(useStore((s) => s.workflows.find((x) => x.id === useWatch.getState().workflowId)), { forms }), what = whatOf(form), free = phase === 'ready' || phase === 'hands', set = useWatch.setState;
  if (since) return <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center"><span className="grid h-14 w-14 place-items-center rounded-full text-white" style={{ background: account.color }}><Check size={28} /></span><p className="text-lg font-semibold text-ink">{form?.thanks ?? 'Thank you!'}</p></div>;
  const field = 'mt-1 h-10 w-full rounded-lg border border-line-strong bg-white px-3 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20';
  return (
    <form className="no-bar flex min-h-0 flex-1 flex-col overflow-y-auto" onSubmit={(e) => { e.preventDefault(); if (who.trim()) void watch.start({ workflowId: useWatch.getState().workflowId, who, words, hands: true }); }}>
      <div className="shrink-0 px-5 pb-4 pt-5 text-white" style={{ background: account.color }}><p className="text-base font-semibold leading-5">{account.name}</p><p className="mt-1 text-13 opacity-90">{account.trade}</p></div>
      <div className="flex flex-1 flex-col gap-3 px-5 py-4">
        <p className="text-base font-semibold text-ink">Sign up</p>
        <label className="text-13 font-medium text-ink-strong">Your name<input name="name" className={field} value={who} readOnly={!free} onFocus={(e) => e.target.select()} onChange={(e) => set({ who: e.target.value, phase: 'hands' })} data-tour="watch.name" /></label>
        <fieldset><legend className="text-13 font-medium text-ink-strong">{what?.name ?? 'What do you need?'}</legend><div className="mt-1.5 flex flex-col gap-1.5">{(what?.options ?? [words]).slice(0, 5).map((o) => { const me = (free ? words : typed.length >= words.length ? words : '') === o; return <button key={o} type="button" role="radio" aria-checked={me} onClick={() => free && set({ words: o, phase: 'hands' })} className={cx('rounded-lg border px-3 py-2 text-left text-sm', me ? 'font-semibold text-white' : 'border-line-strong bg-white text-ink')} style={me ? { background: account.color, borderColor: account.color } : undefined}>{o}</button>; })}</div></fieldset>
        <button type="submit" data-tour="watch.send" className="mt-1 h-11 rounded-lg text-[15px] font-semibold text-white" style={{ background: account.color }}>{(form as { button?: string })?.button ?? 'Sign up'}</button>
      </div>
    </form>
  );
}

function Calling() {
  const { since, phase } = useWatch(), account = useStore((s) => s.account);
  return <div className="flex flex-1 flex-col items-center justify-between bg-[#1d2939] px-6 py-10 text-white"><div className="text-center"><span className="mx-auto grid h-20 w-20 place-items-center rounded-full text-2xl font-semibold" style={{ background: account.color }}>{account.logoText}</span><p className="mt-4 text-xl font-semibold">{account.name}</p><p className="mt-1 text-[15px] opacity-80" role="status">{since ? 'No answer' : phase === 'ready' ? account.phone : 'Calling…'}</p></div><span className={cx('grid h-16 w-16 place-items-center rounded-full bg-[#dc2626]', phase === 'acting' && 'animate-pulse')}><PhoneOff size={26} /></span></div>;
}

function Paper() {
  const { scene, since, refId, workflowId, paper, who } = useWatch(), account = useStore((s) => s.account), v = useStore((s) => s.invoices.find((x) => x.id === refId)), e = useStore((s) => s.estimates.find((x) => x.id === refId)), x = v ?? e, name = x?.name ?? paper?.name, total = x?.total ?? paper?.total, pay = scene === 'pay';
  if (since) return <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center"><span className="grid h-14 w-14 place-items-center rounded-full bg-good text-white"><Check size={28} /></span><p className="text-lg font-semibold text-ink">{pay ? `Paid ${total ? usd(total) : ''}` : 'You said yes'}</p></div>;
  return <div className="flex flex-1 flex-col gap-3 px-5 py-5"><Business sub={pay ? 'Invoice' : 'Estimate'} /><div className="mt-2 rounded-xl border border-line p-4"><p className="text-sm text-ink-muted">For {who}</p><p className="mt-0.5 text-[15px] font-semibold leading-5 text-ink">{name}</p><p className="mt-3 border-t border-line pt-3 text-[30px] font-semibold leading-9 text-ink">{total ? usd(total) : ''}</p></div><button type="button" data-tour="watch.send" onClick={() => void watch.start({ workflowId })} className="mt-auto h-12 rounded-xl text-base font-semibold text-white" style={{ background: account.color }}>{pay ? 'Pay now' : 'Yes, go ahead'}</button></div>;
}
