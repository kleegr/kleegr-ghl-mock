/** Small pieces of the Status Planner. Green and gray of WhatsApp, as in the real planner. */
import { PostShot } from '@/channels/film';
import { AlignLeft, CheckCheck, Clock, FileText, Image, Mic, Video, X } from 'lucide-react';
import type { WaStatus } from '@/types';
import { statusState } from '@/store/phone';
import { cx } from '@/utils';
import { useBeside } from '@/people/beside';

export const G = '#008069';
export const card = 'rounded-2xl bg-white shadow-sm ring-1 ring-black/5';
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const field = 'w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none placeholder:text-gray-400 focus:border-[#008069]';
export const main = 'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#008069] px-4 py-2 text-sm font-semibold text-white hover:brightness-110 disabled:bg-gray-300';
export const plain = 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40';
export const at12 = (t: number | string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export const when = (t: number | string) => { const d = new Date(t), a = new Date(); a.setHours(0, 0, 0, 0); const n = Math.floor((+new Date(t) - +a) / 86_400_000), day = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); return `${day}, ${at12(t)}`; };
export const repeats = (s: Pick<WaStatus, 'repeat' | 'at'>) => { const r = s.repeat, d = new Date(s.at); return !r ? '' : r.every === 'day' ? `Every day at ${at12(+d)}` : r.every === 'week' ? `Every ${DAYS[d.getDay()]} at ${at12(+d)}` : `Every month on the ${d.getDate()}${['th', 'st', 'nd', 'rd'][d.getDate() % 100 > 10 && d.getDate() % 100 < 14 ? 0 : d.getDate() % 10] ?? 'th'} at ${at12(+d)}`; };
export const forWhom = (s: Pick<WaStatus, 'to' | 'only'>) => (s.only ? `${s.only.length} picked ${s.only.length === 1 ? 'person' : 'people'}` : !s.to || s.to === 'Everybody' ? 'All my contacts' : s.to);

export function Badge({ s }: { s: WaStatus }) {
  const x = { posted: ['Posted', CheckCheck, 'bg-[#e7f6f1] text-[#00664f]'], scheduled: ['Scheduled', Clock, 'bg-blue-50 text-blue-700'], draft: ['Draft', FileText, 'bg-gray-100 text-gray-600'] }[statusState(s)] as [string, React.ElementType, string], I = x[1];
  return <span className={cx('inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-semibold', x[2])}><I size={12} />{x[0]}</span>;
}
export function Thumb({ s, size = 44 }: { s: WaStatus; size?: number }) {
  const I = { photo: Image, video: Video, voice: Mic }[s.kind ?? 'photo'], pic = s.file ?? s.photo;
  return <span className="grid shrink-0 place-items-center overflow-hidden rounded-lg text-white" style={{ width: size, height: size, background: s.color }}>{(s.kind === 'photo' || s.kind === 'video') && pic ? <PostShot src={pic} text={s.words} shape="post" still /> : s.kind ? <I size={18} /> : <AlignLeft size={18} />}</span>;
}
/** A page that slides in from the right, over the planner. */
export function Side({ title, sub, onClose, children, foot, wide }: { title: string; sub?: string; onClose: () => void; children: React.ReactNode; foot?: React.ReactNode; wide?: boolean }) {
  useBeside(wide ? 896 : 448);
  return (
    <div className="fixed inset-0 z-30 flex justify-end bg-black/30" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-label={title} className={cx('animate-side flex h-full w-full flex-col bg-[#f0f2f5] text-[#111b21] shadow-2xl', wide ? 'max-w-4xl' : 'max-w-md')}>
        <div className="flex items-center gap-2 border-b border-black/5 bg-white px-4 py-3"><div className="min-w-0 flex-1"><p className="truncate text-[15px] font-semibold">{title}</p>{sub && <p className="text-[12px] text-gray-500">{sub}</p>}</div><button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100"><X size={20} /></button></div>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        {foot && <div className="border-t border-black/5 bg-white px-4 py-3">{foot}</div>}
      </div>
    </div>
  );
}
