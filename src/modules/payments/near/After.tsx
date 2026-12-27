/** The big pieces of what runs by itself around a bill: reminders, his own fields, a card that doesn't go through, a paper anybody can sign. The store and its actions are the ones of the real pages. */
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Link2, Send, X } from 'lucide-react';
import { firstField, type BillField } from '@/data/more/money';
import { byPress } from '@/frame/steady';
import { Switch } from '@/modules/automations/shared';
import { Big, WIDE } from '@/modules/automations/near/bits';
import '@/modules/automations/near/near.css';
import { usd } from '@/store/base';
import { plainName } from '@/store/money';
import { billVars, fieldsOn, fillIn, remindOn, sideWords, triesOf } from '@/store/moneyDeep';
import { useStore } from '@/store/useStore';
import type { Contact, ID, Invoice } from '@/types';
import { cx } from '@/utils';
import { Theirs } from '../components/CustomerPhone';
import { Mark } from '../components/Sheet';
import { host, slug } from '../lib/words';
import { cents, full, trade } from './cast';
import { Bubble, Good, Tick, useLater, Whose } from './bits';

const of = (id?: ID) => (s: ReturnType<typeof useStore.getState>) => s.contacts.find((c) => c.id === id);
const dayOf = (t: number) => new Date(t).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

/** Three words in time, each with its switch and its day. What the customer reads stands under it. */
export function Remind({ id }: { id: ID }) {
  const v = useStore((s) => s.invoices.find((x) => x.id === id)), c = useStore(of(v?.contactId)), l = useStore((s) => s.billReminders), s = useStore.getState(), [at, setAt] = useState<ID>(), [sent, setSent] = useState<ID>(), [touched, setTouched] = useState(false);
  if (!v) return null; const rows = [...l].sort((x, y) => (x.side === 'before' ? -x.days : x.days) - (y.side === 'before' ? -y.days : y.days)).slice(0, 4), r = l.find((x) => x.id === at) ?? rows.find((x) => x.on);
  return (
    <div data-real data-tour="payments.nearRemind" className="bg-surface pb-3" style={{ width: WIDE }}>
      <Whose who={full(c)} what={`${usd(v.total)}, due ${dayOf(+new Date(v.dueAt))}`} />
      <div className="mt-2">{rows.map((x, i) => { const t = remindOn(v, x), over = t < Date.now(); return <div key={x.id} data-id={x.id} className="flex min-h-[56px] items-center gap-2 border-t border-line pl-4 pr-2"><p className="min-w-0 flex-1"><span className={cx('block text-[17px] font-semibold leading-[22px]', x.on ? 'text-ink' : 'text-ink-gray')}>{sideWords(x)}</span><span className="block text-[14px] leading-[18px] text-ink-muted">{over ? 'that day went by for this bill' : dayOf(t)}</span></p><span className={cx('near-switch', !touched && !i && !x.on && 'near-calls rounded-full')}><Switch on={x.on} onChange={(y) => { setTouched(true); setSent(undefined); setAt(y ? x.id : undefined); s.changeIn('billReminders', x.id, { on: y }); }} label={sideWords(x)} /></span></div>; })}</div>
      <div className="space-y-2.5 border-t border-line px-3 pt-2.5">{r ? <><Bubble key={r.id} text={fillIn(r.words, billVars(c as Contact, v, s.account), s)} most={22} />{sent === r.id ? <Good>{c?.firstName || 'The customer'} has it</Good> : <Big on={() => { s.remindBill(v.id, r.id); setSent(r.id); }}><Send size={20} />Send it now</Big>}</> : <p className="py-2 text-center text-[16px] leading-5 text-ink-muted">Switch one on. It goes out by itself.</p>}</div>
    </div>
  );
}

