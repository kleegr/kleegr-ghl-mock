/** Conversations has three parts under one address: the inbox, "Manual actions" and its settings. Each opens by ?tab=. */
import { useSearchParams } from 'react-router-dom';
import { usePagePath, type PathTab } from '@/components/shell/useShell';
import { Conversations as Inbox } from '../Conversations';
import { Manual } from './Manual';
import { TalkSettings } from './TalkSettings';

const PARTS: PathTab[] = [{ id: 'inbox', label: 'Inbox' }, { id: 'manual', label: 'Manual Actions' }, { id: 'settings', label: 'Conversation Settings' }];
export function Conversations() {
  const [params, setParams] = useSearchParams(), wanted = params.get('tab'), at = PARTS.some((p) => p.id === wanted) ? wanted! : 'inbox'; usePagePath('Conversations', PARTS, at, (id) => { if (id !== at) setParams(id === 'inbox' ? {} : { tab: id }); });
  return at === 'manual' ? <Manual /> : at === 'settings' ? <TalkSettings /> : <Inbox />;
}
