/**
 * THE ONE WHO PREPARES HIS DEMONSTRATION (Chaim, Dec 27, 9:02 AM). It works beside the talk: out of the shared notes it makes one customer of his with one real case and his team, so that it stands ready when the building ends.
 * First out of his own Kleegr, at once and without a server. What he didn't say isn't made up as if he had: the people without a name of his get the ones that stand in his Kleegr. `node scripts/check-demo.mjs`.
 */
import { agent, useVisitor, visitor, type Demo, type Notes } from '../index';
import { nowIndustry } from '@/store/industry';
import { elsewhere } from './cases/elsewhere';
import { extra } from './cases/extra';
import { gift, missing, money, ORDERS, order, paper, repair, time } from './cases/kinds';
import { askOf, way } from './cases/ways';
import { deep } from '@/assistant/server';
import { asks, head, sound } from './head';
import { listOf } from './his';
import { reads, withHis } from './said';
import { demoOf, useShow, type Case } from './show';

/** Which case is his. */
export function pick(n: Notes): Case {
  const h = head.of(n)?.is; if (h) return { extra, elsewhere, order, repair, missing, paper, time, money, gift, way }[h](n);
  const key = nowIndustry()?.key ?? '', w = `${key} ${n.does}`.toLowerCase(), hurt = n.hurts.join(' . ').toLowerCase();
  // what bothers him comes first, whatever he does
  if (/\bow(?:e|es|ing)\b|\bcollect|\blate (?:bills?|payments?)|\bget(?:ting)? paid|\bdon'?t pay|\bpay(?:s|ing)? (?:late|me late)|\bchas(?:e|ing)\b|open bills/.test(hurt)) return money(n);
  if (/\bcalls? (?:out|in sick)|\bcan'?t come|\bdoesn'?t (?:show|come)|\bdon'?t (?:show|come)|\bnobody (?:shows|comes)|\bshort (?:of )?(?:people|staff|workers)|\bmissing (?:people|workers|shifts?)/.test(hurt) && /staff|care|nurs|clean|secur|guard|aide|driver|bus|restaurant|cater/.test(w)) return missing(n);
  if (/\bshul\b|\bshuls\b|kollel|synagogue|gemach|charity|fund ?rais|\bdonat|\bdonor|non-?profit/.test(w)) return gift(n);
  if (listOf('Between the stores') && !listOf('Projects') && ((n.size.places ?? 0) > 1 || /\bstores\b|\bshops\b|markets\b|showrooms|branches|locations|\bchain\b/.test(n.does.toLowerCase()))) return elsewhere(n);
  /* one big store: he never said that he has more of them */ if (listOf('Between the stores') && !listOf('Projects') && !/wholesale|distribut|manufactur|factory/.test(w)) return way(n);
  if (listOf('Projects') || /construct|build(?:er|ing company)|remodel|contractor|kitchen|bathroom|roof|floor(?!ist)|paint|interior|closet|cabinet/.test(w)) if (!listOf('On the machines')) return extra(n);
  if ((listOf('All orders') || listOf('Wholesale orders')) && !(askOf() && (n.size.people ?? 12) < 25)) return order(n);
  /* "I'm a wholesaler", and no more than that: a shop orders by the case, nobody comes to a house */ if (!askOf() && n.size.people !== 1 && /wholesal|distribut|\bimport|factory|factories|manufactur/.test(w) && ORDERS.some((x) => listOf(x))) return order(n);
  if (/property-management|landlord|apartments/.test(w) && listOf('Apartments')) return repair(n);
  if (/^staffing|home-care|nursing-home|office-cleaning|security|guards/.test(w)) return missing(n);
  if (askOf()) return way(n);
  if (/^school$|\bschool (?:for|of)\b|yeshiva/.test(key + ' ' + n.does.toLowerCase()) && !/tutor|lesson|driving/.test(n.does.toLowerCase())) return paper(n);
  if (/medical-(?!billing|suppl)|medical center|dental|clinic|therap|salon|barber|gym|tutor|lessons|groom|art-classes|driving-school|appointment/.test(w)) return time(n);
  if (/mortgage|insurance|law-firm|accounting|title|adjuster|permits|grant|payroll|business-loans|lawyer|school|camp|day-care/.test(w)) return paper(n);
  return way(n);
}
export const make = (his: Notes) => { const n = reads(his); return demoOf(withHis(pick(n), n)); };
/** He saw it already, and it's still the same business: it stays the way he left it, his team is what he comes back to (team.ts). */
const seen = (does: string) => { const s = useShow.getState(), d = visitor.get().demo as (Demo & { its?: Case }) | null; return !!d?.its && s.now === d.its && s.done.length > 0 && played === does; }; let played = '';
useShow.subscribe((s, o) => { if (s.done.length > o.done.length) played = visitor.get().notes.does; });
/** Made anew with every change of the notes, and also with every sentence of his: a name that he drops in the middle of the building is in it too. */
export function start(): () => void {
  let t: ReturnType<typeof setTimeout> | undefined, asked = 0, of = ''; const off = agent(async (n, signal) => {
    if (signal.aborted || seen(n.does)) return; if (n.does !== of) { of = n.does; asked = 0; } const d = make(n); visitor.demo(d); if (asked >= 4 || visitor.get().step === 'demo') return; asked++;
    // the deep one thinks beside it. It isn't there, or it takes too long: what stands, stands
    const his = reads(n), r = await deep('demo', asks(his, { id: d.its.id, title: d.title, first: d.its.first, people: d.people.map(({ name, role }) => ({ name, role })), scenes: d.scenes.slice(0, -1).map(({ who, say }) => ({ who, say })) }), signal).catch(() => undefined), b = sound(r, his);
    if (signal.aborted || !b || visitor.get().step === 'demo') return; head.set(his, b); visitor.demo(make(visitor.get().notes));
  }), his = (s: { who: string }[]) => s.filter((x) => x.who === 'he').length;
  const said = useVisitor.subscribe((s, o) => { if (s.notes.said === o.notes.said || !s.demo || s.step === 'demo' || his(s.notes.said) === his(o.notes.said)) return; clearTimeout(t); t = setTimeout(() => { const v = visitor.get(); if (v.demo && v.step !== 'demo' && v.notes.does && !seen(v.notes.does)) visitor.demo(make(v.notes)); }, 500); });
  return () => { off(); said(); clearTimeout(t); };
}
export { Screens } from './Screens';
