/**
 * PICTURES OF THE VISITOR (Chaim, Dec 27, 3:29 PM: how he's talking, how he's smiling, and a close-up of his badge if possible). The sign for it hangs at the camera, so the screen itself shows nothing. They're for the one email to our team, and for nobody else.
 * From his first sentence or his first touch until he goes it takes some, and keeps the best three to five (best.ts). Only of whoever talks with it: who walks by or stands beside him is cut off, or that picture is left out.
 * A child: nothing. "Don't save", or he doesn't want pictures: all of them are gone in that moment, and none come after it.
 * Only the steps, with everything from outside handed in, so the checks can play it with a clock of their own (scripts/check-snaps.mjs). What starts and ends it: snap-talk.ts. The camera: index.ts and take.ts. The badge: badge.ts.
 */
import { chosen, takes, type Has, type Kind } from './best';

/** 'rest' nobody's here · 'on' somebody talks with it · 'no' not with this one. */
export type Is = 'rest' | 'on' | 'no';
export interface Shot extends Has { blob: Blob; w: number; h: number }
export interface Badge { /** The close-up. */ blob: Blob | null; name: string; company: string; /** Everything on it. */ words: string; /** How well it was read, 0 to 1. */ sure: number; /** He holds it up to the camera, it doesn't only hang on him. */ up: boolean }
/** What there is of him right now, for the email. */
export interface Packet { pictures: { blob: Blob; is: Kind }[]; badge: Badge | null }
export interface Kit { now(): number; /** The camera sees. */ ready(): boolean; /** He said or touched something: whoever stands nearest and looks is the one. false: nobody's there, or it's a child. */ marks(): boolean; clears(): void; /** One try. */ snap(had: Shot[]): Promise<Shot | null>; /** One look for his badge. */ badge(): Promise<Badge | null>; /** There's something better, or nothing any more. */ changed(p: Packet): void }

