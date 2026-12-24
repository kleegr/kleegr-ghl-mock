import { useMemo, useState } from 'react';
import type { Channel, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import { CHANNEL, phoneWords } from '@/components/talk/channels';
import { cx, fullName } from '@/utils';

/** "New message": who, on which channel, and what. */
export function NewMessage({ onClose, onSent }: { onClose: () => void; onSent: (talkId: ID) => void }) {
  const contacts = useStore((s) => s.contacts);
  const { write } = useStore.getState();
  const [q, setQ] = useState('');
  const [id, setId] = useState<ID | null>(null);
  const [channel, setChannel] = useState<Channel>('sms');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const person = contacts.find((c) => c.id === id);
  const found = useMemo(() => { const w = q.trim().toLowerCase(); return contacts.filter((c) => !w || `${fullName(c)} ${c.phone} ${c.email}`.toLowerCase().includes(w)).slice(0, 6); }, [q, contacts]);
  const send = () => { const m = person && write(person.id, body, { channel, subject: channel === 'email' ? subject : undefined }); if (m) onSent(m.conversationId); };
  return (
    <Modal open onClose={onClose} title="New message" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!person || !body.trim()} onClick={send}>Send</Button></>}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink-strong">To<input autoFocus value={person ? fullName(person) : q} onChange={(e) => { setId(null); setQ(e.target.value); }} placeholder="Name, phone or email" className="field mt-1.5 h-10" /></label>
          {!person && <div className="mt-1 rounded-lg border border-line">{found.map((c) => <button key={c.id} onClick={() => setId(c.id)} className="flex h-11 w-full items-center gap-3 px-3 text-left text-sm hover:bg-surface-sunken"><Avatar name={fullName(c)} size="xs" /><span className="min-w-0 flex-1 truncate font-medium text-ink">{fullName(c)}</span><span className="text-ink-gray">{phoneWords(c.phone)}</span></button>)}{found.length === 0 && <p className="px-3 py-3 text-sm text-ink-gray">Nobody with that name.</p>}</div>}
        </div>
        <div><p className="mb-1.5 text-sm font-medium text-ink-strong">Channel</p><SelectField label="Channel" tall className="w-full" value={channel} onChange={setChannel} options={(['sms', 'whatsapp', 'email'] as Channel[]).map((c) => ({ value: c, label: CHANNEL[c].label }))} /></div>
        {channel === 'email' && <label className="block text-sm font-medium text-ink-strong">Subject<input value={subject} onChange={(e) => setSubject(e.target.value)} className="field mt-1.5 h-10" /></label>}
        <label className="block text-sm font-medium text-ink-strong">Message<textarea value={body} onChange={(e) => setBody(e.target.value)} rows={channel === 'email' ? 7 : 4} className={cx('field mt-1.5 h-auto py-2')} /></label>
      </div>
    </Modal>
  );
}
