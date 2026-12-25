/** The quiet pages at the end of Settings: Billing, Private Integrations, Marketplace Apps, Conversation Providers, Labs. Everything in them is Kleegr's own. */
import { useState } from 'react';
import { AppWindow, ArrowRight, Check, ChevronRight, CircleDashed, CreditCard, Eye, EyeOff, FlaskConical, KeyRound, Mail, MessageCircle, MessagesSquare, Phone, Sparkles, SquareCheckBig, Trash2, X, type LucideIcon } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { usePagePath } from '@/components/shell/useShell';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { AREA } from '../office/kit';
import { BOX, Card, Choose, CopyIt, Find, Grid, Head, Line, Sheet, Sign, Switch, Tabs } from './ui';
import { usePref } from './usePref';

const say = (title: string, description?: string) => useStore.getState().pushToast({ title, description, variant: 'success' }), today = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
/** A list in one small setting, so it's kept and taken back like every other one. */
function useSaved<T>(id: string, usual: T[]): [T[], (l: T[]) => void] { const [text, set] = usePref(id, JSON.stringify(usual)); let l = usual; try { l = JSON.parse(text) as T[]; } catch { /* the usual ones */ } return [l, (x) => set(JSON.stringify(x))]; }

/* ---------- Billing ---------- */
interface PayCard { id: string; name: string; last: string; until: string; main: boolean }
export function Billing() {
  usePagePath('Billing'); const a = useStore((s) => s.account), [cards, set] = useSaved<PayCard>('billing.cards', [{ id: 'card_1', name: a.owner, last: '4242', until: '08/29', main: true }]), [form, setForm] = useState(false), [name, setName] = useState(a.owner), next = String(1000 + ((cards.length * 3571 + 1881) % 9000));
  const add = () => { set([...cards, { id: `card_${Date.now()}`, name: name.trim() || a.owner, last: next, until: '11/30', main: !cards.length }]); setForm(false); say('The card is in', `It ends in ${next}`); };
  return (
    <Sheet>
      <Head title="Billing Dashboard">{!!cards.length && <Button data-tour="billing.add" onClick={() => setForm(true)}><CreditCard size={16} />Add Payment Method</Button>}</Head>
      {!cards.length ? <div className="mt-5 grid min-h-[440px] place-items-center rounded-lg border border-line p-8 text-center shadow-card" data-tour="billing.cards"><div><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-brand-soft text-brand"><CreditCard size={34} /></span><p className="mt-5 text-base font-semibold text-ink-strong">Payment Method Not Added</p><p className="mx-auto mt-2 max-w-[460px] text-sm text-ink-muted">A payment method is required to manage subscriptions and wallet for this account.</p><Button className="mt-5" data-tour="billing.add" onClick={() => setForm(true)}><CreditCard size={16} />Add Payment Method</Button></div></div> : <Card title="Payment Methods" className="mt-6 max-w-[860px]" tour="billing.cards">
        <ul className="-my-2">{cards.map((c) => <li key={c.id} data-id={c.id} className="flex items-center gap-4 border-b border-line py-4 last:border-0"><span className="grid h-10 w-14 place-items-center rounded-md border border-line bg-surface-sunken text-ink-strong"><CreditCard size={20} /></span><span className="min-w-0 flex-1"><b className="block text-sm font-medium text-ink">Card ending in {c.last}</b><span className="text-13 text-ink-gray">{c.name}, until {c.until}</span></span>{c.main ? <span className="rounded-full bg-good-soft px-2.5 py-0.5 text-xs font-medium text-good">Primary</span> : <button type="button" onClick={() => { set(cards.map((x) => ({ ...x, main: x.id === c.id }))); say('This card pays from now on', `It ends in ${c.last}`); }} className="text-13 font-medium text-brand-link">Make primary</button>}<Sign label={`Remove the card ending in ${c.last}`} bad disabled={c.main && cards.length > 1} onPress={() => set(cards.filter((x) => x.id !== c.id))}><Trash2 size={16} /></Sign></li>)}</ul>
      </Card>}
      {form && <Modal open size="sm" title="Add Payment Method" onClose={() => setForm(false)} footer={<><Button variant="secondary" onClick={() => setForm(false)}>Cancel</Button><Button data-tour="billing.save" onClick={add}>Add this card</Button></>}><div className="space-y-4"><Line label="Name on the card"><input aria-label="Name on the card" value={name} onChange={(e) => setName(e.target.value)} className={BOX} /></Line><div className="rounded-xl bg-[#101828] p-5 text-white"><CreditCard size={22} /><p className="mt-8 text-lg font-medium tracking-[0.18em]">•••• •••• •••• {next}</p><p className="mt-2 flex justify-between text-13 text-white/70"><span>{name || a.owner}</span><span>11/30</span></p></div><p className="text-13 text-ink-gray">A made-up card. Nobody types a real one in here.</p></div></Modal>}
    </Sheet>
  );
}

