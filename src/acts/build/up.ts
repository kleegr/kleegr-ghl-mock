/**
 * THE PAGES THAT BUILD THEMSELVES, one of each kind (Chaim, Dec 27: "The real Kleegr screens filling up by themselves", "Can't be too overwhelmed", "I obviously want him to talk while he's building").
 * A part of the plan (assistant/plan.ts) stands in his Kleegr already, with everything in it. Its page opens as a fine sketch, and piece after piece becomes real in the moment its name is said (assistant/along.ts).
 *   opens(c)      before the page is there: which one it is, and what's kept back
 *   begins(c)     the page stands there, the first sentence is being said
 *   brings(c, i)  the piece `i` of part.words
 *   ends(c)       behind the last piece: what fills it, and that it works
 * Every one of them throws when somebody talks, like everything of a stop; then all of it stands there at once (raise.ts, `bare`).
 */
import { near } from '@/canvas/near';
import type { Part } from '@/assistant/plan';
import { LITTLE } from '@/assistant/plan';
import { rightsOf } from '@/data/settings';
import type { Ctx } from '@/director/types';
import type { User } from '@/types';
import { layOut } from '@/modules/automations/layout';
import { flowDown, FLOW, hush, lookAt, seeAll, usePlay } from '@/modules/automations/play';
import { boxComes, GROUND, LITTLE_ONES, START, STEP, topOf } from '@/modules/automations/comes';
import { linesOf } from '@/modules/automations/words';
import { useStore } from '@/store/useStore';
import { all, bare, nth, counts, draws, empty, glow, grow, one, rise, slide, there, unfold, veil, writes } from './raise';
import './build.css';

export interface Up { opens(c: Ctx): string; begins(c: Ctx): Promise<void>; brings(c: Ctx, i: number): Promise<void>; ends(c: Ctx): Promise<void>; /** It works from now on, also when somebody cut in before it was switched on. */ settles?(): void }
const S = useStore.getState, WAIT = 60_000;
/** The page's own light stays away while this goes on: it would jump to whatever changed. */
const calm = () => near.hold(WAIT);

// ── the board ──
const COL = '[data-tour="opportunities.stageColumn"]', CARD = '[data-tour="opportunities.card"]', BOARD = '[data-tour="opportunities.board"]';
function board(p: Part): Up {
  const cols = () => all(COL), list = () => one(BOARD), named = (w: string) => S().pipelines.find((x) => x.id === p.from)?.stages.find((x) => x.name === w)?.id;
  /** So far to the side that this column stands whole at the right. */
  const upTo = (e: HTMLElement): number => { const b = list(); if (!b) return 0; const r = e.getBoundingClientRect(), q = b.getBoundingClientRect(), k = q.width / (b.offsetWidth || q.width || 1) || 1; return Math.max(b.scrollLeft, b.scrollLeft + (r.right - q.right) / k + 74); };
  const comes = (e: HTMLElement | undefined, c: Ctx) => { if (!e || e.hasAttribute('data-bwin')) return; const to = upTo(e), b = list(); if (b && to > b.scrollLeft) slide(b, to, 620, c.signal); const h = e.querySelector<HTMLElement>('header'); there(e); if (h) { unfold(h); glow(h, 180); writes(h.querySelector<HTMLElement>('p span') ?? undefined, 200); empty(h.querySelectorAll<HTMLElement>('p')[1]); } };
  let its = 0;
  return {
    opens() { const w = S().pipelines.find((x) => x.id === p.from); if (w && !w.paint) S().updatePipeline(w.id, { paint: 'tint' }); S().setBoard({ pipeline: p.from, words: '', table: false }); veil('board'); its = nth(); return '/opportunities'; },
    async begins(c) { calm(); const b = list(); if (b) b.scrollLeft = 0; writes(one('[data-tour="opportunities.pipelineSelector"] button span'), 900, 700); await c.wait(300); },
    async brings(c, i) { calm(); const id = named(p.words[i]), l = cols(); comes(l.find((e) => e.dataset.id === id) ?? l[i], c); },
    async ends(c) {
      calm(); for (const e of cols()) if (!e.hasAttribute('data-bwin')) { await c.wait(260); comes(e, c); } await c.wait(700);
      // the way back: every column gets what's in it
      const l = cols(), b = list(), back = b && b.scrollLeft > 8; if (back) slide(b, 0, 1500 + l.length * 90, c.signal); let at = 0;
      for (const e of back ? [...l].reverse() : l) { const cards = all(CARD, e); cards.forEach((x, i) => { there(x); rise(x, at + Math.min(i, 6) * 85); }); counts(e.querySelectorAll<HTMLElement>('header p')[1], Math.min(1100, 380 + cards.length * 90), at); at += cards.length ? 240 : 90; }
      await c.wait(at + 1300); bare(its);
    },
  };
}

