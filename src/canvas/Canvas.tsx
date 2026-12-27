/** The AI's side of the glass: what it brings, and where the camera is. All one sees is the real Kleegr (components/shell/AppShell.tsx). */
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { canvas, nav, useCanvas } from './state';
import { useSystem } from './system';
import { System } from './Over';
import { useForget } from './draw';
import './canvas.css';
import './motion.css';
import './system.css';

/** Who hears his finger on one of the picks (the AI). Until somebody listens, nothing happens. */
export const picked = { on: (_: string) => undefined as void };

export function Canvas() {
  const stands = useCanvas((s) => s.stands), here = useLocation(), go = useNavigate(), path = here.pathname + here.search; nav.go = go; nav.path = () => here.pathname;
  const begun = useRef(false); useEffect(() => { if (!begun.current) { begun.current = true; return; } canvas.went(path); }, [path]); useForget();
  return useSystem() ? <System s={stands.find((s) => s.where === 'big')} /> : null;
}
