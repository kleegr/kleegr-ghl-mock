/** "Manage duplicates": the same person twice, found by the phone or by the email. One card stays and gets everything the other had. */
import { useState } from 'react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Drawer } from '@/components/ui/Drawer';
import { phoneWords } from '@/components/talk/channels';
import { usePref } from '@/modules/settings/usePref';
import { cx, fullName } from '@/utils';
import { mergeContacts } from '../merge';

type By = 'phone' | 'email' | 'name';
export const twinsBy = (l: Contact[], by: By): Contact[][] => [...l.reduce((m, c) => { const k = by === 'phone' ? c.phone.replace(/\D/g, '').slice(-10) : by === 'email' ? c.email.trim().toLowerCase() : fullName(c).toLowerCase(); if (k) m.set(k, [...(m.get(k) ?? []), c]); return m; }, new Map<string, Contact[]>()).values()].filter((g) => g.length > 1);
export function Twins({ open, onClose }: { open: boolean; onClose: () => void }) {
  const contacts = useStore((s) => s.contacts), [by, setBy] = usePref('contacts.twins', 'phone') as [By, (v: By) => void], [n, setN] = useState(0), groups = open ? twinsBy(contacts, by) : [], join = (g: Contact[]) => { g.slice(1).forEach((c) => mergeContacts(g[0].id, c.id)); setN((x) => x + 1); useStore.getState().pushToast({ title: 'Merged into one', description: 'Both numbers stay.', variant: 'success' }); };
  return (
    <Drawer open={open} onClose={onClose} title="Manage duplicates" footer={<>{groups.length > 1 && <Button variant="secondary" className="mr-auto" onClick={() => groups.forEach(join)}>Merge all {groups.length}</Button>}<Button onClick={onClose}>Done</Button></>}>
      <div className="flex gap-2">{([['phone', 'Find by phone'], ['email', 'Find by email'], ['name', 'Find by name']] as const).map(([k, w]) => <button key={k} type="button" aria-pressed={by === k} onClick={() => setBy(k)} className={cx('h-9 flex-1 rounded-md border text-13 font-medium', by === k ? 'border-brand bg-brand-soft/50 text-brand-link' : 'border-line-strong text-ink-strong')}>{w}</button>)}</div>
      {groups.map(([first, ...rest]) => <div key={first.id} className="mt-3 rounded border border-line p-3 text-sm">{[first, ...rest].map((c) => <p key={c.id} className="flex justify-between gap-2 py-0.5 text-ink"><span className="truncate">{fullName(c)}</span><span className="truncate text-ink-gray">{by === 'email' ? c.email : phoneWords(c.phone)}</span></p>)}<Button size="xs" className="mt-2" onClick={() => join([first, ...rest])}>Merge into the first</Button></div>)}
      {groups.length === 0 && <p className="py-16 text-center text-sm text-ink-gray">{n ? 'All of them are one now.' : 'No duplicates. Every contact is here once.'}</p>}
    </Drawer>
  );
}
