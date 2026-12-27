/** What it understood out of what he said, in as few words as it takes: "Construction", "40 people", "14 projects". While only the line is there they stand over its head; with Kleegr there each new one comes for a moment and goes down into his line. */
import { useEffect, useRef, useState } from 'react';

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1), many = (v: string, one: string, all: string) => (/^\d[\d,]*$/.test(v) ? `${v} ${v === '1' ? one : all}` : v), short = (t: string, n: number) => (t.length <= n ? t : `${t.slice(0, n).replace(/\s+\S*$/, '')}\u2026`);
/** One thing he told, as it stands on the glass. '' = nothing to show. */
export function wordsOf(key: string, value: string): string {
  const v = value.trim(); if (!v || /^(?:asked|hurry|ends|way)$/.test(key)) return '';
  if (key === 'team') return /^(?:just me|only me|me|alone|1|one)$/i.test(v) ? 'Just you' : many(v, 'person', 'people'); if (key === 'places' || key === 'locations') return many(v, 'place', 'places'); if (key === 'projects' || key === 'jobs') return many(v, 'project', 'projects');
  if (key === 'hurts') { const l = v.split(' / ').filter(Boolean).at(-1) ?? ''; return l ? `\u201c${short(cap(l), 44)}\u201d` : ''; } if (key === 'uses') return `Now: ${short(v, 24)}`; return v.length > 60 ? '' : cap(short(v, 28));
}
const ORDER = ['name', 'does', 'team', 'places', 'projects', 'reach', 'uses', 'hurts'], at = (k: string) => { const i = ORDER.indexOf(k); return i < 0 ? 50 : i; };
export interface Fact { key: string; text: string }
export const factsOf = (knows: Record<string, string>): Fact[] => Object.entries(knows).map(([key, v]) => ({ key, text: wordsOf(key, v) })).filter((f) => f.text).sort((a, b) => at(a.key) - at(b.key)).filter((f, i, l) => l.findIndex((x) => x.text.toLowerCase() === f.text.toLowerCase()) === i);
const STAYS = 2800;
/** `all`: every one of them stands there. Else only the new ones, for a moment. */
export function Heard({ knows, all, top, high, font, left }: { knows: Record<string, string>; all: boolean; top: number; high: number; font: number; /** Where his line begins: there they go. */ left: number }) {
  const l = factsOf(knows), key = JSON.stringify(l), was = useRef<string[]>(l.map((f) => f.key + f.text)), [fresh, set] = useState<Fact[]>([]);
  useEffect(() => { const now = l.filter((f) => !was.current.includes(f.key + f.text)).slice(0, 3); was.current = l.map((f) => f.key + f.text); if (!now.length) return; set(now); const t = setTimeout(() => set([]), STAYS); return () => clearTimeout(t); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const show = all ? l.slice(0, 5) : fresh; if (!show.length) return null;
  return <div className="v3-heard" data-goes={all ? undefined : ''} style={{ top, height: high, fontSize: font, '--v3-x': `${left - 540}px` } as React.CSSProperties}>{show.map((f, i) => <span key={f.key + f.text} data-long={f.text.length > 30 || undefined} style={{ animationDelay: `${i * 0.12}s` }}>{f.text}</span>)}</div>;
}
