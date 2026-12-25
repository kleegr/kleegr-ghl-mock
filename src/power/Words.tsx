/**
 * A customer writes, and he SEES that it's understood (Chaim, Dec 25, 5:03 PM: "Wow, this is clearly really powerful, clearly the future ... WhatsApp is a very important point"; demo-system/POWER.md).
 * The words that count (reads.ts) light up in the message, lift off, and land in this customer's own card at the right: the street, when, what it's about. They really stand there then.
 * When the next thing is made out of it (a job on somebody's day, a task, a bill), the same words fly on into that: onto the very words, where they stand in it. Does the page turn while
 * they're still in the air, they wait there and come down on the new one. It's the same for every message that comes in while its talk stands
 * open: in all four ideas, by voice, and whatever a visitor lets a customer write. Nobody calls it, it watches. `klPower.on = false` and nothing of it happens.
 */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { near, useNear } from '@/canvas/near';
import { pace } from '@/frame/pace';
import { SYS } from '@/frame/parts';
import { useStore } from '@/store/useStore';
import type { Contact, ID, Message } from '@/types';
import { reads, type Bit } from './reads';
import './power.css';

export const power = { on: true };
if (typeof window !== 'undefined') Object.assign(window, { klPower: power });

const S = useStore.getState, sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
/** How big a word is on its way, in units of the glass: big enough to read on his phone, where the page below it isn't. */
const size = () => (SYS.phone ? 50 : SYS.wide ? 24 : 40);
/** Where each kind stands in the card: the name of the field as one reads it there. */
const PLACE: Record<Bit['kind'], string> = { place: 'Street address', when: 'When', what: 'Needs', many: 'How many', paper: 'Papers' }, KEY: Partial<Record<Bit['kind'], string>> = { when: 'when', what: 'needs', many: 'how_many', paper: 'papers' }, OURS = ['when', 'needs', 'how_many', 'papers'];

interface Spot { x: number; y: number; w: number; h: number }
/** On the desktop, in its own points; the layer is as much smaller as the desktop is. */
const spot = (r: DOMRect): Spot => ({ x: r.left * SYS.z, y: r.top * SYS.z, w: r.width * SYS.z, h: r.height * SYS.z });
const openTalk = () => document.querySelector<HTMLElement>('[data-shell] [data-tour="conversations.thread"]');
/** The words in the message as it stands there. */
function rangeOf(line: Element, b: { from: number; to: number }, body: string): Range | undefined {
  const w = document.createTreeWalker(line, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const at = (n.nodeValue ?? '').indexOf(body); if (at < 0) continue; const r = document.createRange(); r.setStart(n, at + b.from); r.setEnd(n, at + b.to); return r; } return undefined;
}
/** The words stay lit where they stood, also while the talk moves up. Nothing is changed in the page for it. */
const lit = (name: string, l: Range[]) => { const h = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights, H = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight; if (!h || !H) return; if (l.length) h.set(name, new H(...l)); else h.delete(name); };
const card = () => document.querySelector<HTMLElement>('[data-shell] aside[aria-label="Contact details"]');
/** The value under that name in the card. */
function field(label: string): HTMLElement | undefined { const l = [...(card()?.querySelectorAll('p') ?? [])].find((p) => p.textContent?.trim() === label); return (l?.nextElementSibling?.querySelector<HTMLElement>('button') ?? (l?.nextElementSibling as HTMLElement | null)) ?? undefined; }
/** The part of the card where address and everything he said stand comes into sight. */
function turnsTo(): number {
  const c = card(), box = c?.querySelector<HTMLElement>('.overflow-y-auto'), at = [...(c?.querySelectorAll('section') ?? [])].find((s) => field('Street address') && s.contains(field('Street address')!)); if (!box || !at) return 0;
  const to = Math.max(0, Math.min(box.scrollHeight - box.clientHeight, box.scrollTop + at.getBoundingClientRect().top - box.getBoundingClientRect().top - 6)), by = to - box.scrollTop; if (Math.abs(by) > 3) box.scrollTo({ top: to, behavior: 'smooth' }); return by;
}

