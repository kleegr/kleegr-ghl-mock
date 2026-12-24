/**
 * What a made-up customer writes back or says on the phone, without any AI behind it.
 * It reads what we wrote, answers exactly that in his own manner, and sometimes does
 * something with it: pays, signs, picks a time, leaves a review.
 */
import type { Channel, FocusKind, ID, Message } from '@/types';
import { low, type Person } from './who';
import { DAY, timesIn } from './times';
export { timesIn };

export type Deed = { do: 'pay' | 'sign' | 'yes' | 'book' | 'review'; id: ID } | { do: 'confirm' };
export interface Answer { /** Nothing = he leaves it at that. */ words?: string; deed?: Deed; /** The time he took, in our words. */ time?: string; /** The call is over for him. */ bye?: boolean; /** What it was about, for the summary. */ about: string }
export interface Heard { words: string; channel: Channel; ref?: Message['ref']; auto?: string; /** Everything he said before, newest last. */ said: string[]; /** Everything we said before, newest last. */ ours?: string[]; call?: boolean; /** What's open on his name. */ open?: { kind: FocusKind; id: ID }[] }

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** One of these, in his manner, that he didn't say yet. */
function pick(p: Person, said: string[], l: Partial<Record<Person['manner'], string[]>> & { all?: string[] }): string {
  const mine = [...(l[p.manner] ?? []), ...(l.all ?? []), ...Object.values(l).flat()] as string[], was = said.map((x) => x.toLowerCase());
  return mine.find((x) => !was.some((y) => y.includes(x.toLowerCase().slice(0, 28)))) ?? mine[(p.n + said.length) % Math.max(1, mine.length)] ?? 'Ok';
}
const has = (w: string, re: RegExp) => re.test(w);

