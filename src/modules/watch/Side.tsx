import { useState, type ReactNode } from 'react';
import { ArrowUp, Check, FileText, Globe, MessageCircle, PhoneMissed, Receipt, type LucideIcon } from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { usd } from '@/store/base';
import { act, be, ideas, openThings, useLive, writes } from '@/people/live';
import { Thread } from '@/components/talk/Thread';
import { Avatar } from '@/components/ui/primitives';
import { useGo } from '@/components/shell/useGo';
import { cx } from '@/utils';
import { signUpForm, startOf, useWatch, watch, whatOf, type Thing } from './director';

/**
 * The customer's side of it, seen from inside Kleegr: the form he fills in, the call nobody picked up, the bill he pays, and from then on the talk with him as it stands in the inbox.
 * What he writes comes in there, what goes out by itself stands there too. No phone beside it (ORDER.md A12).
 */
export function Side({ done, next }: { done: Thing[]; next: boolean }) {
  const { scene, contactId, since, who, phase, typed, workflowId } = useWatch(), contact = useStore((s) => s.contacts.find((c) => c.id === contactId)), wf = useStore((s) => s.workflows.find((x) => x.id === workflowId)), form = useStore((s) => signUpForm(wf, { forms: s.forms })), go = useGo();
  const out = done.filter((x) => x.tile === 'talk').length, n = done.filter((x) => x.tile === 'talk').length, talk = scene === 'messages', begins = phase === 'ready' || phase === 'hands' || phase === 'acting';
  const [Icon, place, path]: [LucideIcon, string, string] = scene === 'form' ? [Globe, 'Website, the form', '/sites'] : scene === 'call' ? [PhoneMissed, 'Calls', '/conversations'] : scene === 'pay' ? [Receipt, 'Invoices', '/payments'] : scene === 'estimate' ? [FileText, 'Estimates', '/payments'] : [MessageCircle, 'Conversations', '/conversations'];
  return (
    <section data-tile="talk" data-tour="watch.talk" aria-label={place} className={cx('relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border bg-surface transition-[border-color,box-shadow] duration-300', out ? 'border-brand-line shadow-pop' : next || begins ? 'border-brand' : 'border-line')}>
      {n > 0 && <span key={n} aria-hidden className="watch-ring pointer-events-none absolute inset-0 z-10 rounded-xl" />}
      <button type="button" onClick={() => go(path, talk && contact ? ['conversation', contact.id] : undefined)} title={`Open ${place}`} className="flex shrink-0 items-start gap-2 border-b border-line px-3.5 pb-2.5 pt-3 text-left">
        <span className="min-w-0 flex-1"><span className="flex items-center gap-1.5 text-13 font-medium text-ink-gray"><Icon size={15} strokeWidth={2} />{place}</span>
          <span className="mt-1.5 flex items-center gap-2.5">{scene === 'form' ? <span className="truncate text-[17px] font-semibold leading-8 text-ink">{form?.name ?? 'Sign up'}</span> : <><Avatar name={who} size="sm" /><span className="min-w-0"><b className="block truncate text-[17px] font-semibold leading-5 text-ink">{who}</b><span className="block text-13 leading-4 text-ink-gray">{contact?.phone ?? 'A new number'}</span></span></>}</span></span>
        {out > 0 && <span key={out} className="watch-check mt-0.5 whitespace-nowrap rounded-full bg-good-soft px-2.5 py-1 text-13 font-semibold text-good" aria-live="polite">{out === 1 ? '1 text went out' : `${out} texts went out`}</span>}
      </button>
      {scene === 'form' ? <SignUp /> : scene === 'call' ? <Calling /> : scene === 'pay' || scene === 'estimate' ? <Paper /> : <>
        {contact ? <Talk contact={contact} typed={typed} /> : <div className="grid min-h-0 flex-1 place-items-end px-3.5 pb-4">{typed ? <Coming name={who} words={typed} /> : <p className="w-full self-center text-center text-sm text-ink-gray">Nobody knows this number yet.</p>}</div>}
        {since > 0 && contact ? <Answer contact={contact} /> : begins && <First />}
      </>}
    </section>
  );
}

/** What he's writing right now. In a second it's in the talk. */
const Coming = ({ name, words }: { name: string; words: string }) => <div className="mx-3.5 mb-3 flex w-auto items-start gap-2.5 self-end justify-self-start"><Avatar name={name} size="sm" /><span className="rounded rounded-tl-none bg-surface-behind px-3 py-2 text-sm text-ink shadow-xs">{words}</span></div>;

