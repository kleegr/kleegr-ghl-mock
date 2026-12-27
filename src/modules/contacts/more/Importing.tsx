/** Two small things of Import: "Tell us which one" for whoever comes from another system, and the numbers of one import. */
import { useState } from 'react';
import { Button } from '@/components/ui/primitives';
import { usePref } from '@/modules/settings/usePref';
import { INPUT, say } from '../../office/kit';

export function TellUs({ onStart }: { onStart: () => void }) {
  const [open, setOpen] = useState(false), [from, setFrom] = usePref('import.from', ''), [w, setW] = useState(from);
  return <div className="mt-4 max-w-[850px] text-sm text-ink-muted" data-tour="contacts.tellUs">{!open ? <p>Your customers are somewhere else today? <button type="button" onClick={() => setOpen(true)} className="font-medium text-brand-link hover:underline">Tell us which one</button>{from && <span className="ml-2 text-ink-gray">You said: {from}</span>}</p>
    : <div className="rounded-lg border border-line p-4"><p className="mb-2 font-medium text-ink">Where are they now?</p><div className="flex flex-wrap gap-2"><input autoFocus aria-label="Where your customers are now" value={w} onChange={(e) => setW(e.target.value)} placeholder="An Excel sheet, an old program, a notebook" className={`${INPUT} !w-72`} /><Button size="sm" disabled={!w.trim()} onClick={() => { setFrom(w.trim()); setOpen(false); say('Thank you', /note|paper|book|head/i.test(w) ? 'Take a picture of the pages, we type them in.' : 'Save it there as a file, and it comes in here.'); }}>Send</Button><Button size="sm" variant="secondary" onClick={() => { setFrom(w.trim()); onStart(); }}>I have the file</Button></div></div>}</div>;
}
export function ImportStats({ count, made, changed, there }: { count: number; made: number; changed: number; there: number }) {
  return <div data-tour="contacts.importStats" className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-4">{([['Records found', count], ['Created', made], ['Updated', changed], ['Still in the list', there]] as const).map(([n, v]) => <p key={n} className="bg-surface px-4 py-3"><span className="block text-13 text-ink-gray">{n}</span><b className="text-lg font-semibold text-ink">{v}</b></p>)}</div>;
}
