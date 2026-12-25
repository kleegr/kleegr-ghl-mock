/** One of his people goes, as a piece (BUILD-SYSTEM.md, "Blank start and pieces"). */
import type { Piece } from '@/canvas/types';
import { LeavesCard } from './Leaves';

export const pieces: Piece[] = [
  { name: 'own.leaves', shows: 'one of his people who isn\'t there any more, everything that one had, and who takes it', needs: { 'who?': 'who goes' }, at: '/settings/staff', wide: 360, high: 404,
    draw: (a) => <LeavesCard who={a.who} />, try: 'press the one who takes over, and everything walks there line by line', for: ['staff.leaves'], next: ['own.who', 'deal.board'] },
];
