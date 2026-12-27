/** How the pieces of a paper look: on the page while he writes, on the record, and in front of the customer, where the fields can be filled in. */
import type { ReactNode } from 'react';
import { CalendarDays, Check, CreditCard, FileText, ImageIcon, PenLine, Play, TextCursorInput, Type } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { Account, ID, InvoiceLineItem, PaperPiece } from '@/types';
import { cx } from '@/utils';
import { FileLook } from '@/modules/media/Media';
import { PhotoArt } from '@/modules/sites/PhotoArt';
import { filled, initialsOf, sumOf, type Values } from '../lib/pieces';
import { cash } from '../lib/words';
import { Mark } from './Sheet';

const FIELD = { signature: ['Signature', PenLine], field: ['Text Field', TextCursorInput], date: ['Date', CalendarDays], initials: ['Initials', Type], check: ['Checkbox', Check], card: ['Card Details', CreditCard] } as const;
export const fontOf = (p: PaperPiece, small?: boolean) => cx(p.kind === 'heading' ? (small ? 'text-lg font-bold leading-6' : 'text-[27px] font-bold leading-9') : small ? 'text-sm leading-[22px]' : 'text-[15px] leading-[23px]', p.bold && 'font-bold', p.italic && 'italic', p.align === 'center' && 'text-center', p.align === 'right' && 'text-right');

export interface Given { answers: Record<ID, string>; put: (id: ID, v: string) => void; name: string; /** The place to sign with the finger. */ pad?: ReactNode }
/** One piece. `given`: the customer has it in front of him and fills it in. `signed`: what stands where he signed. */
export function Piece({ p, account, values, small, given, signed }: { p: PaperPiece; account: Account; values: Values; small?: boolean; given?: Given; signed?: ReactNode }) {
  const files = useStore((s) => s.files), side = p.align === 'center' ? 'mx-auto' : p.align === 'right' ? 'ml-auto' : '', takes = (l: InvoiceLineItem, i: number) => (given && `${p.id}.${i}` in given.answers ? !!given.answers[`${p.id}.${i}`] : !!l.picked);
  if (p.kind === 'heading') return <h2 className={cx('whitespace-pre-line text-ink', fontOf(p, small))}>{filled(p.text ?? '', values)}</h2>;
  if (p.kind === 'text') return <p className={cx('min-h-[1.4em] whitespace-pre-line text-ink', fontOf(p, small))}>{filled(p.text ?? '', values) || <span className="text-ink-subtle">Write here</span>}</p>;
  if (p.kind === 'list') return <ol className={cx('list-decimal space-y-0.5 pl-9 text-ink', fontOf(p, small))}>{(p.text ?? '').split('\n').filter((x) => x.trim()).map((x, i) => <li key={i}>{filled(x, values)}</li>)}</ol>;
  if (p.kind === 'image') {
    if (p.photo === 'logo') return <div className={cx('flex w-fit items-center gap-3.5', side)}><Mark account={account} size={small ? 40 : 50} /><span><b className="block text-base font-semibold text-ink">{account.name}</b><span className="text-sm text-ink-muted">{account.phone}</span></span></div>;
    const f = files.find((x) => x.id === p.photo);
    if (p.photo?.startsWith('pdf:')) return <object data={p.photo.slice(4)} type="application/pdf" aria-label={p.text} className="block w-full rounded-lg border border-line" style={{ height: small ? 260 : 760 }}><span className="flex items-center gap-3 p-4 text-sm font-medium text-ink"><FileText size={22} className="text-bad" />{p.text}</span></object>;
    return <div className={cx('overflow-hidden rounded-lg', side)} style={{ maxWidth: small ? undefined : 460 }}>{f ? <FileLook f={f} height={small ? 130 : 230} /> : <div className="grid place-items-center gap-1 border-2 border-dashed border-line-strong bg-surface-sunken text-sm text-ink-gray" style={{ height: small ? 110 : 170 }}><ImageIcon size={26} strokeWidth={1.5} /></div>}</div>;
  }
  if (p.kind === 'video') return <div className={cx('relative overflow-hidden rounded-lg', side)} style={{ maxWidth: small ? undefined : 460 }}><PhotoArt words={p.text || 'house'} color={account.color} height={small ? 130 : 230} /><span className="absolute inset-0 grid place-items-center"><span className="grid h-14 w-14 place-items-center rounded-full bg-white/95 text-ink shadow-pop"><Play size={24} className="ml-1 fill-current" /></span></span></div>;
  if (p.kind === 'table') return <div className="overflow-x-auto"><table className={cx('w-full border-collapse text-ink', small ? 'text-xs' : 'text-sm')}><tbody>{(p.rows ?? []).map((r, i) => <tr key={i} className={i ? '' : 'bg-surface-sunken font-semibold'}>{r.map((c, k) => <td key={k} className={cx('border border-line-strong', small ? 'px-2 py-1.5' : 'px-3 py-2')}>{filled(c, values) || '\u00a0'}</td>)}</tr>)}</tbody></table></div>;
  if (p.kind === 'products') return (
    <table className={cx('w-full border-collapse text-ink', small ? 'text-xs' : 'text-sm')}>
      <thead><tr className="border-b-2 border-line-strong text-left text-ink-muted"><th className="py-2 pr-2 font-semibold">Name</th><th className="px-2 py-2 text-right font-semibold">Price</th><th className="px-2 py-2 text-right font-semibold">Qty</th><th className="py-2 pl-2 text-right font-semibold">Subtotal</th></tr></thead>
      <tbody>{(p.items ?? []).map((l, i) => <tr key={i} className={cx('border-b border-line', l.pick && !takes(l, i) && 'text-ink-gray')}><td className="py-2.5 pr-2 font-medium">{l.pick ? given ? <button type="button" role="checkbox" aria-checked={takes(l, i)} aria-label={`Add ${l.name}`} data-tour="payments.phoneChoose" onClick={() => given.put(`${p.id}.${i}`, takes(l, i) ? '' : 'yes')} className="flex min-h-9 items-center gap-2.5 text-left"><span className={cx('grid h-5 w-5 shrink-0 place-items-center rounded border-2', takes(l, i) ? 'border-brand bg-brand text-white' : 'border-line-strong bg-surface')}>{takes(l, i) && <Check size={13} strokeWidth={3} />}</span>{l.name}</button> : <span className="flex items-center gap-2"><span className={cx('grid h-[18px] w-[18px] shrink-0 place-items-center rounded border', l.picked ? 'border-brand bg-brand text-white' : 'border-line-strong')}>{l.picked && <Check size={12} strokeWidth={3} />}</span>{l.name}<span className="font-normal text-ink-gray">optional</span></span> : l.name}</td><td className="px-2 text-right">{cash(l.unitPrice)}</td><td className="px-2 text-right">{l.qty}</td><td className="pl-2 text-right">{cash(l.qty * l.unitPrice)}</td></tr>)}</tbody>
      <tfoot><tr className="font-semibold"><td className="py-2.5" colSpan={3}>Total</td><td className="py-2.5 text-right">{cash(sumOf([{ ...p, items: p.items?.map((l, i) => ({ ...l, picked: takes(l, i) })) }]))}</td></tr></tfoot>
    </table>
  );
  if (p.kind === 'break') return null;
  if (p.kind === 'signature' && signed) return <div className={cx('w-full max-w-[300px]', side)}>{signed}</div>;
  if (p.kind === 'signature' && given) return <div>{given.pad}</div>;
  return given ? <Fill p={p} given={given} words={filled(p.text ?? '', values)} /> : <Place p={p} side={side} small={small} words={filled(p.text ?? '', values)} />;
}

