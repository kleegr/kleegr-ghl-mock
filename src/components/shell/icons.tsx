import { createLucideIcon } from 'lucide-react';

/** A card with a face: stands for CRM. Newer than the icon set in our package list, same strokes. */
export const IdCard = createLucideIcon('IdCard', [
  ['path', { d: 'M16 10h2', key: 'a' }],
  ['path', { d: 'M16 14h2', key: 'b' }],
  ['path', { d: 'M6.17 15a3 3 0 0 1 5.66 0', key: 'c' }],
  ['circle', { cx: '9', cy: '11', r: '2', key: 'd' }],
  ['rect', { x: '2', y: '5', width: '20', height: '14', rx: '2', key: 'e' }],
]);

/** A pencil crossed out: a column that fills itself. */
export const PencilOff = createLucideIcon('PencilOff', [
  ['path', { d: 'm10 10-6.157 6.162a2 2 0 0 0-.5.833l-1.322 4.36a.5.5 0 0 0 .622.624l4.358-1.323a2 2 0 0 0 .83-.5L14 13.982', key: 'a' }],
  ['path', { d: 'm12.829 7.172 4.359-4.346a1 1 0 1 1 3.986 3.986l-4.353 4.353', key: 'b' }],
  ['path', { d: 'm2 2 20 20', key: 'c' }],
]);
/** A clock with a dotted side: last activity. */
export const ClockDots = createLucideIcon('ClockDots', [
  ['path', { d: 'M12 6v6l4 2', key: 'a' }],
  ['path', { d: 'M13.5 21.9A10 10 0 1 1 14 2.2', key: 'b' }],
  ['path', { d: 'M18.4 4.3h.01', key: 'c' }], ['path', { d: 'M21.4 8.6h.01', key: 'd' }], ['path', { d: 'M21.7 14h.01', key: 'e' }], ['path', { d: 'M18.6 19.4h.01', key: 'f' }],
]);

/** Two round balloons: conversations. */
export const Talks = createLucideIcon('Talks', [
  ['path', { d: 'M9.2 9.6A6.4 6.4 0 1 1 20.4 13l1 3.1-3.3-.9a6.4 6.4 0 0 1-2.6.6', key: 'a' }],
  ['path', { d: 'M3.6 20.4 2.5 21.500h6a5.100 5.100 0 1 0-5.300-3.500z', key: 'b' }],
]);
/** Three rings joined in the middle: what belongs to this contact. */
export const Joined = createLucideIcon('Joined', [
  ['circle', { cx: '5', cy: '6', r: '3', key: 'a' }], ['circle', { cx: '19', cy: '6', r: '3', key: 'b' }], ['circle', { cx: '12', cy: '19', r: '3', key: 'c' }],
  ['path', { d: 'M7.200 8.100 12 12l4.800-3.900M12 12v4', key: 'd' }],
]);
/** A person with four arrows: an opportunity. */
export const Deal = createLucideIcon('Deal', [
  ['circle', { cx: '12', cy: '5.500', r: '2.500', key: 'a' }], ['path', { d: 'M9.500 20v-4.500H8.500V13a3.500 3.500 0 0 1 7 0v2.500h-1V20z', key: 'b' }],
  ['path', { d: 'M5.500 8.500 2 5M2 8V5h3M18.500 8.500 22 5M22 8V5h-3M5.500 15.500 2 19M2 16v3h3M18.500 15.500 22 19M22 16v3h-3', key: 'c' }],
]);
/** Lines with a small star: a summary. */
export const SumUp = createLucideIcon('SumUp', [
  ['path', { d: 'M13 6h8M4 12.500h17M4 19h11', key: 'a' }], ['path', { d: 'M6 2.500v7M2.500 6h7', key: 'b' }],
]);

export function Flag({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden className="shrink-0">
      <clipPath id="round-flag"><circle cx="9" cy="9" r="9" /></clipPath>
      <g clipPath="url(#round-flag)"><path fill="#fff" d="M0 0h18v18H0z" /><path stroke="#d80027" strokeWidth="2.250" d="M0 1.100h18M0 5.600h18M0 10.100h18M0 14.600h18" /><path fill="#0052b4" d="M0 0h9v9H0z" /><path fill="#fff" d="M2 2.500h1v1H2zM5 2.500h1v1H5zM3.500 5h1v1h-1zM6.500 5h1v1h-1z" /></g>
    </svg>
  );
}
