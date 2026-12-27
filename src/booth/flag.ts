/**
 * Is this the screen at the show? "Start the show" on the /check page sets it, "Leave full screen" behind the logo takes it back.
 * It's remembered on this device only. Everything in this folder that locks the screen asks here first, so nobody else ever feels it.
 */
import { create } from 'zustand';

const KEY = 'kl.booth', FINGER = 'kl.finger';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const keep = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* then only until the page is closed */ } };

export const useBooth = create<{ on: boolean; /** the little window for our own people, behind the logo */ door: boolean; /** a finger on this screen looks like a mouse to the computer (some cheap frames do that) */ mouse: boolean }>()(() => ({ on: read(KEY) === '1', door: false, mouse: read(FINGER) === 'mouse' }));
export const booth = () => useBooth.getState().on;

/** The keeper of the files (sw.js) can't read what a page remembers, so it finds a small mark in its own box. */
export const MARKS = 'kleegr-booth', MARK = '/booth';
export const mark = async (on: boolean) => { try { const box = await caches.open(MARKS); if (on) await box.put(MARK, new Response('1')); else await box.delete(MARK); } catch { /* no box in this browser */ } };

export function setBooth(on: boolean): void { keep(KEY, on ? '1' : null); useBooth.setState({ on, door: false }); void mark(on); }
export function setMouse(on: boolean): void { keep(FINGER, on ? 'mouse' : null); useBooth.setState({ mouse: on }); }

/** Was that a finger? With `mouse` everything on this screen is one. */
export const byFinger = (e: { pointerType?: string }) => e.pointerType === 'touch' || e.pointerType === 'pen' || (e.pointerType === 'mouse' && useBooth.getState().mouse);

/** May the files be kept here (saved.ts)? Not in the page build, not while it's being built, not on a visitor's own phone (/my), not inside another page, and never on Kleegr's own website: there it would take the whole site. */
export const mayKeep = (at: { hostname: string; pathname: string } = location, alone = window.top === window.self) =>
  !import.meta.env.VITE_PAGE && !import.meta.env.DEV && alone && !/^\/my\b/.test(at.pathname) && !/^(www\.)?kleegr\.com$/i.test(at.hostname) && typeof navigator !== 'undefined' && !!navigator.serviceWorker && typeof caches !== 'undefined';