/** The green box that says: here comes his signature, his date. Or what stands there already. */
function Place({ p, side, small, words }: { p: PaperPiece; side: string; small?: boolean; words: string }) {
  const [label, I] = FIELD[p.kind as keyof typeof FIELD], box = 'relative flex items-center gap-2 rounded-sm border border-[#75e0a7] bg-[#d3f8df] text-[#087443]';
  if (p.answer) return p.kind === 'check' ? <p className={cx('flex w-fit items-center gap-2 text-sm text-ink', side)}><span className="grid h-5 w-5 place-items-center rounded bg-brand text-white"><Check size={14} strokeWidth={3} /></span>{words}</p> : <p className={cx('w-fit border-b border-line-strong pb-0.5 text-sm text-ink', side)}>{p.kind === 'field' && words && <span className="mr-2 text-ink-gray">{words}</span>}<b className="font-medium">{p.answer}</b></p>;
  if (p.kind === 'check') return <p className={cx(box, 'w-fit px-3 py-2 text-sm', side)}><span className="h-[18px] w-[18px] rounded border-2 border-[#47cd89] bg-white" />{words || label}<Star on={p.must} /></p>;
  return <div className={cx(box, 'justify-center', side)} style={{ width: p.kind === 'initials' ? 120 : p.kind === 'card' ? 300 : 176, height: p.kind === 'signature' ? (small ? 56 : 64) : p.kind === 'card' ? 52 : 40 }}><I size={16} /><span className="truncate text-[15px]">{p.kind === 'field' ? words || label : label}</span><Star on={p.must} /></div>;
}
const Star = ({ on }: { on?: boolean }) => (on ? <span aria-label="Has to be filled in" className="absolute -right-0.5 -top-2.5 text-lg font-bold leading-none text-bad">*</span> : null);

/** In the customer's hand. */
function Fill({ p, given, words }: { p: PaperPiece; given: Given; words: string }) {
  const v = given.answers[p.id] ?? '', put = (x: string) => given.put(p.id, x), tap = 'flex h-11 w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line-strong bg-surface-sunken text-sm font-medium text-ink-muted', must = p.must ? ' *' : '';
  if (p.kind === 'date') return <p className="flex items-center gap-2 border-b border-line-strong pb-1.5 text-sm font-medium text-ink"><CalendarDays size={16} className="text-ink-gray" />{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>;
  if (p.kind === 'check') return <button type="button" role="checkbox" aria-checked={!!v} aria-label={words || 'Checkbox'} onClick={() => put(v ? '' : 'yes')} className="flex min-h-11 w-full items-center gap-3 text-left text-sm text-ink"><span className={cx('grid h-6 w-6 shrink-0 place-items-center rounded-md border-2', v ? 'border-brand bg-brand text-white' : 'border-line-strong')}>{v && <Check size={16} strokeWidth={3} />}</span>{words}{must}</button>;
  if (p.kind === 'initials') return v ? <button type="button" onClick={() => put('')} className="w-24 border-b border-line-strong pb-1 text-left text-xl italic text-[#1b2a5c]">{v}</button> : <button type="button" onClick={() => put(initialsOf(given.name))} className={cx(tap, '!w-40')}>Put in initials{must}</button>;
  if (p.kind === 'card') return v ? <p className="flex items-center gap-2 text-sm font-medium text-ink"><CreditCard size={17} className="text-good" />{v}, kept for the bill</p> : <button type="button" onClick={() => put('Card ending 4242')} className={tap}><CreditCard size={17} />Use the card on this phone{must}</button>;
  return <label className="block text-13 font-medium text-ink-muted">{words}{must}<input aria-label={words} value={v} onChange={(e) => put(e.target.value)} className="mt-1 h-11 w-full rounded-lg border border-line-strong px-3 text-base text-ink outline-none focus:border-brand" /></label>;
}
