/** The card reader: its box on Payment Integrations, pairing it, and the window where the customer taps his card on it. */
import { useEffect, useRef, useState } from 'react';
import { Battery, Check, CheckCircle2, CreditCard, Nfc, Smartphone } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { cardsOn, connectedOf } from '../lib/billing';
import { closeReader, READERS, setReader, takeIt, useReader, useReaderName, type At } from '../lib/reader';
import { cash, nameOf } from '../lib/words';
import { Box, Pill } from './parts';

/** The machine itself, with its lights and what stands on its screen. */
export function Drawn({ says, line, at = 'card', small }: { says: string; line: string; at?: At | 'code'; small?: boolean }) {
  return (
    <div className={cx('relative mx-auto rounded-[28px] bg-gradient-to-b from-[#344054] to-[#101828] p-3.5 shadow-[0_18px_40px_-12px_rgb(16_24_40/0.5)]', small ? 'w-[190px]' : 'w-[230px]')} data-tour="payments.readerDrawn">
      <div className="mb-3 flex justify-center gap-1.5" aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i} className={cx('h-1.5 w-7 rounded-full transition-colors duration-300', at === 'ok' ? 'bg-[#32d583]' : at === 'busy' && i < 3 ? 'bg-[#fdb022]' : i === 0 ? 'bg-[#32d583]' : 'bg-white/20')} />)}</div>
      <div className={cx('grid place-items-center rounded-2xl px-3 text-center transition-colors duration-300', small ? 'h-[104px]' : 'h-[142px]', at === 'ok' ? 'bg-[#12b76a] text-white' : 'bg-[#f5f8ff] text-ink')}><div>{at === 'ok' && <CheckCircle2 size={34} className="mx-auto mb-1" />}<p className={cx('font-semibold tracking-tight', small ? 'text-2xl' : 'text-[28px] leading-9')}>{says}</p><p className={cx('mt-0.5 text-13', at === 'ok' ? 'text-white/90' : 'text-ink-muted')}>{line}</p></div></div>
      <div className="mt-3 flex items-center justify-center gap-2 text-white/70" aria-hidden><Nfc size={22} className={cx(at === 'card' && 'animate-pulse')} /></div>
      <div className="mx-auto mt-2 h-1.5 w-28 rounded-full bg-black/60" aria-hidden />
    </div>
  );
}

