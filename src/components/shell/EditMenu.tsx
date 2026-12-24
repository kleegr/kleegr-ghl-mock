import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, MousePointerClick, Pin } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';
import { useStore } from '@/store/useStore';
import { arrange } from '@/parts/use';
import { partById, partId } from '@/parts/registry';
import { visibleGroups, visiblePages, type NavGroup, type NavPage } from './nav';
import { useShell } from './useShell';
import { useMenu } from './useMenu';

const SMALL = 'grid h-8 w-8 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken disabled:text-line-strong disabled:hover:bg-transparent';

/** "Edit" at the menu's foot: hide what this business doesn't need, give it another word, move it up or down. */
export function EditMenu({ onClose }: { onClose: () => void }) {
  const { groups } = useMenu();
  const { parts, pins, lists, made, renamePart, takeOut, putBack, orderParts, pin } = useStore();
  const setChanging = useShell((s) => s.setChanging);
  const [open, setOpen] = useState<string | null>(null);
  const usual = arrange('menu', visibleGroups(), parts.filter((c) => c.order), (g) => g.id, (g) => g);
  const touched = parts.some((c) => c.id.startsWith('menu'));
  const change = (id: string) => parts.find((c) => c.id === id);
  const move = (i: number, by: number) => { const keys = usual.map((g) => g.id); [keys[i], keys[i + by]] = [keys[i + by], keys[i]]; orderParts('menu', keys); };

  const line = (id: string, name: string, Icon: NavGroup['icon'] | undefined, more?: JSX.Element) => {
    const info = partById(id) ?? { id, name, kind: 'page' as const, where: 'in the menu' }, out = !!change(id)?.out;
    return (
      <>
        {Icon && <Icon size={16} strokeWidth={1.6} className={cx('shrink-0', out ? 'text-ink-subtle' : 'text-ink-strong')} />}
        <input
          aria-label={`Name of ${name}`} value={change(id)?.name ?? name} placeholder={name} disabled={out}
          onChange={(e) => renamePart(info, e.target.value)}
          className="h-8 min-w-0 flex-1 rounded border border-transparent bg-transparent px-2 text-sm text-ink outline-none hover:border-line focus:border-brand disabled:text-ink-subtle"
        />
        {more}
        {info.fixed ? <span className="w-8" /> : (
          <button aria-label={out ? `Show ${name}` : `Hide ${name}`} aria-pressed={out} onClick={() => (out ? putBack(id) : takeOut(info))} className={SMALL}>{out ? <EyeOff size={16} /> : <Eye size={16} />}</button>
        )}
      </>
    );
  };
  const pagesOf = (g: NavGroup): NavPage[] => [...visiblePages(g), ...(g.id === 'crm' ? [...lists.map((l) => ({ label: l.many, path: `/lists/${l.id}` })), ...made.filter((m) => m.place === 'menu').map((m) => ({ label: m.name, path: `/own/${m.id}` }))] : [])];

  return (
    <Modal
      open onClose={onClose} title="Edit the menu" size="sm"
      footer={<><Button variant="secondary" disabled={!touched} onClick={() => useStore.setState((s) => ({ parts: s.parts.filter((c) => !c.id.startsWith('menu')) }))}>Back to the usual menu</Button><Button onClick={onClose}>Done</Button></>}
    >
      <p className="mb-3 text-sm text-ink-muted">Rename what your team calls differently, move it, and hide what you don't need.</p>
      {usual.map((g, i) => (
        <div key={g.id} className="border-b border-line last:border-0">
          <div className="flex h-11 items-center gap-1.5">
            {line(partId('menu', g.id), g.label, g.icon, (
              <>
                <button aria-label={`Move ${g.label} up`} disabled={i === 0 || !!usual[i - 1]?.own !== !!g.own} onClick={() => move(i, -1)} className={SMALL}><ArrowUp size={15} /></button>
                <button aria-label={`Move ${g.label} down`} disabled={i === usual.length - 1 || !!usual[i + 1]?.own !== !!g.own} onClick={() => move(i, 1)} className={SMALL}><ArrowDown size={15} /></button>
                {g.path ? <span className="w-8" /> : <button aria-label={`Pages of ${g.label}`} aria-expanded={open === g.id} onClick={() => setOpen(open === g.id ? null : g.id)} className={SMALL}><ChevronDown size={16} className={cx('transition-transform', open === g.id && 'rotate-180')} /></button>}
              </>
            ))}
          </div>
          {open === g.id && groups && (
            <div className="mb-2 ml-6 border-l border-line pl-2">
              {pagesOf(g).map((p) => (
                <div key={p.path} className="flex h-10 items-center gap-1.5">
                  {line(partId(`menu.${g.id}`, p.path), p.label, undefined, (
                    <button aria-label={pins.some((x) => x.id === p.path) ? `Take ${p.label} off the top` : `Pin ${p.label} on top`} aria-pressed={pins.some((x) => x.id === p.path)} onClick={() => pin(p.path, !pins.some((x) => x.id === p.path))} className={SMALL}><Pin size={14} className={cx(pins.some((x) => x.id === p.path) && 'fill-current')} /></button>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      <button onClick={() => { onClose(); setChanging(true); }} className="mt-4 flex w-full items-center gap-3 rounded-lg border border-line px-3 py-2.5 text-left hover:bg-surface-sunken">
        <MousePointerClick size={18} strokeWidth={1.6} className="shrink-0 text-brand" />
        <span><span className="block text-sm font-medium text-ink">Change the page itself</span><span className="block text-xs text-ink-gray">Press on a button, a column or a card to take it out, or add your own.</span></span>
      </button>
    </Modal>
  );
}
