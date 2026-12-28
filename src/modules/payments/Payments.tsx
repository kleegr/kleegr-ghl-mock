/**
 * Commerce: invoices, estimates, papers to sign, orders, coupons, gift cards, prices, payments. Everything is read out of the store
 * and changed through its actions, so a press by hand and an order to the assistant do the same.
 *
 * Addresses: `/payments?tab=estimates` opens a part, `?open=<id>` a record, `?phone=<id>` what the customer
 * sees of it, `?new=invoice|parts|estimate|paper|product|coupon|gift` an empty form. `/documents` = the papers.
 * `?tab=settings&part=charges` opens one page of the settings, `?tab=products&part=stock` one of the products,
 * `/documents?part=public` the papers with a link.
 * From other screens: `setFocus('invoice' | 'estimate' | 'document' | 'product' | 'phone' | 'order' | 'checkout' | 'coupon' | 'giftcard', id)`.
 */
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePagePath } from '@/components/shell/useShell';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { useFocus } from '@/utils/useFocus';
import { AbandonedPage } from './components/AbandonedPage';
import { BillForm, type FormStart } from './components/BillForm';
import { BooksPage } from './components/BooksPage';
import { CouponsPage } from './components/CouponsPage';
import { CustomerPhone, phoneKind, type PhoneKind } from './components/CustomerPhone';
import { EstimateRecord } from './components/EstimateRecord';
import { EstimatesPage } from './components/EstimatesPage';
import { GiftCardsPage } from './components/GiftCardsPage';
import { IntegrationsPage } from './components/IntegrationsPage';
import { InvoiceRecord } from './components/InvoiceRecord';
import { InvoicesPage, OWING } from './components/InvoicesPage';
import { LinksPage } from './components/LinksPage';
import { OrderRecord } from './components/OrderRecord';
import { OrdersPage } from './components/OrdersPage';
import { PaperForm } from './components/PaperForm';
import { PaperRecord } from './components/PaperRecord';
import { PapersPage } from './components/PapersPage';
import { PayWindow } from './components/PayWindow';
import { ProductsPage } from './components/ProductsPage';
import { RecurringPage } from './components/RecurringPage';
import { SendWindow, type BillKind } from './components/SendWindow';
import { isPart, SettingsPage } from './components/SettingsPage';
import { SubscriptionsPage } from './components/SubscriptionsPage';
import { TransactionsPage } from './components/TransactionsPage';
import { keep, keptNow } from './lib/useKept';
import { isPaperPart, PaperTabs, PublicPapers, Templates, type PaperPart } from './more/Open';
import { Collections, isShelf, Reviews, ShelfTabs, Stock, type ShelfPart } from './more/Shelf';

const TABS = [
  { id: 'invoices', label: 'All Invoices' }, { id: 'recurring', label: 'Recurring Invoices' }, { id: 'estimates', label: 'Estimates' }, { id: 'books', label: 'Accounting Sync' }, { id: 'documents', label: 'Documents & Contracts' }, { id: 'orders', label: 'Order List' }, { id: 'abandoned', label: 'Abandoned Checkouts' }, { id: 'coupons', label: 'Coupons' }, { id: 'subscriptions', label: 'Subscriptions' }, { id: 'links', label: 'Payment Links' },
  { id: 'transactions', label: 'Transactions' }, { id: 'products', label: 'Products' }, { id: 'gift-cards', label: 'Gift Cards' }, { id: 'settings', label: 'Commerce Settings' }, { id: 'integrations', label: 'Payment Integrations' },
];
const TAB: Record<BillKind, string> = { invoice: 'invoices', estimate: 'estimates', paper: 'documents' };
/** What stands in the page now: a record, a form, or neither (then it's the list of the part). */
type Shown = { record: BillKind; id: ID } | { order: ID } | { form: FormStart } | { paper: { id?: ID; start?: string } } | null;
const recordKind = (id?: ID | null): BillKind | undefined => { const k = phoneKind(id ?? undefined); return k === 'link' || k === 'cart' || k === 'open' || k === 'many' ? undefined : k; };

