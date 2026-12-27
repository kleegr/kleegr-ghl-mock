/** Create with AI: a sentence, how it should sound and what should stand in it, and the whole email stands beside it. Once more, or into the builder. */
import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { AREA, Drawer, Field, Switch } from '../../office/kit';
import { aiMail, type Ask, type Tone, toneOf } from '../../build/ai';
import { mailLook } from '../../build/kit';
import { byAI } from '../../ai/more/pen';
import { Letter, startMail } from './MailRoom';

const TONES: [Tone, string][] = [['warm', 'Friendly'], ['short', 'Short'], ['formal', 'Formal']];
export function AiMail({ onClose }: { onClose: () => void }) {
  const s = useStore(), names = useMemo(() => s.products.filter((p) => p.price > 0).slice(0, 3).map((p) => p.name.toLowerCase()), [s.products]), ideas = [`15% off ${names[0] ?? 'this week'}`, `We have time for ${names[1] ?? 'you'} this week`, 'We haven\'t seen you in a while', 'Tell us how we did, a review'], [a, setA] = useState<Ask>({ idea: '', tone: toneOf(s), picture: true, product: false, said: false, clock: false, again: 0 }), [made, setMade] = useState<ReturnType<typeof aiMail> | null>(null), [busy, setBusy] = useState(false), look = useMemo(() => mailLook(s), []), set = (p: Partial<Ask>) => setA((x) => ({ ...x, ...p })); // eslint-disable-line react-hooks/exhaustive-deps
  const write = (p: Partial<Ask> = {}) => { const x = { ...a, ...p }; setA(x); setBusy(true); byAI(`An email about ${x.idea}`); setTimeout(() => { setMade(aiMail(x, useStore.getState())); setBusy(false); }, 700); }, use = () => { if (!made) return; const t = a.idea.trim() || made.subject; startMail({ name: t[0].toUpperCase() + t.slice(1, 60), subject: made.subject, preview: made.preview, rows: made.rows, step: 'design', look }); onClose(); };
  useEffect(() => { if (made) setMade(aiMail(a, useStore.getState())); }, [a.tone, a.picture, a.product, a.said, a.clock]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Drawer open width={960} tour="marketing.ai" onClose={onClose} title={<span className="flex items-center gap-2"><Sparkles size={17} className="text-[#6938ef]" />Create with AI</span>} foot={made ? <><Button variant="secondary" onClick={() => write({ again: a.again + 1 })}><RefreshCw size={14} />Once more</Button><Button onClick={use}>Use it</Button></> : <Button className="!border-[#6938ef] !bg-[#6938ef]" disabled={!a.idea.trim() || busy} onClick={() => write()}><Sparkles size={15} />{busy ? 'Writing' : 'Write it'}</Button>}><div className="grid items-start gap-6 md:grid-cols-[330px_1fr]"><div className="space-y-5"><Field label="What is it about?"><textarea autoFocus aria-label="What is it about?" rows={3} className={AREA} value={a.idea} placeholder={ideas[0]} onChange={(e) => set({ idea: e.target.value })} /></Field><p className="flex flex-wrap gap-1.5">{ideas.map((x) => <button key={x} type="button" onClick={() => write({ idea: x })} className="rounded-full border border-[#d9d6fe] bg-ai-soft px-3 py-1.5 text-left text-13 text-[#5925dc]">{x}</button>)}</p><div><p className="mb-1.5 text-13 font-medium text-ink-strong">How it sounds</p><div className="flex gap-2">{TONES.map(([k, t]) => <button key={k} type="button" aria-pressed={a.tone === k} onClick={() => set({ tone: k })} className={cx('h-9 flex-1 rounded-md border text-13 font-medium', a.tone === k ? 'border-brand bg-brand-soft/60 text-brand-link' : 'border-line-strong text-ink-strong')}>{t}</button>)}</div></div>
      <div className="space-y-3">{([['picture', 'A picture on top'], ['product', 'Two of your services with the price'], ['said', 'What a customer said'], ['clock', 'A clock that runs down']] as const).map(([k, t]) => <label key={k} className="flex items-center justify-between text-sm text-ink-strong">{t}<Switch label={t} on={a[k]} onChange={(v) => set({ [k]: v })} /></label>)}</div></div>
      <div className="min-h-[420px] rounded-xl bg-surface-sunken p-4">{busy ? <div className="space-y-3 p-6">{[70, 90, 85, 60, 80].map((w, i) => <p key={i} className="h-4 animate-pulse rounded bg-line" style={{ width: `${w}%` }} />)}</div> : made ? <Letter c={{ rows: made.rows, look, content: { subject: made.subject, preview: made.preview, body: made.body } }} who={s.contacts[4]} /> : <p className="grid h-[380px] place-items-center text-center text-sm text-ink-gray">One sentence is enough. The email stands here.</p>}</div></div></Drawer>
  );
}