function Talk({ contact, typed }: { contact: Contact; typed: string }) {
  const all = useStore((s) => s.messages), talks = useStore((s) => s.conversations), mine = new Set(talks.filter((c) => c.contactId === contact.id && !c.group).map((c) => c.id)), l = all.filter((m) => mine.has(m.conversationId) && !m.draft).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)), chat = ['whatsapp', 'webchat'].includes(l[l.length - 1]?.channel ?? ''), typing = useLive((s) => s.typing[contact.id]);
  // a text shows up when it's sent; only on WhatsApp and in a chat one sees that somebody is writing
  return <div data-said className="flex min-h-0 flex-1 flex-col"><Thread contact={contact} messages={l.slice(-14)} typing={chat && typing !== undefined} />{typed && <Coming name={`${contact.firstName} ${contact.lastName}`.trim()} words={typed} />}</div>;
}

const box = 'min-h-[40px] min-w-0 flex-1 resize-none rounded-lg border border-line-strong bg-white px-3 py-2 text-sm leading-[21px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20', send = 'grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand text-white hover:bg-brand-link disabled:bg-brand-off';
const Foot = ({ label, children }: { label: string; children: ReactNode }) => <div className="shrink-0 border-t border-line bg-surface-panel px-3.5 pb-3 pt-2"><p className="pb-1.5 text-13 font-medium text-ink-muted">{label}</p>{children}</div>;

/** The words it starts with. He can write others. */
function First() {
  const { words, who, workflowId, phase } = useWatch(), w = useStore((s) => s.workflows.find((x) => x.id === workflowId)), free = phase === 'ready' || phase === 'hands';
  if (startOf(w)?.kind !== 'message.in') return null;
  return (
    <Foot label={`${who.split(' ')[0]} writes`}>
      <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (words.trim() && free) void watch.start({ workflowId, who, words, hands: true }); }}>
        <textarea aria-label="His text" data-tour="watch.words" readOnly={!free} rows={Math.min(4, 1 + Math.floor(words.length / 34))} value={free ? words : ''} onChange={(e) => useWatch.setState({ words: e.target.value, phase: 'hands' })} className={box} />
        <button type="submit" aria-label="Send the text" data-tour="watch.send" disabled={!free} className={send}><ArrowUp size={19} /></button>
      </form>
    </Foot>
  );
}

/** He can be the customer: answer, pay, sign, give stars. Until he does, the customer does it by himself. */
function Answer({ contact }: { contact: Contact }) {
  const [t, setT] = useState(''), mine = useLive((s) => s.mine === contact.id), messages = useStore((s) => s.messages), papers = useStore((s) => s.papers), invoices = useStore((s) => s.invoices), estimates = useStore((s) => s.estimates), asked = useStore((s) => s.reviewRequests.some((r) => r.contactId === contact.id && r.status !== 'reviewed')), since = useWatch((s) => s.since), name = contact.firstName || contact.lastName;
  const open = mine ? openThings(contact.id).slice(0, 2) : [], offer = mine && !t ? ideas(contact.id) : []; void messages; void since;
  const say = (w: string) => { if (!w.trim()) return; setT(''); if (!mine) be(contact.id); void writes(contact.id, w.trim(), { at_once: true }); };
  return (
    <Foot label={mine ? `You're ${name} now` : `Answer as ${name}`}>
      {(offer.length > 0 || open.length > 0 || (mine && asked)) && <div className="flex flex-wrap gap-1.5 pb-2">
        {open.map((x) => { const v = invoices.find((y) => y.id === x.id), e = estimates.find((y) => y.id === x.id), d = papers.find((y) => y.id === x.id); return <button key={x.id} type="button" onClick={() => act(contact.id, { do: v ? 'pay' : e ? 'yes' : 'sign', id: x.id } as never)} className="h-9 rounded-lg bg-brand px-3 text-13 font-semibold text-white hover:bg-brand-link">{v ? `Pay ${usd(v.total)}` : e ? `Say yes to ${usd(e.total)}` : `Sign${d?.value ? ` ${usd(d.value)}` : ''}`}</button>; })}
        {mine && asked && <button type="button" onClick={() => act(contact.id, { do: 'review', id: contact.id } as never)} className="h-9 rounded-lg bg-brand px-3 text-13 font-semibold text-white hover:bg-brand-link">Give 5 stars</button>}
        {offer.map((o) => <button key={o} type="button" onClick={() => say(o)} className="min-h-[36px] max-w-full rounded-lg border border-line-strong bg-white px-3 py-1.5 text-left text-13 text-ink-strong hover:bg-surface-sunken">{o}</button>)}
      </div>}
      <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); say(t); }}>
        <textarea aria-label={`Write as ${name}`} data-tour="watch.answer" rows={1} value={t} onFocus={() => { if (!mine) be(contact.id); }} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); say(t); } }} className={box} />
        <button type="submit" aria-label={`Send as ${name}`} disabled={!t.trim()} className={send}><ArrowUp size={19} /></button>
      </form>
    </Foot>
  );
}

