/**
 * Every try writes itself down, word for word WITH the screen (Chaim, Dec 24, 9:07 PM: "You have to watch everything I do like this. You can record, see, get, and improve it").
 * The line gives this every event that comes (`diary.took`) and every one it sends (`diary.sent`), nothing else to call. Out of that it knows who said what and when, which tool went out,
 * what came back and what stood on the glass, how long he waited, who turned the page (he, a tool, or nobody: that's the one that must not happen), and what the talk cost.
 * Where it goes: `window.klDiary` (PLAYER counts out of it at once) and the page's own log (`klLog`, the page around it sends it to our server, only on /next/ and /phone/ and only for our own devices).
 */
import { nav } from '@/canvas/state';
import { see } from './see';

type Any = Record<string, unknown>;
export interface Row { /** seconds since the line opened */ t: number; what: 'he' | 'AI' | /** what it writes to itself beside a call: nobody hears it (mind.ts) */ 'mutters' | 'cut' | 'tool' | 'back' | 'page' | 'press' | 'told' | 'writes' | 'NOTE' | 'fault' | 'line'; words: string; /** seconds he waited: his last word > this */ wait?: number; /** who turned the page */ by?: 'he' | 'tool' | 'nobody'; ms?: number; ok?: boolean }
export interface Usage { text: number; cached: number; audio: number; cachedAudio: number; out: number; outAudio: number; heard: number }
const none = (): Usage => ({ text: 0, cached: 0, audio: 0, cachedAudio: 0, out: 0, outAudio: 0, heard: 0 }), now = () => performance.now(), str = (x: unknown) => (typeof x === 'string' ? x : x === undefined || x === null ? '' : JSON.stringify(x)), flat = (x: string) => named(x).replace(/\s+/g, ' ').trim();
/** It's told to say KLEE-gur, and writes it like that too; and his ears hear "Kleeger" or "Clegger". On the glass and on paper it's always Kleegr. For the words on the screen too. */ export const named = (x: string): string => x.replace(/\b(?:k|c)lee?[-\s]?g+(?:u|e|i)?r\b/gi, 'Kleegr');
/** "Note, this is too small": it's for us, not for the talk. */ export const NOTE = /^\W*(?:(?:ok(?:ay)?|so|and|wait|hey|um+|uh+)\W+)*(?:note\s*(?:[,:.]|to (?:self|the team|claude)|that\b)|(?:make|take|write)(?: me)?(?: down)? a note\b)\W*/i;

let rows: Row[] = [], began = 0, usage = none(), money = 0;
let /** the difference between its clock of the sound and ours, the smallest one seen */ skew = Infinity, hisEnd = 0, hisStart = 0, speaks = 0, waited = false, done = 0, finger = 0, path = '', timer: ReturnType<typeof setInterval> | undefined;
const calls = new Map<string, { at: number; name: string }>(), spoken = new Map<string, { at: number; wait?: number }>(), starts = new Map<string, number>(), asides = new Set<string>(); let /** what comes now nobody hears */ aside = false;

