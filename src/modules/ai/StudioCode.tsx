/** The code of a page, made out of its own blocks: plain HTML, to look at and to take along. */
import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useStore, type StoreState } from '@/store/useStore';
import type { ListField, PageBlock, SitePage } from '@/types';
import { cx } from '@/utils';
import { money } from './page';

const esc = (w = '') => w.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), slug = (w: string) => w.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), clock = (m: number) => `${((m / 60 + 11) % 12 | 0) + 1}${m % 60 ? `:${String(m % 60).padStart(2, '0')}` : ''} ${m < 720 ? 'AM' : 'PM'}`;
const field = (f: ListField) => { const id = slug(f.name), must = f.must ? ' required' : ''; return [`    <label for="${id}">${esc(f.name)}</label>`, f.type === 'choice' ? `    <select id="${id}" name="${id}"${must}>${(f.options ?? []).map((o) => `<option>${esc(o)}</option>`).join('')}</select>` : `    <input id="${id}" name="${id}" type="${f.type === 'date' ? 'date' : /phone/i.test(f.name) ? 'tel' : /mail/i.test(f.name) ? 'email' : f.type === 'number' ? 'number' : 'text'}"${must}>`]; };
function part(b: PageBlock, page: SitePage, s: StoreState): string[] {
  const to = page.blocks.find((x) => x.kind === 'booking') ?? page.blocks.find((x) => x.kind === 'form'), h = b.title ? [`  <h2>${esc(b.title)}</h2>`] : [], btn = b.button ? [`  <a class="button" href="${/^call\b/i.test(b.button) ? `tel:${b.button.replace(/[^\d+]/g, '')}` : to ? `#${to.kind}` : '#'}">${esc(b.button)}</a>`] : [];
  switch (b.kind) {
    case 'top': return ['<section class="top">', `  <h1>${esc(b.title)}</h1>`, ...(b.price !== undefined ? [`  <p class="price">${money(b.price)}</p>`] : []), ...(b.text ? [`  <p>${esc(b.text)}</p>`] : []), ...btn, '</section>'];
    case 'text': return ['<section>', ...h, ...(b.text ?? '').split(/\n{2,}/).filter(Boolean).map((x) => `  <p>${esc(x)}</p>`), '</section>'];
    case 'services': { const l = b.serviceIds ? s.products.filter((p) => b.serviceIds!.includes(p.id)) : s.products.filter((p) => p.kind !== 'product').slice(0, 9); return ['<section class="services">', ...h, '  <ul>', ...l.map((p) => `    <li><b>${esc(p.name)}</b>${b.prices === false ? '' : ` <span>${p.price ? money(p.price) : 'Price on request'}</span>`}</li>`), '  </ul>', '</section>']; }
    case 'photo': return b.src ? ['<section>', `  <img src="picture.jpg" alt="${esc(b.title)}">`, '</section>'] : [];
    case 'reviews': return ['<section class="reviews">', ...h, ...s.reviews.filter((r) => r.rating >= 4 && r.text).slice(0, 3).map((r) => `  <blockquote>${esc(r.text)}<cite>${esc(r.author)}</cite></blockquote>`), '</section>'];
    case 'hours': return ['<section>', ...h, '  <dl>', ...['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d, i) => { const x = s.account.hours[i]; return `    <dt>${d}</dt><dd>${x ? `${clock(x[0])} to ${clock(x[1])}` : 'Closed'}</dd>`; }), '  </dl>', '</section>'];
    case 'form': { const f = b.fields ?? s.forms.find((x) => x.id === b.formId)?.fields ?? []; return ['<section id="form">', ...h, '  <form method="post">', ...f.flatMap(field), '    <button type="submit">Send</button>', '  </form>', '</section>']; }
    case 'booking': return ['<section id="booking">', ...h, `  <div data-calendar="${esc(s.calendars[0]?.name ?? 'Calendar')}"></div>`, '</section>'];
    case 'button': return btn.length ? ['<section>', ...btn, '</section>'] : [];
    case 'foot': return ['<footer>', `  <b>${esc(s.account.name)}</b>`, `  <span>${esc(`${s.account.street}, ${s.account.town}, ${s.account.state} ${s.account.zip}`)}</span>`, `  <a href="tel:${s.account.phone.replace(/[^\d+]/g, '')}">${s.account.phone}</a>`, '</footer>'];
    default: return ['<section>', ...h, ...(b.text ? [`  <p>${esc(b.text)}</p>`] : []), '</section>'];
  }
}
export function codeOf(page: SitePage, s: StoreState): string {
  const ink = page.dark ? '#f5f5f6' : '#101828', back = page.dark ? '#0f1117' : '#ffffff';
  return ['<!doctype html>', '<html lang="en">', '<head>', '  <meta charset="utf-8">', '  <meta name="viewport" content="width=device-width, initial-scale=1">', `  <title>${esc(page.name)} | ${esc(s.account.name)}</title>`, '  <style>', `    body { margin: 0; font: 16px/1.6 system-ui, sans-serif; color: ${ink}; background: ${back}; }`, '    section { max-width: 860px; margin: 0 auto; padding: 48px 24px; }', `    .top { max-width: none; text-align: center; color: #fff; background: ${page.color}; }`, '    .price { font-size: 42px; font-weight: 800; }', `    .button, button { display: inline-block; padding: 12px 24px; border: 0; border-radius: 8px; font-weight: 600; color: #fff; background: ${page.color}; }`, '  </style>', '</head>', '<body>', ...page.blocks.flatMap((b) => part(b, page, s)).map((l) => `  ${l}`), '</body>', '</html>'].join('\n');
}
export function CodeOf({ page }: { page: SitePage }) {
  const s = useStore(), code = useMemo(() => codeOf(page, s), [page, s.products, s.reviews, s.forms, s.account]), [done, setDone] = useState(false), take = () => { void navigator.clipboard?.writeText(code).catch(() => undefined); setDone(true); window.setTimeout(() => setDone(false), 1600); }; // eslint-disable-line react-hooks/exhaustive-deps
  return <div data-tour="studio.codeOf" className="flex min-h-0 flex-1 flex-col bg-[#0c0e12]"><div className="flex items-center gap-3 border-b border-[#22262f] px-4 py-2 text-13"><span className="min-w-0 flex-1 text-[#94979c]">index.html, {code.split('\n').length} lines. It changes with the page.</span><button type="button" onClick={take} data-tour="studio.copyCode" className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#2b2f3a] px-3 font-semibold text-white hover:bg-[#373a41]">{done ? <Check size={14} /> : <Copy size={14} />}{done ? 'Copied' : 'Copy the code'}</button></div>
    <ol className="min-h-0 flex-1 overflow-auto py-3 font-mono text-13 leading-6">{code.split('\n').map((l, i) => <li key={i} className="flex"><span aria-hidden className="w-12 shrink-0 select-none pr-4 text-right text-[#535862]">{i + 1}</span><code className={cx('whitespace-pre pr-6', /^\s*<\/?[a-z!]/.test(l) ? 'text-[#b2ddff]' : 'text-[#cecfd2]')}>{l}</code></li>)}</ol></div>;
}