const c_ = (w: string) => w.toLowerCase().replace(/[\u2018\u2019`]/g, "'").replace(/\s+/g, ' ').trim();
/** He doesn't want pictures of himself. */
export const stops = (said: string): boolean => { const w = c_(said); return w.split(' ').length < 16 && /\b(?:(?:stop|quit|enough|no more|don'?t (?:take|want|like|make|keep|send|save)|do not (?:take|want|keep|save)|delete|erase|throw (?:out|away)|get rid of|no) (?:it with )?(?:you to )?(?:take |taking |make |making |keep |to take |to keep )?(?:any |more |any more |the |my |those |these |me |a |of )*(?:pictures?|photos?|pics?)(?! (?:of (?:the|a|it)|on (?:the|my)|from))|(?:turn|switch|shut) (?:off )?(?:the |that |this |your )?camera(?: off)?|(?:stop|don'?t|do not|quit) (?:film|record|photograph)\w* (?:me|us)|(?:i don'?t want|i'd rather not) to be (?:film|record|photograph)\w*)\b/.test(w); };
/** "Are you recording me?", "Is there a camera?": he gets the truth (snap-talk.ts). Not when he asks what Kleegr does with calls, or about the cameras in his own store. */
export const wonders = (said: string): boolean => {
  const w = c_(said); if (w.split(' ').length > 16 || stops(w) || /\b(?:calls?|phones?|customers?|clients?|workers?|drivers?|trucks?|security|jobs?|site|(?:my|our) (?:store|shop|office|building|warehouse)|work with|hook up|connect)\b/.test(w)) return false;
  return /\b(?:is|are|am|was|will|do|does|did)n?'?t? (?:this|that|it|i|we|everything|all (?:of )?this|the talk|what (?:i|we) say|my voice|somebody|anybody|someone|anyone)\b.{0,24}\b(?:recorded|filmed|photographed|video ?taped|taped|videoed|watched|on camera|(?:recording|filming|watching|videoing)(?: (?:me|us|this|here|now|it|everything))?)\W*$/.test(w)
    || /\b(?:are|were|why are) you (?:\w+ )?(?:recording|filming|videoing|taping|photographing|watching)\b/.test(w) || /\bdo you (?:record|film|video|photograph|watch) (?:me|us|this|everything|people|everybody)\b/.test(w)
    || /\b(?:is|are|was) (?:there|that|this|the|it|your|you on) (?:\w+ ){0,2}cameras?\b|\bis (?:that|this|it) (?:thing )?a camera\b|\bdo you (?:have|use|got) (?:a |the |any )?cameras?\b|\b(?:where|what|why|who)(?:'?s| is| are| do you have| does)? (?:\w+ ){0,4}cameras?\b/.test(w)
    || /\b(?:are|were|did|do|will) you (?:\w+ )?(?:tak(?:e|ing)|keep(?:ing)?|sav(?:e|ing)|snap(?:ping)?) (?:any |a |some |my |our )?(?:pictures?|photos?|face)\b/.test(w) || /\b(?:can|do) you see (?:me|us)\b/.test(w);
};

/** From one try to the next. */ export const EVERY = 1300; /** So often it looks for a badge every other time. After that, or once it's read, only now and then. */ export const LOOKS = 14; /** Somebody said "badge": so long it looks for nothing else. */ export const SEEKS = 15e3;
export class Snaps {
  is: Is = 'rest'; shots: Shot[] = []; badge: Badge | null = null;
  private last = -1e9; private busy = false; private turn = 0; private n = 0; private looks = 0; private again = ''; private seek = -1;
  constructor(private kit: Kit) {}
  /** The best of him right now. */ get best(): Packet { return { pictures: chosen(this.shots).map(({ blob, kind }) => ({ blob, is: kind })), badge: this.badge }; }
  /** He said, wrote or touched something. */
  with(): void { if (this.is === 'no' || !this.kit.ready()) return; const his = this.kit.marks(); if (this.is === 'rest' && his) { this.is = 'on'; this.last = this.kit.now() - EVERY + 400; } }
  /** None of him, and what was taken goes, too. */
  no(): void { this.over('no'); }
  /** He's gone. What's best of him lies with the email already, and whoever sends it takes it from there (modules/after): nobody is told, so it can't be taken out of his hands a moment too early. It begins anew with the next one. */
  ends(): void { this.over('rest'); }
  private over(is: Is) { this.turn++; this.is = is; this.shots = []; this.badge = null; this.busy = false; this.n = this.looks = 0; this.seek = -1; this.again = ''; this.last = -1e9; this.kit.clears(); if (is === 'no') this.kit.changed(this.best); }
  /** "Hold your badge up", "here's my badge": he may be holding it up right now. */
  seeks(): void { if (this.is === 'on') this.seek = this.kit.now() + SEEKS; }
  /** Again and again, a few times a second. */
  tick(): void {
    /* with a handful of good ones it takes it easier */ const t = this.kit.now(), seeks = t < this.seek, every = seeks ? EVERY / 2 : this.shots.length > 5 && this.n > 24 ? EVERY * 3 : EVERY; if (this.is !== 'on' || this.busy || !this.kit.ready() || t - this.last < every) return; this.last = t; this.busy = true; const my = this.turn, done = () => { if (my !== this.turn) return false; this.busy = false; return this.is === 'on'; };
    // his badge every other time until it's read, then once in a while: he may hold it up later
    if (seeks || (this.n++ % 2 && (this.n % 8 === 0 || (this.looks < LOOKS && !(this.badge && this.badge.sure > 0.9))))) { this.looks++; void this.kit.badge().catch(() => null).then((b) => { if (done() && b) this.reads(b); }); return; }
    void this.kit.snap(this.shots).catch(() => null).then((x) => { if (!done() || !x) return; const g = takes(this.shots, x); if (!g) return; this.shots = [...this.shots.filter((y) => y !== g.out), x]; this.kit.changed(this.best); });
  }
  /** One was read. The better one stays. A name that comes twice the same is surer than one that came once. */
  private reads(b: Badge): void {
    const key = b.name.toLowerCase().replace(/[^\p{L}]/gu, ''); if (key && key === this.again) b = { ...b, sure: Math.min(0.99, b.sure + 0.12) }; if (key) this.again = key; const a = this.badge; if (b.up && b.sure > 0.8) this.seek = -1; /* now he holds it up: nearer, and the better close-up */ if (a && b.up && !a.up && b.name && b.name === a.name) { this.badge = { ...b, sure: Math.max(a.sure, b.sure), company: b.company || a.company }; this.kit.changed(this.best); return; }
    if (a && b.sure <= a.sure) { /* the same one, and now its company can be read as well */ if (a.name === b.name && b.company && !a.company) { this.badge = { ...a, company: b.company, words: b.words }; this.kit.changed(this.best); } return; }
    this.badge = a && a.name === b.name && a.company && !b.company ? { ...b, company: a.company } : b; this.kit.changed(this.best);
  }
}
