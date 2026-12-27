/** An email to many, open in somebody's conversation: the way it was built. What he presses in it counts. */
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { touch } from '@/store/mailing';
import { say } from '../../office/kit';
import { Letter } from './MailRoom';
import { useLeads } from './MailResults';

export default function MailIn({ id, contactId, words }: { id: ID; contactId: ID; words: string }) {
  const c = useStore((s) => s.campaigns.find((x) => x.id === id)), who = useStore((s) => s.contacts.find((x) => x.id === contactId)), leads = useLeads(), get = useStore.getState, set = useStore.setState as unknown as Parameters<typeof touch>[1];
  if (!c || c.type !== 'email') return <p className="whitespace-pre-wrap text-sm leading-6 text-ink">{words}</p>;
  return <Letter c={c} who={who} press={(b) => { touch(get, set, c.id, contactId, 'click', b.text || b.alt); leads(b.to); }} off={() => { touch(get, set, c.id, contactId, 'off'); say('Unsubscribed', `${who?.firstName || who?.lastName || 'This contact'} gets no more emails to many.`); }} />;
}
