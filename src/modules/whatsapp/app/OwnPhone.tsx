/** The owner's own phone, with only one chat open: his assistant. He speaks into it, and the page beside it goes to where it happened. */
import { useEffect, useRef } from 'react';
import { BatteryFull, Signal, Wifi, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useLive } from '@/people/live';
import { useGo } from '@/components/shell/useGo';
import { clockTime } from '@/utils';
import { dayKey } from '@/data/hours';
import { AiChat } from './AiChat';
import { AppBox, CSS } from './pieces';

export const showOwn = (on = true) => useLive.setState({ own: on });

/** What just came in shines for a moment, so the eye finds it. */
function glow(id: string, first = true) {
  let n = 0; const t = setInterval(() => { const e = document.querySelector<HTMLElement>(`#root [data-id="${id}"]`); if (!e && ++n < 14) return; clearInterval(t); if (!e) return; if (first) e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' }); if (e.tagName === 'TR') { [...e.children].forEach((c) => c.animate([{ backgroundColor: 'rgb(217 253 211)' }, { backgroundColor: 'rgb(217 253 211)', offset: 0.8 }, {}], { duration: 7000 })); return; } e.animate([{ boxShadow: '0 0 0 0 rgb(29 170 97 / .9)' }, { boxShadow: '0 0 0 14px rgb(29 170 97 / 0)' }], { duration: 1100, iterations: 4, easing: 'ease-out' }); }, 160);
}

export function OwnPhone() {
  const first = useStore((s) => s.account.owner.split(' ')[0]), notes = useStore((s) => s.waNotes), go = useGo(), box = useRef<HTMLDivElement>(null), seen = useRef(notes[notes.length - 1]?.id);
  // something was done: the page shows it. Of two things in one breath the first one counts, the second is read on the phone
  useEffect(() => {
    const i = notes.findIndex((n) => n.id === seen.current), l = i < 0 ? [] : notes.slice(i + 1); seen.current = notes[notes.length - 1]?.id; const n = l.find((x) => !x.me && x.go && !(x.go.path === '/whatsapp' && x.go.focus?.[0] === 'contact') && (x.state === 'done' || x.shows?.kind === 'list' || x.shows?.kind === 'invoice')); if (!n) return;
    const turn = [...notes].reverse().find((x) => x.me), before = turn ? notes.slice(notes.indexOf(turn) + 1, notes.indexOf(n)) : []; if (before.some((x) => !x.me && x.go)) return; const t = setTimeout(() => { const [kind, id] = n.go!.focus ?? [], a = kind === 'appointment' ? useStore.getState().appointments.find((x) => x.id === id) : undefined; if (a) go('/calendars', ['day', dayKey(a.startTime)]); else go(n.go!.path, kind === 'task' ? undefined : n.go!.focus); if (id) glow(id); else if (n.shows?.kind === 'list') n.shows.ids.forEach((x, k) => setTimeout(() => glow(x, !k), k * 90)); }, 650); return () => clearTimeout(t);
  }, [notes]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div data-tour="whatsapp.phone" className="animate-side pointer-events-auto relative flex max-h-full flex-col items-center">
      <div className="mb-2 flex h-8 items-center gap-2 rounded-full border border-line bg-surface py-1 pl-3 pr-1 text-13 shadow-card"><span className="font-medium text-ink-strong">{first}&apos;s own phone</span><button type="button" data-tour="whatsapp.phone.close" aria-label="Put the phone away" onClick={() => showOwn(false)} className="grid h-6 w-6 place-items-center rounded-full text-ink-gray hover:bg-surface-sunken"><X size={14} /></button></div>
      <div className="relative flex h-[620px] max-h-full w-[306px] shrink-0 flex-col rounded-[46px] bg-[#15171c] p-[9px] shadow-[0_24px_48px_-12px_rgb(16_24_40/0.35)] ring-1 ring-black/40">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[38px] bg-white text-[#111]">
          <div className="relative flex h-10 shrink-0 items-center justify-between bg-white px-6 text-[13px] font-semibold"><span>{clockTime(new Date().toISOString()).replace(/ (AM|PM)/, '')}</span><span className="absolute left-1/2 top-1/2 h-[18px] w-[78px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#15171c]" /><span className="flex items-center gap-1"><Signal size={13} /><Wifi size={13} /><BatteryFull size={16} /></span></div>
          <div ref={box} className="wa relative min-h-0 flex-1 overflow-hidden"><style>{CSS}</style><AppBox value={box}><AiChat wide={false} phone /></AppBox></div>
          <div className="flex h-4 shrink-0 items-center justify-center bg-[#efeae2]"><span className="h-1 w-24 rounded-full bg-black/70" /></div>
        </div>
      </div>
    </div>
  );
}
