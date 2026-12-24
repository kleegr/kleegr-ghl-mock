/**
 * What comes after a voice note to Ask AI. He reads the answer, then the page itself goes to where it happened: the new
 * visit shines on the calendar, the bill in its list. A slim line on top of that page says what was done, shows what the
 * customer writes back, and leads back to the chat. It has its own place, so it covers nothing.
 */
import { useEffect, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import type { ID, WaNote } from '@/types';
import { usd } from '@/store/base';
import { useStore } from '@/store/useStore';
import { useLive } from '@/people/live';
import { useGo } from '@/components/shell/useGo';
import { dayKey } from '@/data/hours';
import { fullName } from '@/utils';
import { AiFace, Face } from './pieces';
import { AI, useWa } from './state';

type GoTo = ReturnType<typeof useGo>;
const S = () => useStore.getState();

/** What just came in shines for a moment, so the eye finds it. */
export function glow(id: string, first = true) {
  let n = 0; const t = setInterval(() => { const e = document.querySelector<HTMLElement>(`#root [data-id="${id}"]`); if (!e && ++n < 14) return; clearInterval(t); if (!e) return; if (first) e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' }); if (e.tagName === 'TR') { [...e.children].forEach((c) => c.animate([{ backgroundColor: 'rgb(217 253 211)' }, { backgroundColor: 'rgb(217 253 211)', offset: 0.8 }, {}], { duration: 7000 })); return; } e.animate([{ boxShadow: '0 0 0 0 rgb(29 170 97 / .9)' }, { boxShadow: '0 0 0 14px rgb(29 170 97 / 0)' }], { duration: 1100, iterations: 4, easing: 'ease-out' }); }, 160);
}
/** Goes to where a note says it happened, and lets it shine. */
export function showNote(n: WaNote, go: GoTo) {
  if (!n.go) return; const [kind, id] = n.go.focus ?? [], a = kind === 'appointment' ? S().appointments.find((x) => x.id === id) : undefined;
  if (a) go('/calendars', ['day', dayKey(a.startTime)]); else go(n.go.path, kind === 'task' ? undefined : n.go.focus);
  if (id && n.go.path !== '/whatsapp') glow(id); else if (n.shows?.kind === 'list' || n.shows?.kind === 'status') n.shows.ids.forEach((x, k) => setTimeout(() => glow(x, !k), k * 90));
}
/** Everything the assistant wrote to his last word. */
const answers = (notes: WaNote[]) => { let i = notes.length - 1; while (i >= 0 && !notes[i].me) i--; const l = notes.slice(i + 1); return l.filter((n, k) => k === l.length - 1 || !/Should I [^?]*\?$/.test(n.body.trim())); /* it asked, he pressed yes: only what came after that counts */ };
/** The customer this was about, when somebody wrote to him. */
const told = (l: WaNote[]) => { for (const n of l) { const [kind, id] = n.go?.path === '/whatsapp' ? n.go.focus ?? [] : []; if (kind === 'contact') return id; const c = kind === 'conversation' ? S().conversations.find((x) => x.id === id) : undefined; if (c && !c.group) return c.contactId; const v = n.go?.focus?.[0] === 'invoice' ? S().invoices.find((x) => x.id === n.go!.focus![1]) : undefined; if (v) return v.contactId; } return undefined; };

/** In the open chat with Ask AI: something was done, so the page goes there. A question that was answered stays, there he has the line to press. */
export function useAfter() {
  const notes = useStore((s) => s.waNotes), go = useGo(), last = notes[notes.length - 1];
  useEffect(() => {
    const l = answers(notes), n = l.find((x) => x.go && x.state === 'done'); if (!n || last?.me || Date.now() - +new Date(last.at) > 1500) return;
    // he touches something: then he goes on here, and the page stays
    const stay = () => clearTimeout(t), t = setTimeout(() => { window.removeEventListener('pointerdown', stay); if (useWa.getState().open !== AI) return; useWa.setState({ after: { id: n.id, path: n.go!.path, who: told(l), at: +new Date(n.at) } }); showNote(n, go); }, l.length > 1 ? 3000 : 2400);
    window.addEventListener('pointerdown', stay, { once: true }); return () => { clearTimeout(t); window.removeEventListener('pointerdown', stay); };
  }, [last?.id]); // eslint-disable-line react-hooks/exhaustive-deps
}
/** He pressed "Open in Kleegr" himself. */
export const openNote = (n: WaNote, go: GoTo) => { useWa.setState({ after: { id: n.id, path: n.go?.path ?? '', who: undefined, at: Date.now() } }); showNote(n, go); };

const flat = (w: string) => w.replace(/[*_]/g, '').split('\n')[0].trim();
/** The line on top of the page. */
export function AfterBar() {
  const after = useWa((s) => s.after), { pathname } = useLocation(), go = useGo(), here = !!after && after.path.split('?')[0] === pathname && pathname !== '/whatsapp';
  const note = useStore((s) => (after ? s.waNotes.find((n) => n.id === after.id) : undefined)), who = useStore((s) => (after?.who ? s.contacts.find((c) => c.id === after.who) : undefined)), typing = useLive((s) => (after?.who ? s.typing[after.who] !== undefined && s.typing[after.who] !== null : false));
  const paid = useStore((s) => { const v = note?.go?.focus?.[0] === 'invoice' ? s.invoices.find((x) => x.id === note.go!.focus![1]) : undefined; return v?.status === 'paid' ? usd(v.total) : ''; }), saw = useStore((s) => (note?.shows?.kind === 'status' ? s.statuses.find((x) => x.id === note.shows!.ids[0])?.viewers.length ?? 0 : 0)), wrote = useStore((s) => { if (!after?.who) return undefined; const his = s.conversations.filter((c) => c.contactId === after.who && !c.group).map((c) => c.id); return [...s.messages].reverse().find((m) => his.includes(m.conversationId) && m.direction === 'inbound' && m.channel === 'whatsapp' && !m.event && +new Date(m.createdAt) >= after.at)?.body; });
  // first what was done, for a good look at it, then what the customer writes
  const [read, setRead] = useState(false), back = read ? wrote : undefined; useEffect(() => { setRead(false); if (!here) return; const t = setTimeout(() => setRead(true), 3600); return () => clearTimeout(t); }, [here, after?.id]);
  // he went on to another page: the line goes with the one it belonged to
  useEffect(() => { if (!after) return; const t = setTimeout(() => { if (!here) useWa.setState({ after: null }); }, 900); return () => clearTimeout(t); }, [here, after]);
  if (!here || !note) return null; const open = (id: ID) => { useWa.getState().go(id === AI ? AI : S().waChatWith(id)); go('/whatsapp'); };
  return (
    <div data-tour="whatsapp.after" role="status" className="animate-side flex min-h-[60px] shrink-0 items-center gap-3 rounded-tl-xl bg-[#e7f8ee] px-4 py-2 text-[#111b21]">
      {who && (back || (read && paid)) ? <Face who={who} size={40} /> : <AiFace size={40} />}
      <span className="min-w-0 flex-1 leading-[20px]"><span className="line-clamp-2 text-[15px] font-medium">{who && read && paid ? `${fullName(who)} paid ${paid}` : who && back ? `${fullName(who)}: ${back}` : flat(note.body)}</span><span className="block truncate text-[13px] text-[#54656f]">{who && read && paid ? 'By card, just now' : who && back ? 'Just wrote back on WhatsApp' : who && typing ? `${who.firstName} is typing...` : saw ? `Seen by ${saw} so far` : 'From your voice note on WhatsApp'}</span></span>
      {who && back && <button type="button" data-tour="whatsapp.after.chat" onClick={() => open(who.id)} className="h-11 shrink-0 rounded-full bg-white px-4 text-[15px] font-medium text-[#15603e] ring-1 ring-black/[.08] hover:bg-[#f5f6f6]">See the chat</button>}
      <button type="button" data-tour="whatsapp.after.back" onClick={() => open(AI)} className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#1daa61] px-4 text-[15px] font-medium text-white hover:bg-[#188f52]"><ArrowLeft size={18} />WhatsApp</button>
      <button type="button" aria-label="Close" onClick={() => useWa.setState({ after: null })} className="-mr-2 grid h-11 w-9 shrink-0 place-items-center rounded-full text-[#54656f] hover:bg-black/5"><X size={18} /></button>
    </div>
  );
}