// ── an automation ──
/** Everything between these two heights: lines first, then what hangs on them, then the boxes. Gives back when the last one stands (ms). */
function between(from: number, to: number, gap: number): number {
  const g = one(GROUND); if (!g) return 0; const boxes = all(`${START},${STEP}`, g).filter((e) => !e.hasAttribute('data-bwin')).map((e) => ({ e, y: topOf(e) })).filter((x) => x.y >= from && x.y < to), rows = [...new Set(boxes.map((x) => x.y))].sort((a, b) => a - b); let at = 0;
  const hang = (y: number, when: number) => { g.querySelectorAll<SVGPathElement>('path[data-to]').forEach((l) => { if (!l.hasAttribute('data-bwin') && Number(l.dataset.to ?? l.getAttribute('data-to')) <= y + 1) { there(l); draws(l, when, 240); } }); all(LITTLE_ONES, g).forEach((e) => { if (!e.hasAttribute('data-bwin') && topOf(e) <= y) { there(e); grow(e, when + 160, { from: 0.4, ms: 420 }); } }); };
  rows.forEach((y, i) => { at = i * gap; hang(y, at); boxes.filter((x) => x.y === y).forEach((x) => boxComes(x.e, at + (y ? 230 : 0))); }); if (to === Infinity) { hang(Infinity, at + gap); at += gap; } return at + 500;
}
function automation(p: Part): Up {
  const w = () => S().workflows.find((x) => x.id === p.from), way = () => { const x = w(); return x ? layOut(x) : undefined; };
  /** The steps he hears by name, by where they stand. */
  const named = (): number[] => { const x = w(), plan = way(); if (!x || !plan) return []; return linesOf(x, S()).flatMap((t, i) => (LITTLE.test(t) ? [] : [plan.boxes.find((b) => b.id === x.steps![i].id)?.y ?? 0])).slice(0, p.words.length); };
  const eye = (y: number, big: number) => { const b = way()?.boxes.filter((x) => x.kind !== 'add-trigger').sort((m, n) => Math.abs(m.y - y) - Math.abs(n.y - y))[0]; if (b) lookAt(b.id, big); };
  const start = () => { const g = one(GROUND), t = one(START, g); if (!t || t.hasAttribute('data-bwin')) return; eye(0, 1.35); between(0, 1, 0); };
  let its = 0;
  return {
    opens() { const x = w(); usePlay.setState({ eye: null, whole: null, flow: null }); if (x?.status === 'published') S().switchWorkflow(x.id, false); hush(); veil('auto'); its = nth(); return `/automations/workflow/${p.from}`; },
    async begins(c) { calm(); seeAll(p.from!, 0.4); writes(one(`[data-tour="automations.builder"] header button[data-id="${p.from}"] span`), 900, 700); await c.wait(3000); start(); await c.wait(900); },
    async brings(c, i) { calm(); start(); const ys = named(), y = ys[i]; if (y === undefined) return; const last = i >= ys.length - 1, g = one(GROUND), from = Math.max(1, ...all(`${STEP}[data-bwin]`, g).map((e) => topOf(e) + 1)); eye(y, 1.35); between(from, y + 1, 240); if (!last) return; /* what hangs behind the last name comes with it: ends() */ },
    async ends(c) {
      calm(); await c.wait(700); seeAll(p.from!, 0.4); await c.wait(500); const ms = between(1, Infinity, 210); await c.wait(ms + 500); bare(its); hush();
      if (w()?.status !== 'published') { await c.press('automations.publishToggle'); if (w()?.status !== 'published') S().switchWorkflow(p.from!, true); hush(); } await c.wait(500); calm(); runs(p.from!); await c.wait(Math.min(5200, (way()?.bottom ?? 800) * FLOW + 700));
    },
    settles() { if (w()?.status !== 'published') S().switchWorkflow(p.from!, true); },
  };
}
/** A light runs through it from the top to the end, and every box lights up when it gets there. */
export function runs(id: string): void { flowDown(id); const g = one(GROUND); all(`${START},${STEP}`, g).forEach((e) => glow(e, topOf(e) * FLOW + (e.matches(START) ? 0 : -60), '124 58 237', 900)); }

