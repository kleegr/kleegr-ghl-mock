import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';
import { NAV, pageOf, visibleGroups, type NavGroup } from './nav';
import { useStore } from '@/store/useStore';
import { setMenuChange, useMenu } from './useMenu';

/** "Edit" at the menu's foot: hide what this business doesn't need, or give it another word. */
export function EditMenu({ onClose }: { onClose: () => void }) {
  const { groups } = useMenu();
  const changes = useStore((s) => s.look.menu);
  const setLook = useStore((s) => s.setLook);
  const all = visibleGroups();
  const opportunities = pageOf('/opportunities');

  const line = (key: string, usual: string, now: string, hidden: boolean, icon: NavGroup['icon'], canHide: boolean) => {
    const Icon = icon;
    return (
      <div key={key} className="flex h-11 items-center gap-3 border-b border-line last:border-0">
        <Icon size={16} strokeWidth={1.6} className={cx('shrink-0', hidden ? 'text-ink-subtle' : 'text-ink-strong')} />
        <input
          aria-label={`Name of ${usual}`} value={now} placeholder={usual} disabled={hidden}
          onChange={(e) => setMenuChange({ path: key, label: e.target.value })}
          className="h-8 min-w-0 flex-1 rounded border border-transparent bg-transparent px-2 text-sm text-ink outline-none hover:border-line focus:border-brand disabled:text-ink-subtle"
        />
        {canHide && (
          <button aria-label={hidden ? `Show ${usual}` : `Hide ${usual}`} aria-pressed={hidden} onClick={() => setMenuChange({ path: key, hidden: !hidden })} className="grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-sunken">
            {hidden ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
    );
  };
  const labelOf = (key: string, usual: string) => changes.find((c) => c.path === key)?.label ?? groups.find((g) => g.id === key)?.label ?? usual;

  return (
    <Modal
      open onClose={onClose} title="Edit the menu" size="sm"
      footer={<><Button variant="secondary" onClick={() => setLook({ menu: [], names: {} })}>Back to the usual menu</Button><Button onClick={onClose}>Done</Button></>}
    >
      <p className="mb-3 text-sm text-ink-muted">Rename what your team calls differently, and hide what you don't need.</p>
      {opportunities && line(opportunities.path, opportunities.label, labelOf(opportunities.path, opportunities.label), false, opportunities.icon ?? NAV[0].icon, false)}
      {all.map((g) => line(g.id, g.label, labelOf(g.id, g.label), !!changes.find((c) => c.path === g.id)?.hidden, g.icon, g.id !== 'dashboard'))}
    </Modal>
  );
}
