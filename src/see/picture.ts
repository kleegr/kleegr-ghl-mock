/**
 * The real picture, step by step: he asks ONE question (may I take it and email it to you, Kleegr keeps it), somebody says yes, he takes out his phone, three, two, one, the camera really takes it, they
 * see it, they say where to email it, and whether a child is in it. Then it's handed to `keep` (keep.ts). No yes, no picture. A no is easy, ends it at any moment, also right after, and nothing is kept.
 * No email given: they've seen it and it's gone. Until it's handed over the picture and what they wrote live in this page's memory only and go as soon as they walk away.
 * On a device that may not keep anything (`saves()` false: somebody's own computer) he only takes it and shows it, as before.
 */
import type { Part } from './camera';
import type { One } from './watch';
import type { Face } from './engine/net';

export type Moment = 'rest' | 'asks' | 'phone' | 'count' | 'snap' | 'shows' | 'who' | 'kept';
/** Is a child in the picture? 'all' = nobody under 18, 'parent' = yes, and the one who answers is the parent. Anything else isn't kept. */
export type Grown = 'all' | 'parent'; export type By = 'press' | 'voice';
export interface At { is: Moment; /** 3, 2, 1 */ n: number; /** What he says to it. */ say: string; /** The picture, while it's shown. */ url: string; wide: boolean; until: number; /** Whom it's for, as it stands on the glass right now. Empty as soon as it's kept or they're gone. */ name: string; email: string; /** What isn't right with it yet. */ bad: string }
export interface Told { is: 'asks' | 'phone' | 'count' | 'snap' | 'shows' | 'who' | 'kept' | 'putaway'; say: string; n?: number; url?: string; why?: 'no' | 'time' | 'left' | 'done' | 'camera' }
export interface Shot { url: string; wide: boolean; blob?: Blob; free(): void }
/** What is handed over: the picture, whom it's for, and what exactly they said yes to. */
export interface Given { blob: Blob; name: string; email: string; /** The question as it stood on the glass. */ asked: string; yes: By; grown: Grown }
interface Kit { /** The camera sees something. */ ready(): boolean; many(): boolean; snap(): Promise<Shot | null>; tell(e: Told): void; changed(): void; now?(): number; /** May this device keep pictures for Kleegr? */ saves?(): boolean; /** Hands it over, sent only after `wait`; gives its number. */ keep?(g: Given, wait: number): Promise<string>; forget?(id: string): Promise<void>; /** Somebody stands there. */ here?(): boolean }
/** His words, short. Whoever gives him his voice may change them (`picture.words`). */
export const WORDS = {
  asks: 'May I take a picture of you and email it to you?', asksMany: 'May I take a picture of all of you and email it to you?', who: 'Where should I email it?', kept: 'Got it. It comes to your email after the show.', lost: 'I can\u2019t keep it right now. Snap it with your own phone.',
  /** Where nothing is kept. */ onlyAsks: 'Should I take a picture of you?', onlyAsksMany: 'Should I take a picture of all of you?', onlyShows: 'Look at that! Take out your phone and snap it.',
  phone: 'Okay! Look up here.', again: 'One more. Look up here.', shows: 'Look at that! Should I email you this one?', no: 'No problem.', bye: '', blind: 'I can\u2019t see right now, so no picture.', failed: 'That one didn\u2019t work. Want to try again?',
};
/** The small line under the question: with the question it's all they say yes to. */
export const FINE = 'Kleegr keeps it and emails it to you after the show.';
const ASKS = 15e3, PHONE = 1700, BEAT = 950, SHOWS = 45e3, WHO = 60e3, KEPT = 10e3, TOUCH = 4e3;
const blank = { name: '', email: '', bad: '' };
export const isMail = (v: string): boolean => v.length <= 100 && /^[^\s@<>"',;:()]+@(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(v);
/** gmial.com, gmail.con, yahoo.co: what he most likely meant, or ''. Only offered, never changed by itself. */
export function meant(v: string): string {
  const [a, d = ''] = v.toLowerCase().split('@'); if (!a || !d) return ''; const [first, ...rest] = d.split('.'), end = rest.join('.'); if (d === 'mail.com' || d === 'ymail.com') return '';
  const near = (x: string, y: string) => { if (x === y || Math.abs(x.length - y.length) > 1) return x === y; if ([...x].sort().join('') === [...y].sort().join('')) return true; let i = 0; while (i < x.length && x[i] === y[i]) i++; const j = x.length > y.length ? 1 : 0, k = y.length > x.length ? 1 : 0; return x.slice(i + (j || !k ? 1 : 0)) === y.slice(i + (k || !j ? 1 : 0)); };
  const big = ['gmail', 'yahoo', 'hotmail', 'outlook', 'icloud', 'aol'].find((x) => (x.length > 3 ? near(first, x) : first === x)); if (!big) return /\.(?:con|cmo|ocm|vom|comm)$/.test(d) ? `${a}@${d.replace(/\.\w+$/, '.com')}` : '';
  const good = `${a}@${big}.com`; return d === `${big}.com` || (first === big && /^(?:co\.\w\w|\w\w|com\.\w\w)$/.test(end) && !/^(?:co|cm|om)$/.test(end)) ? '' : good;
}
export class Picture {
  at: At = { is: 'rest', n: 0, say: '', url: '', wide: false, until: 0, ...blank }; words = { ...WORDS }; /** Somebody of these said no: he doesn't ask them again. */ refused = false; /** How many were taken with these. */ took = 0;
  private t: ReturnType<typeof setTimeout> | undefined; private shot: Shot | null = null; private turn = 0; private by: By = 'press'; private asked = ''; private id = ''; private touched = -1e9; private gone: ReturnType<typeof setTimeout> | undefined;
  constructor(private kit: Kit) {}
  /** This one is taken to be emailed. */ get saves(): boolean { return !!this.kit.keep && !!this.kit.saves?.(); }
  private now() { return this.kit.now?.() ?? Date.now(); }
  private go(is: Moment, say: string, then?: () => void, ms = 0, more: Partial<At> = {}) { clearTimeout(this.t); this.at = { ...this.at, is, say, n: 0, until: ms ? this.now() + ms : 0, ...more }; this.kit.changed(); if (then) this.t = setTimeout(then, ms); }
  private drop() { this.shot?.free(); this.shot = null; this.at = { ...this.at, url: '', ...blank }; }
  private question() { const w = this.words, many = this.kit.many(); return this.saves ? (many ? w.asksMany : w.asks) : many ? w.onlyAsksMany : w.onlyAsks; }
  /** He asks. False: he can't see, somebody said no before, or it's going on already. */
  ask(): boolean { if (this.at.is !== 'rest' || this.refused || !this.kit.ready()) return false; const say = this.question(); this.asked = this.saves ? `${say} ${FINE}` : say; this.go('asks', say, () => this.end('time'), ASKS); this.kit.tell({ is: 'asks', say }); return true; }
  /** A clear yes to his question, or somebody asked for a picture by themselves. */
  yes(asked = false, by: By = 'press'): boolean { if (this.at.is !== 'asks' && !(asked && (this.at.is === 'rest' || this.at.is === 'shows'))) return false; if (!this.kit.ready()) { this.end('camera'); return false; } /* "take a picture of me" without his question: that's a yes to a picture, not yet to keeping it. He asks the whole question first */ if (this.at.is === 'rest' && this.saves) return this.ask() || ((this.refused = false), this.ask()); if (this.at.is === 'asks') this.by = by; this.refused = false; this.out(this.took ? this.words.again : this.words.phone); return true; }
  /** No, stop, not me: from any of them, at any moment before it's taken. */
  no(): void { if (this.at.is === 'rest') return; if (this.id) { void this.kit.forget?.(this.id); this.id = ''; } if (this.at.is !== 'shows' || this.saves) this.refused = true; this.end('no'); }
  again(): boolean { return this.at.is === 'shows' ? this.yes(true) : false; }
  /** Whom it's for: from the keys on the glass, or what the voice heard. Only what's given changes. */
  who(x: { name?: string; email?: string } = {}): boolean {
    if (!this.saves || !this.shot || (this.at.is !== 'shows' && this.at.is !== 'who')) return false; const first = this.at.is !== 'who', c = (v: string, n: number) => v.replace(/[\u0000-\u001f<>{}]/g, ' ').replace(/\s+/g, ' ').slice(0, n);
    const more = { ...(x.name === undefined ? {} : { name: c(x.name, 60).trimStart().replace(/(^|[\s-])(\p{Ll})/gu, (_, a: string, b: string) => a + b.toUpperCase()) }), ...(x.email === undefined ? {} : { email: c(x.email, 100).replace(/ /g, '').toLowerCase() }), bad: '' }; this.touched = this.now();
    this.go('who', this.words.who, () => this.end('time'), WHO, more); if (first) this.kit.tell({ is: 'who', say: this.words.who }); return true;
  }
  /** What's missing before it can be kept, or ''. */
  missing(): string { const { name, email } = this.at; return name.trim().length < 2 ? 'Your name is missing.' : !email ? 'Your email is missing.' : !isMail(email) ? (email.includes('@') ? 'That isn\u2019t a whole email yet.' : 'The @ is missing.') : ''; }
  /** They looked at it, it's right, and nobody in it is under 18, or their parent says yes. Now it's kept. */
  async save(grown: Grown): Promise<boolean> {
    if (this.at.is !== 'who' || !this.shot?.blob || (grown !== 'all' && grown !== 'parent')) return false; const bad = this.missing(); if (bad) { this.touched = this.now(); this.at = { ...this.at, bad }; this.kit.changed(); return false; }
    const me = ++this.turn, g: Given = { blob: this.shot.blob, name: this.at.name.trim(), email: this.at.email, asked: this.asked, yes: this.by, grown }; this.go('kept', this.words.kept, () => this.end('done'), KEPT, blank);
    const id = await this.kit.keep!(g, KEPT + 1000).catch(() => ''); if (me !== this.turn) { /* they said no, or left, in this very moment */ if (id && this.refused) await this.kit.forget?.(id); return !this.refused; }
    if (!id) { this.go('shows', this.words.lost, () => this.end('time'), SHOWS); this.kit.tell({ is: 'shows', say: this.words.lost, url: this.at.url }); return false; } this.id = id; this.kit.tell({ is: 'kept', say: this.words.kept }); return true;
  }
  away(): void { if (this.at.is !== 'rest') this.end('done'); }
  /** They walked off: nobody else gets to see it, and the next ones may be asked again. */
  /** `now`: the page already begins with the next visitor. */
  left(now = false): void {
    clearTimeout(this.gone); const typed = now ? 0 : this.touched + TOUCH - this.now(); // right at the glass, bent over the keys, the camera doesn't see him: as long as he writes he's there
    if (this.at.is === 'who' && typed > 0) { this.gone = setTimeout(() => { if (this.at.is === 'who' && !this.kit.here?.()) this.left(); }, typed); return; } if (this.at.is !== 'rest') this.end('left'); this.refused = false; this.took = 0; this.id = '';
  }
  /** The camera went dark or was pulled out. */
  blind(): void { if (this.at.is === 'asks' || this.at.is === 'phone' || this.at.is === 'count') this.end('camera'); }
  /** A finger while it's shown: they're still looking. */
  stays(): void { this.touched = this.now(); const ms = this.at.is === 'shows' ? SHOWS : this.at.is === 'who' ? WHO : 0; if (ms) { clearTimeout(this.t); this.at = { ...this.at, until: this.now() + ms }; this.t = setTimeout(() => this.end('time'), ms); } }
  private out(say: string) { this.drop(); this.turn++; this.go('phone', say, () => this.count(3), PHONE); this.kit.tell({ is: 'phone', say }); }
  private count(n: number) { if (!n) { void this.take(); return; } this.go('count', String(n), () => this.count(n - 1), BEAT, { n }); this.kit.tell({ is: 'count', n, say: ['', 'One', 'Two', 'Three'][n] }); }
  private async take() {
    const me = this.turn; this.go('snap', ''); this.kit.tell({ is: 'snap', say: '' }); const s = await this.kit.snap().catch(() => null);
    if (me !== this.turn || this.at.is !== 'snap') { s?.free(); return; } // somebody said no in this very moment
    if (!s) { this.go('asks', this.words.failed, () => this.end('time'), ASKS); this.kit.tell({ is: 'asks', say: this.words.failed }); return; }
    const say = this.saves && s.blob ? this.words.shows : this.words.onlyShows; this.shot = s; this.took++; this.go('shows', say, () => this.end('time'), SHOWS, { url: s.url, wide: s.wide }); this.kit.tell({ is: 'shows', say, url: s.url });
  }
  private end(why: NonNullable<Told['why']>) { this.turn++; clearTimeout(this.gone); this.id = ''; this.drop(); this.go('rest', ''); this.kit.tell({ is: 'putaway', why, say: why === 'no' ? this.words.no : why === 'camera' ? this.words.blind : this.words.bye }); }
}

/** Which part of the camera's picture becomes the picture: everybody who stands there, with room for a hat above and their shoulders. ratio = width : height of the whole upright picture. */
export function frame(group: Pick<One, 'x' | 'y' | 'w' | 'h'>[], ratio: number): Part & { wide: boolean } {
  const l = group.length ? group : [{ x: 0.5, y: 0.42, w: 0.12, h: 0.12 * ratio }], hs = Math.max(...l.map((p) => p.h)), x0 = Math.min(...l.map((p) => p.x - p.w * 1.35)), x1 = Math.max(...l.map((p) => p.x + p.w * 1.35)), y0 = Math.min(...l.map((p) => p.y - p.h * 1.9)), y1 = Math.max(...l.map((p) => p.y + p.h * 2.3)), wide = (x1 - x0) * ratio > (y1 - y0) * 0.95;
  // three to four standing, or four to three lying. All of it in units of the height, then into the picture, never over its edge
  const as = wide ? 4 / 3 : 3 / 4; let H = Math.max(y1 - y0, ((x1 - x0) * ratio) / as, hs * 3.2), W = H * as; const k = Math.min(1, 1 / H, ratio / W); H *= k; W *= k; const w = W / ratio, cx = (x0 + x1) / 2, cy = Math.max(y0 + H / 2, Math.min((y0 + y1) / 2, 1));
  return { x: Math.min(1 - w, Math.max(0, cx - w / 2)), y: Math.min(1 - H, Math.max(0, cy - H / 2)), w, h: H, wide };
}
/** The finished picture is looked at whole and once more in four overlapping parts, twice as near: somebody far behind is too small in the whole. */
export const NEAR: Part[] = [0, 0.42].flatMap((y) => [0, 0.42].map((x) => ({ x, y, w: 0.58, h: 0.58 })));
/** All faces of it. What a part shows counts only when it's small and not a piece of somebody big (an edge can cut through him). */
export function gather(whole: Face[], parts: Face[][]): Face[] {
  const out = [...whole], big = Math.max(0, ...whole.map((f) => f.w)); parts.forEach((l, i) => { const p = NEAR[i]; for (const f of l) { const g = { ...f, x: p.x + f.x * p.w, y: p.y + f.y * p.h, w: f.w * p.w, h: f.h * p.h }; if ((!big || g.w < big * 0.55) && !out.some((o) => Math.abs(o.x - g.x) < Math.max(o.w, g.w) * 0.75 && Math.abs(o.y - g.y) < Math.max(o.h, g.h) * 0.9)) out.push(g); } }); return out;
}
/** Faces in the finished picture that didn't ask for it: much smaller (far behind), or walking through. They're made unclear before anybody sees it. `faces` in parts of the picture, `walks` in the same. */
export function strangers(faces: Face[], walks: { x: number; y: number; w: number }[] = []): Face[] { const big = Math.max(0, ...faces.map((f) => f.w)); return faces.filter((f) => f.w < big * 0.55 || walks.some((s) => Math.abs(s.x - f.x) < f.w * 0.7 && Math.abs(s.w / f.w - 1) < 0.5)); }