const put = (r: Omit<Row, 't'>, at = now()): void => {
  const row: Row = { t: Math.round((at - began) / 100) / 10, ...r }; rows.push(row); if (rows.length > 4000) rows.splice(0, 500);
  const l = (window as unknown as { klLog?: unknown[] }).klLog, more = [row.wait !== undefined && `after ${row.wait} s`, row.ms !== undefined && `${row.ms} ms`, row.by && (row.by === 'nobody' ? 'BY ITSELF' : `by ${row.by === 'he' ? 'him' : 'a tool'}`), row.ok === false && 'DID NOT WORK'].filter(Boolean).join(', ');
  l?.push([Math.round(now()), `mind ${row.what}`, { ago: Math.max(0, Math.round((now() - at) / 100) / 10), words: `${more ? `(${more}) ` : ''}${row.words}` }]);
};
/** Its place in the sound > our clock. */
const local = (ms: unknown): number => { const n = Number(ms); if (!Number.isFinite(n)) return now(); skew = Math.min(skew, now() - n); return n + skew; };
const since = (at: number): number | undefined => (hisEnd && at > hisEnd ? Math.round((at - hisEnd) / 100) / 10 : undefined);
/** What came back from a tool, in one line: what it did, and what one sees. */
const came = (o: Any): string => { const s = (o.now ?? {}) as { title?: string; page?: string; sees?: string[]; light?: string; over?: string }; return flat([o.ok === false ? `NO: ${str(o.why)}${o.instead ? `, instead: ${str(o.instead)}` : ''}` : str(o.did), o.later ? `goes on: ${str(o.later)}` : '', s.title || s.page ? `ON THE GLASS ${[s.title || s.page, (s.sees ?? []).join(' / '), s.light && `light on ${s.light}`, s.over && `COVERED by ${s.over}`].filter(Boolean).join(' | ')}` : ''].filter(Boolean).join('. ')); };
const glass = (): string => { try { const s = see(); return flat([s.title || s.page, s.sees.slice(0, 8).join(' / '), s.over && `COVERED by ${s.over}`].filter(Boolean).join(' | ')); } catch { return nav.path(); } };
/** Who turned the page? Looked at four times a second. */
const looks = (): void => { const p = nav.path().split('?')[0]; if (p === path) return; const first = !path, t = now(); path = p; if (first) return; const by = finger && t - finger < 1500 ? 'he' : calls.size || t - done < 1500 ? 'tool' : 'nobody'; setTimeout(() => put({ what: 'page', by, words: `${p}: ${glass()}` }, t), 400); };
if (typeof addEventListener === 'function') addEventListener('pointerup', (e) => { if (!e.isTrusted) return; finger = now(); if (!timer) return; const b = e.target instanceof Element ? e.target.closest('button,a,[role=button],[role=tab],[data-press],input,textarea') : null; if (e.target instanceof Element && e.target.closest('[data-private]')) return; const n = flat(b?.getAttribute('aria-label') || b?.getAttribute('placeholder') || b?.textContent || (e.target as Element | null)?.textContent || '').slice(0, 60), at = now(); setTimeout(() => put({ what: 'press', words: `${b ? '' : 'no button: '}${n || 'nothing there'}. Then: ${glass()}` }, at), 700); }, true);

