/** Settings for all forms (or surveys, or quizzes) at once: switched on for every one, or one by one. */
import { useState } from 'react';
import { FileText, Globe, Save, ShieldCheck, UserRoundCheck } from 'lucide-react';
import type { FormDef } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { cx } from '@/utils';
import { usePref } from '@/modules/settings/usePref';
import { say, Switch } from '../../office/kit';
import type { Kind } from '../Forms';

type Flag = 'pdf' | 'sticky' | 'resume';
const PARTS: [Flag, string, string, string, React.ElementType][] = [
  ['pdf', 'Submission PDF', 'Generate submission document', 'Makes a PDF of every submission and puts it with the contact\'s documents.', FileText],
  ['sticky', 'Sticky contact', 'Sticky contact', 'Remembers whoever comes back on the same device, and fills in his name, phone and email.', UserRoundCheck],
  ['resume', 'Save progress', 'Save progress', 'Whoever stops halfway finds everything he wrote when he opens it again.', Save],
], ZONES = ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'Europe/London', 'Asia/Jerusalem'];
const NAV: [string, string, React.ElementType][] = [...PARTS.map(([k, v, , , I]): [string, string, React.ElementType] => [k, v, I]), ['zone', 'Timezone', Globe], ['font', 'GDPR font', ShieldCheck]];

export function FormSettings({ kind }: { kind: Kind }) {
  const l = useStore((s) => s[kind]), [at, setAt] = useState('pdf'), [each, setEach] = useState<Flag | null>(null), [zone, setZone] = usePref('forms.zone', 'America/New_York'), [font, setFont] = usePref('forms.font', true), one = kind === 'quizzes' ? 'quiz' : kind.slice(0, -1);
  const flip = (k: Flag, on: boolean, ids?: string[]) => { const { updateForm, changeIn } = useStore.getState(), p: Partial<FormDef> = { [k]: on || undefined }; l.filter((f) => !ids || ids.includes(f.id)).forEach((f) => (kind === 'forms' ? updateForm(f.id, p) : changeIn(kind, f.id, p))); if (!ids) say(on ? `On for all ${kind}` : `Off for all ${kind}`); };
  const go = (k: string) => { setAt(k); document.getElementById(`forms-${k}`)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }); }, card = 'scroll-mt-4 rounded-lg border border-line bg-surface shadow-card';
  return (
    <div className="flex flex-col gap-5 md:flex-row" data-tour="forms.settings">
      <nav aria-label="Settings" className="shrink-0 md:w-[190px]"><p className="mb-2 px-3 text-xs font-medium uppercase text-ink-gray max-md:hidden">Settings</p><div className="flex flex-wrap md:block">{NAV.map(([k, v, I]) => <button key={k} type="button" aria-pressed={at === k} onClick={() => go(k)} className={cx('flex min-h-[40px] items-center gap-2.5 border-l-2 px-3 text-sm font-medium md:w-full', at === k ? 'border-brand text-brand-link' : 'border-transparent text-ink-strong hover:text-brand-link')}><I size={17} />{v}</button>)}</div></nav>
      <div className="min-w-0 max-w-[860px] flex-1 space-y-5"><div><h2 className="text-base font-semibold text-ink">Settings</h2><p className="mt-0.5 text-13 text-ink-gray">What you set here holds for every {one}. Each one can have its own.</p></div>
        {PARTS.map(([k, , title, line, I]) => { const on = l.filter((f) => f[k]).length; return (
          <section key={k} id={`forms-${k}`} data-id={k} className={cx(card, 'p-5')}><div className="flex items-start gap-3.5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand-soft text-brand"><I size={18} /></span><span className="min-w-0 flex-1"><b className="block text-sm font-semibold text-ink">{title}</b><span className="mt-0.5 block text-13 text-ink-gray">{line}</span></span><span className="shrink-0 rounded border border-line px-2 py-0.5 text-13 font-medium text-ink-strong">{on} of {l.length} on</span></div>
            <div className="mt-4 flex flex-wrap gap-2.5"><Button variant="secondary" size="sm" onClick={() => setEach(each === k ? null : k)}>{each === k ? 'Close the list' : `Manage individual ${kind}`}</Button><span className="flex-1" /><Button variant="secondary" size="sm" aria-label={`Enable all: ${title}`} disabled={on === l.length} onClick={() => flip(k, true)}>Enable all</Button><Button variant="secondary" size="sm" aria-label={`Disable all: ${title}`} disabled={!on} onClick={() => flip(k, false)}>Disable all</Button></div>
            {each === k && <div className="mt-4 divide-y divide-line rounded-lg border border-line">{l.map((f) => <label key={f.id} className="flex min-h-[46px] items-center gap-3 px-4 text-sm text-ink-strong"><span className="min-w-0 flex-1 truncate">{f.name}</span><Switch label={`${title}: ${f.name}`} on={!!f[k]} onChange={(v) => flip(k, v, [f.id])} /></label>)}</div>}</section>); })}
        <section id="forms-zone" className={cx(card, 'flex flex-wrap items-center gap-3.5 p-5')}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand-soft text-brand"><Globe size={18} /></span><span className="min-w-[200px] flex-1"><b className="block text-sm font-semibold text-ink">Timezone</b><span className="mt-0.5 block text-13 text-ink-gray">The hour that stands beside every submission.</span></span><SelectField tall label="Timezone" className="w-56" value={zone} options={ZONES.map((v) => ({ value: v, label: v.replace(/_/g, ' ') }))} onChange={(v) => { setZone(v); say('Saved', v.replace(/_/g, ' ')); }} /></section>
        <section id="forms-font" className={cx(card, 'flex items-center gap-3.5 p-5')}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand-soft text-brand"><ShieldCheck size={18} /></span><span className="min-w-0 flex-1"><b className="block text-sm font-semibold text-ink">GDPR font</b><span className="mt-0.5 block text-13 text-ink-gray">Letters come from your own website, so nobody else sees who opened it.</span></span><Switch label="GDPR font" on={font} onChange={setFont} /></section>
      </div>
    </div>
  );
}
