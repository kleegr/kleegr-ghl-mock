/**
 * Contacts. The list, the companies, what was done to many at once, and the way
 * in for a file all stand under one address; one contact opens over them.
 */
import { useStore } from '@/store/useStore';
import { BulkLog } from '@/components/BulkLog';
import { usePagePath } from '@/components/shell/useShell';
import { useFocus } from '@/utils/useFocus';
import { ContactsModuleProvider, useContactsModule, type ContactsView as View } from './context';
import { ContactsView } from './components/ContactsView';
import { SmartListsView } from './components/SmartListsView';
import { CompaniesView } from './components/CompaniesView';
import { TagsView } from './components/TagsView';
import { ImportsView } from './components/ImportsView';
import { ContactPage } from './components/ContactPage';
import { Faces } from './more/Faces';
import { Restore } from './more/Restore';
import { ScoreRules } from './more/ScoreRules';

const PARTS = [
  { id: 'contacts', label: 'Smart Lists' },
  { id: 'bulk-actions', label: 'Bulk Actions' },
  { id: 'tags', label: 'Tags' },
  { id: 'score', label: 'Engagement Score' },
  { id: 'companies', label: 'Companies', aside: true },
  { id: 'smart-lists', label: 'Manage smart lists', aside: true },
  { id: 'imports', label: 'Import', aside: true },
  { id: 'restore', label: 'Restore', aside: true },
  { id: 'list-settings', label: 'Smart lists settings', aside: true },
  { id: 'look', label: 'How a customer looks', aside: true },
];

function ContactsBody() {
  const { view, setView, openContactId, openContact, closeContact } = useContactsModule();
  usePagePath('Contacts', PARTS, view === 'imports' ? 'contacts' : view, (id) => { closeContact(); setView(id as View); });
  useFocus('contact', (id) => { if (id === 'list') closeContact(); else if (id) openContact(id); });
  const there = useStore((s) => !!openContactId && s.contacts.some((c) => c.id === openContactId));
  return (
    <div data-tour="contacts.page" className="relative h-full bg-surface">
      {/* The list stays where it was while one contact is open. */}
      <div className={there ? 'hidden' : 'h-full'}>
        {view === 'contacts' && <ContactsView />}
        {(view === 'smart-lists' || view === 'list-settings') && <SmartListsView settings={view === 'list-settings'} />}
        {view === 'companies' && <CompaniesView />}
        {view === 'bulk-actions' && <BulkLog area="contacts" />}
        {view === 'tags' && <TagsView />}
        {view === 'imports' && <ImportsView />}
        {view === 'restore' && <Restore kind="contact" onBack={() => setView('contacts')} />}
        {view === 'score' && <ScoreRules />}
        {view === 'look' && <Faces onBack={() => setView('contacts')} />}
      </div>
      {there && <ContactPage />}
    </div>
  );
}

export function Contacts() {
  return (
    <ContactsModuleProvider>
      <ContactsBody />
    </ContactsModuleProvider>
  );
}
