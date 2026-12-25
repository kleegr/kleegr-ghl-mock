/**
 * The end: all of Kleegr grows out of the piece that stands there. The real page has been waiting below; its same part goes exactly where the
 * piece stands, the piece melts into it, and the camera goes back until the whole computer screen is there. Then his pieces take their places in
 * the menu, one after the other. Nothing else is in it: the rest sleeps until he asks for it.
 */
import { useEffect } from 'react';
import { BUILD, END, FREE, HIS, WIDE } from '@/frame/parts';
import { real } from '@/frame/eyes';
import { kit, pieces, told } from './list';
import { bare, hisOwn, useCanvas } from './state';
import { Safe } from '@/utils/Safe';
import { css } from './css';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), EASE = 'cubic-bezier(.45,.05,.2,1)';
/** Where the whole screen will stand, in points of the canvas. Without the tall frame the canvas is the page itself. */
function end(cv: HTMLElement) {
  if (!document.documentElement.classList.contains('kl-frame')) return { x: 0, y: 0, z: cv.offsetWidth / HIS.W };
  const y = (l: typeof END) => { let n = 0; for (const p of l) { if (p.part === 'page') return n; n += p.high ?? 0; } return n; }; return { x: FREE, y: y(END) - y(BUILD), z: (WIDE - 2 * FREE) / HIS.W };
}
/** His pages keep quiet: the tool bars and all he never asked about sleep, as long as this is his own Kleegr. */
export function Quiet({ path }: { path: string }) {
  const { kept } = useCanvas(), mine = useCanvas(hisOwn), here = mine ? kept[path] : undefined, p = here && pieces().get(here.name); if (!p || !here) return null;
  const hide = [told(p.hide, here.args), told(p.end?.hide, here.args)].filter(Boolean).join(','), look = { ...p.look, ...p.end?.look };
  return <style>{`${hide ? `[data-shell] main :is(${hide}){display:none!important}` : ''}${css('[data-shell] main', look)}`}</style>;
}
/** The page he opens in his own small Kleegr: just as it stood on the canvas, alive. Behind "More" waits the page with all it has. */
export function useOwnPage(path: string) {
  const kept = useCanvas((s) => s.kept), mine = useCanvas(hisOwn), here = mine ? kept[bare(path)] : undefined, p = here && pieces().get(here.name);
  return p?.draw && !p.end && here ? <div key={here.name} className="cv-own"><Safe name={`own ${here.name}`} small>{p.draw(here.args, kit())}</Safe></div> : null;
}
export function Whole({ done }: { done: (mine: string[]) => void }) {
  useEffect(() => {
    let gone = false; const { stands, mine } = useCanvas.getState(), big = stands.find((s) => s.where === 'big'), piece = big && pieces().get(big.name), all = mine ?? [];
    void (async () => {
      const shell = document.querySelector<HTMLElement>('[data-shell]'), cv = document.querySelector<HTMLElement>('.cv'); if (!shell || !cv) { done(all); return; }
      useCanvas.setState({ mine: [] }); const sel = big && piece ? told(piece.part, big.args, kit()) : undefined; let part: Element | null = null; for (let i = 0; i < 24 && !part; i++) { await wait(50); part = sel ? shell.querySelector(sel) : i > 4 ? shell.querySelector('main') : null; } if (gone) return;
      const to = end(cv), win = big && cv.querySelector<HTMLElement>(`[data-piece="${CSS.escape(big.name)}"]`), k = real.rect(cv).width / cv.offsetWidth, at = (x: number, y: number, z: number) => `translate(${x}px,${y}px) scale(${z})`;
      let from = { x: to.x - 60, y: to.y - 34, z: to.z * 1.12 };
      if (part && win) { shell.style.transformOrigin = '0 0'; shell.style.transform = at(0, 0, 1); part.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const a = real.rect(shell), p = real.rect(part), w = real.rect(win), c = real.rect(cv), z = Math.min(2.6, w.width / Math.max(60, p.width)); from = { x: (w.left + w.width / 2 - c.left) / k - ((p.left + p.width / 2 - a.left) / k) * z, y: (w.top + w.height / 2 - c.top) / k - ((p.top + p.height / 2 - a.top) / k) * z, z }; }
      Object.assign(shell.style, { transformOrigin: '0 0', transform: at(from.x, from.y, from.z), visibility: 'visible', opacity: '0' });
      cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' }); await shell.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, fill: 'forwards' }).finished.catch(() => undefined); if (gone) return;
      await shell.animate([{ transform: at(from.x, from.y, from.z) }, { transform: at(to.x, to.y, to.z) }], { duration: big ? 1500 : 420, easing: EASE, fill: 'forwards' }).finished.catch(() => undefined); if (gone) return;
      for (const path of all) { if (gone) return; useCanvas.setState((s) => ({ mine: [...(s.mine ?? []), path] })); await wait(420); }
      shell.getAnimations().forEach((a) => a.cancel()); shell.removeAttribute('style'); if (!gone) done(all);
    })();
    return () => { gone = true; const shell = document.querySelector<HTMLElement>('[data-shell]'); shell?.getAnimations().forEach((a) => a.cancel()); shell?.removeAttribute('style'); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
