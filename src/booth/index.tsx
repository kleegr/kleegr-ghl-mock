/** What the show day needs, in one place. `boot` runs once in main.tsx, `Door` stands around the app, `Booth` inside of it. */
import { useSyncExternalStore, type ReactNode } from 'react';
import { Check } from './Check';
import { setBooth, useBooth } from './flag';
import { feels } from '@/frame/felt';
import { watchPace } from '@/frame/pace';
import { listenForApp } from './device';
import { staysFresh } from './fresh';
import { badKey, lock } from './lock';
import { keepFiles } from './saved';
import { Typing } from './Typing';
import { WayOut } from './WayOut';
import './booth.css';

/** /check stands alone: nothing of the demo runs behind it until "Start the show". */
const CHECK = /^\/check\/?$/;
let check = typeof window !== 'undefined' && CHECK.test((import.meta.env.VITE_PAGE ? ((window as { kleegrStart?: string }).kleegrStart ?? (/[?&]check\b/.test(location.search) ? '/check' : '')) /* the page build: ?check behind its address */ : typeof location === 'undefined' ? '' : location.pathname) ?? '');
const ears = new Set<() => void>(), hear = (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; };
const home = () => { if (import.meta.env.VITE_PAGE) { (window as { kleegrStart?: string }).kleegrStart = '/'; if (/[?&]check\b/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash); /* opened again, it goes right to the demo */ } else history.replaceState(null, '', '/'); };
const into = () => { check = false; ears.forEach((f) => f()); };

export function Door({ children }: { children: ReactNode }) { const at = useSyncExternalStore(hear, () => check, () => check); return at ? <Check home={home} into={into} /> : <>{children}</>; }
export const Booth = () => <><Typing /><WayOut /></>;
/** Opened from the home screen of the Android screen (app.webmanifest) or by the file on the laptop (show-computer/Kleegr.cmd): it's the screen at the show, whatever was pressed before. The address is clean again right away. */
export function byFile(at: Pick<Location, 'search' | 'pathname' | 'hash'> = location): boolean { if (!new URLSearchParams(at.search).has('booth')) return false; setBooth(true); history.replaceState(null, '', at.pathname + at.hash); return true; }
export function boot(): void { if (!import.meta.env.VITE_PAGE) { byFile(); listenForApp(); staysFresh(); } lock(); keepFiles(); watchPace(); feels(); }
// The page build is the one we look at and try: kleegrBooth(true) makes it the screen at the show, kleegrStart = '/check' opens the page for the morning.
if (import.meta.env.VITE_PAGE && typeof window !== 'undefined') Object.assign(window, { kleegrBooth: setBooth, kleegrDoor: useBooth, kleegrLock: { lock, badKey, byFile } });
