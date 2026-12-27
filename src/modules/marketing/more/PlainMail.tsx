/** Emails from plain code or plain words, a template passed on by a link, and the newest version of a template brought over to where it was used. */
import { useMemo, useState } from 'react';
import { create } from 'zustand';
import { Check, Link2, RefreshCw } from 'lucide-react';
import type { Campaign, ID } from '@/types';
import { freshRows, newRow, wordsOf, type Bit, type Row } from '@/data/bits';
import { useStore } from '@/store/useStore';
import { newId } from '@/store/base';
import { perVisitor } from '@/utils/perVisitor';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { AREA, copy, Drawer, Field, INPUT, Pill, say, Switch } from '../../office/kit';
import { mailLook } from '../../build/kit';
import { Letter } from './MailRoom';
import { setMailKinds, useMailKinds, type MailKind } from './mailKinds';
import { kindRows } from './TemplateRoom';

/** Which of these windows stands open over the templates. An order opens one too. */
export const useMailWindow = perVisitor(create<{ open: null | { what: 'code' | 'text' | 'share' | 'sync'; id?: ID } }>(() => ({ open: null })), 'mailWindow');
export const openMail = (what: 'code' | 'text' | 'share' | 'sync', id?: ID) => useMailWindow.setState({ open: { what, id } });
const shut = () => useMailWindow.setState({ open: null });

/* ── where a template was used ── */
const KEY = 'mail.used';
const used = (s: ReturnType<typeof useStore.getState>): Record<ID, ID> => { try { return JSON.parse(String(s.prefs.find((p) => p.id === KEY)?.value ?? '{}')) as Record<ID, ID>; } catch { return {}; } };
export const noteUse = (mail: ID, template: ID) => { const s = useStore.getState(); s.setPref(KEY, JSON.stringify({ ...used(s), [mail]: template })); };
const same = (a: Row[] = [], b: Row[] = []) => { const f = (l: Row[]) => JSON.stringify(l, (k, v) => (k === 'id' ? undefined : v)); return f(a) === f(b); };
export interface Use { mail: Campaign; behind: boolean; sent: boolean }
export function usesOf(t: MailKind): Use[] { const s = useStore.getState(), u = used(s), k = kindRows(t); return s.campaigns.filter((c) => u[c.id] === t.id).map((c) => ({ mail: c, sent: c.status === 'sent', behind: c.status !== 'sent' && (!same(c.rows, k.rows) || c.content.subject !== k.subject) })); }
export function syncMails(t: MailKind, ids: ID[]): number { const k = kindRows(t), s = useStore.getState(), l = usesOf(t).filter((u) => u.behind && ids.includes(u.mail.id)); l.forEach(({ mail: c }) => s.updateCampaign(c.id, { rows: freshRows(k.rows), look: t.look ?? c.look, content: { ...c.content, subject: k.subject, body: wordsOf(k.rows) } })); return l.length; }

