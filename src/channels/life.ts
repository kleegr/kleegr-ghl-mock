/**
 * What comes back once a post is out: somebody who saw it writes a message on Instagram or Facebook, and it lands in the one inbox like everything else. The likes and the comments under it
 * come by themselves (marketing/social/posts.ts, more/postTalk.ts). Only for what was posted here just now, and only as long as it stands.
 */
import type { Channel, Contact, ID } from '@/types';
import type { SocialPost } from '@/data/office';
import { roll } from '@/data/rand';
import { isMade } from '@/store/base';
import { useStore } from '@/store/useStore';
import { swoosh } from '@/people/sound';
import { answerTo } from '@/people/status';
import { personOf } from '@/people/who';
import { useLive } from '@/people/live';
import { useCall } from '@/people/call';
import { people } from '@/people/think';
import { calm } from '@/modules/studio/make';
import { near } from '@/canvas/near';
import { topic } from './art';

const S = useStore.getState, done = new Set<ID>(); let jobs: ReturnType<typeof setTimeout>[] = [], last = 0;
/** Something is on its way that he should still see: whoever writes after his post, the answer to his WhatsApp, a call that's on. The show stands still so long (director/wire.ts). */
let until = 0; const stays = (ms: number) => { until = Math.max(until, Date.now() + ms * people.pace); };
/** The answer that just came gets the light, not the small number that changed with it. */
const lit = (id: ID) => { if (typeof document === 'undefined') return; let n = 0; const t = setInterval(() => { const e = document.querySelector?.(`[data-shell] [data-id="${id}"]`); if (e || ++n > 8) clearInterval(t); if (e && near.may() /* on the one page only while the AI does something, never because of his own finger */) near.look(e, false, true); }, 90); };
export const awaits = (): boolean => !!useCall.getState().call || Date.now() < until;
const isOut = (p: SocialPost) => p.status === 'planned' && !p.waits && +new Date(p.at) <= Date.now() + 300;
/** Who writes: somebody he knows, who isn't in the comments already and nobody is talking with right now. */
function writer(p: SocialPost): Contact | undefined { const s = S(), l = s.contacts.filter((c) => c.firstName && c.lastName && !c.dnd && c.id !== useLive.getState().mine), from = Math.floor(roll(p.id) * s.contacts.length), names = new Set([0, 1, 2, 3, 4].map((i) => s.contacts[(from + i * 7) % s.contacts.length]?.id)), at = Math.floor(roll(`${p.id}dm`) * l.length); const row = l.map((_, i) => l[(at + i) % l.length]), talks = (c: Contact) => s.conversations.find((v) => v.contactId === c.id), quiet = row.filter((c) => !names.has(c.id) && !(+new Date(talks(c)?.lastMessageAt ?? 0) > Date.now() - 3e5)); return quiet.find((c) => talks(c) && !talks(c)!.unread) /* somebody he wrote with before: no first hello from an automation, the AI has the answer ready */ ?? quiet[0]; }
/** What he writes: he says where he saw it, then his question. */
export const saw = (p: SocialPost, c: Contact): string => { const s = S(), t = topic(p, s), hi = `Hi! I just saw your ${p.kind === 'reel' ? 'Reel' : p.kind === 'story' ? 'story' : 'post'}`; return t ? `${hi} about ${t}. ${calm(s) ? ['Can you tell me more?', 'How does it work with you?'][Math.floor(roll(`${p.id}q`) * 2)] : ['What does it cost?', 'How much is it?', 'I need that too. What does it cost?'][Math.floor(roll(`${p.id}q`) * 3)]}` : `${hi}. ${/\b(?:sunday|motzei|open(?:ings?)?|closed|off|sale|special)\b|%/i.test(p.text) ? answerTo({ words: p.text } as Parameters<typeof answerTo>[0], c) : personOf(c).asks.replace(/^(?:hi|hello|hey)[,!.]? +/i, '').replace(/^./, (x) => x.toUpperCase())}`; };
export const where = (p: SocialPost): Channel | undefined => (['instagram', 'facebook'] as const).find((x) => p.to.includes(x) && !p.failed?.includes(x));

function goes(p: SocialPost) {
  done.add(p.id); const on = where(p); if (!on || Date.now() - last < 4e4) return; last = Date.now(); stays(10_500);
  jobs.push(setTimeout(() => { const s = S(), now = s.posts.find((x) => x.id === p.id), c = now && writer(now); if (!now || !c || useCall.getState().call) return; const m = s.hear(c.id, saw(now, c), { channel: on }); swoosh(); stays(7000); if (!s.toasts.some((x) => x.wrote)) s.pushToast({ title: '', variant: 'info', wrote: { who: c.id, on: on as 'instagram' | 'facebook', words: m.body } }); }, 9500 * people.pace));
}
export function startPosts(): () => void {
  S().posts.forEach((p) => isOut(p) && done.add(p.id)); let rev = S().demoRevision, visitor = S().visitor;
  const look = () => { const s = S(); if (s.onlyHeld) return; s.posts.forEach((p) => { if (!done.has(p.id) && isMade(p.id) && isOut(p)) goes(p); }); };
  const t = setInterval(look, 5000), off = useStore.subscribe((s, was) => { if (s.demoRevision !== rev || s.visitor !== visitor) { rev = s.demoRevision; visitor = s.visitor; jobs.forEach(clearTimeout); jobs = []; done.clear(); last = until = 0; s.posts.forEach((p) => isOut(p) && done.add(p.id)); } else if (s.posts !== was.posts) look(); if (s.messages !== was.messages && s.messages.length > was.messages.length) { const m = s.messages.at(-1)!; if (m.event || m.comment_ || s.plan.kit !== was.plan.kit || s.messages[was.messages.length - 1] !== was.messages.at(-1) /* his whole business came in, nobody wrote */) return; if (m.direction === 'outbound') { if (!m.auto) stays(8500); } else if (Date.now() < until) { stays(4500); lit(m.id); } } });
  const calls = useCall.subscribe((s, was) => { if (was.call && !s.call) stays(5000); }); /* what was said is being written up */
  return () => { clearInterval(t); off(); calls(); jobs.forEach(clearTimeout); jobs = []; };
}