/** Where one comes down, and how big its letters are there. Without `text` it goes into the thing as a whole. */
interface Down { e: HTMLElement; r: () => Spot; text?: number }
const letters = (e: Element) => (parseFloat(getComputedStyle(e).fontSize) || 14) * SYS.z;
const onField = (e?: HTMLElement): Down | undefined => (e?.isConnected ? { e, r: () => spot(e.getBoundingClientRect()), text: letters(e) } : undefined);
/** In what was made out of it: the very words, if they stand there where one sees them, else the thing itself. */
function onThing(put: string, thing?: Element): Down | undefined {
  if (!thing?.isConnected) return undefined; const want = put.toLowerCase(), d = SYS;
  for (const box of document.querySelectorAll('[data-shell] [role=dialog],[data-shell] main')) { const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const at = (n.nodeValue ?? '').toLowerCase().indexOf(want), e = n.parentElement; if (at < 0 || !e) continue; const g = document.createRange(); g.setStart(n, at); g.setEnd(n, at + want.length); const q = g.getBoundingClientRect(); if (q.width < 4 || q.left < 0 || q.top < 0 || q.right > d.W || q.bottom > d.H) continue; return { e, r: () => spot(g.getBoundingClientRect()), text: letters(e) }; } }
  return { e: thing as HTMLElement, r: () => spot(thing.getBoundingClientRect()) };
}
/** What the light goes to on the page that opens now, once it's something of this customer. */
function thingOf(who: ID, ms: number): Promise<Element | undefined> {
  const is = (e: Element | null) => (e?.isConnected && about(e, who) ? e : undefined), now = is(useNear.getState().e); if (now) return Promise.resolve(now);
  return new Promise((done) => { const end = (e?: Element) => { un(); clearTimeout(t); done(e); }, un = useNear.subscribe((s) => { const e = s.hand ? undefined : is(s.e); if (e) end(e); }), t = setTimeout(() => end(), ms); });
}

/** What he said in this talk so far: it flies on into whatever is made out of it. */
interface Said { who: ID; at: number; bits: { kind: Bit['kind']; put: string; from: Spot }[] }
let said: Said | undefined;

