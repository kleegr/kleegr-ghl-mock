import { menuOf } from '@/components/shell/useMenu';
import { REAL, realPath } from '@/data/real';
import { hisWords } from '@/store/parts';
import { useStore } from '@/store/useStore';
import { Meant } from '../one';
import { isFresh } from '@/data/which';
import type { FocusKind } from '@/types';
import { opened } from '@/utils/useFocus';
import { Problem, type Command, type Ctx, type Target } from '../types';

/* Places in the menu, with the words people say for them. */
export const PLACES: [path: string, name: string, words: RegExp][] = [
  ['/', 'Dashboard', /\b(dashboard|start page|overview|main page|home)\b/],
  ['/whatsapp-status', 'WhatsApp Status', /\b(whats ?app status\w*|status planner|statuses)\b/],
  ['/whatsapp', 'WhatsApp', /\bwhats ?apps?\b(?! (status|text|message))/],
  ['/mail', 'Kleegr Mail', /\b(kleegr mail|gmail|outlook)\b/],
  ['/conversations', 'Conversations', /\b(conversations?|inbox|messages?|texts?|chats?|whatsapps?|emails?|who('s| is) waiting)\b/],
  ['/calendars', 'Calendars', /\b(calendars?|appointments?|schedule|bookings?|free (time|on|at)|week|slots?)\b/],
  ['/contacts', 'Contacts', /\b(contacts?|customers?|clients?|people|patients|tenants|students)\b/],
  ['/opportunities', 'Opportunities', /\b(opportunit\w+|deals?|pipelines?|board|quotes?|leads?|sales)\b/],
  ['/payments', 'Payments', /\b(quickbooks|payments?|invoices?|bills?|owes?|owing|money|paid|products|prices|estimates?)\b/],
  ['/automations', 'Automations', /\b(automations?|by itself|automatic(ally)?|follow.?ups?|reminders?|workflows?)\b/],
  ['/ai/conversation', 'AI Agents', /\b(ai agents?|agents?|receptionist|answer(s|ing)? the phone|picks? up)\b/],
  ['/ask-ai', 'Ask AI', /\b(ask ai)\b/],
  ['/ai-studio', 'AI Studio', /\b(ai studio)\b/],
  ['/reputation', 'Reputation', /\b(reviews?|reputation|stars)\b/],
  ['/marketing/email', 'Email campaigns', /\b(campaigns?|newsletters?|marketing|email blast)\b/],
  ['/marketing/sms', 'Text campaigns', /\b(text (blast|campaign)|sms campaign|mass text)\b/],
  ['/sites', 'Sites', /\b(websites?|sites?|landing pages?|funnels?|forms?)\b/],
  ['/productivity', isFresh() ? 'Tasks' : 'Productivity', /\b(tasks?|to.?dos?|projects?|productivity)\b/],
  ['/tickets', isFresh() ? 'Help desk' : 'Tickets', /\b(tickets?|complaints?|help desk)\b/],
  ['/phone', 'Phone', /\b(phone|calls?|voicemails?|recordings?)\b/],
  ['/reporting', 'Reporting', /\b(reports?|reporting|numbers|how (did|are) we)\b/],
  ['/documents', 'Documents', /\b(documents?|contracts?|sign(ing|ature)?)\b/],
  ['/memberships', 'Memberships', /\b(memberships?|courses?|lessons)\b/],
  ['/media', 'Media', /\b(media|photos|pictures|files)\b/],
  ['/settings/staff', 'Users', /\b(staff|my team|logins?|permissions)\b/],
  ['/settings', 'Settings', /\b(settings)\b/],
];
/** The pages by the words he has for them: his menu, his own lists ("Bags for today"), and what his trade calls the others ("Jobs", "Bills"). The page itself keeps its real name. */
const his = (words: string, near = false): [string, string] | null => {
  const s = useStore.getState(), tidy = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\b(the|my|our|page|list|tab|please|open|show|me|all)\b/g, ' ').replace(/\s+/g, ' ').trim(), w = tidy(words); if (!w) return null;
  const { groups, pinned } = menuOf(s.parts, s.lists, s.made, s.pins, [], true), menu = [...pinned.map((p): [string, string] => [p.path, p.label]), ...groups.flatMap((g): [string, string][] => (g.path ? [[g.path, g.label]] : [...(g.bar && g.pages[0] ? [[g.pages[0].path, g.label] as [string, string]] : []), ...g.pages.map((p): [string, string] => [p.path, p.label])]))], real = REAL ? [...s.lists.map((x): [string, string] => [`/lists/${x.id}`, x.many]), ...Object.entries(hisWords(s)).flatMap(([usual, n]): [string, string][] => { const at = usual === 'Your business' ? realPath('/special') : menu.find(([, y]) => y === usual)?.[0]; return at ? [[at, n]] : []; })] : [], l = [...menu, ...real], hit = l.find(([, n]) => tidy(n) === w);
/* these two words mean the whole page, not the one tab that's called like it */ if (/^(reports?|bills?|invoices?)$/.test(w)) return null; if (hit || !near) return hit ?? null;
  const big = (t: string) => tidy(t).split(' ').filter((x) => x.length > 3 && !/^(today|tomorrow|week|what|that|with|from|this|for)$/.test(x)).map((x) => x.replace(/s$/, '')), mine = big(words); return l.find(([, n]) => { const b = big(n); return b.length && b.every((x) => mine.includes(x)); }) ?? null;
};
export function place(words: string): [string, string] | null {
  const own = his(words); if (own) return own;
  const w = ' ' + words.toLowerCase().trim() + ' ', named = PLACES.find(([p, n]) => w.trim() === n.toLowerCase() || w.trim() === p); if (named) return [named[0], named[1]];
  let best: [string, string] | null = null, at = 1e9; for (const [p, n, r] of PLACES) { const m = w.match(r); if (m && m.index! < at) { at = m.index!; best = [p, n]; } } return his(words, true) ?? best;
}

/** Opens exactly that record: the screen does it itself when it listens for it, else the hand presses it. */
export async function focus(c: Ctx, kind: FocusKind, id: string, or: Target): Promise<void> {
  if (Meant.quick) return; c.store().setFocus(kind, id); const n = c.store().focus?.n || 0; for (let i = 0; i < 6; i++) { await new Promise((r) => setTimeout(r, 25)); if (opened(kind, n)) return; }
  if (kind === 'appointment' || kind === 'day') { const v = c.store().appointments.find((x) => x.id === id); await turnTo(c, new Date(v ? v.startTime : id.slice(0, 10) + 'T12:00')); return; }
  if (document.documentElement.classList.contains('kl-build')) return; // on the empty canvas the piece that stands there is that one already: a press on the name would hit something else, the phone sign beside it
  if (!(await c.hand.click({ id }))) await c.hand.click(or);
}
/** Turns the calendar to the week of that day, the way a person does: today, then on. */
async function turnTo(c: Ctx, to: Date) {
  const sunday = (d: Date) => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - x.getDay()); return +x; }, n = Math.round((sunday(to) - sunday(new Date())) / (7 * 864e5)); const q = (s: string) => [...document.querySelectorAll<HTMLElement>('#root button')].find((b) => b.getAttribute('aria-label') === s || b.innerText.trim() === s);
  q('Today')?.click(); await new Promise((r) => setTimeout(r, 60)); const b = q(n > 0 ? 'Next period' : 'Previous period'); if (!n || !b || Math.abs(n) > 26) return; await c.hand.click(b); for (let i = 1; i < Math.abs(n); i++) { q(n > 0 ? 'Next period' : 'Previous period')?.click(); await new Promise((r) => setTimeout(r, 90)); } await new Promise((r) => setTimeout(r, 120));
}