/* ── by code or by words ── */
const bit = (kind: Bit['kind'], x: Partial<Bit>): Bit => ({ id: newId('bit'), kind, ...x });
/** What it takes in height on the page, roughly: what isn't a tag, and what's a block. */
const tall = (h: string) => Math.min(1400, Math.max(120, 60 + (h.match(/<(p|h\d|tr|li|div|br|table|a)\b/gi)?.length ?? 1) * 34 + (h.match(/<img\b/gi)?.length ?? 0) * 220 + Math.ceil(h.replace(/<[^>]+>/g, '').length / 70) * 20));
export const codeRows = (html: string): Row[] => [newRow(1, [bit('code', { text: html, tall: tall(html) })], { pad: 0 }), newRow(1, [bit('foot', {})])];
const textRows = (w: string): Row[] => [newRow(1, [bit('text', { text: w.trim() })]), newRow(1, [bit('foot', {})])];
/** Only the marks of a letter. Programs in it don't run, here or at the customer's. */
const clean = (h: string) => h.replace(/<script[\s\S]*?(<\/script>|$)/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
export function usualCode(s = useStore.getState()): string { const l = s.products.filter((p) => p.price > 0).slice(0, 2), a = s.account; return `<h1 style="font-size:24px;margin:0 0 12px">News from ${a.name}</h1>\n<p>Hi {first}, two things people ask us for the most:</p>\n<table width="100%" cellpadding="8" style="border-collapse:collapse">\n${l.map((p) => `  <tr><td style="border-bottom:1px solid #eaecf0">${p.name}</td><td align="right" style="border-bottom:1px solid #eaecf0"><b>$${p.price.toLocaleString('en-US')}</b></td></tr>`).join('\n')}\n</table>\n<p><a href="/book" style="background:#155eef;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;display:inline-block">Pick a time</a></p>\n<p>Thank you, ${a.owner}</p>`; }
const usualText = (s = useStore.getState()) => { const p = s.products.find((x) => x.price > 0); return `Hi {first},\n\n${p ? `we have time for ${p.name} this week. It's $${p.price.toLocaleString('en-US')}, and you get the price in writing.` : 'we have time this week.'}\n\nAnswer here and I call you.\n\n${s.account.owner}\n${s.account.name}`; };
export function keepPlain(way: 'code' | 'text', x: { name: string; subject: string; words: string }): MailKind { const rows = way === 'code' ? codeRows(clean(x.words)) : textRows(x.words), t: MailKind = { id: newId('mk'), name: x.name, subject: x.subject, body: way === 'code' ? clean(x.words).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : x.words.trim(), rows, look: mailLook(useStore.getState()), way }; setMailKinds((l) => [t, ...l]); return t; }
function Plain({ way, use }: { way: 'code' | 'text'; use: (t: MailKind) => void }) {
  const s = useStore.getState(), [name, setName] = useState(way === 'code' ? 'My own code' : 'Plain words'), [subject, setSubject] = useState(`News from ${s.account.name}`), [words, setWords] = useState(() => (way === 'code' ? usualCode(s) : usualText(s))), [phone, setPhone] = useState(false), rows = useMemo(() => (way === 'code' ? codeRows(clean(words)) : textRows(words)), [words, way]), who = s.contacts[0], runs = way === 'code' && clean(words) !== words, ok = !!name.trim() && !!subject.trim() && !!words.trim();
  const keep = () => { const t = keepPlain(way, { name: name.trim(), subject: subject.trim(), words }); say('Saved as a template', t.name); shut(); return t; }, shown = way === 'code' ? rows.map((r) => ({ ...r, cols: r.cols.map((c) => c.map((b) => (b.kind === 'code' ? { ...b, text: (b.text ?? '').replace(/\{first\}/g, who?.firstName ?? 'there') } : b))) })) : rows;
  return <Drawer open width={1080} tour="marketing.plain" onClose={shut} title={way === 'code' ? 'Email from code' : 'Plain text email'} foot={<><Button variant="secondary" disabled={!ok} onClick={keep}>Save as template</Button><Button disabled={!ok} onClick={() => use(keep())}>Create campaign</Button></>}>
    <div className="grid items-start gap-6 lg:grid-cols-2"><div className="space-y-4"><Field label="Name"><input aria-label="Name" className={INPUT} value={name} onChange={(e) => setName(e.target.value)} /></Field><Field label="Subject"><input aria-label="Subject" className={INPUT} value={subject} onChange={(e) => setSubject(e.target.value)} /></Field><Field label={way === 'code' ? 'Code (HTML)' : 'The words'}><textarea aria-label={way === 'code' ? 'Code (HTML)' : 'The words'} rows={16} spellCheck={way === 'text'} className={cx(AREA, way === 'code' && '!font-mono !text-13')} value={words} onChange={(e) => setWords(e.target.value)} /></Field><p className="text-13 text-ink-gray">{runs ? 'A program stood in the code. It stays out, no mail program runs it.' : '{first} becomes the first name of whoever gets it.'}</p></div>
      <div><p className="mb-2 flex items-center gap-2 text-13 font-medium text-ink-strong"><span className="flex-1">Preview</span>{(['Computer', 'Phone'] as const).map((x) => <button key={x} type="button" aria-pressed={phone === (x === 'Phone')} onClick={() => setPhone(x === 'Phone')} className={cx('h-9 rounded-md px-3', phone === (x === 'Phone') ? 'bg-brand-soft text-brand-link' : 'text-ink-muted hover:bg-surface-sunken')}>{x}</button>)}</p><Letter c={{ rows: shown, content: { subject, body: '' } }} who={who} phone={phone} /></div></div>
  </Drawer>;
}
/* ── by a link ── */
function Share({ t }: { t: MailKind }) {
  const a = useStore((s) => s.account), id = `mail.shared.${t.id}`, on = useStore((s) => s.prefs.find((p) => p.id === id)?.value) !== false, set = useStore((s) => s.setPref), k = kindRows(t), link = `${a.website.replace(/\/$/, '')}/template/${t.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`, [took, setTook] = useState(false);
  return <Drawer open width={560} tour="marketing.shareTemplate" onClose={shut} title={`Share "${t.name}"`} foot={<><Button variant="secondary" onClick={shut}>Done</Button><Button disabled={!on} onClick={() => copy(link, 'Link copied')}><Link2 size={15} />Copy the link</Button></>}>
    <Field label="Whoever has this link gets the template"><input readOnly aria-label="The link" className={cx(INPUT, !on && 'opacity-50')} value={link} onFocus={(e) => e.target.select()} /></Field><label className="mt-4 flex items-center justify-between text-sm text-ink-strong">The link works<Switch label="The link works" on={on} onChange={(v) => set(id, v)} /></label><p className="mt-2 text-13 text-ink-gray">He gets a copy of his own. What he changes stays with him, and he sees none of your customers or numbers.</p>
    <p className="mb-2 mt-5 text-13 font-medium text-ink-strong">What he sees when he opens it</p>{on ? <div className="rounded-lg border border-line bg-surface-sunken p-3"><div className="mb-3 flex items-center gap-3 rounded-md bg-surface px-3 py-2.5"><span className="min-w-0 flex-1 text-sm text-ink"><b className="font-semibold">{a.name}</b> gives you an email template</span><Button size="sm" disabled={took} onClick={() => { setTook(true); setMailKinds((l) => [{ ...t, id: newId('mk'), name: `${t.name}, by link`, rows: freshRows(k.rows), subject: k.subject }, ...l]); say('Taken over', `"${t.name}, by link" stands under Templates.`); }}>{took ? <><Check size={14} />Taken</> : 'Take it'}</Button></div><div className="max-h-[340px] overflow-hidden"><Letter c={{ rows: k.rows, look: t.look, content: { subject: k.subject, body: '' } }} small /></div></div> : <p className="rounded-lg border border-line px-4 py-8 text-center text-sm text-ink-gray">This link is switched off. Nobody gets in with it.</p>}
  </Drawer>;
}
/* ── the newest version ── */
function Sync({ t }: { t: MailKind }) {
  useStore((s) => s.campaigns); const l = usesOf(t), late = l.filter((u) => u.behind), [off, setOff] = useState<ID[]>([]), pick = late.filter((u) => !off.includes(u.mail.id));
  return <Drawer open width={520} tour="marketing.sync" onClose={shut} title="Sync changes" foot={<><Button variant="secondary" onClick={shut}>Close</Button><Button disabled={!pick.length} onClick={() => { const n = syncMails(t, pick.map((u) => u.mail.id)); say(`${n} ${n === 1 ? 'email has' : 'emails have'} the newest version`, t.name); }}><RefreshCw size={15} />Take the newest version over</Button></>}>
    <p className="mb-3 text-sm text-ink-muted">Where "{t.name}" was used. What went out already stays as it was.</p>{l.length ? <div className="divide-y divide-line rounded-lg border border-line">{l.map((u) => <label key={u.mail.id} data-id={u.mail.id} className="flex min-h-[52px] items-center gap-3 px-3.5 py-2 text-sm text-ink"><input type="checkbox" className="tick" aria-label={u.mail.name} disabled={!u.behind} checked={u.behind && !off.includes(u.mail.id)} onChange={() => setOff((x) => (x.includes(u.mail.id) ? x.filter((y) => y !== u.mail.id) : [...x, u.mail.id]))} /><span className="min-w-0 flex-1 truncate">{u.mail.name}</span><Pill tone={u.sent ? 'gray' : u.behind ? 'orange' : 'green'}>{u.sent ? 'Sent, stays' : u.behind ? 'Older version' : 'Newest version'}</Pill></label>)}</div> : <p className="rounded-lg border border-line px-4 py-10 text-center text-sm text-ink-gray">No email was made out of it yet. Press Create campaign on the template, and it shows here.</p>}{late.length > 0 && <p className="mt-3 text-13 text-ink-gray">What you changed in the email itself is replaced.</p>}
  </Drawer>;
}
export function MailWindows({ use }: { use: (t: MailKind) => void }) {
  const o = useMailWindow((s) => s.open), t = useMailKinds((s) => s.list.find((x) => x.id === o?.id)); if (!o) return null;
  return o.what === 'code' || o.what === 'text' ? <Plain key={o.what} way={o.what} use={use} /> : !t ? null : o.what === 'share' ? <Share key={t.id} t={t} /> : <Sync key={t.id} t={t} />;
}
