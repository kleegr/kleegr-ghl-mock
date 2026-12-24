/// <reference types="vite/client" />
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { generateDemoData } from '@/data/seed';
import { Brain } from './brain';
import { collect } from './commands';
import { LiveLine, type Line } from './line';
import { Panel } from './panel';
import { Server, think } from './server';
import { Talk } from './talk';
import { near } from './trades';
import { tidy } from './tidy';

/* The one place where the assistant touches the app: <Assistant /> inside the router, once. It only shows on the devices that may talk; everybody else sees the demo without it. */
let panel: Panel | null = null, asked = false;
/** A test puts its own line and brain in here before the page starts. */
interface Stand { line: Line; think: typeof Brain.think; log?: (what: string, data?: unknown) => void }
export function Assistant() {
  const go = useNavigate(), at = useLocation(), path = useRef('/'), nav = useRef(go);
  path.current = at.pathname; nav.current = go;
  useEffect(() => {
    if (asked) return; asked = true; const stand = import.meta.env.VITE_STAND ? (window as unknown as { klStand?: Stand }).klStand : undefined;
    void (stand ? Promise.resolve(true) : Server.look()).then((may) => {
      if (!may || panel) return; Brain.think = stand ? stand.think : think;
      const talk = new Talk(
        { store: useStore.getState, patch: (p) => useStore.setState(p), go: (p) => nav.current(p), path: () => path.current, root: () => document.getElementById('root') || document.body },
        collect(import.meta.glob('../modules/*/commands.ts', { eager: true })), stand ? stand.line : new LiveLine(),
        { trade: near, log: stand?.log || ((w, d) => { (window as unknown as { klLog?: unknown[] }).klLog?.push([Math.round(performance.now()), w, d]); }), fresh: () => useStore.setState((s) => { const f = generateDemoData(); return { ...f, ...tidy({ ...s, ...f }), demoRevision: s.demoRevision + 1, sidebarCollapsed: true, searchOpen: false, dialerOpen: false, toasts: [] }; }) },
      );
      panel = new Panel(talk, { onOpen: (open) => useStore.setState({ sidebarCollapsed: open }) }); useStore.setState(tidy(useStore.getState())); Object.assign(window, { klTalk: talk }); if (stand) Object.assign(window, { klStore: useStore });
    });
  }, []);
  return null;
}