/** What stands at such a field, for this customer. */
const LIKE: [RegExp, (c?: Contact) => string][] = [[/address|property|street/i, (c) => c?.street || '14 Garfield Road'], [/apartment/i, () => '3B'], [/mileage/i, () => '61,200'], [/year/i, () => String(new Date().getFullYear() - 1)], [/table|room/i, () => 'The back room'], [/served|who/i, () => useStore.getState().users[1]?.name.split(' ')[0] ?? 'Sarah'], [/insurance/i, () => 'Fidelis Care'], [/permit/i, () => 'B-0418'], [/licen/i, () => 'H-20418'], [/policy/i, () => 'HO-77120'], [/loan|matter/i, () => '26-0418'], [/./, () => '4512']];
const like = (name: string, c?: Contact) => LIKE.find(([re]) => re.test(name))![1](c);
/** The bill the customer gets, and his own lines on it. A tick, and it stands there. */
export function Fields({ id }: { id: ID }) {
  const v = useStore((s) => s.invoices.find((x) => x.id === id)), c = useStore(of(v?.contactId)), l = useStore((s) => s.billFields), account = useStore((s) => s.account), [touched, setTouched] = useState(false);
  if (!v) return null; const has = l.filter((f) => f.on !== 'estimate'), on = fieldsOn(l, 'invoice', v.fields), more = [firstField(trade()), 'PO number', 'Job address', 'Ordered by'].filter((n, i, a) => a.indexOf(n) === i && !has.some((f) => f.name.toLowerCase() === n.toLowerCase())), rows: (Pick<BillField, 'name'> & { id?: ID })[] = [...has.slice(-3), ...more.map((name) => ({ name }))].slice(0, 3);
  const press = (f: { id?: ID; name: string }) => { setTouched(true); const s = useStore.getState(), fid = f.id ?? s.addTo('billFields', { name: f.name, usual: '', on: 'both' }).id, now = s.invoices.find((x) => x.id === id)!, is = on.some(([n]) => n === f.name); s.updateInvoice(id, { fields: { ...now.fields, [fid]: is ? '' : f.name === 'Ordered by' ? full(c) : like(f.name, c) } }); };
  return (
    <div data-real data-tour="payments.nearField" className="bg-surface pb-1" style={{ width: WIDE }}>
      <div className="mx-3 mt-3 rounded-xl border border-line px-3.5 pb-3 pt-3 shadow-card">
        <div className="flex items-center justify-between gap-3"><span className="flex min-w-0 items-center gap-2.5"><Mark account={account} size={34} /><span className="min-w-0 truncate text-[16px] font-semibold text-ink">{account.name}</span></span></div>
        <div className="mt-2.5 flex items-baseline justify-between gap-3"><span className="min-w-0 truncate text-[17px] text-ink">{full(c)}</span><b className="shrink-0 text-[24px] font-semibold tracking-[-0.01em] tabular-nums text-ink">{usd(v.total)}</b></div>
        <div className="mt-1.5 min-h-[28px] border-t border-line pt-1.5">{on.length ? on.slice(-4).map(([n, x]) => <p key={n} className="near-in flex justify-between gap-3 text-[16px] leading-7"><span className="shrink-0 text-ink-muted">{n}</span><b className="min-w-0 truncate font-semibold text-ink">{x}</b></p>) : <p className="text-[15px] leading-6 text-ink-gray">Your own lines come here</p>}</div>
      </div>
      <div className="mt-3">{rows.map((f, i) => { const now = on.find(([n]) => n === f.name); return <Tick key={f.name} on={!!now} name={f.name} side="" calls={!touched && !i && !now} press={() => press(f)} />; })}</div>
    </div>
  );
}

/** Somebody pays every month, and one day the card doesn't go through. What happens then, step by step. */
export function Fails({ id }: { id: ID }) {
  const v0 = useStore((s) => s.invoices.find((x) => x.id === id)), invoices = useStore((s) => s.invoices), how = useStore((s) => s.commerce.repeats), c = useStore(of(v0?.contactId)), s = useStore.getState();
  // the newest bill of the same thing: the one that failed, by his finger or by the assistant
  const v: Invoice | undefined = v0 && (invoices.find((x) => x.contactId === v0.contactId && x.fail && plainName(x) === plainName(v0)) ?? v0), at = v?.fail?.at, plan = useMemo(() => (v?.fail ? triesOf(how, { ...v, fail: { at: v.fail.at, tries: [] } }) : []), [at, how.tries]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!v) return null; const paid = v.status === 'paid' && !!v.fail, n = v.fail?.tries.length ?? 0, over = !!v.fail?.over && !paid;
  const row = (key: string, day: string, words: string, is: 'bad' | 'good' | 'next' | '') => <li key={key} className="flex min-h-[44px] items-center gap-3 px-4"><span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full', is === 'bad' ? 'bg-[#d92d20] text-white' : is === 'good' ? 'bg-good text-white' : is === 'next' ? 'border-2 border-brand' : 'border-2 border-line-strong')}>{is === 'bad' ? <X size={17} strokeWidth={3} /> : is === 'good' ? <Check size={17} strokeWidth={3} /> : null}</span><span className={cx('min-w-0 flex-1 text-[16px] leading-5', is ? 'font-semibold text-ink' : 'text-ink-muted')}>{words}</span><span className="shrink-0 text-[15px] text-ink-muted">{day}</span></li>;
  const short = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), won = paid ? n - 1 : -1;
  return (
    <div data-real data-tour="payments.nearFails" className="bg-surface pb-3" style={{ width: WIDE }}>
      <Whose who={full(c)} what={`${plainName(v)}, ${usd(cents(v.total))}${/month/i.test(plainName(v)) ? '' : ' a month'}`} />
      {!v.fail ? <><p className="mx-3 mt-3 flex min-h-[56px] items-center justify-between gap-3 rounded-xl bg-good-soft px-3.5 text-[17px] font-semibold text-good"><span>The card pays by itself</span><Check size={22} strokeWidth={3} /></p><p className="px-4 pt-2.5 text-[16px] leading-[21px] text-ink-muted">{how.tries.length ? `If not, it's tried again after ${how.tries.map((x) => x.days).join(', ').replace(/, (\d+)$/, ' and $1')} day${how.tries.length === 1 && how.tries[0].days === 1 ? '' : 's'}${how.giveUp ? ', then it ends' : ''}.` : how.giveUp ? 'If not, it ends right away.' : 'If not, the bill stays open.'}</p><div className="mt-3 px-3"><Big on={() => { s.cardFails(v.id); }}>And if the card doesn't go through?</Big></div></>
        : <><ol className="mt-2.5 border-t border-line pt-1.5">{row('0', 'today', "It didn't go through", 'bad')}{plan.map((x, i) => row(String(i + 1), short(x.at), i === won ? 'It went through' : i < n ? "It didn't go through" : x.last ? 'The last try' : 'Tried again', i === won ? 'good' : i < n ? 'bad' : i === n && !paid && !over ? 'next' : ''))}{how.giveUp && !paid && row('x', '', 'Then it\'s cancelled', over ? 'bad' : '')}</ol>
          <div className="mt-2 px-3">{paid ? <Good>Paid, and it goes on</Good> : over ? <p className="near-in flex min-h-[48px] items-center justify-center rounded-xl bg-surface-sunken px-3 text-center text-[17px] font-semibold text-ink">{v.stoppedAt ? `${c?.firstName || 'The customer'} got a word about it` : 'The bill stays open'}</p> : <div className="space-y-2"><Big on={() => s.tryCard(v.id)}>{n >= plan.length ? 'What comes then?' : 'Let the days go by'}</Big><Big soft on={() => s.tryCard(v.id, true)}>A new card, it works</Big></div>}</div></>}
    </div>
  );
}

