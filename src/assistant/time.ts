/* Days and times out of plain words. Kleegr's hours here: 8 to 6, Friday until 1, never Saturday. */
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const NUM: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, a: 1, an: 1, couple: 2 };
const n = (s: string) => NUM[s] ?? Number(s);

export const day0 = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const add = (d: Date, days: number) => { const x = new Date(d); x.setDate(x.getDate() + days); return x; };
const closes = (d: Date) => (d.getDay() === 6 ? 0 : d.getDay() === 5 ? 13 * 60 : 18 * 60);
const mins = (d: Date) => d.getHours() * 60 + d.getMinutes();
export const clock = (d: Date) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

/** "today", "tomorrow", "Tuesday", and with the date once it's a week away. */
export function dayName(d: Date, now = new Date()): string {
  const far = Math.round((+day0(d) - +day0(now)) / 864e5);
  if (far === 0) return 'today'; if (far === 1) return 'tomorrow'; if (far === -1) return 'yesterday';
  const md = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  return far > 1 && far < 7 ? DAYS[d.getDay()] : `${DAYS[d.getDay()]}, ${md}`;
}
export const spoken = (d: Date, now = new Date()) => `${dayName(d, now)} at ${clock(d)}`;

/** The day the words mean, or undefined when they name none. */
export function readDay(words: string, now = new Date()): Date | undefined {
  const w = ' ' + words.toLowerCase().replace(/[,.]/g, ' ') + ' ', t = day0(now); let m;
  if (/\btoday\b|\btonight\b|this (morning|afternoon)/.test(w)) return t;
  if (/day after tomorrow/.test(w)) return add(t, 2);
  if (/\btomorrow\b/.test(w)) return add(t, 1);
  if ((m = w.match(/\bin (\w+) (day|week)s?\b/)) && n(m[1])) return add(t, n(m[1]) * (m[2] === 'week' ? 7 : 1));
  if ((m = w.match(/\b(20\d\d)-(\d\d)-(\d\d)/))) return new Date(+m[1], +m[2] - 1, +m[3]);
  if ((m = w.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (\d{1,2})(st|nd|rd|th)?\b/)) || (m = w.match(/\b(\d{1,2})[/](\d{1,2})\b/))) {
    const mo = /\d/.test(m[1]) ? +m[1] - 1 : MONTHS.indexOf(m[1]), d = new Date(t.getFullYear(), mo, +m[2]); return d < t ? new Date(t.getFullYear() + 1, mo, +m[2]) : d;
  }
  if ((m = w.match(/\bthe (\d{1,2})(st|nd|rd|th)\b/))) { const d = new Date(t.getFullYear(), t.getMonth(), +m[1]); return d < t ? new Date(t.getFullYear(), t.getMonth() + 1, +m[1]) : d; }
  // "next month": the same day of it; "the end of the month", "the end of January", "in two months", "the first of next month"
  if ((m = w.match(/\bend of (?:the|this|next)?\s*(month|year|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/))) { const mo = MONTHS.indexOf(m[1]), far = /next month/.test(w) ? 1 : 0; return m[1] === 'year' ? new Date(t.getFullYear(), 11, 31) : mo < 0 ? new Date(t.getFullYear(), t.getMonth() + far + 1, 0) : new Date(t.getFullYear() + (mo < t.getMonth() ? 1 : 0), mo + 1, 0); }
  if (/\b(first|beginning|start) of (the )?(next )?month\b/.test(w)) return new Date(t.getFullYear(), t.getMonth() + 1, 1);
  if (/\b(next month|(in )?a month (later|from now)|in a month)\b/.test(w)) return new Date(t.getFullYear(), t.getMonth() + 1, Math.min(t.getDate(), new Date(t.getFullYear(), t.getMonth() + 2, 0).getDate())); if ((m = w.match(/\bin (\w+) months\b/)) && n(m[1])) return new Date(t.getFullYear(), t.getMonth() + n(m[1]), t.getDate());
  const i = DAYS.findIndex((x) => new RegExp(`\\b${x.toLowerCase()}\\b|\\b${x.slice(0, 3).toLowerCase()}\\b`).test(w));
  if (i >= 0) { let far = (i - t.getDay() + 7) % 7 || 7; if (far === 1 && new RegExp(`\\bnext ${DAYS[i].slice(0, 3)}`, 'i').test(w)) far = 8; /* on a Wednesday "next Thursday" isn't tomorrow */ return add(t, /\bnext week\b/.test(w) && far + t.getDay() < 7 ? far + 7 : far); }
  if (/\bnext week\b/.test(w)) return add(t, 7 - t.getDay());
  return undefined;
}
/** Minutes since midnight. A bare "2" is the afternoon, a bare "9" the morning. */
const HOURS = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve', PAST: Record<string, number> = { 'oh five': 5, ten: 10, fifteen: 15, twenty: 20, 'twenty five': 25, thirty: 30, 'thirty five': 35, forty: 40, 'forty five': 45, fifty: 50, 'fifty five': 55 };
/** Which half of the day an hour without am or pm is: "tonight at eight" is the evening, "at eight" the morning. */
const half = (h: number, w: string): number => (h >= 12 ? h : /\b(tonight|night|evening|supper|dinner)\b/.test(w) && !/\bmorning\b/.test(w) ? h + 12 : h < (/\bmorning\b/.test(w) && !/\b(afternoon|evening|night)\b/.test(w) ? 5 : 7) ? h + 12 : h);
/** What stands right around the hour, in the same sentence: "at eight? I'm not home at night" is the morning. */
const near = (w: string, m: RegExpMatchArray): string => { const i = m.index ?? 0, a = Math.max(0, i - 26), before = w.slice(a, i).split(/[.?!;]/).pop() ?? '', after = w.slice(i + m[0].length, i + m[0].length + 16).split(/[.?!;,]/)[0]; return `${before} ${m[0]} ${after}`; };
export function readTime(words: string): number | undefined {
  let w = words.toLowerCase(); let m; w = w.replace(new RegExp(`\\b(${HOURS}) (oh five|fifteen|twenty five|twenty|thirty five|thirty|forty five|forty|fifty five|fifty)\\b(?! (?:minutes|dollars|percent|people|days|thousand))`), (_, h, p) => `${n(h)}:${String(PAST[p]).padStart(2, '0')}`); w = w.replace(new RegExp(`\\b(${HOURS})(?= ?(?:o'?clock|am\\b|pm\\b|a\\.m|p\\.m))`), (h) => String(n(h))).replace(/ ?o'?clock/, ':00');
  if ((m = w.match(/\b(\d{1,2})(?::(\d\d))? (?:at|in the) (night|evening|morning|afternoon)/))) { const h = +m[1]; return ((m[3] === 'morning' ? h % 12 : h < 12 ? h + 12 : h)) * 60 + (+m[2] || 0); }
  if ((m = w.match(/\b(\d{1,2})(?::(\d\d))?\s*(a\.?m|p\.?m)\b/)) || (m = w.match(/\b(\d{1,2}):(\d\d)()/)) || (m = w.match(/\b(?:at|to|by|around) (\d{1,2})()()(?!\d|\/|st|nd|rd|th)/)) || (m = w.match(/(?:^|\bit |\bmake it )\s*(\d{1,2})()()\s*$/))) {
    let h = +m[1]; const p = m[3]?.[0]; if (h > 23) return undefined;
    if (p === 'p' && h < 12) h += 12; else if (p === 'a' && h === 12) h = 0; else if (!p) h = half(h, near(w, m));
    return h * 60 + (+m[2] || 0);
  }
  if (/half past (\w+)/.test(w)) { const h = n(w.match(/half past (\w+)/)![1]); return half(h, near(w, w.match(/half past (\w+)/)!)) * 60 + 30; }
  if ((m = w.match(/\bat (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/))) { const h = n(m[1]); return half(h, near(w, m)) * 60; }
  if (/\bnoon\b/.test(w)) return 720; if (/\bmorning\b/.test(w)) return 600; if (/\bafternoon\b/.test(w)) return 840; if (/\bevening\b|\btonight\b/.test(w)) return 1020;
  return undefined;
}
interface Slot { startTime: string; endTime: string; id: string; status?: string }
export interface Found { start?: Date; end?: Date; picked?: boolean; why?: string; offers: Date[] }

/** The time he said when it's free. Otherwise why not, and two free ones near it. */
export function findTime(words: string, busy: Slot[], minutes = 60, except?: string, now = new Date(), was?: Date, /** Until when they're there at night, in minutes: a restaurant's tables. */ until = 18 * 60): Found {
  const said = readTime(words), soft = /\b(morning|afternoon|evening|tonight)\b/i.test(words) && !/\d|\b(at|half past) |o'?clock|noon\b/i.test(words.replace(/\b(\d+(st|nd|rd|th)|(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w* \d+)\b/gi, '').replace(/afternoon/gi, '')), day = readDay(words, now), time = soft ? undefined : said, first = day ?? (was ? day0(was) : add(day0(now), now.getDay() === 5 ? 2 : 1)), want = said ?? (was ? mins(was) : 600);
  const taken = (s: Date, e: Date) => busy.some((b) => b.id !== except && b.status !== 'cancelled' && +new Date(b.startTime) < +e && +new Date(b.endTime) > +s);
  const put = (d: Date, m: number) => { const s = new Date(d); s.setHours(0, m, 0, 0); return { s, e: new Date(+s + minutes * 6e4) }; };
  const free = (d: Date) => { const out: number[] = []; for (let m = 480; m + minutes <= Math.min(closes(d) === 18 * 60 ? until : closes(d), 23 * 60); m += 30) { const { s, e } = put(d, m); if (+s > +now + 9e5 && !taken(s, e)) out.push(m); } return out; };
  const near = (l: number[], m: number) => [...l].sort((a, b) => Math.abs(a - m) - Math.abs(b - m))[0];
  const w = first.getDay(), late = Math.max(21 * 60, until), whole = put(first, want), s = whole.s, /** A job of six hours that he puts at four begins at four and goes on until the evening, it isn't refused. */ e = want + Math.min(minutes, 60) <= late ? new Date(Math.min(+whole.e, +put(first, late).s)) : whole.e;
  let why = '';
  if (w === 6) why = 'Saturday is closed.';
  else if (time !== undefined) { if (+s < +now) why = 'That time is over already.'; else if (w === 5 && want + minutes > closes(first)) why = 'Friday is only until one.'; else if (want < 420 || want + Math.min(minutes, 60) > late) why = 'That\'s outside working hours.'; else if (taken(s, e)) why = `${dayName(first, now)} at ${clock(s)} is taken.`.replace(/^./, (x) => x.toUpperCase()); }
  if (!why && (time !== undefined || (was && w !== 6 && +s > +now && want + minutes <= closes(first) && !taken(s, e)))) return { start: s, end: e, offers: [] };
  const offers: Date[] = [];
  for (let i = 0; i < 21 && offers.length < 2; i++) { const d = add(first, i), l = free(d); if (!l.length) continue; const m = near(l, want); offers.push(put(d, m).s); if (offers.length < 2) { const m2 = near(l.filter((x) => Math.abs(x - m) >= 60), want); if (m2 !== undefined && !(w === 5 && !i)) offers.push(put(d, m2).s); } }
  if (!why && offers[0] && (!day || +day0(offers[0]) === +day0(first))) return { start: offers[0], end: new Date(+offers[0] + minutes * 6e4), picked: true, offers };
  return { why: why || `${dayName(first, now)} is full.`.replace(/^./, (x) => x.toUpperCase()), offers };
}
/** "Tuesday at 1:00 PM, or 3:00 PM?" */
export function offer(o: Date[], now = new Date()): string {
  if (!o.length) return ''; const [a, b] = o; if (!b) return `${spoken(a, now)}?`.replace(/^./, (x) => x.toUpperCase());
  return `${spoken(a, now)}, or ${+day0(a) === +day0(b) ? clock(b) : spoken(b, now)}?`.replace(/^./, (x) => x.toUpperCase());
}
