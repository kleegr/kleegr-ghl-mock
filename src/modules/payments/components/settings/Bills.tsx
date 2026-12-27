/** The pages of the invoice settings: how bills go out, what comes along from the price list, reminders, his own fields, the logo. */
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Images, Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import type { BillField, BillReminder, Side } from '@/data/more/money';
import { useFrame } from '@/frame/parts';
import { usePref } from '@/modules/settings/usePref';
import { billVars, fieldsOn, fillIn, remindOn, sideWords } from '@/store/moneyDeep';
import { estimateWords, invoiceWords, type SendBy } from '@/store/money';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { day, isOpen, nameOf } from '../../lib/words';
import { Values } from '../../more/Values';
import { PickFiles } from '../Extras';
import { AREA, Box, FIELD, Label, Toggle } from '../parts';
import { Mark } from '../Sheet';
import { Card, Long } from './Receipts';
import { CUT } from './Taxes';

/** Stands on every bill, estimate and paper. The same one as in the business profile. */
export function LogoBox() {
  const a = useStore((s) => s.account), say = useStore((s) => s.pushToast), [pic, setPic] = usePref<string>('logo.full', ''), booth = useFrame((s) => s.on), [pick, setPick] = useState(false), input = useRef<HTMLInputElement>(null);
  const take = (f?: File) => { if (!f) return; if (!f.type.startsWith('image/') || f.size > 2.5e6) return say({ title: 'Take a picture up to 2.5 MB', variant: 'info' }); const r = new FileReader(); r.onload = () => setPic(String(r.result)); r.readAsDataURL(f); };
  return (
    <Box title="Business Logo"><div className="flex flex-wrap items-center gap-4" data-tour="payments.logo"><Mark account={a} size={72} /><div className="min-w-0 flex-1"><p className="text-sm text-ink-muted">{pic ? 'This one stands on your bills, estimates and papers.' : 'Your letters on your color, until you put in a picture.'}</p><div className="mt-2.5 flex flex-wrap gap-2"><Button variant="secondary" onClick={() => setPick(true)}><Images size={16} />From your pictures</Button>{!booth && <><input ref={input} type="file" accept="image/*" hidden aria-label="File for the logo" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} /><Button variant="secondary" onClick={() => input.current?.click()}><Upload size={16} />Upload</Button></>}{pic && <Button variant="ghost" onClick={() => setPic('')}>Take it out</Button>}</div></div></div>
      {pick && <PickFiles title="Your logo" pictures taken={pic ? [pic] : []} onPick={(f) => { setPic(f.id); setPick(false); }} onClose={() => setPick(false)} />}</Box>
  );
}

const TOKENS = ['first', 'amount', 'number', 'for', 'day', 'business'];
/** What goes along when an invoice or an estimate goes out. */
export function BillWords() {
  const b = useStore((s) => s.commerce.bills), set = useStore((s) => s.setCommerce), a = useStore((s) => s.account), s = useStore.getState(), v = useStore((x) => x.invoices.find((y) => y.status === 'draft') ?? x.invoices[0]), e = useStore((x) => x.estimates[0]), put = (p: Partial<typeof b>) => set('bills', p);
  const look = (kind: 'invoice' | 'estimate') => { const x = kind === 'invoice' ? v : e, c = s.contacts.find((y) => y.id === x?.contactId); if (!x) return ''; return b[kind].trim() ? fillIn(b[kind], billVars(c, x, a), s) : kind === 'invoice' ? invoiceWords(c, { ...x, status: 'draft' } as typeof v) : estimateWords(c, x as typeof e); };
  const box = (kind: 'invoice' | 'estimate', title: string, usual: string) => <div data-tour={`payments.says.${kind}`}><Values words={b[kind]} onChange={(w) => put({ [kind]: w })} tokens={TOKENS} label={title} usual={usual} /><p className="mt-2 max-w-[565px] rounded-lg bg-surface-sunken px-3.5 py-2.5 text-sm text-ink-muted">{look(kind)}</p></div>;
  return (
    <Card title="Communications" line="Who your invoices come from, and the words that go with them. You can still change them each time you send one.">
      <div className="grid gap-5 sm:grid-cols-2"><Label text="From Name" hint="Left blank: the business name"><input value={b.fromName} placeholder={a.name} onChange={(x) => put({ fromName: x.target.value })} className={FIELD} /></Label><Label text="From Email" hint="Left blank: the business email"><input type="email" value={b.fromEmail} placeholder={a.email} onChange={(x) => put({ fromEmail: x.target.value })} className={FIELD} /></Label></div>
      <Long text="Subject" line="When it goes by email."><input value={b.subject} placeholder={`Invoice {number}, ${a.name}`} onChange={(x) => put({ subject: x.target.value })} className={FIELD} /></Long>
      {box('invoice', 'With an invoice', "Hi {first}, here's your invoice for {for}, {amount}. You can pay right from your phone.")}
      {box('estimate', 'With an estimate', "Hi {first}, here's the price for {for}: {amount}. Look it over and say yes right on your phone.")}
    </Card>
  );
}
export function BillGoods() {
  const b = useStore((s) => s.commerce.bills), set = useStore((s) => s.setCommerce), p = useStore((s) => s.products.find((x) => x.about && x.price > 0) ?? s.products[0]), line = [b.about && p?.about, b.sku && `No. ${p?.sku ?? 'AB-101'}`].filter(Boolean) as string[];
  return (
    <Card title="Product Settings" line="What happens when you pick something from your products for an invoice or an estimate.">
      <Toggle label="Put its description on the line" on={b.about} onChange={(about) => set('bills', { about })} tour="payments.goodsAbout">What stands under its name on the price list.</Toggle>
      <Toggle label="Put its SKU on the line" on={b.sku} onChange={(sku) => set('bills', { sku })} tour="payments.goodsSku" />
      <Toggle label="Save new items to your products" on={b.keep} onChange={(keep) => set('bills', { keep })} tour="payments.goodsKeep">Something you write on an invoice for the first time stands on the price list from then on.</Toggle>
      {p && <div className="max-w-[565px] rounded-lg border border-line px-4 py-3 text-sm" data-tour="payments.goodsLook"><p className="flex justify-between gap-3 font-medium text-ink"><span>{p.name}</span><span>${p.price}</span></p>{line.map((x) => <p key={x} className="text-13 text-ink-gray">{x}</p>)}</div>}
    </Card>
  );
}

