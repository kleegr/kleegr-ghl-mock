/** "Upload to templates" of a website or a funnel, and starting a new one out of it: a copy of the page as it was, so changing the page later doesn't change what was kept. */
import { useState } from 'react';
import { FileText, Plus, X } from 'lucide-react';
import type { SitePage } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { say } from '../../office/kit';

export type Ready = Pick<SitePage, 'name' | 'blocks' | 'color' | 'dark'>;
const KEY = 'sites.templates';
export const readyOf = (prefs: { id: string; value: unknown }[]): Ready[] => { try { return JSON.parse(String(prefs.find((p) => p.id === KEY)?.value ?? '[]')) as Ready[]; } catch { return []; } };
const write = (l: Ready[]) => useStore.getState().setPref(KEY, JSON.stringify(l));
/** Kept once more under the same name: the new one stands instead of the old one. */
export function keepReady(p: SitePage): void { const l = readyOf(useStore.getState().prefs); write([{ name: p.name, blocks: p.blocks, color: p.color, dark: p.dark }, ...l.filter((x) => x.name !== p.name)]); }
export const dropReady = (name: string) => write(readyOf(useStore.getState().prefs).filter((x) => x.name !== name));
export const upload = (p: SitePage) => ({ label: 'Upload to templates', run: () => { keepReady(p); say('Uploaded to templates', `"${p.name}" is there when you make a new one.`); } });

/** The button for a new one. With templates of his own it asks first what to start from. */
export function MakeNew({ label, blank, from, tour }: { label: string; blank: () => void; from: (x: Ready) => void; tour?: string }) {
  const l = readyOf(useStore((s) => s.prefs)), [open, setOpen] = useState(false), line = 'flex min-h-[44px] w-full items-center gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-hover';
  return <span className="relative"><Button data-tour={tour} aria-expanded={l.length ? open : undefined} onClick={() => (l.length ? setOpen(!open) : blank())}><Plus size={16} />{label}</Button>
    {open && <><button type="button" aria-label="Close" className="fixed inset-0 z-20 cursor-default" onClick={() => setOpen(false)} /><span role="menu" className="absolute right-0 top-11 z-30 block w-[270px] overflow-hidden rounded-lg border border-line bg-surface py-1 shadow-pop">
      <button type="button" role="menuitem" className={line} onClick={() => { setOpen(false); blank(); }}><Plus size={15} />Start from scratch</button><span className="block border-t border-line px-3 pb-1 pt-2 text-xs font-medium text-ink-gray">My templates</span>
      {l.map((x) => <span key={x.name} className="flex items-center"><button type="button" role="menuitem" className={cx(line, 'min-w-0 flex-1')} onClick={() => { setOpen(false); from(x); }}><FileText size={15} className="shrink-0" /><span className="truncate">{x.name}</span></button><button type="button" aria-label={`Delete the template ${x.name}`} className="grid h-11 w-11 shrink-0 place-items-center text-ink-gray hover:text-ink" onClick={() => dropReady(x.name)}><X size={15} /></button></span>)}
    </span></>}</span>;
}
