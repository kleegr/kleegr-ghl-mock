/** The comments under his posts: all of them in one list, or under one. Answer, hide, bring back. */
import { useState } from 'react';
import { CornerDownRight, EyeOff } from 'lucide-react';
import type { PostTalk, SocialPost } from '@/data/office';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { dayTime, INPUT, Pill, say } from '../../office/kit';
import { Logo } from '../Social';
import { talkOf } from './postTalk';

export function Under({ posts, one }: { posts: SocialPost[]; one?: boolean }) {
  const s = useStore(), [at, setAt] = useState(''), [words, setWords] = useState(''), l = posts.map((p) => s.posts.find((x) => x.id === p.id) ?? p).flatMap((p) => talkOf(p, s).map((t) => ({ p, t }))).sort((a, b) => +new Date(b.t.at) - +new Date(a.t.at));
  const put = (p: SocialPost, id: string, x: Partial<PostTalk>) => s.changeIn('posts', p.id, { talk: talkOf(p, s).map((t) => (t.id === id ? { ...t, ...x } : t)) });
  if (!l.length) return <p className="rounded-lg border border-line bg-surface px-4 py-8 text-center text-sm text-ink-gray">Nobody wrote under {one ? 'it' : 'a post'} yet.</p>;
  return (
    <div data-tour="marketing.comments" className="divide-y divide-line rounded-lg border border-line bg-surface">{l.map(({ p, t }) => (
      <div key={t.id} data-id={t.id} className="px-4 py-3"><p className="flex items-center gap-2 text-sm"><Logo p={p.to[0] ?? 'facebook'} size={16} /><b className="font-semibold text-ink">{t.who}</b><span className="text-xs text-ink-gray">{dayTime(t.at)}</span>{t.hidden && <Pill>Hidden</Pill>}<button type="button" onClick={() => put(p, t.id, { hidden: !t.hidden })} className="ml-auto flex min-h-[36px] items-center gap-1 text-13 text-ink-gray hover:text-ink"><EyeOff size={14} />{t.hidden ? 'Show it' : 'Hide'}</button></p>
        <p className="mt-0.5 text-sm text-ink">{t.words}</p>{!one && <p className="mt-0.5 line-clamp-1 text-13 text-ink-gray">Under: {p.text}</p>}
        {t.answer ? <p className="mt-2 flex gap-2 rounded-md bg-surface-sunken px-3 py-2 text-sm text-ink"><CornerDownRight size={15} className="mt-0.5 shrink-0 text-ink-gray" />{t.answer}</p>
          : at === t.id ? <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!words.trim()) return; put(p, t.id, { answer: words.trim() }); setAt(''); setWords(''); say('Answered', t.who); }}><input autoFocus data-tour="comment.words" aria-label={`Answer ${t.who}`} value={words} onChange={(e) => setWords(e.target.value)} className={INPUT} /><Button type="submit" data-tour="comment.send" disabled={!words.trim()}>Answer</Button></form>
            : <button type="button" data-tour="comment.answer" data-id={`${t.id}-answer`} onClick={() => { setAt(t.id); setWords(''); }} className="mt-1 min-h-[36px] text-13 font-semibold text-brand-link">Answer</button>}
      </div>))}</div>
  );
}
