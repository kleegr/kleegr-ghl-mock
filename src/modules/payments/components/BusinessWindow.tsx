/** "Edit Business Details": what stands on every paper. The same words as in Settings > Business Profile. */
import { useState } from 'react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { FIELD, Label } from './parts';

const ROWS = [['name', 'Company Name', true], ['website', 'Website', true], ['phone', 'Phone'], ['email', 'Email'], ['street', 'Address', true], ['town', 'City'], ['state', 'State'], ['zip', 'Postal Code']] as const;
export function BusinessWindow({ onClose }: { onClose: () => void }) {
  const account = useStore((s) => s.account), set = useStore((s) => s.setAccount), toast = useStore((s) => s.pushToast), [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(ROWS.map(([k]) => [k, account[k] ?? '']))), ready = !!v.name.trim();
  return (
    <Modal open onClose={onClose} title="Edit Business Details" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!ready} data-tour="payments.saveBusiness" onClick={() => { set(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x.trim()]))); toast({ title: 'Saved', description: 'It stands on every paper now', variant: 'success' }); onClose(); }}>Save</Button></>}>
      <div className="grid grid-cols-2 gap-4">{ROWS.map(([k, label, wide]) => <Label key={k} text={label} must={k === 'name'} className={wide ? 'col-span-2' : undefined}><input value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} className={FIELD} /></Label>)}</div>
    </Modal>
  );
}