// ── a page with rows, a calendar, a form, whoever answers the phone, the bills: what's kept back on each of them says build.css ──
interface Sheet { /** The word on <html>. */ veil: string; /** Before the page is there. Gives the page. */ page(): string; /** What comes with the word `i`. */ of(i: number): HTMLElement[]; /** How one of them comes, `n` = which one of these. */ how?(e: HTMLElement, at: number, n: number): void; /** While the first sentence is said. */ first?(c: Ctx): Promise<void>; /** Everything there is, for what's left at the end. */ all(): HTMLElement[]; /** So far apart at the end (ms). */ gap?: number; /** Behind it all: it's switched on, it works. */ last?(c: Ctx): Promise<void>; settles?(): void }
/** The list it stands in brings it into sight, softly. */
function into(e: HTMLElement | undefined, c: Ctx, air = 74): void { if (!e) return; for (let b = e.parentElement; b && b.tagName !== 'BODY'; b = b.parentElement) { if (b.scrollWidth <= b.clientWidth + 4) continue; if (!/auto|scroll/.test(getComputedStyle(b).overflowX)) continue; const r = e.getBoundingClientRect(), q = b.getBoundingClientRect(), k = q.width / (b.offsetWidth || q.width || 1) || 1; if (r.right > q.right - 8) slide(b, b.scrollLeft + (r.right - q.right) / k + air, 560, c.signal); return; } }
const news = (l: HTMLElement[]) => l.filter((e) => !e.hasAttribute('data-bwin'));
function sheet(x: Sheet): Up {
  const come = (l: HTMLElement[], gap: number): number => { const n = news(l); n.forEach((e, i) => { there(e); if (i > 26) return; /* nobody sees those down there come */ (x.how ?? ((y, at) => { rise(y, at); }))(e, i * gap, i); }); return Math.min(27, n.length) * gap; };
  let its = 0;
  return {
    opens() { const page = x.page(); veil(x.veil); its = nth(); return page; },
    async begins(c) { calm(); await x.first?.(c); },
    async brings(c, i) { calm(); const l = x.of(i); into(l[0], c); come(l, 70); },
    async ends(c) { calm(); await c.wait(500); const ms = come(x.all(), x.gap ?? 60); await c.wait(ms + 900); bare(its); await x.last?.(c); },
    settles: x.settles,
  };
}
/** A page of its own: its fields stand on top one after the other, then everything he has fills it. */
function rows(p: Part): Up {
  const PAGE = '[data-tour="lists.page"]', heads = () => all(`${PAGE} thead th[data-id]`), list = () => S().lists.find((x) => x.id === p.from);
  return sheet({ veil: 'rows', page: () => `/lists/${p.from}`, of: (i) => { const id = list()?.fields.find((f) => f.name === p.words[i])?.id, l = heads(); return [l.find((e) => e.dataset.id === id) ?? l[i]].filter(Boolean); },
    how(e, at) { if (e.tagName === 'TR') { rise(e, at, 16); return; } const b = e.querySelector<HTMLElement>('button') ?? e; unfold(b, at); writes(b.querySelector<HTMLElement>('span') ?? undefined, at + 160); glow(e, at + 100); },
    async first(c) { writes(one(`${PAGE} h1`), 700, 600); await c.wait(200); }, all: () => [...heads(), ...all(`${PAGE} tbody tr`)], gap: 65,
    /* back to where each line says what it is */ async last(c) { for (let b = heads()[0]?.parentElement; b && b.tagName !== 'BODY'; b = b.parentElement) if (b.scrollLeft > 8) { slide(b, 0, 700, c.signal); await c.wait(720); return; } },
    /* he cut in: he wants to see it from its beginning too */ settles() { for (let b = heads()[0]?.parentElement; b && b.tagName !== 'BODY'; b = b.parentElement) if (b.scrollLeft > 8) b.scrollTo({ left: 0, behavior: 'smooth' }); } });
}
/** Every kind of visit gets its colour at the side, and its visits fall into the week. */
function days(p: Part): Up {
  const SIDE = '[data-tour="calendars.selector"] [data-name="Calendars"] label[data-id]', CHIP = '[data-tour="calendars.appointmentChip"]', cal = (i: number) => S().calendars.find((x) => x.name === p.words[i]), chips = (id?: string) => { const l = S().appointments; return all(CHIP).filter((e) => !id || l.find((a) => a.id === e.dataset.id)?.calendarId === id); };
  return sheet({ veil: 'days', page: () => '/calendars', of: (i) => { const id = cal(i)?.id; return id ? [...all(SIDE).filter((e) => e.dataset.id === id), ...chips(id)] : []; }, how(e, at, n) { if (e.tagName === 'LABEL') { grow(e, at, { x: 0, from: 0.7 }); glow(e, at + 60, '124 58 237', 900); } else { grow(e, at + 120, { x: 0, y: 0, from: 0.5, ms: 560 }); if (n < 4) glow(e, at + 220, '124 58 237', 800); } }, all: () => [...all(SIDE), ...chips()], gap: 45 });
}
/** The questions of a form, one under the other, on its real page where one builds it. */
function asks(p: Part): Up {
  const bits = () => all('[data-tour="form.canvas"] [data-bit]'), form = () => S().forms.find((x) => x.id === p.from) ?? S().surveys.find((x) => x.id === p.from) ?? S().quizzes.find((x) => x.id === p.from);
  return sheet({ veil: 'asks', page: () => { S().setFocus('form', p.from!); return `/sites?tab=${S().surveys.some((x) => x.id === p.from) ? 'surveys' : S().quizzes.some((x) => x.id === p.from) ? 'quizzes' : 'forms'}`; }, of: (i) => { const id = form()?.fields.find((f) => f.name === p.words[i])?.id; return bits().filter((e) => e.dataset.id === id); }, how(e, at) { grow(e, at, { y: 0, from: 0.86 }); glow(e, at + 80); writes(e.querySelector<HTMLElement>('label span, span, p, h3') ?? undefined, at + 120); }, all: () => [...bits(), ...all('[data-tour="form.canvas"] [data-tour="form.send"]')], gap: 150 });
}
/** Whoever answers the phone: what it says first, its rules, and what it may do while it talks. */
function phone(): Up {
  const agent = () => S().voiceAgents[0], CARDS = ['voice.booking', 'voice.sms', 'voice.message', 'voice.transfer', 'voice.spam'], card = (k: string) => all(`[data-tour="${k}"]`), rules = () => all('[data-tour="voice.rules"]>div'), hello = () => all('[data-tour="voice.greeting"]'), job = () => all('[data-tour="voice.job"]');
  const on = () => { const a = agent(); if (a && !a.published) S().updateVoiceAgent(a.id, { published: true }); };
  return sheet({ veil: 'phone', page: () => { const a = agent(); if (!a) return '/ai/voice'; if (a.published) S().updateVoiceAgent(a.id, { published: false }); return `/ai/voice/${a.id}`; }, of: (i) => [hello, rules, () => card(CARDS[0]), () => card(CARDS[1]), () => card(CARDS[2])][i]?.() ?? [],
    how(e, at) { if (e.tagName === 'TEXTAREA') { typed(e, at); glow(e, at); } else { grow(e, at, { y: 0, from: 0.86 }); glow(e, at + 80); } }, async first(c) { await c.wait(900); job().forEach((e) => { there(e); typed(e, 0); }); }, all: () => [...job(), ...hello(), ...rules(), ...CARDS.flatMap(card)], gap: 130,
    async last(c) { if (!agent()?.published) { await c.press('voice.publish'); on(); } hush(); await c.wait(700); }, settles: on });
}
/** Text in a field comes line by line. */
const typed = (e: HTMLElement, at: number): void => { try { e.animate?.([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 900, delay: at, fill: 'backwards', easing: 'linear' }); } catch { /* it simply stands there */ } };
/** The bills: the ones that went out, the paid ones, the ones that get reminded. */
function bills(): Up {
  const ROW = '[data-tour="payments.invoiceRow"]', is = (...l: string[]) => all(ROW).filter((e) => l.includes(S().invoices.find((v) => v.id === e.dataset.id)?.status ?? ''));
  return sheet({ veil: 'bills', page: () => '/payments?tab=invoices', of: (i) => (i === 0 ? is('sent', 'draft') : i === 1 ? is('paid').slice(0, 6) : i === 2 ? is('overdue') : is('paid')), how: (e, at) => rise(e, at, 14), all: () => all(ROW), gap: 40 });
}

