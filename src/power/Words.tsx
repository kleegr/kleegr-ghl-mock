/**
 * A customer writes, and he SEES that it's understood (Chaim, Dec 25, 5:03 PM: "Wow, this is clearly really powerful, clearly the future ... WhatsApp is a very important point"; demo-system/POWER.md).
 * The words that count (reads.ts) light up in the message, lift off, and land in this customer's own card at the right: the street, when, what it's about. They really stand there then.
 * When the next thing is made out of it (a job on somebody's day, a task, a bill), the same words fly on into that: onto the very words, where they stand in it. Does the page turn while
 * they're still in the air, they wait there and come down on the new one. It's the same for every message that comes in while its talk stands
 * open: in all four ideas, by voice, and whatever a visitor lets a customer write. Nobody calls it, it watches. `klPower.on = false` and nothing of it happens.
 */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useNear } from '@/canvas/near';
import { pace } from '@/frame/pace';
import { SYS } from '@/frame/parts';
import { useStore } from '@/store/useStore';
import type { Contact, ID, Message } from '@/types';
import { air as sky } from './air';
import { flies as fly, letters, lit, onThing, quiet, rangeOf, size, sleep, spot, type Down, type Spot } from './fly';
import { power } from './on';
import { reads, type Bit } from './reads';
import { known, planted, type Known } from './remember';
import { Breath } from './Breath';
import './power.css';

const S = useStore.getState, frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
/** Where each kind stands in the card: the name of the field as one reads it there. */
const PLACE: Record<Bit['kind'], string> = { place: 'Street address', when: 'When', what: 'Needs', many: 'How many', paper: 'Papers' }, KEY: Partial<Record<Bit['kind'], string>> = { when: 'when', what: 'needs', many: 'how_many', paper: 'papers' }, OURS = ['when', 'needs', 'how_many', 'papers'];

const openTalk = () => document.querySelector<HTMLElement>('[data-shell] [data-tour="conversations.thread"]');
const dark = () => { lit('kl-words', []); lit('kl-old', []); };
const card = () => document.querySelector<HTMLElement>('[data-shell] aside[aria-label="Contact details"]');
/** The value under that name in the card. */
function field(label: string): HTMLElement | undefined { const l = [...(card()?.querySelectorAll('p') ?? [])].find((p) => p.textContent?.trim() === label); return (l?.nextElementSibling?.querySelector<HTMLElement>('button') ?? (l?.nextElementSibling as HTMLElement | null)) ?? undefined; }
/** The part of the card where address and everything he said stand comes into sight. */
function turnsTo(): number {
  const c = card(), box = c?.querySelector<HTMLElement>('.overflow-y-auto'), at = [...(c?.querySelectorAll('section') ?? [])].find((s) => field('Street address') && s.contains(field('Street address')!)); if (!box || !at) return 0;
  const to = Math.max(0, Math.min(box.scrollHeight - box.clientHeight, box.scrollTop + at.getBoundingClientRect().top - box.getBoundingClientRect().top - 6)), by = to - box.scrollTop; if (Math.abs(by) > 3) box.scrollTo({ top: to, behavior: 'smooth' }); return by;
}

const onField = (e?: HTMLElement): Down | undefined => (e?.isConnected ? { e, r: () => spot(e.getBoundingClientRect()), text: letters(e) } : undefined);
/** What the light goes to on the page that opens now, once it's something of this customer. */
function thingOf(who: ID, ms: number): Promise<Element | undefined> {
  const his = (e: Element) => (e.matches('[data-id]') ? e : [...e.querySelectorAll('[data-id]')].find((x) => about(x, who)) ?? e) /* the light may stand around a whole day: his own block in it */, is = (e: Element | null) => (e?.isConnected && about(e, who) ? his(e) : undefined), now = is(useNear.getState().e); if (now) return Promise.resolve(now);
  return new Promise((done) => { const end = (e?: Element) => { un(); clearTimeout(t); done(e); }, un = useNear.subscribe((s) => { const e = s.hand ? undefined : is(s.e); if (e) end(e); }), t = setTimeout(() => end(), ms); });
}

/** What he said in this talk so far: it flies on into whatever is made out of it. */
interface Said { who: ID; at: number; bits: { kind: Bit['kind'] | 'note'; put: string; from: Spot }[]; /** What it remembered, as it goes onto the job. */ note?: string }
let said: Said | undefined;

