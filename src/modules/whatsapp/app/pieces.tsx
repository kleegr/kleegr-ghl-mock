/** Small pieces of the WhatsApp app, with the sizes and the colors of the real one. */
import { createPortal } from 'react-dom';
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Contact, Message } from '@/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';

/** The picture behind the chat, our own drawing. */
export const CSS = `.wa{font-family:Roboto,"Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;container-type:inline-size;-webkit-tap-highlight-color:transparent}.wa :is(button,input,textarea){font-family:inherit;touch-action:manipulation}.wa-wall{background-color:#efeae2;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cg fill='none' stroke='%23cdbfa8' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round' opacity='.42'%3E%3Ccircle cx='22' cy='24' r='7'/%3E%3Cpath d='M70 14l4 8 9 1-6.5 6 1.6 9-8.1-4.3-8 4.3 1.5-9-6.5-6 9-1z'/%3E%3Cpath d='M118 20c6 0 10 4 10 9s-4 9-10 9h-4l-6 5v-5c-3-1.6-5-5-5-9 0-5 4-9 10-9z'/%3E%3Cpath d='M14 78c8-10 18-10 26 0'/%3E%3Ccircle cx='76' cy='76' r='3'/%3E%3Cpath d='M104 70h22v16h-22zM108 70v-4h14v4'/%3E%3Cpath d='M30 124l10-10 10 10-10 10z'/%3E%3Cpath d='M76 118c0-6 8-6 8 0 0-6 8-6 8 0 0 7-8 12-8 12s-8-5-8-12z'/%3E%3Cpath d='M124 120a10 10 0 1 0 0 20 10 10 0 0 0 0-20M134 114v6l4 3'/%3E%3C/g%3E%3C/svg%3E");background-size:160px 160px}@keyframes wa-dot{0%,60%,100%{transform:none;opacity:.45}30%{transform:translateY(-4px);opacity:1}}.wa-dot{animation:wa-dot 1.2s infinite}@keyframes wa-up{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}.wa-new{animation:wa-up .22s ease-out}@keyframes wa-pop{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}.wa-pop{animation:wa-pop .13s ease-out}@media (hover:none){.wa-hover{display:none!important}}`;

const PATHS = {
  back: 'M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8z',
  clip: 'M16.5 6.5v10.6a4.5 4.5 0 1 1-9 0V5.8a3 3 0 0 1 6 0v10a1.5 1.5 0 0 1-3 0V6.5H9v9.3a3 3 0 0 0 6 0V5.8a4.5 4.5 0 1 0-9 0v11.3a6 6 0 1 0 12 0V6.5z',
  camera: 'M12 9.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6zM9 3 7.2 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10z',
  mic: 'M12 14.5a3.3 3.3 0 0 0 3.3-3.3V5.3a3.3 3.3 0 1 0-6.6 0v5.9a3.3 3.3 0 0 0 3.3 3.3zm5.8-3.3a.9.9 0 1 0-1.8 0 4 4 0 0 1-8 0 .9.9 0 1 0-1.8 0 5.8 5.8 0 0 0 4.9 5.7V20H9.6a.9.9 0 1 0 0 1.8h4.8a.9.9 0 1 0 0-1.8h-1.5v-3.1a5.8 5.8 0 0 0 4.9-5.7z',
  send: 'M3.4 20.4 21 12 3.4 3.6 3.4 10.1 15.5 12 3.4 13.9z',
  trash: 'M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z',
  lock: 'M17 9h-1V7a4 4 0 1 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zm-5 8.2a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zM10 9V7a2 2 0 1 1 4 0v2z',
  down: 'M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z', left: 'M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z',
  doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9zM8 13h8v1.6H8zm0 3.4h8V18H8z',
  image: 'M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5z',
  pin: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z',
  person: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  bolt: 'M7 2v11h3v9l7-12h-4l4-8z', star: 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
  smile: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18.2a8.2 8.2 0 1 1 0-16.4 8.2 8.2 0 0 1 0 16.4zM8.6 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm6.8 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12 17.6c2.4 0 4.4-1.5 5.2-3.6H6.8c.8 2.1 2.8 3.6 5.2 3.6z',
  call: 'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z',
  more: 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  search: 'M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z',
  close: 'M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z',
  reply: 'M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z', forward: 'M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z',
  play: 'M8 5.6v12.8c0 .8.9 1.3 1.6.9l10-6.4c.6-.4.6-1.3 0-1.7l-10-6.4C8.9 4.3 8 4.8 8 5.6z', check: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
} as const;
export type IcoName = keyof typeof PATHS;
export const Ico = ({ d, size = 24, className }: { d: IcoName; size?: number; className?: string }) => <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className={cx('shrink-0', className)}><path d={PATHS[d]} fill="currentColor" /></svg>;

