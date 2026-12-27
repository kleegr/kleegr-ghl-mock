/** A public paper as whoever opened the link sees it: read, put in the name, sign with the finger. The office has it the same second. */
import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { SignPad } from '../components/SignPad';
import { Mark } from '../components/Sheet';
import { onColor } from '../lib/words';

export function OpenPaper({ id }: { id: ID }) {
  const t = useStore((s) => s.publicPapers.find((x) => x.id === id)), a = useStore((s) => s.account), sign = useStore((s) => s.signPublic), [name, setName] = useState(''), [phone, setPhone] = useState(''), [path, setPath] = useState(''), [done, setDone] = useState(''), box = 'mt-1 h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base font-normal text-ink outline-none focus:border-brand';
  if (!t || !t.on) return <p className="px-6 py-14 text-center text-base text-ink-muted" data-tour="payments.phoneResult">This page is switched off. Call {a.phone}.</p>;
  if (done) return <div className="px-6 py-14 text-center" data-tour="payments.phoneResult"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-good-soft text-good"><CheckCircle2 size={34} /></span><p className="mt-4 text-xl font-semibold text-ink">Signed, thank you!</p><p className="mt-1 text-sm text-ink-muted">{done}, {t.title}</p></div>;
  return (<>
    <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-2">
      <div className="flex items-center gap-3"><Mark account={a} size={40} /><p className="truncate text-sm font-semibold text-ink">{a.name}</p></div>
      <h2 className="mt-5 text-lg font-semibold text-ink">{t.title}</h2><p className="mt-3 whitespace-pre-line text-sm leading-6 text-ink-strong">{t.body}</p>
      <label className="mt-5 block text-sm font-medium text-ink">Your name<input value={name} onChange={(e) => setName(e.target.value)} className={box} /></label>
      <label className="mt-3 block text-sm font-medium text-ink">Your phone<input value={phone} inputMode="tel" onChange={(e) => setPhone(e.target.value)} className={box} /></label>
      <div className="mt-4"><SignPad onChange={setPath} /></div>
    </div>
    <div className="shrink-0 border-t border-line bg-surface px-5 pb-6 pt-3.5"><button type="button" data-tour="payments.phoneSignOpen" disabled={!name.trim() || !path} onClick={() => { if (sign(id, { name, phone, signature: path })) setDone(name.trim()); }} className="h-12 w-full rounded-xl text-base font-semibold disabled:opacity-40" style={{ background: a.color, color: onColor(a.color) }}>Sign</button></div>
  </>);
}