export function Words() {
  const air = useRef<HTMLDivElement>(null), { pathname } = useLocation(), here = useRef(pathname), turn = useRef(0), /** How many are in the air. */ flying = useRef(0);
  useEffect(() => {
    let seen = S().messages[S().messages.length - 1]?.id, visitor = S().visitor;
    return useStore.subscribe((s, was) => {
      if (s.messages === was.messages) return; if (s.visitor !== visitor) { visitor = s.visitor; seen = s.messages[s.messages.length - 1]?.id; said = undefined; turn.current++; lit('kl-words', []); return; }
      const m = s.messages[s.messages.length - 1]; if (!m || m.id === seen) return; seen = m.id; if (!power.on || s.messages.length !== was.messages.length + 1 || m.direction !== 'inbound' || m.event || !m.body || !/^(?:whatsapp|sms)$/.test(m.channel)) return; void comes(m);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** One word, up out of where it stands, a moment in the middle where one reads it, and down to its place. */
  function flies(put: string, from: Spot, mid: { x: number; y: number }, to: () => Down | undefined | Promise<Down | undefined>, wait: number, lands: (d?: Down) => void): Promise<void> {
    const box = air.current; if (!box) { lands(); return Promise.resolve(); } flying.current++;
    const e = document.createElement('span'), W = SYS.W * SYS.z, H = SYS.H * SYS.z; let k = size(); e.className = 'pw-w'; e.style.setProperty('--pw-size', `${k}px`); e.append(document.createElement('i'), put); box.append(e); if (e.offsetWidth > W * 0.66) { k *= (W * 0.66) / e.offsetWidth; e.style.setProperty('--pw-size', `${k}px`); }
    const w = e.offsetWidth, h = e.offsetHeight, s0 = Math.min(1, (14 * SYS.z) / k), x = Math.max(w / 2 + 12, Math.min(W - w / 2 - 12, mid.x)), y = Math.max(h / 2 + 8, Math.min(H - h / 2 - 8, mid.y)), go = (a: number, b: number, z: number) => `translate(${(a - w / 2).toFixed(1)}px,${(b - h / 2).toFixed(1)}px) scale(${z.toFixed(3)})`;
    const up = pace.ms(430), rests = pace.ms(SYS.phone ? 560 : 420), down = pace.ms(520), b = go(x, y, 1); let at: Down | undefined;
    e.style.transform = b; const first = e.animate([{ transform: go(from.x + from.w / 2, from.y + from.h / 2, s0), opacity: 0, offset: 0 }, { opacity: 1, offset: 0.25 }, { transform: b, opacity: 1, offset: 1 }], { duration: up, delay: wait, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' });
    return first.finished.then(() => sleep(rests)).then(to).then((d) => {
      at = d; if (!d) return e.animate([{ opacity: 1 }, { opacity: 0, transform: go(x, y - 14, 0.92) }], { duration: 260, fill: 'forwards' }).finished; const t = d.r(), z = d.text ? d.text / k : 0.3;
      return e.animate([{ transform: b, opacity: 1 }, { opacity: 1, offset: 0.8 }, { transform: go(d.text ? t.x + (w * z) / 2 : t.x + t.w / 2, t.y + t.h / 2, z), opacity: d.text ? 1 : 0.2 }], { duration: down, easing: 'cubic-bezier(.55,0,.25,1)', fill: 'forwards' }).finished;
    }).catch(() => undefined).then(() => { flying.current--; lands(at); e.remove(); });
  }
  /** While words are in the air the light on the desktop keeps out of it. What it wanted to show meanwhile, it shows after. */
  function quiet(): () => void { let kept: Element | null = null; near.hold(1200); const un = useNear.subscribe((s) => { if (!s.e || s.hand || here.current !== '/conversations') return; kept = s.e; near.hold(1200); }); return () => { un(); if (kept?.isConnected && here.current === '/conversations') near.look(kept); }; }

  async function comes(m: Message) {
    const my = turn.current, v = S().conversations.find((c) => c.id === m.conversationId), c = S().contacts.find((x) => x.id === v?.contactId); if (!c || v?.group || !air.current) return;
    let line: Element | null = null; for (let i = 0; i < 16 && !line; i++) { line = openTalk()?.querySelector(`[data-id="${CSS.escape(m.id)}"]`) ?? null; if (!line) await sleep(60); } if (!line || my !== turn.current) return;
    const before = S().messages.filter((x) => x.conversationId === m.conversationId && x.id !== m.id && !x.event), last = [...before].reverse().find((x) => x.direction === 'outbound'), first = !before.some((x) => x.direction === 'inbound' && +new Date(m.createdAt) - +new Date(x.createdAt) < 6e5), bits = reads(m.body, { first, asked: last?.body, known: S().products.map((p) => p.name) });
    if (first) { said = undefined; lit('kl-words', []); } if (!bits.length) return;
    // where each of them stands now; what he sends us stands in our own question ("your last pay stub")
    const ask = last && openTalk()?.querySelector(`[data-id="${CSS.escape(last.id)}"]`), find = () => bits.flatMap((b) => { const r = b.ours ? ask && rangeOf(ask, b, last!.body) : rangeOf(line!, b, m.body); return r ? [{ b, r }] : []; }); if (!find().length) return;
    await sleep(pace.ms(320)); const got = find().map((x) => ({ ...x, from: spot(x.r.getBoundingClientRect()) })); if (my !== turn.current || !got.length || here.current !== '/conversations') return; lit('kl-words', got.map((x) => x.r)); const loud = quiet();
    writes(c, got.map((x) => x.b), first); await frame(); await frame(); const to = got.map(({ b }) => field(PLACE[b.kind])); to.forEach((e) => e?.classList.add('pw-waits')); const box = card()?.getBoundingClientRect(), talk = openTalk()?.getBoundingClientRect(), by = card() ? turnsTo() : 0; await sleep(pace.ms(by ? 380 : 220));
    if (my !== turn.current) { to.forEach((e) => e?.classList.remove('pw-waits')); loud(); return; } if (here.current === '/conversations') got.forEach((x) => { const s = spot(x.r.getBoundingClientRect()); if (s.w > 2) x.from = s; });
    const k = size() * 2.05, midX = box && talk ? talk.right * SYS.z * 0.55 + box.left * SYS.z * 0.45 : got[0].from.x + 200, midY = got.reduce((a, x) => a + x.from.y, 0) / got.length - k * 0.6 * got.length; if (!said || said.who !== c.id) said = { who: c.id, at: 0, bits: [] };
    let next: Promise<Element | undefined> | undefined;
    await Promise.all(got.map(({ b, from }, i) => flies(b.put, from, { x: midX, y: midY + i * k }, () => (here.current === '/conversations' ? (line!.isConnected /* somebody else's talk is open now: his card isn't theirs */ ? onField(to[i]) : undefined) : (next ??= thingOf(c.id, 2600)).then((t) => onThing(b.put, t))), i * pace.ms(130), (d) => {
      to[i]?.classList.remove('pw-waits'); if (d) glows(d.e); if (said?.who === c.id && d && here.current === '/conversations') said.bits = [...said.bits.filter((x) => x.kind !== b.kind), { kind: b.kind, put: b.put, from: d?.r() ?? from }];
    }))); loud(); if (said?.who === c.id) said.at = performance.now();
  }
  /** It really stands in his card. A new talk begins with an empty one: what he wanted last time isn't what he wants now. */
  function writes(c: Contact, l: Bit[], first: boolean) {
    const own = { ...c.customFields }; if (first) OURS.forEach((k) => delete own[k]); const patch: Partial<Contact> = {}; for (const b of l) { const k = KEY[b.kind]; if (k) own[k] = b.put; else { const [street, town] = b.put.split(/, (?=[A-Z][a-z]+(?: [A-Z][a-z]+)?$)/); patch.street = street; if (town) patch.town = town; } } S().updateContact(c.id, { ...patch, customFields: own });
  }
  /** Down: the line in the card glows for a moment. */
  function glows(e: HTMLElement) { const row = e.closest('div') ?? e; row.animate?.([{ boxShadow: '0 0 0 6px rgb(140 38 242/.22)', backgroundColor: 'rgb(140 38 242/.16)' }, { boxShadow: '0 0 0 9px rgb(140 38 242/0)', backgroundColor: 'rgb(140 38 242/0)' }], { duration: pace.ms(900), easing: 'ease-out' }); }

  // Another page: whatever is made there out of this talk gets the words. Which one that is, the light says (near.ts), and that it's about this customer, the store.
  useEffect(() => {
    if (here.current === pathname) return; here.current = pathname; lit('kl-words', []); const x = said; said = undefined; if (flying.current || !x?.bits.length || pathname === '/conversations' || performance.now() - x.at > 15_000 || !power.on) return;
    let off = false; const l = (['what', 'paper', 'when', 'place', 'many'] as const).flatMap((k) => x.bits.filter((b) => b.kind === k)).slice(0, 3);
    void thingOf(x.who, 6000).then((e) => {
      if (!e || off) return; const k = size() * 2.05, at = spot(e.getBoundingClientRect()), W = SYS.W * SYS.z, mid = { x: at.x + at.w / 2 < W / 2 ? W * 0.68 : W * 0.4, y: Math.max(k, Math.min(SYS.H * SYS.z - k * l.length, at.y + at.h / 2 - (k * (l.length - 1)) / 2 - k * 0.8)) };
      l.forEach((b, i) => void flies(b.put, b.from, { x: mid.x, y: mid.y + i * k }, () => onThing(b.put, e), i * pace.ms(90), (d) => { if (d?.text) glows(d.e); }));
    }); return () => { off = true; };
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={air} className="pw-air" aria-hidden />;
}
/** Is this card, line or block about him? */
function about(e: Element, who: ID): boolean {
  const s = S(), id = e.closest('[data-id]')?.getAttribute('data-id') ?? e.querySelector('[data-id]')?.getAttribute('data-id'), v = s.visits.find((x) => x.id === id), of = id === who ? who : v ? s.jobs.find((j) => j.id === v.jobId)?.contactId : [s.jobs, s.tasks, s.opportunities, s.invoices, s.estimates, s.appointments, s.papers].map((l) => (l as { id: ID; contactId?: ID }[]).find((x) => x.id === id)?.contactId).find(Boolean); if (of) return of === who;
  const c = s.contacts.find((x) => x.id === who); return !!c?.lastName && (e.textContent ?? '').includes(c.lastName);
}
