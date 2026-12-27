/** "Nine at night", "eight in the morning", "half past seven": the minute of the day somebody said, with the numbers written out too. */
import { readTime } from '@/assistant/time';

const N = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export function hourSaid(said: string): number | undefined { const w = said.toLowerCase().replace(new RegExp(`\\b(?<!past )(${N.join('|')})\\b`, 'g'), (x) => String(N.indexOf(x) + 1)); return readTime(w) ?? readTime(`at ${w}`); }
