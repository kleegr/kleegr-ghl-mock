/** After a WhatsApp Status goes out: people open it one after the other, some like it, one or two answer it, and a repeating one is planned again. */
import type { Contact, ID, WaStatus } from '@/types';
import { useStore } from '@/store/useStore';
import { canSee, nextOf } from '@/store/phone';
import { useLive } from './live';
import { better, people } from './think';
import { hash, personOf, type Person } from './who';
import { swoosh } from './sound';
import { useCall } from './call';

const S = () => useStore.getState(), L = () => useLive.getState(), done = new Set<ID>();
let jobs: ReturnType<typeof setTimeout>[] = [];
const later = (ms: number, f: () => void) => { jobs.push(setTimeout(f, ms * people.pace)); };
const there = (id: ID) => S().statuses.some((x) => x.id === id);
/** Who gets it, the ones who look first on top. */
export const audienceOf = (s: Pick<WaStatus, 'to' | 'only' | 'without'>): Contact[] => canSee(s, S().contacts, S().phoneRules.neverShow);

const SAYS: [RegExp, Record<Person['manner'], string>][] = [
  [/open(ing|ings)\b|left|spots?\b|be first|yours|who wants/i, { short: 'I want it', warm: 'Oh, I\'d love that one! Is it still open?', careful: 'Which days are still open?', busy: 'Put me down. Text me the time.', formal: 'I would like to take one of these, please.' }],
  [/\$ ?\d|price|% off|sale/i, { short: 'Can I still get this price?', warm: 'That\'s a good price! How do I get it?', careful: 'Is that the full price, with everything?', busy: 'Good. Send me the link.', formal: 'Is this price also good for next week?' }],
  [/before and after|done today|finished/i, { short: 'Looks good. How much?', warm: 'Wow, that came out beautiful! How much is something like this?', careful: 'Nice work. How long did this take?', busy: 'I need the same. Call me tomorrow?', formal: 'Very nice work. Could you send me a price for something similar?' }],
  [/\bnew\b|just (came|got) in|arrived/i, { short: 'Can I come see it?', warm: 'So nice! Can I come see it this week?', careful: 'What\'s different from the old one?', busy: 'Hold one for me', formal: 'Is it available already?' }],
  [/thank you|reviews?|mazel tov|congrat/i, { short: 'You earned it', warm: 'You deserve every one of them!', careful: 'Well earned. I was happy too.', busy: 'Good for you!', formal: 'Well deserved.' }],
  [/open until|we're open|closed|hours/i, { short: 'Good to know', warm: 'Good to know, I\'ll come by in the morning!', careful: 'Do I need an appointment?', busy: 'I\'ll be there at 11', formal: 'Thank you. Is it possible to come without an appointment?' }],
  [/\bneeds?\b|ask us|write us|answer here|\?/i, { short: 'Me. What does it cost?', warm: 'Yes, me! Can you tell me more?', careful: 'What does it include?', busy: 'Yes, call me today', formal: 'I am interested. Could you tell me more?' }],
];
export function answerTo(s: WaStatus, c: Contact): string { const p = personOf(c), x = SAYS.find(([r]) => r.test(s.words)); return x ? x[1][p.manner] : { short: 'How much is it?', warm: 'Very nice! Can you tell me more?', careful: 'What exactly is this?', busy: 'Interested. Call me.', formal: 'I would like to know more about this.' }[p.manner]; }

function goes(s: WaStatus) {
  done.add(s.id); const to = audienceOf(s).sort((a, b) => hash(s.id + a.id) - hash(s.id + b.id)), many = Math.min(to.length, Math.max(3, Math.round(to.length * (0.36 + (hash(s.id) % 24) / 100)))), mine = L().mine, look = to.slice(0, many).filter((c) => c.id !== mine);
  look.forEach((c, i) => later(i < 8 ? 1300 + i * 750 : 7300 + (i - 8) * 1300, () => there(s.id) && S().sawStatus(s.id, c.id, hash(`l${s.id}${c.id}`) % 7 === 0)));
  const [one, two] = look; if (mine && to.some((c) => c.id === mine)) later(1200, () => { useLive.setState((x) => ({ phone: { contactId: mine, app: 'whatsapp', n: (x.phone?.n ?? 0) + 1 }, small: false })); L().setStory(mine, s.id); });
  if (one) later(1700, () => { const shows = !people.ready && !L().mine && !L().crowd && !useCall.getState().call; if (shows) { L().show(one.id, 'whatsapp'); L().setStory(one.id, s.id); } void says(s, one, shows, 2600); });
  if (two) later(11_000, () => void says(s, two, false, 0));
  const next = nextOf(s); if (next) S().addStatus({ ...s, at: new Date(next).toISOString(), viewers: [], replies: [], likes: [] });
}
async function says(s: WaStatus, c: Contact, seen: boolean, ms: number) {
  if (!there(s.id)) return; const b = S().account, w = better({ who: personOf(c), kind: 'message', channel: 'whatsapp', words: s.words, talk: [], about: 'he saw this WhatsApp Status and answers it', plain: answerTo(s, c), business: { name: b.name, trade: b.trade } });
  await new Promise((r) => later(ms, () => r(0))); const words = await w; if (!there(s.id) || L().mine === c.id) return;
  if (seen && people.pace) await new Promise<void>((ok) => { const n = Math.max(8, words.length); for (let i = 1; i <= n; i++) later(i * 48, () => useLive.setState((x) => ({ typing: { ...x.typing, [c.id]: words.slice(0, i) } }))); later(n * 48 + 350, ok); });
  useLive.setState((x) => { const typing = { ...x.typing }; delete typing[c.id]; return { typing, story: { ...x.story, [c.id]: undefined } }; }); if (!there(s.id)) return;
  S().hear(c.id, words, { channel: 'whatsapp', status: s.id }); swoosh(); if (seen) useLive.setState((x) => (x.phone?.contactId === c.id ? { phone: { ...x.phone, app: 'whatsapp', n: x.phone.n + 1 } } : {}));
}
/** The one whose moment has come goes out. Looks every few seconds and whenever one is written. */
function due() { if (people.ready || S().onlyHeld /* a rule is being tried, months ahead: only that one customer lives there */) return; const now = Date.now(); S().statuses.filter((s) => !s.draft && +new Date(s.at) <= now + 400 && !s.viewers.length && !done.has(s.id)).slice(0, 3).forEach(goes); }
export function startStatuses(): () => void {
  let rev = S().demoRevision; const first = setTimeout(due, 1500), t = setInterval(due, 5000), off = useStore.subscribe((s, was) => { if (s.demoRevision !== rev) { rev = s.demoRevision; jobs.forEach(clearTimeout); jobs = []; done.clear(); } else if (s.statuses !== was.statuses && s.statuses.length >= was.statuses.length) setTimeout(due, 0); });
  return () => { clearTimeout(first); clearInterval(t); off(); };
}
/** The newest one that's still up and that he may see. */
export function upFor(contactId: ID, all: WaStatus[]): WaStatus | undefined { const now = Date.now(), c = S().contacts.find((x) => x.id === contactId); return c && all.filter((s) => !s.draft && +new Date(s.at) <= now && now - +new Date(s.at) < 24 * 3_600_000 && canSee(s, [c], S().phoneRules.neverShow).length).sort((a, b) => +new Date(b.at) - +new Date(a.at))[0]; }
