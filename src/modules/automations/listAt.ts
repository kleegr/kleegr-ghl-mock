/** What the list of automations shows now. The assistant sets it too, so he sees the folder she just filled. */
import { create } from 'zustand';
import { perVisitor } from '@/utils/perVisitor';

export type Show = 'all' | 'review' | 'deleted';
export const useListAt = perVisitor(create<{ show: Show; folder: string }>(() => ({ show: 'all', folder: '' })));