/** A round button with a sign in it, big enough for a finger. */
export function Round({ label, onClick, children, className, ...rest }: { label: string; children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" aria-label={label} title={label} onClick={onClick} className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#54656f] transition-colors hover:bg-black/5 active:bg-black/10', className)} {...rest}>{children}</button>;
}

// ── pictures of people ────────────────────────────────────────────────────
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
/** What people around here have as their picture: a view, a flower, a house. Never a person. */
const VIEWS: [string, React.ReactNode][] = [
  ['linear-gradient(#ffb56b,#ff7e5f 55%,#6a4c93)', <g key="a"><circle cx="24" cy="26" r="7" fill="#fff3c4" /><path d="M0 33c8-4 14 1 22-2s16-4 26 0v17H0z" fill="#3d2c5e" /><path d="M0 40c10-3 18 2 28-1s14-1 20 1v8H0z" fill="#2a1e45" /></g>],
  ['linear-gradient(#9bd4f5,#dff3fc)', <g key="b"><path d="M-2 40 13 16l9 13 7-9 21 20v10H-2z" fill="#6d8ea6" /><path d="m13 16 5 7-4 1-3 4-4-2z" fill="#fff" /><path d="M-2 40c14-5 34-4 52 0v10H-2z" fill="#5d9c59" /></g>],
  ['#f7d9e3', <g key="c" transform="translate(24 25)">{[0, 60, 120, 180, 240, 300].map((r) => <ellipse key={r} cx="0" cy="-9" rx="5.4" ry="8.6" fill="#e05780" transform={`rotate(${r})`} />)}<circle r="4.6" fill="#ffd166" /></g>],
  ['linear-gradient(#8ecae6,#e8f7ff)', <g key="d"><rect x="21.5" y="26" width="5" height="16" fill="#7f5539" /><circle cx="24" cy="19" r="12" fill="#588157" /><circle cx="16" cy="25" r="7.5" fill="#6a994e" /><circle cx="32" cy="25" r="7.5" fill="#4f7942" /><path d="M0 41h48v8H0z" fill="#a7c957" /></g>],
  ['linear-gradient(#cfe8ff,#f5fbff)', <g key="e"><path d="M8 24 24 11l16 13v18H8z" fill="#fff" /><path d="M5 25 24 9l19 16-3 2.6L24 14 8 27.6z" fill="#b5483b" /><rect x="20.5" y="30" width="7" height="12" fill="#7f5539" /><rect x="12" y="27" width="6" height="6" fill="#8ecae6" /><rect x="30" y="27" width="6" height="6" fill="#8ecae6" /><path d="M0 41h48v8H0z" fill="#84a98c" /></g>],
  ['linear-gradient(#023e8a,#0096c7 60%,#90e0ef)', <g key="f"><path d="M0 30c6-3 10-3 16 0s10 3 16 0 10-3 16 0v18H0z" fill="#48cae4" /><path d="M0 36c6-3 10-3 16 0s10 3 16 0 10-3 16 0v14H0z" fill="#caf0f8" /><circle cx="36" cy="12" r="4.5" fill="#fff" opacity=".9" /></g>],
  ['linear-gradient(#22223b,#4a4e69)', <g key="g" fill="#c9ada7"><rect x="4" y="24" width="8" height="24" /><rect x="14" y="16" width="9" height="32" fill="#9a8c98" /><rect x="25" y="21" width="7" height="27" /><rect x="34" y="13" width="10" height="35" fill="#9a8c98" />{[20, 26, 32, 38].map((y) => <g key={y} fill="#ffe8a3"><rect x="16.5" y={y} width="1.8" height="2.4" /><rect x="20" y={y} width="1.8" height="2.4" /><rect x="37" y={y - 3} width="1.8" height="2.4" /><rect x="40.5" y={y - 3} width="1.8" height="2.4" /></g>)}</g>],
  ['linear-gradient(#ffe5b4,#ffb703)', <g key="h"><path d="M0 34c8-9 16-9 24-3s16 5 24-3v20H0z" fill="#e09f3e" /><path d="M0 40c10-6 20-4 28-1s14 1 20-2v11H0z" fill="#bc6c25" /><circle cx="33" cy="15" r="5" fill="#fff8e7" /></g>],
];
/** Round picture: his own when he has one, otherwise the gray person WhatsApp shows. Groups of ours carry the logo. */
export function Face({ who, group, name = '', size = 50, className }: { who?: Pick<Contact, 'id'>; group?: boolean; name?: string; size?: number; className?: string }) {
  const h = hash(who?.id ? `${who.id}pic` : name), view = who && (h >>> 5) % 100 < 64 ? VIEWS[(h >>> 12) % VIEWS.length] : undefined;
  return (
    <span className={cx('relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#dfe5e7]', className)} style={{ width: size, height: size, ...(view ? { background: view[0] } : {}) }} aria-hidden>
      <svg viewBox="0 0 48 48" width={size} height={size}>{view ? view[1] : group ? <g fill="#fff"><circle cx="17" cy="19" r="6.2" /><path d="M5.5 38c.8-6.3 5.5-10 11.5-10s10.7 3.7 11.5 10z" /><circle cx="31.5" cy="17.5" r="5.4" opacity=".85" /><path d="M26 27.6c1.7-.7 3.6-1.1 5.5-1.1 5.3 0 9.4 3.3 10.1 8.9H30.5c-.6-3.2-2.2-5.9-4.5-7.8z" opacity=".85" /></g> : <g fill="#fff"><circle cx="24" cy="18.5" r="8.3" /><path d="M8 44c1-9 7.6-14.6 16-14.6S39 35 40 44z" /></g>}</svg>
    </span>
  );
}
export function LogoFace({ size = 50 }: { size?: number }) { const a = useStore((s) => s.account); return <span className="grid shrink-0 place-items-center rounded-full font-semibold text-white" style={{ width: size, height: size, background: a.color, fontSize: size * 0.34 }} aria-hidden>{a.logoText}</span>; }
/** The assistant's round picture. */
export const AiFace = ({ size = 50 }: { size?: number }) => (
  <span className="grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: 'conic-gradient(from 210deg,#7c3aed,#2563eb,#06b6d4,#7c3aed)' }} aria-hidden>
    <svg viewBox="0 0 24 24" width={size * 0.56} height={size * 0.56}><path d="M12 2.5c.6 4.8 3.2 7.4 8 8-4.8.6-7.4 3.2-8 8-.6-4.8-3.2-7.4-8-8 4.8-.6 7.4-3.2 8-8z" fill="#fff" /><path d="M19 15.5c.3 2 1.3 3 3.2 3.3-1.9.3-2.9 1.3-3.2 3.2-.3-1.9-1.3-2.9-3.2-3.2 1.9-.3 2.9-1.3 3.2-3.3z" fill="#fff" opacity=".85" /></svg>
  </span>
);

// ── ticks, times, colors ──────────────────────────────────────────────────
const ONE = 'M11.07.66a.6.6 0 0 1 .1.84L5.4 8.77a.6.6 0 0 1-.9.05L1.27 5.6a.6.6 0 1 1 .85-.85l2.75 2.75L10.23.76a.6.6 0 0 1 .84-.1z', TWO = `${ONE}m3.9 0a.6.6 0 0 1 .1.84L9.3 8.77a.6.6 0 0 1-.9.05l-.7-.7a.6.6 0 1 1 .85-.85l.22.22L14.13.76a.6.6 0 0 1 .84-.1z`;
export function Ticks({ m, answered }: { m: Pick<Message, 'direction' | 'status'>; /** Something came back after it: then it was read. */ answered?: boolean }) {
  if (m.direction !== 'outbound') return null; const s = answered ? 'read' : m.status ?? 'delivered';
  return <svg viewBox="0 0 16 11" width="16" height="11" className="shrink-0" style={{ color: s === 'read' ? '#53bdeb' : '#8696a0' }} aria-label={s === 'read' ? 'Read' : s === 'sent' ? 'Sent' : 'Delivered'}><path d={s === 'sent' ? ONE : TWO} fill="currentColor" /></svg>;
}
const days = (iso: string) => { const a = new Date(), b = new Date(iso); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.round((+a - +b) / 864e5); };
export const listTime = (iso: string) => { const n = days(iso), d = new Date(iso); return n <= 0 ? d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : n === 1 ? 'Yesterday' : n < 7 ? d.toLocaleDateString('en-US', { weekday: 'long' }) : d.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit' }); };
export const dayLabel = (iso: string) => { const n = days(iso), d = new Date(iso); return n <= 0 ? 'Today' : n === 1 ? 'Yesterday' : n < 7 ? d.toLocaleDateString('en-US', { weekday: 'long' }) : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); };
export const length = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const NAMES = ['#b3548f', '#1f7aec', '#c0632d', '#0f8a6d', '#8057c8', '#b5851c', '#c2455a', '#3f7f3a', '#2e86a8', '#a05a2c'];
/** Everybody of a group has an own color. */
export const nameColor = (name: string, all: string[] = []) => NAMES[(all.includes(name) ? all.indexOf(name) * 3 + (hash(all[0]) >>> 9) : hash(name) >>> 9) % NAMES.length];
export const TAG_COLORS = ['#0f7a52', '#1d6fd1', '#b45309', '#8b3fc7', '#c2255c', '#0b7285', '#5f6b1f', '#a83232'];
export const tagColor = (t: string) => TAG_COLORS[(hash(t) >>> 9) % TAG_COLORS.length];
export const TagChip = ({ t, className }: { t: string; className?: string }) => <span className={cx('max-w-[96px] shrink-0 truncate rounded px-1.5 py-px text-[11px] font-medium leading-4', className)} style={{ color: tagColor(t), background: `${tagColor(t)}1c` }}>{t}</span>;

// ── words ─────────────────────────────────────────────────────────────────
/** One to three faces and nothing else are drawn big. */
export const onlyFaces = (t: string) => { const w = t.trim(); if (w.length > 24 || !/^(?:\p{Extended_Pictographic}[\uFE0F\u{1F3FB}-\u{1F3FF}]*(?:\u200D\p{Extended_Pictographic}\uFE0F?)*\s*){1,3}$/u.test(w)) return 0; return (w.match(/\p{Extended_Pictographic}(?:[\uFE0F\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic})*/gu) ?? []).length; };
/** *bold*, _italic_, ~struck~ and links, as WhatsApp writes them. mark = the words somebody looks for. */
export function Words({ t, mark, line }: { t: string; mark?: string; /** On one line. */ line?: boolean }) {
  const parts = useMemo(() => t.split(/(\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~|https?:\/\/\S+|(?<![\w@.\/-])[\w-]+(?:\.[\w-]+)*\.com(?:\/[\w\/?=&%-]*)?)/g), [t]);
  const lit = (x: string) => { if (!mark?.trim()) return x; const i = x.toLowerCase().indexOf(mark.trim().toLowerCase()); return i < 0 ? x : <>{x.slice(0, i)}<mark className="rounded-sm bg-[#ffe066] text-inherit">{x.slice(i, i + mark.trim().length)}</mark>{x.slice(i + mark.trim().length)}</>; };
  return <span className={line ? undefined : 'whitespace-pre-wrap break-words'}>{parts.map((x, i) => (i % 2 === 0 ? <span key={i}>{lit(x)}</span> : x[0] === '*' ? <strong key={i} className="font-semibold">{lit(x.slice(1, -1))}</strong> : x[0] === '_' ? <em key={i}>{lit(x.slice(1, -1))}</em> : x[0] === '~' ? <s key={i}>{lit(x.slice(1, -1))}</s> : <span key={i} className="text-[#027eb5] underline">{x}</span>))}</span>;
}
export const Tail = ({ mine }: { mine: boolean }) => <svg viewBox="0 0 8 13" width="8" height="13" aria-hidden className={cx('absolute top-0', mine ? '-right-2 text-[#d9fdd3]' : '-left-2 text-white')}><path d={mine ? 'M0 0h6.2c1.6 0 2.3 1.7 1.3 2.9L0 12.6z' : 'M8 0H1.8C.2 0-.5 1.7.5 2.9L8 12.6z'} fill="currentColor" /></svg>;
export const Dots = () => <span className="flex h-5 items-center gap-1" aria-label="Writing">{[0, 1, 2].map((i) => <span key={i} className="wa-dot h-[7px] w-[7px] rounded-full bg-[#8696a0]" style={{ animationDelay: `${i * 0.18}s` }} />)}</span>;

// ── things that lie over the app ──────────────────────────────────────────
const Box = createContext<React.RefObject<HTMLDivElement> | null>(null);
export const AppBox = Box.Provider;
/** Where something stands, counted inside the app, also when the screen is zoomed. */
export function useSpot() { const root = useContext(Box); return (x: number, y: number) => { const e = root?.current; if (!e) return { x, y }; const r = e.getBoundingClientRect(), z = r.width / (e.offsetWidth || r.width || 1) || 1; return { x: (x - r.left) / z, y: (y - r.top) / z }; }; }
export interface Item { label: string; icon?: React.ReactNode; bad?: boolean; line?: boolean; on: () => void }
/** A menu at the finger. It stays inside the app. */
export function Float({ at, onClose, top, items, label, wide }: { at: { x: number; y: number }; onClose: () => void; top?: React.ReactNode; items: Item[]; label: string; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null), spot = useSpot(), app = useContext(Box), [p, setP] = useState<{ left: number; top: number; max?: number } | null>(null);
  // the finger is measured from the corner of the app, the menu lies in a part of it
  useLayoutEffect(() => { const e = ref.current, box = e?.offsetParent as HTMLElement | null; if (!e || !box) return; const r = box.getBoundingClientRect(), o = spot(r.left, r.top), W = box.offsetWidth, H = box.offsetHeight, w = e.offsetWidth, h = e.offsetHeight; setP({ left: Math.max(8, Math.min(at.x - o.x, W - w - 8)), top: Math.max(8, Math.min(at.y - o.y, H - h - 8)), max: H - 16 }); }, [at.x, at.y, items.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  const menu = (
    <div className="absolute inset-0 z-50" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }} onContextMenu={(e) => { e.preventDefault(); onClose(); }}>
      <div ref={ref} style={{ left: p?.left ?? at.x, top: p?.top ?? at.y, visibility: p ? 'visible' : 'hidden', maxHeight: p?.max }} className="wa-pop no-bar absolute flex flex-col gap-1.5 overflow-y-auto">
        {top}
        {items.length > 0 && <div role="menu" aria-label={label} className={cx('overflow-hidden rounded-2xl bg-white py-1.5 shadow-[0_4px_24px_rgba(11,20,26,.24)]', wide ? 'w-[260px]' : 'w-[218px]')}>
          {items.map((x) => <button type="button" role="menuitem" key={x.label} onClick={() => { onClose(); x.on(); }} className={cx('flex h-[42px] w-full items-center gap-3.5 px-4 text-left text-[15px] hover:bg-[#f5f6f6] active:bg-black/5', x.bad ? 'text-[#b80531]' : 'text-[#3b4a54]', x.line && 'mt-1.5 border-t border-black/[.08] pt-1.5')}>{x.icon && <span className="grid w-5 shrink-0 place-items-center">{x.icon}</span>}<span className="truncate">{x.label}</span></button>)}
        </div>}
      </div>
    </div>
  );
  // it lies on the whole app, never inside the small row that opened it
  return app?.current ? createPortal(menu, app.current) : menu;
}
/** A small window in the middle of the app; on a narrow screen it comes from below. */
export function Sheet({ title, onClose, children, foot, tall }: { title: string; onClose: () => void; children: React.ReactNode; foot?: React.ReactNode; tall?: boolean }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/40 md:items-center md:p-6" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-label={title} className={cx('wa-new flex max-h-[92%] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl md:max-w-[440px] md:rounded-2xl', tall && 'h-[86%] md:h-[640px] md:max-h-full')}>
        <div className="flex h-14 shrink-0 items-center gap-2 pl-5 pr-2"><h3 className="min-w-0 flex-1 truncate text-[19px] font-medium text-[#111b21]">{title}</h3><Round label="Close" onClick={onClose}><Ico d="close" /></Round></div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {foot && <div className="shrink-0 border-t border-black/[.06] px-4 py-3">{foot}</div>}
      </div>
    </div>
  );
}
export const GreenButton = ({ className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button type="button" className={cx('inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#1daa61] px-6 text-[15px] font-medium text-white hover:bg-[#188f52] disabled:bg-[#dfe5e7] disabled:text-[#8696a0]', className)} {...p} />;
export const Find = ({ value, onChange, placeholder, auto }: { value: string; onChange: (v: string) => void; placeholder: string; auto?: boolean }) => (
  <label className="flex h-11 items-center gap-3 rounded-full bg-[#f0f2f5] px-4 text-[#667781]"><Ico d="search" size={20} /><input autoFocus={auto} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="min-w-0 flex-1 bg-transparent text-[16px] text-[#111b21] outline-none placeholder:text-[#667781]" />{value && <button type="button" aria-label="Clear" onClick={() => onChange('')} className="grid h-7 w-7 place-items-center rounded-full hover:bg-black/5"><Ico d="close" size={18} /></button>}</label>
);
