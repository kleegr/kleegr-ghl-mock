/** The windows at the left of the document editor: what can go in, the pages, the values, who signs, ready blocks, the money, and how it goes out. */
import { useState, type ReactNode } from 'react';
import { create } from 'zustand';
import { CalendarDays, CheckSquare, Copy, CreditCard, GripHorizontal, Heading, ImageIcon, List, PenLine, Plus, ReceiptText, Search, SeparatorHorizontal, Table2, TextCursorInput, Trash2, Type, Video, X, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { ID, Paper, PaperPiece } from '@/types';
import { cx } from '@/utils';
import { perVisitor } from '@/utils/perVisitor';
import type { useDrag } from '@/modules/office/drag';
import { again, blocks, hasProducts, NAMES, pagesOf, sumOf, type Kind, type Values } from '../lib/pieces';
import { cash, nameOf } from '../lib/words';
import { CustomerField } from './CustomerField';
import { FIELD, Label, Toggle } from './parts';
import { Piece } from './Pieces';

/** What he's writing, before it's saved. */
export type Doc = Pick<Paper, 'title' | 'contactId'> & Partial<Pick<Paper, 'id' | 'createdAt' | 'more' | 'order' | 'pay' | 'mail' | 'look' | 'values' | 'value'>> & { pieces: PaperPiece[] };
export type PanelId = 'add' | 'pages' | 'values' | 'people' | 'library' | 'money' | 'settings';
export interface PanelProps { doc: Doc; put: (p: Partial<Doc>) => void; add: (l: PaperPiece[]) => void; insert: (k: Kind) => void; values: Values; drag: ReturnType<typeof useDrag>; page: number; toPage: (i: number) => void; newPage: (at: number) => void; close: () => void }
export const WIDE: PanelId[] = ['add', 'library'];

export function Panel({ id, title, line, close, children }: { id: PanelId; title: string; line?: string; close: () => void; children: ReactNode }) {
  return (
    <aside data-tour="payments.paperPanel" aria-label={title} className={cx('flex h-full min-h-0 shrink-0 flex-col border-r border-line bg-surface', WIDE.includes(id) ? 'w-[400px]' : id === 'money' || id === 'settings' ? 'w-[350px]' : 'w-[315px]')}>
      <header className="flex min-h-[58px] shrink-0 items-center justify-between gap-2 border-b border-line px-[22px] py-2.5"><div><h2 className="text-lg font-semibold leading-6 text-ink">{title}</h2>{line && <p className="text-13 text-ink-muted">{line}</p>}</div><button type="button" aria-label={`Close ${title}`} onClick={close} className="grid h-8 w-8 place-items-center rounded-md text-ink-muted hover:bg-surface-sunken"><X size={18} /></button></header>
      <div className="min-h-0 flex-1 overflow-y-auto px-[22px] py-4">{children}</div>
    </aside>
  );
}

const BLOCKS: [Kind, LucideIcon][] = [['text', Type], ['image', ImageIcon], ['video', Video], ['table', Table2], ['products', ReceiptText], ['break', SeparatorHorizontal], ['heading', Heading], ['list', List]];
const FIELDS: [Kind, LucideIcon][] = [['signature', PenLine], ['field', TextCursorInput], ['date', CalendarDays], ['initials', Type], ['check', CheckSquare], ['card', CreditCard]];
export function AddPanel({ insert, drag, close }: PanelProps) {
  const tile = (blue?: boolean) => ([k, I]: [Kind, LucideIcon]) => <div key={k} role="button" tabIndex={0} aria-label={`Add ${NAMES[k]}`} data-id={`add_${k}`} {...drag.card(`new:${k}`)} onClick={() => insert(k)} onKeyDown={(e) => e.key === 'Enter' && insert(k)} className="flex h-[112px] cursor-grab flex-col items-center rounded-md border border-line-strong bg-surface pt-2 text-13 font-medium hover:border-brand hover:shadow-card"><GripHorizontal size={16} className="text-ink-subtle" /><I size={34} strokeWidth={1.5} className={cx('mt-1.5', blue ? 'text-brand-link' : 'text-ink-strong')} /><span className={cx('mt-auto pb-3', blue ? 'text-brand-link' : 'text-ink-strong')}>{NAMES[k]}</span></div>;
  return <Panel id="add" title="Add an Element" close={close}><p className="mb-2 text-xs font-medium uppercase text-ink-muted">Blocks</p><div className="grid grid-cols-3 gap-2.5">{BLOCKS.map(tile())}</div><p className="mb-2 mt-7 text-xs font-medium uppercase text-ink-muted">Fillable fields</p><div className="grid grid-cols-3 gap-2.5">{FIELDS.map(tile(true))}</div></Panel>;
}

export function PagesPanel({ doc, values, page, toPage, newPage, drag, close }: PanelProps) {
  const account = useStore((s) => s.account), pages = pagesOf(doc.pieces), plus = (at: number) => <button key={`p${at}`} type="button" aria-label={at ? `Add a page after page ${at}` : 'Add a page in front'} onClick={() => newPage(at)} className="mx-auto my-4 grid h-7 w-7 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><Plus size={18} /></button>;
  return (
    <Panel id="pages" title="Pages" close={close}>
      {plus(0)}
      {pages.map((l, i) => <div key={i}>
        <div {...drag.card(`page:${i}`)} data-drop={`page:${i}`} className="mx-auto flex w-[182px] cursor-pointer">
          <span className={cx('flex h-[58px] w-6 shrink-0 flex-col items-center rounded-l pt-2 text-13 font-semibold text-white', page === i ? 'bg-brand' : 'bg-[#667085]')}>{i + 1}<span className="mt-1 text-xs leading-[8px]">::<br />::</span></span>
          <div role="button" tabIndex={0} aria-label={`Page ${i + 1}`} aria-current={page === i ? 'page' : undefined} onClick={() => toPage(i)} onKeyDown={(e) => e.key === 'Enter' && toPage(i)} className={cx('h-[196px] w-[152px] overflow-hidden border bg-surface', page === i ? 'border-brand' : 'border-line-strong')}><div aria-hidden className="pointer-events-none w-[757px] origin-top-left space-y-4 p-14" style={{ transform: 'scale(.2)' }}>{l.map((p) => <Piece key={p.id} p={p} account={account} values={values} />)}</div></div>
        </div>
        {plus(i + 1)}
      </div>)}
    </Panel>
  );
}

export function ValuesPanel({ doc, put, values, close }: PanelProps) {
  const say = useStore((s) => s.pushToast), [q, setQ] = useState(''), [name, setName] = useState<string | null>(null), own = doc.values ?? [], l = Object.entries(values).filter(([k, v]) => `${k} ${v}`.toLowerCase().includes(q.toLowerCase()));
  const save = () => { const n = (name ?? '').trim().replace(/[^\w]+/g, '_'); if (n && !own.some((x) => x.name === n)) put({ values: [...own, { name: n, value: '' }] }); setName(null); };
  return (
    <Panel id="values" title="Document variables" close={close}>
      <div className="flex gap-1.5"><label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded border border-line-strong px-3 text-ink-gray"><Search size={14} /><input aria-label="Search variables" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" /></label><button type="button" aria-label="Add a variable" onClick={() => setName('')} className="grid h-9 w-11 place-items-center rounded border border-line-strong text-ink-strong hover:bg-surface-sunken"><Plus size={17} /></button></div>
      {name !== null && <div className="mt-3 flex gap-1.5"><input autoFocus aria-label="Name of the variable" placeholder="start_day" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} className={FIELD} /><button type="button" data-id="value_add" onClick={save} className="h-10 rounded-lg bg-brand px-3 text-sm font-medium text-white">Add</button></div>}
      {l.map(([k, v]) => { const mine = own.find((x) => `document.${x.name}` === k); return (
        <div key={k} className="mt-5"><p className="mb-1.5 flex items-center justify-between text-13 text-ink-strong">{k}{mine && <button type="button" aria-label={`Delete ${k}`} onClick={() => put({ values: own.filter((x) => x !== mine) })} className="text-ink-gray hover:text-bad"><Trash2 size={13} /></button>}</p>
          <div className="flex h-9 rounded border border-line-strong"><input aria-label={`Value of ${k}`} readOnly={!mine} value={v} placeholder="What stands there" onChange={(e) => put({ values: own.map((x) => (x === mine ? { ...x, value: e.target.value } : x)) })} className="min-w-0 flex-1 rounded-l bg-transparent px-3 text-sm text-ink-muted outline-none" /><button type="button" aria-label={`Copy {{${k}}}`} onClick={() => { void navigator.clipboard?.writeText(`{{${k}}}`).catch(() => undefined); say({ title: 'Copied', description: `Put {{${k}}} anywhere in the text`, variant: 'success' }); }} className="grid w-11 place-items-center border-l border-line-strong text-ink-strong hover:bg-surface-sunken"><Copy size={15} /></button></div></div>); })}
    </Panel>
  );
}

