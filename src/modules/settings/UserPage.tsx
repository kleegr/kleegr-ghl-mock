/** One person: name and mail, what this person may open, calls, hours, calendars, what lets them know. */
import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Bell, Bot, Calendar, Camera, ChevronDown, Clock, Copy, Eye, FileText, Gauge, GraduationCap, LayoutPanelTop, LineChart, Megaphone, MessageCircle, Phone, Receipt, Settings, ShieldCheck, Smartphone, Sparkles, Target, Ticket, ListChecks, User as Person, Users, Workflow, Wrench, type LucideIcon } from 'lucide-react';
import type { User } from '@/types';
import { AREAS, mayOpen, rightsOf, type Area } from '@/data/settings';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Avatar, Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { phoneWords } from '@/components/talk/channels';
import { cx } from '@/utils';
import { BOX, Choose, Find, Flip, Line, Sheet, Switch, Tick, TIMES } from './ui';
import { usePref } from './usePref';

type Part = 'info' | 'rights' | 'calls' | 'hours' | 'calendars' | 'bells';
const PARTS: [Part, string, LucideIcon][] = [['info', 'User info', Person], ['rights', 'Roles & permissions', Settings], ['calls', 'Call & voicemail', Smartphone], ['hours', 'User availability', Clock], ['calendars', 'Calendar configuration', Calendar], ['bells', 'Notification settings', Bell]];
const SIGNS: Record<string, LucideIcon> = { settings: Settings, agents: Bot, ask: Sparkles, automation: Workflow, calendars: Calendar, contacts: Users, conversations: MessageCircle, courses: GraduationCap, dashboard: Gauge, field: Wrench, invoices: Receipt, marketing: Megaphone, opportunities: Target, phone: Phone, reporting: LineChart, sites: LayoutPanelTop, tasks: ListChecks, tickets: Ticket };

export function UserPage() {
  const { id = '' } = useParams(), [params, setParams] = useSearchParams(), go = useNavigate(), part = (params.get('tab') ?? 'info') as Part, u = useStore((s) => s.users.find((x) => x.id === id));
  usePagePath('Users'); const [copying, setCopying] = useState(false);
  if (!u) return <Sheet><p className="py-16 text-center text-sm text-ink-gray">This person isn't here any more.</p></Sheet>;
  const back = () => go('/settings/staff');
  return (
    <Sheet>
      <div data-tour="settings.staff" data-id={u.id}>
        <header className="flex flex-wrap items-center gap-3"><button onClick={back} aria-label="Back to all users" className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><ArrowLeft size={18} /></button><h1 className="text-2xl font-semibold text-ink">Edit user</h1>
          <span className="ml-auto flex gap-2">{!u.isCurrentUser && u.role !== 'admin' && <SeeAs u={u} />}{part === 'rights' && <Button variant="secondary" size="lg" onClick={() => setCopying(true)}><Copy size={16} />Copy Permissions</Button>}</span></header>
        <div className="mt-4 grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
          <nav role="tablist" aria-label="Parts of this user" className="flex gap-1 overflow-x-auto lg:flex-col lg:pt-3">
            {PARTS.map(([k, name, I]) => <button key={k} role="tab" aria-selected={part === k} onClick={() => setParams(k === 'info' ? {} : { tab: k })} className={cx('flex h-9 shrink-0 items-center gap-2.5 rounded-md px-4 text-sm font-medium', part === k ? 'bg-brand-soft text-brand-link' : 'text-ink-strong hover:bg-surface-sunken')}><I size={16} />{name}</button>)}
          </nav>
          <section aria-label={PARTS.find((p) => p[0] === part)?.[1]} className="min-w-0 rounded-lg border border-line">
            {part === 'info' ? <Info key={u.id} u={u} onBack={back} onNext={() => setParams({ tab: 'rights' })} /> : <div className="px-6 py-6">{part === 'rights' ? <RightsPart u={u} /> : part === 'calls' ? <Calls u={u} /> : part === 'hours' ? <HoursPart u={u} /> : part === 'calendars' ? <Calendars u={u} /> : <Bells u={u} />}</div>}
          </section>
        </div>
      </div>
      {copying && <CopyRights u={u} onClose={() => setCopying(false)} />}
    </Sheet>
  );
}
function SeeAs({ u }: { u: User }) {
  const setViewAs = useStore((s) => s.setViewAs), say = useStore((s) => s.pushToast), go = useGo(), first = u.name.split(' ')[0];
  return <Button variant="secondary" size="lg" onClick={() => { setViewAs(u.id); go('/'); say({ title: `This is what ${first} sees`, variant: 'info' }); }}><Eye size={16} />See it as {first}</Button>;
}
const H = ({ children }: { children: string }) => <h2 className="mb-4 text-base font-semibold text-ink">{children}</h2>;

