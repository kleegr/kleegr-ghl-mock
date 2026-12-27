/**
 * "What is this? What do I need it for?" (Chaim: "He should explain everything, how Kleegr works"): two sentences at the most, in plain words. The first says what stands there and what it's good for, the second is counted out of HIS Kleegr
 * in that very moment. `opens()` is the short one, for when he only asked to see a page. scripts/check-quiet.mjs, part 14.
 */
import { nav } from '@/canvas/state';
import { useStore } from '@/store/useStore';
import { counts } from '@/visit/counts';
type Store = ReturnType<typeof useStore.getState>;

type Page = [RegExp, /** when it only opens */ string, /** what it's for */ string | ((s: Store) => string), /** one thing that stands there right now */ ((s: Store) => string)?];
const n = (k: number, one_: string, more = `${one_}s`) => `${k === 1 ? 'One' : k} ${k === 1 ? one_ : more}`, usd = (x: number) => `$${Math.round(x).toLocaleString('en-US')}`, q = (t: string) => counts(t)?.line ?? '';
const nameOf = (s: Store, id?: string) => { const c = s.contacts.find((x) => x.id === id); return c ? `${c.firstName} ${c.lastName}`.trim() : ''; }, first = (t: string) => t.split(/(?<=[.!?])\s+(?=[A-Z])/)[0] ?? '';
/** The rule that did the most, by its name. */
const busiest = (s: Store) => [...s.workflows].filter((w) => w.status === 'published').sort((a, b) => b.enrolled - a.enrolled)[0];
const PAGES: Page[] = [
  [/^\/contacts\/[^/]+/, 'His page.', 'Everything you two ever said, booked and billed stands on this one page.', (s) => { const c = s.contacts.find((x) => nav.path().includes(x.id)), o = c && s.opportunities.filter((x) => x.contactId === c.id && x.status === 'open'); return c ? (o!.length ? `${c.firstName} ${c.lastName} has ${o!.length === 1 ? 'one thing' : `${o!.length} things`} open with you, ${usd(o!.reduce((a, x) => a + x.monetaryValue, 0))}.` : `This one is ${c.firstName} ${c.lastName}.`) : ''; }],
  [/^\/contacts/, 'Your customers, each one with a page of its own.', 'Your customers, each one with a page of its own.', (s) => { const c = s.contacts[0]; return c ? `Touch ${c.firstName} ${c.lastName}, and you see every call, text, job and bill, without asking anybody in the office.` : ''; }],
  [/^\/conversations/, 'Your inbox: calls, texts, WhatsApp and email in one place.', 'Whoever calls you, texts you or writes on WhatsApp or by email lands here, in one place.', (s) => { const l = [...s.conversations].sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt)), u = l.filter((c) => c.unread && nameOf(s, c.contactId)); return u.length ? `${n(u.length, 'is new', 'are new')}, the last one from ${nameOf(s, u[0].contactId)}.` : l[0] ? `The last one was ${nameOf(s, l[0].contactId)}.` : ''; }],
  [/^\/calendars/, 'Your calendar: who comes when.', 'Your calendar: who comes when, and who of yours goes.', () => q('How many appointments do I have today?')],
  [/^\/opportunities/, 'Your board. Every card moves along until it\u2019s paid.', (s) => { const p = s.pipelines.find((x) => s.opportunities.some((o) => o.pipelineId === x.id && o.status === 'open')) ?? s.pipelines[0], l = [...(p?.stages ?? [])].sort((a, b) => a.order - b.order).filter((x) => !/\b(?:lost|went with|somebody else|doesn'?t want|not interested|cancell?ed|said no|gone)\b/i.test(x.name.replace(/\u2019/g, "'"))); return l.length > 1 ? `Every card is one of your ${low(s.account.work.many || 'jobs')}, and it moves from \u201c${l[0].name}\u201d to \u201c${l[l.length - 1].name}\u201d, so you see where each one is stuck.` : 'Every card moves along until it\u2019s paid, so you see where each one is stuck.'; }, (s) => { const l = s.opportunities.filter((o) => o.status === 'open'); return l.length ? `${n(l.length, 'is open', 'are open')} now, ${usd(l.reduce((a, o) => a + o.monetaryValue, 0))} together.` : ''; }],
  [/^\/payments/, 'Your bills: who paid, and who still owes you.', 'Your bills: who paid, and who still owes you.', () => q('Who owes me money?')],
  [/^\/reputation/, 'What people say about you on Google.', 'What people say about you on Google, and what you answer them.', (s) => { const l = s.reviews, w = l.filter((r) => !r.replied).length; return l.length ? `${(l.reduce((a, r) => a + r.rating, 0) / l.length).toFixed(1)} stars now, and ${w ? `${w === 1 ? 'one waits' : `${w} wait`} for your answer` : 'every one is answered'}.` : ''; }],
  [/^\/automations/, 'What runs by itself, so nobody has to remember it.', 'This does the small things by itself, so nobody in the office has to remember them.', (s) => { const w = busiest(s), k = s.workflows.filter((x) => x.status === 'published').length; return w ? `${n(k, 'is on', 'are on')} now, like \u201c${w.name}\u201d.` : ''; }],
  [/^\/marketing/, 'What you send to many: texts, emails and posts.', 'From here you write to all your customers at once, by text or email, and put up your posts.', (s) => `You have ${n(s.contacts.length, 'customer').toLowerCase()} in here to write to.`],
  [/^\/sites\?(?:.*)tab=forms|^\/sites\/forms/, 'Your forms.', 'Somebody fills one out on his phone, and it stands here by itself, nobody types it in again.', (s) => { const f = s.forms[0]; return f ? `\u201c${f.name}\u201d is one of yours.` : ''; }],
  [/^\/sites/, 'Your website.', 'Your website. Whoever asks something there stands in your inbox a second later.'],
  [/^\/reporting/, 'Your numbers.', 'Your numbers, any minute of the day, without calling the bookkeeper.', () => q('How much came in this month?')],
  [/^\/(?:productivity|tasks)/, 'Your people\u2019s tasks: who does what, and by when.', 'Who has to do what, and by when, so nobody says \u201cI thought he was doing it\u201d.', (s) => { const l = s.tasks.filter((t) => t.status === 'open'), late = l.filter((t) => +new Date(t.dueDate) < Date.now() - 86_400_000).length; return l.length ? `${n(l.length, 'is open', 'are open')}${late ? `, and ${late === 1 ? 'one is' : `${late} are`} late` : ''}.` : ''; }],
  [/^\/field-services/, 'Your people out there: who goes where.', 'Who goes where today, in which order, and what they did when they came out.'],
  [/^\/phone/, 'Your phone: numbers and calls.', 'Every call to your office stands here with what was said, also when nobody picked up.', () => q('How many calls did we miss this week?')],
  [/^\/whatsapp/, 'Your WhatsApp, for the whole office.', 'Your WhatsApp, but the whole office answers from the same number, and you see who wrote what.', (s) => { const l = s.conversations.filter((c) => c.channel === 'whatsapp'); return l.length ? `${n(l.length, 'chat')} ${l.length === 1 ? 'is' : 'are'} in it.` : ''; }],
  [/^\/ai/, 'The AI that answers your customers.', 'The AI that picks up when nobody can, day and night, and books the appointment too.', (s) => { const l = s.calls.filter((c) => c.ai && nameOf(s, c.contactId)); return l.length ? `It took ${n(l.length, 'call').toLowerCase()} lately, the last one from ${nameOf(s, l[0].contactId)}.` : ''; }],
  [/^\/settings/, 'Your settings.', 'Who works with you, who sees the money and who doesn\u2019t, your hours and your prices.', (s) => { const l = s.users.filter((u) => !u.isCurrentUser); return l.length ? `${l.slice(0, 2).map((u) => u.name.split(' ')[0]).join(' and ')} ${l.length > 1 ? 'are' : 'is'} in here already.` : ''; }],
  [/^\/memberships/, 'Your courses.', 'Your lessons: somebody new watches how you do it, and you don\u2019t have to explain it every time.'],
  [/^\/$/, 'Your dashboard: how the business stands today.', 'How your business stands this minute, on one page.', () => q('How much came in this month?')],
];
const found = (): Page | undefined => { const all = nav.path(), p = all.split('?')[0]; return PAGES.find(([r]) => r.test(all) || r.test(p)); };
const his = () => { const s = useStore.getState(), li = /^\/lists\/([^/?]+)/.exec(nav.path())?.[1]; return li ? s.lists.find((y) => y.id === li) : undefined; }, low = (t: string) => t.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
/** He asked to see it: what stands there, in one short sentence. */
export const opens = (): string => { const x = his(); return x ? `Your ${low(x.many)}, ${x.rows.length} lines now.` : found()?.[1] ?? 'There it is.'; };
/** What it is, what it's for, and what stands in it right now. */
export function explains(): string {
  const s = useStore.getState(), x = his(); if (x) { const st = x.fields.find((f) => f.type === 'choice' || /stand|status/i.test(f.name)); return `Your own list of ${low(x.many)}, the way you want it, not in a spreadsheet somebody forgot to save. ${n(x.rows.length, 'line')} now${st ? `, and each one shows \u201c${st.name}\u201d` : ''}.`; }
  const p = found(); if (!p) return 'There it is.'; let fact = ''; try { fact = first(p[3]?.(s) ?? ''); } catch { /* then only what it is */ } return `${typeof p[2] === 'string' ? p[2] : p[2](s)} ${fact}`.trim();
}