/** One link for everybody: whoever opens it puts in a name and signs, and stands in the customers. */
export function OpenLink({ id }: { id: ID }) {
  const all = useStore((s) => s.publicPapers), [came] = useState(() => new Set(all.map((x) => x.id))), t = all.find((x) => !came.has(x.id)) ?? all.find((x) => x.id === id), account = useStore((s) => s.account), papers = useStore((s) => s.papers), signed = papers.filter((d) => d.open === t?.id), [open, setOpen] = useState(false), n = useRef(signed.length), [fresh, setFresh] = useState<ID>(), later = useLater(), contacts = useStore((s) => s.contacts);
  useEffect(() => { if (signed.length > n.current) { setFresh(signed.find((d) => +new Date(d.signedAt ?? 0) > Date.now() - 5000)?.id ?? signed[0].id); later(() => setOpen(false), 2400); } n.current = signed.length; }, [signed.length]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!t) return null; const d = signed.find((x) => x.id === fresh);
  if (open) return <div data-real data-tour="payments.nearOpen" className="relative" style={{ width: WIDE, height: 430 }}><Theirs kind="open" id={t.id} />{!d && <button type="button" aria-label="Back" {...byPress(() => setOpen(false))} className="absolute right-3 top-3 grid h-11 w-11 touch-manipulation place-items-center rounded-full bg-surface-sunken text-ink-muted"><ArrowLeft size={22} /></button>}</div>;
  return (
    <div data-real data-tour="payments.nearOpen" data-id={t.id} className="bg-surface px-4 pb-3 pt-3.5" style={{ width: WIDE }}>
      <div className="flex items-start justify-between gap-3"><h2 className="min-w-0 text-[20px] font-semibold leading-6 tracking-[-0.01em] text-ink">{t.title}</h2><span className="near-switch shrink-0"><Switch on={t.on} onChange={(on) => useStore.getState().changeIn('publicPapers', t.id, { on })} label="The link works" /></span></div>
      <p className="mt-1.5 line-clamp-3 text-[16px] leading-[21px] text-ink-muted">{t.body.split('\n').filter(Boolean)[0]}</p>
      <p className="mt-2.5 flex min-h-12 items-center gap-2.5 rounded-xl bg-brand-soft px-3 py-2 text-[15px] font-medium leading-5 text-brand-link"><Link2 size={21} className="shrink-0" /><span className="min-w-0">{`${host(account.website)}/sign/${slug(t.title)}`.split('/').map((x, i) => <Fragment key={i}>{i > 0 && <>/<wbr /></>}{x}</Fragment>)}</span></p>
      {d ? <div className="near-in mt-3 rounded-xl bg-good-soft px-3.5 py-3 text-good"><p className="text-[18px] font-semibold leading-6">{full(contacts.find((c) => c.id === d.contactId))} signed it</p><p className="text-[15px] leading-5">just now, and stands in your customers</p></div> : <p className="mt-3 text-[16px] leading-5 text-ink-muted">One link for everybody who comes in. {signed.length ? `${signed.length} signed it.` : ''}</p>}
      <div className="mt-3"><Big soft={!!d || !t.on} on={() => { if (!t.on) { useStore.getState().changeIn('publicPapers', t.id, { on: true }); return; } setFresh(undefined); setOpen(true); }}>{!t.on ? 'Switch it on' : d ? 'Once more' : 'Open it like a customer'}</Big></div>
    </div>
  );
}
