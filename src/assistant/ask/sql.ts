/**
 * A small reader for questions to the tables of the account (tables.ts). It only looks, it never changes anything.
 * What it knows: SELECT with sums and counts, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT, UNION, CASE, and questions inside
 * questions (IN, NOT IN, EXISTS). Numbers are added up in here, so nobody has to add them up in his head.
 */
import type { Go } from '@/types';

export type Cell = string | number | null;
export type Kind = 'text' | 'person' | 'money' | 'number' | 'day' | 'time' | 'yesno';
export interface Col { key: string; name: string; kind: Kind; /** What can stand in it. */ says?: string[] }
export interface Row { id: string; v: Record<string, Cell>; go?: Go }
export interface Table { key: string; name: string; about?: string; cols: Col[]; rows: Row[]; path?: string }
export interface Result { cols: { name: string; kind: Kind }[]; rows: { id: string; cells: Cell[]; go?: Go }[]; table: string; /** Every row is one row of that table. */ plain: boolean }

interface Env { at: Map<string, Row | null>; tables: Map<string, Table>; up?: Env; group?: Env[] }
type Fn = (e: Env) => Cell;
interface Ex { f: Fn; kind: Kind; agg?: boolean; col?: string }
interface Item { ex?: Ex; star?: string; name: string }

const KEPT: Record<string, string> = { from: 'begins', to: 'until', order: 'order_no', when: 'at_time', where: 'place', on: 'is_on', in: 'in_day', end: 'ends', left: 'is_left', then: 'then_what', is: 'is_so', not: 'is_not', like: 'likes', group: 'group_name', limit: 'limit_of' };
/** The name of a column or table in a question. */
export const key = (w: string) => { const k = flat(w); return KEPT[k] ?? k; };
const flat = (w: string) => w.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const TOK = /\s+|--[^\n]*|'((?:[^']|'')*)'|"([^"]+)"|`([^`]+)`|\[([^\]]+)\]|(\d+(?:\.\d+)?)|(<>|!=|<=|>=|\|\||[-+*/%(),.=<>;])|([A-Za-z_][\w]*)/gy;
interface Tok { t: 's' | 'n' | 'o' | 'w' | 'q' | 'end'; v: string }
function cut(sql: string): Tok[] {
  const out: Tok[] = []; TOK.lastIndex = 0; let at = 0;
  while (at < sql.length) { TOK.lastIndex = at; const m = TOK.exec(sql); if (!m) throw new Error(`can't read "${sql.slice(at, at + 12)}"`); at = TOK.lastIndex; if (m[1] !== undefined) out.push({ t: 's', v: m[1].replace(/''/g, "'") }); else if (m[2] ?? m[3] ?? m[4]) out.push({ t: 'q', v: (m[2] ?? m[3] ?? m[4])! }); else if (m[5]) out.push({ t: 'n', v: m[5] }); else if (m[6]) { if (m[6] !== ';') out.push({ t: 'o', v: m[6] }); } else if (m[7]) out.push({ t: 'w', v: m[7] }); }
  out.push({ t: 'end', v: '' }); return out;
}
const DAY = /^\d{4}-\d\d-\d\d$/, ANYDAY = /^\d{4}-\d\d-\d\d/;
const num = (x: Cell) => (typeof x === 'number' ? x : x === null || x === '' ? null : x === 'yes' || x === 'true' ? 1 : x === 'no' || x === 'false' ? 0 : Number.isFinite(Number(x)) ? Number(x) : null);
/** Smaller, same or bigger; nothing = one of them is empty. A day and a time on that day are the same day. */
function cmp(a: Cell, b: Cell): number | undefined {
  if (a === null || b === null || a === '' || b === '') return undefined;
  if (typeof a === 'number' || typeof b === 'number') { const x = num(a), y = num(b); return x === null || y === null ? undefined : x - y; }
  let x = a.toLowerCase(), y = b.toLowerCase(); if (ANYDAY.test(x) && ANYDAY.test(y)) { x = x.replace('t', ' '); y = y.replace('t', ' '); if (DAY.test(x) || DAY.test(y)) { x = x.slice(0, 10); y = y.slice(0, 10); } }
  if (/^(true|false)$/.test(y)) y = y === 'true' ? 'yes' : 'no'; if (/^(true|false)$/.test(x)) x = x === 'true' ? 'yes' : 'no'; return x < y ? -1 : x > y ? 1 : 0;
}
const yes = (x: Cell) => x !== null && x !== '' && x !== 0 && x !== 'no' && x !== 'false';
const dayOf = (x: Cell) => { const m = String(x ?? '').match(/^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d))?/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 12), +(m[5] ?? 0)) : null; };
const two = (n: number) => String(n).padStart(2, '0'), iso = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const AGG = new Set(['count', 'sum', 'avg', 'min', 'max', 'total', 'group_concat', 'string_agg']);
const STOP = new Set('from where group having order limit union on join inner left right full cross outer as and or not in is like between then else end when desc asc offset exists'.split(' '));

