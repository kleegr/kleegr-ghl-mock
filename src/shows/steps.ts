/**
 * Whatever somebody asks, he can show it: the thinking part (or the knowledge base) writes the steps down in one line, and he does them on the real page.
 *   go /automations; press Create workflow; press Start from Scratch | An empty one.; type Name = Missed calls; look Triggers | This is what starts it.
 * After a | stands what he says while he does it. Only what stands there gets pressed: a name that isn't on the page ends it, and he says so.
 */
import type { Step } from './play';
import { dots, first, inside } from './rows';

/** Nothing here takes something away, sends or pays: that's only done by an order of his (work.ts), never on the way through a show somebody wrote. */
export const TAKES = /^(?:delete|remove|void|refund|cancel (?!$)|send\b|publish\b|post now|pay\b|charge\b|sign out|log ?out|empty)/i;
const quiet = (s: string) => s.trim().replace(/^["“']|["”']$/g, '').trim();
export function stepsOf(line: string): Step[] {
  let page = ''; const ONE = /^(?:the )?first (?:one|line|card|row)$/i, DOTS = /^(?:the )?(?:three )?dots$/i, press = (w: string): Step & { press: unknown } => (ONE.test(w) ? { press: inside(page)?.press ?? (() => first('row')) } : DOTS.test(w) ? { press: dots(page)?.press ?? (() => first('dots')) } : { press: w });
  return line.split(/\s*;\s*|\n+/).map((x) => x.trim()).filter(Boolean).flatMap((x): Step[] => {
    const [does, ...said] = x.split(/\s*\|\s*/), say = quiet(said.join(' ')) || undefined, m = does.match(/^(go|open|press|click|tap|type|write|fill|pick|choose|look|point|show|say)\b(?: to| at| on| in)?[: ]*(.*)$/i); if (!m) return does.split(' ').length > 2 ? [{ talk: true, say: quiet(does) }] : [];
    const kind = m[1].toLowerCase(), rest = m[2].trim();
    if (kind === 'say') return [{ talk: true, say: quiet(rest) || say }]; if (!rest) return [];
    if (/^(go|open)$/.test(kind) && rest.startsWith('/')) { page = rest.split(' ')[0]; return [{ go: page, say }]; }
    if (/^(type|write|fill|pick|choose)$/.test(kind)) { const f = rest.match(/^(.+?)\s*(?:=|:| with )\s*(.+)$/), g = rest.match(/^(.+?)\s+(?:in|into)\s+(?:the )?(.+)$/); if (f) return [{ type: quiet(f[2]), into: quiet(f[1]), say }]; if (g) return [{ type: quiet(g[1]), into: quiet(g[2]), say }]; return [{ ...press(quiet(rest)), say }]; }
    if (/^(look|point|show)$/.test(kind)) return [{ look: quiet(rest), say }];
    return [{ ...press(quiet(rest)), say }];
  });
}
