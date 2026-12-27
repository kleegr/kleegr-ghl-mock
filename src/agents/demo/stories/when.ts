/**
 * WHEN IT HAPPENS TO HIM. "Fridays the phone rings nonstop" is his Friday, three calls at once, and no call at ten at night; "a driver is sick at six am" is six in the morning. Only out of his own words: what he didn't say is a day like any other.
 */
import { kindOf } from '../../profile/kinds';
import { notHis } from '../../profile/two';
import type { Notes } from '../../index';

export interface When { /** "Friday", when he named a day. */ day: string; /** At night, after he closed. */ night: boolean; /** Before the day begins, or in the last minute. */ early: boolean; /** All at once. */ rush: boolean; /** They call to order something, not for a visit. */ orders: boolean }
const DAY = /\b(sunday|monday|tuesday|wednesday|thursday|friday)s?\b/, up = (w: string) => w.replace(/^./, (x) => x.toUpperCase());
export function whenOf(n: Notes): When {
  const w = [...n.hurts, ...n.said.filter((x) => x.who === 'he' && !notHis(x.text, n.trade)).map((x) => x.text)].join('. ').replace(/[\u2018\u2019]/g, "'").toLowerCase(), k = kindOf(n);
  return { day: up(w.match(DAY)?.[1] ?? ''), night: /\bat night\b|\bafter hours\b|\bovernight\b|\bweekends?\b|\bwhen (?:we're|i'm|we are) closed\b|\b(?:nine|ten|eleven|9|10|11) ?(?:at night|p\.?m)|\bin the evenings?\b|\bafter (?:six|seven|eight|\d)\b/.test(w), early: /\b(?:five|six|seven|5|6|7)(?::\d\d)? ?(?:a\.?m\b|o'?clock|in the morning)|\bsame morning\b|\blast minute\b|\bin the morning\b/.test(w),
    rush: /\bnon ?-?stop\b|\ball at once\b|\bat (?:once|the same time)\b|\bcrazy\b|\bcan'?t keep up\b|\bdoesn'?t stop\b|\ball day\b|\bthe whole day\b|\btoo many\b|\bflooded\b|\bbusy\b/.test(w), orders: /\borders?\b|\bordering\b/.test(w) || /^(?:stores|wholesale|online|food|factory)$/.test(k) || /flor|flower|bak(?:e|ing)|cake/i.test(n.does) };
}