export function run(sql: string, tables: Table[], now = new Date()): Result {
  const t = cut(sql); let i = 0;
  const all = new Map(tables.map((x) => [x.key, x]));
  const is = (...w: string[]) => w.every((x, n) => t[i + n]?.t === 'w' && t[i + n].v.toLowerCase() === x), op = (o: string) => t[i].t === 'o' && t[i].v === o;
  const eat = (...w: string[]) => { if (!is(...w)) return false; i += w.length; return true; }, take = (o: string) => { if (!op(o)) return false; i++; return true; };
  const must = (o: string) => { if (!take(o)) throw new Error(`"${o}" is missing before "${t[i].v}"`); };
  const word = () => { const x = t[i]; if (x.t !== 'w' && x.t !== 'q') throw new Error(`a name is missing before "${x.v}"`); i++; return x.v; };

  function find(e: Env, col: string, table?: string): { row: Row | null; col: Col } {
    const k = key(col), tk = table && key(table);
    for (let x: Env | undefined = e; x; x = x.up) for (const [a, tb] of x.tables) { if (tk && a !== tk && tb.key !== tk) continue; const c = tb.cols.find((y) => y.key === k) ?? tb.cols.find((y) => y.key.replace(/_/g, '') === k.replace(/_/g, '')); if (c) return { row: x.at.get(a) ?? null, col: c }; }
    const l: string[] = []; for (let x: Env | undefined = e; x; x = x.up) x.tables.forEach((tb) => l.push(`${tb.key} has ${tb.cols.map((c) => c.key).join(', ')}`)); throw new Error(`no column "${col}": ${l.join('; ')}`);
  }

  // ── expressions ─────────────────────────────────────────────────────────
  const or = (s: Env): Ex => { let a = and(s); while (eat('or')) { const x = a, b = and(s); a = { f: (e) => (yes(x.f(e)) || yes(b.f(e)) ? 1 : 0), kind: 'yesno', agg: x.agg || b.agg }; } return a; };
  const and = (s: Env): Ex => { let a = not(s); while (eat('and')) { const x = a, b = not(s); a = { f: (e) => (yes(x.f(e)) && yes(b.f(e)) ? 1 : 0), kind: 'yesno', agg: x.agg || b.agg }; } return a; };
  const not = (s: Env): Ex => { if (eat('not')) { const a = not(s); return { f: (e) => (yes(a.f(e)) ? 0 : 1), kind: 'yesno', agg: a.agg }; } return test(s); };
  function test(s: Env): Ex {
    const a = plus(s), k = { kind: 'yesno' as const, agg: a.agg };
    for (const o of ['<>', '!=', '<=', '>=', '=', '<', '>']) if (take(o)) { const b = plus(s); return { ...k, agg: a.agg || b.agg, f: (e) => { const x = a.f(e), y = b.f(e), c = cmp(x, y); if (o === '<>' || o === '!=') return c === undefined ? (x !== y && !(x === null && y === null) ? 1 : 0) : c ? 1 : 0; if (c === undefined) return 0; return (o === '=' ? c === 0 : o === '<' ? c < 0 : o === '>' ? c > 0 : o === '<=' ? c <= 0 : c >= 0) ? 1 : 0; } }; }
    if (eat('is')) { const no = eat('not'); if (eat('null')) return { ...k, f: (e) => { const x = a.f(e); return (x === null || x === '') !== no ? 1 : 0; } }; const b = plus(s); return { ...k, f: (e) => ((cmp(a.f(e), b.f(e)) === 0) !== no ? 1 : 0) }; }
    const no = is('not') && (is('not', 'in') || is('not', 'like') || is('not', 'between') || is('not', 'ilike')) ? eat('not') : false;
    if (eat('in')) {
      must('('); if (is('select')) { const q = select(s); must(')'); return { ...k, f: (e) => { const x = a.f(e); return q(e).rows.some((r) => cmp(x, r.cells[0]) === 0) !== no ? 1 : 0; } }; }
      const l = [plus(s)]; while (take(',')) l.push(plus(s)); must(')'); return { ...k, f: (e) => { const x = a.f(e); return l.some((b) => cmp(x, b.f(e)) === 0) !== no ? 1 : 0; } };
    }
    if (eat('like') || eat('ilike')) { const b = plus(s); return { ...k, f: (e) => { const x = a.f(e), y = b.f(e); if (x === null || y === null) return no ? 1 : 0; const r = new RegExp(`^${String(y).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '[\\s\\S]*').replace(/_/g, '.')}$`, 'i'); return r.test(String(x)) !== no ? 1 : 0; } }; }
    if (eat('between')) { const b = plus(s); if (!eat('and')) throw new Error('BETWEEN needs AND'); const c = plus(s); return { ...k, f: (e) => { const x = a.f(e), l = cmp(x, b.f(e)), h = cmp(x, c.f(e)); if (l === undefined || h === undefined) return 0; return (l >= 0 && h <= 0) !== no ? 1 : 0; } }; }
    return a;
  }
  function plus(s: Env): Ex {
    let a = times(s);
    for (;;) {
      if (take('||')) { const x = a, b = times(s); a = { f: (e) => `${x.f(e) ?? ''}${b.f(e) ?? ''}`, kind: 'text', agg: x.agg || b.agg }; continue; }
      const o = op('+') ? '+' : op('-') ? '-' : ''; if (!o) return a; i++; const x = a, b = times(s);
      a = { kind: x.kind === 'money' || b.kind === 'money' ? 'money' : 'number', agg: x.agg || b.agg, f: (e) => { const p = x.f(e), q = b.f(e), d1 = ANYDAY.test(String(p)) && dayOf(p), d2 = ANYDAY.test(String(q)) && dayOf(q); if (d1 && d2) return Math.round((+d1 - +d2) / 864e5); if (d1) { const n = new Date(d1); n.setDate(n.getDate() + (o === '+' ? 1 : -1) * (num(q) ?? 0)); return iso(n); } const u = num(p), v = num(q); return u === null || v === null ? null : o === '+' ? u + v : u - v; } };
    }
  }
  function times(s: Env): Ex { let a = one(s); for (;;) { const o = op('*') ? '*' : op('/') ? '/' : op('%') ? '%' : ''; if (!o) return a; i++; const x = a, b = one(s); a = { kind: o === '/' && x.kind === b.kind ? 'number' : x.kind === 'money' || b.kind === 'money' ? 'money' : 'number', agg: x.agg || b.agg, f: (e) => { const u = num(x.f(e)), v = num(b.f(e)); return u === null || v === null || (o !== '*' && !v) ? null : o === '*' ? u * v : o === '/' ? u / v : u % v; } }; } }
  function one(s: Env): Ex {
    const x = t[i];
    if (take('-')) { const a = one(s); return { ...a, f: (e) => { const v = num(a.f(e)); return v === null ? null : -v; } }; }
    if (x.t === 'n') { i++; const v = Number(x.v); return { f: () => v, kind: 'number' }; } if (x.t === 's') { i++; return { f: () => x.v, kind: ANYDAY.test(x.v) ? 'day' : 'text' }; }
    if (take('(')) { if (is('select')) { const q = select(s); must(')'); const c = q(undefined).cols[0]; return { f: (e) => q(e).rows[0]?.cells[0] ?? null, kind: c?.kind ?? 'text' }; } const a = or(s); must(')'); return a; }
    if (eat('exists')) { must('('); const q = select(s); must(')'); return { f: (e) => (q(e).rows.length ? 1 : 0), kind: 'yesno' }; }
    if (eat('case')) {
      const of = is('when') ? undefined : or(s), l: [Ex, Ex][] = []; while (eat('when')) { const w = or(s); if (!eat('then')) throw new Error('THEN is missing'); l.push([w, or(s)]); } const el = eat('else') ? or(s) : undefined; if (!eat('end')) throw new Error('END is missing');
      return { kind: l[0]?.[1].kind ?? 'text', agg: l.some((p) => p[0].agg || p[1].agg) || el?.agg, f: (e) => { for (const [w, v] of l) if (of ? cmp(of.f(e), w.f(e)) === 0 : yes(w.f(e))) return v.f(e); return el ? el.f(e) : null; } };
    }
    if (eat('null')) return { f: () => null, kind: 'text' }; if (eat('true')) return { f: () => 'yes', kind: 'yesno' }; if (eat('false')) return { f: () => 'no', kind: 'yesno' };
    if (eat('current_date')) { const d = iso(now); return { f: () => d, kind: 'day' }; } if (eat('current_timestamp')) { const d = `${iso(now)} ${two(now.getHours())}:${two(now.getMinutes())}`; return { f: () => d, kind: 'time' }; }
    if (is('date') && t[i + 1].t === 's') { i++; return one(s); } if (eat('interval')) { const v = t[i].v; i++; if (t[i].t === 'w' && /^(day|week|month)s?$/i.test(t[i].v)) i++; const m = v.match(/(\d+) ?(week|month)?/i), n = Number(m?.[1] ?? 0) * (/week/i.test(v) ? 7 : /month/i.test(v) ? 30 : 1); return { f: () => n, kind: 'number' }; }
    if (x.t === 'w' && t[i + 1].t === 'o' && t[i + 1].v === '(') { i += 2; return call(x.v.toLowerCase(), s); }
    if (x.t === 'w' && STOP.has(x.v.toLowerCase())) throw new Error(`something is missing before "${x.v}"`);
    let c = word(), tb: string | undefined; if (take('.')) { tb = c; c = word(); }
    let hit: ReturnType<typeof find>; try { hit = find(s, c, tb); } catch (e) { if (x.t === 'q' && !tb) return { f: () => c, kind: 'text' }; const al = !tb && alias.get(key(c)); if (al) return al; throw e; }
    return { kind: hit.col.kind, col: hit.col.key, f: (e) => { const y = find(e.group ? { ...(e.group[0] ?? e), up: e.up } : e, c, tb); const v = y.row?.v[y.col.key]; return v === undefined || v === '' ? null : v; } };
  }
  function call(n: string, s: Env): Ex {
    if (AGG.has(n)) {
      if (n === 'count' && take('*')) { must(')'); return { f: (e) => (e.group ?? []).length, kind: 'number', agg: true }; }
      const only = eat('distinct'), a = or(s); while (take(',')) or(s); must(')'); const kind: Kind = n === 'count' ? 'number' : n === 'group_concat' || n === 'string_agg' ? 'text' : a.kind;
      return { agg: true, kind, f: (e) => {
        let l = (e.group ?? []).map((x) => a.f(x)).filter((x) => x !== null && x !== ''); if (only) l = [...new Map(l.map((x) => [String(x).toLowerCase(), x])).values()];
        if (n === 'count') return l.length; if (n === 'group_concat' || n === 'string_agg') return [...new Set(l)].join(', '); if (!l.length) return n === 'sum' || n === 'total' ? 0 : null;
        if (n === 'min' || n === 'max') return l.reduce((p, x) => (((cmp(x, p) ?? 0) < 0) === (n === 'min') && cmp(x, p) !== 0 ? x : p)); const m = l.reduce<number>((p, x) => p + (num(x) ?? 0), 0); return Math.round((n === 'avg' ? m / l.length : m) * 100) / 100;
      } };
    }
    const w: Ex[] = []; let unit = ''; if (n === 'extract') { unit = word().toLowerCase(); if (!eat('from')) throw new Error('EXTRACT needs FROM'); } if (!op(')')) { do { w.push(or(s)); if (n === 'cast' && eat('as')) { word(); if (take('(')) { while (!take(')')) i++; } } } while (take(',')); } must(')');
    const v = (e: Env, k = 0) => w[k]?.f(e) ?? null, agg = w.some((x) => x.agg), txt = (f: (x: string, e: Env) => Cell): Ex => ({ kind: 'text', agg, f: (e) => { const x = v(e); return x === null ? null : f(String(x), e); } });
    const moved = (e: Env) => { const x = v(e), d = x === 'now' || x === 'today' ? new Date(now) : dayOf(x); if (!d) return null; for (let k = 1; k < w.length; k++) { const m = String(v(e, k) ?? '').match(/([-+]?\d+) ?(day|week|month|year)/i); if (m) { const y = Number(m[1]); if (/month/i.test(m[2])) d.setMonth(d.getMonth() + y); else if (/year/i.test(m[2])) d.setFullYear(d.getFullYear() + y); else d.setDate(d.getDate() + y * (/week/i.test(m[2]) ? 7 : 1)); } else if (/start of month/i.test(String(v(e, k)))) d.setDate(1); } return d; };
    switch (n) {
      case 'lower': return txt((x) => x.toLowerCase()); case 'upper': return txt((x) => x.toUpperCase()); case 'trim': return txt((x) => x.trim()); case 'length': return { ...txt((x) => x.length), kind: 'number' };
      case 'substr': case 'substring': return txt((x, e) => x.substr((num(v(e, 1)) ?? 1) - 1, w[2] ? num(v(e, 2)) ?? undefined : undefined)); case 'replace': return txt((x, e) => x.split(String(v(e, 1) ?? '')).join(String(v(e, 2) ?? ''))); case 'instr': return { ...txt((x, e) => x.toLowerCase().indexOf(String(v(e, 1) ?? '').toLowerCase()) + 1), kind: 'number' };
      case 'coalesce': case 'ifnull': case 'nvl': return { kind: w[0].kind, agg, f: (e) => { for (const x of w) { const y = x.f(e); if (y !== null && y !== '') return y; } return null; } }; case 'nullif': return { kind: w[0].kind, agg, f: (e) => (cmp(v(e), v(e, 1)) === 0 ? null : v(e)) };
      case 'abs': case 'round': case 'cast': case 'ceil': case 'floor': return { kind: w[0].kind, agg, f: (e) => { const y = num(v(e)); if (y === null) return n === 'cast' ? v(e) : null; const p = 10 ** (num(v(e, 1)) ?? 0); return n === 'abs' ? Math.abs(y) : n === 'round' ? Math.round(y * p) / p : n === 'ceil' ? Math.ceil(y) : n === 'floor' ? Math.floor(y) : y; } };
      case 'date': return { kind: 'day', agg, f: (e) => { const d = moved(e); return d ? iso(d) : null; } }; case 'julianday': return { kind: 'number', agg, f: (e) => { const d = moved(e); return d ? Math.round((+new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12) / 864e5) * 100) / 100 : null; } }; case 'datediff': return { kind: 'number', agg, f: (e) => { const l = w.length > 2 ? 1 : 0, a = dayOf(v(e, l)), b = dayOf(v(e, l + 1)); return a && b ? Math.round((l ? +b - +a : +a - +b) / 864e5) : null; } };
      case 'strftime': return { kind: 'text', agg, f: (e) => { const d = v(e, 1) === 'now' ? now : dayOf(v(e, 1)); return d ? String(v(e)).replace('%Y', String(d.getFullYear())).replace('%m', two(d.getMonth() + 1)).replace('%d', two(d.getDate())).replace('%w', String(d.getDay())).replace('%H', two(d.getHours())) : null; } };
      case 'year': case 'month': case 'day': case 'extract': case 'weekday': { const u = unit || n; return { kind: 'number', agg, f: (e) => { const d = dayOf(v(e)); return d ? (u === 'year' ? d.getFullYear() : u === 'month' ? d.getMonth() + 1 : u === 'dow' || u === 'weekday' ? d.getDay() : d.getDate()) : null; } }; }
      default: throw new Error(`no function ${n}`);
    }
  }

  // ── one SELECT ──────────────────────────────────────────────────────────
  let alias = new Map<string, Ex>();
  type Q = (e: Env | undefined) => Result;
  function select(up?: Env): Q {
    const outer = alias; alias = new Map(); const single = (): Q => {
      if (!eat('select')) throw new Error('it has to start with SELECT'); const only = eat('distinct'), from = i; let deep = 0; while (t[i].t !== 'end' && !(deep === 0 && is('from'))) { if (op('(')) deep++; if (op(')')) { if (!deep) break; deep--; } if (t[i].t === 'w' && /^case$/i.test(t[i].v)) deep++; if (deep && is('end')) deep--; i++; }
      const env: Env = { at: new Map(), tables: new Map(), up }, joins: { a: string; tb: Table; q?: Q; left: boolean; on?: Ex }[] = [];
      const table = (left: boolean) => {
        let tb: Table, q: Q | undefined; if (take('(')) { q = select(up); must(')'); const r = q(undefined); tb = { key: `q${joins.length}`, name: '', cols: r.cols.map((c) => ({ key: key(c.name), name: c.name, kind: c.kind })), rows: [] }; } else { const n = word(), k = key(n), f = all.get(k) ?? all.get(k.replace(/s$/, '')) ?? all.get(`${k}s`); if (!f) throw new Error(`no table "${n}". There are: ${[...all.keys()].join(', ')}`); tb = f; }
        eat('as'); let a = tb.key; if ((t[i].t === 'w' && !STOP.has(t[i].v.toLowerCase())) || t[i].t === 'q') a = key(word()); env.tables.set(a, tb); const j: (typeof joins)[number] = { a, tb, q, left }; joins.push(j); return j;
      };
      if (eat('from')) { table(false); for (;;) { if (take(',')) { table(false); continue; } const left = eat('left'); if (left) eat('outer'); else if (!eat('inner')) eat('cross'); if (!eat('join')) { if (left) throw new Error('JOIN is missing'); break; } const j = table(left); if (eat('on')) j.on = or(env); } }
      const after = i; i = from; const items: Item[] = [];
      do { if (take('*')) { items.push({ star: '', name: '' }); continue; } if (t[i].t === 'w' && t[i + 1].v === '.' && t[i + 2].v === '*') { const a = key(t[i].v); i += 3; items.push({ star: a, name: '' }); continue; } const s0 = i, ex = or(env); let name = ''; if (eat('as')) name = word(); else if ((t[i].t === 'w' && !STOP.has(t[i].v.toLowerCase())) || t[i].t === 'q') name = word(); const c = ex.col && [...env.tables.values()].flatMap((x) => x.cols).find((x) => x.key === ex.col); items.push({ ex, name: name ? name.replace(/_/g, ' ') : c ? c.name : t.slice(s0, i).map((x) => x.v).join(' ') }); if (name) alias.set(key(name), ex); } while (take(','));
      i = after; const cols: { ex: Ex; name: string }[] = items.flatMap((x) => (x.ex ? [{ ex: x.ex, name: x.name }] : [...env.tables].filter(([a]) => !x.star || a === x.star).flatMap(([a, tb]) => tb.cols.map((c) => ({ name: c.name, ex: { kind: c.kind, col: c.key, f: (e: Env) => { const g = e.group ? e.group[0] : e, v = g?.at.get(a)?.v[c.key]; return v === undefined || v === '' ? null : v; } } as Ex })))));
      const where = eat('where') ? or(env) : undefined, by: Ex[] = []; if (eat('group', 'by')) do { if (t[i].t === 'n') { by.push(cols[Number(t[i].v) - 1].ex); i++; } else by.push(or(env)); } while (take(',')); const having = eat('having') ? or(env) : undefined;
      const order: { ex?: Ex; at?: number; down: boolean }[] = []; if (eat('order', 'by')) do { let o: { ex?: Ex; at?: number }; if (t[i].t === 'n') { o = { at: Number(t[i].v) - 1 }; i++; } else { const al = t[i].t === 'w' || t[i].t === 'q' ? alias.get(key(t[i].v)) : undefined; if (al && t[i + 1].v !== '.') { i++; o = { ex: al }; } else o = { ex: or(env) }; } const down = eat('desc'); if (!down) eat('asc'); if (eat('nulls')) i++; order.push({ ...o, down }); } while (take(','));
      let max = Infinity, skip = 0; if (eat('limit')) { max = Number(t[i].v); i++; if (eat('offset')) { skip = Number(t[i].v); i++; } }
      const grouped = by.length > 0 || cols.some((c) => c.ex.agg) || !!having?.agg;
      return (e) => {
        const u = e ?? up; let rows: Env[] = [{ at: new Map(), tables: env.tables, up: u }];
        for (const j of joins) { const l = j.q ? j.q(u).rows.map((r, n): Row => ({ id: `${n}`, go: r.go, v: Object.fromEntries(r.cells.map((c, k) => [j.tb.cols[k].key, c])) })) : j.tb.rows; rows = rows.flatMap((r) => { const hit: Env[] = []; for (const x of l) { const n: Env = { at: new Map(r.at).set(j.a, x), tables: env.tables, up: u }; if (!j.on || yes(j.on.f(n))) hit.push(n); } return hit.length || !j.left ? hit : [{ at: new Map(r.at).set(j.a, null), tables: env.tables, up: u }]; }); if (rows.length > 60_000) throw new Error('too many rows, join them with ON'); }
        if (where) rows = rows.filter((r) => yes(where.f(r)));
        if (grouped) { const g = new Map<string, Env[]>(); if (!by.length) g.set('', rows); else for (const r of rows) { const k = by.map((b) => String(b.f(r)).toLowerCase()).join('\u0001'); g.set(k, [...(g.get(k) ?? []), r]); } rows = [...g.values()].map((l) => ({ at: l[0]?.at ?? new Map(), tables: env.tables, up: u, group: l })); if (having) rows = rows.filter((r) => yes(having.f(r))); }
        let out = rows.map((r) => ({ r, cells: cols.map((c) => c.ex.f(r)), sort: order.map((o) => (o.at !== undefined ? null : o.ex!.f(r))) }));
        if (only) { const seen = new Set<string>(); out = out.filter((x) => { const k = x.cells.join('\u0001').toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); }
        if (order.length) out.sort((a, b) => { for (let n = 0; n < order.length; n++) { const o = order[n], x = o.at !== undefined ? a.cells[o.at] : a.sort[n], y = o.at !== undefined ? b.cells[o.at] : b.sort[n], c = cmp(x, y); if (c === undefined) { if ((x === null) !== (y === null)) return x === null ? 1 : -1; continue; } if (c) return o.down ? -c : c; } return 0; });
        const main = joins[0]; return { table: main?.tb.key ?? '', plain: !grouped && !only, cols: cols.map((c) => ({ name: c.name, kind: c.ex.kind })), rows: out.slice(skip, skip + max).map((x, n) => { const l = x.r.group, row = main && (l ? (l.length === 1 ? l[0].at.get(main.a) : undefined) : x.r.at.get(main.a)); return { id: `${row?.id ?? 'r'}_${n}`, cells: x.cells, go: row?.go }; }) };
      };
    };
    const l = [single()], whole: boolean[] = []; while (eat('union')) { whole.push(eat('all')); alias = new Map(); l.push(single()); } alias = outer;
    if (l.length === 1) return l[0];
    return (e) => { const r = l.map((q) => q(e)), seen = new Set<string>(); return { ...r[0], plain: false, rows: r.flatMap((x) => x.rows).filter((x) => { if (whole.every(Boolean)) return true; const k = x.cells.join('\u0001'); if (seen.has(k)) return false; seen.add(k); return true; }) }; };
  }
  const q = select(); if (t[i].t !== 'end') throw new Error(`can't go on at "${t[i].v}"`); return q(undefined);
}

const long = (d: Date, now = new Date()) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', ...(d.getFullYear() !== now.getFullYear() && Math.abs(+d - +now) > 120 * 864e5 ? { year: 'numeric' } : {}) });
/** What a cell says to a person. */
export function say(v: Cell, kind: Kind): string {
  if (v === null || v === '') return ''; const d = (kind === 'day' || kind === 'time' || ANYDAY.test(String(v))) && dayOf(v);
  if (d) return DAY.test(String(v)) || kind === 'day' ? long(d) : `${long(d)}, ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
  if (kind === 'yesno') return yes(v) ? 'Yes' : 'No'; const n = typeof v === 'number' ? v : null; if (n === null) return String(v);
  return kind === 'money' ? `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}` : (Math.round(n * 100) / 100).toLocaleString('en-US', { useGrouping: n >= 10000 || n % 1 !== 0 || n < 1900 });
}