const SIDES: { id: Side; label: string }[] = [{ id: 'before', label: 'days before it\'s due' }, { id: 'on', label: 'on the due day' }, { id: 'after', label: 'days after it was due' }], BY: { id: BillReminder['by']; label: string }[] = [{ id: 'chat', label: 'Where you write each other' }, { id: 'sms', label: 'By text' }, { id: 'email', label: 'By email' }, { id: 'whatsapp', label: 'On WhatsApp' }];
export const NEW_WORDS: Record<Side, string> = { before: 'Hi {first}, {amount} for {for} is due on {day}. You can pay right from your phone.', on: 'Hi {first}, {amount} for {for} is due today. One tap and it\'s done.', after: 'Hi {first}, {amount} for {for} is still open. If something isn\'t right with the bill, just write here.' };
/** Before the due day, on it, after it. The automation for late ones stands here too, so nothing goes out twice without him knowing. */
export function Reminders({ onOpen }: { onOpen: (id: string) => void }) {
  const l = useStore((s) => s.billReminders), workflows = useStore((s) => s.workflows), invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), { addTo, changeIn, dropFrom, switchWorkflow, setFocus } = useStore.getState(), go = useNavigate(), order = { before: -1, on: 0, after: 1 }, rows = [...l].sort((a, b) => order[a.side] * (a.days || 0.5) - order[b.side] * (b.days || 0.5));
  const rules = workflows.filter((w) => w.triggers?.some((t) => t.kind === 'invoice.overdue')), next = invoices.filter((v) => isOpen(v) && !v.quiet && !v.fail).flatMap((v) => l.filter((r) => r.on).map((r) => ({ v, r, at: remindOn(v, r) }))).filter((x) => x.at > Date.now()).sort((a, b) => a.at - b.at);
  return (
    <Card title="Reminder Settings" line="They go out by themselves for every invoice that isn't paid, and stop the minute it is.">
      <div className="space-y-4" data-tour="payments.remindList">
        {rows.map((r) => <div key={r.id} data-id={r.id} className="rounded-lg border border-line p-4"><div className="flex flex-wrap items-center gap-2.5"><Toggle label={sideWords(r)} on={r.on} onChange={(on) => changeIn('billReminders', r.id, { on })} /><button type="button" aria-label={`Delete ${sideWords(r)}`} onClick={() => dropFrom('billReminders', r.id)} className={cx(CUT, 'ml-auto')}><Trash2 size={16} /></button></div>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">{r.side !== 'on' && <input aria-label={`How many days, ${sideWords(r)}`} type="number" min="1" max="60" value={r.days} onChange={(e) => changeIn('billReminders', r.id, { days: Math.max(1, Math.min(60, Math.round(Number(e.target.value) || 1))) })} className={cx(FIELD, '!w-20')} />}<select aria-label={`When, ${sideWords(r)}`} value={r.side} onChange={(e) => changeIn('billReminders', r.id, { side: e.target.value as Side, days: e.target.value === 'on' ? 0 : r.days || 3 })} className={cx(FIELD, '!w-52')}>{SIDES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select><select aria-label={`How, ${sideWords(r)}`} value={r.by} onChange={(e) => changeIn('billReminders', r.id, { by: e.target.value as SendBy })} className={cx(FIELD, '!w-56')}>{BY.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select></div>
          <div className="mt-3"><Values words={r.words} onChange={(words) => changeIn('billReminders', r.id, { words })} tokens={TOKENS} label={`Words, ${sideWords(r)}`} quiet /></div></div>)}
        <Button variant="secondary" size="lg" data-tour="payments.addReminder" onClick={() => addTo('billReminders', { side: 'after', days: Math.max(0, ...l.filter((r) => r.side === 'after').map((r) => r.days)) + 7, by: 'chat', words: NEW_WORDS.after, on: true })}><Plus size={16} />Add new reminder</Button>
      </div>
      {rules.map((w) => <div key={w.id} data-id={w.id} className="border-t border-line pt-5"><Toggle label={w.name} on={w.status === 'published'} onChange={(on) => switchWorkflow(w.id, on)} tour="payments.reminders">An automation of yours. It begins when an invoice is late, and on that day no other reminder goes out.</Toggle><button type="button" onClick={() => { setFocus('workflow', w.id); go('/automations'); }} className="ml-14 mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-link">Open it<ArrowRight size={15} /></button></div>)}
      <div className="border-t border-line pt-5" data-tour="payments.remindNext"><p className="text-sm font-medium text-ink">What goes out next</p>{next.length ? <ul className="mt-2 max-w-[640px] divide-y divide-line rounded-lg border border-line text-sm">{next.slice(0, 5).map((x) => <li key={`${x.v.id}${x.r.id}`}><button type="button" onClick={() => onOpen(x.v.id)} className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-surface-sunken"><span className="min-w-0 truncate text-ink">{nameOf(contacts, x.v.contactId)}, {x.v.number}</span><span className="shrink-0 text-ink-muted">{day(x.at)}</span></button></li>)}{next.length > 5 && <li className="px-3.5 py-2 text-ink-gray">and {next.length - 5} more</li>}</ul> : <p className="mt-1 text-sm text-ink-muted">{l.some((r) => r.on) ? 'Nothing in the next days.' : 'Nothing. Switch one on, and you see here who gets it and when.'}</p>}</div>
    </Card>
  );
}

const ON: { id: BillField['on']; label: string }[] = [{ id: 'invoice', label: 'On invoices' }, { id: 'estimate', label: 'On estimates' }, { id: 'both', label: 'On both' }];
export function BillFields() {
  const l = useStore((s) => s.billFields), { addTo, changeIn, dropFrom } = useStore.getState(), [name, setName] = useState(''), add = () => { if (!name.trim()) return; addTo('billFields', { name: name.trim(), usual: '', on: 'both' }); setName(''); }, v = useStore((s) => s.invoices[0]), shown = v ? fieldsOn(l, 'invoice', v.fields) : [];
  return (
    <Card title="Billing Custom Fields" line="Fields of your own. They stand on the invoice the customer gets, next to its number and its day.">
      <div className="max-w-[720px] space-y-3" data-tour="payments.fields">
        <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1fr)_150px_40px] gap-3 text-xs font-medium text-ink-gray sm:grid"><span>Name</span><span>Stands there when nothing else was put in</span><span>Where</span><span /></div>
        {l.map((f) => <div key={f.id} data-id={f.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_40px] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_150px_40px]"><input aria-label={`Name of ${f.name}`} value={f.name} onChange={(e) => changeIn('billFields', f.id, { name: e.target.value })} className={FIELD} /><input aria-label={`Usual ${f.name}`} value={f.usual} placeholder="Empty" onChange={(e) => changeIn('billFields', f.id, { usual: e.target.value })} className={FIELD} /><select aria-label={`Where ${f.name} stands`} value={f.on} onChange={(e) => changeIn('billFields', f.id, { on: e.target.value as BillField['on'] })} className={cx(FIELD, 'max-sm:hidden')}>{ON.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select><button type="button" aria-label={`Delete ${f.name}`} onClick={() => dropFrom('billFields', f.id)} className={CUT}><Trash2 size={16} /></button></div>)}
        {!l.length && <p className="text-sm text-ink-muted">No field yet.</p>}
        <div className="flex gap-3 border-t border-line pt-4"><input aria-label="Name of a new field" value={name} placeholder="PO number" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') add(); }} className={FIELD} /><Button variant="secondary" size="lg" disabled={!name.trim()} data-tour="payments.addField" onClick={add}><Plus size={16} />Add</Button></div>
        <p className="text-sm text-ink-muted">You fill them in when you write the invoice.{shown.length ? ` On ${v.number} it says: ${shown.map(([a, b]) => `${a} ${b}`).join(', ')}.` : ''}</p>
      </div>
    </Card>
  );
}
