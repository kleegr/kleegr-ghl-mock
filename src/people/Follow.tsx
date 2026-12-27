/**
 * He plays his own customer and talks with his phone AI, and beside it his own system does what she says: his card comes on
 * the board, the two hours she offers light up in the calendar, the one he takes fills, and the card goes on. As soon as he
 * goes somewhere himself, the pages stay where he is.
 */
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { useCall } from './call';
import { light, useLit } from './lit';
import { useCanvas } from '@/canvas/state';

export function Follow() {
  const go = useNavigate(), { pathname } = useLocation(), call = useCall((s) => s.call), special = !!useIndustry()?.special, put = useRef(''), left = useRef(''), t = useRef<ReturnType<typeof setTimeout>[]>([]);
  const n = call?.guest && call.by === 'ai' ? call.desk : undefined, id = n ? call!.id : '';
  const at = !n ? '' : call!.booked ? `in ${call!.booked}` : n.offers.length && !n.answered ? `hours ${n.offers.join()}` : n.ask ? 'ask' : n.wrote ? `row ${n.wrote.list}` : n.card ? 'card' : '';
  // he pressed something else: from here on it's his
  useEffect(() => { if (id && put.current && pathname !== put.current) left.current = id; }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { put.current = ''; return () => { t.current.forEach(clearTimeout); t.current = []; }; }, [id]);
  useEffect(() => {
    if (!at || !n || left.current === id) return; const show = (path: string) => { const c = useCanvas.getState(); if (c.on && !c.whole && !document.documentElement.classList.contains('q')) return; /* on the empty middle the call stays alone, what came of it is the next piece */ put.current = path; go(path); }, later = (ms: number, f: () => void) => { t.current.push(setTimeout(() => { if (left.current !== id) f(); }, ms)); }, card = n.card;
    if (at === 'card') { light({ card }); show('/opportunities'); }
    else if (at.startsWith('hours')) { light({ hours: [...n.offers] }); show('/calendars'); }
    else if (at.startsWith('in')) { const v = useStore.getState().appointments.find((a) => a.contactId === call!.contactId && +new Date(a.startTime) === call!.booked); light({ visit: v?.id }); show('/calendars'); if (card) later(5200, () => { light({ card }); show('/opportunities'); }); }
    else if (at === 'ask') { if (special) show('/special'); }
    else if (n.wrote) { const l = n.wrote; if (l.one === 'Order' && special) show('/special'); else show(`/lists/${l.list}`); useStore.getState().setFocus('row', l.row); }
  }, [at, id]); // eslint-disable-line react-hooks/exhaustive-deps
  // a while after he hung up nothing is lit anymore
  useEffect(() => { if (call) return; const x = setTimeout(() => { if (useLit.getState().card || useLit.getState().visit || useLit.getState().hours.length) light({}); }, 9000); return () => clearTimeout(x); }, [!!call]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
