/** How the page looks where somebody buys: a theme, the colors of a brand, its ground, its button, its words. What it makes stands beside it. */
import { Smartphone } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { linkLook, THEMES } from '../../lib/linkLook';
import { hasLink } from '../../lib/links';
import { cash, onColor } from '../../lib/words';
import { FIELD, Toggle } from '../parts';
import { Card, Long } from './Receipts';

const Color = ({ label, value, own, onChange, onClear, tour }: { label: string; value: string; own: boolean; onChange: (v: string) => void; onClear: () => void; tour: string }) => <div data-tour={tour}><p className="mb-1.5 text-sm font-medium text-ink">{label}</p><div className="flex items-center gap-2.5"><label className="flex h-10 w-44 cursor-pointer items-center gap-3 rounded-lg border border-line-strong bg-surface px-2.5 text-sm text-ink"><input type="color" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0" />{value}</label>{own && <button type="button" onClick={onClear} className="h-10 rounded-md px-2 text-sm font-semibold text-brand-link">Take it back</button>}</div></div>;
export function LinkLook({ onPhone }: { onPhone: (product: ID) => void }) {
  const k = useStore((s) => s.commerce.link), set = useStore((s) => s.setCommerce), brands = useStore((s) => s.brands), a = useStore((s) => s.account), p = useStore((s) => s.products.find(hasLink)), one = useStore((s) => s.products.find((x) => x.price > 0)), go = useGo(), put = (x: Partial<typeof k>) => set('link', x), look = linkLook(k, brands, a), shows = p ?? one;
  return (
    <Card title="Payment Link Customization" line="How the page looks where somebody buys one of your products.">
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-6">
          <div><p className="mb-1.5 text-sm font-medium text-ink">Choose Theme</p><div role="radiogroup" aria-label="Choose Theme" data-tour="payments.linkTheme" className="grid max-w-[565px] grid-cols-2 gap-3 sm:grid-cols-4">{THEMES.map((t) => { const x = linkLook({ ...k, theme: t.id, ground: undefined }, brands, a), on = k.theme === t.id; return <button key={t.id} type="button" role="radio" aria-checked={on} aria-label={t.label} onClick={() => put({ theme: t.id, ground: undefined })} className={cx('rounded-lg border-2 p-1.5 text-left', on ? 'border-brand' : 'border-line hover:border-line-strong')}><span className="block h-16 overflow-hidden rounded border border-line" style={{ background: x.ground }}>{x.band && <span className="block h-2.5" style={{ background: x.band }} />}<span className="mx-2 mt-3 block h-1.5 w-8 rounded bg-current opacity-25" style={{ color: t.id === 'dark' ? '#fff' : '#101828' }} /><span className="mx-2 mt-3 block h-3.5 rounded" style={{ background: x.button }} /></span><span className="mt-1.5 block px-0.5 text-sm font-medium text-ink">{t.label}</span></button>; })}</div></div>
          <div className="space-y-3"><Toggle label="Use Brand Board" on={!!k.brand} onChange={(on) => put({ brand: on ? (brands.find((b) => b.main) ?? brands[0])?.id : undefined, ...(on ? { color: undefined, ground: undefined } : {}) })} tour="payments.linkBrand">The button and the ground take the colors of your brand.</Toggle>
            {k.brand && brands.length > 0 && <div role="radiogroup" aria-label="Which brand" className="flex flex-wrap gap-2">{brands.map((b) => <button key={b.id} type="button" role="radio" aria-checked={k.brand === b.id} onClick={() => put({ brand: b.id })} className={cx('flex h-11 items-center gap-2.5 rounded-lg border px-3 text-sm font-medium text-ink', k.brand === b.id ? 'border-brand bg-brand-soft' : 'border-line-strong')}><span className="flex">{b.colors.slice(0, 3).map((c, i) => <span key={i} className="-ml-1 h-5 w-5 rounded-full border-2 border-white first:ml-0" style={{ background: c }} />)}</span>{b.name}</button>)}</div>}
            {!brands.length && <button type="button" onClick={() => go('/marketing/email?tab=brands')} className="text-sm font-semibold text-brand-link">Make your brand board first</button>}</div>
          <div className="flex flex-wrap gap-6"><Color label="Background Color" value={look.ground} own={!!k.ground} onChange={(ground) => put({ ground })} onClear={() => put({ ground: undefined })} tour="payments.linkGround" /><Color label="Button Color" value={look.button} own={!!k.color} onChange={(color) => put({ color })} onClear={() => put({ color: undefined })} tour="payments.linkColor" /></div>
          <Long text="Words on the button" line="The price stands behind it."><input value={k.button} maxLength={24} onChange={(e) => put({ button: e.target.value })} className={FIELD} /></Long>
          <Long text="After the payment" line="The first thing they read when it went through."><input value={k.thanks} maxLength={60} onChange={(e) => put({ thanks: e.target.value })} className={FIELD} /></Long>
          <Toggle label="They can buy more than one" on={k.qty} onChange={(qty) => put({ qty })} />
          <Toggle label="They can type in a coupon or a gift card" on={k.code} onChange={(code) => put({ code })}>Also on invoices.</Toggle>
        </div>
        {shows && <div className="xl:sticky xl:top-6 xl:self-start" data-tour="payments.linkSeen"><div data-look={k.theme} data-ground={look.ground} className="max-w-[300px] overflow-hidden rounded-2xl border border-line-strong bg-surface text-ink" style={look.vars}>{look.band && <div className="h-3" style={{ background: look.band }} />}<div className="px-5 pb-6 pt-5"><p className="truncate text-sm font-medium text-ink-muted">{a.name}</p><p className="mt-5 text-lg font-semibold leading-6 text-ink">{shows.name}</p><p className="mt-1 text-2xl font-semibold text-ink">{cash(shows.price)}</p><div className="mt-5 h-9 rounded-lg border border-line-strong" /><div className="mt-2.5 h-9 rounded-lg border border-line-strong" /><p className="mt-5 grid h-11 place-items-center rounded-xl px-3 text-sm font-semibold" style={{ background: look.button, color: onColor(look.button) }}>{k.button.trim() || 'Buy for'} {cash(shows.price)}</p></div></div></div>}
      </div>
      {p ? <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5"><Button variant="secondary" size="lg" data-tour="payments.linkLook" onClick={() => onPhone(p.id)}><Smartphone size={16} />Open as customer</Button><span className="text-sm text-ink-muted">{p.name}, {k.button || 'Buy for'} {cash(p.price)}</span></div> : <p className="border-t border-line pt-5 text-sm text-ink-muted">You have no payment link yet. Make one under Payment Links, and it looks like this.</p>}
    </Card>
  );
}