export const diary = {
  /** A new line, a new page of it. */ begins(): void { rows = []; began = now(); usage = none(); money = 0; skew = Infinity; hisEnd = hisStart = speaks = done = 0; waited = false; path = ''; calls.clear(); spoken.clear(); starts.clear(); asides.clear(); aside = false; clearInterval(timer); timer = setInterval(looks, 250); looks(); put({ what: 'line', words: `opens. ${glass()}` }); Object.assign(window, { klDiary: diary }); },
  ends(why = 'closed'): void { if (!timer) return; clearInterval(timer); timer = undefined; put({ what: 'line', words: `${why}. It cost $${money.toFixed(3)}` }); },
  get rows(): Row[] { return rows; }, /** goes along to the door at the end, so the real money is counted */ get usage(): Usage { return { ...usage, heard: Math.round(usage.heard) }; }, get usd(): number { return money; },
  /** Everything that comes from OpenAI. */
  took(e: Any): void {
    const t = str(e.type), id = str(e.item_id);
    if (t === 'input_audio_buffer.speech_started') { hisStart = local(e.audio_start_ms); if (id) starts.set(id, hisStart); if (speaks) { put({ what: 'cut', words: 'he talks into it' }); } }
    else if (t === 'input_audio_buffer.speech_stopped') { hisEnd = Math.min(now(), local(e.audio_end_ms)); usage.heard += Math.max(0, hisEnd - hisStart) / 1000; waited = false; }
    else if (t === 'conversation.item.input_audio_transcription.completed') { const w = flat(str(e.transcript)); if (w) { put({ what: 'he', words: w }, starts.get(id) ?? now()); if (NOTE.test(w)) put({ what: 'NOTE', words: `${w.replace(NOTE, '')} [on the glass: ${glass()}]` }); } starts.delete(id); }
    else if (t === 'response.output_item.added') { const i = (e.item ?? {}) as Any; if (i.type === 'message') { aside = i.phase === 'commentary'; if (aside) asides.add(str(i.id)); } }
    else if (t === 'output_audio_buffer.started' && aside) { /* that's not his first word yet */ }
    else if (t === 'output_audio_buffer.started' || (t === 'response.output_audio_transcript.delta' && !waited && !aside && !speaks && asides.size && !spoken.has(str(e.response_id)))) { speaks = now(); const k = str(e.response_id); spoken.set(k, { at: speaks, wait: waited ? undefined : since(speaks) }); waited = true; }
    else if (t === 'output_audio_buffer.stopped' || t === 'output_audio_buffer.cleared') speaks = 0;
    else if (t === 'response.output_audio_transcript.done' || t === 'response.output_text.done') { const s = spoken.get(str(e.response_id)), w = flat(str(e.transcript ?? e.text)); if (w && asides.has(id)) put({ what: 'mutters', words: w }); else if (w) put({ what: 'AI', words: w, ...(s?.wait !== undefined ? { wait: s.wait } : {}) }, s?.at ?? now()); }
    else if (t === 'response.function_call_arguments.done') { calls.set(str(e.call_id), { at: now(), name: str(e.name) }); const w = since(now()); put({ what: 'tool', words: flat(`${str(e.name)} ${str(e.arguments)}`), ...(w !== undefined && w < 20 ? { wait: w } : {}) }); }
    else if (t === 'response.done') { const r = (e.response ?? {}) as Any, u = (r.usage ?? {}) as Any, i = (u.input_token_details ?? {}) as Record<string, number> & { cached_tokens_details?: Record<string, number> }, c = i.cached_tokens_details ?? {}, o = (u.output_token_details ?? {}) as Record<string, number>, n = (x: unknown) => Number(x) || 0; const one = { text: n(i.text_tokens) - n(c.text_tokens), cached: n(c.text_tokens), audio: n(i.audio_tokens) - n(c.audio_tokens), cachedAudio: n(c.audio_tokens), out: n(o.text_tokens), outAudio: n(o.audio_tokens) }; for (const k of Object.keys(one) as (keyof typeof one)[]) usage[k] += one[k]; money = (usage.text * 4 + usage.cached * 0.4 + usage.audio * 32 + usage.cachedAudio * 0.4 + usage.out * 24 + usage.outAudio * 64) / 1e6 + (usage.heard * 0.017) / 60; if (r.status === 'failed') put({ what: 'fault', words: `an answer failed: ${str(r.status_details).slice(0, 200)}` }); }
    else if (t === 'error') put({ what: 'fault', words: str((e.error as Any | undefined)?.message ?? e.error).slice(0, 300) });
  },
  /** Everything we send there. */
  sent(o: Any): void {
    if (o.type !== 'conversation.item.create') return; const i = (o.item ?? {}) as Any;
    if (i.type === 'function_call_output') { const c = calls.get(str(i.call_id)); calls.delete(str(i.call_id)); done = now(); let r: Any = {}; try { r = JSON.parse(str(i.output)) as Any; } catch { r = { did: str(i.output) }; } const w = since(done); put({ what: 'back', words: `${c?.name ?? ''}: ${came(r)}`.slice(0, 820), ok: r.ok !== false, ...(c ? { ms: Math.round(done - c.at) } : {}), ...(w !== undefined && w < 30 ? { wait: w } : {}) }); return; }
    if (i.type !== 'message') return; const w = flat(((i.content as Any[] | undefined) ?? []).map((x) => str(x.text)).join(' ')); if (!w) return; if (i.role === 'user' && !/^\[/.test(w)) { hisEnd = now(); waited = false; put({ what: 'writes', words: w }); if (NOTE.test(w)) put({ what: 'NOTE', words: `${w.replace(NOTE, '')} [on the glass: ${glass()}]` }); } else put({ what: 'told', words: w.slice(0, 500) });
  },
  /** The table of ONE-MIND.md, counted on this visit. */
  counts(): Record<string, number | string> {
    const wants = rows.filter((r) => r.what === 'back' && r.ok !== false && r.wait !== undefined).map((r) => r.wait!), first = rows.filter((r) => r.what === 'AI' && r.wait !== undefined).map((r) => r.wait!), max = (l: number[]) => (l.length ? Math.max(...l) : 0), mid = (l: number[]) => (l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : 0);
    return { 'pages by itself': rows.filter((r) => r.what === 'page' && r.by === 'nobody').length, 'pages by a tool': rows.filter((r) => r.what === 'page' && r.by === 'tool').length, 'pages by him': rows.filter((r) => r.what === 'page' && r.by === 'he').length, 'he spoke': rows.filter((r) => r.what === 'he' || r.what === 'writes').length, 'tools': rows.filter((r) => r.what === 'tool').length, 'tools that failed': rows.filter((r) => r.what === 'back' && r.ok === false).length, 'covered when it came back': rows.filter((r) => r.what === 'back' && / COVERED by /.test(r.words)).length, 'wish to glass, middle': mid(wants), 'wish to glass, worst': max(wants), 'first word, middle': mid(first), 'first word, worst': max(first), 'questions it asked': rows.filter((r) => r.what === 'AI' && /\?/.test(r.words)).length, 'he talked into it': rows.filter((r) => r.what === 'cut').length, faults: rows.filter((r) => r.what === 'fault').length, dollars: Math.round(money * 1000) / 1000 };
  },
};
