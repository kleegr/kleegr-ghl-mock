/** What it knows about him already, each in a word or two, the way he'd say it. */
const up = (w: string) => w.charAt(0).toUpperCase() + w.slice(1), first = (w: string) => up(w.split(/\s*\/\s*|[.;]/)[0].trim());
const HOW: Record<string, (w: string) => string> = {
  name: up, does: first, team: (w) => (/^\d+$/.test(w) ? `${w} people` : /just me|alone|myself/i.test(w) ? 'Just you' : up(w)), size: up, reach: first, uses: first, hurts: first, wants: first, city: up, jobs: (w) => (/^\d+$/.test(w) ? `${w} jobs` : up(w)), places: (w) => (/^\d+$/.test(w) ? `${w} places` : up(w)),
};
export const chipsOf = (knows: Record<string, string>): { key: string; word: string }[] => Object.entries(knows).filter(([k, v]) => k in HOW && v && !/^(?:skip|no|none|nothing|not sure|yes)$/i.test(v.trim())).map(([key, v]) => ({ key, word: HOW[key](v.trim()) })).filter((c) => c.word.length > 1 && c.word.length < 27).slice(0, 6);