function fromAddress(search: string, papers: boolean) {
  const q = new URLSearchParams(search), phone = q.get('phone'), id = q.get('open') ?? phone, kind = recordKind(id), fresh = q.get('new'), tab = q.get('tab');
  const shown: Shown = kind && id ? { record: kind, id } : fresh === 'invoice' || fresh === 'estimate' ? { form: { kind: fresh } } : fresh === 'parts' ? { form: { kind: 'invoice', parts: true } } : fresh === 'paper' ? { paper: {} } : null;
  const product = fresh === 'product' ? 'new' as const : useStore.getState().products.find((p) => p.id === q.get('open'))?.id;
  const what = phoneKind(phone ?? undefined), item = fresh === 'coupon' || fresh === 'gift' ? 'new' as const : undefined, part = q.get('part');
  return { pages: isPaperPart(part) ? part : (what === 'open' ? 'public' : 'list') as PaperPart, shelf: isShelf(part) ? part : 'list' as ShelfPart, shown, product, item, part: isPart(part) ? part! : 'receipts', phone: what ? { kind: what, id: phone! } : null, tab: kind ? TAB[kind] : fresh === 'coupon' ? 'coupons' : fresh === 'gift' ? 'gift-cards' : what === 'link' || what === 'many' ? 'links' : what === 'cart' ? 'abandoned' : what === 'open' ? 'documents' : product ? 'products' : tab && TABS.some((t) => t.id === tab) ? tab : papers ? 'documents' : 'invoices' };
}

