/** The WhatsApp number that's connected, and what comes in through it. */
import { useState } from 'react';
import { MessageCircle, Plus, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { phoneWords } from '@/components/talk/channels';
import { BOX, Card, Flip, Head, Line, Sheet, Sign } from './ui';
import { usePref } from './usePref';

export function WhatsApp() {
  const [adds, setAdds] = useState(false);
  usePagePath('WhatsApp'); const s = useStore(), go = useGo(), n = s.phoneNumbers.find((x) => /whats/i.test(x.label)) ?? s.phoneNumbers[0], chats = s.conversations.filter((c) => c.channel === 'whatsapp').length;
  const [groups, setGroups] = usePref('whatsapp.groups', true), [ticket, setTicket] = usePref('whatsapp.ticket', false), [who, setWho] = usePref('whatsapp.who', true), [names, setNames] = usePref('whatsapp.contacts', true);
  return (
    <Sheet>
      <Head title="WhatsApp" line="Your own number. Every chat stands in Conversations, beside texts and emails."><Button size="lg" variant="secondary" onClick={() => setAdds(true)}><Plus size={16} />Add a number</Button></Head>
      <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
        <Card title="Your number" right={<span className="rounded-full bg-good-soft px-2.5 py-0.5 text-13 font-medium text-good">Connected</span>}>
          <div data-id={n?.id} className="flex items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-full bg-good-soft text-good"><MessageCircle size={22} /></span><span className="flex-1"><b className="block text-base font-semibold text-ink">{phoneWords(n?.number ?? '')}</b><span className="text-sm text-ink-gray">{s.account.name} · {chats} chats</span></span><Button variant="secondary" onClick={() => go('/conversations')}>Open the chats</Button></div>
          {s.phoneNumbers.filter((x) => x.id !== n?.id && /^whats/i.test(x.label)).map((x) => <div key={x.id} data-id={x.id} className="mt-4 flex items-center gap-4 border-t border-line pt-4"><span className="grid h-12 w-12 place-items-center rounded-full bg-good-soft text-good"><MessageCircle size={22} /></span><span className="flex-1"><b className="block text-base font-semibold text-ink">{phoneWords(x.number)}</b><span className="text-sm text-ink-gray">{x.label.replace(/^whatsapp,? ?/i, '') || 'WhatsApp'} · Connected</span></span><Sign label={`Take ${phoneWords(x.number)} off`} onPress={() => s.removeNumber(x.id)}><X size={18} /></Sign></div>)}
        </Card>
        <Card title="What comes in" tour="settings.toggles"><Flip on={groups} onFlip={() => setGroups(!groups)} label="Groups too" line="They stand in the inbox like every other chat" /><Flip on={names} onFlip={() => setNames(!names)} label="A new number becomes a contact" /><Flip on={who} onFlip={() => setWho(!who)} label="Show who of the team answered" line="Only your team sees it" /><Flip on={ticket} onFlip={() => setTicket(!ticket)} label="Open a ticket for every message" line="A closed one opens again when the customer writes" /></Card>
      </div>
      {adds && <Another onClose={() => setAdds(false)} />}
    </Sheet>
  );
}
/** One more number: what it's for, and it stands under the first one. */
function Another({ onClose }: { onClose: () => void }) {
  const s = useStore(), [name, setName] = useState('');
  const save = () => { s.addNumber(`WhatsApp, ${name.trim() || 'second number'}`); onClose(); };
  return (
    <Modal open onClose={onClose} title="Add a number" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Connect</Button></>}>
      <Line label="What it's for" hint="$29 a month"><input autoFocus className={BOX} value={name} placeholder="Second office" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save(); }} /></Line>
    </Modal>
  );
}
