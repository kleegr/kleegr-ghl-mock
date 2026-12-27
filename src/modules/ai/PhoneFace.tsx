/** The phone on the screen: it rings, he takes it, and the call goes on in it. No real phone rings at the booth. */
import type { ReactNode } from 'react';
import { Phone, PhoneOff } from 'lucide-react';
import { cx } from '@/utils';

const Body = ({ children, className }: { children: ReactNode; className?: string }) => <div data-tour="voice.phone" className="mx-auto w-full max-w-[290px] rounded-[38px] bg-[#0c111d] p-2.5 shadow-pop"><div className={cx('overflow-hidden rounded-[30px]', className)}>{children}</div></div>;
export function Ringing({ from, number, to, onAnswer, onNo }: { from: string; number: string; to: string; onAnswer: () => void; onNo: () => void }) {
  return <div className="flex min-h-0 flex-1 flex-col justify-center overflow-y-auto px-4 py-5"><Body className="flex min-h-[420px] flex-col bg-gradient-to-b from-[#1d2939] to-[#344054] px-5 pb-8 pt-12 text-center text-white"><p className="text-13 text-white/70">{to}</p><p className="mt-6 text-xl font-semibold leading-7">{from}</p><p className="mt-1 text-sm text-white/80">{number}</p><p role="status" className="mt-4 animate-pulse text-sm text-white/80">It rings...</p><div className="mt-auto flex justify-around pt-10"><button type="button" onClick={onNo} aria-label="Don't answer" className="grid h-16 w-16 place-items-center rounded-full bg-bad"><PhoneOff size={24} /></button><button type="button" onClick={onAnswer} aria-label="Answer" data-tour="voice.answer" className="grid h-16 w-16 animate-bounce place-items-center rounded-full bg-[#17b26a]"><Phone size={24} /></button></div></Body></div>;
}
export function PhoneFace({ number, time, over, children }: { number: string; time: string; over: boolean; children: ReactNode }) {
  return <Body className="bg-surface"><div className="bg-[#1d2939] px-4 py-3 text-center text-white"><p className="text-xs text-white/70">{number}</p><p className="text-sm font-semibold tabular-nums">{over ? `The call is over, ${time}` : time}</p></div><div className="min-h-[300px] px-3 py-3">{children}</div></Body>;
}