/** Who sees what: his people come in by what they are, then one of them opens, and one sees what stays shut for him. */
function people(p: Part): Up {
  const ROW = '[data-tour="settings.staff"] tbody tr', of = (yes: (u: User) => boolean) => { const l = S().users; return all(ROW).filter((e) => { const u = l.find((x) => x.id === e.dataset.id); return !!u && yes(u); }); };
  const own = (u: User) => !!u.field || u.sees === 'own', boss = (u: User) => !!u.isCurrentUser || u.role === 'admin', plain = [boss, (u: User) => !boss(u) && !own(u) && u.sees !== 'no-money', (u: User) => !boss(u) && own(u), (u: User) => !boss(u) && u.sees === 'no-money'];
  /** Out in the field, or not for money: he sees what's his, and no prices. */ const MONEY = ['invoices', 'reporting', 'opportunities.4', 'dashboard.3', 'field.3'], kept = (u: User) => !boss(u) && (own(u) || u.sees === 'no-money'), shuts = () => S().users.filter(kept).forEach((u) => S().setRights(u.id, { only: true, off: [...new Set([...rightsOf(S(), u).off, ...MONEY])] }));
  const deep = !p.from, one = () => S().users.find((u) => u.id === p.from && !boss(u)) ?? [...S().users].filter((u) => !boss(u)).sort((a, b) => rightsOf(S(), b).off.length - rightsOf(S(), a).off.length)[0];
  return sheet({ veil: 'people', page: () => '/settings/staff', of: (i) => of(deep ? (u) => (u.title ?? '').split(',')[0] === p.words[i] : plain[i] ?? (() => false)), how(e, at) { rise(e, at, 16); glow(e, at + 80, '124 58 237', 800); }, all: () => all(ROW), gap: 70,
    settles: shuts, async last(c) {
      const u = one(); if (!u) return; const was = rightsOf(S(), u).off; S().setRights(u.id, { only: false, off: was.filter((x) => !MONEY.includes(x)) }); await c.go(`/settings/staff/${u.id}?tab=rights`); calm(); const T = '[data-tour="settings.toggles"]', l = all(`${T} div[data-id]`).slice(0, 14); l.forEach((e, i) => rise(e, i * 45, 14)); await c.wait(900);
      /* in front of him: only what's his, and the money goes off */ const seen = (e?: HTMLElement) => { for (let b = e?.parentElement; e && b && b.tagName !== 'BODY'; b = b.parentElement) if (b.scrollHeight > b.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(b).overflowY)) { const r = e.getBoundingClientRect(), q = b.getBoundingClientRect(), k = q.height / (b.offsetHeight || 1) || 1; b.scrollTo({ top: b.scrollTop + (r.top - q.top) / k - 170, behavior: 'smooth' }); return; } };
      const own1 = all(`${T} label`).find((e) => /assigned data/i.test(e.textContent ?? '')); if (own1) glow(own1, 0, '124 58 237', 900); S().setRights(u.id, { only: true }); await c.wait(1100); for (const k of MONEY.slice(0, 2)) { const e = all(`${T} div[data-id]`).find((x) => x.dataset.id === k); seen(e); await c.wait(650); if (e) glow(e, 0, '124 58 237', 1000); S().setRights(u.id, { off: [...rightsOf(S(), u).off, k] }); await c.wait(750); } shuts(); } });
}
/** The page for the boss: every card counts up to its number. A big business that has its own page gets that one, everybody else a report out of what he has. */
const REPORT = 'Your numbers', CUT = ['money', 'bills', 'sources', 'people', 'deals', 'calls'];
export function numbersPage(p: Part): string { const s = S(); if (p.page === '/') { s.openDashboard(p.from!); return '/'; } const r = s.reports.find((x) => x.id === p.from) ?? s.reports.find((x) => x.name === REPORT) ?? s.addTo('reports', { name: REPORT, parts: CUT, createdAt: new Date().toISOString() }); s.setFocus('report', r.id); return '/reporting'; }
function numbers(p: Part): Up {
  const board = p.page === '/', cards = () => (board ? all('[data-tour="dashboard.page"] section[data-widget]') : all('[data-tour="reporting.tabs"] [data-id]').filter((e) => /^part_/.test(e.dataset.id ?? '')));
  /** The big number on a card, not the days under its bars. */ const big = (e: HTMLElement) => [...e.querySelectorAll<HTMLElement>('p')].find((x) => /text-\[(?:28|30|32)px\]/.test(x.className));
  return sheet({ veil: 'numbers', page: () => numbersPage(p),
    of: (i) => cards().filter((e) => (board ? e.getAttribute('aria-label') === p.words[i] : e.dataset.id === `part_${(S().reports.find((x) => x.id === p.from)?.parts ?? CUT)[i]}`)), how(e, at) { grow(e, at, { y: 0, from: 0.9 }); glow(e, at + 80); counts(big(e), 1100, at + 120); }, async first() { cards().forEach((e) => empty(big(e))); }, all: cards, gap: 160 });
}

const HOW: Partial<Record<Part['kind'], (p: Part) => Up>> = { sees: people, report: numbers, pipeline: board, automation, object: rows, calendar: days, form: asks, agent: phone, bill: bills };
/** How this part builds itself. */
export const upOf = (p: Part): Up | undefined => HOW[p.kind]?.(p);
