/**
 * One breath (demo-system/POWER.md, the third one): what an owner says on WhatsApp to his own assistant, all at once, the way he talks in the car. Here is what comes apart, and a sentence
 * that lies ready, out of his own customers and days (brain.ts `ideas`), so that every piece of it really works. Words only, a check reads it without the page.
 */
import { askedOf } from '@/data/industries/asked';
import { clean, ideas, split } from '@/modules/whatsapp/app/brain';
import { useStore } from '@/store/useStore';

/** The orders in it, each with its place in the words as they stand there. */
export function pieces(words: string): { put: string; from: number; to: number }[] {
  const low = words.toLowerCase(); let at = 0; const out: { put: string; from: number; to: number }[] = [];
  for (const p of split(clean(words))) { const t = p.replace(/[\s,.;!?]+$/, ''), i = low.indexOf(t.toLowerCase(), at); if (i < 0 || t.length < 4) continue; out.push({ put: t[0].toUpperCase() + t.slice(1), from: i, to: i + t.length }); at = i + t.length; }
  return out;
}
/** What one of his people has to do, the way it is in that trade. Who has no supplier has an office, and an office runs on coffee. */
const CHORE: Record<string, string> = { mortgage: 'call the bank', insurance: 'call the company about the renewal', 'real-estate': 'call the seller', 'law-firm': 'call the court', accounting: 'pick up the papers from the bank', 'property-management': 'call the oil company', staffing: 'check who has a car', 'travel-agency': 'call the airline', 'medical-dental': 'order more gloves', school: 'call the bus company', 'own-title-company': 'call the town', 'own-public-adjuster': 'call the insurance company', 'own-home-inspector': 'charge the camera' };
const chore = () => { const kit = useStore.getState().plan.kit ?? '', way = askedOf(kit)?.way; return CHORE[kit] ?? (way === 'c' || way === 'i' ? 'order coffee' : 'call the supplier'); };
/** Four things in one breath: somebody in, he knows it, another one hears it's late, and one of his people has something to do. */
export function breath(): string {
  const l = ideas(), low = (t?: string) => t && t[0].toLowerCase() + t.slice(1).replace(/[.!]$/, ''), put = l.find((x) => /^Put .+, and let .+ know$/.test(x)), tell = low(l.find((x) => /^Tell (?!everybody)/.test(x))), man = low(l.find((x) => /^Remind (?!everybody)/.test(x))) ?? 'remind me to call the supplier tomorrow at 10';
  if (!put) return l[0] ?? ''; return `${put.replace(/, and let /, ', let ')}${tell ? `, ${tell.replace(/ that (we're|the) /, ' $1 ')}` : ''}, and ${man.replace('call the supplier', chore())}`;
}
/** Where in the menu it went, by the page the assistant names. */
const MENU: [RegExp, string][] = [[/^\/whatsapp/, 'WhatsApp'], [/^\/calendars/, 'Calendars'], [/^\/opportunities/, 'Opportunities'], [/^\/contacts/, 'Contacts'], [/^\/payments/, 'Commerce'], [/^\/field-services/, 'Field Services'], [/^\/(?:conversations|productivity|tasks|tickets|documents)/, 'CRM'], [/^\/automations/, 'Automations'], [/^\/marketing/, 'Marketing']];
export const menuOf = (path = '') => MENU.find(([r]) => r.test(path))?.[1];
