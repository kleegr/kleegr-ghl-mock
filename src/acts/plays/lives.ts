/**
 * HIS COMPANY GOES ON WHILE HE LOOKS AT IT (Chaim, Dec 27, 1:45 PM: it "shouldn't stand still either"; PLAYED.md, 55: 94 seconds and nothing moved). He stands in front of his finished page and says nothing: a customer of his calls, his AI
 * picks up in the corner of the page and books him, and a while later a bill gets paid. It's all real in his Kleegr, without a sound and without a cent for a voice. His page stays the one he looks at. The first touch or word ends it.
 */
import { useEffect, useState } from 'react';
import { callIn, dropCall, useCall } from '@/people/call';
import { helloNow } from '@/people/desk';
import { quiet } from '@/people/sound';
import { callVoice } from '@/people/voice';
import { personOf } from '@/people/who';
import { spoken } from '@/store/base';
import { payWay } from '@/store/payWay';
import { useStore } from '@/store/useStore';
import { money } from '@/utils';

/** So long he only looks before something happens, and so long until the next thing (ms). */
export const WAITS = 11_000, NEXT = 16_000;
const S = useStore.getState, open = () => !!document.querySelector('[role=dialog],[data-shell] [data-tour="topbar.dialer"] [data-tour="phone.callButton"]');
/** "need a boiler tune-up, when can you do it" is what somebody types. On the phone it's a sentence. */
const says = (w: string) => { const x = w.trim().replace(/^need /i, 'I need ').replace(/, when can/i, '. When can'); return x[0].toUpperCase() + x.slice(1) + (/[.!?]$/.test(x) ? '' : '?'); };
const up = (w: string) => w[0].toUpperCase() + w.slice(1);
/** Somebody calls, and is in the calendar half a minute later. Gives back what to tell at the foot, step by step. */
async function calls(n: number, tells: (line: string) => void, on: () => boolean): Promise<void> {
  const s = S(), who = s.contacts.filter((c) => c.phone && c.firstName && c.lastName)[7 + n * 5], cal = s.calendars.find((x) => x.id === s.voiceAgents[0]?.calendarId) ?? s.calendars[0], t = cal && s.freeTimes(cal.id, 6, 45)[2 + n]; if (!who || !t || useCall.getState().call) return;
  const voice = callVoice.now; callVoice.use(null); const first = `Somebody calls, and your AI picks up.`, off = useCall.subscribe((c) => { if (on() && c.call?.booked) tells('And it\u2019s booked.'); });
  tells(first); try { const done = callIn(who.id, { answered: 'ai', straight: true, why: 'wants somebody to come', lines: [{ who: 'us', text: helloNow() }, { who: 'caller', text: says(personOf(who).asks) }, { who: 'us', text: `Sure. ${up(spoken(t))} is free. Is that good?` }, { who: 'caller', text: 'That\u2019s good. Thank you!' }, { who: 'us', text: `You're in, ${spoken(t)}. A text is on its way to you.` }] }); quiet(); await done; } finally { off(); callVoice.use(voice); }
  if (on()) { await new Promise((r) => setTimeout(r, 4500)); if (on() && useCall.getState().call?.state === 'over') dropCall(); }
}
/** A bill that's out gets paid. */
function pays(n: number, tells: (line: string) => void): void {
  const s = S(), v = s.invoices.filter((x) => x.status === 'sent' || x.status === 'overdue')[n], c = v && s.contacts.find((x) => x.id === v.contactId); if (!v || !c) return; s.payInvoice(v.id, payWay(v.id)); tells(`${c.firstName} just paid ${money(v.total)}.`);
}
/** `rests`: his company stands there, nobody talks, nothing waits for an answer. Gives the line for the foot of the glass. */
export function useLives(rests: boolean): string {
  const [line, tells] = useState(''), [touched, touch] = useState(0);
  useEffect(() => { const f = (e: Event) => { if (e.isTrusted) touch((n) => n + 1); }; addEventListener('pointerdown', f, true); addEventListener('keydown', f, true); return () => { removeEventListener('pointerdown', f, true); removeEventListener('keydown', f, true); }; }, []);
  useEffect(() => {
    if (!rests) return; let on = true, mine = false, t: ReturnType<typeof setTimeout>; const is = () => on, says_ = (w: string) => { if (on) tells(w); };
    const go = (i: number, ms: number) => { t = setTimeout(async () => { if (!on) return; if (open()) { go(i, 4000); return; } if (i % 2) { pays(i >> 1, says_); t = setTimeout(() => says_(''), 6500); setTimeout(() => { if (on) go(i + 1, NEXT); }, 6600); return; } mine = true; await calls(i >> 1, says_, is); mine = false; if (!on) return; says_(''); go(i + 1, NEXT); }, ms); };
    go(0, WAITS); return () => { on = false; clearTimeout(t); tells(''); if (mine) dropCall(); };
  }, [rests, touched]);
  return line;
}
