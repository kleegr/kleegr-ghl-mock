import { num } from '@/assistant/num';
/** "$400", but also "10% more", "fifty dollars off", "double", "half": the new amount out of the old one. `up`: he said raise or lower already. */
export function newAmount(said: unknown, was: number, up?: boolean): number | undefined {
  const w = String(said ?? '').toLowerCase().trim(); if (!w) return undefined; const less = up === false || /\b(less|off|down|lower|cheaper|minus|discount|reduce|drop|cut)\b|^-/.test(w), more = up === true || /\b(more|up|higher|raise|plus|added|on top|increase|extra)\b|^\+/.test(w), round = (n: number) => (n >= 1000 ? Math.round(n / 5) * 5 : Math.round(n * 100) / 100);
  if (/\bdouble\b|\btwice\b/.test(w)) return was * 2; if (/\btriple\b/.test(w)) return was * 3; if (/^(by )?(half|in half)( (off|price|the price))?$|\bhalf (off|price|the price)\b|\bin half\b/.test(w)) return round(was / 2); if (/\b(free|nothing|zero)\b/.test(w)) return 0;
  const pc = w.match(/([\d.]+|[a-z]+(?:[ -][a-z]+)?)\s*(?:%|percent)/), n = num(pc ? pc[1] : w.replace(/^(by|to)\s+/, '').replace(/^[+-]\s*/, '')); if (n === undefined) return undefined;
  if (pc) return round(was * (1 + (less ? -n : n) / 100)); if (less || more) return Math.max(0, round(was + (less ? -n : n))); return n;
}