function SignUp() {
  const { phase, words, who, typed, since, workflowId } = useWatch(), account = useStore((s) => s.account), forms = useStore((s) => s.forms), form = signUpForm(useStore((s) => s.workflows.find((x) => x.id === workflowId)), { forms }), what = whatOf(form), free = phase === 'ready' || phase === 'hands', set = useWatch.setState;
  if (since) return <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center"><span className="grid h-14 w-14 place-items-center rounded-full text-white" style={{ background: account.color }}><Check size={28} /></span><p className="text-lg font-semibold text-ink">{form?.thanks ?? 'Thank you!'}</p></div>;
  const field = 'mt-1 h-10 w-full rounded-lg border border-line-strong bg-white px-3 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20';
  return (
    <form className="no-bar flex min-h-0 flex-1 flex-col overflow-y-auto" onSubmit={(e) => { e.preventDefault(); if (who.trim()) void watch.start({ workflowId, who, words, hands: true }); }}>
      <div className="shrink-0 px-5 pb-4 pt-5 text-white" style={{ background: account.color }}><p className="text-base font-semibold leading-5">{account.name}</p><p className="mt-1 text-13 opacity-90">{account.trade}</p></div>
      <div className="flex flex-1 flex-col gap-3 px-5 py-4">
        <label className="text-13 font-medium text-ink-strong">Your name<input name="name" className={field} value={who} readOnly={!free} onFocus={(e) => e.target.select()} onChange={(e) => set({ who: e.target.value, phase: 'hands' })} data-tour="watch.name" /></label>
        <fieldset><legend className="text-13 font-medium text-ink-strong">{what?.name ?? 'What do you need?'}</legend><div className="mt-1.5 flex flex-col gap-1.5">{(what?.options ?? [words]).slice(0, 5).map((o) => { const me = (free ? words : typed.length >= words.length ? words : '') === o; return <button key={o} type="button" role="radio" aria-checked={me} onClick={() => free && set({ words: o, phase: 'hands' })} className={cx('min-h-[40px] rounded-lg border px-3 py-2 text-left text-sm', me ? 'font-semibold text-white' : 'border-line-strong bg-white text-ink')} style={me ? { background: account.color, borderColor: account.color } : undefined}>{o}</button>; })}</div></fieldset>
        <button type="submit" data-tour="watch.send" className="mt-1 h-11 shrink-0 rounded-lg text-[15px] font-semibold text-white" style={{ background: account.color }}>{(form as { button?: string })?.button ?? 'Sign up'}</button>
      </div>
    </form>
  );
}

function Calling() {
  const { since, phase, who } = useWatch();
  return <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center"><span className={cx('rounded-full', phase === 'acting' && !since && 'kl-ring')}><Avatar name={who} size="lg" /></span><p role="status" className={cx('text-[17px] font-semibold', since ? 'text-bad' : 'text-ink')}>{since ? 'Nobody picked up' : phase === 'acting' ? `${who.split(' ')[0]} is calling` : `${who.split(' ')[0]} calls, and nobody picks up`}</p></div>;
}

/** The bill or the estimate, as it lies with him. */
function Paper() {
  const { scene, since, refId, workflowId, paper, who } = useWatch(), v = useStore((s) => s.invoices.find((x) => x.id === refId)), e = useStore((s) => s.estimates.find((x) => x.id === refId)), x = v ?? e, name = x?.name ?? paper?.name, total = x?.total ?? paper?.total, pay = scene === 'pay', first = who.split(' ')[0];
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 px-3.5 py-4">
      <div key={String(!!since)} className={cx('rounded-lg border p-4', since ? 'watch-new border-brand-line bg-brand-soft' : 'border-line')}>
        <p className="flex items-center justify-between text-13 text-ink-gray"><span>{x?.number ?? (pay ? 'Invoice' : 'Estimate')}</span><span className={cx('rounded-full px-2 py-0.5 text-xs font-medium', since ? 'bg-good-soft text-good' : 'bg-brand-soft text-brand-link')}>{since ? (pay ? 'Paid' : 'Accepted') : 'Sent'}</span></p>
        <p className="mt-2 text-[15px] font-semibold leading-5 text-ink">{name}</p><p className="mt-3 border-t border-line pt-3 text-[30px] font-semibold leading-9 text-ink">{total ? usd(total) : ''}</p>
      </div>
      {!since && <button type="button" data-tour="watch.send" onClick={() => void watch.start({ workflowId })} className="mt-auto h-11 shrink-0 rounded-lg bg-brand text-[15px] font-semibold text-white hover:bg-brand-link">{pay ? `${first} pays` : `${first} says yes`}</button>}
    </div>
  );
}
