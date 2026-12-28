/// <reference types="vite/client" />
import { useWork } from '@/mind/hands';
import { idea } from '@/low/idea';
import { ideaFor } from '@/visit/ideas';
import { shows } from '@/frame/glass';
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
import { framed } from '@/frame/parts';
import { near } from './trades';
import { askHead, Hands, plainSay } from './ask/head';
import { him } from './him';
import { closing } from '@/modules/close';
import { waBrain } from '@/modules/whatsapp/app/brain';
import { watch } from '@/booth/away';
import { booth } from '@/booth/flag';
import { Lines } from '@/visit/lines';
import { Leads } from '@/visit/leads';
import { canvas } from '@/canvas/state';
import { Alone } from '@/frame/alone';
import { Lead } from '@/mind/Lead';
import { MIND } from '@/mind/on';

/* The one place where the assistant touches the app: <Assistant /> inside the router, once. It only shows on the devices that may talk; everybody else sees the demo without it. */
let panel: Panel | null = null, asked = false;
/** The scene that was playing when he touched the screen or said something. */
const played = { at: -1e9, what: '' }; useShow.subscribe((s, was) => { if (was.mode === 'plays' && s.mode !== 'plays') { played.at = performance.now(); played.what = was.title; } });
/** A test puts its own line and brain in here before the page starts. */
interface Stand { /** the character leads the talk, as on the page */ him?: boolean; line: Line; phone?: Line; think: typeof Brain.think; log?: (what: string, data?: unknown) => void; lines?: Parameters<typeof Lines.use>[0] }
/** The demo as a page of its own on the web (kleegr.com/system-demo shows it in a frame): it opens with him, whatever stands behind the address. `#plain` = only Kleegr. */
const WEB = import.meta.env.PROD && !import.meta.env.VITE_PAGE;
export function Assistant() { return MIND ? <Lead /> : <Before />; }
/** The way before the one mind (src/mind): it still comes with `?old` behind the address. */
function Before() {
  const go = useNavigate(), at = useLocation(), path = useRef('/'), nav = useRef(go);
  path.current = at.pathname; nav.current = go;
  useEffect(() => {
    if (asked) return; asked = true; const stand = import.meta.env.VITE_STAND ? (window as unknown as { klStand?: Stand }).klStand : undefined, /** only him on the page: he talks by himself, on every device, and says it when he has no voice (him.ts) */ own = idea === 5 && (!stand || !!stand.him);
    const come = (away: boolean) => {
      if (panel) return; performance.mark?.('kl-voice'); Brain.think = stand ? stand.think : think; Brain.writes = true;
      const talk = new Talk(
        { store: useStore.getState, patch: (p) => useStore.setState(p), go: (p) => nav.current(p), path: () => path.current, root: () => document.getElementById('root') || document.body, before: (name, args) => canvas.before(name, args), shown: shows },
        collect(import.meta.glob(['../modules/*/commands.ts', '../people/commands.ts', '../parts/commands.ts', '../canvas/commands.ts', '../data/industries/commands.ts'], { eager: true })), stand ? stand.line : new LiveLine(),
        { trade: near, there: stand ? undefined : async () => { await Server.look(); return Server.there; }, seen: () => (performance.now() - played.at < 9000 ? played.what : ''), log: stand?.log || ((w, d) => { (window as unknown as { klLog?: unknown[] }).klLog?.push([Math.round(performance.now()), w, d]); }), fresh: () => { Alone.fresh(); useStore.getState().resetDemo(); useStore.setState({ sidebarCollapsed: !framed(), searchOpen: false, dialerOpen: false, toasts: [] }); } },
      );
      useWork(talk.work); // the mind's own hands (src/mind/hands.ts) do their orders through the same door
      // the visit starts blank and leads from there: on the screen at the show always, everywhere else only with #visit behind the address
      const visit = new Leads(talk); talk.lead = visit; talk.work.finger(); visit.log = (w, d) => { stand?.log?.(`visit ${w}`, d); if (!stand) (window as unknown as { klLog?: unknown[] }).klLog?.push([Math.round(performance.now()), `visit ${w}`, d]); }; if (stand) Lines.use(stand.lines); else void Server.lines().then((l) => Lines.use(l)); visit.follows(ideaFor(idea)); Object.assign(window, { klLeads: visit }); if (own) { him.log = (w, d) => { stand?.log?.(`him ${w}`, d); if (!stand) (window as unknown as { klLog?: unknown[] }).klLog?.push([Math.round(performance.now()), `him ${w}`, d]); }; him.demo = () => void closing.open(); } if (/\bvisit\b/.test(location.hash) || booth() || (own && WEB && !/\bplain\b/.test(location.hash))) setTimeout(() => { Show.allow(false); visit.begin(); }, 0);
      Hands.talk = () => talk.memory.turns.filter((t) => t.who !== 'screen' || t.text.startsWith('asked: ')).slice(-8).map((t) => ({ who: t.who === 'he' ? 'he' as const : 'you' as const, text: t.text.slice(0, 500) })); Hands.commands = () => [...talk.work.commands.values()]; Hands.run = (name, args) => talk.work.run(name, args, new AbortController().signal);
      waBrain.use(async (w) => { try { const x = await askHead(w, { before: [] }); return { say: [`*${plainSay(x)}*`, ...x.points.map((p) => `• ${p}`)].join('\n'), go: x.table?.path ? { path: x.table.path } : undefined }; } catch { return null; } });
      Ear.voice = () => { if (Ear.mic?.wake && talk.get().state === 'rest' && !talk.get().call && !document.getElementById('kl-team')) { if (own) him.voice(); else void talk.start(); } }; void Ear.stay();
      addEventListener('kl-close', (e) => { const d = (e as CustomEvent<{ ok?: boolean; what?: string }>).detail; if (visit.on) visit.booked(!!d?.ok); else if (d?.what) talk.news(`${d.ok ? '' : 'It did NOT go out. '}${d.what}`, true); });
      addEventListener('kl-hold', (e) => talk.still(!!(e as CustomEvent).detail));
      hangIn(talk, useStore.getState, stand?.phone); Show.hear(talk); panel = new Panel(talk, { onOpen: (open) => useStore.setState({ sidebarCollapsed: open && !framed() }) }); Object.assign(window, { klTalk: talk, klHear: Ear }); if (stand) Object.assign(window, { klStore: useStore }); performance.mark?.('kl-voice-there'); if (own) him.use(talk); if (away && !own) talk.lost(); if (!own) addEventListener('offline', () => { const v = talk.get(); if (v.state === 'rest' && !v.call && !v.away) talk.lost(v.paused); });
    };
    // nobody answers: one of our own screens has the card all the same, and it says so. On any other device it's asked again, later and later, because it may be one of ours that isn't known yet
    if (stand) come(false); else if (own && (globalThis as { kleegrNoTalk?: boolean }).kleegrNoTalk) return; /* a check of the pages alone (scripts/lib/pressed.mjs) */ else if (own) { come(false); void Server.look(); } else void Server.look().then((may) => { if (may) come(false); else if (!Server.there && Server.ours) come(true); else if (Server.there && /\bvisit\b/.test(location.hash)) come(false); /* a device that isn't let in, on the page for trying (Chaim's tablet, Dec 26): the switches work by hand, and "Talk to me" says plainly that there's no voice here yet instead of staying silent */ else if (!Server.there) watch(async () => { if (await Server.look()) come(false); return Server.there; }, () => undefined).lost(); });
  }, []);
  return null;
}
