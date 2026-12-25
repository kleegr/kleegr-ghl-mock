/**
 * Lightweight module-local context for the Contacts workspace.
 *
 * Holds the small amount of state that several sibling views share within a
 * session: which secondary view is active, the bulk-action job history (so a
 * job started on the Contacts tab shows up on the Bulk Actions tab), and the
 * currently-open contact record (so a company drawer can deep-link into a
 * contact). All session-only; nothing is persisted.
 */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type ContactsView = 'contacts' | 'smart-lists' | 'companies' | 'bulk-actions' | 'tags' | 'imports' | 'restore' | 'list-settings' | 'score' | 'look';

interface ContactsModuleValue {
  view: ContactsView;
  setView: (v: ContactsView) => void;

  openContactId: string | null;
  openContact: (id: string) => void;
  closeContact: () => void;

  /** The list as it stands on the screen, for "1/128" and the arrows on a contact's page. */
  order: string[];
  setOrder: (ids: string[]) => void;
}

const Ctx = createContext<ContactsModuleValue | null>(null);

let jobSeq = 0;

export function ContactsModuleProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<ContactsView>('contacts');
  const [openContactId, setOpenContactId] = useState<string | null>(null);

  const [order, setOrder] = useState<string[]>([]);

  const value = useMemo<ContactsModuleValue>(
    () => ({
      view,
      setView,
      openContactId,
      openContact: setOpenContactId,
      closeContact: () => setOpenContactId(null),
      order,
      setOrder,
    }),
    [view, openContactId, order],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContactsModule(): ContactsModuleValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useContactsModule must be used within ContactsModuleProvider');
  return ctx;
}
