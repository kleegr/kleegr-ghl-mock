/** The WhatsApp number that's connected, and what comes in through it. */
import { useState } from 'react';
import { BadgeCheck, MessageCircle, Plus, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { phoneWords } from '@/components/talk/channels';
import { cx } from '@/utils';
import { BOX, Card, Flip, Head, Line, Sheet, Sign } from './ui';
import { usePref } from './usePref';
import { APPROVED, counts, freshOfficial, MODES, modeOf, officialOf, setMode, setOfficial, type Official } from './whatsIn';

export function WhatsApp() {
  const [adds, setAdds] = useState(false);
  usePagePath('WhatsApp'); const s = useStore(), go = useGo(), n = s.phoneNumbers.find((x) => /whats/i.test(x.label)) ?? s.phoneNumbers[0], chats = s.conversations.filter((c) => c.channel === 'whatsapp').length;
  const mode = modeOf(s), num = counts(s), line = officialOf(s), [opens, setOpens] = useState(false), [ticket, setTicket] = usePref('whatsapp.ticket', false), [who, setWho] = usePref('whatsapp.who', true), [names, setNames] = usePref('whatsapp.contacts', true);
  return (
    <Sheet>
      <Head title="WhatsApp" line="Your own number. Every chat stands in Conversations, beside texts and emails."><Button size="lg" variant="secondary" onClick={() => setAdds(true)}><Plus size={16} />Add a number</Button></Head>
      <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
        <Card title="Your number" right={<span className="rounded-full bg-good-soft px-2.5 py-0.5 text-13 font-medium text-good">Connected</span>}>
          <div data-id={n?.id} className="flex items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-full bg-good-soft text-good"><MessageCircle size={22} /></span><span className="flex-1"><b className="block text-base font-semibold text-ink">{phoneWords(n?.number ?? '')}</b><span className="text-sm text-ink-gray">{s.account.name} · {chats} chats</span></span><Button variant="secondary" onClick={() => go('/conversations')}>Open the chats</Button></div>
          {s.phoneNumbers.filter((x) => x.id !== n?.id && /^whats/i.test(x.label)).map((x) => <div key={x.id} data-id={x.id} className="mt-4 flex items-center gap-4 border-t border-line pt-4"><span className="grid h-12 w-12 place-items-center rounded-full bg-good-soft text-good"><MessageCircle size={22} /></span><span className="flex-1"><b className="block text-base font-semibold text-ink">{phoneWords(x.number)}</b><span className="text-sm text-ink-gray">{x.label.replace(/^whatsapp,? ?/i, '') || 'WhatsApp'} · Connected</span></span><Sign label={`Take ${phoneWords(x.number)} off`} onPress={() => s.removeNumber(x.id)}><X size={18} /></Sign></div>)}
        </Card>
        <Card title="What comes in" tour="settings.toggles"><fieldset className="mb-2" data-tour="whatsapp.mode"><legend className="sr-only">Which chats come in</legend>{MODES.map((m) => <label key={m.id} data-id={`mode_${m.id}`} className={cx('mb-2 flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-2.5', mode === m.id ? 'border-brand bg-brand-soft/50' : 'border-line')}><input type="radio" name="whats-mode" aria-label={m.name} checked={mode === m.id} onChange={() => setMode(m.id)} className="mt-1 h-4 w-4 accent-[#155eef]" /><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">{m.name}</span><span className="block text-13 text-ink-gray">{m.line}</span></span><span className="mt-0.5 text-xs text-ink-gray">{m.short}</span></label>)}<p role="status" className="text-13 text-ink-muted">In your inbox now: {num.ones} {num.ones === 1 ? 'chat' : 'chats'} with one person{(mode === 'all' || mode === 'groups') ? `, ${num.groups} ${num.groups === 1 ? 'group' : 'groups'}` : ''}. {num.aside ? `${num.aside} stay on the phone. ` : ''}{num.aside && num.ones ? 'Whoever texts or emails you too stays in the inbox. ' : ''}It counts for the whole number.</p></fieldset><Flip on={names} onFlip={() => setNames(!names)} label="A new number becomes a contact" /><Flip on={who} onFlip={() => setWho(!who)} label="Show who of the team answered" line="Only your team sees it" /><Flip on={ticket} onFlip={() => setTicket(!ticket)} label="Open a ticket for every message" line="A closed one opens again when the customer writes" /></Card>
        <Card title="The official WhatsApp business line" tour="whatsapp.official" right={line ? <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-13 font-medium text-brand-link">This is how it will look</span> : undefined}>
          {line ? <OfficialLine line={line} /> : <div className="flex flex-wrap items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand"><BadgeCheck size={22} /></span><span className="min-w-[200px] flex-1 text-sm text-ink-muted">You have the official line from Meta already, or you want it. It comes in beside your scanned number, and every message stands there once. You don't need it to begin.</span><Button onClick={() => setOpens(true)}>Set it beside my number</Button></div>}
        </Card>
      </div>
      {opens && <Beside onClose={() => setOpens(false)} />}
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
/** Both lines side by side: which one answers, and that nothing stands there twice. */
function OfficialLine({ line }: { line: Official }) {
  const biz = useStore((s) => s.account.name), put = (p: Partial<Official>) => setOfficial({ ...line, ...p });
  return <>
    <div className="flex items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand"><BadgeCheck size={22} /></span><span className="min-w-0 flex-1"><b className="block text-base font-semibold text-ink">{line.name}</b><span className="text-sm text-ink-gray">{phoneWords(line.number)} · Official business line</span></span><Sign label="Take the official line off" onPress={() => setOfficial(null)}><X size={18} /></Sign></div>
    <div className="mt-3 border-t border-line"><Flip on={line.once} onFlip={() => put({ once: !line.once })} label="Every message once" line={line.once ? 'Your scanned number stands on "With official WhatsApp". It leaves out what already came over the official line.' : 'Both lines bring the same message now, so it stands in the chat two times. Switch this on.'} /></div>
    <label className="mt-3 block text-sm font-medium text-ink-strong">Your answers go out from<select aria-label="Your answers go out from" value={line.from} onChange={(e) => put({ from: e.target.value as Official['from'] })} className={cx(BOX, 'mt-1.5')}><option value="scanned">Your scanned number, no charge for a message</option><option value="official">The official line, Meta charges by its own price list</option></select></label>
    <p className="mt-4 text-13 font-medium text-ink-strong">When a customer hasn't written for a day, the official line sends only approved texts</p>
    <ul className="mt-2 space-y-2">{APPROVED(biz).map(([n, t]) => <li key={n} className="rounded-lg border border-line px-3 py-2 text-13 text-ink-muted"><b className="font-medium text-ink">{n}</b><span className="ml-2 rounded-full bg-good-soft px-2 py-0.5 text-xs text-good">Approved</span><span className="mt-0.5 block">{t}</span></li>)}</ul>
    <p className="mt-3 text-13 text-ink-gray">Our team connects the real line together with you. Meta approves your business first.</p>
  </>;
}
function Beside({ onClose }: { onClose: () => void }) {
  const s = useStore(), usual = freshOfficial(s), [name, setName] = useState(usual.name), [number, setNumber] = useState(phoneWords(usual.number)), [once, setOnce] = useState(true), ok = !!name.trim() && number.replace(/\D/g, '').length >= 10;
  return (
    <Modal open onClose={onClose} title="The official line beside yours" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!ok} onClick={() => { setOfficial({ name: name.trim(), number: number.trim(), once, from: 'scanned' }); onClose(); }}>Show me how it looks</Button></>}>
      <div className="space-y-4"><Line label="The name customers see" need><input className={BOX} aria-label="The name customers see" value={name} onChange={(e) => setName(e.target.value)} /></Line><Line label="The number of the official line" need hint={ok || !number ? 'The same number as now, or another one' : 'A phone number has ten digits'}><input className={BOX} type="tel" aria-label="The number of the official line" value={number} onChange={(e) => setNumber(e.target.value)} /></Line><Flip on={once} onFlip={() => setOnce(!once)} label="Every message once" line="Your scanned number goes to: With official WhatsApp" /><p className="text-13 text-ink-gray">Nothing is connected from here. You see how the two stand side by side, and our team connects the real one with you.</p></div>
    </Modal>
  );
}