export function Words() {
  const air = useRef<HTMLDivElement>(null), { pathname } = useLocation(), here = useRef(pathname), turn = useRef(0), talks = () => here.current === '/conversations', flies = (...a: Parameters<typeof fly> extends [unknown, ...infer R] ? R : never) => fly(air.current, ...a);
  useEffect(() => {
    let seen = S().messages[S().messages.length - 1]?.id, visitor = S().visitor;
    return useStore.subscribe((s, was) => {
      if (s.messages === was.messages) return; if (s.visitor !== visitor) { visitor = s.visitor; seen = s.messages[s.messages.length - 1]?.id; said = undefined; turn.current++; dark(); return; }
      const m = s.messages[s.messages.length - 1]; if (!m || m.id === seen) return; seen = m.id; if (!power.on || planted.has(m.id) || s.messages.length !== was.messages.length + 1 || m.event || !m.body || !/^(?:whatsapp|sms)$/.test(m.channel)) return;
      const who = s.conversations.find((c) => c.id === m.conversationId)?.contactId, k = who ? known.get(who) : undefined, does = m.direction === 'inbound' ? comes(m) : k && !k.done && m.body.includes(k.words) ? recalls(m, who!, k) : undefined; if (does) { sky.up++; void does.catch(() => undefined).then(() => { sky.up--; }); }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function comes(m: Message) {
    const my = turn.current, v = S().conversations.find((c) => c.id === m.conversationId), c = S().contacts.find((x) => x.id === v?.contactId); if (!c || v?.group || !air.current) return;
    let line: Element | null = null; for (let i = 0; i < 16 && !line; i++) { line = openTalk()?.querySelector(`[data-id="${CSS.escape(m.id)}"]`) ?? null; if (!line) await sleep(60); } if (!line || my !== turn.current) return;
    const before = S().messages.filter((x) => x.conversationId === m.conversationId && x.id !== m.id && !x.event), last = [...before].reverse().find((x) => x.direction === 'outbound'), first = !before.some((x) => x.direction === 'inbound' && +new Date(m.createdAt) - +new Date(x.createdAt) < 6e5), bits = reads(m.body, { first, asked: last?.body, known: S().products.map((p) => p.name) });
    if (first) { said = undefined; dark(); } if (!bits.length) return;
    // where each of them stands now; what he sends us stands in our own question ("your last pay stub")
    const ask = last && openTalk()?.querySelector(`[data-id="${CSS.escape(last.id)}"]`), find = () => bits.flatMap((b) => { const r = b.ours ? ask && rangeOf(ask, b, last!.body) : rangeOf(line!, b, m.body); return r ? [{ b, r }] : []; }); if (!find().length) return;
    await sleep(pace.ms(320)); const got = find().map((x) => ({ ...x, from: spot(x.r.getBoundingClientRect()) })); if (my !== turn.current || !got.length || here.current !== '/conversations') return; lit('kl-words', got.map((x) => x.r)); const loud = quiet(talks);
    writes(c, got.map((x) => x.b), first); await frame(); await frame(); const to = got.map(({ b }) => field(PLACE[b.kind])); to.forEach((e) => e?.classList.add('pw-waits')); const box = card()?.getBoundingClientRect(), talk = openTalk()?.getBoundingClientRect(), by = card() ? turnsTo() : 0; await sleep(pace.ms(by ? 380 : 220));
    if (my !== turn.current) { to.forEach((e) => e?.classList.remove('pw-waits')); loud(); return; } if (here.current === '/conversations') got.forEach((x) => { const s = spot(x.r.getBoundingClientRect()); if (s.w > 2) x.from = s; });
    const k = size() * 2.05, midX = box && talk ? talk.right * SYS.z * 0.55 + box.left * SYS.z * 0.45 : got[0].from.x + 200, midY = got.reduce((a, x) => a + x.from.y, 0) / got.length - k * 0.6 * got.length; if (!said || said.who !== c.id) said = { who: c.id, at: 0, bits: [] };
    let next: Promise<Element | undefined> | undefined;
    await Promise.all(got.map(({ b, from }, i) => flies(b.put, from, { x: midX, y: midY + i * k }, () => (here.current === '/conversations' ? (line!.isConnected /* somebody else's talk is open now: his card isn't theirs */ ? onField(to[i]) : undefined) : (next ??= thingOf(c.id, 900)).then((t) => onThing(b.put, t))), i * pace.ms(130), (d) => {
      to[i]?.classList.remove('pw-waits'); if (d) glows(d.e); if (said?.who === c.id && d && here.current === '/conversations') said.bits = [...said.bits.filter((x) => x.kind !== b.kind), { kind: b.kind, put: b.put, from: d?.r() ?? from }];
    }))); loud(); if (said?.who === c.id) said.at = performance.now();
  }
  /** The AI answers with something this customer wrote weeks ago: that old line lights up, and flies into the answer, onto the words it became. */
  async function recalls(m: Message, who: ID, k: Known) {
    k.done = true; const my = turn.current, there = (id: ID) => openTalk()?.querySelector(`[data-id="${CSS.escape(id)}"]`) ?? null; let line: Element | null = null; for (let i = 0; i < 16 && !line; i++) { line = there(m.id); if (!line) await sleep(60); }
    for (let i = 0; i < 50 && sky.flying; i++) await sleep(60); // his own words land first
    const old = there(k.old), was = S().messages.find((x) => x.id === k.old)?.body ?? '', at = m.body.indexOf(k.words), a = old && rangeOf(old, k, was), b = line && rangeOf(line, { from: at, to: at + k.words.length }, m.body), talk = openTalk()?.getBoundingClientRect(); if (!line || !a || !b || !talk || my !== turn.current || here.current !== '/conversations') return;
    const loud = quiet(talks); lit('kl-old', [a]); await sleep(pace.ms(420)); const from = spot(a.getBoundingClientRect()), to = spot(b.getBoundingClientRect()), h = size() * 1.82, mid = { x: (talk.left + talk.width / 2) * SYS.z, y: Math.max((talk.top + 60) * SYS.z + h / 2, (Math.max(from.y, talk.top * SYS.z) + to.y) / 2) }; let next: Promise<Element | undefined> | undefined;
    await flies(k.put, from, mid, () => (here.current === '/conversations' ? (line!.isConnected ? { e: (b.startContainer.parentElement ?? line) as HTMLElement, r: () => spot(b.getBoundingClientRect()), text: letters(b.startContainer.parentElement ?? line!) } : undefined) : (next ??= thingOf(who, 900) /* nothing of theirs on the new page: then it goes, and doesn't hang over it */).then((t) => onThing(k.put, t))), 0, (d) => { if (d && here.current === '/conversations') lit('kl-old', [a, b]); }, true); loud();
    if (said?.who === who || !said) said = { who, at: performance.now(), bits: [...(said?.bits ?? []), { kind: 'note', put: k.put.replace(/^[a-z]/, (x) => x.toUpperCase()), from: spot(b.getBoundingClientRect()) }], note: k.note };
  }
  /** It really stands in his card. A new talk begins with an empty one: what he wanted last time isn't what he wants now. */
  function writes(c: Contact, l: Bit[], first: boolean) {
    const own = { ...c.customFields }; if (first) OURS.forEach((k) => delete own[k]); const patch: Partial<Contact> = {}; for (const b of l) { const k = KEY[b.kind]; if (k) own[k] = b.put; else { const [street, town] = b.put.split(/, (?=[A-Z][a-z]+(?: [A-Z][a-z]+)?$)/); patch.street = street; if (town) patch.town = town; } } const top = Object.fromEntries([...OURS, 'good_to_know'].filter((k) => own[k] !== undefined).map((k) => [k, own[k]])); S().updateContact(c.id, { ...patch, customFields: { ...top, ...own } /* first in the card, there he sees them land */ });
  }
  /** And whoever goes there finds it on the job, where job.note writes too. */
  function tells(who: ID, note: string) { const j = S().jobs.filter((x) => x.contactId === who && Date.now() - +new Date(x.createdAt) < 3e4).pop() ?? undefined; if (j && !j.notes.some((n) => n.body === note)) S().addJobNote(j.id, note); }
  /** Down: the line in the card glows for a moment. */
  function glows(e: HTMLElement) { const row = e.closest('div') ?? e; row.animate?.([{ boxShadow: '0 0 0 6px rgb(140 38 242/.22)', backgroundColor: 'rgb(140 38 242/.16)' }, { boxShadow: '0 0 0 9px rgb(140 38 242/0)', backgroundColor: 'rgb(140 38 242/0)' }], { duration: pace.ms(900), easing: 'ease-out' }); }

  // Another page: whatever is made there out of this talk gets the words. Which one that is, the light says (near.ts), and that it's about this customer, the store.
  useEffect(() => {
    if (here.current === pathname) return; here.current = pathname; dark(); const x = said; said = undefined; if (sky.flying || !x?.bits.length || pathname === '/conversations' || performance.now() - x.at > 15_000 || !power.on) return;
    let off = false; const l = (['note', 'paper', 'place', 'when', 'what', 'many'] as const).flatMap((k) => x.bits.filter((b) => b.kind === k)).slice(0, 3);
    void thingOf(x.who, 6000).then((e) => {
      if (!e || off) return; if (x.note) tells(x.who, x.note); const k = size() * 2.05, at = spot(e.getBoundingClientRect()), W = SYS.W * SYS.z, mid = { x: at.x + at.w / 2 < W / 2 ? W * 0.68 : W * 0.4, y: Math.max(k, Math.min(SYS.H * SYS.z - k * l.length, at.y + at.h / 2 - (k * (l.length - 1)) / 2 - k * 0.8)) };
      l.forEach((b, i) => void flies(b.put, b.from, { x: mid.x, y: mid.y + i * k }, () => onThing(b.put, e), i * pace.ms(90), (d) => { if (d?.text) glows(d.e); }, b.kind === 'note'));
    }); return () => { off = true; };
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return <><div ref={air} className="pw-air" aria-hidden /><Breath /></>;
}
/** Is this card, line or block about him? */
function about(e: Element, who: ID): boolean {
  const s = S(), id = e.closest('[data-id]')?.getAttribute('data-id') ?? e.querySelector('[data-id]')?.getAttribute('data-id'), v = s.visits.find((x) => x.id === id), of = id === who ? who : v ? s.jobs.find((j) => j.id === v.jobId)?.contactId : [s.jobs, s.tasks, s.opportunities, s.invoices, s.estimates, s.appointments, s.papers].map((l) => (l as { id: ID; contactId?: ID }[]).find((x) => x.id === id)?.contactId).find(Boolean); if (of) return of === who;
  const c = s.contacts.find((x) => x.id === who); return !!c?.lastName && (e.textContent ?? '').includes(c.lastName);
}
