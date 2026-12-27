/** The last day a paper can be signed, and the paper as a file. */
import { useState } from 'react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import type { Paper } from '@/types';
import { filled, piecesOf, valuesOf, wordsOf } from '../lib/pieces';
import { downloadPaper } from '../lib/paperPdf';
import { day, dayTime, nameOf } from '../lib/words';
import { FIELD } from './parts';

const key = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function ExpiryWindow({ paper, onClose }: { paper: Paper; onClose: () => void }) {
  const [on, setOn] = useState(() => key(paper.until ? +new Date(paper.until) : Date.now() + 14 * 864e5)), put = useStore((s) => s.updatePaper), toast = useStore((s) => s.pushToast), save = (until?: string) => { put(paper.id, { until }); toast({ title: until ? `It ends ${day(until)}` : 'No expiry any more', description: paper.title, variant: 'success' }); onClose(); };
  return (
    <Modal open onClose={onClose} title={paper.until ? 'Change Expiry' : 'Add Expiry'} size="sm" footer={<>{paper.until && <Button variant="secondary" size="lg" className="mr-auto" data-tour="payments.expiry.none" onClick={() => save(undefined)}>No expiry</Button>}<Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" data-tour="payments.expiry.save" disabled={!on} onClick={() => save(new Date(`${on}T23:59:00`).toISOString())}>Save</Button></>}>
      <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink-strong">Expiry Date</span><input type="date" aria-label="Expiry Date" min={key(Date.now())} value={on} onChange={(e) => setOn(e.target.value)} className={FIELD} /></label>
      <p className="mt-2 text-sm text-ink-gray">After this day nobody can sign it.</p>
    </Modal>
  );
}
/** With what he filled in, and who signed when. */
export function savePaper(d: Paper) {
  const s = useStore.getState(), c = s.contacts.find((x) => x.id === d.contactId), l = piecesOf(d), given = l.filter((x) => x.answer).map((x) => `${x.text || { date: 'Date', initials: 'Initials', card: 'Card' }[x.kind as 'date'] || 'Field'}: ${x.answer}`), who = d.signs?.length ? d.signs.map((x) => `Signed by ${x.name}, ${dayTime(x.at)}`).join('\n') : d.signedAt ? `Signed by ${d.signedName ?? nameOf(s.contacts, d.contactId)}, ${dayTime(d.signedAt)}` : '';
  downloadPaper(d.title, [filled(wordsOf(l), valuesOf(d, s.account, c)), given.join('\n')].filter(Boolean).join('\n\n'), who || undefined);
}
