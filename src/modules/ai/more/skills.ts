/** Skills: taught once in a sentence. A round of questions it does with one press, or the way he writes, which every message keeps to. */
import type { Skill } from '@/data/more/ai';
import { useStore, type StoreState } from '@/store/useStore';
import { nowIso } from '@/store/base';
import type { ID } from '@/types';
import { answer } from '../ask';
import { askNow } from '../askNow';
import { nameOf } from '../askRead';
import { readDeed } from '../deeds';

type S = StoreState;
const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w);
const ASKS = 'who(?:\'s|se)?|what(?:\'s)?|which|how|when(?:\'s)?|where|is|are|do|does|did|tell|show|text|write|send|email|remind|call|make|put|add|move|count|check|look', WAY = /\b(sign (it|them|with|as|everything)|sentences?|(keep|make|be|write) (it |them )?(short|friendly|polite|simple|formal)|write (like|the way|short|in)|start with|begin with|end with|emojis?|exclamation|never (use|write)|always (say|write|start|end|use))\b/i;
/** The single steps in it, each a question or an order of its own. */
export function stepsOf(words: string): string[] {
  const l = words.replace(/\s+/g, ' ').replace(/([?!.;])\s+/g, '$1|').split('|').flatMap((x) => x.split(new RegExp(`(?:,\\s*(?:and\\s+|then\\s+|and then\\s+)?|\\s+and then\\s+|\\s+then\\s+|\\s+and\\s+)(?=(?:${ASKS})\\b)`, 'i'))), tidy = (x: string) => x.trim().replace(/^(first|then|and|after that|next|also|please)[,\s]+/i, '').replace(/[.;,]+$/, '').trim();
  return l.map(tidy).filter((x) => x.length > 3).map((x) => cap(x) + (/^(who|what|which|how|when|where|is|are|do|does|did)\b/i.test(x) && !/\?$/.test(x) ? '?' : '')).slice(0, 8);
}
/** All of them in one breath. */
export const saidSteps = (words: string) => stepsOf(words).map((w) => w.replace(/\{who\}/g, 'the customer')).map((w) => (/[?.!]$/.test(w) ? w : `${w}.`)).join(' ');
export const needsWho = (x: Pick<Skill, 'words' | 'kind'>) => x.kind === 'round' && /\{who\}/.test(x.words);
/** "When I say morning round: what's on today, who's waiting and who owes me" */
export function readSkill(sentence: string, called = ''): Pick<Skill, 'name' | 'words' | 'kind'> {
  const t = sentence.trim().replace(/\s+/g, ' '), m = t.match(/^(?:when(?:ever)? i (?:say|ask|press|write)|if i say|i call it|call it|name it|it'?s called)\s+["“]?(.{2,40}?)["”]?\s*(?:[,:]|\bthen\b|\bdo\b|\bit means\b)\s*(.+)$/i) ?? t.match(/^["“]?([A-Z][^:?.!]{2,38}?)["”]?\s*:\s+(.+)$/), words = (m ? m[2] : t).replace(/\b(this|the|that) (customer|person|one|client|patient)\b/gi, '{who}').trim(), kind = WAY.test(words) && !/\?/.test(words) && !stepsOf(words).some((x) => /\?$/.test(x)) ? 'way' as const : 'round' as const, first = stepsOf(words)[0] ?? words;
  return { kind, words, name: called.trim() || cap(m?.[1]?.trim() ?? '') || (kind === 'way' ? 'The way I write' : cap(first.replace(/[?.]+$/, '').split(' ').slice(0, 5).join(' '))) };
}
export function teach(sentence: string, called = ''): Skill { const s = useStore.getState(), r = readSkill(sentence, called), old = s.skills.find((x) => x.name.toLowerCase() === r.name.toLowerCase()); if (old) { s.changeIn('skills', old.id, { ...r, on: true, at: nowIso() }); return useStore.getState().skills.find((x) => x.id === old.id)!; } return s.addTo('skills', { ...r, on: true, used: 0, at: nowIso() }); }
/** What each step will do, for the page: a question with an answer, an order that waits for a yes, or one it can't do. */
export function stepKind(step: string, s: S): 'asks' | 'does' | 'free' { const x = step.replace(/\{who\}/g, s.contacts[0] ? nameOf(s, s.contacts[0].id) : 'them'); return readDeed(x, s)?.deed ? 'does' : answer(x, s).topic ? 'asks' : 'free'; }
/** One press: every step, one after the other, in one talk. Orders in it wait for a yes like always. */
export function useSkill(id: ID, who?: ID): { talkId?: ID; says: string[]; need?: 'who' } {
  const s = useStore.getState(), x = s.skills.find((y) => y.id === id); if (!x) return { says: [] }; if (x.kind === 'way') { s.changeIn('skills', id, { on: true }); return { says: [] }; } if (needsWho(x) && !who) return { says: [], need: 'who' };
  let talkId: ID | undefined; const says: string[] = [], name = who ? nameOf(s, who) : ''; for (const step of stepsOf(x.words)) { const words = step.replace(/\{who\}/g, name), r = askNow(words, talkId, { here: !!answer(words, useStore.getState()).topic || !!readDeed(words, useStore.getState())?.deed }); talkId = r.talkId; if (r.say) says.push(r.say); }
  const n = useStore.getState(); if (talkId) { n.updateAskTalk(talkId, { title: name ? `${x.name}: ${name}` : x.name }); n.setAskOpen(talkId); } n.changeIn('skills', id, { used: x.used + 1, lastAt: nowIso() }); return { talkId, says };
}
/** The way he writes, put onto words the AI wrote for him. */
export function inMyWay(words: string, l: Skill[]): string {
  let t = words.trim(); if (!t) return words;
  for (const x of l.filter((y) => y.kind === 'way' && y.on)) {
    const w = x.words, N: Record<string, number> = { one: 1, two: 2, three: 3, four: 4 }, most = w.match(/\b(one|two|three|four|\d) sentences?/i)?.[1].toLowerCase(), q = (r: RegExp) => { const m = w.match(r); return m && (m[1] ?? m[2])?.trim().replace(/[.,]+$/, ''); };
    if (most) { const s = t.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) ?? [t]; t = s.slice(0, N[most] ?? Number(most)).join('').trim(); }
    if (/(no|never[^.]*|without) (exclamation|!)/i.test(w)) t = t.replace(/!+/g, '.'); if (/(no|never[^.]*|without) emojis?/i.test(w)) t = t.replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').replace(/ {2,}/g, ' ').trim();
    const start = q(/\b(?:start|begin)s? with ["“]([^"”]+)["”]|\b(?:start|begin)s? with ([^.,]+)/i), end = q(/\bend (?:it )?with ["“]([^"”]+)["”]|\bend (?:it )?with ([^.,]+)/i), says = q(/\balways say ["“]([^"”]+)["”]|\balways say ([^.,]+)/i), sign = q(/\bsign(?: it| them| everything)? (?:with|as) ["“]([^"”]+)["”]|\bsign(?: it| them| everything)? (?:with|as) ([^.,]+)/i);
    if (start && !t.toLowerCase().startsWith(start.toLowerCase())) t = `${cap(start)}${/[.!?,]$/.test(start) ? '' : ','} ${t.replace(/^(hi|hello|hey)\b[^,.!]{0,24}[,.!]\s*/i, '')}`; const dot = (v: string) => (/[.!?]$/.test(v) ? v : `${v}.`);
    if (says && !t.toLowerCase().includes(says.toLowerCase())) t = `${dot(t)} ${dot(cap(says))}`; if (end && !t.toLowerCase().includes(end.toLowerCase())) t = `${dot(t)} ${dot(cap(end))}`; if (sign && !new RegExp(`${sign.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\W*$`, 'i').test(t)) t = `${dot(t)} ${cap(sign)}`;
  }
  return t;
}
