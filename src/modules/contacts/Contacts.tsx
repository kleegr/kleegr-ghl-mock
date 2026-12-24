import { ContactsModuleProvider, useContactsModule } from './context';
import { usePagePath } from '@/components/shell/useShell';
import { ContactsView } from './components/ContactsView';
import { SmartListsView } from './components/SmartListsView';
import { CompaniesView } from './components/CompaniesView';
import { BulkActionsView } from './components/BulkActionsView';
import { ImportsView } from './components/ImportsView';
import { ContactWorkspace } from './components/ContactWorkspace';

/**
 * Contacts / CRM module.
 *
 * A self-contained workspace under the single /contacts route: a secondary nav
 * switches between Contacts, Smart Lists, Companies, Bulk Actions and Imports
 * (Custom Fields lives in Settings and is deep-linked). The full contact record
 * opens as a full-screen workspace overlay. No new top-level routes are added,
 * so the smoke + tutorial checks stay green; the "add a contact" tutorial flow
 * still drives contacts.page / addButton / addModal / addSubmit.
 */
const PARTS = [
  { id: 'contacts', label: 'Smart Lists' },
  { id: 'bulk-actions', label: 'Bulk Actions' },
  { id: 'companies', label: 'Companies' },
  { id: 'smart-lists', label: 'Manage lists' },
  { id: 'imports', label: 'Import' },
];

function ContactsBody() {
  const { view, setView } = useContactsModule();
  usePagePath('Contacts', PARTS, view, (id) => setView(id as typeof view));
  return (
    <div data-tour="contacts.page" className="flex h-full min-h-[640px] flex-col bg-surface">
      <div className="min-h-0 flex-1">
        {view === 'contacts' && <ContactsView />}
        {view === 'smart-lists' && <SmartListsView />}
        {view === 'companies' && <CompaniesView />}
        {view === 'bulk-actions' && <BulkActionsView />}
        {view === 'imports' && <ImportsView />}
      </div>
      <ContactWorkspace />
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
