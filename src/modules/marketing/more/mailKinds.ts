/** Emails and texts to start from: the ones that come along and his own. */
import { create } from 'zustand';
import { perVisitor } from '@/utils/perVisitor';

export interface MailKind { id: string; name: string; /** What it's about; the words are written from it. */ about?: string; /** His own words. */ subject?: string; preview?: string; body?: string; /** Built in the design editor. */ rows?: import('@/data/bits').Row[]; look?: import('@/data/bits').MailLook; /** Made from code or as plain words. */ way?: 'code' | 'text' }
const START: MailKind[] = [{ name: 'An offer', about: '15% off this week' }, { name: 'We miss you', about: 'we haven\'t seen you in a while' }, { name: 'Before the holidays', about: 'call before the last week' }, { name: 'New price list', about: 'the new price list' }, { name: 'Thank you', about: 'thank you for this year' }, { name: 'New service', about: 'something new' }].map((x, i) => ({ id: `mk_${i + 1}`, ...x }));
export const useMailKinds = perVisitor(create<{ list: MailKind[] }>(() => ({ list: START })), 'mailKinds');
export const setMailKinds = (f: (l: MailKind[]) => MailKind[]) => useMailKinds.setState((s) => ({ list: f(s.list) }));
