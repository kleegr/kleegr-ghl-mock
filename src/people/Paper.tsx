/** The picture he sent of his new card or paper, lying on a table, and the question under it. */
import { Check, ShieldCheck, User } from 'lucide-react';
import type { ID, Message } from '@/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { long, takePaper, untakePaper, type Paper } from './papers';

export function PaperPicture({ p, width = 236 }: { p: Paper; width?: number }) {
  const sheet = /insurance|permit|paper/i.test(p.thing), z = width / 236;
  return (
    <span role="img" aria-label={`A picture of the ${p.thing.toLowerCase()} of ${p.name}, good until ${long(p.until)}`} className="relative block overflow-hidden rounded-lg" style={{ width, height: (sheet ? 210 : 158) * z, background: 'linear-gradient(115deg,#8a6a4d 0%,#a07c5a 22%,#94704f 40%,#ab8762 63%,#8f6c4c 82%,#a27e5b 100%)' }}>
      <span className="absolute left-0 top-0 block origin-top-left" style={{ width: 236, height: sheet ? 210 : 158, transform: `scale(${z})` }}>
        {sheet ? (
          <span className="absolute left-[38px] top-[12px] block h-[220px] w-[160px] rotate-[3deg] bg-[#fdfcf8] px-3.5 py-3 text-[#1f2937] shadow-[0_6px_14px_rgb(0_0_0/0.35)]">
            <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wide text-[#1e4e79]"><ShieldCheck size={13} />Certificate of insurance</span><span className="mt-1.5 block h-px bg-[#1e4e79]/40" />
            <span className="mt-2 block text-[7px] uppercase text-gray-500">Insured</span><span className="block text-[11px] font-semibold leading-[14px]">{p.name}</span>
            <span className="mt-2 block text-[7px] uppercase text-gray-500">Good until</span><span className="block text-[12px] font-bold leading-[15px]">{long(p.until)}</span>
            {[92, 100, 84, 96, 70].map((w, i) => <span key={i} className="mt-2 block h-[3px] rounded bg-gray-300" style={{ width: `${w}%` }} />)}
          </span>
        ) : (
          <span className="absolute left-[18px] top-[18px] block h-[122px] w-[200px] -rotate-[4deg] overflow-hidden rounded-[10px] bg-[#fbfcfe] text-[#111827] shadow-[0_7px_16px_rgb(0_0_0/0.4)]">
            <span className="flex h-[27px] items-center justify-between bg-[#1f4e79] px-3 text-[10px] font-bold uppercase tracking-wide text-white">{p.thing}<ShieldCheck size={13} /></span>
            <span className="flex gap-2.5 px-3 pt-2.5"><span className="grid h-[58px] w-[46px] shrink-0 place-items-end overflow-hidden rounded bg-gradient-to-b from-[#dbe6f2] to-[#b9cde2] text-[#5b7896]"><User size={46} strokeWidth={1.4} className="translate-y-2" /></span>
              <span className="min-w-0"><span className="block text-[7px] uppercase text-gray-500">Name</span><span className="block truncate text-[12px] font-bold leading-[15px]">{p.name}</span><span className="mt-1.5 block text-[7px] uppercase text-gray-500">Good until</span><span className="block whitespace-nowrap text-[12px] font-bold leading-[15px]">{long(p.until)}</span></span></span>
            <span className="absolute inset-0 bg-[linear-gradient(120deg,transparent_38%,rgb(255_255_255/0.55)_48%,transparent_58%)]" />
          </span>
        )}
      </span>
    </span>
  );
}
const button = 'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-13 font-semibold';
/** "New date: December 27, 2029. Put it in." */
export function PaperAsk({ m, className, words }: { m: Message; className?: string; words?: string }) {
  const p = m.paper; if (!p) return null;
  return (
    <span data-tour="conversations.newDate" data-id={m.id} className={cx('flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg px-3 py-2 text-sm text-ink', p.done === 'in' ? 'bg-good-soft' : 'border border-dashed border-[#d6bbfb] bg-[#faf5ff]', className)}>
      {p.done === 'in' ? <><Check size={16} className="shrink-0 text-good" /><span className="min-w-0 flex-1">{p.thing}, good until {long(p.until)}</span><button type="button" onClick={() => untakePaper(m.id)} className="text-13 font-medium text-ink-gray hover:underline">Undo</button></>
        : <><span className="min-w-0 flex-1 basis-40">{words ?? <>New date: <b className="font-semibold">{long(p.until)}</b></>}</span><button type="button" onClick={() => takePaper(m.id)} className={cx(button, 'bg-brand text-white hover:opacity-90')}>Put it in</button></>}
    </span>
  );
}
/** The same question where the trouble is seen: beside the red line on his own page. */
export function PaperCame({ rows }: { rows: ID[] }) {
  const m = useStore((s) => s.messages.find((x) => x.paper && !x.paper.done && rows.includes(x.paper.row)));
  return m?.paper ? <PaperAsk m={m} className="basis-full bg-surface" words={`${m.paper.name.split(' ')[0]} sent the new one. It's good until ${long(m.paper.until)}.`} /> : null;
}
