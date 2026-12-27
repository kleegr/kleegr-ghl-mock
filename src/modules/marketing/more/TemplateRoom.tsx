/** A template in the builder: changed here, and every campaign made out of it afterwards starts like that. */
import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Palette } from 'lucide-react';
import type { ID } from '@/types';
import { wordsOf, type Row } from '@/data/bits';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Drawer, Field, INPUT } from '../../office/kit';
import { mail as writeMail } from '../../office/write';
import { Builder, Screens, Steps, useSteps } from '../../build/Builder';
import { MAIL_BLOCKS, MAIL_PARTS, mailLook, rowsFrom } from '../../build/kit';
import { closeRoom, ctxOf, Letter, MailStyle, startMail, useLinks } from './MailRoom';
import { setMailKinds, useMailKinds, type MailKind } from './mailKinds';

/** What stands in a template: built, or written out of what it's about. */
export function kindRows(t: MailKind): { subject: string; rows: Row[] } { const s = useStore.getState(); if (t.rows) return { subject: t.subject ?? t.name, rows: t.rows }; if (t.body) return { subject: t.subject ?? t.name, rows: rowsFrom(t.body, s) }; const m = writeMail(t.about ?? t.name, s.account, s.products); return { subject: t.subject ?? m.subject, rows: rowsFrom(m.body, s) }; }
export function TemplateRoom({ id }: { id: ID }) {
  const t = useMailKinds((s) => s.list.find((x) => x.id === id)), contacts = useStore((s) => s.contacts), [phone, setPhone] = useState(false), [see, setSee] = useState(false), first = useMemo(() => (t ? kindRows(t) : { subject: '', rows: [] }), [t?.id]), change = (x: Partial<MailKind>) => setMailKinds((l) => l.map((k) => (k.id === id ? { ...k, ...x } : k))), steps = useSteps<Row[]>(t?.rows ?? first.rows, (rows) => change({ rows, body: wordsOf(rows) })), links = useLinks(); // eslint-disable-line react-hooks/exhaustive-deps
  if (!t) return null; const look = t.look ?? mailLook(useStore.getState()), rows = t.rows ?? first.rows, subject = t.subject ?? first.subject;
  return (
    <div className="flex h-full min-h-0 flex-col bg-surface" data-tour="marketing.templateRoom" data-id={id}>
      <header className="flex min-h-[54px] shrink-0 flex-wrap items-center gap-2 border-b border-line bg-surface px-3 py-2"><button type="button" onClick={closeRoom} aria-label="Back to templates" className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><ArrowLeft size={17} /></button><input aria-label="Name of the template" value={t.name} onChange={(e) => change({ name: e.target.value })} className="h-8 w-[220px] rounded border border-transparent px-2 text-[15px] font-semibold text-ink outline-none hover:border-line-strong focus:border-brand" /><span className="flex items-center gap-1 text-xs text-ink-gray"><Check size={13} />Saved</span><span className="flex-1" /><Steps s={steps} /><Screens phone={phone} set={setPhone} /><Button variant="secondary" size="sm" onClick={() => setSee(true)}>Preview</Button><Button size="sm" onClick={() => startMail({ name: t.name, subject, rows, look: t.look, step: 'send' })}>Create campaign</Button></header>
      <Builder rows={rows} put={steps.put} c={ctxOf(look, { who: contacts[0] })} phone={phone} mail groups={[['', MAIL_PARTS]]} blocks={MAIL_BLOCKS.map((b) => ({ name: b.name, row: () => b.row(useStore.getState()) }))} links={links} tour="mail.builder" tabs={[{ id: 'look', label: 'Styles', I: Palette, view: <MailStyle look={look} set={(x) => change({ look: { ...look, ...x } })} /> }]}
        frame={(body) => <div className="mx-auto min-h-[420px] rounded-lg py-7" style={{ background: look.bg, maxWidth: phone ? 390 : look.width + 90 }}><div className="mx-auto" style={{ width: phone ? 350 : look.width, maxWidth: '100%', background: look.paper, borderRadius: look.round }}>{body}</div></div>} />
      {see && <Drawer open width={720} onClose={() => setSee(false)} title="Preview"><Field label="Subject"><input className={INPUT} value={subject} onChange={(e) => change({ subject: e.target.value })} /></Field><div className="mt-4"><Letter c={{ rows, look, content: { subject, body: '' } }} who={contacts[0]} phone={phone} /></div></Drawer>}
    </div>
  );
}
