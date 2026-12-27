/**
 * He says everything at once into WhatsApp, and he SEES it come apart (said.ts): the voice note's words lift off, one line for each thing, and as soon as his assistant has done one, it
 * flies to where it stands now, into the calendar, to the customer, onto somebody's list. Nobody calls it, it watches his chat with Ask AI. `klPower.on = false` and nothing of it happens.
 */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { SYS } from '@/frame/parts';
import { useStore } from '@/store/useStore';
import type { ID, WaNote } from '@/types';
import { air as sky } from './air';
import { menuOf, pieces } from './said';
import { flies, lit, quiet, rangeOf, size, sleep, spot, type Down } from './fly';
import { power } from './on';
import './power.css';

const S = useStore.getState, chat = () => document.querySelector<HTMLElement>('[data-shell] [data-tour="whatsapp.ai"]');
/** The row in the menu, or the line of that customer in the list beside the chat, when it went to him on WhatsApp. */
function placeOf(n: WaNote): Down | undefined {
  const who = n.go?.path === '/whatsapp' ? S().conversations.find((c) => c.contactId === n.deed?.to[0] && !c.group)?.id : undefined, name = menuOf(n.go?.path), line = who && document.querySelector<HTMLElement>(`[data-shell] main [data-id="${CSS.escape(who)}"]`), seen = (e?: HTMLElement | null) => { const r = e?.getBoundingClientRect(); return !!r && r.width > 8 && r.top >= 0 && r.bottom <= SYS.H; };
  const e = line && seen(line) ? line : [...document.querySelectorAll<HTMLElement>('[data-shell] [data-tour="sidebar.nav"] button')].find((b) => b.textContent?.trim().replace(/Beta$|New$/, '').trim() === name && seen(b)); return e ? { e, r: () => spot(e.getBoundingClientRect()) } : undefined;
}

export function Breath() {
  const air = useRef<HTMLDivElement>(null), { pathname } = useLocation(), here = useRef(pathname); here.current = pathname;
  useEffect(() => {
    let seen: ID | undefined = S().waNotes[S().waNotes.length - 1]?.id, visitor = S().visitor;
    return useStore.subscribe((s, was) => {
      if (s.waNotes === was.waNotes) return; const n = s.waNotes[s.waNotes.length - 1]; if (s.visitor !== visitor) { visitor = s.visitor; seen = n?.id; return; } if (!n || n.id === seen) return; seen = n.id;
      if (power.on && n.me && n.voice && s.waNotes.length === was.waNotes.length + 1) { sky.up++; void apart(n, visitor).catch(() => undefined).then(() => { sky.up--; lit('kl-words', []); }); }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function apart(n: WaNote, visitor: number) {
    const l = pieces(n.body).slice(0, 5); if (l.length < 2 || here.current !== '/whatsapp') return; let line: Element | null = null; for (let i = 0; i < 20 && !line; i++) { line = chat()?.querySelector(`[data-id="${CSS.escape(n.id)}"]`) ?? null; if (!line) await sleep(60); } if (!line) return;
    await sleep(620); const got = l.flatMap((p) => { const r = rangeOf(line!, p, n.body); return r ? [{ p, r }] : []; }), box = chat()?.getBoundingClientRect(); if (got.length < 2 || !box || here.current !== '/whatsapp') return; lit('kl-words', got.map((x) => x.r)); const loud = quiet(() => here.current === '/whatsapp'); await sleep(260);
    /** The answers come in the order he said it: the third answer is the third thing. */
    const answer = (i: number) => new Promise<WaNote | undefined>((done) => {
      const look = () => { if (S().visitor !== visitor || here.current !== '/whatsapp') { end(); return; } const all = S().waNotes, from = all.findIndex((x) => x.id === n.id), a = all.slice(from + 1).filter((x) => !x.me)[i]; if (a) end(a); }, end = (a?: WaNote) => { un(); clearInterval(t); clearTimeout(stop); done(a); }, un = useStore.subscribe(look), t = setInterval(look, 200), stop = setTimeout(() => end(), 14_000); look();
    });
    const k = size() * 2.05, x = (box.left + box.width / 2) * SYS.z, y = (box.top + box.height / 2) * SYS.z - (k * (got.length - 1)) / 2;
    await Promise.all(got.map(({ p, r }, i) => flies(air.current, p.put, spot(r.getBoundingClientRect()), { x, y: y + i * k }, async () => { const a = await answer(i); return a?.deed && a.go ? placeOf(a) : undefined; }, i * 120, (d) => { d?.e.animate?.([{ boxShadow: '0 0 0 3px rgb(140 38 242/.35)', backgroundColor: 'rgb(140 38 242/.18)' }, { boxShadow: '0 0 0 8px rgb(140 38 242/0)', backgroundColor: 'rgb(140 38 242/0)' }], { duration: 1100, easing: 'ease-out' }); }))); loud();
  }
  return <div ref={air} className="pw-air" aria-hidden />;
}