const CODE = '4 8 2';
/** Looks for it, shows the number that stands on both, and it's paired. */
export function PairWindow({ onClose, onDone }: { onClose: () => void; onDone?: () => void }) {
  const [step, setStep] = useState<'which' | 'looks' | 'code'>('which'), [id, setId] = useState<string>(READERS[0].id), toast = useStore((s) => s.pushToast), account = useStore((s) => s.account);
  useEffect(() => { if (step !== 'looks') return; const t = setTimeout(() => setStep('code'), 1300); return () => clearTimeout(t); }, [step]);
  const by = READERS.find((r) => r.id === id)!.by, there = connectedOf(account).includes(by), pair = () => { if (!there) account.billing?.connected?.length || account.billing?.processor ? useStore.getState().setAccount({ billing: { ...account.billing, connected: [...connectedOf(account), by], processor: account.billing?.processor ?? connectedOf(account)[0] ?? by } }) : useStore.getState().setAccount({ billing: { ...account.billing, connected: [...connectedOf(account), by] } }); setReader(id); toast({ title: `${id} is paired`, description: 'You can take a card with it on every open invoice.', variant: 'success' }); (onDone ?? onClose)(); };
  return (
    <Modal open onClose={onClose} title="Pair a card reader" size="sm" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button>{step === 'which' ? <Button size="lg" data-tour="payments.readerLook" onClick={() => setStep('looks')}>Look for it</Button> : <Button size="lg" disabled={step === 'looks'} data-tour="payments.readerPair" onClick={pair}>Yes, pair it</Button>}</>}>
      {step === 'which' ? <div className="space-y-3"><p className="text-sm text-ink-muted">Switch the reader on and lay it beside the phone or the tablet. Which one is it?</p><div role="radiogroup" aria-label="Which reader" className="space-y-2">{READERS.map((r) => <button key={r.id} type="button" role="radio" aria-checked={id === r.id} onClick={() => setId(r.id)} className={cx('flex w-full items-center gap-3 rounded-lg border px-3.5 py-3 text-left', id === r.id ? 'border-brand-line bg-brand-soft' : 'border-line-strong hover:bg-surface-sunken')}><CreditCard size={20} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-ink">{r.id}<span className="font-normal text-ink-gray"> by {r.by}</span></span><span className="block text-13 text-ink-muted">{r.line}</span></span>{id === r.id && <Check size={18} className="shrink-0 text-brand" />}</button>)}</div>{!there && <p className="text-13 text-ink-gray">It works with a {by} account. That one gets connected along with it.</p>}</div>
        : <div className="space-y-4 text-center" role="status"><Drawn small says={step === 'looks' ? '...' : CODE} line={step === 'looks' ? 'Looking for a phone' : id} at="code" /><p className="text-sm text-ink">{step === 'looks' ? 'Looking for it.' : <>The reader shows <b className="font-semibold">{CODE}</b>. Does it say the same here? <b className="font-semibold">{CODE}</b></>}</p></div>}
    </Modal>
  );
}

/** Its box beside the card companies. */
export function ReaderBox() {
  const name = useReaderName(), [pairing, setPairing] = useState(false), toast = useStore((s) => s.pushToast), took = useStore((s) => s.invoices.reduce((n, v) => n + (v.payments ?? []).filter((p) => p.note?.startsWith('Card reader')).reduce((t, p) => t + p.amount, 0), 0));
  return (
    <Box title="Card reader" className="max-w-3xl" right={name ? <Pill state={{ text: 'Paired', tone: 'green' }} /> : undefined}>
      <div data-tour="payments.reader"><p className="-mt-2 mb-4 text-sm text-ink-muted">Your customer taps, dips or swipes the card, and it's on the bill. For a counter or a truck.</p>
        {name ? <div className="flex flex-wrap items-center gap-4 rounded-lg border border-line p-4"><span className="grid h-11 w-11 place-items-center rounded-lg bg-[#101828] text-white"><Nfc size={20} /></span><div className="min-w-0 flex-1 basis-40"><p className="text-sm font-semibold text-ink">{name}</p><p className="flex items-center gap-1.5 text-13 text-ink-muted"><Battery size={15} />82%{took > 0 ? `, ${cash(took)} taken with it` : ', ready'}</p></div><Button variant="secondary" onClick={() => { setReader(''); toast({ title: `${name} is off`, variant: 'info' }); }}>Take it off</Button></div>
          : <Button data-tour="payments.readerAdd" onClick={() => setPairing(true)}><Nfc size={16} />Pair a reader</Button>}
        {name && <p className="mt-3 flex items-center gap-2 text-13 text-ink-gray"><Smartphone size={14} className="shrink-0" />Open an invoice that isn't paid and press Take a card with the reader.</p>}</div>
      {pairing && <PairWindow onClose={() => setPairing(false)} />}
    </Box>
  );
}

/** The bill on the reader. A press on the card, or a pull onto the reader, and it's paid. */
export function ReaderWindow({ id }: { id: ID }) {
  const r = useReader(), name = useReaderName(), v = useStore((s) => s.invoices.find((x) => x.id === id)), contacts = useStore((s) => s.contacts), can = useStore((s) => cardsOn(s.account)), from = useRef<{ x: number; y: number }>(), [off, setOff] = useState({ x: 0, y: 0 });
  useEffect(() => { if (r.at !== 'busy') return; const t = setTimeout(takeIt, 1100); return () => clearTimeout(t); }, [r.at]);
  useEffect(() => () => { if (useReader.getState().bill === id) closeReader(); }, [id]);
  if (r.bill !== id || !v) return null; if (!name && r.at === 'card') return <PairWindow onClose={closeReader} onDone={() => undefined} />;
  const who = nameOf(contacts, v.contactId), last = (v.payments ?? [])[(v.payments ?? []).length - 1], c = contacts.find((x) => x.id === v.contactId), tap = () => { setOff({ x: 0, y: 0 }); if (r.at === 'card') useReader.setState({ at: 'busy' }); }, gone = r.at !== 'card';
  return (
    <Modal open onClose={closeReader} title="Take a card with the reader" size="sm" footer={<Button size="lg" variant={r.at === 'ok' ? 'primary' : 'secondary'} data-tour="payments.readerDone" onClick={closeReader}>{r.at === 'ok' ? 'Done' : 'Cancel'}</Button>}>
      <div className="text-center" data-tour="payments.readerWindow">
        <p className="mb-4 text-sm text-ink-muted">{v.number}, {who}. {name}</p>
        <Drawn says={r.at === 'ok' ? 'Approved' : cash(r.amount)} line={r.at === 'ok' ? cash(r.came ?? r.amount) : r.at === 'busy' ? 'One moment, leave the card there' : can ? 'Tap, dip or swipe' : 'No card company connected'} at={r.at} />
        {r.at === 'ok' ? <p role="status" className="mt-5 text-sm text-ink">{v.status === 'paid' ? `${v.number} is paid.` : `${cash(r.came ?? 0)} is on ${v.number}.`}{last?.receipt && c?.email && !c.dnd ? ` The receipt ${last.receipt} went out to ${who}.` : ''}</p>
          : <><button type="button" aria-label="Tap the card on the reader" data-tour="payments.readerCard" disabled={gone || !can} onClick={tap}
            onPointerDown={(e) => { from.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture?.(e.pointerId); }} onPointerMove={(e) => { if (from.current) setOff({ x: e.clientX - from.current.x, y: e.clientY - from.current.y }); }} onPointerUp={() => { const up = off.y < -50; from.current = undefined; if (up) tap(); else setOff({ x: 0, y: 0 }); }} onPointerCancel={() => { from.current = undefined; setOff({ x: 0, y: 0 }); }}
            className={cx('relative mx-auto mt-5 block h-[112px] w-[178px] touch-none rounded-xl bg-gradient-to-br from-[#155eef] to-[#0b2f82] p-3.5 text-left text-white shadow-pop', from.current ? '' : 'transition-transform duration-500')} style={{ transform: gone ? 'translateY(-150px) scale(.82)' : `translate(${off.x}px, ${off.y}px)` }}><span className="block h-6 w-8 rounded bg-[#fec84b]" /><span className="mt-4 block text-sm tracking-widest">•••• 4242</span><span className="mt-0.5 block truncate text-11">{who}</span><Nfc size={18} className="absolute right-3 top-3.5" /></button>
            <p className="mt-3 text-sm text-ink-muted">{gone ? 'It reads the card.' : can ? 'Press the card, or pull it onto the reader.' : 'Connect one under Payment Integrations first.'}</p></>}
      </div>
    </Modal>
  );
}
