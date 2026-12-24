/** Stands once in the app: the phone beside the page, the call window, and what makes the people answer. */
import { useEffect } from 'react';
import { Smartphone, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { CallWindow } from './CallWindow';
import { callIn, callOut, useCall } from './call';
import { Crowd } from './Crowd';
import { Phone } from './Phone';
import { askMany, be, guest, start, useLive } from './live';
import { startStatuses } from './status';
import { people } from './think';

const CSS = `@keyframes kl-bar{from{width:0}to{width:100%}}@keyframes kl-buzz{0%,100%{transform:none}20%{transform:translateX(-2px) rotate(-.4deg)}40%{transform:translateX(2px) rotate(.4deg)}60%{transform:translateX(-1px)}80%{transform:translateX(1px)}}.kl-buzz{animation:kl-buzz .32s linear}@keyframes kl-ring{0%{box-shadow:0 0 0 0 rgb(23 163 74/.45)}100%{box-shadow:0 0 0 18px rgb(23 163 74/0)}}.kl-ring{animation:kl-ring 1.2s ease-out infinite}.kl-draw{stroke-dasharray:640;stroke-dashoffset:640;animation:kl-draw .9s ease-out forwards}@keyframes kl-draw{to{stroke-dashoffset:0}}`;
// The page build is the one we try things on.
if (import.meta.env.VITE_PAGE) Object.assign(window, { kleegrPeople: { useLive, useCall, askMany, be, guest, callIn, callOut, start, startStatuses, people } });
export function People() {
  const phone = useLive((s) => s.phone), mine = useLive((s) => s.mine), small = useLive((s) => s.small), crowd = useLive((s) => s.crowd), stage = useLive((s) => s.stage), dialer = useStore((s) => s.dialerOpen), panel = useLive((s) => s.beside), call = useCall((s) => s.call), who = useStore((s) => s.contacts.find((c) => c.id === phone?.contactId));
  useEffect(() => { const a = start(), b = startStatuses(); return () => { a(); b(); }; }, []);
  // nothing happened on it for a while: it steps aside
  useEffect(() => { if (!phone || mine || small || call) return; const t = setTimeout(() => useLive.getState().fold(true), 45_000); return () => clearTimeout(t); }, [phone, mine, small, call]);
  const wide = typeof innerWidth === 'number' ? innerWidth : 1400, beside = Math.max(panel, dialer ? 336 : 0), tall = wide < 1300 && typeof innerHeight === 'number' && innerHeight > 1500, right = beside && beside + (call ? 680 : 340) < wide ? beside + 12 : 12;
  const name = who ? `${who.firstName} ${who.lastName}`.trim() : '';
  return (
    <>
      <style>{CSS}</style>
      {crowd && !stage && <div className="fixed inset-x-3 bottom-3 z-40 flex justify-center"><Crowd tall={tall} className="max-h-[calc(94*var(--vh,1vh))] max-w-full overflow-y-auto" /></div>}
      {(!crowd || stage) && (call || (phone && who && !stage)) && (
        <div className="pointer-events-none fixed bottom-3 z-40 flex max-h-[calc(97*var(--vh,1vh))] items-end gap-3 transition-[right] duration-200" style={{ right }}>
          {call && <CallWindow className="pointer-events-auto mb-2" />}
          {phone && who && !small && !stage && (
            <div className="animate-side pointer-events-auto relative flex max-h-full flex-col items-center">
              <div className="mb-2 flex h-8 items-center gap-2 rounded-full border border-line bg-surface py-1 pl-3 pr-1 text-13 shadow-card"><span className="font-medium text-ink-strong">{mine === who.id ? `${name}, that's you` : `${name}'s phone`}</span><button type="button" data-tour="people.close" aria-label="Put the phone away" onClick={() => (mine ? useLive.getState().hide() : useLive.getState().fold(true))} className="grid h-6 w-6 place-items-center rounded-full text-ink-gray hover:bg-surface-sunken"><X size={14} /></button></div>
              <div style={tall ? { zoom: 1.2 } : undefined} className="flex min-h-0"><Phone contactId={who.id} /></div>
            </div>
          )}
          {phone && who && small && !stage && <button type="button" data-tour="people.open" onClick={() => useLive.getState().fold(false)} className="pointer-events-auto flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-13 font-medium text-ink-strong shadow-pop"><Smartphone size={16} className="text-brand" />{name}&apos;s phone</button>}
        </div>
      )}
    </>
  );
}
