/**
 * Where an answer is written. Closed it's one line; a press opens it with the
 * channel, who it goes to, and the small tools under the words.
 */
import { useEffect, useRef, useState } from 'react';
import { PicturePick } from '@/modules/build/Shot';
import { Check, ChevronDown, Clock, Delete, DollarSign, EllipsisVertical, Eye, FileText, Image, Maximize2, Mic, Minimize2, Minus, Paperclip, Send, Smile, Sparkles, Star, Tag, Trash2, X, Zap, type LucideIcon } from 'lucide-react';
import type { Channel, Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { Hint, OldMenu, OldRow, useShut } from '@/components/ui/Pop';
import { cx } from '@/utils';
import { CHANNEL, phoneWords } from './channels';
import { useLater } from './later';
import { RequestPayment, SendLater, ToolBox, type Tool } from './Tools';
import { filled } from './values';
import { PenBox, PenLineBar } from './Pen';
import { answerTo, better, type How } from './write';
import { usePref } from '@/modules/settings/usePref';
import { askedLately, linkOf } from '@/store/asking';
import { ASK } from '@/modules/marketing/more/settings';

/** With enough room every tool stands under the words; otherwise most of them wait behind the dots. */
const ROOM = 'hidden [@container(min-width:470px)]:block', DOTS = '[@container(min-width:470px)]:hidden';

export function MessageBox({ contact, channel: usual, onSent, onNote }: {
  contact: Contact; channel: Channel;
  onSent: (body: string, channel: Channel) => void; onNote: (body: string) => void;
}) {
  const account = useStore((s) => s.account);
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
  const [tool, setTool] = useState<Tool | null>(null);
  const [menu, setMenu] = useState<'channel' | 'send' | 'more' | null>(null);
  const [pay, setPay] = useState(false), [later, setLater] = useState(false), [bcc, setBcc] = useState(''), [copy, setCopy] = useState<{ cc?: boolean; bcc?: boolean }>({}), links = useStore((s) => s.links.length), me = useStore((s) => s.users.find((u) => u.isCurrentUser)?.name);
  /** WhatsApp: the message this one answers, and a voice note that's being recorded. */
  const [to, setTo] = useState<string | null>(null);
  const [rec, setRec] = useState<number | null>(null);
  const answers = useStore((s) => (to ? s.messages.find((m) => m.id === to) : undefined));
  useEffect(() => { if (rec === null) return; const t = window.setTimeout(() => setRec(rec + 1), 1000); return () => window.clearTimeout(t); }, [rec]);
  /** What the pen did: how it stood before, one step after the other, and what it says about it. */
  const [pen, setPen] = useState<{ was: string[]; n: number; note?: string; busy?: boolean; more?: boolean } | null>(null), penClock = useRef<number>(), [asks, setAsks] = useState(false), [enter] = usePref('talk.enter', 'send');
  const field = useRef<HTMLTextAreaElement>(null);
  const [shelf, setShelf] = useState(false); /* Media Storage, his own shelf, not the window of the device */
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => { setText(''); setSubject(''); setFiles([]); setNote(false); setOpen(false); setTool(null); setTo(null); setRec(null); setPen(null); setAsks(false); window.clearTimeout(penClock.current); }, [contact.id]);
  const with_ = useRef(contact.id); useEffect(() => { if (with_.current === contact.id && open) return; with_.current = contact.id; setChannel(first); }, [contact.id, first]); // eslint-disable-line react-hooks/exhaustive-deps -- somebody writes another way while he's writing: his own way stays
  useEffect(() => { if (open) field.current?.focus(); }, [open, note, channel]);
  useEffect(() => {
    const answer = (e: Event) => { const d = (e as CustomEvent<{ channel?: Channel; subject?: string; /** A new one, no answer. */ fresh?: boolean; replyTo?: string; /** Stands in the box then. */ words?: string; pen?: How | 'answer'; review?: boolean }>).detail; setOpen(true); setNote(false); if (d?.channel) setChannel(d.channel); setTo(d?.replyTo ?? null); if (d?.subject) setSubject(d.fresh ? d.subject : /^re:/i.test(d.subject) ? d.subject : `Re: ${d.subject}`); if (d?.words) setText(d.words); if (d?.pen) now.current.byPen(d.pen, d.words ?? now.current.text, d.channel); if (d?.review) now.current.review(d.channel); };
    window.addEventListener('talk-answer', answer);
    return () => window.removeEventListener('talk-answer', answer);
  }, []);
  useShut(!!menu || !!tool, () => { setMenu(null); setTool(null); });

  const email = channel === 'email' && !note;
  const channels = [...new Set<Channel>(['sms', 'whatsapp', 'email', first])];
  const fill = (w: string) => filled(w, contact, useStore.getState());
  const put = (words: string, more?: string[]) => { if (more?.length) setFiles((all) => [...new Set([...all, ...more])].slice(0, 5)); setText((t) => (t && !/\s$/.test(t) ? `${t} ${words}` : t + words)); setTool(null); field.current?.focus(); };

  /** Writes with the pen: a short moment, then it stands in the box, and what stood there before can come back. */
  const byPen = (how: How | 'answer', from = text, by = channel) => {
    setTool(null); setMenu(null); setAsks(false); const again = how === 'answer' && !!pen?.more, n = again ? pen.n + 1 : 0, was = [...(pen?.was ?? []), from]; setPen({ was, n, busy: true, more: how === 'answer' }); window.clearTimeout(penClock.current);
    penClock.current = window.setTimeout(() => {
      if (how === 'answer') { let k = n, w = answerTo(contact, by, k); for (let i = 0; i < 4 && w === from; i++) w = answerTo(contact, by, ++k); setText(w); setPen({ was, n: k, more: true }); if (by === 'email' && !subject) { const l = useStore.getState().messages.filter((m) => m.subject && m.direction === 'inbound' && useStore.getState().conversations.some((c) => c.id === m.conversationId && c.contactId === contact.id)).pop()?.subject; setSubject(l ? (/^re:/i.test(l) ? l : `Re: ${l}`) : useStore.getState().account.name); } }
      else { const x = better(from, how, contact); setText(x.text); setPen(x.text === from ? { was: was.slice(0, -1), n: 0, note: x.note } : { was, n: 0, note: x.note }); }
      useStore.getState().spendAi('Writing', 0.02);
    }, 550);
  };
  const penBack = () => { if (!pen) return; const was = [...pen.was], last = was.pop(); if (last !== undefined) setText(last); setPen(was.length ? { was, n: pen.n, note: 'That\'s how it stood before' } : null); };
  /** The ask for a review with the link in it. It goes out as one, so it stands with the requests too. */
  const review = (by: Channel = channel) => { const s = useStore.getState(), way = by === 'email' ? 'email' : by === 'whatsapp' ? 'whatsapp' : 'sms', own = s.prefs.find((p) => p.id === `review.${way}`)?.value, w = (typeof own === 'string' && own.trim()) || ASK[way], link = linkOf(s), full = (/\{link\}/.test(w) ? w : `${w.trim()} ${way === 'email' ? '\n\n' : ''}{link}`).replace(/ \n/g, '\n').replace(/\{first\}/g, contact.firstName || contact.lastName).replace(/\{link\}/g, link); setTool(null); setMenu(null); setPen(null); setNote(false); if (by !== way) setChannel(way); setText(full); if (way === 'email') setSubject(String(s.prefs.find((p) => p.id === 'review.email.subject')?.value ?? '{first}, how did we do?').replace(/\{first\}/g, contact.firstName || contact.lastName)); setAsks(true); setOpen(true); field.current?.focus(); };
  const now = useRef({ byPen, review, text }); now.current = { byPen, review, text };
  const many = (w: string) => { const l = w.split(',').map((x) => x.trim()).filter(Boolean); return l.length ? l : undefined; }, wipe = () => { setText(''); setFiles([]); setPen(null); setAsks(false); };
  const ready = !!text.trim() || files.length > 0;
  const send = (at?: number) => {
    const words = fill(text.trim()) || files.join(', ');
    if (!ready) return;
    if (note) onNote(words);
    else if (asks && !at) { const s = useStore.getState(); s.requestReview(contact.id, { channel: email ? 'email' : channel === 'whatsapp' ? 'whatsapp' : 'sms', words }); pushToast({ title: `Asked ${contact.firstName || contact.lastName} for a review`, description: 'It stands under Reputation, Requests.', variant: 'success' }); onSent(words, channel); }
    else if (at) { useLater.getState().add({ contactId: contact.id, body: words, channel, subject: email ? subject : undefined, at, files: files.length ? files : undefined }); pushToast({ title: 'It goes out by itself', description: new Date(at).toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' }), variant: 'success' }); }
    else {
      const s = useStore.getState();
      const talk = s.conversations.filter((c) => c.contactId === contact.id).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0];
      if (talk) s.sendMessage(talk.id, words, { channel, subject: email ? subject || undefined : undefined, attachments: files, replyTo: channel === 'whatsapp' && to ? to : undefined, cc: email ? many(cc) : undefined, bcc: email ? many(bcc) : undefined });
      else s.write(contact.id, words, { channel, subject: email ? subject || undefined : undefined });
      onSent(words, channel);
    }
    setText(''); setSubject(''); setFiles([]); setMenu(null); setTo(null); setPen(null); setAsks(false);
  };
  const sendVoice = () => {
    const s = useStore.getState(), long = Math.max(1, rec ?? 1), talk = s.conversations.filter((c) => c.contactId === contact.id).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0];
    if (talk) s.sendMessage(talk.id, 'Voice note', { channel: 'whatsapp', voice: long }); setRec(null); onSent('Voice note', 'whatsapp');
  };
  const C = CHANNEL[channel];
  const way = (on: boolean) => cx('flex h-9 w-full items-center gap-2.5 px-3 text-left text-sm font-medium', on ? 'bg-[#eff6ff] text-[#194185]' : 'text-ink-strong hover:bg-surface-sunken');
  const channelMenu = menu === 'channel' && (
    <div data-pop role="menu" className={cx('animate-pop absolute left-0 z-30 w-[220px] rounded border border-line bg-surface py-1 shadow-pop', open ? 'top-full mt-1' : 'bottom-full mb-1')}>
      {channels.map((c) => { const M = CHANNEL[c], on = !note && c === channel; return <button key={c} type="button" data-tour={`conversations.way.${c}`} role="menuitemradio" aria-checked={on} onClick={() => { setChannel(c); setNote(false); setMenu(null); setOpen(true); }} className={way(on)}><M.icon size={16} style={{ color: M.color }} /><span className="flex-1">{M.label}</span>{on && <Check size={15} className="text-[#2563eb]" />}</button>; })}
      {!open && <button type="button" role="menuitemradio" aria-checked={note} onClick={() => { setNote(true); setMenu(null); setOpen(true); }} className={way(note)}><Eye size={16} className="text-ink-strong" /><span className="flex-1">Internal Comment</span></button>}
    </div>
  );
  const sendButton = (
    <span data-pop className="relative flex h-6 shrink-0 text-white">
      <button type="button" data-tour="conversations.sendButton" onClick={() => send()} disabled={!ready} aria-label={note ? 'Add the comment' : 'Send'} className={cx('grid h-6 place-items-center bg-brand hover:bg-brand-link disabled:bg-[#84adff]', note ? 'w-7 rounded' : 'w-[29px] rounded-l')}><Send size={14} /></button>
      {!note && <button type="button" onClick={() => setMenu(menu === 'send' ? null : 'send')} disabled={!ready} aria-label="When to send" aria-expanded={menu === 'send'} className="grid h-6 w-5 place-items-center rounded-r border-l border-white/40 bg-brand hover:bg-brand-link disabled:bg-[#84adff]"><ChevronDown size={13} /></button>}
      {menu === 'send' && (
        <span role="menu" className="animate-pop absolute bottom-full right-0 z-30 mb-2 w-[178px] rounded bg-surface py-1 shadow-pop">
          {([[Send, 'Send', () => send()], [Clock, 'Send Later', () => { setMenu(null); setLater(true); }]] as [LucideIcon, string, () => void][]).map(([Icon, words, press]) => <button key={words} type="button" role="menuitem" onClick={press} className="flex h-9 w-full items-center gap-2.5 px-3.5 text-left text-sm font-medium text-ink hover:bg-surface-sunken"><Icon size={15} className="text-ink-strong" />{words}</button>)}
        </span>
      )}
    </span>
  );
  const small = 'grid h-7 w-7 place-items-center rounded text-ink-strong hover:bg-surface-behind';
  const flip = (x: Tool) => () => { setMenu(null); setTool(tool === x ? null : x); };
  /** In the order they stand in: always there, or only with room (`far`). */
  const tools: { icon: LucideIcon; name: string; hint?: string; press: () => void; on?: boolean; far?: boolean; pale?: boolean; /** Nothing there it could do something with. */ none?: boolean; ai?: boolean }[] = [
    ...(note ? [] : [{ icon: Sparkles, name: 'Write with AI', press: flip('pen'), on: tool === 'pen', ai: true }]),
    { icon: Smile, name: 'Emojis', press: flip('smile'), on: tool === 'smile' },
    ...(note ? [] : [{ icon: Paperclip, name: 'Attach files', press: () => { setMenu(null); setShelf(true); }, far: true }, { icon: FileText, name: 'Insert snippet', press: flip('ready'), on: tool === 'ready', far: true }, { icon: Zap, name: 'Insert trigger link', hint: links ? undefined : 'No trigger links available', pale: !links, press: () => { if (links) flip('link')(); }, on: tool === 'link', far: true }, { icon: Tag, name: 'Insert custom value', press: flip('value'), on: tool === 'value', far: true }, { icon: DollarSign, name: 'Request Payment', press: () => { setMenu(null); setPay(true); }, far: true }, { icon: Star, name: 'Ask for a review', hint: contact.dnd ? 'Doesn\'t want messages' : undefined, pale: contact.dnd, press: () => { if (!contact.dnd) review(); }, on: asks, far: true },
      ...(email ? [{ icon: Image, name: 'Insert image', press: () => { setMenu(null); setShelf(true); } }] : []), ...(channel === 'whatsapp' ? [{ icon: Mic, name: 'Voice note', press: () => setRec(rec === null ? 0 : null), on: rec !== null }] : [])]),
    { icon: Delete, name: 'Clear Composer', press: wipe, none: !text.trim() && !files.length },
  ];
  const chip = 'inline-flex h-[22px] min-w-0 max-w-full items-center gap-1 rounded border border-line bg-surface px-1.5 text-[13.5px] font-medium text-ink';
  const copyTo = (words: string, v: string, set: (x: string) => void) => <label className="flex h-8 items-center gap-2 border-t border-line px-2.5 text-13 text-ink-muted">{words}<input autoFocus value={v} onChange={(e) => set(e.target.value)} placeholder="name@example.com" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" /></label>;

  return (
    <div ref={root} data-tour="conversations.composer" data-contact={contact.id} className="shrink-0 px-3.5 pb-2.5">
      {waiting.map((l) => <p key={l.id} className="mb-1.5 flex items-center gap-2 rounded bg-brand-soft px-3 py-1.5 text-13 text-brand-link"><Clock size={14} /><span className="min-w-0 flex-1 truncate">{new Date(l.at).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' })}: {l.body}</span><button onClick={() => useLater.getState().drop(l.id)} aria-label="Don't send it"><X size={14} /></button></p>)}
      {!open ? (
        <div className="flex h-[42px] items-center rounded border border-line-strong bg-surface">
          <span data-pop className="relative h-full border-r border-line">
            <button data-tour="conversations.channel" onClick={() => setMenu(menu === 'channel' ? null : 'channel')} aria-label={`Channel: ${C.label}`} title={C.label} className="flex h-full items-center gap-1.5 px-3 hover:bg-surface-sunken"><C.icon size={16} style={{ color: C.color }} /><ChevronDown size={14} className="text-ink-gray" /></button>
            {channelMenu}
          </span>
          <button onClick={() => setOpen(true)} className="h-full min-w-0 flex-1 truncate px-2 text-left text-sm text-ink-gray">{text || 'Type a message'}</button>
          <span className="flex h-full items-center border-l border-line px-2">{sendButton}</span>
        </div>
      ) : (
        <>
          <div className={cx('animate-in rounded border', note ? 'border-[#fdc71c] bg-[#fffbe0]' : 'border-[#84adff] bg-surface')}>
            <div className={cx('flex h-10 items-center gap-1 rounded-t px-3', note ? 'border-b border-[#fdc71c] bg-[#fef7c3]' : 'bg-[#eff4ff]')}>
              <span data-pop className="relative">
                <button data-tour="conversations.channel" onClick={() => (note ? setNote(false) : setMenu(menu === 'channel' ? null : 'channel'))} aria-label={note ? C.label : `Channel: ${C.label}`} className={cx('flex h-7 items-center gap-1.5 rounded px-2 text-sm font-medium', note ? 'text-ink-strong' : 'bg-surface text-brand-link')}><C.icon size={16} style={{ color: note ? undefined : C.color }} />{C.label}{!note && <ChevronDown size={14} />}</button>
                {channelMenu}
              </span>
              <span className="mx-2 h-5 w-px bg-line-strong" />
              <button onClick={() => setNote(true)} aria-pressed={note} className={cx('flex h-7 items-center gap-1.5 rounded px-2 text-sm font-medium', note ? 'bg-[#fffbe0] text-[#b54708]' : 'text-ink-strong hover:text-ink')}><Eye size={16} />Internal Comment</button>
              <span className="ml-auto flex"><button onClick={() => { setOpen(false); setBig(false); }} aria-label="Close the box" className={small}><Minus size={16} /></button><button onClick={() => setBig(!big)} aria-label={big ? 'Make it smaller' : 'Make it bigger'} className={small}>{big ? <Minimize2 size={14} /> : <Maximize2 size={14} />}</button></span>
            </div>
            {!note && !email && (
              <div className="flex min-h-[33px] items-center gap-3 border-b border-line-strong px-3 text-13">
                <span className="min-w-0 flex-1 truncate"><span className="mr-5 font-medium text-ink">From:</span><span className="text-ink-strong">{channel === 'sms' || channel === 'whatsapp' ? phoneWords(account.phone) : account.name}</span></span><span className="h-4 w-px bg-line-strong" />
                <span className="min-w-0 flex-1 truncate"><span className="mr-5 font-medium text-ink">To:</span><span className="text-ink-strong">{channel === 'sms' || channel === 'whatsapp' ? phoneWords(contact.phone) : `${contact.firstName} ${contact.lastName}`}</span></span>
              </div>
            )}
            {email && (
              <div className="border-b border-line">
                <div className="space-y-1 px-2.5 py-2 text-13 text-ink-muted">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className="w-9 shrink-0">From</span><span className={chip}><Avatar name={account.name} size="xs" className="!h-4 !w-4 !text-[7px]" /><span className="truncate">{account.email}</span></span><span className="shrink-0 border-l border-line pl-2">From Name:</span><span className={chip}><span className="truncate">{me ?? account.name}</span></span></div>
                  <div className="flex items-center gap-2"><span className="w-9 shrink-0">To</span><span className={chip}><Avatar name={`${contact.firstName} ${contact.lastName}`} size="xs" className="!h-4 !w-4 !text-[7px]" /><span className="truncate">{contact.email || 'No email yet'}</span></span><span className="ml-auto flex shrink-0 gap-2"><button type="button" aria-pressed={!!copy.cc} onClick={() => setCopy({ ...copy, cc: !copy.cc })} className="hover:text-ink">CC</button><button type="button" aria-pressed={!!copy.bcc} onClick={() => setCopy({ ...copy, bcc: !copy.bcc })} className="hover:text-ink">BCC</button></span></div>
                </div>
                {copy.cc && copyTo('CC', cc, setCc)}{copy.bcc && copyTo('BCC', bcc, setBcc)}
                <label className="flex h-[33px] items-center gap-2 border-t border-line px-2.5 text-sm text-ink-muted">Subject:<input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Enter subject" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" /></label>
              </div>
            )}
            {answers && channel === 'whatsapp' && !note && <p className="mx-3 mt-2 flex items-center gap-2 rounded border-l-4 border-[#1faf55] bg-surface-sunken px-2 py-1 text-13 text-ink-muted"><span className="min-w-0 flex-1 truncate"><span className="block text-xs font-medium text-[#1a8f47]">{answers.direction === 'outbound' ? 'You' : answers.from ?? contact.firstName}</span>{answers.body}</span><button onClick={() => setTo(null)} aria-label="Don't quote it"><X size={14} /></button></p>}
            {rec !== null && <p className="mx-3 mt-2 flex items-center gap-3 rounded bg-bad-soft px-3 py-2 text-sm text-bad"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-bad" />Recording {Math.floor(rec / 60)}:{String(rec % 60).padStart(2, '0')}<button onClick={() => setRec(null)} className="ml-auto text-13 font-medium text-ink-muted">Cancel</button><button onClick={sendVoice} className="rounded bg-brand px-3 py-1 text-13 font-semibold text-white">Send</button></p>}
            <textarea
              ref={field} data-tour="conversations.words" value={text} onChange={(e) => setText(e.target.value)} aria-label="Message"
              onKeyDown={(e) => { if (e.key === 'Enter' && (enter === 'line' ? e.ctrlKey || e.metaKey : !e.shiftKey) && !email) { e.preventDefault(); send(); } }}
              placeholder={note ? '@ to tag users, Internal comment - visible only to your team.' : 'Type a message'}
              className={cx('block w-full resize-none bg-transparent px-3 py-2.5 text-15 leading-6 text-ink outline-none placeholder:text-ink-gray', big ? 'h-[300px]' : 'h-[124px]')}
            />
            {pen && !note && <PenLineBar busy={pen.busy} note={pen.note} more={pen.more} onMore={() => byPen('answer')} onBack={penBack} onClose={() => setPen(null)} />}
            {asks && !note && <p data-tour="conversations.reviewLine" className="mx-3 mb-2 flex items-center gap-2 rounded-lg bg-[#fffaeb] px-2.5 py-1.5 text-13 text-[#93370d]"><Star size={14} className="shrink-0" /><span className="min-w-0 flex-1">{(() => { const was = askedLately(useStore.getState(), contact, email ? 'email' : 'sms'); return was ? `Asked already on ${new Date(was).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}. Send it only if you want to ask once more.` : 'Asks for a review. Press Send, and it stands under Reputation, Requests.'; })()}</span><button type="button" onClick={wipe} className="h-7 shrink-0 px-1 font-semibold">Don't ask</button></p>}
            {files.length > 0 && <p className="flex flex-wrap gap-1.5 px-3 pb-2">{files.map((f) => <span key={f} className="flex items-center gap-1 rounded bg-surface-behind px-2 py-0.5 text-13 text-ink-strong"><Paperclip size={12} />{f}<button onClick={() => setFiles((all) => all.filter((x) => x !== f))} aria-label={`Take ${f} off`}><X size={12} /></button></span>)}</p>}
            <div className={cx('relative flex h-10 items-center rounded-b pl-2', !note && 'bg-[#f9fafb]')}>
              {tool && <span data-pop className="absolute left-2 top-0">{tool === 'pen' ? <PenBox contact={contact} text={text} onPick={byPen} /> : <ToolBox key={tool} tool={tool} contact={contact} put={put} />}</span>}
              <span className="flex min-w-0 flex-1 items-center gap-1">
                {tools.map((x) => <span key={x.name} data-pop className={cx('group/hint relative', x.far && ROOM)}><button type="button" disabled={x.none} onClick={x.press} aria-label={x.name} aria-pressed={x.on} className={cx(small, x.on && 'bg-[#dbe7ff] text-brand', x.ai && 'text-[#7f56d9]', (x.pale || x.none) && 'text-ink-subtle')}><x.icon size={16} strokeWidth={1.8} /></button>{!x.on && <Hint up>{x.hint ?? x.name}</Hint>}</span>)}
                {!note && <span data-pop className={cx('relative', DOTS)}><button type="button" onClick={() => { setTool(null); setMenu(menu === 'more' ? null : 'more'); }} aria-label="More tools" aria-expanded={menu === 'more'} className={small}><EllipsisVertical size={17} /></button>{menu === 'more' && <OldMenu className="bottom-full left-0 mb-1 w-[200px]">{tools.filter((x) => x.far).map((x) => <OldRow key={x.name} icon={x.icon} off={x.pale} onClick={() => { setMenu(null); x.press(); }}>{x.name}</OldRow>)}</OldMenu>}</span>}
              </span>
              {email && <button type="button" onClick={() => { wipe(); setSubject(''); setOpen(false); }} aria-label="Throw the email away" className={cx(small, 'mr-2')}><Trash2 size={16} strokeWidth={1.8} /></button>}
              <span className={cx('flex h-full items-center px-2', !note && 'border-l border-line')}>{sendButton}</span>
            </div>
            {shelf && <PicturePick onClose={() => setShelf(false)} take={(_, name) => setFiles((all) => [...new Set([...all, name])].slice(0, 5))} />}
          </div>
          <p className="mt-1.5 flex justify-between text-xs text-ink-gray"><span>{email || note ? '' : `Chars: ${text.length} | Segs: ${text.trim() ? Math.ceil(text.length / 160) : 0}`}</span>{!email && <span><span className="font-medium text-ink underline">{enter === 'line' ? 'Ctrl + Enter' : 'Shift + Enter'}</span> {enter === 'line' ? 'to send' : 'to add a new line'}</span>}</p>
        </>
      )}
      {pay && <RequestPayment contact={contact} onClose={() => setPay(false)} />}
      {later && <SendLater onClose={() => setLater(false)} onSend={(at) => { setLater(false); send(at); }} />}
    </div>
  );
}
