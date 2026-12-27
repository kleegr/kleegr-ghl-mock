/**
 * One inbox for everything: what somebody writes under a post he just made stands in the inbox too, with the post it's about. Whoever answers there has answered under the post, and the other
 * way round. Hidden or taken back, it's gone in both. Only what's made here in front of him: the posts from before keep their comments where they are, else an inbox full of old ones comes up.
 */
import type { Channel, Contact, ID, Message } from '@/types';
import type { PostTalk, SocialPost } from '@/data/office';
import { isMade } from '@/store/base';
import { useStore } from '@/store/useStore';
import { fullName } from '@/utils';
import { out, talkOf } from '@/modules/marketing/more/postTalk';

const S = useStore.getState, at = (p: SocialPost): Channel | undefined => (['instagram', 'facebook'] as const).find((x) => p.to.includes(x) && !p.failed?.includes(x));
/** A comment whose answer stood in both places already. Goes it out of one, it goes out of the other. */
const both = new Set<ID>(); let busy = false;
const put = (p: SocialPost, id: ID, x: Partial<PostTalk>) => S().changeIn('posts', p.id, { talk: talkOf(p, S()).map((t) => (t.id === id ? { ...t, ...x } : t)) });
const gone = (l: Message[]) => { const ids = new Set(l.map((m) => m.id)); useStore.setState((s) => { const conversations = s.conversations.flatMap((c) => { if (!c.messageIds.some((i) => ids.has(i))) return [c]; const messageIds = c.messageIds.filter((i) => !ids.has(i)), last = s.messages.filter((m) => messageIds.includes(m.id)).pop(); return last ? [{ ...c, messageIds, lastMessageAt: last.createdAt }] : []; }); return { messages: s.messages.filter((m) => !ids.has(m.id)), conversations }; }); };

/** Makes both places say the same. Does nothing when they do already. */
export function match(): void {
  if (busy || S().onlyHeld) return; busy = true;
  try {
    const mine = S().messages.filter((m) => m.comment_), left = mine.filter((m) => !S().posts.some((p) => p.id === m.comment_!.post)); if (left.length) gone(left);
    for (const p of S().posts) {
      if (!isMade(p.id) || !out(p)) continue; const on = at(p); if (!on) continue;
      for (const t of talkOf(p, S())) {
        const l = S().messages.filter((m) => m.comment_?.id === t.id), his = l.find((m) => m.direction === 'inbound'), ours = l.find((m) => m.direction === 'outbound');
        if (t.hidden) { if (l.length) gone(l); both.delete(t.id); continue; }
        const c: Contact | undefined = S().contacts.find((x) => fullName(x) === t.who); if (!c) continue; const mark = { post: p.id, id: t.id };
        if (!his) { S().commented(c.id, t.words, { channel: on, comment_: mark }); continue; }
        if (both.has(t.id)) { if (t.answer && !ours) { both.delete(t.id); put(p, t.id, { answer: undefined }); } else if (!t.answer && ours) { both.delete(t.id); gone([ours]); } else if (!ours) both.delete(t.id); continue; }
        if (t.answer && !ours) { S().commented(c.id, t.answer, { channel: on, comment_: mark, ours: true }); both.add(t.id); continue; }
        // he answered in the inbox: the last thing they wrote is this comment
        if (!t.answer) { const talk = S().messages.filter((m) => m.conversationId === his.conversationId && !m.event), i = talk.findIndex((m) => m.id === his.id), next = talk.slice(i + 1).find((m) => m.direction === 'inbound'), a = talk.slice(i + 1, next ? talk.indexOf(next) : undefined).find((m) => m.direction === 'outbound' && !m.draft && !m.auto && !m.comment_ && m.channel === on); if (a) { useStore.setState((s) => ({ messages: s.messages.map((m) => (m.id === a.id ? { ...m, comment_: mark } : m)) })); put(p, t.id, { answer: a.body }); both.add(t.id); } }
        else if (ours) both.add(t.id);
      }
    }
  } finally { busy = false; }
}
export function startUnder(): () => void {
  let t: ReturnType<typeof setTimeout> | undefined; const soon = () => { if (!busy) { clearTimeout(t); t = setTimeout(match, 60); } };
  const every = setInterval(() => { const n = Date.now(); if (S().posts.some((p) => isMade(p.id) && out(p) && n - +new Date(p.at) < 9e5)) match(); }, 1500), off = useStore.subscribe((s, was) => { if (s.visitor !== was.visitor || s.demoRevision !== was.demoRevision) both.clear(); if (s.posts !== was.posts && !busy && s.messages.some((m) => m.comment_ && !s.posts.some((p) => p.id === m.comment_!.post))) { match(); return; } /* the post is gone, and what stood under it in the same moment: nobody opens a talk that's just going */ if ((s.posts !== was.posts || s.messages !== was.messages) && s.posts.some((p) => isMade(p.id))) soon(); });
  return () => { clearInterval(every); clearTimeout(t); off(); };
}
