/**
 * HIS COMPANY GOES ON WHILE HE LOOKS AT IT (Chaim, Dec 27, 1:45 PM: it "shouldn't stand still either"; PLAYED.md, 55: 94 seconds and nothing moved). He stands in front of his finished page and says nothing, and things happen in his
 * Kleegr, one after the other: what bothers him first, then something else, never the same twice, and with another visitor another one first (3:03 PM: "This has to be more dynamic"). Somebody pays, says yes to a price, writes, gives
 * five stars; and whoever spoke about calls sees his AI pick one up. It's all real in his Kleegr, without a sound and without a cent for a voice. His page stays the one he looks at. The first touch or word ends it.
 */
import { useEffect, useRef, useState } from 'react';
import { callIn, dropCall, useCall } from '@/people/call';
import { helloNow } from '@/people/desk';
import { quiet } from '@/people/sound';
import { callVoice } from '@/people/voice';
import { personOf } from '@/people/who';
import { spoken } from '@/store/base';
import { payWay } from '@/store/payWay';
import { useStore } from '@/store/useStore';
import { useVisitor } from '@/agents';
import { money } from '@/utils';
import { quietly } from '../tour/her';
import { ofCalls } from './own';

/** So long he only looks before something happens, and so long until the next thing (ms). */
export const WAITS = 11_000, NEXT = 14_000;
type Tells = (line: string) => void;
const S = () => useStore.getState(), open = () => !!document.querySelector('[role=dialog],[data-shell] [data-tour="topbar.dialer"] [data-tour="phone.callButton"]'), up = (w: string) => w[0].toUpperCase() + w.slice(1);
/** Whom it happens to: somebody else every time. */
const used = new Set<string>(), who = (id?: string) => { const c = S().contacts.find((x) => x.id === id); return c && c.firstName && !used.has(c.id) ? c : undefined; }, somebody = (n: number) => S().contacts.filter((c) => c.phone && c.firstName && c.lastName && !used.has(c.id))[n];
/** "need a boiler tune-up, when can you do it" is what somebody types. On the phone it's a sentence. */
const says = (w: string) => { const x = w.trim().replace(/^need /i, 'I need ').replace(/, when can/i, '. When can'); return up(x) + (/[.!?]$/.test(x) ? '' : '?'); };
/** One thing that happens. false: there's nothing of that kind by him. */
type Does = (n: number, tells: Tells, on: () => boolean) => boolean | Promise<boolean>;
const DOES: Record<'call' | 'pays' | 'yes' | 'writes' | 'stars', Does> = {
  /** Somebody calls, and is in the calendar half a minute later. */
  async call(n, tells, on) {
    const s = S(), c = somebody(5 + n), cal = s.calendars.find((x) => x.id === s.voiceAgents[0]?.calendarId) ?? s.calendars[0], t = cal && s.freeTimes(cal.id, 6, 45)[2]; if (!c || !t || useCall.getState().call) return false; used.add(c.id);
    const voice = callVoice.now, off = useCall.subscribe((x) => { if (on() && x.call?.booked) tells(`${c.firstName} is in your calendar, ${spoken(t)}.`); }); callVoice.use(null); tells(`${c.firstName} ${c.lastName} calls, and your AI picks up.`);
    try { const done = callIn(c.id, { answered: 'ai', straight: true, why: 'wants somebody to come', lines: [{ who: 'us', text: helloNow() }, { who: 'caller', text: says(personOf(c).asks) }, { who: 'us', text: `Sure. ${up(spoken(t))} is free. Is that good?` }, { who: 'caller', text: 'That\u2019s good. Thank you!' }, { who: 'us', text: `You're in, ${spoken(t)}. A text is on its way to you.` }] }); quiet(); await done; } finally { off(); callVoice.use(voice); }
    if (on()) { await new Promise((r) => setTimeout(r, 4500)); if (on() && useCall.getState().call?.state === 'over') dropCall(); } return true;
  },
  /** A bill that's out gets paid. */
  pays(_, tells) { const v = S().invoices.find((x) => (x.status === 'sent' || x.status === 'overdue') && who(x.contactId)), c = who(v?.contactId); if (!v || !c) return false; used.add(c.id); const late = v.status === 'overdue'; quietly(() => S().payInvoice(v.id, payWay(v.id))); tells(late ? `${c.firstName} ${c.lastName} was late. ${money(v.total)} just came in.` : `${c.firstName} ${c.lastName} just paid ${money(v.total)}.`); return true; },
  /** A price that's out gets its yes. */
  yes(_, tells) { const e = S().estimates.find((x) => x.status === 'sent' && who(x.contactId)), c = who(e?.contactId); if (!e || !c) return false; used.add(c.id); quietly(() => S().answerEstimate(e.id, true)); tells(`${c.firstName} ${c.lastName} said yes: ${money(e.total)}.`); return true; },
  /** Somebody writes, and it stands in the one inbox, with the small note Kleegr itself shows. */
  writes(n, tells) { const c = somebody(9 + n); if (!c) return false; used.add(c.id); S().hear(c.id, personOf(c).asks, { channel: 'whatsapp' }); tells(`${c.firstName} wrote on WhatsApp. It\u2019s in your inbox.`); return true; },
  stars(n, tells) { const v = S().invoices.filter((x) => x.status === 'paid' && who(x.contactId))[n], c = who(v?.contactId); if (!c) return false; used.add(c.id); quietly(() => S().addReview({ contactId: c.id, rating: 5, text: 'Everything was ready when they said it would be. Thank you!' })); tells(`Five stars from ${c.firstName} ${c.lastName}.`); return true; },
};
type Kind = keyof typeof DOES;
/** What bothers him, and what he'd love to see happen then. */
const FOR: Record<string, Kind> = { phone: 'call', night: 'call', many: 'call', owed: 'pays', billing: 'pays', cash: 'pays', extras: 'yes', sign: 'yes', quiet: 'yes', pricing: 'yes', everywhere: 'writes', orders: 'writes', callback: 'writes', first: 'writes', asks: 'writes', lost: 'writes', returns: 'stars' };
let turn = Math.floor(Math.random() * 4);
/** What happens for this one, in its order. The call only for somebody who spoke about calls. */
export function orderOf(): Kind[] { const mine = (useVisitor.getState().profile?.hurts ?? []).filter((h) => h.sure === 'said').flatMap((h) => FOR[h.id] ?? []), rest: Kind[] = ['pays', 'writes', 'yes', 'stars'], l = [...(ofCalls() ? ['call' as const] : []), ...mine.filter((x) => x !== 'call'), ...rest.map((_, i) => rest[(turn + i) % rest.length])]; return [...new Set(l)]; }

