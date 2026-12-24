/**
 * Where an answer is written. Closed it's one line; a press opens it with the
 * channel, who it goes to, and the small tools under the words.
 */
import { num } from '@/assistant/num';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Clock, Delete, DollarSign, Eye, FileText, Maximize2, Mic, Minimize2, Minus, Paperclip, Send, Smile, Tag, X, Zap, type LucideIcon } from 'lucide-react';
import type { Channel, Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';
import { CHANNEL, phoneWords } from './channels';
import { useLater } from './later';

const SMILES = ['👍', '😊', '🎉', '✅', '👋', '🙌', '🙏', '⏰', '📍', '🔧', '⭐', '💙'];
const VALUES = [['First name', '{{contact.first_name}}'], ['Last name', '{{contact.last_name}}'], ['Phone', '{{contact.phone}}'], ['Our business name', '{{location.name}}'], ['Our phone', '{{location.phone}}']] as const;

type Tool = 'smile' | 'ready' | 'link' | 'value' | null;

export function MessageBox({ contact, channel: usual, onSent, onNote }: {
  contact: Contact; channel: Channel;
  onSent: (body: string, channel: Channel) => void; onNote: (body: string) => void;
}) {
  const account = useStore((s) => s.account);
  const ready_ = useStore((s) => s.snippets);
  const pushToast = useStore((s) => s.pushToast);
  const waiting = useLater((s) => s.list).filter((l) => l.contactId === contact.id);
  const first: Channel = usual === 'call' ? 'sms' : usual;
  const [open, setOpen] = useState(false);
  const [big, setBig] = useState(false);
  const [channel, setChannel] = useState<Channel>(first);
  const [note, setNote] = useState(false);
  const [text, setText] = useState('');
  const [subject, setSubject] = useState('');
  const [cc, setCc] = useState('');
  const [files, setFiles] = useState<string[]>([]);
  const [tool, setTool] = useState<Tool>(null);
  const [menu, setMenu] = useState<'channel' | 'send' | null>(null);
  const [pay, setPay] = useState(false);
  /** WhatsApp: the message this one answers, and a voice note that's being recorded. */
  const [to, setTo] = useState<string | null>(null);
  const [rec, setRec] = useState<number | null>(null);
  const answers = useStore((s) => (to ? s.messages.find((m) => m.id === to) : undefined));
  useEffect(() => { if (rec === null) return; const t = window.setTimeout(() => setRec(rec + 1), 1000); return () => window.clearTimeout(t); }, [rec]);
  const field = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => { setText(''); setSubject(''); setFiles([]); setNote(false); setOpen(false); setTool(null); setTo(null); setRec(null); }, [contact.id]);
  useEffect(() => { setChannel(first); }, [contact.id, first]);
  useEffect(() => { if (open) field.current?.focus(); }, [open, note, channel]);
  useEffect(() => {
    const answer = (e: Event) => { const d = (e as CustomEvent<{ channel?: Channel; subject?: string; replyTo?: string }>).detail; setOpen(true); setNote(false); if (d?.channel) setChannel(d.channel); setTo(d?.replyTo ?? null); if (d?.subject) setSubject(/^re:/i.test(d.subject) ? d.subject : `Re: ${d.subject}`); };
    window.addEventListener('talk-answer', answer);
    return () => window.removeEventListener('talk-answer', answer);
  }, []);
  useEffect(() => {
    if (!menu && !tool) return;
    const shut = (e: PointerEvent) => { if (!(e.target as Element).closest('[data-pop]')) { setMenu(null); setTool(null); } };
    window.addEventListener('pointerdown', shut);
    return () => window.removeEventListener('pointerdown', shut);
  }, [menu, tool]);

  const email = channel === 'email' && !note;
  const channels = [...new Set<Channel>(['sms', 'whatsapp', 'email', first])];
  const fill = (s: string) => s.replace(/\{\{contact\.first_name\}\}|\{first\}/g, contact.firstName).replace(/\{\{contact\.last_name\}\}/g, contact.lastName).replace(/\{\{contact\.phone\}\}/g, phoneWords(contact.phone)).replace(/\{\{location\.name\}\}/g, account.name).replace(/\{\{location\.phone\}\}/g, phoneWords(account.phone));
  const site = `https://${(account.website || 'your-site.example').replace(/^https?:\/\//, '').replace(/\/$/, '')}`;
  const LINKS = [['Book a time', `${site}/book`], ['Pay online', `${site}/pay`], ['Leave a review', `${site}/review`]] as const;
  const put = (words: string) => { setText((t) => (t && !/\s$/.test(t) ? `${t} ${words}` : t + words)); setTool(null); field.current?.focus(); };

  const ready = !!text.trim() || files.length > 0;
  const send = (at?: number) => {
    const words = fill(text.trim()) || files.join(', ');
    if (!ready) return;
    if (note) onNote(words);
    else if (at) { useLater.getState().add({ contactId: contact.id, body: words, channel, subject: email ? subject : undefined, at }); pushToast({ title: 'It goes out by itself', description: new Date(at).toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' }), variant: 'success' }); }
    else {
      const s = useStore.getState();
      const talk = s.conversations.filter((c) => c.contactId === contact.id).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0];
      if (talk) s.sendMessage(talk.id, words, { channel, subject: email ? subject || undefined : undefined, attachments: files, replyTo: channel === 'whatsapp' && to ? to : undefined, cc: email && cc ? cc.split(',').map((x) => x.trim()).filter(Boolean) : undefined });
      else s.write(contact.id, words, { channel, subject: email ? subject || undefined : undefined });
      onSent(words, channel);
    }
    setText(''); setSubject(''); setFiles([]); setMenu(null); setTo(null);
  };
  const sendVoice = () => {
    const s = useStore.getState(), long = Math.max(1, rec ?? 1), talk = s.conversations.filter((c) => c.contactId === contact.id).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0];
    if (talk) s.sendMessage(talk.id, 'Voice note', { channel: 'whatsapp', voice: long }); setRec(null); onSent('Voice note', 'whatsapp');
  };
  const tomorrow = () => { const d = new Date(Date.now() + 86_400_000); if (d.getDay() === 6) d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d.getTime(); };

  const C = CHANNEL[channel];
  const row = 'flex h-8 w-full items-center gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  const channelMenu = menu === 'channel' && (
    <div data-pop role="menu" className="animate-pop absolute bottom-full left-0 z-30 mb-1 w-[198px] rounded-lg border border-line bg-surface py-1 shadow-pop">
      {channels.map((c) => { const M = CHANNEL[c]; return <button key={c} role="menuitemradio" aria-checked={!note && c === channel} onClick={() => { setChannel(c); setNote(false); setMenu(null); setOpen(true); }} className={row}><M.icon size={16} style={{ color: M.color }} /><span className="flex-1">{M.label}</span>{!note && c === channel && <span className="text-brand">✓</span>}</button>; })}
      <button role="menuitemradio" aria-checked={note} onClick={() => { setNote(true); setMenu(null); setOpen(true); }} className={row}><Eye size={16} className="text-ink-gray" /><span className="flex-1">Internal Comment</span>{note && <span className="text-brand">✓</span>}</button>
    </div>
  );
  const sendButton = (
    <span data-pop className="relative flex h-7 shrink-0 text-white">
      <button data-tour="conversations.sendButton" onClick={() => send()} disabled={!ready} aria-label={note ? 'Add the comment' : 'Send'} className="grid w-9 place-items-center rounded-l bg-brand hover:bg-brand-link disabled:bg-[#84adff]"><Send size={15} /></button>
      <button onClick={() => setMenu(menu === 'send' ? null : 'send')} disabled={!ready || note} aria-label="When to send" className="grid w-7 place-items-center rounded-r border-l border-white/40 bg-brand hover:bg-brand-link disabled:bg-[#84adff]"><ChevronDown size={14} /></button>
      {menu === 'send' && (
        <span className="animate-pop absolute bottom-full right-0 z-30 mb-1 w-56 rounded-lg border border-line bg-surface py-1 shadow-pop">
          <button className={row} onClick={() => send()}><Send size={15} className="text-ink-gray" />Send now</button>
          <button className={row} onClick={() => send(Date.now() + 3_600_000)}><Clock size={15} className="text-ink-gray" />In one hour</button>
          <button className={row} onClick={() => send(tomorrow())}><Clock size={15} className="text-ink-gray" />{new Date(tomorrow()).toLocaleDateString('en-US', { weekday: 'long' })} at 9:00 AM</button>
        </span>
      )}
    </span>
  );
  const small = 'grid h-7 w-7 place-items-center rounded text-ink-muted hover:bg-surface-behind';
  const toolButton = (Icon: LucideIcon, name: string, press: () => void, on?: boolean) => <button key={name} data-pop title={name} aria-label={name} onClick={press} className={cx(small, on && 'bg-surface-behind text-brand')}><Icon size={17} strokeWidth={1.8} /></button>;
  const flip = (t: Tool) => () => setTool(tool === t ? null : t);

  return (
    <div ref={root} data-tour="conversations.composer" className="shrink-0 px-3.5 pb-2.5">
      {waiting.map((l) => <p key={l.id} className="mb-1.5 flex items-center gap-2 rounded bg-brand-soft px-3 py-1.5 text-13 text-brand-link"><Clock size={14} /><span className="min-w-0 flex-1 truncate">{new Date(l.at).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' })}: {l.body}</span><button onClick={() => useLater.getState().drop(l.id)} aria-label="Don't send it"><X size={14} /></button></p>)}
      {!open ? (
        <div className="flex h-[41px] items-center rounded border border-line-strong bg-surface">
          <span data-pop className="relative h-full border-r border-line">
            <button onClick={() => setMenu(menu === 'channel' ? null : 'channel')} aria-label={`Channel: ${C.label}`} title={C.label} className="flex h-full items-center gap-1.5 px-3 hover:bg-surface-sunken"><C.icon size={16} style={{ color: C.color }} /><ChevronDown size={14} className="text-ink-gray" /></button>
            {channelMenu}
          </span>
          <button onClick={() => setOpen(true)} className="h-full min-w-0 flex-1 truncate px-2 text-left text-sm text-ink-gray">{text || 'Type a message'}</button>
          <span className="flex h-full items-center border-l border-line px-2">{sendButton}</span>
        </div>
      ) : (
        <>
          <div className={cx('animate-in rounded-md border bg-surface', note ? 'border-[#fdb022]' : 'border-[#84adff]')}>
            <div className={cx('flex h-10 items-center gap-1 rounded-t-md px-3', note ? 'bg-[#fffaeb]' : 'bg-brand-soft')}>
              <span data-pop className="relative">
                <button onClick={() => (note ? setNote(false) : setMenu(menu === 'channel' ? null : 'channel'))} className={cx('flex h-7 items-center gap-1.5 rounded px-2 text-sm font-medium', note ? 'text-ink-muted' : 'bg-surface text-brand-link')}><C.icon size={16} style={{ color: note ? undefined : C.color }} />{C.label}<ChevronDown size={14} /></button>
                {channelMenu}
              </span>
              <span className="mx-2 h-5 w-px bg-line-strong" />
              <button onClick={() => setNote(true)} aria-pressed={note} className={cx('flex h-7 items-center gap-1.5 rounded px-2 text-sm font-medium', note ? 'bg-surface text-[#b54708]' : 'text-ink-muted hover:text-ink')}><Eye size={16} />Internal Comment</button>
              <span className="ml-auto flex"><button onClick={() => { setOpen(false); setBig(false); }} aria-label="Close the box" className={small}><Minus size={16} /></button><button onClick={() => setBig(!big)} aria-label={big ? 'Make it smaller' : 'Make it bigger'} className={small}>{big ? <Minimize2 size={14} /> : <Maximize2 size={14} />}</button></span>
            </div>
            {!note && (
              <div className="flex min-h-8 items-center gap-3 border-b border-line-strong px-3 text-13">
                <span className="min-w-0 flex-1 truncate"><span className="font-medium text-ink">From:</span> <span className="text-ink-muted">{email ? account.email : channel === 'sms' || channel === 'whatsapp' ? phoneWords(account.phone) : account.name}</span></span><span className="h-4 w-px bg-line-strong" />
                <span className="min-w-0 flex-1 truncate"><span className="font-medium text-ink">To:</span> <span className="text-ink-muted">{email ? contact.email : channel === 'sms' || channel === 'whatsapp' ? phoneWords(contact.phone) : `${contact.firstName} ${contact.lastName}`}</span></span>
              </div>
            )}
            {email && (
              <>
                <label className="flex h-9 items-center gap-2 border-b border-line px-3 text-13 font-medium text-ink">Cc<input value={cc} onChange={(e) => setCc(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm font-normal outline-none" /></label>
                <label className="flex h-9 items-center gap-2 border-b border-line px-3 text-13 font-medium text-ink">Subject<input value={subject} onChange={(e) => setSubject(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm font-normal outline-none" /></label>
              </>
            )}
            {answers && channel === 'whatsapp' && !note && <p className="mx-3 mt-2 flex items-center gap-2 rounded border-l-4 border-[#1faf55] bg-surface-sunken px-2 py-1 text-13 text-ink-muted"><span className="min-w-0 flex-1 truncate"><span className="block text-xs font-medium text-[#1a8f47]">{answers.direction === 'outbound' ? 'You' : answers.from ?? contact.firstName}</span>{answers.body}</span><button onClick={() => setTo(null)} aria-label="Don't quote it"><X size={14} /></button></p>}
            {rec !== null && <p className="mx-3 mt-2 flex items-center gap-3 rounded bg-bad-soft px-3 py-2 text-sm text-bad"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-bad" />Recording {Math.floor(rec / 60)}:{String(rec % 60).padStart(2, '0')}<button onClick={() => setRec(null)} className="ml-auto text-13 font-medium text-ink-muted">Cancel</button><button onClick={sendVoice} className="rounded bg-brand px-3 py-1 text-13 font-semibold text-white">Send</button></p>}
            <textarea
              ref={field} value={text} onChange={(e) => setText(e.target.value)} aria-label="Message"
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !email) { e.preventDefault(); send(); } }}
              placeholder={note ? 'Only your team sees this. Write @name to call somebody.' : 'Type a message'}
              className={cx('block w-full resize-none bg-transparent px-3 py-2.5 text-base leading-6 text-ink outline-none placeholder:text-ink-gray', big ? 'h-[300px]' : 'h-[118px]')}
            />
            {files.length > 0 && <p className="flex flex-wrap gap-1.5 px-3 pb-2">{files.map((f) => <span key={f} className="flex items-center gap-1 rounded bg-surface-behind px-2 py-0.5 text-13 text-ink-strong"><Paperclip size={12} />{f}<button onClick={() => setFiles((all) => all.filter((x) => x !== f))} aria-label={`Take ${f} off`}><X size={12} /></button></span>)}</p>}
            <div className="relative flex h-10 items-center rounded-b-md border-t border-line bg-surface-panel pl-2">
              {tool && (
                <div data-pop className="animate-pop absolute bottom-full left-2 z-30 mb-1 w-72 rounded-lg border border-line bg-surface p-1.5 shadow-pop">
                  {tool === 'smile' && <div className="grid grid-cols-6">{SMILES.map((s) => <button key={s} onClick={() => put(s)} className="grid h-10 place-items-center rounded text-lg hover:bg-surface-sunken">{s}</button>)}</div>}
                  {tool === 'ready' && ready_.map((r) => <button key={r.id} onClick={() => put(fill(r.body))} className="block w-full rounded px-2 py-1.5 text-left hover:bg-surface-sunken"><span className="block text-sm font-medium text-ink">{r.name}</span><span className="block truncate text-13 text-ink-gray">{fill(r.body)}</span></button>)}
                  {tool === 'link' && LINKS.map(([name, link]) => <button key={name} onClick={() => put(link)} className="block w-full rounded px-2 py-1.5 text-left hover:bg-surface-sunken"><span className="block text-sm font-medium text-ink">{name}</span><span className="block truncate text-13 text-ink-gray">{link}</span></button>)}
                  {tool === 'value' && VALUES.map(([name, v]) => <button key={v} onClick={() => put(v)} className="flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left hover:bg-surface-sunken"><span className="text-sm text-ink">{name}</span><span className="truncate text-xs text-ink-gray">{fill(v)}</span></button>)}
                </div>
              )}
              <span className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
                {toolButton(Smile, 'Smiles', flip('smile'), tool === 'smile')}
                {toolButton(Paperclip, 'Add a file', () => file.current?.click())}
                {toolButton(FileText, 'Ready answers', flip('ready'), tool === 'ready')}
                {toolButton(Zap, 'Links', flip('link'), tool === 'link')}
                {toolButton(Tag, 'Values', flip('value'), tool === 'value')}
                {toolButton(DollarSign, 'Ask for a payment', () => setPay(true))}
                {channel === 'whatsapp' && !note && toolButton(Mic, 'Voice note', () => setRec(rec === null ? 0 : null), rec !== null)}
                {toolButton(Delete, 'Wipe', () => { setText(''); setFiles([]); })}
              </span>
              <span className="flex h-full items-center border-l border-line px-3">{sendButton}</span>
            </div>
            <input ref={file} type="file" multiple hidden onChange={(e) => { const names = [...(e.target.files ?? [])].map((f) => f.name); setFiles((all) => [...new Set([...all, ...names])].slice(0, 5)); e.target.value = ''; }} />
          </div>
          <p className="mt-1.5 flex justify-between text-xs text-ink-gray"><span>{email || note ? '' : `Chars: ${text.length} | Segs: ${text.trim() ? Math.ceil(text.length / 160) : 0}`}</span>{!email && <span><span className="font-medium text-ink underline">Shift + Enter</span> to add a new line</span>}</p>
        </>
      )}
      {pay && <AskPayment contact={contact} onClose={() => setPay(false)} />}
    </div>
  );
}

function AskPayment({ contact, onClose }: { contact: Contact; onClose: () => void }) {
  const { addInvoice, sendInvoice, pushToast } = useStore.getState();
  const [sum, setSum] = useState('');
  const [name, setName] = useState('');
  const n = (num(sum) ?? 0);
  const send = () => { const inv = addInvoice({ contactId: contact.id, name: name.trim() || 'Payment', items: [{ name: name.trim() || 'Payment', unitPrice: n }] }); sendInvoice(inv.id); pushToast({ title: `${contact.firstName} has the bill on the phone`, variant: 'success' }); onClose(); };
  return (
    <Modal open onClose={onClose} title="Ask for a payment" size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={send} disabled={!(n > 0)}>Send</Button></>}>
      <label className="mb-4 block text-sm font-medium text-ink-strong">How much<input autoFocus inputMode="decimal" value={sum} onChange={(e) => setSum(e.target.value)} placeholder="$ 0" className="field mt-1.5 h-10" /></label>
      <label className="block text-sm font-medium text-ink-strong">What for<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Deposit" className="field mt-1.5 h-10" /></label>
    </Modal>
  );
}
