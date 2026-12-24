import { useEffect, useRef, useState } from 'react';
import { MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent, type DragMoveEvent, type DragStartEvent } from '@dnd-kit/core';
import type { ID } from '@/types';
import { at } from '@/data/hours';
import type { FieldData } from '../useField';

/** One worker's stretch of a day on the board. It carries its own size in minutes, so a drop needs no counting in points. */
export interface LaneData { day: number; userId: ID | null; from: number; to: number; flow: 'x' | 'y' }
export interface What { kind: 'visit' | 'job'; id: ID; minutes: number }
export interface Target { lane: string; day: number; userId: ID | null; start: number }
const lay = (e: Event | null) => { const t = (e as TouchEvent)?.touches?.[0] ?? (e as TouchEvent)?.changedTouches?.[0] ?? (e as MouseEvent); return t ? { x: t.clientX, y: t.clientY } : null; };

/** Drags visits and jobs over the lanes, by mouse and by finger (hold for a moment). Says at every quarter hour where it would land. */
export function useDrag(d: FieldData, drop: (what: What, to: Target) => void) {
  const [what, setWhat] = useState<What | null>(null), [target, setTarget] = useState<Target | null>(null);
  const finger = useRef({ x: 0, y: 0 }), grab = useRef(0), last = useRef<Target | null>(null);
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }));
  useEffect(() => {
    const see = (e: Event) => { const p = lay(e); if (p) finger.current = p; };
    for (const n of ['mousedown', 'mousemove', 'touchstart', 'touchmove']) window.addEventListener(n, see, { capture: true, passive: true });
    return () => { for (const n of ['mousedown', 'mousemove', 'touchstart', 'touchmove']) window.removeEventListener(n, see, { capture: true }); };
  }, []);
  const put = (t: Target | null) => { const l = last.current; if (l?.lane === t?.lane && l?.start === t?.start) return; last.current = t; setTarget(t); };
  const stop = () => { setWhat(null); last.current = null; setTarget(null); };
  return {
    sensors, what, target,
    onDragStart: ({ active, activatorEvent }: DragStartEvent) => {
      const w = active.data.current as What, p = lay(activatorEvent) ?? finger.current, r = document.querySelector(`[data-block="${active.id}"]`)?.getBoundingClientRect(), week = document.querySelector('[data-flow="y"]');
      grab.current = r ? Math.max(0, Math.min(1, week ? (p.y - r.top) / r.height : (p.x - r.left) / r.width)) * w.minutes : 0; setWhat(w);
    },
    onDragMove: ({ over, active }: DragMoveEvent) => {
      const lane = over?.data.current as LaneData | undefined, w = active.data.current as What, r = over && document.querySelector(`[data-lane="${over.id}"]`)?.getBoundingClientRect(); if (!lane || !r) return put(null);
      const part = lane.flow === 'x' ? (finger.current.x - r.left) / r.width : (finger.current.y - r.top) / r.height, open = d.account.hours[new Date(lane.day).getDay()] ?? [lane.from, lane.to];
      const m = Math.round((lane.from + part * (lane.to - lane.from) - grab.current) / 15) * 15; put({ lane: String(over.id), day: lane.day, userId: lane.userId, start: at(lane.day, Math.max(open[0], Math.min(Math.max(open[0], open[1] - w.minutes), m))) });
    },
    onDragEnd: ({ active }: DragEndEvent) => { const t = last.current, w = active.data.current as What; stop(); if (t) drop(w, t); },
    onDragCancel: stop,
  };
}
