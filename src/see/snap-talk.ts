/**
 * WHEN THE PICTURES BEGIN AND END, and what is said about the camera. The pictures themselves: snaps.ts.
 *   his first sentence, said or written, or his first touch    it begins, with whoever stands nearest and looks
 *   the one mind leads (src/mind)                             his sentences come from there: mind.ts
 *   he goes (the visit is over, frame/alone.ts)                it ends. What's best of him lies with the email for our team the whole time (modules/after), so nothing has to happen when he turns his back
 *   "don't save", or a child (agents/learn: klNoKeep)          all of it is gone, and nothing comes after it. The father comes then: it begins anew with him
 *   "no pictures", "turn that camera off"                      only the pictures are gone, the talk goes on
 *   "are you recording me?"                                    the truth. In writing right here (`klSnap.answers`), out loud by the one who talks: he hears it when his line opens (`see.tells`)
 */
import { lead, state } from '@/agents/mind';
import { useAlone } from '@/frame/alone';
import { see, TELLS } from './index';
import { stops, wonders, type Packet } from './snaps';
import { heard } from './mind';

interface Turn { who: string; text: string }
interface Around { klTalk?: { memory: { turns: Turn[] }; times: { he: number }; line: { on: boolean; paper?: boolean; know(w: string): void } }; klNoKeep?: boolean; klHear?: { now?(): { open?: boolean } }; klAfter?: { camera?(l: { blob: Blob; kind: 'talk' | 'smile' | 'badge' }[], b?: { name?: string; company?: string; words?: string }): Promise<void> } }
const around = () => globalThis as Around, there = () => { const m = useAlone.getState().mode; return m !== 'empty' && m !== 'plays'; };

/** Surer than that, a name read off a badge counts as his. Less: it only stands with everything else on the badge. */ export const SURE = 0.85;
/** To the email for our team. */
function best({ pictures, badge }: Packet): void {
  const l = pictures.map(({ blob, is }) => ({ blob, kind: is === 'smiles' ? 'smile' as const : 'talk' as const })), known = !!badge && badge.sure >= SURE;
  void around().klAfter?.camera?.([...l, ...(badge?.blob ? [{ blob: badge.blob, kind: 'badge' as const }] : [])], badge ? { ...(known && badge.name ? { name: badge.name } : {}), ...(known && badge.company ? { company: badge.company } : {}), words: badge.words } : undefined);
  /* he holds it up himself: then he wants it read. One that only hangs on him is never brought up */ if (badge?.up && known && badge.name.includes(' ') && !told) { const line = around().klTalk?.line, m = lead(), know = m ? (state() !== 'off' ? m.note?.bind(m) : undefined) : line?.on && !line.paper ? line.know.bind(line) : undefined; if (know) { told = true; know(`[camera] He's holding his badge up to you. The name on it: "${badge.name}"${badge.company ? `, his company: "${badge.company}"` : ''}. Use it once, as somebody does who just read it.`); } }
}
let told = false;
/** For whoever writes: no pictures of him, or the truth about the camera. '' = that's not what he said. */
function answers(w: string): string {
  if (stops(w)) { see.snaps.no(); return 'OK, no pictures of you.'; } if (!wonders(w)) return '';
  /* it went off a minute ago, and there are pictures of him: then no would be a lie */ const has = !!see.snaps.shots.length || !!see.snaps.badge; if (!see.lens && !has) return `No, there\u2019s no camera on here.${around().klNoKeep ? '' : ' What we talk about is kept in writing, for our team only.'}`;
  return (see.takes || has) && !around().klNoKeep ? 'Yes. There\u2019s a camera up here, and it takes a few pictures while we talk, for our team only. Say \u201cno pictures\u201d and they\u2019re gone.' : 'There\u2019s a camera up here, so I notice when somebody stops by. It\u2019s taking no pictures of you.';
}
/** Runs as long as the page is there. */
export function starts(): () => void {
  let was = there(), kept = false, seen: Turn | undefined, text = '', said = -1e9; Object.assign(window, { klSnap: { answers } });
  see.wires({ best, speaks: () => { const h = around().klHear?.now?.(), t = around().klTalk; return performance.now() - Math.max(said, heard.at, t && !t.line.paper ? t.times.he : -1e9) < 900 || !!h?.open; } });
  let badge: Turn | undefined; const hears = () => { const l = around().klTalk?.memory.turns ?? [], z = l.at(-1); if (z && z !== badge && z.who !== 'screen' && /\b(?:badge|name ?tag)\b/i.test(z.text)) { badge = z; see.snaps.seeks(); } let x: Turn | undefined; for (let i = l.length - 1; i >= 0 && !x; i--) if (l[i].who === 'he' && l[i].text.trim()) x = l[i]; if (!x || (x === seen && x.text === text)) return; seen = x; text = x.text; if (!there()) return; said = performance.now(); if (stops(x.text)) { see.snaps.no(); return; } see.snaps.with(); };
  const goes = () => { told = false; see.snaps.ends(); }, touch = (e: Event) => { if (e.isTrusted || 'klCamera' in globalThis) see.snaps.with(); };
  const t = setInterval(() => { const no = !!around().klNoKeep; if (no && !kept) see.snaps.no(); if (!no && kept) goes(); kept = no; if (!no && !lead()) hears(); see.snaps.tick(); }, 250);
  const off = useAlone.subscribe(() => { const is = there(); if (was && !is) { goes(); seen = [...(around().klTalk?.memory.turns ?? [])].reverse().find((x) => x.who === 'he'); text = seen?.text ?? ''; } was = is; });
  /* it comes on, goes off, or he wants none, in the middle of a talk: whoever talks has to know it, else his answer isn't true. The first word about it comes with the line itself (him.ts) */
  let told_ = '', of: unknown; const says = setInterval(() => { if (lead()) return; const l = around().klTalk?.line, w = see.tells(); if (!l?.on || l.paper) { of = undefined; return; } if (of !== l) { of = l; told_ = see.camera === 'on' ? w : TELLS.off; } if (w !== told_) { told_ = w; l.know(w); } }, 1000);
  addEventListener('pointerdown', touch, true); addEventListener('keydown', touch, true);
  return () => { clearInterval(t); clearInterval(says); off(); removeEventListener('pointerdown', touch, true); removeEventListener('keydown', touch, true); };
}
