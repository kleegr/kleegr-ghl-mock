/** The pop-up of a page, the way a visitor gets it: after so many seconds, so far down, on the way out, or from a button. */
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { SitePage } from '@/types';
import { out } from '@/canvas/home';
import { newRow, type Row } from '@/data/bits';
import { useStore } from '@/store/useStore';
import { made } from '../../build/kit';
import { Rows, type Ctx } from '../../build/show';

/** What stands in a new one: two lines and a form. */
export const popStart = (title = 'Before you go', text = 'Leave your number, and we call you back today.'): Row[] => { const s = useStore.getState(); return [newRow(1, [{ ...made('head', s), text: title, size: 28, align: 'center' }, { ...made('text', s), text, align: 'center' }, { ...made('form', s), of: [...s.forms].sort((a, b) => a.fields.length - b.fields.length)[0]?.id }], { pad: 26 })]; };

/** `box`: what scrolls. Comes once for every time the page is opened. `now`: somebody wants to see it, it's there at once. */
export function usePopup(page: SitePage | undefined, box: React.RefObject<HTMLElement>, now = false) {
  const [open, setOpen] = useState(false), done = useRef(false), p = page?.popup, id = page?.id;
  useEffect(() => { done.current = now; setOpen(now && !!p?.rows.length); }, [id, now]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!p?.on || !p.rows.length || p.when === 'button') return; const show = () => { if (!done.current) { done.current = true; setOpen(true); } }, e = box.current;
    if (p.when === 'after') { const t = setTimeout(show, p.n * 1000); return () => clearTimeout(t); }
    if (p.when === 'scroll') { const f = () => { if (e && (e.scrollTop + e.clientHeight) / Math.max(1, e.scrollHeight) >= p.n / 100) show(); }; e?.addEventListener('scroll', f); return () => e?.removeEventListener('scroll', f); }
    const f = (x: MouseEvent) => { if (e && x.clientY <= e.getBoundingClientRect().top + 8) show(); }; e?.addEventListener('mouseleave', f); return () => e?.removeEventListener('mouseleave', f);
  }, [p?.on, p?.when, p?.n, p?.rows.length, id, box]);
  return { open, show: () => setOpen(true), close: () => setOpen(false) };
}
export function PopupBox({ page, c, close }: { page: SitePage; c: Ctx; close: () => void }) {
  const p = page.popup; if (!p) return null;
  return out(<div className="fixed inset-0 z-40 grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Pop-up" data-tour="site.popup"><div className="absolute inset-0 bg-black/50" onClick={close} /><div className="animate-pop relative max-h-[92%] w-full overflow-y-auto rounded-2xl bg-white text-ink shadow-pop" style={{ maxWidth: p.width }}><button type="button" aria-label="Close the pop-up" onClick={close} className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink-gray"><X size={18} /></button><Rows rows={p.rows} c={{ ...c, look: { ...c.look, ink: '#101828', dark: false } }} /></div></div>);
}
