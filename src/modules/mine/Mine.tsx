/** What opens when somebody taps his link: his own demonstration, exactly as he left it at the show. His company's name on top, his picture beside it when he said yes to one, and under it all of it is his to touch. */
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, X } from 'lucide-react';
import logo from '@/assets/kleegr-logo.svg';
import { realNow } from '@/data/clock';
import { useShell } from '@/components/shell/useShell';
import { useStore } from '@/store/useStore';
import { Show } from '@/show/player';
import { cx } from '@/utils';
import { BIG, SMALL, valid } from '../close/offer';
import { open, type Why } from './keep';
import { put } from './look';
import { useHome } from './index';

/** The offer ends with the year, his Kleegr stays open longer: from January 1 on only the free demo stands there. */
const offerOn = () => realNow() /* the demo's own clock stands where he left it */ < Date.parse('2027-01-01T00:00:00-05:00');
/** Word for word from close/offer.ts: big, very small under it, a little under that. */
const Offer = ({ big, small }: { big: string; small: string }) => <><span className={cx('block font-bold leading-tight', big)}>{BIG}</span><span className={cx('mt-1 block leading-snug opacity-80', small)}>{SMALL}</span><span className={cx('mt-0.5 block leading-snug opacity-80', small)}>{valid()}</span></>;
const SHOW = 'https://kleegr.com/show', BOOK = 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#7a2ff0] font-semibold text-white active:bg-[#6420cf]';

export function OpenMine() {
  const at = useLocation(), go = useNavigate(), [why, setWhy] = useState<Why>(), begun = useRef(false), set = useHome((s) => s.set);
  useEffect(() => {
    if (begun.current) return; begun.current = true;
    void open(at.hash.replace(/^#/, '')).then((r) => { if (r.v && put(r.v)) { set(r.v); Show.allow(false); go('/', { replace: true }); } else setWhy(r.why ?? 'gone'); }).catch(() => setWhy('gone'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <main data-tour="mine.open" className="relative grid h-screen place-items-center bg-[#f8f5fe] p-6 text-center text-[#1b1230]">
      <span lang="he" dir="rtl" className="absolute right-3.5 top-2.5 text-xs leading-none text-[#8b829c]">בס&quot;ד</span>
      <div className="max-w-[440px]"><img src={logo} alt="Kleegr" className="mx-auto h-11" />
        {!why ? <p className="mt-8 flex items-center justify-center gap-3 text-lg text-[#6a5f80]"><Loader2 className="animate-spin" size={20} />Your Kleegr is opening</p>
          : <><h1 className="mt-8 text-2xl font-bold tracking-tight">{why === 'off' ? 'Your Kleegr is resting for a moment.' : 'Your Kleegr was put away.'}</h1><p className="mt-3 text-lg text-[#6a5f80]">{why === 'off' ? 'Try the link again a little later, or let us show it to you ourselves.' : 'We keep each one for 60 days. At your free demo we build it again together, in a few minutes.'}</p>{offerOn() && <p data-tour="mine.offer" className="mt-7 rounded-2xl bg-white px-5 py-4"><Offer big="text-lg" small="text-[11px]" /></p>}<a href={SHOW} className={`${BOOK} mt-5 h-14 px-7 text-lg`}>Book your free demo<ArrowRight size={20} /></a></>}
      </div>
    </main>
  );
}

/** On top, as long as he's at home: whose Kleegr it is, and the way to the free demo. "Start over" there means: his version again. */
export function HomeBar() {
  const look = useHome((s) => s.look), name = useStore((s) => s.account.name), visitor = useStore((s) => s.visitor), was = useRef<number>();
  useEffect(() => { if (!look) { was.current = undefined; return; } if (was.current === undefined) { was.current = visitor; return; } if (visitor !== was.current) { put(look); was.current = useStore.getState().visitor; } }, [visitor, look]);
  const shut = useHome((s) => s.shut), tiny = useShell((s) => s.tiny), on = offerOn(); if (!look) return null;
  return (
    <div data-tour="mine.bar" className="flex shrink-0 items-center gap-5 bg-[#7a2ff0] px-4 py-2 text-white">
      {look.face && <img src={look.face} alt="" className="-my-0.5 -mr-2 h-9 w-9 shrink-0 rounded-full border-2 border-white/80 object-cover" />}
      <p className="min-w-0 flex-1 truncate text-sm"><b className="font-semibold">{name}</b><span className={cx(tiny && shut && 'hidden')}>, your own Kleegr{tiny || on ? '' : '. At your free demo you talk to it yourself.'}</span></p>
      {on && !tiny && <p data-tour="mine.offer" className="shrink-0 text-right"><Offer big="text-sm" small="text-[11px]" /></p>}
      {(!tiny || !on || shut) && <a href={SHOW} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold text-[#6420cf]">{on && !tiny ? 'Book it' : 'Book your free demo'}<ArrowRight size={15} /></a>}
      <span lang="he" dir="rtl" className="shrink-0 self-start text-[11px] leading-none opacity-80">בס&quot;ד</span>
    </div>
  );
}
/** On a phone his name stands on top and the offer at the foot, where the thumb is. Closed, the button moves up beside his name. */
export function HomeFoot() {
  const look = useHome((s) => s.look), shut = useHome((s) => s.shut), close = useHome((s) => s.close), tiny = useShell((s) => s.tiny); if (!look || !tiny || shut || !offerOn()) return null;
  return (
    <div data-tour="mine.foot" className="relative shrink-0 border-t border-line bg-[#f8f5fe] px-4 pb-4 pt-3 text-[#1b1230]">
      <button type="button" onClick={close} aria-label="Close" className="absolute right-1.5 top-1.5 grid h-9 w-9 place-items-center rounded-full text-[#6a5f80]"><X size={18} /></button>
      <p data-tour="mine.offer" className="pr-8"><Offer big="text-[15px]" small="text-[11px]" /></p>
      <a href={SHOW} className={`${BOOK} mt-3 h-12 w-full text-base`}>Book my free demo<ArrowRight size={18} /></a>
    </div>
  );
}