export const commands: Command[] = [
  // these two are done by the talk itself
  { name: 'take.back', does: 'takes the last thing back that you changed, or the last few', needs: { 'steps?': 'how many of the things you did, 1 when he means the last one, all = everything' }, run: () => ({ did: '' }) },
  { name: 'start.again', does: 'everything as in the beginning, for a new person or when he wants to start over', run: () => ({ did: '' }) },
  { name: 'screen.open', does: 'opens a place: ' + PLACES.map((x) => x[1]).join(', '), needs: { where: 'its name' }, looks: true,
    async run(a, c) { const w = String(a.where || '').trim(); if (/^\/[\w/-]+/.test(w)) { await c.go(w); return { did: `${w.split('/').pop()!.replace(/[?].*/, '').replace(/-/g, ' ')} is open` }; } const p = place(w); if (!p) { const { nearest } = await import('@/tools/nearest'), x = await nearest(w, c); if (x) return x; throw new Problem(`I don't see anything called ${w ? `"${w}"` : 'that'} here.`); } await c.go(p[0]); return { did: `${p[1]} is open` }; } },
  { name: 'screen.point', does: 'circles something that stands on the screen now, to show it to him', needs: { what: 'its words, exactly as on the screen' }, looks: true,
    async run(a, c) { const ok = await c.hand.ring({ text: String(a.what || '') }); if (!ok) throw new Problem(''); return { did: `circled "${a.what}"` }; } },
  { name: 'screen.press', does: 'presses a button, tab or line that stands on the screen, when no other command does it', needs: { words: 'exactly as on the screen', 'near?': 'words beside it, when there are several' },
    async run(a, c) { const w = String(a.words || ''); if (/\b(sign out|log ?out|reset demo)\b/i.test(w)) throw new Problem("That one I leave alone."); if (!(await c.hand.click({ text: w, near: a.near ? String(a.near) : undefined }))) throw new Problem(`I don't see "${w}" here.`); return { did: `pressed "${w}"` }; } },
  { name: 'screen.fill', does: 'types into a field that stands on the screen, when no other command does it', needs: { field: 'its name on the screen', value: 'what to type' },
    async run(a, c) { if (!(await c.hand.fill({ text: String(a.field || '') }, String(a.value ?? '')))) throw new Problem(`I don't see a field called ${a.field}.`); return { did: `${a.field}: ${a.value}` }; } },
];
