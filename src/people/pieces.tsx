/** The talking, cut into pieces: one conversation, and the call while it goes on. Lane 8 owns these. */
import type { Piece } from '@/canvas/types';
import { canvas, useCanvas } from '@/canvas/state';
import { OneTalk } from '@/canvas/draw';
import { CallWindow } from './CallWindow';
import { useCall } from './call';

export const pieces: Piece[] = [
  { name: 'talk', shows: 'the texts with one customer, and the answers as they come', needs: { 'who?': 'the customer' }, at: '/conversations', wide: 344, hide: '[aria-label="More about this message"],.flex-row-reverse>:first-child',
    draw: (a, k) => <OneTalk key={k.person(a.who).id} id={k.person(a.who).id} />,
    try: 'write something, he answers', for: ['message.*', 'whatsapp.write', 'whatsapp.react', 'customer.says'], next: ['deal.card', 'deal.board', 'day', 'paper.sign'] },
  { name: 'call', shows: 'the call, every word as it is spoken', at: '/phone', wide: 356, head: '[data-tour="phone.about"]', look: { '[data-tour="phone.about"]': 'display:none' /* it makes the window narrower in the middle of the talk */, '[data-tour="phone.lines"]': 'height:160px;min-height:160px;max-height:160px', '[data-tour="phone.lines"] .text-11': 'display:none' }, draw: () => <CallWindow className="!animate-none !rounded-none !border-0 !shadow-none" />, try: 'press End, or say something yourself', next: ['day', 'talk'] },
];
/** Somebody calls, or is called: that's what one sees, whoever started it. */
useCall.subscribe((s, was) => { if (s.call && s.call.id !== was.call?.id && useCanvas.getState().on && !useCanvas.getState().whole) void canvas.show('call').catch(() => undefined); });