export function Payments() {
  const { pathname, search, key } = useLocation(), go = useNavigate(), papers = pathname.startsWith('/documents'), [first] = useState(() => fromAddress(search, papers));
  const [tab, setTabState] = useState(first.tab), [shown, setShown] = useState<Shown>(first.shown), [phone, setPhone] = useState<{ kind: PhoneKind; id: ID } | null>(first.phone), [product, setProduct] = useState<ID | 'new' | undefined>(first.product), [item, setItem] = useState<ID | 'new' | undefined>(first.item), [part, setPart] = useState(first.part), [shelf, setShelf] = useState<ShelfPart>(first.shelf), [pages, setPages] = useState<PaperPart>(first.pages), [sending, setSending] = useState<{ kind: BillKind; id: ID } | null>(null), [paying, setPaying] = useState<ID | null>(null), [owing, setOwing] = useState(0), [inList, setInList] = useState<{ id: ID; n: number }>(), [from, setFrom] = useState<string>();
  const there = useStore((s) => (shown && 'order' in shown ? s.invoices.some((x) => x.id === shown.order) : !shown || !('record' in shown) ? true : (shown.record === 'invoice' ? s.invoices : shown.record === 'estimate' ? s.estimates : s.papers).some((x) => x.id === shown.id)));

  /** Another part: whatever was open closes. The papers have an address of their own. */
  const setTab = (id: string, keep: Shown = null) => {
    setTabState(id); setShown(keep); setPhone(null); setProduct(undefined); setItem(undefined); setSending(null); setPaying(null); if (id !== tab) { setPart('receipts'); setShelf('list'); setPages('list'); }
    if (id === 'documents' && !papers) go('/documents'); else if (id !== 'documents' && papers) go('/payments');
  };
  const [last, setLast] = useState({ key, pathname, search }), close = () => { setShown(null); setPhone(null); setItem(undefined); };
  if (key !== last.key) {
    setLast({ key, pathname, search }); if (papers) setPages(fromAddress(search, papers).pages); const wanted = new URLSearchParams(search).get('tab');
    if (/[?&](open|phone|new)=/.test(search)) { const a = fromAddress(search, papers); setTabState(a.tab); setShown(a.shown); setPhone(a.phone); setProduct(a.product); setItem(a.item); }
    else if (!papers && wanted && TABS.some((t) => t.id === wanted)) { setTabState(wanted); close(); setProduct(undefined); const a = fromAddress(search, papers); setPart(a.part); setShelf(a.shelf); }
    else if (papers !== (tab === 'documents')) { setTabState(papers ? 'documents' : 'invoices'); close(); }
    else if (papers && (pathname === last.pathname || /[?&](?:phone|open)=/.test(last.search))) close();      // the menu's own line, pressed while a paper is open
  }
  const ready = useRef(false);      // at the first draw the address was read already
  usePagePath(papers ? 'Documents & Contracts' : 'Commerce', papers ? [] : TABS, papers ? null : tab, (id) => { if (ready.current && !/[?&](open|phone|new)=/.test(search)) setTab(id); });
  useEffect(() => { ready.current = true; }, []);
  useEffect(() => { if (!shown) setFrom(undefined); }, [shown]);

  const open = (record: BillKind, id: ID) => { if (TAB[record] !== tab) { setFrom(['recurring', 'subscriptions', 'transactions', 'links', 'books'].includes(tab) ? tab : from); setTab(TAB[record], { record, id }); } else { setShown({ record, id }); setPhone(null); } };
  const asCustomer = (record: BillKind, id: ID) => { open(record, id); setPhone({ kind: record, id }); };
  const openOrder = (id: ID) => { setTab('orders', { order: id }); };
  useFocus(['invoice', 'estimate', 'document', 'product', 'phone', 'order', 'checkout', 'coupon', 'giftcard'], (id, kind) => {
    if (kind === 'order') { setTab('orders', id && useStore.getState().invoices.some((v) => v.id === id) ? { order: id } : null); return; }
    if (kind === 'checkout') { setTab('abandoned'); return; }
    if (kind === 'coupon' || kind === 'giftcard') { setTab(kind === 'coupon' ? 'coupons' : 'gift-cards'); if (id && !id.startsWith('list:')) setItem(id); return; }      // "list:<id>" = its line in the list
    if (kind === 'invoice' && (!id || id === 'owing')) { setTab('invoices'); if (id) { if (!(keptNow('invoices') as { only?: unknown } | undefined)?.only) keep('invoices', OWING); setOwing((n) => n + 1); } return; }
    if (kind === 'product') { setTab('products'); setShelf('list'); if (id?.startsWith('list:')) setInList((was) => ({ id: id.slice(5), n: (was?.n ?? 0) + 1 })); else if (id) setProduct(id); return; }      // "list:<id>" = its line in the list
    const what = recordKind(id); if (id && what) { if (kind === 'phone') asCustomer(what, id); else open(what, id); return; }
    const page = kind === 'phone' ? phoneKind(id) : undefined; if (page === 'link' || page === 'cart' || page === 'open' || page === 'many') { setTab(page === 'link' || page === 'many' ? 'links' : page === 'open' ? 'documents' : 'abandoned'); if (page === 'open') setPages('public'); setPhone({ kind: page, id: id! }); return; }
    setTab(kind === 'estimate' ? 'estimates' : kind === 'document' ? 'documents' : 'invoices');
  });

  // a bill opened out of the subscriptions goes back to the subscriptions
  const back = () => { if (from) { setFrom(undefined); setTab(from); } else close(); }, narrow = !!phone;
  const saved = (kind: BillKind, id: ID, send: boolean) => { open(kind, id); if (send) setSending({ kind, id }); };
  const row = (kind: BillKind) => ({ onOpen: (id: ID) => open(kind, id), onSend: (id: ID) => setSending({ kind, id }), onPhone: (id: ID) => asCustomer(kind, id) });
  const record = (kind: BillKind, id: ID) => ({ id, narrow, onBack: back, onOpen: (x: ID) => open(kind, x), onSend: () => setSending({ kind, id }), onPhone: () => setPhone({ kind, id }) });

  return (
    <div data-tour="payments.page" className={cx(shown && ('form' in shown || 'paper' in shown) ? 'h-full' : 'min-h-full', shown && 'bg-surface-sunken', narrow && 'md:pr-[392px]')}>
      {shown && 'form' in shown ? <BillForm key={JSON.stringify(shown.form)} start={shown.form} onClose={() => { const f = shown.form; if (f.id) open(f.kind, f.id); else if (f.from) open('estimate', f.from); else if (f.paper) open('paper', f.paper); else back(); }} onSaved={saved} />
        : shown && 'paper' in shown ? <PaperForm key={shown.paper.id ?? 'new'} id={shown.paper.id} start={shown.paper.start} onClose={() => (shown.paper.id ? open('paper', shown.paper.id) : back())} onSaved={(id, send) => saved('paper', id, send)} />
        : shown && 'record' in shown && there ? (
          shown.record === 'invoice' ? <InvoiceRecord key={shown.id} {...record('invoice', shown.id)} onEdit={() => { setPhone(null); setShown({ form: { kind: 'invoice', id: shown.id } }); }} onPay={() => setPaying(shown.id)} />
          : shown.record === 'estimate' ? <EstimateRecord key={shown.id} {...record('estimate', shown.id)} onEdit={() => { setPhone(null); setShown({ form: { kind: 'estimate', id: shown.id } }); }} onInvoice={(id) => open('invoice', id)} onParts={() => { setPhone(null); setShown({ form: { kind: 'invoice', from: shown.id, parts: true } }); }} />
          : <PaperRecord key={shown.id} {...record('paper', shown.id)} onEdit={() => { setPhone(null); setShown({ paper: { id: shown.id } }); }} onInvoice={() => { setPhone(null); setShown({ form: { kind: 'invoice', paper: shown.id } }); }} onBill={(id) => open('invoice', id)} />)
        : shown && 'order' in shown && there ? <OrderRecord key={shown.order} id={shown.order} onBack={back} onInvoice={() => open('invoice', shown.order)} onSend={() => setSending({ kind: 'invoice', id: shown.order })} />
        : tab === 'estimates' ? <EstimatesPage {...row('estimate')} onNew={(template) => setShown({ form: { kind: 'estimate', template } })} onEdit={(id) => setShown({ form: { kind: 'estimate', id } })} onInvoice={(id) => open('invoice', id)} onSettings={() => { setTab('settings'); setPart('look'); }} />
        : tab === 'documents' && pages === 'templates' ? <Templates tabs={<PaperTabs at={pages} set={setPages} />} onPick={(start) => setShown({ paper: { start } })} onUse={(t) => setShown(t.kind === 'paper' ? { paper: { start: t.id } } : { form: { kind: t.kind, template: t.id } })} />
        : tab === 'documents' && pages === 'public' ? <PublicPapers tabs={<PaperTabs at={pages} set={setPages} />} onPhone={(id) => setPhone({ kind: 'open', id })} onOpen={(id) => { setPages('list'); open('paper', id); }} />
        : tab === 'documents' ? <PapersPage {...row('paper')} tabs={<PaperTabs at={pages} set={setPages} />} onPublic={() => setPages('public')} onNew={(start) => setShown({ paper: { start } })} onEdit={(id) => setShown({ paper: { id } })} onSettings={() => { setTab('settings'); setPart('look'); }} />
        : tab === 'orders' ? <OrdersPage onOpen={(id) => { setShown({ order: id }); setPhone(null); }} onInvoice={(id) => open('invoice', id)} />
        : tab === 'abandoned' ? <AbandonedPage onSettings={() => { setTab('settings'); setPart('customers'); }} onPhone={(id) => setPhone({ kind: 'cart', id })} onOrder={openOrder} />
        : tab === 'coupons' ? <CouponsPage open={item} onOpen={setItem} onInvoice={(id) => open('invoice', id)} />
        : tab === 'gift-cards' ? <GiftCardsPage open={item} onOpen={setItem} onInvoice={(id) => open('invoice', id)} />
        : tab === 'integrations' ? <IntegrationsPage />
        : tab === 'recurring' ? <RecurringPage onOpen={(id) => open('invoice', id)} onNew={() => setShown({ form: { kind: 'invoice', every: 'monthly' } })} onEdit={(id) => setShown({ form: { kind: 'invoice', id } })} onSettings={() => { setTab('settings'); setPart('subscriptions'); }} />
        : tab === 'subscriptions' ? <SubscriptionsPage onOpen={(id) => open('invoice', id)} />
        : tab === 'links' ? <LinksPage narrow={narrow} onPhone={(id) => setPhone({ kind: phoneKind(id) === 'many' ? 'many' : 'link', id })} onProduct={(id) => { setTab('products'); setProduct(id); }} />
        : tab === 'transactions' ? <TransactionsPage onOpen={(id) => open('invoice', id)} />
        : tab === 'products' && shelf !== 'list' ? ((tabs) => (shelf === 'collections' ? <Collections tabs={tabs} /> : shelf === 'stock' ? <Stock tabs={tabs} /> : <Reviews tabs={tabs} />))(<ShelfTabs at={shelf} set={setShelf} />)
        : tab === 'products' ? <ProductsPage tabs={<ShelfTabs at={shelf} set={setShelf} />} key={`list${inList?.n ?? 0}`} show={inList?.id} open={product} onOpen={setProduct} onLink={(id) => { setTab('links'); setPhone({ kind: 'link', id }); }} />
        : tab === 'books' ? <BooksPage onOpen={(id) => open('invoice', id)} />
        : tab === 'settings' ? <SettingsPage onBill={(id) => open('invoice', id)} part={part} onPart={(id) => { setPart(id); setPhone(null); }} onPhone={(id) => setPhone({ kind: 'link', id })} />
        : <InvoicesPage key={`list${owing}`} {...row('invoice')} onNew={(o) => setShown({ form: { kind: 'invoice', ...o } })} onEdit={(id) => setShown({ form: { kind: 'invoice', id } })} onPay={setPaying} onSettings={() => { setTab('settings'); setPart('look'); }} />}
      {sending && <SendWindow key={`send ${sending.id}`} {...sending} onClose={() => setSending(null)} />}
      {paying && <PayWindow key={`pay ${paying}`} id={paying} onClose={() => setPaying(null)} />}
      {phone && <CustomerPhone {...phone} onClose={() => setPhone(null)} />}
    </div>
  );
}
