/** What the pages of the knowledge base count and call by name. */
import type { ID, KnowledgeBase } from '@/types';
import { baseName, baseOf, FIRST_BASE, gapBase } from '@/store/ai';
import type { StoreState } from '@/store/useStore';

export const QUOTA = 15;
export const inBase = (s: StoreState, id: ID) => { const b = s.bases.find((x) => x.id === id), knowledge = s.knowledge.filter((k) => baseOf(k) === id), docs = s.baseDocs.filter((d) => d.base === id), pages = s.pages.filter((p) => p.published); return { knowledge, faq: knowledge.filter((k) => k.from !== 'website'), web: knowledge.filter((k) => k.from === 'website'), texts: docs.filter((d) => d.kind === 'text'), tables: docs.filter((d) => d.kind === 'table'), files: docs.filter((d) => d.kind === 'file'), links: b?.links ? pages.filter((p) => b.links!.includes(p.id)) : id === FIRST_BASE ? pages : [], gaps: s.gaps.filter((g) => gapBase(s, g) === id) }; };
export const openGaps = (s: StoreState, id: ID) => s.gaps.filter((g) => !g.answer && gapBase(s, g) === id);
export const named = (s: StoreState, b: KnowledgeBase) => baseName(b, s);
/** "18 Dec 2026, 3:53 PM" */
export const stamp = (iso: string) => { const d = new Date(iso); return `${d.getDate()} ${d.toLocaleDateString('en-US', { month: 'short' })} ${d.getFullYear()}, ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`; };
export const size = (n = 0) => (n < 1024 ? `${n} bytes` : n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
