/**
 * Plays one voice note at a time. What the visitor said himself plays as he said it. A made-up customer has
 * no recording: a voice of the browser reads it when there's a good one, and the words run along either way.
 */
import { create } from 'zustand';

export interface Note { id: string; len: number; words: string; url?: string }
interface Player { id: string | null; on: boolean; pos: number; len: number; speed: number }
export const usePlayer = create<Player>(() => ({ id: null, on: false, pos: 0, len: 0, speed: 1 }));

/** Recordings of this visit, by the id of the message. They're gone with the page. */
export const tapes = new Map<string, string>();
let audio: HTMLAudioElement | null = null, frame = 0, started = 0, from = 0, now: Note | null = null;
const GOOD = [/google us english/i, /natural.*(united states|en-us)/i, /(united states|en-us).*natural/i, /samantha|ava|evan/i];
const voices = () => (typeof speechSynthesis === 'undefined' ? [] : speechSynthesis.getVoices());
/** The browser brings its voices a moment late, so it's asked early. */
export const warm = () => { voices(); };
const best = () => { const l = voices(); for (const g of GOOD) { const v = l.find((x) => g.test(`${x.name} ${x.lang}`)); if (v) return v; } return undefined; };
/** The guide on the screen is quiet while something plays or somebody records. */
export const hush = (on: boolean) => { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('kl-hold', { detail: on })); };

function stop() { cancelAnimationFrame(frame); if (audio) { audio.pause(); audio = null; } if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); }
function run() {
  const p = usePlayer.getState(); if (!p.on || !now) return; const pos = audio ? audio.currentTime : from + ((performance.now() - started) / 1000) * p.speed, end = audio && Number.isFinite(audio.duration) ? audio.duration : p.len;
  if ((audio && audio.ended) || pos >= end) { stop(); hush(false); usePlayer.setState({ on: false, pos: 0 }); now = null; return; }
  usePlayer.setState({ pos, len: end }); frame = requestAnimationFrame(run);
}
export function play(n: Note, at = 0) {
  stop(); now = n; from = at; started = performance.now(); const speed = usePlayer.getState().speed; usePlayer.setState({ id: n.id, on: true, pos: at, len: n.len }); hush(true); const url = n.url ?? tapes.get(n.id);
  if (url && typeof Audio !== 'undefined') { audio = new Audio(url); audio.playbackRate = speed; audio.currentTime = at; void audio.play().catch(() => { audio = null; started = performance.now(); }); }
  else if (!at) { const v = best(); if (v && n.words) { const u = new SpeechSynthesisUtterance(n.words.replace(/\p{Extended_Pictographic}/gu, '')); u.voice = v; u.rate = speed * 1.05; speechSynthesis.speak(u); } }
  frame = requestAnimationFrame(run);
}
export function pause() { const p = usePlayer.getState(); if (!p.on) return; from = p.pos; if (audio) audio.pause(); cancelAnimationFrame(frame); if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); usePlayer.setState({ on: false }); hush(false); }
export function toggle(n: Note) { const p = usePlayer.getState(); if (p.id === n.id && p.on) pause(); else play(n, p.id === n.id && p.pos < p.len - 0.2 ? p.pos : 0); }
export function seek(n: Note, part: number) { const p = usePlayer.getState(); if (p.id === n.id) play(n, Math.max(0, Math.min(0.98, part)) * (p.len || n.len)); }
export function faster() { const p = usePlayer.getState(), speed = p.speed === 1 ? 1.5 : p.speed === 1.5 ? 2 : 1; from = p.pos; started = performance.now(); if (audio) audio.playbackRate = speed; usePlayer.setState({ speed }); }
export function silence() { if (usePlayer.getState().on) pause(); usePlayer.setState({ id: null, pos: 0 }); now = null; }
/** The same waves every time, made out of the id. */
export function bars(id: string, n = 32): number[] { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return Array.from({ length: n }, (_, i) => { h = Math.imul(h ^ (i + 1), 16777619); const r = ((h >>> 8) % 1000) / 1000, swell = 0.55 + 0.45 * Math.sin(i / 2.7 + ((h >>> 20) % 7) / 7); return Math.max(0.08, Math.min(1, r * swell + 0.12)); }); }
