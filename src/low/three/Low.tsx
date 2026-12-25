/**
 * YOUR DESK, idea C for the space under the desktop (demo-system/FOUR.md). Chaim, Dec 25, 3:36 PM, after he came as an electrician: "He started to ask me questions... It was very
 * complicated for me." 3:37 PM: "Remove the progress... Don't box in the user." So nothing is asked and nothing is counted: under Kleegr lies his desk as it is today, four papers and
 * no more. He touches one, it flies into the real Kleegr, and there it's a real thing. The WhatsApp in front goes the whole way: answered, somebody has it, the customer knows, and their
 * own page stands there. Any of them, in any order, or none.
 *   nobody there   the WhatsApp goes up by itself, then the rest, one trade after the other. Whoever walks up finds a full desk: what flew up while nobody was there lies there again
 *   he's there     his trade by the button at the foot, "My business" until he picked one. After the first story one quiet button: the rest too. And when nothing waits, a note of his own
 *   the voice      the papers stay where they are. "Take the missed call", "all of it": klDesk
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ArrowUp, ChevronUp, MessageCircle, Pencil, PhoneMissed } from 'lucide-react';
import type { Talk } from '@/assistant/talk';
import { Hand } from '@/assistant/hand';
import { useAlone } from '@/frame/alone';
import { real } from '@/frame/eyes';
import { useFrame } from '@/frame/parts';
import { small } from '@/frame/pen';
import { dropCall } from '@/people/call';
import { useLive } from '@/people/live';
import { useStore } from '@/store/useStore';
import { business, byPress, demo, fits, Note, page, say, Space, templates, useBall, useHears, useSpace, useVoice } from '../shared';
import { deskOf, finishTalk, hisOwn, keyNow, nameOf, outcome, play, type Look, type Paper } from './desk';
import './three.css';

const talk = () => (window as unknown as { klTalk?: Talk }).klTalk, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The trades that take turns while nobody is there: the ones that come to this show most. */
const TURNS = ['electricians', 'mortgage', 'home-services', 'property-management', 'insurance', 'construction', 'medical-dental', 'retail'];
const TILT: Record<Look, number> = { chat: -1.1, call: -2, note: 1.6, bill: -1.4 }, REST: Look[] = ['call', 'bill', 'note'];
/** Our big words begin small, as on his site. What Kleegr wrote to somebody stays as it wrote it. */
const write = (x: string) => (x.startsWith('\u201c') || x.includes('Kleegr') ? x : small(x)), long = (x: string) => (x.length > 40 ? 'very' : x.length > 26 ? '' : undefined);
let round = 0;

