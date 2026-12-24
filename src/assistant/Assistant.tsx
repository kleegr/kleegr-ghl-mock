/// <reference types="vite/client" />
import { Ear } from './ear';
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { Brain } from './brain';
import { collect } from './commands';
import { hangIn } from './calls';
import { LiveLine, type Line } from './line';
import { Panel } from './panel';
import { Server, think } from './server';
import { Talk } from './talk';
import { Show, useShow } from '@/show/player';
import { near } from './trades';
import { askHead, Hands, plainSay } from './ask/head';
import { waBrain } from '@/modules/whatsapp/app/brain';

/* The one place where the assistant touches the app: <Assistant /> inside the router, once. It only shows on the devices that may talk; everybody else sees the demo without it. */
let panel: Panel | null = null, asked = false;
/** The scene that was playing when he touched the screen or said something. */
const played = { at: -1e9, what: '' }; useShow.subscribe((s, was) => { if (was.mode === 'plays' && s.mode !== 'plays') { played.at = performance.now(); played.what = was.title; } });
/** A test puts its own line and brain in here before the page starts. */
interface Stand { line: Line; phone?: Line; think: typeof Brain.think; log?: (what: string, data?: unknown) => void }
export function Assistant() {
  const go = useNavigate(), at = useLocation(), path = useRef('/'), nav = useRef(go);
  path.current = at.pathname; nav.current = go;
  useEffect(() => {
    if (asked) return; asked = true; const stand = import.meta.env.VITE_STAND ? (window as unknown as { klStand?: Stand }).klStand : undefined;
    void (stand ? Promise.resolve(true) : Server.look()).then((may) => {
      if (!may || panel) return; Brain.think = stand ? stand.think : think; Brain.writes = true;
      const talk = new Talk(
        { store: useStore.getState, patch: (p) => useStore.setState(p), go: (p) => nav.current(p), path: () => path.current, root: () => document.getElementById('root') || document.body },
        collect(import.meta.glob(['../modules/*/commands.ts', '../people/commands.ts', '../parts/commands.ts', '../data/industries/commands.ts'], { eager: true })), stand ? stand.line : new LiveLine(),
        { trade: near, seen: () => (performance.now() - played.at < 9000 ? played.what : ''), log: stand?.log || ((w, d) => { (window as unknown as { klLog?: unknown[] }).klLog?.push([Math.round(performance.now()), w, d]); }), fresh: () => { useStore.getState().resetDemo(); useStore.setState({ sidebarCollapsed: true, searchOpen: false, dialerOpen: false, toasts: [] }); } },
      );
      Hands.commands = () => [...talk.work.commands.values()]; Hands.run = (name, args) => talk.work.run(name, args, new AbortController().signal);
      waBrain.use(async (w) => { try { const x = await askHead(w, { before: [] }); return { say: [`*${plainSay(x)}*`, ...x.points.map((p) => `• ${p}`)].join('\n'), go: x.table?.path ? { path: x.table.path } : undefined }; } catch { return null; } });
      Ear.voice = () => { if (Ear.mic?.wake && talk.get().state === 'rest' && !talk.get().call && !document.getElementById('kl-team')) void talk.start(); }; void Ear.stay();
      addEventListener('kl-close', (e) => { const d = (e as CustomEvent<{ ok?: boolean; what?: string }>).detail; if (d?.what) talk.news(`${d.ok ? '' : 'It did NOT go out. '}${d.what}`, true); });
      addEventListener('kl-hold', (e) => talk.still(!!(e as CustomEvent).detail));
      hangIn(talk, useStore.getState, stand?.phone); Show.hear(talk); panel = new Panel(talk, { onOpen: (open) => useStore.setState({ sidebarCollapsed: open }) }); Object.assign(window, { klTalk: talk, klHear: Ear }); if (stand) Object.assign(window, { klStore: useStore });
    });
  }, []);
  return null;
}
