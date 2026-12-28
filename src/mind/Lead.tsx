/**
 * Where the one mind touches the app, once, inside the router, in place of the old assistant (assistant/Assistant.tsx). It gives the mind its hands: the commands of all pages, the way to a page, the light, and eyes that read the glass.
 */
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { collect } from '@/assistant/commands';
import { Hand } from '@/assistant/hand';
import { Brain } from '@/assistant/brain';
import { Server, think } from '@/assistant/server';
import { Work } from '@/assistant/work';
import { realPath } from '@/data/real';
import { useAlone } from '@/frame/alone';
import { shows } from '@/frame/glass';
import { useStore } from '@/store/useStore';
import { gate } from './gate';
import { log } from './line';
import { mind, useMind } from './mind';
import { ctxFor, useWork } from './hands';
import { clear, lands, light, see, stands } from './see';
import type { Him, Tool, ToolCtx } from './types';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
let begun = false;
export function Lead() {
  const go = useNavigate(), at = useLocation(), path = useRef('/'), full = useRef('/'), nav = useRef(go); path.current = at.pathname; full.current = at.pathname + at.search; nav.current = go;
  useEffect(() => { log('page', full.current); }, [at.pathname, at.search]);
  useEffect(() => {
    if (begun) return; begun = true; Brain.think = think; Brain.writes = true;
    const work = new Work({ store: useStore.getState, patch: (p) => useStore.setState(p), go: (p) => nav.current(p), path: () => path.current, root: () => document.getElementById('root') || document.body, shown: shows },
      collect(import.meta.glob(['../modules/*/commands.ts', '../people/commands.ts', '../parts/commands.ts', '../canvas/commands.ts', '../data/industries/commands.ts'], { eager: true }))); work.finger(); useWork(work);
    // whoever puts a file into tools/ that gives a tool out has it on the list the model gets
    const tools = Object.values(import.meta.glob<Record<string, unknown>>('./tools/*.ts', { eager: true })).flatMap((m) => Object.values(m)).filter((t): t is Tool => !!t && typeof t === 'object' && 'run' in t && 'parameters' in t);
    const ctx = (signal: AbortSignal, him: Him): ToolCtx => ({
      signal, him, stands, see: () => see(), clear: async () => { await clear(); }, light: async (x) => { const e = await lands(undefined, [x], 700); light(e); return !!e; },
      go: async (p) => { p = realPath(p); if (full.current !== p) { nav.current(p); for (let i = 0; i < 40 && full.current !== p && path.current !== p.split('?')[0]; i++) await wait(16); } await stands(600); },
      /* at once, then the page where it stands with the light on it and nothing over it (hands.ts) */ run: (name, args = {}) => ctxFor(work, signal).run(name, args),
    });
    // a page may change as long as a tool runs, and only then (gate.tsx)
    mind.use({ see: () => see(), fresh: () => useStore.getState().resetDemo(), ctx }, tools.map((t) => ({ ...t, run: async (a: unknown, c: ToolCtx) => { const over = gate.opens(); try { return await t.run(a, c); } finally { over(); } } })));
    // what the rest of the page still asks the old voice for: whether somebody talks, what was said, and that the next one comes
    const get = () => { const m = useMind.getState(); return { state: m.state === 'off' ? 'rest' : { opens: 'thinking', listens: 'listening', thinks: 'thinking', talks: 'talking' }[m.state], call: '', guest: '', heard: m.heard, line: m.says, note: '', asks: [], away: false }; }, times = { get he() { return last.he; }, get you() { return last.you; }, get finger() { return last.finger; }, busy: false }, last = { he: -1e9, you: -1e9, finger: -1e9 }; mind.said((t) => { last[t.who === 'he' ? 'he' : 'you'] = performance.now(); });
    const old = { get, times, next: () => mind.next(), start: () => mind.press(), cut: () => undefined, rest: () => mind.stop(), type: (w: string) => mind.write(w), still: () => undefined, news: (w: string) => mind.note(w), heard: () => undefined, hand: Hand, work, host: { store: useStore.getState, path: () => path.current }, line: { get on() { return mind.line.on; }, get paper() { return !mind.line.hears; }, know: (w: string) => mind.note(w), rule: () => undefined, tell: (w: string) => mind.done(w) }, memory: { get turns() { return mind.visit.talk.map((t) => ({ who: t.who, text: t.text })); } }, subscribe: (f: () => void) => useMind.subscribe(f), lost: () => undefined }; Object.assign(window, { klTalk: old });
    // he presses something in Kleegr himself: it knows what he sees now
    let press: ReturnType<typeof setTimeout> | undefined; addEventListener('click', (e) => { const t = e.target instanceof Element ? e.target : null; if (!t || !(e.isTrusted || gate.his) || !t.closest('[data-shell],[role=dialog]') || t.closest('#kl-mind')) return; const b = t.closest<HTMLElement>('button,a,[role=button],[role=tab],[data-id],tr,li') ?? (t as HTMLElement), w = (b.getAttribute('aria-label') || b.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80); last.finger = performance.now(); log('finger', w); clearTimeout(press); press = setTimeout(() => void stands(900).then(() => mind.finger(w || 'something')), 250); }, true);
    addEventListener('kl-close', (e) => { const d = (e as CustomEvent<{ ok?: boolean; what?: string }>).detail; if (d?.what) mind.done(`${d.ok ? '' : 'It did NOT go out. '}${d.what}`); });
    let was = useAlone.getState().mode; useAlone.subscribe((s) => { if (s.mode === 'empty' && was !== 'empty' && was !== 'off') mind.next(); was = s.mode; });
    void Server.look().then((ok) => { log('mind may', ok); if (!ok) useMind.setState({ why: Server.count?.why ?? 'device' }); }); Object.assign(window, { klWork: work, klGate: gate }); performance.mark?.('kl-voice-there');
  }, []);
  return null;
}
