/** One appointment, from the right, 500 wide: everything about it, and a strip of signs for the contact. */
import { useEffect, useState, type ReactNode } from 'react';
import { out } from '@/canvas/home';
import { BellRing, CalendarCheck2, CircleSlash, Repeat, Calendar, CircleDollarSign, CircleUserRound, DoorOpen, EllipsisVertical, ExternalLink, FileText, Info, Mail, MapPin, MessageSquareMore, NotepadText, Pencil, PhoneCall, Plus, SquareCheck, Trash2, UserRound, Users, X, type LucideIcon } from 'lucide-react';
import type { Appointment, ID } from '@/types';
import { and, inClass, isThere, kindOf, pageOf, seatsOf } from '@/store/calendars';
import { cameIn } from '@/store/money';
import { cash } from '@/modules/payments/lib/words';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { RailPanel, type RailKey } from '@/components/contact/ContactRail';
import { TalkPane } from '@/components/talk/TalkPane';
import { phoneWords } from '@/components/talk/channels';
import { Own } from '@/parts/Own';
import { cx, fullName } from '@/utils';
import { roomsOf } from '../rooms';
import { STATUS, rangeWords, titled } from '../time';
import { StatusPick } from './StatusPick';
import { NOTES, notesAhead, sendNote, sameSeries } from '@/store/calNotes';
import { spoken } from '@/store/base';
import { EndWindow } from './EndWindow';
import { ConsentWindow } from './ConsentWindow';
import { consentOf } from '../consent';

const SIGNS: [string, string, LucideIcon][] = [['info', 'Details', Info], ['contact', 'Contact', Users], ['notes', 'Notes', NotepadText], ['payments', 'Payments', CircleDollarSign], ['talk', 'Messages', MessageSquareMore], ['tasks', 'Tasks', SquareCheck]];

