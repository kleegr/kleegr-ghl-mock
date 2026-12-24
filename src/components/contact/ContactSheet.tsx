/** One contact in a wide sheet from the right, over the page: the talk, and the strip with everything else. */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, PanelRight, X } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { useGo } from '@/components/shell/useGo';
import { TalkPane } from '@/components/talk/TalkPane';
import { fullName } from '@/utils';
import { ContactRail, RailPanel, type RailKey } from './ContactRail';

export function ContactSheet({ id, start = 'opportunities', onClose }: { id: ID; start?: RailKey; onClose: () => void }) {
  const contact = useStore((s) => s.contacts.find((c) => c.id === id));
  const go = useGo();
  const [panel, setPanel] = useState<RailKey | null>(start);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [onClose]);
  if (!contact) return null;
  const tool = 'grid h-8 w-8 place-items-center rounded text-ink hover:bg-surface-sunken';
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={fullName(contact)}>
      <button aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-black/50" onClick={onClose} />
      <div className="animate-side relative flex h-full w-full max-w-[1200px] flex-col bg-surface-behind shadow-pop">
        <header className="flex h-[46px] shrink-0 items-center gap-3 border-b border-line bg-surface px-4">
          <Avatar name={fullName(contact)} size="sm" />
          <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{fullName(contact)}</h2>
          <button onClick={() => setPanel(panel ? null : start)} aria-label="Panel in or out" title="Panel" className={tool}><PanelRight size={17} /></button>
          <button onClick={() => { onClose(); go('/contacts', ['contact', id]); }} aria-label="Open the contact's page" title="Open the page" className={tool}><ExternalLink size={16} /></button>
          <button onClick={onClose} aria-label="Close" className={tool}><X size={17} /></button>
        </header>
        <div className="flex min-h-0 flex-1 gap-3 py-3 pl-3 md:p-4 md:pr-0">
          <div className="min-w-0 flex-1 overflow-hidden rounded-xl"><TalkPane contact={contact} page noName /></div>
          {panel && <div className="hidden w-[300px] shrink-0 overflow-hidden rounded-xl md:block xl:w-[348px]"><RailPanel contact={contact} active={panel} /></div>}
          <div className="-ml-3 flex"><ContactRail withContact active={panel} onPick={setPanel} /></div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
