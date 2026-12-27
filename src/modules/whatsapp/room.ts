/** A Status that's about to be written: the AI lays it here, and the planner opens its window with it. */
import { create } from 'zustand';
import type { WaStatus } from '@/types';
import { perVisitor } from '@/utils/perVisitor';

export const useStatusRoom = perVisitor(create<{ from: Partial<WaStatus> | null }>(() => ({ from: null })), 'statusRoom');
