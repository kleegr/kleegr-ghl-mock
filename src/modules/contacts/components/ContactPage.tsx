/** One customer's own page: the details, the talk, and a panel for everything else. */
import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { useShell } from '@/components/shell/useShell';
import { ContactDetails } from '@/components/contact/ContactDetails';
import { ContactRail, RailPanel, type RailKey } from '@/components/contact/ContactRail';
import { TalkPane } from '@/components/talk/TalkPane';
import { isSmall } from '@/agents/small';
import { cx } from '@/utils';
import { useContactsModule } from '../context';

export function ContactPage() {
  const { openContactId, openContact, closeContact, order } = useContactsModule();
  const contact = useStore((s) => s.contacts.find((c) => c.id === openContactId));
  const tiny = useShell((s) => s.tiny);
  const [panel, setPanel] = useState<RailKey | null>(() => (useShell.getState().slim || isSmall() /* his small Kleegr: who it is and every word, nothing empty beside it */ ? null : 'opportunities'));
  const [talk, setTalk] = useState(false);
  if (!contact) return null;
  const at = Math.max(0, order.indexOf(contact.id));
  const step = (by: 1 | -1) => { const next = order[at + by]; if (next) openContact(next); };
  return (
    <div data-tour="contacts.detail" className="flex h-full min-h-0 bg-surface-behind md:gap-3 md:p-3 md:pr-0">
      <div className={cx('min-w-0 overflow-hidden rounded-xl', tiny ? (talk ? 'hidden' : 'w-full') : 'w-[232px] shrink-0 xl:w-[320px]')}>
        <ContactDetails contact={contact} page={{ at: at + 1, of: Math.max(order.length, 1), onBack: closeContact, onStep: step, onDeleted: closeContact }} />
      </div>
      <div data-tour="contacts.detailTabs" className={cx('min-w-0 flex-1 overflow-hidden rounded-xl', tiny && !talk && 'hidden')}>
        <TalkPane contact={contact} page onBack={tiny ? () => setTalk(false) : undefined} />
      </div>
      {!tiny && panel && <div className="w-[236px] shrink-0 overflow-hidden rounded-xl lg:w-[270px] xl:w-[440px]"><RailPanel contact={contact} active={panel} onClose={() => setPanel(null)} /></div>}
      {!tiny && <div className="-ml-3 flex"><ContactRail active={panel} onPick={setPanel} /></div>}
      {tiny && !talk && <button onClick={() => setTalk(true)} className="fixed bottom-4 right-4 z-10 h-11 rounded-full bg-brand px-5 text-sm font-semibold text-white shadow-pop">Open the talk</button>}
    </div>
  );
}