export function answer(p: Person, h: Heard): Answer {
  const w = h.words.trim(), t = w.toLowerCase(), said = h.said, last = said[said.length - 1] ?? '', times = timesIn(w), asks = /\?/.test(w) || /^(can|could|do|does|did|is|are|will|would|when|where|what|which|how|who|should)\b/i.test(w), open = h.open ?? [], find = (k: FocusKind) => (h.ref?.kind === k ? h.ref.id : open.find((x) => x.kind === k)?.id);
  const say = (l: Parameters<typeof pick>[2], about: string, more: Partial<Answer> = {}): Answer => ({ words: pick(p, said, l), about, ...more }), quiet = (about = ''): Answer => ({ about });
  const met = (re: RegExp) => said.some((x) => re.test(x));

  if (/^voice note$/i.test(w)) return say({ warm: ['Just heard it, thank you!'], short: ['heard it, ok'], careful: ['I listened to it. That\'s clear now.'], busy: ['Can you write it? I can\'t listen now.'], formal: ['Thank you, I listened to your message.'] }, 'heard the voice note');
  // what stands behind a link comes first: he does it
  if (h.ref?.kind === 'review' || has(t, /leave (us )?a review|how did we do|two words from you|review/)) return say({ warm: ['Done! You were wonderful, thank you.', 'My pleasure, just wrote one.'], short: ['done', 'wrote one'], careful: ['I did. I wrote what I liked, and one small thing.'], busy: ['Done.'], formal: ['I have left a review. Thank you.'] }, 'left a review', { deed: { do: 'review', id: h.ref?.id ?? '' } });
  const sign = find('document'); if (sign && (h.ref?.kind === 'document' || has(t, /\bsign\b|paper|agreement|contract/))) return say({ warm: ['Signed! Looking forward.'], short: ['signed'], careful: ['Read it through. Signed.'], busy: ['Signed.'], formal: ['The agreement is signed. Thank you.'] }, 'signed the paper', { deed: { do: 'sign', id: sign } });
  const bill = find('invoice'); if (bill && (h.ref?.kind === 'invoice' || has(t, /\bpay\b|invoice|\bbill\b|open balance|still owe|\bopen\b.*\$|\$.*\bopen\b/)) && !has(t, /thank.*pay|received|got your payment/)) return say({ warm: ['Just paid it. Thank you for the reminder!', 'Paid! Thanks so much.'], short: ['paid', 'just paid'], careful: ['Paid. Can you send me the receipt too?'], busy: ['Paid it now. Sorry, hectic week.'], formal: ['The payment has been made. Thank you.'] }, 'paid the bill', { deed: { do: 'pay', id: bill } });
  const price = find('estimate'); if (price && (h.ref?.kind === 'estimate' || has(t, /estimate|quote|here'?s the price|look at the price|look it over/))) return say({ warm: ['Looks good, let\'s do it!'], short: ['ok go ahead'], careful: ['I went through it. Everything I asked for is in there, so yes.'], busy: ['Fine. Go ahead.'], formal: ['We accept the price. Please go ahead.'] }, 'said yes to the price', { deed: { do: 'yes', id: price } });
  if (h.ref?.id === 'book' || has(t, /\/book\b|pick a time|choose a time|book (it )?(here|yourself|online)/)) return say({ warm: ['Booked it, thank you!'], short: ['booked'], careful: ['I took a time there. Did it go through?'], busy: ['Took a time.'], formal: ['I have chosen a time. Thank you.'] }, 'booked a time', { deed: { do: 'book', id: 'book' } });
  // it's settled, nothing to say but thanks
  if (!asks && has(t, /you'?re (all set|in\b|booked|down for|on the (list|calendar))|you have it|it'?s yours|one is yours|we have you/) && !has(t, /reply (c|yes|1)\b|confirm/)) return say({ warm: ['Thank you so much, see you then!'], short: ['great thanks'], careful: ['Thank you. I wrote it down.'], busy: ['Good, thanks.'], formal: ['Thank you. See you then.'] }, 'is coming');
  if (has(t, /reply (c|yes|1)\b|to confirm|please confirm|can you confirm|(see|expect) you (today|tomorrow|on|at|sunday|monday|tuesday|wednesday|thursday|friday)/) && !/ or .*\?/.test(t)) return say({ warm: ['C. Thank you, see you then!'], short: ['C'], careful: ['C. Should I bring anything?'], busy: ['C'], formal: ['Confirmed. See you then.'] }, 'confirmed', { deed: { do: 'confirm' }, time: times[0] });

  // the end of a talk
  if (has(t, /(have a (good|great|nice|wonderful)|good ?bye|^bye|take care|talk soon|good night|you'?re (very )?welcome|my pleasure|any ?time!?$)/) && !asks) return h.call ? say({ warm: ['Thank you so much. Bye bye!'], short: ['Bye.'], all: ['Thanks, bye.'] }, 'said goodbye', { bye: true }) : quiet('ended');
  if (has(t, /(anything|something) else|is that all|that all\b/)) return say({ warm: ['No, that\'s everything. Thank you so much!'], short: ['no thats it'], careful: ['No, you answered everything. Thank you.'], busy: ['No. Thanks.'], formal: ['No, that is all. Thank you.'] }, 'nothing else', { bye: h.call });

  // not possible, then a time
  if (has(t, /cancel|can'?t (come|make it|do it)|won'?t be able|closed (today|tomorrow)/) && !asks) return say({ warm: ['Oh, what a pity. When can you do it instead?'], short: ['ok when then'], careful: ['Hm. What other day do you have?'], busy: ['I really need it this week. When?'], formal: ['I understand. Please suggest another day.'] }, 'wants another day');
  if (times.length && (asks || has(t, /\bor\b|works|free|available|open(ing)?|come|see you|put you|be there|shift/))) {
    if (has(t, /late|delay|behind|traffic/)) return say({ warm: ['No problem, thanks for telling me!'], short: ['ok'], careful: ['Ok. Is that sure now?'], busy: ['Ok, but not later please.'], formal: ['Understood. Thank you for letting me know.'] }, 'is fine with later');
    const two = times.length > 1 && /\bor\b/.test(t), it = two ? times[p.n % 3 === 0 ? 1 : 0] : times[0], bare = /^\d/.test(it), day = two && bare ? times.find((x) => new RegExp(DAY, 'i').test(x))?.match(new RegExp(DAY, 'i'))?.[0] : undefined, x = cap(day ? `${day} at ${it}` : it);
    return { ...say({ warm: [`${x} is perfect, thank you!`], short: [`${x.toLowerCase()} is good`], careful: [`${x} works for me. About how long does it take?`, `${x} is fine then.`], busy: [`${x}. Thanks.`], formal: [`${x} suits me. Thank you.`] }, `took ${x}`), time: x };
  }
  if (has(t, /running .{0,16}late|be late|\blate(r)?\b.{0,8}sorry|delay|stuck in traffic|take(s)? (a little )?longer/)) return say({ warm: ['No problem at all, thanks for telling me!'], short: ['ok no problem'], careful: ['Ok, thanks. About how long?'], busy: ['Ok. Text me when you\'re close.'], formal: ['Thank you for letting me know.'] }, 'is fine with later');
  if (has(t, /on (my|the|his|our) way|be there (in|soon)|minutes away|almost there|left for you|outside/)) return say({ warm: ['Great, the door is open!'], short: ['ok, side door'], careful: ['Thank you. Please ring, the bell works again.'], busy: ['Good. Call me when you\'re here.'], formal: ['Thank you. We are here.'] }, 'is waiting');
  if (has(t, /(sorry )?we missed (you|your call)|missed (you|your call)|you (just )?called|returning your call|tried to (reach|call)/)) return { words: met(new RegExp(p.wants.split(' ').slice(-1)[0], 'i')) ? pick(p, said, { all: ['Yes, please call me when you can.', 'Text is fine too. When could it be?'] }) : p.asks, about: `wants ${p.wants}` };

  // his own things that somebody asks about
  const hits = (k: { about: string }) => k.about.split(/[ ,/]+/).filter((x) => x.length > 2 && t.includes(x.toLowerCase())).length, known = [...p.knows].sort((a, b) => hits(b) - hits(a))[0], n = known ? hits(known) : 0;
  if (n && (asks || (n > 1 && !said.includes(known.says)))) return { words: known.says, about: known.about };
  if (asks) {
    if (has(t, /address|where (do you|are you|is it|should|to)|what street|which town/)) return say({ warm: [`${p.place}. Thank you!`], short: [p.place], careful: [`${p.place}. The side door, please.`], busy: [p.place], formal: [`The address is ${p.place}.`] }, 'gave the address');
    if (has(t, /picture|photo|send (me|us) (a|the)|video/)) return say({ warm: ['Sure, one minute, I\'m taking a picture.'], short: ['sending'], careful: ['Of course. From which side do you need it?', 'Here you go, two of them.'], busy: ['Tonight when I\'m home.'], formal: ['I will send it shortly.'] }, 'sends a picture');
    if (has(t, /name|who (am i|is this)|spell/)) return say({ all: [`${p.name}.`, `It's ${p.first}.`] }, 'gave the name');
    if (has(t, /phone|number|reach you|call you/)) return say({ warm: ['Yes, this number is good. After 10 is best!'], short: ['this one'], careful: ['This number, but a text is better.'], busy: ['Text me. I can\'t talk now.'], formal: ['You can reach me on this number.'] }, 'can be reached here');
    if (has(t, /e-?mail/)) return say({ all: [`${p.first.toLowerCase()}.${p.last.toLowerCase()}@example.com`] }, 'gave the email');
    if (has(t, /how many|how much do you|how big|what size|how long is/)) return say({ warm: ['Let me count... three. Maybe four, if there\'s a better price!'], short: ['3'], careful: ['Three for now. Does the price change with four?'], busy: ['Three.'], formal: ['Three, please.'] }, 'said how many');
    if (has(t, /when|what (day|time)|which day/)) return say({ warm: ['Any morning is good for me, the sooner the better!'], short: ['mornings'], careful: ['Mornings are best. Not Friday, please.'], busy: ['Monday or Tuesday, early.'], formal: ['A weekday morning would suit me best.'] }, 'mornings are best', {});
    if (has(t, /how are you|how'?s (it|everything)|how are things/)) return say({ warm: [`Very good, thank you! ${h.call ? 'And you?' : `By the way, ${low(p.asks.replace(/^(hi|good day)[!,.]? ?/i, ''))}`}`], short: ['good, you?'], all: ['Good, thank you. How can I help you?'] }, 'is fine');
    if (has(t, /what (do|can|are|is|kind|would)|which (one|color|service|kind)|tell me|what'?s (it|going|wrong|the)|help you|do for you/)) return met(new RegExp(p.wants.split(' ').slice(-1)[0], 'i')) ? say({ warm: ['Just like I wrote. Whatever you recommend is good for me!'], short: ['like i wrote'], careful: ['What would you take in my place?'], busy: ['The regular one.'], formal: ['I leave that to you.'] }, `wants ${p.wants}`) : { words: p.asks, about: `wants ${p.wants}` };
    if (has(t, /happy|satisfied|everything (ok|good|fine)|like it|working (well|now)|went (well|ok)/)) return say({ warm: ['Very happy! I already told my sister about you.'], short: ['all good thanks'], careful: ['Yes. One small thing, but I\'ll ask next time.'], busy: ['All good.'], formal: ['Yes, everything is in order.'] }, 'is happy');
    if (has(t, /why/)) return say({ warm: ['I\'ll tell you the truth, I just didn\'t get to it!'], short: ['was busy'], careful: ['I wanted to compare first.'], busy: ['No time. That\'s the whole reason.'], formal: ['There was no particular reason.'] }, 'didn\'t get to it');
    return say({ warm: ['Yes, please! That would be great.', 'Yes! Thank you so much.'], short: ['yes', 'ok yes'], careful: ['Yes, if the price stays the same.', 'Yes, that\'s good.'], busy: ['Yes. Go ahead.', 'Yes.'], formal: ['Yes, please do.', 'Yes, thank you.'] }, 'said yes');
  }

  if (h.auto && has(t, /off\b|special|sale|new (this|for)|season|save|\d+%|first\./)) return p.n % 4 === 0 ? say({ warm: ['Ooh, yes please! Put me in.'], short: ['yes im in'], careful: ['How long is that good for?'], busy: ['Yes. Call me.'], formal: ['I am interested. Please tell me more.'] }, 'is interested') : quiet('read it');
  if (has(t, /sorry|apolog|our mistake|my fault/)) return say({ warm: ['It\'s fine, really! It happens to everybody.'], short: ['no problem'], careful: ['Ok. Thanks for saying it.'], busy: ['Fine. Just fix it, please.'], formal: ['Thank you, I appreciate that.'] }, 'accepted the apology');
  if (has(t, /ready|arrived|is here|finished|done|pick (it )?up/)) return say({ warm: ['Wonderful! I\'ll come by today. Until when are you open?', 'Great news, thank you!'], short: ['coming today'], careful: ['Great. Until when are you open?'], busy: ['I\'ll send somebody.'], formal: ['Thank you. I will come and collect it.'] }, 'comes to pick it up');
  if (h.auto && has(t, /came in|receipt|got your payment/)) return say({ warm: ['Thank you! You did a wonderful job.'], short: ['thanks'], careful: ['Got it, thank you.'], busy: ['Thanks.'], formal: ['Received, thank you.'] }, 'said thanks');
  if (has(t, /\$ ?\d|price|cost/)) return say({ warm: ['That\'s fair. Let\'s do it!'], short: ['ok good'], careful: ['Does that include everything?', 'Ok, that\'s clear. Go ahead.'], busy: ['Ok. When?'], formal: ['The price is acceptable.'] }, 'is fine with the price');
  if (has(t, /call you|get back|let you know|check|look into|find out|tomorrow|today|shortly/)) return met(/waiting|thank/i) ? quiet('waits') : say({ warm: ['Perfect, thank you! I\'m waiting to hear.'], short: ['ok thanks'], careful: ['Thank you. Until when, about?'], busy: ['Ok. Text, don\'t call.'], formal: ['Thank you. I look forward to it.'] }, 'waits to hear');
  if (has(t, /^(hi|hello|hey|good (morning|afternoon|day))\b/) && t.length < 60 && !met(/need|asking|would like/i)) return { words: p.asks, about: `wants ${p.wants}` };
  if (/^(ok|thanks|thank you|great|perfect|got it|c$)/i.test(last) && !h.call) return quiet('all said');
  return say({ warm: ['Thank you so much!'], short: ['ok thanks'], careful: ['Good to know, thank you.'], busy: ['Ok.'], formal: ['Thank you for letting me know.'] }, 'said thanks');
}

/** How it stands in an email. */
export const asMail = (p: Person, words: string) => (p.manner === 'short' || p.manner === 'busy' ? `${cap(words)}\n\n${p.first}` : `${p.manner === 'formal' ? 'Good day,' : 'Hi,'}\n\n${cap(words)}\n\n${p.manner === 'formal' ? `Best regards,\n${p.name}` : p.first}`);
