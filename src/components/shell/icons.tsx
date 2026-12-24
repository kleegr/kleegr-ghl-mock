import { createLucideIcon } from 'lucide-react';

/** A card with a face: stands for CRM. Newer than the icon set in our package list, same strokes. */
export const IdCard = createLucideIcon('IdCard', [
  ['path', { d: 'M16 10h2', key: 'a' }],
  ['path', { d: 'M16 14h2', key: 'b' }],
  ['path', { d: 'M6.17 15a3 3 0 0 1 5.66 0', key: 'c' }],
  ['circle', { cx: '9', cy: '11', r: '2', key: 'd' }],
  ['rect', { x: '2', y: '5', width: '20', height: '14', rx: '2', key: 'e' }],
]);