/** `rests`: his company stands there, nobody talks, nothing waits for an answer. Gives the line for the foot of the glass. */
export function useLives(rests: boolean): string {
  const [line, tells] = useState(''), [touched, touch] = useState(0), done = useRef(new Set<Kind>()), visitor = useStore((s) => s.visitor); useEffect(() => { done.current.clear(); used.clear(); turn++; }, [visitor]);
  useEffect(() => { const f = (e: Event) => { if (e.isTrusted) touch((n) => n + 1); }; addEventListener('pointerdown', f, true); addEventListener('keydown', f, true); return () => { removeEventListener('pointerdown', f, true); removeEventListener('keydown', f, true); }; }, []);
  useEffect(() => {
    if (!rests) return; let on = true, calls = false, t: ReturnType<typeof setTimeout>; const is = () => on, say = (w: string) => { if (on) tells(w); }, naps = (ms: number) => new Promise<void>((r) => { t = setTimeout(r, ms); });
    void (async () => { await naps(WAITS); for (const k of orderOf()) { if (done.current.has(k)) continue; while (on && open()) await naps(3000); if (!on) return; done.current.add(k); calls = k === 'call'; const did = await DOES[k](turn % 5, say, is); calls = false; if (!on) return; if (!did) continue; if (k !== 'call') await naps(6500); say(''); await naps(NEXT); if (!on) return; } })();
    return () => { on = false; clearTimeout(t); tells(''); if (calls) dropCall(); };
  }, [rests, touched]);
  return line;
}
