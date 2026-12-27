/** Two of the team on one customer: "Rivky is typing", so not both of them answer. Now and then, for a moment, and once for each talk. */
import { useEffect, useState } from 'react';
import type { Contact, ID } from '@/types';
import { useStore } from '@/store/useStore';

const had = new Set<ID>(), hash = (w: string) => [...w].reduce((n, x) => (n * 31 + x.charCodeAt(0)) >>> 0, 7);
export function useMate(contact: Contact): string | undefined {
  const [on, setOn] = useState<string>();
  useEffect(() => {
    setOn(undefined); const s = useStore.getState(), talk = s.conversations.find((c) => c.contactId === contact.id && !c.group), key = `${contact.id}${s.demoRevision}`, u = s.users.find((x) => x.id === (talk?.assignedTo ?? contact.ownerId) && !x.isCurrentUser) ?? s.users.filter((x) => !x.isCurrentUser)[hash(contact.id) % Math.max(1, s.users.length - 1)];
    if (!u || !talk || had.has(key) || hash(contact.id) % 4) return; const a = window.setTimeout(() => { had.add(key); setOn(u.name.split(' ')[0]); }, 3500), b = window.setTimeout(() => setOn(undefined), 11_000); return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [contact.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return on;
}
