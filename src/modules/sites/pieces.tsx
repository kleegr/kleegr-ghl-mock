/** The website, cut into pieces: the page on a phone, the form and what comes of it, who filled it in, the shop, the way from a look to a customer. */
import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import type { FormDef, ID } from '@/types';
import type { Piece } from '@/canvas/types';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';
import { onColor, usd } from '../office/kit';
import { Go, Row, Sheet, useNew } from '../office/Big';
import { slugOf } from './LivePage';
import { traffic } from './Sites';
import { FormView, SiteView } from './SiteView';

const S = () => useStore.getState(), str = (x: unknown) => String(x ?? '').trim(), COLORS = ['#155eef', '#0f766e', '#15803d', '#b45309', '#b42318', '#111827'];
/** A page of the website on a phone, the newest change on top. Under it the colors. */
function Page({ which }: { which: string }) {
  const pages = useStore((s) => s.pages), color = useStore((s) => s.account.color), w = which.toLowerCase(), made = useNew((s) => s.pages), p = made ?? pages.find((x) => w && x.name.toLowerCase().includes(w)) ?? [...pages].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]; if (!p) return <p className="p-10 text-center text-lg text-ink-muted">No page yet.</p>;
  return <div className="bg-white"><div className="h-[330px] overflow-y-auto" key={p.id}><SiteView page={p} small /></div><p className="flex justify-between border-t border-line p-4">{COLORS.map((c) => <button key={c} type="button" aria-label="This color" aria-pressed={(p.color || color) === c} onClick={() => S().changePage(p.id, { color: c, dark: undefined }, 'New color')} className={cx('h-12 w-12 rounded-full', (p.color || color) === c && 'ring-4 ring-ink ring-offset-2')} style={{ background: c }} />)}</p></div>;
}
const signUp = (): FormDef | undefined => { const s = S(), page = s.pages.find((p) => slugOf(p.slug) === 'sign-up') ?? s.pages.find((p) => p.blocks.some((b) => b.kind === 'form')); return s.forms.find((x) => x.id === page?.blocks.find((b) => b.kind === 'form')?.formId) ?? s.forms[0]; };
/** The form, short: what has to be there. The second it's sent, the office has all of this. */
function Form() {
  const color = useStore((s) => s.account.color), made = useNew((s) => s.forms), [first] = useState(signUp), f = useStore((s) => s.forms.find((x) => x.id === (made ?? first)?.id)), [had, setHad] = useState(() => new Set(S().forms.flatMap((x) => x.rows.map((r) => r.id)))), row = f?.rows.find((r) => !had.has(r.id)); if (!f) return <p className="p-10 text-center text-lg text-ink-muted">No form yet.</p>;
  if (row?.contactId) return <Came id={row.contactId} again={() => setHad(new Set(f.rows.map((r) => r.id)))} />;
  const must = f.fields.filter((q) => q.must), short = { ...f, fields: [...must, ...f.fields.filter((q) => !q.must && (q.type === 'text' || q.type === 'yesno' || q.type === 'number'))].slice(0, 3) };
  return <div key={f.id}>{made && <p className="px-5 pt-5 text-xl font-semibold text-ink">{f.name}</p>}<FormView form={short} color={color} small /></div>;
}
function Came({ id, again }: { id: ID; again: () => void }) {
  const c = useStore((s) => s.contacts.find((x) => x.id === id)), deal = useStore((s) => s.opportunities.find((o) => o.contactId === id && o.status === 'open')), step = useStore((s) => s.pipelines.flatMap((p) => p.stages).find((x) => x.id === deal?.stageId)?.name), task = useStore((s) => s.tasks.find((t) => t.contactId === id && t.status === 'open')), u = useStore((s) => s.users.find((x) => x.id === task?.assigneeId)), wrote = useStore((s) => { const v = s.conversations.find((x) => x.contactId === id); return !!v && s.messages.some((m) => m.conversationId === v.id && m.direction === 'outbound' && !m.draft); }); if (!c) return null;
  const l = [[true, `${fullName(c).trim()} is a customer`], [!!deal, `On the board: ${step ?? ''}`], [wrote, 'The text is out'], [!!task, `${u?.name.split(' ')[0] ?? 'Somebody'} calls back`]].filter(([on]) => on) as [boolean, string][];
  return <Sheet>{l.map(([, w], i) => <p key={w} className="animate-in flex min-h-[62px] items-center gap-4 border-b border-line text-xl font-medium last:border-0" style={{ animationDelay: `${i * 260}ms`, animationFillMode: 'backwards' }}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#12b76a] text-white"><Check size={22} strokeWidth={3} /></span>{w}</p>)}<button type="button" onClick={again} className="mt-4 h-12 w-full text-base font-medium text-ink-muted">Fill it in again</button></Sheet>;
}
/** The last ones who wrote something in a form. A press shows what they said. */
function Rows() {
  const forms = useStore((s) => s.forms), more = useStore((s) => s.surveys), contacts = useStore((s) => s.contacts), [open, setOpen] = useState<ID | null>(null), l = [...forms, ...more].flatMap((f) => f.rows.map((r) => ({ f, r, c: contacts.find((x) => x.id === r.contactId) }))).filter((x) => x.c).sort((a, b) => (a.r.at < b.r.at ? 1 : -1)).slice(0, 5), x = l.find((y) => y.r.id === open);
  if (x) return <Sheet><p className="mb-2 text-[26px] font-semibold leading-9">{fullName(x.c!)}</p>{x.f.fields.filter((q) => x.r.values[q.id] && q.type !== 'signature' && !/name/i.test(q.name)).slice(0, 4).map((q) => <p key={q.id} className="border-b border-line py-2.5 last:border-0"><span className="block text-base text-ink-muted">{q.name}</span><span className="line-clamp-2 text-lg leading-6">{x.r.values[q.id]}</span></p>)}<button type="button" onClick={() => setOpen(null)} className="mt-3 h-12 w-full rounded-xl bg-surface-sunken text-lg font-semibold">Back</button></Sheet>;
  return <Sheet>{l.map((y) => <Row key={y.r.id} id={y.r.id} head={fullName(y.c!)} sub={y.f.name} run={() => setOpen(y.r.id)} />)}{!l.length && <p className="py-10 text-center text-lg text-ink-muted">Nobody filled one in yet.</p>}</Sheet>;
}
/** Things with a price. Plus puts one in, and the order makes the bill. */
function Shop({ who }: { who: ID }) {
  const all = useStore((s) => s.products), shop = useStore((s) => s.shop), a = useStore((s) => s.account), [cart, setCart] = useState<Record<ID, number>>({}), [bill, setBill] = useState<ID | null>(null), v = useStore((s) => s.invoices.find((x) => x.id === bill));
  const goods = all.filter((p) => p.kind === 'product' && !shop.hidden.includes(p.id) && p.price), l = (goods.length > 2 ? goods : [...goods, ...all.filter((p) => p.kind !== 'product' && p.price > 0 && p.price < 500)]).slice(0, 3), sum = l.reduce((n, p) => n + p.price * (cart[p.id] ?? 0), 0);
  const order = () => { const x = S().addInvoice({ contactId: who, name: 'Order from the shop', items: l.filter((p) => cart[p.id]).map((p) => ({ name: p.name, unitPrice: p.price, qty: cart[p.id] })) }); S().sendInvoice(x.id, { words: "Thank you for your order! Here's the bill to pay." }); setBill(x.id); };
  return <Sheet>{l.map((p) => <div key={p.id} data-id={p.id} className="flex min-h-[72px] items-center gap-3 border-b border-line last:border-0"><span className="min-w-0 flex-1"><b className="block truncate text-lg font-semibold leading-6">{p.name}</b><span className="text-lg text-ink-muted">{usd(p.price)}</span></span>{!!cart[p.id] && <b className="text-xl font-semibold tabular-nums">{cart[p.id]}</b>}<button type="button" aria-label={`One more ${p.name}`} disabled={!!v} onClick={() => setCart({ ...cart, [p.id]: (cart[p.id] ?? 0) + 1 })} className="grid h-12 w-12 place-items-center rounded-full" style={{ background: `${a.color}18`, color: a.color }}><Plus size={26} /></button></div>)}<div className="mt-4"><Go off={!sum} done={v && `Ordered, ${usd(v.total)}`} run={order}>{sum ? `Order, ${usd(sum)}` : 'Order'}</Go></div></Sheet>;
}
/** From the first look to a customer. */
function Way() {
  const pages = useStore((s) => s.pages), forms = useStore((s) => s.forms), deals = useStore((s) => s.opportunities), apps = useStore((s) => s.appointments), color = useStore((s) => s.account.color), seen = traffic(pages, forms), p = [...pages].filter((x) => x.blocks.some((b) => b.kind === 'form')).sort((x, y) => seen.came(y) - seen.came(x))[0], [on, setOn] = useState(0); if (!p) return null;
  const who = [...new Set(seen.sent(p).map((r) => r.contactId))], came = seen.came(p), l = [['Saw the page', Math.max(seen.page(p.id), came)], ['Signed up', came], ['Got a time or a price', who.filter((c) => apps.some((a) => a.contactId === c) || deals.some((d) => d.contactId === c)).length], ['Became a customer', who.filter((c) => deals.some((d) => d.contactId === c && d.status === 'won')).length]] as [string, number][];
  return <Sheet className="space-y-2.5">{l.map(([w, n], i) => <button key={w} type="button" onClick={() => setOn(i)} className="mx-auto flex h-[72px] items-center justify-between rounded-2xl px-5 text-left" style={{ width: `${100 - i * 9}%`, background: on === i ? color : `${color}1c`, color: on === i ? onColor(color) : undefined }}><span className="text-[17px] font-medium leading-5">{w}</span><b className="text-[26px] font-semibold tabular-nums">{n.toLocaleString('en-US')}</b></button>)}{on > 0 && l[on - 1][1] > 0 && <p className="pt-2 text-center text-lg text-ink-muted">{Math.round((l[on][1] / l[on - 1][1]) * 100)} of a hundred get here</p>}</Sheet>;
}
const BIG = { 'form': 'box-shadow:none;padding:20px', 'label>span:first-child': 'font-size:17px', 'label>span.text-xs': 'display:none', 'input,textarea,select': 'font-size:18px;height:52px', 'label button': 'font-size:17px;min-height:50px', 'form>button': 'height:56px;font-size:18px' };
export const pieces: Piece[] = [
  { name: 'page', label: 'Website', shows: 'a page of the website the way it looks on a phone', needs: { 'page?': 'its name' }, at: '/sites?tab=websites', wide: 380, draw: (a) => <Page key={str(a.page)} which={str(a.page)} />, look: { '.text-sm': 'font-size:16px;line-height:23px', '.text-13': 'font-size:16px' },
    try: 'press a color, the page wears it, and push it up', for: ['page.*'], next: ['form', 'book', 'review.site'] },
  { name: 'form', label: 'Sign-up form', shows: 'the form on the website, and after it is sent everything the office has the same second', at: '/sites?tab=forms', wide: 375, draw: () => <Form />, look: BIG,
    try: 'be the customer: a name, then send it', for: ['form.*'], next: ['form.answers', 'deal.board', 'talk'] },
  { name: 'form.answers', label: 'Forms', shows: 'the last people who filled in a form', at: '/sites?tab=forms', wide: 380, draw: () => <Rows />, try: 'press a name and read what they said', for: ['form.answers'], next: ['form', 'talk'] },
  { name: 'chatbox', label: 'Website chat', shows: 'the small chat on the website', at: '/sites?tab=chat-widget', part: '[data-tour="chatbox"]', look: { '[data-tour="chatbox"] *': 'font-size:16px;line-height:23px', '[data-tour="chatbox"]': 'width:345px;height:380px' }, try: 'write something, the answer comes', next: ['talk', 'page'] },
  { name: 'shop', label: 'Shop', shows: 'the shop on the website', needs: { 'who?': 'the customer' }, at: '/sites?tab=stores', wide: 380, draw: (a, k) => <Shop who={k.person(a.who).id} />, try: 'press plus, then Order, and the bill is out', next: ['invoice.pay'] },
  { name: 'site.way', label: 'Funnel', shows: 'how many saw the page, signed up, got a time and became customers', at: '/sites?tab=funnels', wide: 370, draw: () => <Way />, try: 'press a step and see how many get there', next: ['page', 'report'] },
];