export function Info({ u, onBack, onNext }: { u: User; onBack?: () => void; onNext?: () => void }) {
  const { updateStaff, setAccount, pushToast, calendars } = useStore(), [first, ...rest] = u.name.split(' '), [f, setF] = useState({ first, last: rest.join(' '), email: u.email, phone: phoneWords(u.phone ?? ''), title: u.title ?? '' }), [ext, setExt] = usePref(`${u.id}.ext`, ''), [cal, setCal] = usePref(`${u.id}.calendar`, ''), [sign, setSign] = usePref(`${u.id}.sign`, false), [words, setWords] = usePref(`${u.id}.signature`, `${u.name}\n${useStore.getState().account.name}`), [open, setOpen] = useState(false), [zone, setZone] = usePref(`${u.id}.zone`, 'America/New_York');
  const name = `${f.first.trim()} ${f.last.trim()}`.trim(), box = (k: keyof typeof f, label: string, need?: boolean) => <Line label={label} need={need}><input className={BOX} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></Line>;
  const save = () => { updateStaff(u.id, { name, email: f.email, phone: f.phone, title: f.title }); if (u.isCurrentUser && name !== u.name) setAccount({ owner: name }); pushToast({ title: 'User updated', variant: 'success' }); };
  return (
    <>
      <div className="px-6 py-6">
        <H>Personal Details</H>
        <div className="mb-6 flex items-center gap-4"><span className="relative"><Avatar name={name} size="lg" className="!h-20 !w-20 !text-2xl" /><span className="absolute -bottom-0.5 -right-0.5 grid h-7 w-7 place-items-center rounded-full border border-line bg-surface text-ink-gray"><Camera size={14} /></span></span><span className="text-sm"><b className="block font-medium text-ink">Profile Image</b><span className="text-ink-gray">512 × 512 px looks best, no bigger than 2.5 MB</span></span></div>
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">{box('first', 'First name', true)}{box('last', 'Last name', true)}{box('email', 'Email', true)}<div className="grid grid-cols-[1fr_120px] gap-3">{box('phone', 'Phone')}<Line label="Extension"><input className={BOX} value={ext} placeholder="Extension" onChange={(e) => setExt(e.target.value)} /></Line></div>{box('title', 'What this person does')}</div>
        {!u.isCurrentUser && <Button size="lg" className="mt-5" onClick={() => { updateStaff(u.id, { status: 'invited' }); pushToast({ title: `${name} gets the email again`, variant: 'success' }); }}>Resend activation email</Button>}
        <div className="mt-6 border-t border-line pt-5"><button onClick={() => setOpen(!open)} aria-expanded={open} className="flex items-center gap-1.5 text-sm font-medium text-ink-strong">Advanced settings<ChevronDown size={15} className={cx('transition-transform', open && 'rotate-180')} /></button>{open && <div className="mt-4 max-w-md"><Line label="Time zone"><Choose label="Time zone" value={zone} onChange={setZone} options={['America/New_York', 'America/Chicago', 'America/Los_Angeles', 'Asia/Jerusalem']} /></Line><div className="mt-2"><Flip on={!!u.field} onFlip={() => updateStaff(u.id, { field: !u.field })} label="Goes out to customers" line="Stands on the schedule and can be sent to a visit" /></div></div>}</div>
        <div className="mt-6 max-w-md border-t border-line pt-5"><Line label="Calendar"><Choose label="Calendar" value={cal} onChange={setCal} options={[['', 'Select a calendar'], ...calendars.map((c): [string, string] => [c.id, c.name])]} /></Line></div>
        <div className="mt-6 border-t border-line pt-5"><p className="mb-3 text-base font-semibold text-ink">Signature</p><label className="flex items-center gap-2.5 text-sm text-ink-strong"><Switch on={sign} onFlip={() => setSign(!sign)} label="Enable signature" />Enable signature on all outgoing messages</label>{sign && <textarea aria-label="Signature" rows={3} value={words} onChange={(e) => setWords(e.target.value)} className="field mt-3 !h-auto max-w-md py-2" />}</div>
      </div>
      <footer className="flex justify-end gap-2 border-t border-line px-5 py-4">{onBack && <Button variant="secondary" onClick={onBack}>Cancel</Button>}<Button variant={onNext ? 'secondary' : undefined} disabled={!f.first.trim()} onClick={save}>Save</Button>{onNext && <Button disabled={!f.first.trim()} onClick={() => { save(); onNext(); }}>Next</Button>}</footer>
    </>
  );
}

