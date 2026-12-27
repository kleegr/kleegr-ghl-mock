/** What stands around a form while it's built: what happens after it's sent, who hears of it, what came in, what would make it better, and how it gets out to people. */
import { useMemo, useState, type ReactNode } from 'react';
import { Bell, Check, Copy, Globe, Lightbulb, Mail, MessageSquare, Plus, Tag, Trash2, X, Zap } from 'lucide-react';
import type { FormDef, FormLook, ID, ListField } from '@/types';
import { nowIso } from '@/store/base';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { AREA, Box, copy, dayTime, Drawer, Field, INPUT, say, Switch } from '../../office/kit';
import { QrArt } from '../../office/QrArt';
import { FormTop, Submitted } from '../more/FormNumbers';
import { slugOf } from '../LivePage';
import type { Kind } from '../Forms';

type Set = (p: Partial<FormDef>) => void;
const local = (iso: string) => { const d = new Date(iso); return new Date(+d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
export const ONE: Record<Kind, string> = { forms: 'form', surveys: 'survey', quizzes: 'quiz' };
const Card = ({ title, children }: { title: ReactNode; children: ReactNode }) => <section className="rounded-lg border border-line bg-surface shadow-sm"><h2 className="border-b border-line px-5 py-4 text-base font-semibold text-ink">{title}</h2><div className="space-y-4 p-5">{children}</div></section>;
const Line = ({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) => <label className="flex items-center justify-between text-sm text-ink-strong">{label}<Switch label={label} on={on} onChange={set} /></label>;

/** One answer, read whole. */
export function OneAnswer({ f, id, onClose }: { f: FormDef; id: ID; onClose: () => void }) {
  const go = useGo(), last = f.rows.find((r) => r.id === id); if (!last) return null;
  return <Drawer open onClose={onClose} title={f.name} foot={last.contactId ? <Button onClick={() => go('/contacts', ['contact', last.contactId!])}>Open the customer</Button> : undefined}><p className="mb-4 text-13 text-ink-gray">{dayTime(last.at)}</p><dl className="space-y-3">{f.fields.map((q) => <div key={q.id}><dt className="text-13 text-ink-gray">{q.name}</dt><dd className="mt-0.5 text-sm font-medium text-ink">{q.type === 'signature' && last.values[q.id] ? <svg viewBox="0 0 300 90" className="h-16"><path d={last.values[q.id]} fill="none" stroke="#101828" strokeWidth="2.200" /></svg> : last.values[q.id] || 'No answer'}</dd></div>)}</dl></Drawer>;
}

export function Rooms({ f, kind, room, set }: { f: FormDef; kind: Kind; room: 'settings' | 'rows' | 'bells' | 'numbers'; set: Set }) {
  const pages = useStore((s) => s.pages), flows = useStore((s) => s.workflows), contacts = useStore((s) => s.contacts), account = useStore((s) => s.account), go = useGo(), [row, setRow] = useState<ID | null>(null), one = ONE[kind], slidy = kind !== 'forms', reply = f.reply ?? { on: false, subject: 'We got your message', text: 'Hi {{contact.first_name}},\n\nThank you for writing to us. We read it and call you back today.\n\n{{location.name}}' };
  const mine = flows.filter((w) => w.triggers?.some((t) => /^(form\.submitted|survey\.done|quiz\.done)$/.test(t.kind) && (!t.only || t.only === f.name))), rows = useMemo(() => f.rows.map((r) => ({ ...r, f })).sort((a, b) => (a.at < b.at ? 1 : -1)), [f]);
  if (room === 'rows') return <div className="mx-auto max-w-[1100px]"><Submitted kind={kind} rows={rows} one={one[0].toUpperCase() + one.slice(1)} contacts={contacts} open={(_, id) => setRow(id)} />{row && <OneAnswer f={f} id={row} onClose={() => setRow(null)} />}</div>;
  if (room === 'numbers') return <div className="mx-auto max-w-[1100px]"><FormTop l={[f]} one={one} /></div>;
  if (room === 'bells') return (
    <div className="mx-auto max-w-[810px] space-y-5" data-tour="form.bells">
      <div className="flex gap-4 rounded-lg border border-line bg-surface p-5 shadow-sm"><Switch label="Email notification" on={!f.quiet} onChange={(x) => set({ quiet: !x })} /><div className="min-w-0 flex-1"><p className="text-[15px] font-semibold text-ink">Email notification</p><p className="mt-1 text-sm text-ink-muted">Receive an email when someone fills out your {one}</p>{!f.quiet && <p className="mt-3 flex items-center gap-2 rounded-md bg-surface-sunken px-3 py-2.5 text-sm text-ink"><Mail size={15} className="text-ink-gray" />{account.email}</p>}</div></div>
      <div className="flex gap-4 rounded-lg border border-line bg-surface p-5 shadow-sm"><Switch label="Auto responder" on={reply.on} onChange={(on) => set({ reply: { ...reply, on } })} /><div className="min-w-0 flex-1"><p className="text-[15px] font-semibold text-ink">Auto responder</p><p className="mt-1 text-sm text-ink-muted">Send an automated email to the person who submits the {one}</p>{reply.on && <div className="mt-4 space-y-3"><Field label="Subject"><input className={INPUT} value={reply.subject} onChange={(e) => set({ reply: { ...reply, subject: e.target.value } })} /></Field><Field label="Message"><textarea rows={6} className={AREA} value={reply.text} onChange={(e) => set({ reply: { ...reply, text: e.target.value } })} /></Field></div>}</div></div>
    </div>
  );
  return (
    <div className="mx-auto max-w-[770px] space-y-5" data-tour="form.after">
      <Card title="On Submit"><select aria-label="On submit" className={INPUT} value={f.after ?? 'words'} onChange={(e) => set({ after: e.target.value as FormDef['after'] })}><option value="words">Message</option><option value="link">Open a page</option>{kind === 'forms' && <option value="next">Go to the next step of the funnel</option>}</select>
        {f.after === 'link' ? <Field label="Which page"><select className={INPUT} value={f.to ?? ''} onChange={(e) => set({ to: e.target.value })}><option value="">Pick one</option><option value="/book">Booking page</option>{pages.map((p) => <option key={p.id} value={`page:${p.id}`}>{p.name}</option>)}</select></Field> : <Field label={kind === 'quizzes' ? 'What he sees at the end' : 'After it\'s sent'}><textarea rows={4} className={AREA} value={f.thanks} onChange={(e) => set({ thanks: e.target.value })} /></Field>}
        {f.after !== 'link' && <div><p className="mb-1.5 text-13 font-medium text-ink-strong">Preview</p><div className="grid min-h-[150px] place-items-center rounded-lg bg-surface-behind p-6"><p className="max-w-[340px] whitespace-pre-wrap rounded-lg bg-surface px-10 py-8 text-center text-[15px] leading-6 text-ink shadow-sm">{f.thanks || 'Thank you!'}</p></div></div>}</Card>
      <Card title={slidy ? 'Slides and button' : 'Button'}><Field label="On the button"><input className={INPUT} value={f.button ?? 'Send'} onChange={(e) => set({ button: e.target.value })} /></Field>{slidy && <><Line label="Progress bar" on={f.bar !== false} set={(bar) => set({ bar })} /><Field label="For whoever doesn't fit"><textarea rows={2} className={AREA} value={f.out ?? ''} onChange={(e) => set({ out: e.target.value })} placeholder="Call us, and we tell you who can help." /></Field></>}</Card>
      <Card title="Schedule visibility"><Line label="Open and close by itself" on={!!f.hours} set={(on) => set({ hours: on ? { from: nowIso(), to: new Date(Date.now() + 7 * 864e5).toISOString() } : undefined })} />{f.hours && <><div className="grid gap-4 sm:grid-cols-2">{([['from', 'Opens'], ['to', 'Closes']] as const).map(([k, w]) => <Field key={k} label={w}><input type="datetime-local" className={INPUT} value={f.hours![k] ? local(f.hours![k]!) : ''} onChange={(e) => set({ hours: { ...f.hours, [k]: e.target.value ? new Date(e.target.value).toISOString() : undefined } })} /></Field>)}</div>{([['before', 'What people read before', 'This opens on that day.'], ['after', 'What people read after', 'This is closed. Call us, and we see what we can do.']] as const).map(([k, w, like]) => <Field key={k} label={w}><textarea rows={2} className={AREA} placeholder={like} value={f.hours![k] ?? ''} onChange={(e) => set({ hours: { ...f.hours, [k]: e.target.value } })} /></Field>)}</>}</Card>
      {kind === 'quizzes' && <Card title="Results">{(f.results ?? []).map((r, i) => <div key={i} className="space-y-1.5 rounded-lg border border-line p-3"><span className="flex items-center gap-1.5 text-13">From<input type="number" aria-label={`Result ${i + 1}, points`} value={r.from} onChange={(e) => set({ results: f.results!.map((x, j) => (j === i ? { ...x, from: Number(e.target.value) } : x)) })} className={cx(INPUT, '!w-16')} />points<button type="button" aria-label={`Delete result ${i + 1}`} onClick={() => set({ results: f.results!.filter((_, j) => j !== i) })} className="ml-auto text-ink-gray"><Trash2 size={14} /></button></span><input aria-label={`Result ${i + 1}, title`} value={r.title} onChange={(e) => set({ results: f.results!.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })} className={INPUT} /><textarea aria-label={`Result ${i + 1}, words`} rows={2} value={r.text} onChange={(e) => set({ results: f.results!.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })} className={AREA} /></div>)}<button type="button" onClick={() => set({ results: [...(f.results ?? []), { from: (f.results?.at(-1)?.from ?? -5) + 5, title: 'Well done!', text: 'Call us, and we tell you what fits.' }] })} className="flex items-center gap-1.5 text-13 font-semibold text-brand-link"><Plus size={14} />Add a result</button></Card>}
      <Card title="Tags and automations"><Field label="Add tags" hint="With a comma between."><input className={INPUT} value={(f.tags ?? []).join(', ')} onChange={(e) => set({ tags: e.target.value.split(/,\s*/).filter((x, i, l) => x || i === l.length - 1) })} onBlur={() => set({ tags: (f.tags ?? []).map((x) => x.trim()).filter(Boolean) })} /></Field>
        {mine.map((w) => <button key={w.id} type="button" onClick={() => go('/automations', ['workflow', w.id])} className="flex min-h-[44px] w-full items-center gap-2 rounded-md border border-line px-3 text-left text-sm font-medium text-ink hover:border-brand"><Zap size={15} className="text-brand" /><span className="min-w-0 flex-1 truncate">{w.name}</span><span className={w.status === 'published' ? 'text-good' : 'text-ink-gray'}>{w.status === 'published' ? 'On' : 'Draft'}</span></button>)}{!mine.length && <p className="text-13 text-ink-gray">Nothing starts by itself yet.</p>}<button type="button" onClick={() => go('/automations')} className="text-13 font-semibold text-brand-link">To the automations</button></Card>
    </div>
  );
}

/** What would make this form better, each done with one press. */
export function tipsOf(f: FormDef, starts: boolean): { id: string; icon: typeof Bell; title: string; why: string; yes: string }[] {
  const has = (re: RegExp, look: ListField['look']) => f.fields.some((q) => q.look === look || re.test(q.name));
  return [
    ...(has(/phone|cell/i, 'phone') ? [] : [{ id: 'phone', icon: MessageSquare, title: 'Ask for a phone number', why: 'A text gets an answer much faster than an email.', yes: 'Add it' }]),
    ...(has(/mail/i, 'email') ? [] : [{ id: 'email', icon: Mail, title: 'Ask for an email', why: 'For estimates, invoices and everything you send later.', yes: 'Add it' }]),
    ...(has(/agree|consent/i, 'terms') ? [] : [{ id: 'terms', icon: Check, title: 'Ask before you text them', why: 'One box to tick, and you may write to them.', yes: 'Add it' }]),
    ...(f.reply?.on ? [] : [{ id: 'reply', icon: Bell, title: 'Answer right away', why: 'An email goes back by itself the moment it comes in.', yes: 'Turn it on' }]),
    ...(f.tags?.length ? [] : [{ id: 'tag', icon: Tag, title: 'Tag whoever fills it in', why: 'So you find them all again, for a campaign or a list.', yes: 'Add a tag' }]),
    ...(starts ? [] : [{ id: 'flow', icon: Zap, title: 'Follow up by itself', why: 'A workflow that texts them, tells you, and makes the opportunity.', yes: 'Build it' }]),
  ];
}
export function Tips({ f, starts, act, onClose }: { f: FormDef; starts: boolean; act: (id: string) => void; onClose: () => void }) {
  const l = tipsOf(f, starts);
  return <div data-tour="form.tips" className="absolute right-3 top-[52px] z-20 w-[360px] rounded-xl border border-line bg-surface p-4 shadow-pop"><p className="mb-3 flex items-center gap-2 text-[15px] font-semibold text-ink"><Lightbulb size={17} className="text-brand" />Recommendations<button type="button" aria-label="Close the recommendations" onClick={onClose} className="ml-auto grid h-7 w-7 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><X size={16} /></button></p>{l.map((x) => <div key={x.id} className="flex items-center gap-3 border-t border-line py-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><x.icon size={16} /></span><span className="min-w-0 flex-1"><b className="block text-sm font-semibold text-ink">{x.title}</b><span className="block text-13 leading-5 text-ink-muted">{x.why}</span></span><Button size="sm" variant="secondary" aria-label={`${x.yes}: ${x.title}`} onClick={() => act(x.id)}>{x.yes}</Button></div>)}{!l.length && <p className="flex items-center gap-2 border-t border-line pt-3 text-sm text-ink-muted"><Check size={16} className="text-good" />It has everything it needs.</p>}</div>;
}

/** The link, the code for another website, a sign to print, and his own website. */
export function Integrate({ f, kind, onClose }: { f: FormDef; kind: Kind; onClose: () => void }) {
  const account = useStore((s) => s.account), pages = useStore((s) => s.pages), go = useGo(), url = `${account.website}/f/${f.id.replace(/\W/g, '').slice(-6)}`, code = `<iframe src="https://${url}" style="width:100%;height:640px;border:0"></iframe>`, on = pages.find((p) => p.blocks.some((b) => b.formId === f.id || (b.rows ?? []).some((r) => r.cols.flat().some((x) => x.of === f.id)))) ?? (kind === 'forms' && f.name === 'Sign up' ? pages.find((p) => /sign/i.test(p.slug)) : undefined);
  const put = () => { const p = pages[0]; if (!p) return; const foot = p.blocks.findIndex((b) => b.kind === 'foot'); useStore.getState().addBlock(p.id, { kind: 'form', title: f.name, formId: f.id }, foot < 0 ? undefined : foot); say(`It stands on "${p.name}"`); };
  return <Drawer open width={480} onClose={onClose} title="Integrate" tour="form.share"><div className="space-y-5">
    {kind === 'forms' && <Box><div className="flex items-center gap-3 p-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><Globe size={18} /></span><span className="min-w-0 flex-1"><b className="block text-sm font-semibold text-ink">Your website</b><span className="block text-13 text-ink-muted">{on ? `It stands on "${on.name}".` : 'It goes on your home page, and every answer lands here.'}</span></span>{on ? <Button size="sm" onClick={() => go(`/sites/${slugOf(on.slug)}`)}>See it on the website</Button> : <Button size="sm" onClick={put}>Put it on the website</Button>}</div></Box>}
    <div><p className="mb-1.5 text-13 font-medium text-ink-strong">Link</p><p className="flex items-center gap-2 rounded-md bg-surface-sunken px-3 py-2.5 text-sm text-ink">{url}<button type="button" aria-label="Copy the link" onClick={() => copy(url, 'Link copied')} className="ml-auto text-ink-gray"><Copy size={15} /></button></p></div>
    <div><p className="mb-1.5 text-13 font-medium text-ink-strong">Embed on another website</p><textarea readOnly rows={3} className={cx(AREA, 'font-mono text-xs')} value={code} /><Button size="sm" variant="secondary" className="mt-2" onClick={() => copy(code, 'Code copied')}><Copy size={13} />Copy the code</Button></div>
    <Box><div className="flex items-center gap-5 p-4"><QrArt words={url} size={120} /><p className="text-13 text-ink-muted">Print it for the counter. Whoever scans it has the {ONE[kind]} on the phone.</p></div></Box></div></Drawer>;
}

/** Looks that are ready. */
export const THEMES: [string, FormLook][] = [
  ['Clean', { color: undefined, paper: undefined, ink: undefined, line: undefined, round: 8, font: undefined, field: 'box', shadow: true }],
  ['Midnight', { color: '#7c9cff', paper: '#101828', ink: '#f8fafc', line: '#344054', round: 10, field: 'box', shadow: true }],
  ['Paper', { color: '#7a4a1d', paper: '#fdf8ef', ink: '#3b2a1a', line: '#d9c7a8', round: 2, font: 'Georgia', field: 'line', shadow: false }],
  ['Fresh', { color: '#079455', paper: '#f0fdf4', ink: '#14532d', line: '#a7e3bf', round: 16, field: 'box', shadow: true }],
  ['Ocean', { color: '#0e7490', paper: '#ecfeff', ink: '#164e63', line: '#a5dbe6', round: 12, field: 'box', shadow: true }],
  ['Bold', { color: '#101828', paper: '#ffffff', ink: '#101828', line: '#101828', round: 0, field: 'box', shadow: false }],
];
