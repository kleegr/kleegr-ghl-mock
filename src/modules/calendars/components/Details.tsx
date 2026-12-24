/** One appointment, from the right, 500 wide: everything about it, and a strip of signs for the contact. */
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CalendarCheck2, Calendar, CircleDollarSign, CircleUserRound, EllipsisVertical, ExternalLink, FileText, Info, Mail, MapPin, MessageSquareMore, NotepadText, Pencil, PhoneCall, SquareCheck, Trash2, UserRound, Users, X, type LucideIcon } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { RailPanel, type RailKey } from '@/components/contact/ContactRail';
import { TalkPane } from '@/components/talk/TalkPane';
import { phoneWords } from '@/components/talk/channels';
import { Own } from '@/parts/Own';
import { cx, fullName } from '@/utils';
import { rangeWords, titled } from '../time';
import { StatusPick } from './BookWindow';

const SIGNS: [string, string, LucideIcon][] = [['info', 'Details', Info], ['contact', 'Contact', Users], ['notes', 'Notes', NotepadText], ['payments', 'Payments', CircleDollarSign], ['talk', 'Messages', MessageSquareMore], ['tasks', 'Tasks', SquareCheck]];

export function Details({ id, onEdit, onClose }: { id: ID; onEdit: () => void; onClose: () => void }) {
  const s = useStore();
  const go = useGo();
  const a = s.appointments.find((x) => x.id === id);
  const contact = s.contacts.find((c) => c.id === a?.contactId);
  const [part, setPart] = useState('info');
  const [menu, setMenu] = useState(false);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [onClose]);
  if (!a) return null;
  const owner = s.users.find((u) => u.id === a.userId), calendar = s.calendars.find((c) => c.id === a.calendarId);
  const tool = 'grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken';
  const row = 'flex h-9 w-full items-center px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  const line = (Icon: LucideIcon, label: string, value: ReactNode) => <div className="flex items-start gap-2.5 py-[7px]"><Icon size={24} strokeWidth={1.6} className="mt-2 shrink-0 text-ink-gray" /><div className="min-w-0 flex-1 text-sm"><p className="text-ink-gray">{label}</p><div className="break-words font-medium text-ink">{value || '-'}</div></div></div>;
  const person = contact && <button onClick={() => { onClose(); go('/contacts', ['contact', contact.id]); }} className="font-semibold text-[#2970ff] hover:underline">{fullName(contact)}</button>;
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={a.title}>
      <button aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-black/40" onClick={onClose} />
      <div data-tour="calendars.appointmentDetail" className="animate-side relative flex h-full w-full max-w-[500px] flex-col bg-surface shadow-pop">
        <header className="flex h-[58px] shrink-0 items-center gap-2 border-b border-line pl-5 pr-3.5 text-base font-semibold text-ink"><span className="flex-1">View details</span>
          <button onClick={onEdit} aria-label="Edit" title="Edit" className={tool}><Pencil size={19} strokeWidth={1.7} /></button>
          <span className="relative"><button onClick={() => setMenu(!menu)} aria-label="More" className={tool}><EllipsisVertical size={19} /></button>{menu && <span className="animate-pop absolute right-0 top-full z-10 w-52 rounded-lg border border-line bg-surface py-1 font-normal shadow-pop" onClick={() => setMenu(false)}>{contact && <button className={row} onClick={() => { s.write(contact.id, `Hi ${contact.firstName}, a reminder: ${a.title}, ${new Date(a.startTime).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${rangeWords(a).split(' \u2013 ')[0]}.`); s.pushToast({ title: `Reminder sent to ${contact.firstName}`, variant: 'success' }); }}>Send a reminder now</button>}<button className={row} onClick={onEdit}>Move to another time</button><button className={row} onClick={() => s.updateAppointment(a.id, { status: 'cancelled' })}>Cancel the appointment</button></span>}</span>
          <button onClick={() => { s.removeAppointment(a.id); s.pushToast({ title: 'Appointment deleted', variant: 'success' }); onClose(); }} aria-label="Delete" title="Delete" className={tool}><Trash2 size={19} strokeWidth={1.7} /></button>
          <button onClick={onClose} aria-label="Close" className={tool}><X size={19} /></button>
        </header>
        <div className="flex min-h-0 flex-1">
          <div className="flex min-w-0 flex-1 flex-col">
            {part === 'info' ? (
              <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3.5 pr-8">
                <span className="rounded-full bg-[#eff8ff] px-2 py-1 text-sm font-medium text-[#1570ef]">{a.blocked ? 'Blocked time' : 'Appointment'}</span>
                <h2 className="mt-4 border-b border-line pb-5 text-lg font-medium text-ink">{titled(a, contact)}</h2>
                <div className="pt-3">
                  {line(Calendar, 'Appointment time', `${new Date(a.startTime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}, ${rangeWords(a)} (EST)`)}
                  {!a.blocked && line(CircleUserRound, 'Contact name', person)}
                  {contact && line(PhoneCall, 'Phone', <button onClick={() => s.openDialer(contact.phone)} className="hover:text-brand">{phoneWords(contact.phone)}</button>)}
                  {contact && line(Mail, 'Email', contact.email)}
                  {line(CircleUserRound, 'Appointment owner', owner?.name)}
                  {!a.blocked && line(MapPin, 'Location', a.location)}
                  {!a.blocked && line(CalendarCheck2, 'Calendar', calendar?.name)}
                  {!a.blocked && line(Users, 'Attendees', person)}
                  {line(UserRound, 'Booked by', a.id.includes('_new_') ? s.users.find((u) => u.isCurrentUser)?.name : contact && fullName(contact))}
                  {!a.blocked && line(ExternalLink, 'Source', a.id.includes('_new_') ? 'Calendar page' : 'Booking page')}
                  {line(FileText, 'Appointment description', a.notes)}
                </div>
                {!a.blocked && <Own on="appointments" id={a.id} side />}
              </div>
            ) : contact && <div className="min-h-0 flex-1">{part === 'talk' ? <TalkPane contact={contact} page noName /> : <RailPanel contact={contact} active={part as RailKey} />}</div>}
            {!a.blocked && part !== 'talk' && <footer className="flex h-[74px] shrink-0 items-center gap-3 border-t border-line px-6 text-sm font-medium text-ink-strong">Status :<StatusPick value={a.status} onPick={(status) => s.updateAppointment(a.id, { status })} /></footer>}
          </div>
          <nav aria-label="About this appointment" className="flex w-[50px] shrink-0 flex-col items-center gap-3 border-l border-line pt-1">{SIGNS.filter(([k]) => contact || k === 'info').map(([k, label, Icon]) => <button key={k} title={label} aria-label={label} aria-pressed={part === k} onClick={() => setPart(k)} className={cx('-ml-px grid h-10 w-full place-items-center border-l-2', part === k ? 'border-brand text-brand' : 'border-transparent text-ink-gray hover:text-ink')}><Icon size={22} strokeWidth={1.6} /></button>)}</nav>
        </div>
      </div>
    </div>,
    document.body,
  );
}