/** From the desk into Kleegr: up over the glass, a moment above the page while it opens, and then into the place where the thing stands now. */
async function flies(e: HTMLElement, lands: Promise<unknown>): Promise<void> {
  const shell = document.querySelector('[data-shell]'), main = shell?.querySelector('main') ?? shell; if (!main || typeof e.animate !== 'function') return;
  const from = e.getBoundingClientRect(), k = from.width / e.offsetWidth || 1, to = (r: DOMRect) => [(r.left + r.width / 2 - from.left - from.width / 2) / k, (r.top + r.height / 2 - from.top - from.height / 2) / k], [x, y] = to(real.rect(main)), at = (dx: number, dy: number, z: number) => `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${z})`, was = e.style.transform || 'none', keep = { fill: 'forwards' as const };
  if (calm()) { await e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, ...keep }).finished; return; }
  await e.animate([{ transform: was }, { transform: at(x * 0.12, y * 0.2, 1.1), offset: 0.25 }, { transform: at(x, y, 0.92) }], { duration: 640, easing: 'cubic-bezier(.45,.05,.3,1)', ...keep }).finished; await Promise.race([lands, wait(6000)]);
  const p = talk()?.work.last?.point, id = typeof p === 'object' && p && 'id' in p ? String(p.id) : '', row = id ? [...(shell?.querySelectorAll(`main [data-id="${CSS.escape(id)}"]`) ?? [])].find((r) => real.rect(r).width > 6) : undefined, [u, v] = row ? to(real.rect(row)) : [x, y];
  await e.animate([{ transform: at(x, y, 0.92), opacity: 1 }, { transform: at(u, v, 0.14), opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.5,0,.8,.5)', ...keep }).finished;
}

export function Low() {
  const hears = useHears(useVoice()), room = useSpace(), signs = useFrame((s) => s.signs), kit = useStore((s) => s.plan.kit ?? ''), visitor = useStore((s) => s.visitor), rev = useStore((s) => s.demoRevision), mode = useAlone((s) => s.mode), empty = mode === 'empty';
  const [off, setOff] = useState<string[]>([]), [own, setOwn] = useState<Paper[]>([]), [says, setSays] = useState(''), /** Whose turn it is, beside the ball, while what happens stands big where the paper lay. */ [title, setTitle] = useState(''), /** A moment longer than the paper is on its way. */ [told, setTold] = useState(false), [open, setOpen] = useState(false), [writes, setWrites] = useState<'' | 'note' | 'trade'>(''), /** Papers on their way: until the last one has landed nothing new is offered. */ [flying, setFlying] = useState(0), /** He picked it, or said it: only then his business has a name down there. */ [mine_, setMine] = useState(false);
  const ctl = useRef<AbortController>(), /** Another business, or another visitor: what was on its way belongs to nobody. */ life = useRef(0), waits = useRef(0), hurry = useRef<() => void>(() => undefined), line_ = useRef<Promise<void>>(Promise.resolve()), desk = useRef<HTMLDivElement>(null), /** When his finger was last in the Kleegr above: then no page opens under it by itself. */ above = useRef(0), turn = useRef(0), /** What flew up while nobody was there. */ showed = useRef<string[]>([]);
  // the papers are made once for a desk: what he throws up changes his Kleegr, not what still lies here. `more`: what came in the place of one that's gone
  const base = useMemo(() => deskOf(kit), [kit, visitor, rev]), [more, setMore] = useState<{ base: Paper[]; by: Partial<Record<Look, Paper>> }>({ base: [], by: {} }); // eslint-disable-line react-hooks/exhaustive-deps
  const papers = useMemo(() => base.map((p) => (more.base === base && more.by[p.look]) || p), [base, more]), lies = (l: Look) => papers.find((p) => p.look === l && !off.includes(p.id)), left = [...papers, ...own].filter((p) => !off.includes(p.id)), clear = !left.length && !flying, front = lies('chat');
  useBall(room.wide || open || writes ? null : room.phone ? { x: 150, y: 164, z: 0.86 } : { x: 128, y: 94, z: 0.52 });
  useEffect(() => { setOff([]); setOwn([]); setSays(''); setTitle(''); setWrites(''); turn.current = 0; showed.current = []; }, [base]); useEffect(() => { setOpen(false); }, [visitor, empty, signs]);
  useEffect(() => { const down = (e: globalThis.PointerEvent) => { if (e.isTrusted && (e.target as Element | null)?.closest?.('[data-shell]')) above.current = performance.now(); }; addEventListener('pointerdown', down, true); return () => removeEventListener('pointerdown', down, true); }, []);

  /** Whatever is gone from the desk lies there again, from somebody else. What still lies there stays: his finger may be on it right now. */
  const refill = useCallback((now: Paper[], gone: string[]) => {
    const here = now.filter((p) => !gone.includes(p.id)), next = deskOf(keyNow(), ++turn.current, here.map((p) => p.who).filter(Boolean)); setMore((m) => ({ base, by: { ...(m.base === base ? m.by : {}), ...Object.fromEntries(now.filter((p) => gone.includes(p.id)).map((p) => [p.look, next.find((n) => n.look === p.look)])) } })); setOff((o) => o.filter((x) => !gone.includes(x)));
  }, [base]);

  /**
   * One paper goes up. Only one thing moves above, so the next one waits over the page till it's its turn; the one before it hurries: a talk that's still being written stands there at
   * once, and what grows out of it comes right after. Nothing he threw up is ever lost.
   */
  const up = useCallback(async (p: Paper, quick = false) => {
    const w = talk()?.work, e = desk.current?.querySelector<HTMLElement>(`[data-paper="${CSS.escape(p.id)}"]`); if (!w || !e || e.dataset.off) return; e.dataset.off = 'yes'; const alone = () => useAlone.getState().mode === 'empty', itself = alone(), tells = (x: string) => { if (!itself || alone()) setSays(x); }; if (itself) showed.current.push(p.id);
    const my = life.current, who = useStore.getState().visitor, still = () => my === life.current && useStore.getState().visitor === who, at = performance.now(), name = p.who.split(' ')[0]; let there: () => void = () => undefined; const first = new Promise<void>((r) => { there = r; });
    waits.current++; setFlying((n) => n + 1); hurry.current();
    const work = line_.current.then(async () => {
      waits.current--; if (!still()) return; dropCall(); useLive.getState().hide(); Hand.rest(); let c = (ctl.current = new AbortController()), talks_ = false, rush = quick || waits.current > 0, no = ''; hurry.current = () => { rush = true; if (talks_) c.abort(); };
      setSays(''); if (!itself || alone()) setTitle(p.look === 'chat' ? `Kleegr answers ${name}.` : /^(call|bill)$/.test(p.look) ? `Kleegr writes to ${name}.` : p.title ?? p.words);
      // the moment our answer stands there above, it stands here big: that's where he sees that it understood
      const hears = p.knows ? useStore.subscribe((s, was) => { if (s.messages !== was.messages && still() && s.messages.slice(-3).some((m) => m.direction === 'outbound' && m.body.includes(p.knows!))) { hears(); tells(`\u201c${p.knows}\u201d`); } }) : () => undefined;
      const ok = await play(p, async ([name, args], i) => {
        if (!still()) return false; const looks = i > 0 && name === 'contact.open'; if (looks && (rush || above.current > at)) return true; if (i) await wait(rush ? 250 : looks ? 3400 : 1300); if (!still() || (looks && (rush || above.current > at))) return still();
        const from = useStore.getState().messages.length; talks_ = name === 'message.talk'; const slow = setTimeout(() => { if (talks_ && rush) c.abort(); }, 1500); if (talks_ && rush && !quick) c.abort(); const r = w.run(name, args, c.signal, still); if (!i) setTimeout(there, 700); const did = await r, cut = talks_ && c.signal.aborted; clearTimeout(slow); talks_ = false; if (!still()) return false;
        if (cut) { for (let n = 0; w.busy && n < 60; n++) await wait(50); finishTalk(args, from); c = ctl.current = new AbortController(); }
        const well = did.ok || cut; if (!well && did.say && did.say.length < 60) no = did.say; if (well) { talk()?.memory.turns.push({ who: 'screen', text: `he threw a paper from his desk into it: done: ${did.did || `${args.who} wrote, and has an answer`}` }); if (i && !looks && !rush) tells(outcome([name, args])); } return well;
      });
      hears(); hurry.current = () => undefined; if (!ok && no && still() && !waits.current) tells(no); if (ok && still() && !waits.current) { tells(p.then()); if (!alone() && (talk()?.get().state ?? 'rest') !== 'rest') (window as unknown as { klLeads?: { tell?: (x: string, id: null) => void } }).klLeads?.tell?.(p.then(), null); /* the voice is on: she says it too */ if (p.look === 'bill') pays(p, still); if (p.look === 'chat') { const l = p.orders[p.orders.length - 2]; if (Array.isArray(l) && !rush) void beside(p, l[0], still); } }
    }).finally(there);
    line_.current = work.catch(() => undefined); await flies(e, first).catch(() => undefined); setOff((o) => [...o, p.id]); await work.catch(() => undefined); setFlying((n) => n - 1);
  }, []);
  /** Whoever got a reminder pays a moment later: then that's what stands there, unless something newer does. */
  const pays = (p: Paper, still: () => boolean) => { const said = p.then(), end = setTimeout(() => stop(), 60_000), stop = useStore.subscribe((s, was) => { if (s.invoices === was.invoices || p.then() === said) return; stop(); clearTimeout(end); if (still()) setSays((x) => (x === said ? p.then() : x)); }); };
  /** The rest of it, one after the other, and then nothing waits any more. */
  const all = useCallback(async (list: Paper[]) => { const my = life.current; let last: Promise<void> = Promise.resolve(); for (const l of ['chat', ...REST] as Look[]) { const p = list.find((x) => x.look === l); if (!p || my !== life.current) continue; last = up(p, true); await wait(3400); } await last; if (my === life.current) { await wait(1800); if (my === life.current && !waits.current) setSays(''); } }, [up]);
  /** His own words: a question about somebody, an order, or something for his office. The note lies there a moment, then it flies like the others. */
  const mine = async (words: string) => { setWrites(''); const x = words.trim(); if (!x) return; const p = hisOwn(x, talk()?.work.order(x)?.map((o) => [o.name, o.args as Record<string, string>]), Date.now()); setOwn((o) => [...o, p]); await wait(900); if (!p.tell && !p.page) { void up(p); return; } const e = desk.current?.querySelector<HTMLElement>(`[data-paper="${CSS.escape(p.id)}"]`); setSays(''); if (e) { e.dataset.off = 'yes'; await flies(e, Promise.resolve()).catch(() => undefined); } setOff((o) => [...o, p.id]); if (p.page) { page(p.page); setSays(p.then()); } else say(x); };

  /** That customer's page: beside the talk stands what came of it, not an empty "No opportunities found". A job in the field stands in the talk itself, so there the talk gets the room. */
  const beside = async (p: Paper, last: string, still: () => boolean) => { const label = last === 'task.add' ? 'Tasks' : last === 'calendar.book' ? 'Appointments' : /^(order|invoice)\.make$/.test(last) ? 'Payments' : '', find = (x: string) => document.querySelector<HTMLElement>(`[data-shell] nav[aria-label="About this contact"] button[aria-label="${x}"]`); await wait(900); if (!still() || above.current > performance.now() - 4000) return; const s = useStore.getState(), c = s.contacts.find((x) => `${x.firstName} ${x.lastName}`.trim() === p.who), deal = s.opportunities.some((o) => o.contactId === c?.id && o.status === 'open'), b = label ? find(label) : deal ? null : find('Opportunities'); if (b && (label ? b.ariaPressed !== 'true' : b.ariaPressed === 'true')) b.click(); };

  // by voice: the paper he means, and it's as if he had touched it
  const now = useRef({ left, papers, off, up, all, refill }); now.current = { left, papers, off, up, all, refill };
  useEffect(() => {
    const by: [RegExp, Look][] = [[/\bwhats ?app\b/i, 'chat'], [/\b(?:missed )?call\b/i, 'call'], [/\b(?:bill|invoice|not paid|unpaid)\b/i, 'bill'], [/\b(?:yellow )?note\b/i, 'note']], TAKES = /^(?:(?:ok(?:ay)?|now|and|please|so|can you|could you)[, ]+)*(?:take|answer|do|throw|pick|handle|get)\b/i, ALL = /^(?:(?:ok(?:ay)?|now|and|please|so)[, ]+)*(?:take|do|throw|answer|clear|handle)\b.*\b(?:all|everything|rest|desk)\b|^(?:all of it|everything|the rest(?: too)?)[.! ]*$/i;
    const mineToo = { up(words: string) { if (words.trim().split(/\s+/).length > 8) return false; const { left: l } = now.current; if (ALL.test(words) && l.length) { void now.current.all(l); return true; } if (!TAKES.test(words)) return false; const p = l.find((x) => by.some(([re, look]) => look === x.look && re.test(words))); if (p) void now.current.up(p); return !!p; }, more() { const p = now.current.left[0]; if (p) void now.current.up(p); } };
    Object.assign(window, { klDesk: mineToo }); return () => { delete (window as { klDesk?: unknown }).klDesk; };
  }, []);

  // nobody there: one trade after the other shows its WhatsApp the whole way, then the rest goes up, and for a moment nothing waits
  useEffect(() => {
    if (signs) return; if (!empty) return; let on = true; useLive.setState({ stage: true }); setMine(false);
    void (async () => { await wait(300); while (on) { business(TURNS[round++ % TURNS.length]); await wait(5200); const p = on && now.current.left.find((x) => x.look === 'chat'); if (p) await now.current.up(p); if (on) await wait(5000); if (on) await now.current.all(now.current.left); if (on) await wait(4000); } })();
    return () => { on = false; useLive.setState({ stage: false }); };
  }, [empty, signs]);
  // somebody walks up: a full desk
  useEffect(() => { if (empty) return; const gone = off.filter((x) => showed.current.includes(x)); if (gone.length) { showed.current = showed.current.filter((x) => !gone.includes(x)); now.current.refill(now.current.papers, gone); setSays(''); setTitle(''); } }, [empty, off]);
  // his business by voice, or by what he wrote: from then on it has its name. What the show itself opens doesn't count
  const was = useRef(kit); useEffect(() => { if (kit !== was.current && !useAlone.getState().mode.startsWith('empty')) setMine(true); was.current = kit; }, [kit]);
  // an empty desk stays empty for a moment, that's the point of it. Then it's the next day
  useEffect(() => { if (!clear || empty || writes) return; const a = setTimeout(() => setSays(''), 5000), b = setTimeout(() => { const x = now.current; x.refill(x.papers, x.off); }, 24_000); return () => { clearTimeout(a); clearTimeout(b); }; }, [clear, empty, writes]);
  useEffect(() => { if (flying) { setTold(true); return; } const x = setTimeout(() => setTold(false), 4500); return () => clearTimeout(x); }, [flying]);
  const pick = (key: string) => { setOpen(false); setMine(true); life.current++; ctl.current?.abort(); dropCall(); useLive.getState().hide(); setSays(''); setTitle(''); setTold(false); setOwn([]); setOff([]); business(key); talk()?.memory.turns.push({ who: 'he', text: `${nameOf(key)} (pressed on the screen: that's his business)` }); };
  /** Not on the list: he writes what he does, and it's made for him, his desk too. */
  const other = async (words: string) => { setWrites(''); const does = words.trim(); if (!does) return; setMine(true); life.current++; ctl.current?.abort(); await fits(does); };
  const his = own.filter((p) => !off.includes(p.id)), rest = left.filter((p) => p.look !== 'chat' && !p.id.startsWith('his-')), free = !front && !his.length, big = told && free && says ? write(says) : '';
  const head = hears && !told ? write(hears) : told && title && (big || !says) ? write(title) : says ? write(says) : clear ? 'nothing waits.' : '';
  return (
    <Space className="l3">
      <div className="l3-room">
        <header className="l3-head">{head ? <h1 key={head} data-long={long(head)}>{head}</h1> : <h1 key="desk" data-desk>it all lands on you. <br /><b>press one.</b></h1>}</header>
        <div className="l3-desk" ref={desk}>
          <div className="l3-front">
            {front && <Sheet key={front.id} p={front} go={() => void up(front)} />}{his.map((p) => <Sheet key={p.id} p={p} go={() => void up(p)} />)}
            {big && <p key={big} className="l3-big" data-long={long(big)}>{big}</p>}
            {free && !told && (clear ? <div key="clear" className="l3-more"><p>Our team sets it up and moves your things over.</p>{!empty && <button type="button" className="l3-btn" {...byPress(() => setWrites('note'))}><Pencil aria-hidden />Write your own</button>}</div> : !empty && <div key="more" className="l3-more"><button type="button" className="l3-btn" {...byPress(() => void all(rest))}>The rest too<ArrowUp aria-hidden /></button></div>)}
          </div>
          <div className="l3-back">{REST.map((l) => { const p = lies(l); return p ? <Sheet key={p.id} p={p} go={() => void up(p)} /> : <i key={l} />; })}</div>
        </div>
        <div className="l3-foot">
          <button type="button" data-tour="frame.industry" aria-expanded={open} className="l3-btn" {...byPress(() => setOpen(!open))}>{(mine_ && nameOf(kit)) || 'My business'}<ChevronUp aria-hidden /></button>
          <button type="button" data-tour="frame.demo" className="l3-btn l3-demo" {...byPress(demo)}>Schedule a demo</button>
        </div>
        {writes && <Note key={writes} hint={writes === 'note' ? 'where is Klein holding?' : 'what do you do?'} press={writes === 'note' ? 'Throw it up' : 'Show me'} done={(x) => void (writes === 'note' ? mine(x) : other(x))} />}
        {open && <All now={mine_ ? kit : ''} go={pick} other={() => { setOpen(false); setWrites('trade'); }} close={() => setOpen(false)} />}
      </div>
    </Space>);
}

/** A paper under his finger: a touch is enough, and so is a push upwards. It goes along with the finger, and back when he lets go of it lower down. */
function Sheet({ p, go }: { p: Paper; go: () => void }) {
  const from = useRef<{ x: number; y: number; k: number } | null>(null), move = (e: PointerEvent<HTMLButtonElement>) => { const f = from.current; if (f) e.currentTarget.style.transform = `translate(${((e.clientX - f.x) / f.k).toFixed(1)}px,${((e.clientY - f.y) / f.k).toFixed(1)}px) scale(1.05)`; };
  const down = (e: PointerEvent<HTMLButtonElement>) => { if (!e.isTrusted || e.button) return; const b = e.currentTarget; from.current = { x: e.clientX, y: e.clientY, k: b.getBoundingClientRect().width / b.offsetWidth || 1 }; b.setPointerCapture(e.pointerId); };
  const up = (e: PointerEvent<HTMLButtonElement>) => { const f = from.current; from.current = null; if (!f) return; const dy = (e.clientY - f.y) / f.k, far = Math.hypot(e.clientX - f.x, e.clientY - f.y) / f.k; if (far < 30 || dy < -60) go(); else e.currentTarget.style.transform = ''; };
  return <button type="button" data-paper={p.id} data-look={p.look} className="l3-paper" style={{ '--i': p.look === 'chat' ? 0 : REST.indexOf(p.look) + 1, '--r': `${TILT[p.look]}deg` } as CSSProperties} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={(e) => { from.current = null; e.currentTarget.style.transform = ''; }} onClick={(e) => { if (!e.isTrusted || !e.detail) go(); /* the AI's hand, or a key */ }}>
    {p.look === 'chat' && <span className="l3-who"><MessageCircle aria-hidden /><span>{p.who}</span></span>}{p.look === 'call' && <PhoneMissed aria-hidden />}
    <p data-long={p.words.length > 44 || undefined}>{p.look === 'call' ? 'missed call' : p.words}</p>{p.look === 'bill' && <span className="l3-stamp">not paid</span>}
  </button>;
}
function All({ now, go, other, close }: { now: string; go: (key: string) => void; other: () => void; close: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const out = (e: Event) => { const x = e.target as Element; if (!box.current?.contains(x) && !x.closest?.('[data-tour="frame.industry"]')) close(); }; addEventListener('pointerdown', out, true); return () => removeEventListener('pointerdown', out, true); }, [close]);
  return <div ref={box} className="l3-all" role="dialog" aria-label="Whose desk?">{templates().map((x) => <button key={x.key} type="button" data-key={x.key} aria-pressed={x.key === now || !!x.also?.some((a) => a.key === now)} className="l3-btn" {...byPress(() => go(x.key))}>{x.short}</button>)}<button type="button" className="l3-btn" {...byPress(other)}>Something else</button></div>;
}
