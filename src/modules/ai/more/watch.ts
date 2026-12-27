/** Keeps an eye on what comes in: the first word of a chat agent, what happens after a call, and everything the AI writes anywhere in here. */
import { signs } from '@/frame/signs';
import { isMade, nowIso } from '@/store/base';
import { useStore, type StoreState } from '@/store/useStore';
import type { WrittenFor } from '@/data/more/ai';
import type { ID } from '@/types';
import { begin, happened } from './deeds';
import { saveUpdates } from './callNotes';
import { pen } from './pen';

const words = (p: { blocks: { title?: string; text?: string; button?: string }[] }) => p.blocks.flatMap((b) => [b.title, b.text, b.button]).filter(Boolean).join('\n');
interface New { for: WrittenFor; ref: ID; ask: string; text: string }
const fresh = <T extends { id: ID }>(a: T[], b: T[]): T[] => { if (a === b) return []; const old = new Set(b.map((x) => x.id)); return a.filter((x) => !old.has(x.id) && isMade(x.id)); };
/** What stands there now and didn't a moment ago. */
const made = (s: StoreState, was: StoreState): New[] => [
  ...fresh(s.posts, was.posts).map((x): New => ({ for: 'post', ref: x.id, ask: 'A post', text: x.text })), ...fresh(s.campaigns, was.campaigns).map((x): New => ({ for: x.type === 'email' ? 'email' : 'talk', ref: x.id, ask: x.name, text: [x.content.subject, x.content.body].filter(Boolean).join('\n\n') })),
  ...fresh(s.blog, was.blog).map((x): New => ({ for: 'blog', ref: x.id, ask: x.title, text: `${x.title}\n\n${x.body}` })), ...fresh(s.pages, was.pages).map((x): New => ({ for: x.slug.startsWith('/funnel') ? 'funnel' : 'website', ref: x.id, ask: x.name, text: words(x) })),
];
let busy = false;
useStore.subscribe((s, was) => {
  if (busy || s.demoRevision !== was.demoRevision || s.plan !== was.plan) return; busy = true;
  try {
    for (const [when, id] of happened(s, was).slice(0, 5)) begin(useStore.getState, when, id);
    // the office's AI wrote it when its hand is at work, or when somebody pressed "Write with AI" just before
    const hand = signs.hand, pressed = Date.now() - pen.at < 900_000 && pen.at > 0; if (!pen.still && (hand || pressed)) { const old = new Set([...was.written.map((x) => x.text), ...was.posts.map((x) => x.text), ...was.campaigns.map((x) => [x.content.subject, x.content.body].filter(Boolean).join('\n\n')), ...was.pages.map(words)]) /* a copy isn't written anew */, l = made(s, was).filter((x) => x.text.trim().length > 12 && !old.has(x.text)).slice(0, 12); l.forEach((x) => useStore.getState().addTo('written', { type: 'text', for: x.for, ask: (pressed && !hand && pen.ask) || x.ask, text: x.text, at: nowIso(), ways: 1, ref: x.ref, used: true })); if (l.length) { useStore.getState().spendAi('Writing', 0.02 * l.length); if (!hand) pen.at = 0; } }
    if (s.calls !== was.calls) fresh(s.calls, was.calls).forEach((c) => { const a = c.ai && s.voiceAgents.find((x) => x.id === c.answeredBy)?.after; if (!a || !c.lines?.length) return; const only = [...(a.note ? ['note' as const] : []), ...(a.fields ? ['field' as const, 'tag' as const] : []), ...(a.task ? ['task' as const] : [])]; if (only.length) saveUpdates(c.id, only); if (a.tell) useStore.getState().tell({ type: 'task', title: 'The AI took a call', body: c.summary ?? '', link: '/ai/voice' }); });
  } finally { busy = false; }
});