export function PeoplePanel({ doc, put, close }: PanelProps) {
  const contacts = useStore((s) => s.contacts), more = doc.more ?? [], [adding, setAdding] = useState(false);
  return (
    <Panel id="people" title="Recipients" close={close}>
      <Toggle label="Set signing order" on={!!doc.order} onChange={(order) => put({ order })}>One after the other: the next one gets it when the one before has signed.</Toggle>
      <div className="mt-5 border-t border-line pt-5"><p className="mb-2 flex items-center justify-between text-sm font-semibold text-ink">Primary Client{!adding && <button type="button" onClick={() => setAdding(true)} className="flex items-center gap-1 text-13 font-medium text-brand-link"><Plus size={14} />Add New Client</button>}</p>
        <CustomerField value={doc.contactId} onChange={(contactId) => put({ contactId })} />
        {more.map((id, i) => <p key={id} className="mt-2.5 flex h-10 items-center gap-2.5 rounded-lg border border-line px-3 text-sm text-ink">{doc.order && <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand-link">{i + 2}</span>}<span className="min-w-0 flex-1 truncate">{nameOf(contacts, id)}</span><button type="button" aria-label={`Take out ${nameOf(contacts, id)}`} onClick={() => put({ more: more.filter((x) => x !== id) })} className="text-ink-gray hover:text-bad"><X size={16} /></button></p>)}
        {adding && <div className="mt-2.5" data-id="second_client"><CustomerField value="" onChange={(id: ID) => { if (id && id !== doc.contactId && !more.includes(id)) { put({ more: [...more, id] }); setAdding(false); } }} /></div>}
      </div>
    </Panel>
  );
}

/** Blocks he kept for the next paper. */
export const useKeptBlocks = perVisitor(create<{ list: { id: string; name: string; pieces: PaperPiece[] }[] }>(() => ({ list: [] })));
export function LibraryPanel({ add, values, close }: PanelProps) {
  const account = useStore((s) => s.account), products = useStore((s) => s.products), users = useStore((s) => s.users), kept = useKeptBlocks((s) => s.list), [tab, setTab] = useState<'custom' | 'featured'>('featured'), [q, setQ] = useState('');
  const l = (tab === 'custom' ? kept.map((k) => ({ id: k.id, name: k.name, make: () => again(k.pieces) })) : blocks(account, products, users)).filter((b) => b.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Panel id="library" title="Content Library" line="Ready blocks. A press puts one onto the page." close={close}>
      <div role="tablist" aria-label="Content Library" className="grid h-9 grid-cols-2 overflow-hidden rounded border border-line-strong text-sm font-medium">{([['custom', 'Custom'], ['featured', 'Featured']] as const).map(([k, w]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={tab === k ? 'bg-surface text-ink' : 'bg-surface-behind text-ink-muted'}>{w}</button>)}</div>
      <label className="mt-3.5 flex h-9 items-center gap-2 rounded border border-line-strong px-3 text-ink-gray"><input aria-label="Search blocks" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" /></label>
      <div className="mt-4 grid grid-cols-2 gap-3.5">{l.map((b) => <span key={b.id} className="relative block">{tab === 'custom' && <button type="button" aria-label={`Take ${b.name} out of the library`} onClick={() => useKeptBlocks.setState((k) => ({ list: k.list.filter((x) => x.id !== b.id) }))} className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded border border-line bg-surface text-ink-gray hover:text-ink"><X size={14} /></button>}<button type="button" aria-label={`Put in ${b.name}`} onClick={() => add(b.make())} className="group block w-full rounded-md border border-line bg-surface p-1.5 text-left shadow-card hover:border-brand"><span className="block h-[168px] overflow-hidden rounded border border-line"><span aria-hidden className="pointer-events-none block w-[560px] origin-top-left space-y-4 p-7" style={{ transform: 'scale(.28)' }}>{b.make().map((p) => <Piece key={p.id} p={p} account={account} values={values} />)}</span></span><span className="block px-1 py-3 text-sm font-medium text-ink-strong group-hover:text-brand-link">{b.name}</span></button></span>)}</div>
      {!l.length && <p className="py-12 text-center text-sm text-ink-gray">{tab === 'custom' && !q ? 'Nothing kept yet. Press a block on the page, then the star.' : 'Nothing fits this search.'}</p>}
    </Panel>
  );
}

export function MoneyPanel({ doc, put, close }: PanelProps) {
  const pay = doc.pay ?? {}, set = (p: Partial<NonNullable<Doc['pay']>>) => put({ pay: { ...pay, ...p } }), list = hasProducts(doc.pieces), all = list ? sumOf(doc.pieces) : doc.value ?? 0, parts = pay.parts ?? [], sum = parts.reduce((n, p) => n + p.percent, 0);
  const choice = (label: string, on: boolean, run: () => void) => <button type="button" role="radio" aria-checked={on} onClick={run} className={cx('flex h-[50px] items-center gap-2.5 rounded-lg border px-4 text-sm font-medium', on ? 'border-brand text-brand-link' : 'border-line text-ink-muted')}><span className={cx('grid h-4 w-4 place-items-center rounded-full border', on ? 'border-brand' : 'border-line-strong')}>{on && <span className="h-2 w-2 rounded-full bg-brand" />}</span>{label}</button>;
  return (
    <Panel id="money" title="Payment Settings" close={close}>
      <h3 className="text-[15px] font-medium text-ink">Invoice Type</h3><p className="mt-1 text-sm leading-[22px] text-ink-muted">Recurring payments come again by themselves. One time products are charged once.</p>
      <div role="radiogroup" aria-label="Invoice Type" className="mt-3.5 grid grid-cols-2 gap-6">{choice('One Time', !pay.every, () => set({ every: undefined }))}{choice('Recurring', !!pay.every, () => set({ every: 'monthly', parts: undefined }))}</div>
      <div className="mt-6 border-t border-line pt-5">{list ? <p className="flex justify-between text-sm text-ink-muted">Out of the product list<b className="font-semibold text-ink">{cash(all)}</b></p> : <Label text="Amount"><input type="number" min="0" step="0.01" aria-label="Amount" value={doc.value ?? ''} placeholder="0.00" onChange={(e) => put({ value: e.target.value ? Number(e.target.value) : undefined })} className={FIELD} /></Label>}</div>
      <div className="mt-5 space-y-5 border-t border-line pt-5">
        <Toggle label="Enable Direct Payment" on={!!pay.now} onChange={(now) => set({ now, ...(now && { send: false }) })}>He pays on his phone right after he signs</Toggle>
        <Toggle label="Enable Send Invoice" on={!!pay.send} onChange={(send) => set({ send, ...(send && { now: false }) })}>The invoice goes out by itself after he signs</Toggle>
        <Toggle label="Enable auto payment" on={!!pay.auto && !!pay.every} onChange={(auto) => set({ auto, ...(auto && { every: 'monthly' }) })}>The card he pays the first one with pays the next ones too</Toggle>
      </div>
      {!pay.every && <div className="mt-5 border-t border-line pt-4">
        {parts.map((p, i) => <div key={i} className="mb-2 flex items-center gap-2"><input aria-label={`Name of part ${i + 1}`} value={p.name} onChange={(e) => set({ parts: parts.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })} className={FIELD} /><input type="number" min="0" max="100" aria-label={`Percent of part ${i + 1}`} value={p.percent} onChange={(e) => set({ parts: parts.map((x, k) => (k === i ? { ...x, percent: Number(e.target.value) } : x)) })} className={cx(FIELD, '!w-[74px]')} /><span className="text-sm text-ink-gray">%</span><button type="button" aria-label={`Take out part ${i + 1}`} onClick={() => { const l = parts.filter((_, k) => k !== i); set({ parts: l.length > 1 ? l : undefined }); }} className="text-ink-gray hover:text-bad"><X size={16} /></button></div>)}
        {parts.length > 0 && sum !== 100 && <p className="mb-2 text-13 text-bad">The parts make {sum}%, it should be 100%.</p>}
        <button type="button" onClick={() => set({ parts: parts.length ? [...parts, { name: `Part ${parts.length + 1}`, percent: Math.max(0, 100 - sum) }] : [{ name: 'When you sign', percent: 50 }, { name: 'When it\'s done', percent: 50 }] })} className="flex items-center gap-1.5 text-sm font-medium text-ink-strong hover:text-brand-link"><CalendarDays size={15} />{parts.length ? 'Add a part' : 'Add Payment Schedule'}</button>
      </div>}
    </Panel>
  );
}

export function SettingsPanel({ doc, put, close }: PanelProps) {
  const account = useStore((s) => s.account), mail = doc.mail ?? {}, own = mail.from !== undefined, set = (p: Partial<NonNullable<Doc['mail']>>) => put({ mail: { ...mail, ...p } }), box = cx(FIELD, 'disabled:bg-surface-sunken disabled:text-ink-subtle');
  return (
    <Panel id="settings" title="Document settings" close={close}>
      <Toggle label="Override Email Configuration" on={own} onChange={(on) => put({ mail: on ? { ...mail, from: account.name, email: account.email } : { subject: mail.subject } })} />
      <Label text="From Name" className="mt-5"><input disabled={!own} aria-label="From Name" value={mail.from ?? ''} placeholder={account.name} onChange={(e) => set({ from: e.target.value })} className={box} /></Label>
      <Label text="From Email" className="mt-4"><input disabled={!own} aria-label="From Email" value={mail.email ?? ''} placeholder={account.email} onChange={(e) => set({ email: e.target.value })} className={box} /></Label>
      <div className="mt-6 border-t border-line pt-5"><Label text="Email Subject"><input aria-label="Email Subject" value={mail.subject ?? `${account.name}: ${doc.title}`} onChange={(e) => set({ subject: e.target.value })} className={box} /></Label></div>
    </Panel>
  );
}
