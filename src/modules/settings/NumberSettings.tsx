/** "Edit configuration" of one number: its name, who it rings at and for how long, what comes when nobody picks up, the recording, and the few words he hears before the caller. */
import { useState, type ReactNode } from 'react';
import type { PhoneNumber } from '@/types';
import type { PrefValue } from '@/data/settings';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { Avatar, Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { phoneWords } from '@/components/talk/channels';
import { cx } from '@/utils';
import { BOX, Choose, Flip, Line } from './ui';

const SECONDS = ['10', '15', '20', '25', '30', '45', '60'].map((x): [string, string] => [x, `${x} seconds`]), TEAM = 'Everybody in the office', MENU = 'The call menu', AI = 'Voice AI';
type Way = 'team' | 'number' | 'menu' | 'ai';
const WAYS: [Way, string, string][] = [['team', 'Team members', 'Rings on the computer and in the app'], ['number', 'A phone number', 'Your cell, a house phone'], ['menu', 'Call menu', '"Press 1 for service"'], ['ai', 'Voice AI', 'The AI picks up right away']];
const Part = ({ title, line, children }: { title: string; line?: string; children: ReactNode }) => <section className="border-t border-line pt-5"><h3 className="text-[15px] font-semibold text-ink">{title}</h3>{line && <p className="mt-0.5 text-13 text-ink-gray">{line}</p>}<div className="mt-3.5">{children}</div></section>;

export function NumberSettings({ it, onClose }: { it: PhoneNumber; onClose: () => void }) {
  const s = useStore(), go = useGo(), rules = s.phoneRules, first = s.phoneNumbers[0]?.id === it.id, kept = <T extends PrefValue>(k: string, usual: T): T => (s.prefs.find((p) => p.id === `number.${it.id}.${k}`)?.value as T | undefined) ?? usual;
  const was = (it.forward ?? '').trim(), names = s.users.filter((u) => was.includes(u.name)), [f, setF] = useState({ name: it.label, way: (was === MENU ? 'menu' : was === AI ? 'ai' : /\d{3}/.test(was) ? 'number' : 'team') as Way, to: /\d{3}/.test(was) ? was : '', who: names.length ? names.map((u) => u.id) : was && !/\d{3}/.test(was) && was !== MENU && was !== AI ? s.users.slice(0, 7).map((u) => u.id) : [] as string[], timeout: String(it.timeout ?? 20), then: kept('then', rules.voicemail ? 'voicemail' : rules.afterHours) as string, record: first ? rules.record : kept('record', rules.record), tell: kept('tell', true) as boolean, whisper: kept('whisper', '') as string, press: kept('press', false) as boolean, shows: kept('shows', 'caller') as string }), put = (x: Partial<typeof f>) => setF({ ...f, ...x });
  const save = () => {
    const l = s.users.filter((u) => f.who.includes(u.id)), forward = f.way === 'menu' ? MENU : f.way === 'ai' ? AI : f.way === 'number' ? f.to.trim() : !l.length ? '' : l.length === Math.min(7, s.users.length) ? TEAM : l.map((u) => u.name).join(', ');
    s.updateNumber(it.id, { label: f.name.trim() || it.label, forward, timeout: Number(f.timeout) }); (['then', 'record', 'tell', 'whisper', 'press', 'shows'] as const).forEach((k) => s.setPref(`number.${it.id}.${k}`, f[k]));
    if (first) s.setPhoneRules({ timeout: Number(f.timeout), record: f.record, voicemail: f.then !== 'end' && (f.then === 'voicemail' || rules.voicemail) }); s.pushToast({ title: 'Saved', description: phoneWords(it.number), variant: 'success' }); onClose();
  };
  return (
    <Modal open onClose={onClose} title={`Edit ${phoneWords(it.number)}`} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></>}>
      <div className="space-y-5" data-tour="settings.number">
        <Line label="Friendly Name" hint="What it's for"><input autoFocus className={BOX} value={f.name} placeholder="Second office" onChange={(e) => put({ name: e.target.value })} /></Line>
        <Part title="Call Forwarding" line="Who it rings at when somebody calls this number.">
          <div role="group" aria-label="Forward calls to" className="grid grid-cols-2 gap-2">{WAYS.map(([k, w, l]) => <button key={k} type="button" aria-label={w} aria-pressed={f.way === k} onClick={() => put({ way: k })} className={cx('rounded-lg border px-3.5 py-2.5 text-left', f.way === k ? 'border-brand bg-brand-soft/50' : 'border-line hover:border-line-strong')}><b className="block text-sm font-semibold text-ink">{w}</b><span className="block text-13 text-ink-gray">{l}</span></button>)}</div>
          {f.way === 'team' && <div className="mt-4"><p className="text-sm font-medium text-ink-strong">Ring More Team Members</p><p className="text-13 text-ink-gray">Up to seven at once. Whoever picks up first has the call.</p><div className="mt-2.5 flex flex-wrap gap-2">{s.users.map((u) => { const on = f.who.includes(u.id); return <button key={u.id} type="button" aria-pressed={on} disabled={!on && f.who.length > 6} onClick={() => put({ who: on ? f.who.filter((x) => x !== u.id) : [...f.who, u.id] })} className={cx('flex h-9 items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-13 font-medium disabled:opacity-50', on ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong text-ink-strong')}><Avatar name={u.name} size="xs" />{u.name}</button>; })}</div></div>}
          {f.way === 'number' && <div className="mt-4"><Line label="Forward calls to" hint="Rings there too"><input className={BOX} inputMode="tel" value={f.to} placeholder="(845) 555-0100" onChange={(e) => put({ to: e.target.value })} /></Line></div>}
          {f.way === 'menu' && <div className="mt-4 rounded-lg border border-line px-4 py-3 text-sm text-ink">{rules.menu.map((m) => <p key={m.key} className="flex gap-2.5 py-1"><b className="grid h-6 w-6 place-items-center rounded border border-line-strong text-13">{m.key}</b><span className="flex-1">{m.words}</span><span className="text-ink-gray">{m.to}</span></p>)}{!rules.menu.length && <p className="text-ink-gray">No keys yet.</p>}<button type="button" onClick={() => { onClose(); go('/settings/phones?tab=voice'); }} className="mt-1.5 text-13 font-semibold text-brand-link">Change the menu</button></div>}
          <div className="mt-4 grid grid-cols-2 gap-4"><Line label="Call Timeout"><Choose label="Call Timeout" value={f.timeout} onChange={(timeout) => put({ timeout })} options={SECONDS.some(([x]) => x === f.timeout) ? SECONDS : [[f.timeout, `${f.timeout} seconds`], ...SECONDS]} /></Line><Line label="When nobody picks up"><Choose label="When nobody picks up" value={f.then} onChange={(then) => put({ then })} options={[['voicemail', 'Voicemail'], ['ai', 'Voice AI picks up'], ['end', 'The call ends']]} /></Line></div>
        </Part>
        <Part title="Call Recording"><div className="-my-3.5"><Flip on={f.record} onFlip={() => put({ record: !f.record })} label="Record calls" line="Lies in the talk with the customer, to hear and to read" />{f.record && <Flip on={f.tell} onFlip={() => put({ tell: !f.tell })} label="Tell the caller first" line={'"This call is recorded."'} />}</div></Part>
        <Part title="Advanced">
          <Line label="Whisper message" hint="Only you hear it, before the caller comes on"><input className={BOX} value={f.whisper} placeholder={`A call for ${s.account.name}`} onChange={(e) => put({ whisper: e.target.value })} /></Line>
          <div className="mt-1"><Flip on={f.press} onFlip={() => put({ press: !f.press })} label="Call Connect" line="You press any key to take the call, so it never lands in your cell's own voicemail" /></div>
          <div className="mt-4"><Line label="Caller ID shows"><Choose label="Caller ID shows" value={f.shows} onChange={(shows) => put({ shows })} options={[['caller', 'The number of the caller'], ['mine', 'This business number']]} /></Line></div>
        </Part>
      </div>
    </Modal>
  );
}
