import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Tag, TagsIcon, UserCheck, Trash2, Download, X, Check } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { logBulk } from '@/components/BulkLog';
import { MoreForThem } from '../more/MoreForThem';

/**
 * Bulk-action toolbar shown above the contacts table when one or more rows are
 * selected. Every action is real against session state (add/remove tag, assign
 * owner, delete) and is recorded as a job on the Bulk Actions tab so the demo
 * tells a coherent story. "Export" is a demo-safe no-op that still logs a job.
 */
export function BulkBar({ selectedIds, onClear, all = 0, onAll }: { selectedIds: string[]; onClear: () => void; /** How many the list has, and all of them ticked. */ all?: number; onAll?: () => void }) {
  const contacts = useStore((s) => s.contacts);
  const users = useStore((s) => s.users);
  const addTagToContacts = useStore((s) => s.addTagToContacts);
  const removeTagFromContacts = useStore((s) => s.removeTagFromContacts);
  const assignOwnerToContacts = useStore((s) => s.assignOwnerToContacts);
  const removeContacts = useStore((s) => s.removeContacts);
  const pushToast = useStore((s) => s.pushToast);

  const count = selectedIds.length;
  const idSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  // Tags currently present on the selected contacts (for the "Remove Tag" menu).
  const selectedTags = useMemo(() => {
    const set = new Set<string>();
    contacts.forEach((c) => { if (idSet.has(c.id)) c.tags.forEach((t) => set.add(t)); });
    return [...set].sort();
  }, [contacts, idSet]);

  const [newTag, setNewTag] = useState('');

  const logJob = (what: string) => logBulk('contacts', what.split(' · ')[0], count);

  function applyAddTag() {
    const t = newTag.trim();
    if (!t) return;
    addTagToContacts(selectedIds, t);
    logJob(`Add Tag · “${t}”`);
    pushToast({ title: 'Tag added', description: `“${t}” added to ${count} contact${count === 1 ? '' : 's'}.`, variant: 'success' });
    setNewTag('');
  }
  function applyRemoveTag(t: string) {
    removeTagFromContacts(selectedIds, t);
    logJob(`Remove Tag · “${t}”`);
    pushToast({ title: 'Tag removed', description: `“${t}” removed from selected contacts.`, variant: 'success' });
  }
  function applyAssignOwner(ownerId: string, name: string) {
    assignOwnerToContacts(selectedIds, ownerId);
    logJob(`Assign Owner · ${name}`);
    pushToast({ title: 'Owner assigned', description: `${count} contact${count === 1 ? '' : 's'} assigned to ${name}.`, variant: 'success' });
  }
  function applyDelete() {
    removeContacts(selectedIds);
    logJob('Delete Contacts');
    pushToast({ title: 'Contacts deleted', description: `${count} contact${count === 1 ? '' : 's'} removed.`, variant: 'success' });
    onClear();
  }
  function applyExport() {
    logJob('Export Contacts (CSV)');
    pushToast({ title: 'Exported', description: `${count} contact${count === 1 ? '' : 's'} in a file.`, variant: 'info' });
  }

  return (
    <div
      className="mx-3 mb-2 flex shrink-0 flex-wrap items-center gap-2 rounded border border-brand-line bg-brand-soft px-3 py-1.5"
      data-tour="contacts.bulkBar"
    >
      <span className="text-13 font-semibold text-brand">{count} selected</span>
      {onAll && all > count && <button onClick={onAll} className="text-13 font-medium text-brand-link hover:underline">Select all: {all}</button>}
      <span className="mx-1 h-4 w-px bg-brand/20" aria-hidden="true" />

      <Popover
        label="Add Tag"
        icon={<Tag size={14} />}
        onClose={() => setNewTag('')}
      >
        <p className="mb-1.5 text-13 font-semibold text-ink-subtle">Add a tag</p>
        <div className="flex gap-1.5">
          <input
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applyAddTag()}
            placeholder="e.g. newsletter"
            autoFocus
            className="w-40 rounded border border-line bg-surface-sunken px-2.5 py-1.5 text-13 text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none"
          />
          <button onClick={applyAddTag} disabled={!newTag.trim()} className="grid h-8 w-8 place-items-center rounded bg-brand text-brand-fg disabled:opacity-40">
            <Check size={14} />
          </button>
        </div>
      </Popover>

      <Popover label="Remove Tag" icon={<TagsIcon size={14} />}>
        <p className="mb-1.5 text-13 font-semibold text-ink-subtle">Remove a tag</p>
        {selectedTags.length === 0 ? (
          <p className="px-1 py-2 text-13 text-ink-subtle">No tags on the selected contacts.</p>
        ) : (
          <div className="flex max-h-48 flex-col gap-0.5 overflow-y-auto">
            {selectedTags.map((t) => (
              <button key={t} onClick={() => applyRemoveTag(t)} className="flex items-center justify-between rounded px-2.5 py-1.5 text-left text-13 font-medium text-ink hover:bg-surface-sunken">
                {t} <X size={14} className="text-ink-subtle" />
              </button>
            ))}
          </div>
        )}
      </Popover>

      <Popover label="Assign Owner" icon={<UserCheck size={14} />}>
        <p className="mb-1.5 text-13 font-semibold text-ink-subtle">Assign owner</p>
        <div className="flex flex-col gap-0.5">
          {users.map((u) => (
            <button key={u.id} onClick={() => applyAssignOwner(u.id, u.name)} className="rounded px-2.5 py-1.5 text-left text-13 font-medium text-ink hover:bg-surface-sunken">
              {u.name}
            </button>
          ))}
        </div>
      </Popover>

      <MoreForThem ids={selectedIds} />
      <button onClick={applyExport} className="flex items-center gap-1.5 rounded border border-line-strong bg-surface px-2.5 py-1 text-13 font-semibold text-ink hover:bg-surface-sunken">
        <Download size={14} /> Export
      </button>
      <button onClick={applyDelete} className="flex items-center gap-1.5 rounded border border-bad/30 bg-surface px-2.5 py-1 text-13 font-semibold text-bad hover:bg-bad/5">
        <Trash2 size={14} /> Delete
      </button>

      <button onClick={onClear} className="ml-auto flex items-center gap-1 rounded px-2 py-1 text-13 font-medium text-ink-muted hover:text-ink">
        <X size={14} /> Clear
      </button>
    </div>
  );
}

/** Small popover trigger + panel used by the bulk-action controls. */
function Popover({
  label,
  icon,
  children,
  onClose,
}: {
  label: string;
  icon: ReactNode;
  children: ReactNode;
  onClose?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) { setOpen(false); onClose?.(); } };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open, onClose]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={cx(
          'flex items-center gap-1.5 rounded border border-line-strong px-2.5 py-1 text-13 font-semibold text-ink hover:bg-surface',
          open ? 'bg-surface' : 'bg-surface',
        )}
      >
        {icon} {label}
      </button>
      {open && (
        <div className="absolute left-0 top-full z-20 mt-1 w-52 rounded border border-line bg-surface p-2 shadow-pop">
          {children}
        </div>
      )}
    </div>
  );
}
