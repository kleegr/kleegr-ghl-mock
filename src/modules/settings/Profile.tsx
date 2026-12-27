/** Settings > My Profile: what he sets for himself. His name, his hours, how calls get to him, the language, how he signs in, and what lets him know. */
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bell, Clock, Copy, Globe2, KeyRound, Mail, MessageSquare, PhoneIncoming, ShieldCheck, Smartphone, User as Person, type LucideIcon } from 'lucide-react';
import type { User } from '@/types';
import { roll } from '@/data/rand';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { phoneWords } from '@/components/talk/channels';
import { cx } from '@/utils';
import { copy } from '../office/kit';
import { QrArt } from '../office/QrArt';
import { BOX, Choose, Flip, Head, Line, Sheet, Switch } from './ui';
import { Bells, Calls, HoursPart, Info } from './UserPage';
import { usePref } from './usePref';

const PARTS: [string, string, LucideIcon][] = [['info', 'Personal info', Person], ['hours', 'User availability', Clock], ['calls', 'Inbound call routing', PhoneIncoming], ['language', 'Platform Language', Globe2], ['security', 'Security', ShieldCheck], ['bells', 'Notifications', Bell]];
const TONGUES = ['English (United States)', 'English (United Kingdom)', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Dutch', 'Danish', 'Swedish', 'Finnish'];

export function Profile() {
  usePagePath('My Profile'); const [q, setQ] = useSearchParams(), part = PARTS.some((p) => p[0] === q.get('tab')) ? q.get('tab')! : 'info', me = useStore((s) => s.users.find((u) => u.isCurrentUser) ?? s.users[0]);
  return (
    <Sheet>
      <div data-tour="settings.profile" data-id={me.id}><Head title="My Profile" line="What you set here is only for you" />
        <div className="mt-5 grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
          <nav role="tablist" aria-label="Parts of my profile" className="flex gap-1 overflow-x-auto lg:flex-col lg:pt-3">{PARTS.map(([k, name, I]) => <button key={k} type="button" role="tab" aria-selected={part === k} onClick={() => setQ(k === 'info' ? {} : { tab: k })} className={cx('flex h-9 shrink-0 items-center gap-2.5 rounded-md px-4 text-sm font-medium', part === k ? 'bg-brand-soft text-brand-link' : 'text-ink-strong hover:bg-surface-sunken')}><I size={16} />{name}</button>)}</nav>
          <section aria-label={PARTS.find((p) => p[0] === part)?.[1]} className="min-w-0 rounded-lg border border-line">{part === 'info' ? <Info key={me.id} u={me} /> : <div className="px-6 py-6">{part === 'hours' ? <HoursPart u={me} /> : part === 'calls' ? <><Calls u={me} title="Inbound call routing" /><Only u={me} /></> : part === 'language' ? <Tongue u={me} /> : part === 'security' ? <Security u={me} /> : <Bells u={me} mine />}</div>}</section>
        </div></div>
    </Sheet>
  );
}
const H = ({ children, line }: { children: string; line?: string }) => <div className="mb-4"><h2 className="text-base font-semibold text-ink">{children}</h2>{line && <p className="mt-0.5 text-sm text-ink-gray">{line}</p>}</div>;
function Only({ u }: { u: User }) { const [on, setOn] = usePref(`${u.id}.onlyHours`, true); return <div className="max-w-2xl border-t border-line"><Flip on={on} onFlip={() => setOn(!on)} label="Only ring during working hours" line="Outside of your availability it goes on to the next one, or to the voicemail" /></div>; }
function Tongue({ u }: { u: User }) {
  const say = useStore((s) => s.pushToast), [kept, keep] = usePref(`${u.id}.language`, TONGUES[0]), [now, setNow] = useState(kept);
  return <><H line="The menu and the buttons, only for you. What people write stays the way they wrote it.">Platform Language</H><div className="max-w-sm"><Line label="Platform Language"><Choose label="Platform Language" value={now} onChange={setNow} options={TONGUES} /></Line><Button className="mt-4" disabled={now === kept} onClick={() => { keep(now); say({ title: 'Saved', description: 'From your next sign in on', variant: 'success' }); }}>Update</Button></div></>;
}

/** A second thing at the sign in: a code by email, by text, or out of an app. */
function Security({ u }: { u: User }) {
  const say = useStore((s) => s.pushToast), [email, setEmail] = usePref(`${u.id}.2fa.email`, true), [text, setText] = usePref(`${u.id}.2fa.text`, false), [app, setApp] = usePref(`${u.id}.2fa.app`, false), [open, setOpen] = useState(false), on = email || text || app;
  const row = (I: LucideIcon, title: string, line: string, right: React.ReactNode) => <div className="flex items-center gap-4 border-b border-line py-4 last:border-0"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line text-ink-strong"><I size={18} /></span><span className="min-w-0 flex-1"><b className="block text-sm font-semibold text-ink">{title}</b><span className="block text-13 text-ink-gray">{line}</span></span>{right}</div>;
  return (
    <><H>Password</H><div className="max-w-2xl rounded-lg border border-line px-5">{row(KeyRound, 'Change password', `A link to set a new one goes to ${u.email}`, <Button variant="secondary" onClick={() => say({ title: 'The link is on its way', description: u.email, variant: 'success' })}>Send the link</Button>)}</div>
      <div className="mt-8"><H line="After the password it asks for a second thing. A password somebody else knows doesn't open your business then.">Two-Factor Authentication</H>
        <div className="max-w-2xl rounded-lg border border-line px-5" data-tour="settings.twoFactor">
          {row(Mail, 'Email', `A code goes to ${u.email}`, <Switch on={email} onFlip={() => (email && !text && !app ? say({ title: 'One way has to stay on', variant: 'info' }) : setEmail(!email))} label="Code by email" />)}
          {row(MessageSquare, 'Text message', `A code goes to ${phoneWords(u.phone ?? '') || 'your cell'}`, <Switch on={text} onFlip={() => (text && !email && !app ? say({ title: 'One way has to stay on', variant: 'info' }) : setText(!text))} label="Code by text" />)}
          {row(Smartphone, 'Authenticator app', app ? 'Set up. The app on your phone shows the code' : 'The app on your phone shows a new code every 30 seconds', app ? <Button variant="secondary" onClick={() => { setApp(false); if (!email && !text) setEmail(true); say({ title: 'The app is off', variant: 'info' }); }}>Remove</Button> : <Button onClick={() => setOpen(true)}>Set up</Button>)}
        </div><p className={cx('mt-3 flex items-center gap-2 text-sm font-medium', on ? 'text-good' : 'text-bad')}><ShieldCheck size={16} />{on ? 'Your sign in is protected twice' : 'Only the password'}</p></div>
      {open && <SetUp u={u} onClose={() => setOpen(false)} done={() => setApp(true)} />}</>
  );
}
function SetUp({ u, onClose, done }: { u: User; onClose: () => void; done: () => void }) {
  const [step, setStep] = useState(1), [code, setCode] = useState(''), backs = Array.from({ length: 10 }, (_, i) => `${String(Math.floor(roll(`${u.id}bk${i}`) * 9e4) + 1e4)}-${String(Math.floor(roll(`${u.id}bq${i}`) * 9e4) + 1e4)}`);
  return (
    <Modal open onClose={onClose} size="sm" title={step === 3 ? 'Your backup codes' : 'Set up the authenticator app'} footer={step === 1 ? <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => setStep(2)}>Next</Button></> : step === 2 ? <><Button variant="secondary" onClick={() => setStep(1)}>Back</Button><Button disabled={code.length < 6} onClick={() => { done(); setStep(3); }}>Verify</Button></> : <><Button variant="secondary" onClick={() => copy(backs.join('\n'), 'Codes copied')}><Copy size={15} />Copy</Button><Button onClick={onClose}>Done</Button></>}>
      {step === 1 ? <div className="text-center text-sm leading-6 text-ink-muted"><p>Open the authenticator app on your phone and scan this.</p><span className="my-4 flex justify-center"><QrArt words={`Kleegr sign in, ${u.name}`} size={170} /></span><p>The app shows six numbers then.</p></div>
        : step === 2 ? <Line label="The six numbers the app shows"><input autoFocus inputMode="numeric" className={cx(BOX, 'text-center !text-xl tracking-[.4em]')} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" /></Line>
          : <><p className="text-sm text-ink-muted">Put them in a safe place. When you don't have your phone, each one opens the door once.</p><div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-surface-sunken p-4 text-center font-mono text-sm text-ink">{backs.map((b) => <span key={b}>{b}</span>)}</div></>}
    </Modal>
  );
}