function RightsPart({ u }: { u: User }) {
  const s = useStore(), r = rightsOf(s, u), [q, setQ] = useState(''), [open, setOpen] = useState<string[]>([]), admin = u.role === 'admin', w = q.trim().toLowerCase();
  const list = AREAS.filter((a) => !w || `${a.label} ${a.rights.map((x) => x[1]).join(' ')}`.toLowerCase().includes(w)), has = (a: Area) => (r.off.includes(a.id) ? 0 : a.rights.filter(([k]) => !r.off.includes(k)).length);
  const whole = (a: Area) => { const rest = r.off.filter((k) => k !== a.id && !k.startsWith(`${a.id}.`)); s.setRights(u.id, { off: mayOpen(r, a) ? [...rest, a.id] : rest }); };
  const one = (a: Area, k: string) => { const now = r.off.includes(a.id) ? [...r.off.filter((x) => x !== a.id), ...a.rights.map((x) => x[0])] : r.off; s.setRights(u.id, { off: now.includes(k) ? now.filter((x) => x !== k) : [...now, k] }); };
  return (
    <div data-tour="settings.toggles">
      <H>Roles & permissions</H>
      <Line label="User role"><Choose label="User role" value={u.role} onChange={(role) => { if (!u.isCurrentUser) s.updateStaff(u.id, { role: role as User['role'] }); }} options={u.isCurrentUser ? [['admin', 'Admin']] : [['user', 'User'], ['admin', 'Admin']]} /></Line>
      {admin ? <p className="mt-5 flex items-center gap-2 text-sm text-ink-muted"><ShieldCheck size={17} className="text-good" />An admin sees and changes everything.</p> : (
        <>
          <label className="mt-5 flex items-center gap-2.5 text-sm text-ink-strong"><Switch on={r.only} onFlip={() => s.setRights(u.id, { only: !r.only })} label="Restrict data visibility to only assigned data" />Restrict data visibility to only assigned data</label>
          <Find value={q} onChange={setQ} placeholder="Search permissions" className="mb-4 mt-6 !w-full max-w-md" />
          <div className="space-y-3 border-t border-line pt-4">
            {list.map((a) => { const I = SIGNS[a.id] ?? FileText, n = has(a), shown = open.includes(a.id) || (!!w && !a.label.toLowerCase().includes(w)), flip = () => setOpen(open.includes(a.id) ? open.filter((x) => x !== a.id) : [...open, a.id]); return (
              <div key={a.id} data-id={a.id} className="rounded-lg border border-line">
                <div className="flex h-12 items-center gap-3 px-5"><Switch on={n > 0} onFlip={() => whole(a)} label={a.label} /><button onClick={flip} aria-expanded={shown} className="flex h-full min-w-0 flex-1 items-center gap-2.5 text-left text-sm font-semibold text-ink"><I size={16} className="text-ink-strong" />{a.label}<span className="font-normal text-ink-gray">{n}/{a.rights.length}</span><ChevronDown size={16} className={cx('ml-auto text-ink-gray transition-transform', shown && 'rotate-180')} /></button></div>
                {shown && <div className="border-t border-line px-5 py-2.5 sm:grid sm:grid-cols-2">{a.rights.map(([k, name]) => <Tick key={k} on={!r.off.includes(a.id) && !r.off.includes(k)} onFlip={() => one(a, k)}>{name}</Tick>)}</div>}
              </div>); })}
            {list.length === 0 && <p className="py-8 text-center text-sm text-ink-gray">No permission with that name.</p>}
          </div>
        </>
      )}
    </div>
  );
}
function CopyRights({ u, onClose }: { u: User; onClose: () => void }) {
  const s = useStore(), others = s.users.filter((x) => x.id !== u.id && x.role !== 'admin'), [from, setFrom] = useState(others[0]?.id ?? ''), who = others.find((x) => x.id === from);
  return <Modal open onClose={onClose} size="sm" title="Copy Permissions" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!who} onClick={() => { const r = rightsOf(s, who!); s.setRights(u.id, { only: r.only, off: r.off }); s.pushToast({ title: `${u.name} may do what ${who!.name} may`, variant: 'success' }); onClose(); }}>Copy</Button></>}>{others.length ? <Line label="Take them from"><Choose label="Take them from" value={from} onChange={setFrom} options={others.map((x): [string, string] => [x.id, x.name])} /></Line> : <p className="text-sm text-ink-muted">There's nobody else to copy from yet.</p>}</Modal>;
}

