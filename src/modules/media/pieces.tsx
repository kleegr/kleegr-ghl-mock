/** The files: four at a time, one press makes one big. */
import { useState } from 'react';
import type { ID } from '@/types';
import type { MediaFile } from '@/data/office';
import type { Piece } from '@/canvas/types';
import { useStore } from '@/store/useStore';
import { Go, useNew } from '../office/Big';
import { FileLook } from './Media';

function Files({ who }: { who?: ID }) {
  const all = useStore((s) => s.files), made = useNew((s) => s.files), rank = (f: MediaFile) => (who && f.contactId === who ? 4 : 0) + (f.kind === 'picture' && !/logo/i.test(f.name) ? 2 : f.kind === 'pdf' ? 1 : 0), contacts = useStore((s) => s.contacts), l = [...(made ? [made] : []), ...all.filter((f) => f.id !== made?.id).sort((x, y) => rank(y) - rank(x))].slice(0, 4), [open, setOpen] = useState<ID | null>(null), [sent, setSent] = useState(''), f = all.find((x) => x.id === open), c = contacts.find((x) => x.id === (f?.contactId ?? who)) ?? contacts[0], nice = (n: string) => n.replace(/\.\w+$/, '').replace(/[-_]/g, ' ');
  if (f) return <div className="bg-surface text-ink"><button type="button" aria-label="All files" onClick={() => { setOpen(null); setSent(''); }} className="block w-full"><FileLook f={f} height={210} /></button><div className="p-5"><p className="mb-4 truncate text-xl font-semibold">{nice(f.name)}</p><Go done={sent && `${sent} has it`} run={() => { useStore.getState().write(c.id, `Hi ${c.firstName}, here it is: ${f.name}`, { channel: 'whatsapp' }); setSent(c.firstName); }}>Send it to {c.firstName}</Go></div></div>;
  return <div className="grid grid-cols-2 gap-3 bg-surface p-4 text-ink">{l.map((x) => <button key={x.id} type="button" data-id={x.id} onClick={() => setOpen(x.id)} className="animate-in overflow-hidden rounded-2xl border border-line text-left"><FileLook f={x} height={112} /><span className="line-clamp-2 min-h-[64px] px-3 py-2 text-[17px] font-medium leading-6">{nice(x.name)}</span></button>)}</div>;
}
export const pieces: Piece[] = [
  { name: 'files', label: 'Files', shows: 'his pictures and papers, four at a time', needs: { 'who?': 'the files of this customer first' }, at: '/media', wide: 380, draw: (a, k) => <Files key={String(a.who ?? '')} who={a.who ? k.person(a.who).id : undefined} />,
    try: 'press one, then send it to the customer', for: ['file.*', 'media.*'], next: ['talk', 'portal'] },
];
