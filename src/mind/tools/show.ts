/**
 * `show { place, who? }`: one place or one thing, at once. It closes whatever lies over the page, opens it, puts the light on exactly that thing, and comes back only when it really stands there, with what one sees (see.ts).
 * The forty quick ones stand in places.ts, every other page of Kleegr in more.ts, his own things are found by their name. What Kleegr hasn't is said as it is.
 */
import { findPerson } from '@/assistant/people';
import { Problem } from '@/assistant/types';
import { nav } from '@/canvas/state';
import { useStore } from '@/store/useStore';
import type { FocusKind } from '@/types';
import { pagesFor } from '@/shows/names';
import { fullName } from '@/utils';
import { about, clear, dateOn, frame, lands, light, main, reveal, see, shows, stands, wordsOf } from '../see';
import { missed } from '../deeper';
import { mind } from '../mind';
import type { Result, Tool } from '../types';
import { MISSING, PAGES } from './more';
import { base, redraw } from './base';
import { byKey, DAY, KEYS, OWED, PLACES, placeOf, type Found, type Place } from './places';

/** The newest wish counts: an older one that's still on its way does nothing more. */
let turn = 0;
export const newest = () => ++turn, still = (n: number) => n === turn;
const now = () => performance.now(), plain = (p: string) => p.split(/[?#]/)[0].replace(/\/$/, '') || '/';
/** Opens it and waits until it stands there. `found`: one thing on that page. */
export async function open(path: string, at: Place['at'], found: Found | undefined, my: number, ms = 1100, fresh?: FocusKind): Promise<HTMLElement | null | undefined> {
  const s = useStore.getState(), from = nav.path(), again = from === path && !found?.kind;
  await clear(); if (!still(my)) return undefined; redraw(plain(from) === plain(path), found?.anew);
  if (again || (plain(from) === plain(path) && !found?.kind && s.focus)) { /* the same address with something open inside: it starts anew */ s.setFocus(fresh ?? 'list'); }
  const other = plain(from) === plain(path) && /[?]/.test(path) && !found?.kind, was = other ? (document.querySelector('main')?.textContent ?? '') : '';
  nav.go(path); if (other) { /* another part of the page that's open: what stands there now is still the part before */ const end = now() + 350; while (now() < end && (document.querySelector('main')?.textContent ?? '') === was) await frame(); }
  if (found?.kind && found.id) useStore.getState().setFocus(found.kind, found.id);
  const want = found?.at ?? at ?? [], end = now() + ms; let e = await lands(path, want, ms); if (!still(my)) return undefined;
  if (want.length && !e && now() < end + 50) e = await lands(path, want, 150);
  // something that was open before may lie over it still, or came up meanwhile
  const x = see(e); if (x.over) { await clear(e); await frame(); } return e;
}
/** The box on this page whose title says what he asked for, when it isn't in sight at the top. */
function partOf(words: RegExp): HTMLElement | undefined {
  const m = main(); if (!m) return undefined; const top = m.getBoundingClientRect(), h = [...m.querySelectorAll<HTMLElement>('h2,h3,h4')].filter((x) => x.offsetHeight > 0 && words.test(x.innerText) && x.innerText.length < 60)[0]; if (!h) return undefined;
  const r = h.getBoundingClientRect(); if (r.top < top.top + top.height * 0.5) return undefined; let b: HTMLElement = h; for (let i = 0; i < 4 && b.parentElement && b.parentElement !== m && b.parentElement.offsetHeight < top.height * 0.9 && b.parentElement.querySelectorAll('h2,h3,h4').length === b.querySelectorAll('h2,h3,h4').length + (b === h ? 1 : 0); i++) b = b.parentElement; return b;
}
/** Not one of them: all. */ const EVERY = /^(?:(?:all|every\w*|both|the whole)\b.*|(?:the )?(?:late|open|unpaid|new|last|latest|newest) ones?|(?:the )?(?:last|latest|newest|new|late|first|next|best|biggest)|it|them|this|that|one|any|some|me|his|my|here|customers?|the customers?|(?:today|tomorrow|tonight|yesterday|now|this|next|last|on|the)?\s*(?:today|tomorrow|morning|afternoon|week|month|day|(?:sun|mon|tues|wednes|thurs|fri|satur)days?))$/i, NAMED = /^\p{Lu}/u;
const nameIn = (w: string): string => { try { const p = findPerson(w, useStore.getState().contacts); return p ? fullName(p) : ''; } catch { return ''; } };
/** The line, the card, the button on the page that says it: all its words, small endings don't count. */
const reads = (w: string): HTMLElement | undefined => { const m = main(), has = w.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((x) => x.length > 2 && !/^(?:the|and|for|his|her|our|one|all|with|from)$/.test(x)).map((x) => x.replace(/(?:ies|es|s)$/, '')); if (!m || !has.length) return undefined; const l = [...m.querySelectorAll<HTMLElement>('tr,[data-id],li,article,[data-widget],section,button,a,h1,h2,h3,td,p,label')].filter((e) => { const t = (e.innerText ?? '').toLowerCase(); return has.every((x) => t.includes(x)) && shows(e); }); return l.find((e) => e.matches('tr,[data-id],li,article')&& (e.innerText ?? '').length < 400) ?? l.sort((a, b) => (a.innerText ?? '').length - (b.innerText ?? '').length)[0]; };
/** What would show it after all: a paper the customer signs, a list of his own, what is known about it. */
const instead_ = (w: string, k?: string): string => (/\b(?:papers?|slips?|tickets?|notes?|forms?|sheets?)\b/i.test(w) && k !== 'sign' ? 'do customer_signs' : NAMED.test(w) && nameIn(w) ? `show customer, ${nameIn(w)}` : `know, about "${w}"`);
/** He asks who still has to pay. */ const OWES = /\b(?:(?:did|do|does|has|have)(?:n'?t| not) (?:pa(?:y|id)|settled?)|unpaid|owes?|owing|overdue|(?:pays?|paying) late|late (?:payers?|rents?|bills?|invoices?))\b/i;
/** What he said last, not longer than forty seconds ago. */ const lately = (): string => { const t = [...mind.visit.talk].reverse().find((x) => x.who === 'he'); return t && Date.now() - t.at < 40000 ? t.text : ''; };
const dayIn = (w: string): string => w.match(/\b(?:day after tomorrow|today|tomorrow|(?:next )?(?:sun|mon|tues|wednes|thurs|fri|satur)day)(?: (?:morning|afternoon|evening))?\b/i)?.[0] ?? '', /** Asks what a day looks like. */ GOES = /\b(?:going on|happen\w*|plan\w*|what do (?:i|we) have|who(?:'s| is)? com\w+|coming|look(?:s|ing)? like|my day|the day|have (?:on|for)|got)\b|^\W*(?:day after tomorrow|today|tomorrow|(?:next )?\w+day)\W*$/i;
/** What he said last decides, whatever the place is called (VOICE, 8:45 PM: "Show me who didn't pay me yet" opened the money that came in, "what's going on tomorrow" lost the day). Nothing: the call is right as it is. */
export function meant(key: string, words: string, who: string, said: string): { key: string; who: string } | undefined {
  const owes = /^(?:payments|bill)$/.test(key) ? OWED.test(who) || OWES.test(`${who} ${words}`) : OWES.test(who) || (!key && OWES.test(words) && !/\b(?:remind\w*|texts?|rules?|automat\w*|when|if)\b/i.test(words));
  if (owes || (/^(?:payments|bill|customers?|numbers|home)$/.test(key) && !who && OWES.test(said) && !/\b(?:he|she|him|her|his|remind\w*|rules?|text)\b/i.test(said))) return { key: 'bill', who: !who || EVERY.test(who) || OWES.test(who) || OWED.test(who) ? 'the late ones' : who };
  if (/^(?:calendar|crew_day)$/.test(key) && !DAY.test(who) && (!who || dayIn(who))) { const d = dayIn(who) || dayIn(words) || dayIn(said); return d ? { key, who: d } : undefined; }
  if (key && (key !== 'home' || who || /\btoday\b/i.test(said))) return undefined; const w = key ? said : `${words} ${who}`, d = GOES.test(w) ? dayIn(w) : ''; return d ? { key: 'calendar', who: d } : undefined;
}
const near_ = (k: string) => `show ${k}`;

export const show: Tool<{ place: string; who?: string }> = {
  name: 'show',
  description: `Opens one place or thing on the screen, in front of him, at once. Use it whenever you speak about something he could see. place: one of ${KEYS.join(', ')}. Anything else he asks to see: his own words for it. who: which one, a name, a day ("tomorrow", "Monday"), "the last one" or "the late ones" (who did not pay yet); empty = the one that shows it best.`,
  parameters: { type: 'object', properties: { place: { type: 'string', description: 'a key from the list, or his own words' }, who: { type: 'string', description: 'whose, which one, or which day: "tomorrow"' } }, required: ['place'] },
  async run(a, c): Promise<Result> {
    const my = newest(), s = useStore.getState(), words = String(a.place ?? '').trim(), ask = String(a.who ?? '').trim(); let who = ask, /** "A delivery paper": not any paper. */ kind = '', /** Only a likely page: it has to say the word. */ guess = false, place: Place | undefined = byKey.get(words.toLowerCase().replace(/[\s-]+/g, '_')), found: Found | undefined, path = '', is = '', part: RegExp | undefined;
    if (!words) return { ok: false, why: 'what should I show?', now: see() };
    { const m = meant(place?.key ?? '', words, who, lately()); if (m) { place = byKey.get(m.key); who = m.who; } }
    const gone = MISSING.find(([r]) => r.test(words)); if (gone && !place) { missed('team'); return { ok: false, why: `Kleegr doesn't have ${gone[1]} today, our team can look at building it`, now: see() }; }
    const whole = words.replace(/\b(?:show|open|see|me|the|my|our|his|a|an|please|page|screen|tab)\b/gi, ' ').replace(/\s+/g, ' ').trim() || words;
    // a page of its own by its own name comes before one word of it: "gift cards" isn't the board with its cards
    if (!place) { const hits = PAGES.map((p) => ({ p, n: Math.max(whole.match(p.words)?.[0].length ?? 0, words.match(p.words)?.[0].length ?? 0) })).filter((x) => x.n).sort((x, y) => y.n - x.n)[0], own = s.lists.find((l) => [l.many, l.one].some((n) => n.toLowerCase() === whole.toLowerCase())), quick = placeOf(whole), q = quick ? whole.match(quick.words)?.[0].length ?? whole.length : 0; if (own) { path = `/lists/${own.id}`; is = `his list ${own.many}`; } else if (quick && q >= (hits?.n ?? 0)) { place = quick; if (!who && /^(?:documents|form|sign)$/.test(quick.key)) kind = whole.replace(quick.words, ' ').replace(/\b(?:all|new|last|latest|late|open|list|page|of|for|to|with|and|his|customers?|actual|real|one|signed|today)\b/gi, ' ').replace(/\s+/g, ' ').trim(); } else if (hits) { path = hits.p.path; is = hits.p.is; part = hits.p.words; } }
    base(); try {
      if (place) { found = place.one?.(s, who); path = found?.path ?? (typeof place.path === 'function' ? place.path(s) : place.path); is = found?.name ?? place.is; }
      else if (!path) { // something of his by its name: "the Honda", "3B", "Weiss"
        const r = await c.run('screen.open', { where: words }); if (!still(my)) return { ok: false, why: 'something newer came', now: see() }; if (r.ok) { await clear(); const e = await lands(undefined, [], 300); void e; return { ok: true, did: r.did.split('. ')[0].slice(0, 120), now: await stands(300) }; }
        const p = pagesFor(words, 1)[0]; if (!p) { missed('no'); return { ok: false, why: `nothing here is called “${words}”`, instead: near_('home'), now: see() }; } path = p; is = `the page where “${words}” is`; guess = true; }
    } catch (e) { return { ok: false, why: e instanceof Problem && e.say ? e.say.replace(/ Should I put them in\?$/, '') : `I don't see that one`, instead: near_(place?.key ?? 'home'), now: see() }; }
    let e = await open(path, place?.at, found, my, 1100, place?.fresh); if (part && e) { /* it lies further down on that page, in a box with its own title: that's the thing */ const box = partOf(part); if (box) { reveal(box); await frame(); await frame(); e = box; } } if (e === undefined || c.signal.aborted) return { ok: false, why: 'something newer came', now: see() };
    // he asked for one thing by its name, and this page has no way to open it: it has to stand there to be read, else it isn't "there" (PLAYED, 123: "Where's an actual delivery paper? Show me.")
    const asked = who && !EVERY.test(who) ? who : kind.length > 2 ? kind : guess ? whole : ''; if (asked && !found && main()) { const names = [...new Set([asked, ...(NAMED.test(asked) ? [nameIn(asked)] : [])].filter(Boolean))]; let one: HTMLElement | undefined; for (let i = 0; i < 8 && !one && still(my); i++) { one = names.map(reads).find(Boolean); if (!one) await frame(); }
      if (!still(my)) return { ok: false, why: 'something newer came', now: see() }; if (!one) { missed('no'); return { ok: false, why: `there's no “${who || words}” in here`, instead: instead_(who || words, place?.key), now: see(undefined, 10, e) }; } e = one; const top = await lands(undefined, [() => one!], 300); light(top); about.e = top; about.at = [() => one!]; return { ok: true, did: `${wordsOf(one, 90)} stands there, on ${is}`, now: see(top) }; }
    const there = plain(nav.path()) === plain(path); about.e = e; about.at = found?.at ?? (found?.id ? [{ id: found.id }] : place?.at); light(found?.whole ? null : found || (e && e.offsetHeight * e.offsetWidth < (main()?.offsetWidth ?? 0) * (main()?.offsetHeight ?? 0) * 0.4) ? e : null);
    if (!there || (found && !e)) return { ok: false, why: there ? `${is} doesn't open right now` : 'that page doesn\'t open right now', instead: near_(place && found ? place.key : 'home'), now: see() };
    if (found?.kind === 'day' && found.whole) { /* another day on a page that's open already: its date has to stand there first */ const d = found.name.split(':')[0], end = now() + 600; let t = dateOn(); while (t !== d && !/\u2013/.test(t) && now() < end && still(my)) { await frame(); t = dateOn(); } await frame(); await frame(); e = main()?.contains(e!) ? e : main(); about.e = e ?? null; }
    if (found?.must) { /* it only says so when it can be read there */ const all = () => found!.must!.every((x) => (main()?.innerText ?? '').includes(x)), end = now() + 700; while (!all() && now() < end && still(my)) await frame(); if (!all()) return { ok: false, why: 'the open bills don\'t come up right now', instead: near_(place!.key), now: see() }; }
    return { ok: true, did: found && !found.whole ? `opened ${is}` : `shows ${is}`, now: see(found ? e : undefined, 10, e) };
  },
};
export { PLACES };