export function Calls({ u, title }: { u: User; title?: string }) {
  const s = useStore(), [num, setNum] = usePref(`${u.id}.number`, s.phoneNumbers[0]?.id ?? ''), [wait, setWait] = usePref(`${u.id}.timeout`, '20'), [app, setApp] = usePref(`${u.id}.rings`, true), [cell, setCell] = usePref(`${u.id}.cell`, false), [vm, setVm] = usePref(`${u.id}.voicemail`, false), [words, setWords] = usePref(`${u.id}.vmWords`, `You've reached ${u.name}. Leave a message and I'll call you back today.`);
  return (
    <>
      <H>{title ?? 'Call & voicemail'}</H>
      <div className="grid max-w-2xl gap-5 sm:grid-cols-2"><Line label="Calls go out from"><Choose label="Calls go out from" value={num} onChange={setNum} options={s.phoneNumbers.map((n): [string, string] => [n.id, `${n.label}, ${n.number}`])} /></Line><Line label="Rings for"><Choose label="Rings for" value={wait} onChange={setWait} options={['10', '15', '20', '30', '45', '60'].map((x): [string, string] => [x, `${x} seconds`])} /></Line></div>
      <div className="mt-4 max-w-2xl"><Flip on={app} onFlip={() => setApp(!app)} label="Rings on the computer and in the app" /><Flip on={cell} onFlip={() => setCell(!cell)} label="Rings on the cell phone too" line={phoneWords(u.phone ?? '')} /><Flip on={vm} onFlip={() => setVm(!vm)} label="A voicemail of their own" line="Otherwise the office's voicemail picks up" /></div>
      {vm && <textarea aria-label="What the voicemail says" rows={3} value={words} onChange={(e) => setWords(e.target.value)} className="field mt-3 !h-auto max-w-2xl py-2" />}
    </>
  );
}
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** Friday ends by one, Saturday is off, whatever is picked for the week. */
export function HoursPart({ u }: { u: User }) {
  const open = useStore((s) => s.account.hours);
  return <><H>User availability</H><p className="mb-3 text-sm text-ink-gray">When customers can book {u.name.split(' ')[0]}.</p><div className="max-w-2xl">{DAYS.map((d, i) => <Day key={d} u={u} i={i} name={d} usual={open[i]} />)}</div></>;
}
function Day({ u, i, name, usual }: { u: User; i: number; name: string; usual: [number, number] | null }) {
  const [on, setOn] = usePref(`${u.id}.day${i}`, !!usual), [from, setFrom] = usePref(`${u.id}.from${i}`, usual?.[0] ?? 540), [to, setTo] = usePref(`${u.id}.to${i}`, usual?.[1] ?? 1080), shabbos = i === 6, late = TIMES.filter(([m]) => i !== 5 || Number(m) <= 780);
  return (
    <div data-id={name} className="flex min-h-[52px] flex-wrap items-center gap-3 border-b border-line py-2 last:border-0">
      <span className="flex w-36 items-center gap-2.5 text-sm font-medium text-ink">{shabbos ? <span className="w-9" /> : <Switch on={on} onFlip={() => setOn(!on)} label={name} />}{name}</span>
      {on && !shabbos ? <span className="flex items-center gap-2 text-sm text-ink-gray"><Choose label={`${name}, from`} className="w-32" value={String(from)} onChange={(v) => setFrom(Number(v))} options={late} />to<Choose label={`${name}, until`} className="w-32" value={String(to)} onChange={(v) => setTo(Number(v))} options={late.filter(([m]) => Number(m) > from)} /></span> : <span className="text-sm text-ink-gray">{shabbos ? 'Closed' : 'Off'}</span>}
    </div>
  );
}
function Calendars({ u }: { u: User }) {
  const calendars = useStore((s) => s.calendars), [off, setOff] = usePref(`${u.id}.notOn`, ''), [sync, setSync] = usePref(`${u.id}.sync`, true), l = off.split('|').filter(Boolean);
  return <><H>Calendar configuration</H><div className="max-w-2xl"><Flip on={sync} onFlip={() => setSync(!sync)} label="Keep their own calendar in step" line="What stands there blocks the time here" /><p className="mb-1 mt-6 text-sm font-semibold text-ink">Can be booked on</p>{calendars.map((c) => <Flip key={c.id} id={c.id} on={!l.includes(c.id)} onFlip={() => setOff((l.includes(c.id) ? l.filter((x) => x !== c.id) : [...l, c.id]).join('|'))} label={c.name} />)}</div></>;
}
const BELLS: [string, string, string][] = [['new', 'Somebody new', 'app email'], ['message', 'A customer writes', 'app text'], ['booked', 'An appointment is booked or moved', 'app email text'], ['missed', 'A missed call', 'app text'], ['paid', 'A payment comes in', 'app'], ['task', 'A task is given to them', 'app email'], ['remind', 'A task is due', 'app email'], ['daily', 'Once a day: what is due, and what is late', 'email'], ['ticket', 'A ticket is opened', 'app'], ['review', 'A new review', 'app']];
export function Bells({ u, mine }: { u: User; mine?: boolean }) {
  return <><H>Notification settings</H><div className="overflow-x-auto"><table className="w-full max-w-2xl text-left text-sm"><thead><tr className="border-b border-line">{[mine ? 'Let me know when' : 'Lets them know when', 'In the app', 'Email', 'Text'].map((h, i) => <th key={h} scope="col" className={cx('h-10 font-semibold text-ink', i > 0 && 'w-24 text-center')}>{h}</th>)}</tr></thead><tbody>{BELLS.map(([k, name, usual]) => <Ring key={k} u={u} k={k} name={mine ? name.replace('given to them', 'given to me') : name} usual={usual} />)}</tbody></table></div></>;
}
function Ring({ u, k, name, usual }: { u: User; k: string; name: string; usual: string }) {
  const [on, setOn] = usePref(`${u.id}.bell.${k}`, usual), l = on.split(' ').filter(Boolean);
  return <tr data-id={k} className="border-b border-line last:border-0"><td className="h-11 font-medium text-ink-strong">{name}</td>{['app', 'email', 'text'].map((w) => <td key={w} className="text-center"><input type="checkbox" className="tick" aria-label={`${name}: ${w}`} checked={l.includes(w)} onChange={() => setOn((l.includes(w) ? l.filter((x) => x !== w) : [...l, w]).join(' '))} /></td>)}</tr>;
}