export function Details({ id, onEdit, onClose, onOpen, onAdd }: { id: ID; onEdit: () => void; onClose: () => void; /** Somebody else in the same class. */ onOpen: (id: ID) => void; onAdd: (a: Appointment) => void }) {
  const s = useStore();
  const go = useGo();
  const a = s.appointments.find((x) => x.id === id);
  const contact = s.contacts.find((c) => c.id === a?.contactId);
  const [part, setPart] = useState('info'), [consent, setConsent] = useState(false);
  const [menu, setMenu] = useState(false), [ending, setEnding] = useState<'cancel' | 'delete'>();
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [onClose]);
  if (!a) return null;
  const owner = s.users.find((u) => u.id === a.userId), calendar = s.calendars.find((c) => c.id === a.calendarId);
  // a class: everybody who's in it, one press shows that person
  const group = calendar && !a.blocked && kindOf(calendar) === 'class' ? inClass(s, calendar, +new Date(a.startTime)) : [], seats = calendar ? seatsOf(calendar) : 0, bill = s.invoices.find((v) => v.id === a.invoiceId), paid = bill ? cameIn(bill) : 0;
  const nameOf = (contactId: ID) => { const c = s.contacts.find((x) => x.id === contactId); return c ? fullName(c) : 'Customer'; }, mine = a.online ? undefined : a.id.includes('_new_');
  const tool = 'grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken';
  const row = 'flex h-9 w-full items-center px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  const line = (Icon: LucideIcon, label: string, value: ReactNode) => <div className="flex items-start gap-2.5 py-[7px]"><Icon size={24} strokeWidth={1.6} className="mt-2 shrink-0 text-ink-gray" /><div className="min-w-0 flex-1 text-sm"><p className="text-ink-gray">{label}</p><div className="break-words font-medium text-ink">{value || '-'}</div></div></div>;
  const person = contact && <button onClick={() => { onClose(); go('/contacts', ['contact', contact.id]); }} className="font-semibold text-[#2970ff] hover:underline">{fullName(contact)}</button>;
  return out(
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={a.title}>
      <button aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-black/40" onClick={onClose} />
      <div data-tour="calendars.appointmentDetail" className="animate-side relative flex h-full w-full max-w-[500px] flex-col bg-surface shadow-pop">
        <header className="flex h-[58px] shrink-0 items-center gap-2 border-b border-line pl-5 pr-3.5 text-base font-semibold text-ink"><span className="flex-1">View details</span>
          <button onClick={onEdit} aria-label="Edit" title="Edit" className={tool}><Pencil size={19} strokeWidth={1.7} /></button>
          <span className="relative"><button onClick={() => setMenu(!menu)} aria-label="More" className={tool}><EllipsisVertical size={19} /></button>{menu && <span className="animate-pop absolute right-0 top-full z-10 w-52 rounded-lg border border-line bg-surface py-1 font-normal shadow-pop" onClick={() => setMenu(false)}>{calendar?.change && !a.blocked && a.status !== 'cancelled' && <button className={row} data-tour="calendars.changePage" onClick={() => go(`${pageOf(calendar)}?change=${a.id}`)}>Open what the customer can change</button>}{contact && !!consentOf(s, a) && <button className={row} data-tour="calendars.viewConsent" onClick={() => setConsent(true)}>View consent</button>}{contact && <button className={row} onClick={() => { s.write(contact.id, `Hi ${contact.firstName}, a reminder: ${a.title}, ${new Date(a.startTime).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${rangeWords(a).split(' \u2013 ')[0]}.`); s.pushToast({ title: `Reminder sent to ${contact.firstName}`, variant: 'success' }); }}>Send a reminder now</button>}<button className={row} onClick={() => { if (calendar) void navigator.clipboard?.writeText(`${window.location.origin}${pageOf(calendar)}?change=${a.id}`).catch(() => {}); s.pushToast({ title: 'Reschedule link copied', description: 'Whoever has it can pick another hour.', variant: 'success' }); }}>Generate reschedule link</button><button className={row} onClick={onEdit}>Move to another time</button><button className={row} onClick={() => s.updateAppointment(a.id, { status: 'cancelled' })}>Cancel the appointment</button></span>}</span>
          <button onClick={() => setEnding('delete')} data-tour="calendars.delete" aria-label="Delete" title="Delete" className={tool}><Trash2 size={19} strokeWidth={1.7} /></button>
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
                  {line(CircleUserRound, 'Appointment owner', a.withIds?.length ? and(s.users.filter((u) => isThere(a, u.id)).map((u) => u.name)) : owner?.name)}
                  {!a.blocked && line(MapPin, 'Location', a.location)}{!!a.roomIds?.length && line(DoorOpen, 'Room', roomsOf(a).map((r) => r.name).join(', '))}
                  {!a.blocked && line(CalendarCheck2, 'Calendar', calendar?.name)}
                  {!a.blocked && !group.length && line(Users, 'Attendees', person)}
                  {group.length > 0 && line(Users, `Attendees, ${group.length} of ${seats}`, <div data-tour="calendars.class" className="mt-1 divide-y divide-line rounded-lg border border-line">{group.map((x) => <button key={x.id} data-id={x.id} aria-pressed={x.id === a.id} onClick={() => onOpen(x.id)} className={cx('flex h-9 w-full items-center gap-2 px-3 text-left', x.id === a.id ? 'bg-[#eff4ff] text-brand-link' : 'hover:bg-surface-sunken')}><span className="min-w-0 flex-1 truncate">{nameOf(x.contactId)}</span><span className="text-13 font-normal text-ink-gray">{STATUS.find((k) => k.value === x.status)?.label}</span></button>)}{group.length < seats && +new Date(a.startTime) > Date.now() ? <button data-tour="calendars.class.add" onClick={() => onAdd(a)} className="flex h-9 w-full items-center gap-1.5 px-3 text-left text-brand-link hover:bg-surface-sunken"><Plus size={15} />Add somebody</button> : group.length >= seats && <p className="px-3 py-2 text-13 font-normal text-ink-gray">Full. Nobody can book it any more.</p>}</div>)}
                  {bill && line(CircleDollarSign, 'Payment', <span data-tour="calendars.paid"><button onClick={() => { onClose(); go('/payments?tab=invoices', ['invoice', bill.id]); }} className="font-semibold text-[#2970ff] hover:underline">{bill.number}</button>, {/^Deposit, /.test(bill.name ?? '') ? 'deposit ' : ''}{paid ? `${cash(paid)} paid` : `${cash(bill.total)} open`}{a.left ? <span className="block font-normal text-ink-gray">{cash(a.left)} is left to pay <button type="button" data-tour="calendars.rest" onClick={() => { const v = s.billRest(a.id); if (v) s.pushToast({ title: 'Sent', description: `${v.number}, ${cash(a.left!)} to pay`, variant: 'success' }); }} className="font-semibold text-[#2970ff] hover:underline">Ask for it</button></span> : null}</span>)}
                  {line(UserRound, 'Booked by', mine ? s.users.find((u) => u.isCurrentUser)?.name : contact && fullName(contact))}
                  {!a.blocked && line(ExternalLink, 'Source', mine ? 'Calendar page' : 'Booking page')}
                  {a.series && line(Repeat, 'Repeats', <>{a.series.words}, {a.series.no} of {a.series.of}<span className="block font-normal text-ink-gray">{((l) => { const next = l.find((x) => x.startTime > a.startTime); return next ? <button type="button" onClick={() => onOpen(next.id)} className="text-brand-link hover:underline">Next one {spoken(next.startTime)}</button> : 'This is the last one'; })(sameSeries(s.appointments, a))}</span></>)}
                  {a.status === 'cancelled' && a.why && line(CircleSlash, 'Why it was cancelled', a.why)}
                  {!a.blocked && notesAhead(s, a).length > 0 && line(BellRing, 'What goes out by itself', <ul data-tour="calendars.ahead" className="mt-0.5 space-y-1">{notesAhead(s, a).map(({ at, note }) => <li key={note.id} className="flex items-center gap-2"><span className="min-w-0 flex-1">{NOTES[note.kind].name}<span className="block font-normal text-ink-gray">{spoken(at)}, by {note.by === 'sms' ? 'text' : note.by === 'email' ? 'email' : 'WhatsApp'}</span></span><button type="button" onClick={() => { if (sendNote(useStore.getState, a, note)) { s.updateAppointment(a.id, { told: [...(a.told ?? []), note.id] }); s.pushToast({ title: `${NOTES[note.kind].name} sent`, variant: 'success' }); } }} className="h-8 shrink-0 rounded-md border border-line-strong px-2.5 text-13 font-semibold text-ink-strong hover:bg-surface-sunken">Send now</button></li>)}</ul>)}
                  {line(FileText, 'Appointment description', a.notes)}
                </div>
                {!a.blocked && <Own on="appointments" id={a.id} side mine />}
              </div>
            ) : contact && <div className="min-h-0 flex-1">{part === 'talk' ? <TalkPane contact={contact} page noName /> : <RailPanel contact={contact} active={part as RailKey} />}</div>}
            {!a.blocked && part !== 'talk' && <footer className="flex h-[74px] shrink-0 items-center gap-3 border-t border-line px-6 text-sm font-medium text-ink-strong">Status :<StatusPick value={a.status} label={a.label} onPick={(status, label) => (status === 'cancelled' && a.series ? setEnding('cancel') : s.updateAppointment(a.id, { status, label }))} /></footer>}
          </div>
          <nav aria-label="About this appointment" className="flex w-[50px] shrink-0 flex-col items-center gap-3 border-l border-line pt-1">{SIGNS.filter(([k]) => contact || k === 'info').map(([k, label, Icon]) => <button key={k} title={label} aria-label={label} aria-pressed={part === k} onClick={() => setPart(k)} className={cx('-ml-px grid h-10 w-full place-items-center border-l-2', part === k ? 'border-brand text-brand' : 'border-transparent text-ink-gray hover:text-ink')}><Icon size={22} strokeWidth={1.6} /></button>)}</nav>
        </div>
      </div>
      {consent && <ConsentWindow id={a.id} onClose={() => setConsent(false)} />}
      {ending && <EndWindow id={a.id} how={ending} onClose={() => setEnding(undefined)} onDone={() => { setEnding(undefined); if (ending === 'delete') onClose(); }} />}
    </div>);
}