/* ---------- Private Integrations ---------- */
interface Own { id: string; name: string; about: string; may: string[]; at: string; end: string; key: string }
const MAY = ['View contacts', 'Edit contacts', 'View conversations', 'Send messages', 'View calendars', 'Edit calendars', 'View opportunities', 'Edit opportunities', 'View invoices', 'Edit invoices', 'View custom fields', 'View users'];
const keyOf = (n: number) => Array.from({ length: 8 }, (_, i) => ((n * (i + 3) * 7919) % 65536).toString(16).padStart(4, '0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5');
export function PrivateIntegrations() {
  usePagePath('Private Integrations'); const [l, set] = useSaved<Own>('private.list', []), [form, setForm] = useState<{ step: 1 | 2; name: string; about: string; may: string[] } | null>(null), [seen, setSeen] = useState<Own | null>(null), [show, setShow] = useState(false), [more, setMore] = useState(false);
  const make = () => { if (!form) return; const x: Own = { id: `own_${Date.now()}`, name: form.name.trim(), about: form.about.trim(), may: form.may, at: today(), end: keyOf(l.length + form.name.length + 11).slice(-4), key: keyOf(l.length + form.name.length + 11) }; set([x, ...l]); setForm(null); setShow(true); setSeen(x); };
  const buttons = <span className="flex flex-wrap items-center justify-center gap-2.5"><Button variant="secondary" onClick={() => setMore(true)}>Learn More</Button><Button data-tour="private.new" onClick={() => setForm({ step: 1, name: '', about: '', may: [] })}>Create new integration</Button></span>;
  return (
    <Sheet>
      <header className="flex flex-wrap items-center justify-between gap-3"><span className="flex items-center gap-5"><h1 className="text-2xl font-semibold leading-8 text-ink">Private Integrations</h1><span className="rounded-full border border-line px-2 py-0.5 text-xs font-medium text-ink-strong">API v2.0</span></span>{!!l.length && buttons}</header>
      <div className="mt-6">
        {l.length ? <Grid tour="private.list" cols={[{ name: 'Name' }, { name: 'Token', width: '180px' }, { name: 'May', width: '260px' }, { name: 'Created on', width: '150px' }, { name: 'Actions', width: '110px' }]} rows={l} empty="" onOpen={(x) => { setShow(false); setSeen(x); }} draw={(x) => [<span key="n"><b className="block font-medium text-ink">{x.name}</b><span className="text-13 text-ink-gray">{x.about}</span></span>, `•••• ${x.end}`, <span key="m" className="line-clamp-2">{x.may.join(', ')}</span>, x.at, <span key="a" className="flex"><Sign label={`Look at ${x.name}`} onPress={() => { setShow(false); setSeen(x); }}><Eye size={16} /></Sign><Sign label={`Delete ${x.name}`} bad onPress={() => { set(l.filter((y) => y.id !== x.id)); say(`${x.name} can't get in any more`); }}><Trash2 size={16} /></Sign></span>]} />
          : <div className="py-16 text-center" data-tour="private.list"><span className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-ai-soft text-[#5925dc]"><KeyRound size={36} /></span><p className="mt-6 text-base font-semibold text-ink">Start by creating a private integration</p><p className="mx-auto mb-5 mt-1 max-w-[380px] text-sm text-ink-muted">Private integrations are a simple yet secure way to integrate your account with third-party apps.</p>{buttons}</div>}
      </div>
      {form && <Modal open title={form.step === 1 ? 'Create new integration' : 'What may it do?'} onClose={() => setForm(null)} footer={form.step === 1 ? <><Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button><Button disabled={!form.name.trim()} data-tour="private.next" onClick={() => setForm({ ...form, step: 2 })}>Next</Button></> : <><Button variant="secondary" onClick={() => setForm({ ...form, step: 1 })}>Back</Button><Button disabled={!form.may.length} data-tour="private.make" onClick={make}>Create</Button></>}>
        {form.step === 1 ? <div className="space-y-4"><Line label="Name" need><input aria-label="Name of the integration" autoFocus value={form.name} placeholder="Our price list" onChange={(e) => setForm({ ...form, name: e.target.value })} className={BOX} /></Line><Line label="Description"><textarea aria-label="Description of the integration" rows={3} value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} className={AREA} /></Line></div>
          : <div className="grid gap-x-6 sm:grid-cols-2">{MAY.map((m) => <label key={m} className="flex cursor-pointer items-center gap-2.5 py-2 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={form.may.includes(m)} onChange={() => setForm({ ...form, may: form.may.includes(m) ? form.may.filter((x) => x !== m) : [...form.may, m] })} />{m}</label>)}</div>}
      </Modal>}
      {seen && <Modal open size="sm" title={seen.name} onClose={() => setSeen(null)} footer={<Button onClick={() => setSeen(null)}>Done</Button>}><div className="space-y-4"><Line label="Token" hint="Only for this demo. It opens nothing."><span className="flex h-10 items-center gap-2 rounded-lg border border-line-strong px-3 text-sm"><span className="min-w-0 flex-1 truncate">{show ? seen.key : `${'•'.repeat(18)} ${seen.end}`}</span><button type="button" aria-label={show ? 'Hide the token' : 'Show the token'} onClick={() => setShow(!show)} className="text-ink-gray hover:text-ink">{show ? <EyeOff size={15} /> : <Eye size={15} />}</button><CopyIt text={seen.key} label="Copy the token" /></span></Line><div><p className="text-sm font-medium text-ink">It may</p><p className="mt-1 text-sm text-ink-muted">{seen.may.join(', ')}</p></div></div></Modal>}
      {more && <Modal open size="sm" title="Private integrations" onClose={() => setMore(false)} footer={<Button onClick={() => setMore(false)}>Got it</Button>}><p className="text-sm leading-6 text-ink-muted">Every integration has a token of its own. It can do only what you ticked, nothing else, and you can delete it any time: then it's out the same second.</p></Modal>}
    </Sheet>
  );
}

/* ---------- Conversation Providers ---------- */
const LINES: { id: string; name: string; type: string; sign: LucideIcon; color: string; to: string }[] = [
  { id: 'phone', name: 'Kleegr Phone', type: 'SMS', sign: Phone, color: '#155eef', to: '/settings/phones' }, { id: 'whatsapp', name: 'Kleegr WhatsApp', type: 'WhatsApp', sign: MessageCircle, color: '#1fa855', to: '/settings/whatsapp' },
  { id: 'mail', name: 'Kleegr Mail', type: 'Email', sign: Mail, color: '#6938ef', to: '/settings/email' }, { id: 'web', name: 'Website chat', type: 'Live chat', sign: MessagesSquare, color: '#0e7490', to: '/sites?tab=chat-widget' },
];
export function Providers() {
  usePagePath('Conversation Providers'); const go = useGo(), [type, setType] = useState(''), [q, setQ] = useState(''), [alias, setAlias] = usePref('providers.alias', '{}'), [form, setForm] = useState<{ id: string; name: string } | null>(null); let names: Record<string, string> = {}; try { names = JSON.parse(alias) as Record<string, string>; } catch { /* none yet */ }
  const l = LINES.filter((x) => (!type || x.type === type) && `${x.name} ${names[x.id] ?? ''}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Sheet className="!pt-12">
      <Head tall title="Conversation Providers" line="View the list of custom conversation providers added to the account here." />
      <div className="mt-4 flex flex-wrap items-center justify-end gap-3"><Choose label="Type" value={type} onChange={setType} className="w-44" options={[['', 'All types'], ...[...new Set(LINES.map((x) => x.type))].map((x): [string, string] => [x, x])]} /><Find value={q} onChange={setQ} placeholder="Search providers" className="!h-10 !w-64" /></div>
      <div className="mt-4"><Grid tour="providers.list" cols={[{ name: 'Logo', width: '90px' }, { name: 'Name' }, { name: 'Alias' }, { name: 'Type', width: '160px' }, { name: 'Actions', width: '190px' }]} rows={l} empty="No provider by that name." draw={(x) => [<span key="l" className="grid h-9 w-9 place-items-center rounded-lg text-white" style={{ background: x.color }}><x.sign size={18} /></span>, <b key="n" className="font-medium text-ink">{x.name}</b>, names[x.id] || '-', <span key="t" className="rounded-full border border-line px-2 py-0.5 text-xs font-medium">{x.type}</span>, <span key="a" className="flex gap-4 text-13 font-medium text-brand-link"><button type="button" onClick={() => setForm({ id: x.id, name: names[x.id] ?? '' })}>Edit alias</button><button type="button" onClick={() => go(x.to)}>Open</button></span>]} /></div>
      {form && <Modal open size="sm" title="Edit alias" onClose={() => setForm(null)} footer={<><Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button><Button onClick={() => { setAlias(JSON.stringify({ ...names, [form.id]: form.name.trim() })); setForm(null); say('Saved'); }}>Save</Button></>}><Line label="Alias" hint="How your team sees it."><input aria-label="Alias" autoFocus value={form.name} placeholder="Our main line" onChange={(e) => setForm({ ...form, name: e.target.value })} className={BOX} /></Line></Modal>}
    </Sheet>
  );
}

/* ---------- Marketplace Apps ---------- */
const APPS: { id: string; name: string; about: string; kind: string; sign: LucideIcon; color: string; to: string; usual: boolean; price: 'Free' | 'Paid' }[] = [
  { id: 'whatsapp', name: 'WhatsApp', about: 'Your own number in Kleegr: chats, groups, voice notes and calls, beside texts and emails.', kind: 'Messages', sign: MessageCircle, color: '#1fa855', to: '/whatsapp', usual: true, price: 'Paid' },
  { id: 'status', name: 'WhatsApp Status', about: 'Plan a status for the whole week, and see who looked at it.', kind: 'Marketing', sign: CircleDashed, color: '#0e7490', to: '/whatsapp-status', usual: true, price: 'Free' },
  { id: 'mail', name: 'Kleegr Mail', about: 'Every email with a customer stands in their card, also from people you never wrote down.', kind: 'Messages', sign: Mail, color: '#6938ef', to: '/mail', usual: true, price: 'Free' },
  { id: 'tasks', name: 'Productivity', about: 'Boards, projects, goals and notes for the whole team.', kind: 'Office', sign: SquareCheckBig, color: '#b45309', to: '/productivity', usual: true, price: 'Free' },
  { id: 'app', name: 'Client App Builder', about: 'An app of your own for your customers, on the web and on the phone.', kind: 'Customers', sign: AppWindow, color: '#155eef', to: '/memberships?tab=app', usual: false, price: 'Free' },
];
export function Marketplace() {
  usePagePath('Marketplace Apps'); const go = useGo(), [tab, setTab] = useState<'all' | 'in'>('all'), [q, setQ] = useState(''), [kind, setKind] = useState(''), [price, setPrice] = useState(''), [by, setBy] = useState(''), [gone, setGone] = useState(false), kinds = [...new Set(APPS.map((y) => y.kind))], [open, setOpen] = useState<string | null>(null), [had, set] = useSaved<string>('apps.in', APPS.filter((x) => x.usual).map((x) => x.id)), l = APPS.filter((x) => (tab === 'all' || had.includes(x.id)) && (!kind || x.kind === kind) && (!price || x.price === price) && `${x.name} ${x.about}`.toLowerCase().includes(q.toLowerCase())), x = APPS.find((y) => y.id === open);
  const flip = (id: string, name: string) => { const inside = had.includes(id); set(inside ? had.filter((y) => y !== id) : [...had, id]); say(inside ? `${name} is out` : `${name} is in`, inside ? undefined : 'It works right away.'); };
  return (
    <Sheet>
      {!gone && <div className="-mx-6 -mt-6 mb-6 flex flex-wrap items-center gap-4 bg-[#1e1b5e] px-6 py-4 text-white"><span className="grid h-10 w-10 place-items-center rounded-lg bg-[#6938ef]"><Sparkles size={20} /></span><span className="min-w-0 flex-1"><b className="flex items-center gap-2 text-base font-semibold">Build your own app with AI Studio<span className="rounded-full border border-white/30 px-2 text-xs font-medium">Labs</span></b><span className="text-13 text-white/75">Describe the app you need and AI Studio builds it. No coding needed.</span></span><button type="button" onClick={() => go('/ai-studio')} className="flex h-9 items-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-[#1d2939]">Try AI Studio<ArrowRight size={16} /></button><button type="button" aria-label="Close" onClick={() => setGone(true)} className="grid h-9 w-9 place-items-center rounded text-white/80 hover:text-white"><X size={18} /></button></div>}
      <Head tall title="Marketplace Apps" line="Get more out of your CRM. Explore apps & integrate them with your account seamlessly." />
      <Tabs label="Apps" tabs={[['all', 'All Apps'], ['in', 'Installed Apps']]} on={tab} onPick={setTab} />
      <div className="mt-5 flex flex-col gap-6 lg:flex-row"><aside className="shrink-0 lg:w-56">{([['Categories', kinds, kind, setKind], ['Pricing', ['Free', 'Paid'], price, setPrice], ['Built By', ['Kleegr'], by, setBy]] as [string, string[], string, (v: string) => void][]).map(([w, list, v, pick]) => <details key={w} open={w === 'Categories' || undefined} className="group border-b border-line py-3"><summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink"><ChevronRight size={15} className="transition-transform group-open:rotate-90" />{w}</summary><div className="mt-2 pl-6">{list.map((k) => <label key={k} className="flex cursor-pointer items-center gap-2.5 py-1.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={v === k} onChange={() => pick(v === k ? '' : k)} />{k}</label>)}</div></details>)}</aside>
      <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold text-ink">{l.length} {l.length === 1 ? 'App' : 'Apps'}</h2><Find value={q} onChange={setQ} placeholder="Search Apps" className="!h-10 !w-60" /></div>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" data-tour="apps.list">{l.map((y) => <li key={y.id} data-id={y.id} className="flex flex-col rounded-lg border border-line p-5 shadow-card"><button type="button" onClick={() => setOpen(y.id)} className="flex flex-1 flex-col text-left"><span className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white" style={{ background: y.color }}><y.sign size={20} /></span><span className="min-w-0"><b className="block truncate text-sm font-semibold text-ink">{y.name}</b><span className="text-13 text-ink-gray">By Kleegr</span></span></span><span className="mt-3 block text-sm leading-5 text-ink-muted">{y.about}</span></button><span className="mt-4 flex items-center gap-2"><span className="rounded-full border border-line px-2 py-0.5 text-xs font-medium text-ink-strong">{y.price}</span>{had.includes(y.id) && <span className="flex items-center gap-1 rounded-full bg-good-soft px-2 py-0.5 text-xs font-medium text-good"><Check size={12} />Installed</span>}<span className="flex-1" />{had.includes(y.id) ? <button type="button" onClick={() => go(y.to)} className="text-13 font-semibold text-brand-link">Open</button> : <Button size="sm" onClick={() => flip(y.id, y.name)}>Install</Button>}</span></li>)}</ul>
      {!l.length && <p className="py-16 text-center text-sm text-ink-gray">No app by that name.</p>}</div></div>
      {x && <Modal open title={x.name} onClose={() => setOpen(null)} footer={<><Button variant="secondary" onClick={() => flip(x.id, x.name)}>{had.includes(x.id) ? 'Uninstall' : 'Install'}</Button>{had.includes(x.id) && <Button onClick={() => go(x.to)}>Open</Button>}</>}><div className="flex items-start gap-4"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white" style={{ background: x.color }}><x.sign size={26} /></span><p className="text-sm leading-6 text-ink-muted">{x.about}</p></div></Modal>}
    </Sheet>
  );
}

/* ---------- Labs ---------- */
const NEW: { id: string; name: string; about: string; more: string; usual: boolean; to: string; days: number }[] = [
  { id: 'lab.calls', name: 'Voice Intelligence', about: 'After every call: what was said, what comes next, and a score.', more: 'It also has changes ready for the customer\'s card. They wait for your yes.', usual: true, to: '/reporting?tab=calls', days: 12 },
  { id: 'lab.studio', name: 'Creator Studio', about: 'Say what picture you need, and it\'s made: for a post, an ad, a flyer or your site.', more: 'Everything you make stays in your projects. You can change every word and color by hand.', usual: true, to: '/creator-studio', days: 21 },
  { id: 'lab.status', name: 'Custom appointment statuses', about: 'Not only confirmed and showed: whatever you call it in your office.', more: 'Your own words stand in the calendar, in the list and in the automations.', usual: true, to: '/calendars?tab=settings', days: 18 },
  { id: 'lab.ab', name: 'A/B test for emails', about: 'Two versions go to a few people, and the better one to everybody else.', more: 'You choose how many people get the test, and how long it runs.', usual: true, to: '/marketing/email?tab=emails', days: 30 },
  { id: 'lab.app', name: 'Client App Builder', about: 'An app of your own for your customers, on the web and on the phone.', more: 'Your name, your colors, your pages. Booking and paying are inside.', usual: true, to: '/memberships?tab=app', days: 26 },
  { id: 'lab.desk', name: 'Help desk (Ticketing)', about: 'Every question gets a ticket, and the AI sums it up and has an answer ready.', more: 'You see who takes care of it, and nobody waits without anybody knowing.', usual: true, to: '/tickets', days: 41 },
  { id: 'lab.health', name: 'Agent Health', about: 'Shows how your AI agents are doing, and what one of them doesn\'t know yet.', more: 'One press puts the missing answer into what they know.', usual: true, to: '/ai/health', days: 9 },
  { id: 'lab.first', name: 'The AI writes first', about: 'After a form, a missed payment or somebody who didn\'t come, it starts the talk by itself.', more: 'You choose the moments. It stops the second you write yourself.', usual: false, to: '/ai/conversation', days: 53 },
];
function Lab({ x, tell }: { x: (typeof NEW)[number]; tell: () => void }) {
  const [on, set] = usePref(x.id, x.usual), go = useGo(), [more, setMore] = useState(false), flip = () => { set(!on); say(on ? `${x.name} is off` : `${x.name} is on`); };
  return (
    <li data-id={x.id} className="rounded-lg border border-line bg-surface shadow-card">
      <div className="flex items-center gap-4 border-b border-line px-5 py-4"><h2 className="min-w-0 flex-1 text-lg font-semibold text-ink-muted">{x.name}</h2><Switch on={on} onFlip={flip} label={x.name} /></div>
      <div className="px-5 py-4 text-sm leading-6 text-ink"><p>{x.about}</p>{more && <p className="mt-2">{x.more}</p>}<button type="button" onClick={() => setMore(!more)} className="mt-2 text-13 font-semibold text-brand-link">{more ? 'Show Less' : 'Show More'}</button></div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3">{on ? <button type="button" onClick={() => go(x.to)} className="rounded border border-line px-2.5 py-1 text-13 font-medium text-ink-strong hover:bg-surface-sunken">Open it</button> : <button type="button" onClick={flip} className="rounded border border-line px-2.5 py-1 text-13 font-medium text-ink-strong hover:bg-surface-sunken">Activate now - Live in {x.days} days</button>}<button type="button" onClick={tell} className="rounded border border-line px-2.5 py-1 text-13 font-medium text-ink-strong hover:bg-surface-sunken">Submit Feedback</button></div>
    </li>
  );
}
export function Labs() {
  usePagePath('Labs'); const [q, setQ] = useState(''), [form, setForm] = useState<{ name: string; words: string } | null>(null), l = NEW.filter((x) => `${x.name} ${x.about}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Sheet>
      <div className="mx-auto max-w-[950px]">
        <Head title="Labs" line="Test out the new features before everyone else" />
        <div className="mt-5 flex items-center gap-6 rounded-lg bg-brand px-6 py-5 text-white"><span className="min-w-0 flex-1"><b className="block text-2xl font-semibold">Welcome to our Beta Program</b><span className="mt-2 block max-w-[600px] text-sm leading-5 text-white/90">Experiment with our latest and greatest features before they're available to everyone. These features are in early access and may change as we develop them. Your feedback will help shape what they become.</span></span><FlaskConical size={64} strokeWidth={1.2} className="hidden shrink-0 text-white/80 sm:block" /></div>
        <div className="mt-9 flex justify-end"><Find value={q} onChange={setQ} placeholder="Search" className="!h-9 !w-64" /></div>
        <ul data-tour="labs.list" className="mt-5 space-y-5">{l.map((x) => <Lab key={x.id} x={x} tell={() => setForm({ name: x.name, words: '' })} />)}{!l.length && <li className="py-12 text-center text-sm text-ink-gray">Nothing like that yet.</li>}</ul>
      </div>
      {form && <Modal open size="sm" title="Submit Feedback" onClose={() => setForm(null)} footer={<><Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button><Button disabled={!form.words.trim()} onClick={() => { setForm(null); say('Thank you', 'Your words about it are in.'); }}>Submit</Button></>}><Line label={form.name}><textarea aria-label="Your feedback" autoFocus rows={4} value={form.words} placeholder="What works, and what should be different?" onChange={(e) => setForm({ ...form, words: e.target.value })} className={AREA} /></Line></Modal>}
    </Sheet>
  );
}
