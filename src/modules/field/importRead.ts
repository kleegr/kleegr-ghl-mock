/** Reads a pasted list or a .csv: services, add-ons or people. Only what stands in the lines, nothing is made up. */
export type What = 'service' | 'product' | 'staff';
export interface Found { name: string; price?: number; minutes?: number; about?: string; category?: string; title?: string; phone?: string; email?: string }
type Key = keyof Found;

/** One line to its cells: tabs, semicolons or commas, with "quotes, like this". */
function cells(line: string, by: string): string[] {
  const out = ['']; let quoted = false;
  for (let i = 0; i < line.length; i++) { const c = line[i]; if (c === '"') { if (quoted && line[i + 1] === '"') { out[out.length - 1] += '"'; i++; } else quoted = !quoted; } else if (c === by && !quoted) out.push(''); else out[out.length - 1] += c; }
  return out.map((x) => x.trim());
}
export function table(text: string): string[][] {
  const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim()), count = (c: string) => lines.filter((l) => cells(l, c).length > 1).length, by = ['\t', ';', ','].map((c) => ({ c, n: count(c) })).sort((a, b) => b.n - a.n)[0];
  return lines.map((l) => (by.n ? cells(l, by.c) : [l.trim()]));
}
const money = (w: string) => { const m = w.replace(/,(?=\d{3}\b)/g, '').match(/^\$?\s*(\d+(?:\.\d{1,2})?)\s*(?:\$|usd|dollars?)?$/i); return m ? Number(m[1]) : undefined; };
/** "45 min", "1h 30m", "1.5 hours", "1:30". A bare number counts as minutes only under a head that says so. */
export function minutesOf(w: string, bare?: 'm' | 'h'): number | undefined {
  const t = w.toLowerCase().trim(), clock = t.match(/^(\d{1,2}):(\d{2})$/); if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  const h = t.match(/(\d+(?:\.\d+)?)\s*(?:h\b|hrs?\b|hours?\b|h(?=\d))/), m = t.match(/(\d+)\s*(?:m\b|mins?\b|minutes?\b)/); if (h || m) return Math.round(Number(h?.[1] ?? 0) * 60 + Number(m?.[1] ?? 0));
  return bare && /^\d+(\.\d+)?$/.test(t) ? Math.round(Number(t) * (bare === 'h' ? 60 : 1)) : undefined;
}
const HEADS: [Key, RegExp][] = [['name', /^(name|service|services|add-?on|product|item|staff|employee|worker|full name|staff name)$/i], ['price', /price|rate|cost|amount|\$/i], ['minutes', /duration|minutes|min\b|hours|length|time/i], ['about', /descr|about|note/i], ['category', /categor|group/i], ['title', /title|role|position|job/i], ['phone', /phone|mobile|cell/i], ['email', /mail/i]];
const phone = /^\+?[\d().\s-]{10,}$/, email = /^\S+@\S+\.\S+$/;

export function readList(text: string, what: What): Found[] {
  const rows = table(text); if (!rows.length) return []; const heads = rows[0].map((h) => HEADS.find(([, r]) => r.test(h.trim()))?.[0]), titled = rows[0].length > 1 ? heads.filter(Boolean).length > 1 : heads[0] === 'name' && rows.length > 1, body = titled ? rows.slice(1) : rows, bare = titled ? (/hour/i.test(rows[0][heads.indexOf('minutes')] ?? '') ? 'h' : 'm') : undefined;
  return body.map((r): Found => {
    const x: Found = { name: '' };
    r.forEach((c, i) => {
      if (!c) return; const key = titled ? heads[i] : undefined;
      if (titled) { if (key === 'price') x.price = money(c); else if (key === 'minutes') x.minutes = minutesOf(c, bare); else if (key) x[key as 'name'] = c; return; }
      if (!x.name) { x.name = c; return; }
      if (email.test(c)) x.email = c; else if (what === 'staff' && phone.test(c)) x.phone = c; else if (what === 'service' && x.minutes === undefined && minutesOf(c) !== undefined) x.minutes = minutesOf(c); else if (what !== 'staff' && x.price === undefined && money(c) !== undefined) x.price = money(c); else if (what === 'staff') x.title ??= c; else x.about ??= c;
    });
    return x;
  }).filter((x) => x.name);
}
