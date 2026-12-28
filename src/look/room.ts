/**
 * WHERE EVERYTHING STANDS, in units (1080 = the whole width of the glass). Two pictures and no third: nobody is there (the aisle), and somebody is. In the second one nothing ever moves any more: on top the logo and the code, under it Kleegr,
 * under that the big face, and beside it the card with what it knows about him, the button and the field. The card never touches the top. A glass that's wider than high has the same things in one column at its left.
 */
import { bigger, place, type Desk, type Glass } from '@/frame/parts';
import { keys } from '@/versions/quiet/room';
import { isSmall } from '@/agents/small';
import { slim } from './slim';

export interface Box { x: number; y: number; w: number; h: number }
export interface Room { /** Where Kleegr ends. */ foot: number; face: { x: number; y: number; r: number }; card: Box; /** The answer in writing: only for who writes. */ says: Box; talk: Box; write: Box; /** The size of the letters in the button. */ font: number; /** Nobody's there: the big words. */ words: Box }
/** Nobody's there. / He writes: the answers have their place. */
export const now = { aisle: true, writes: false, /** The last page: the code needs the room, so the answer in writing stands where the card stood. */ signs: false };
export const SIDE = 640, WIDE_AISLE = 1080, HEAD = 172, SIGN = 38;
const TOP = (phone: boolean) => (phone ? 150 : 172), box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });

function aisle(H: number, phone: boolean, side: boolean): Room {
  const tall = H >= 1900 && !phone, end = side ? H - 40 : tall ? 1800 : H - (phone ? 60 : 30), high = phone ? 190 : side ? 128 : 144, top = (side ? HEAD : TOP(phone)) + (phone ? 26 : 14), r = phone ? 250 : side ? Math.min(168, (H - 172 - 760) / 2 + 60) : tall ? 214 : 150;
  const write = phone ? box(36, end - 156, 1008, 156) : box(36 + 626, end - high, 382, high), talk = phone ? box(36, write.y - 20 - high, 1008, high) : box(36, end - high, 610, high), words = box(36, top + 2 * r + (phone ? 44 : 22), 1008, phone ? 530 : 470);
  return { foot: side ? H : talk.y - (phone ? 70 : 52), face: { x: 540, y: top + r, r }, card: box(36, talk.y, 1008, 0), says: box(36, talk.y, 1008, 0), talk, write, font: phone ? 78 : 56, words };
}
export function roomOf(H: number, phone: boolean, side: boolean): Room {
  if (now.aisle) return aisle(H, phone, side); const words = box(0, 0, 0, 0), up = keys.up && keys.below ? keys.up : 0;
  if (side) { const x = 30, w = SIDE - 60, end = H - 40, write = box(x, end - 104, w, 104), talk = box(x, write.y - 14 - 116, w, 116), reads = now.writes && !now.signs, cardHigh = reads ? 264 : 316 /* he reads: the answer gets the room, the card says the same in less */, card = box(x, talk.y - 16 - cardHigh, w, cardHigh), high = reads ? 250 : 0, says = now.writes && now.signs ? card : box(x, card.y - high - (high ? 8 : 0), w, high), room = (high ? says.y : card.y) - HEAD, r = Math.min(room / 2 - 22, 206); return { foot: keys.up ? H - keys.up - 12 : H, face: { x: SIDE / 2, y: HEAD + room / 2, r }, card, says, talk, write, font: 42, words }; }
  const tall = H >= 1900 && !phone, [cardHigh, talkHigh, writeHigh, gap, saysHigh, font] = phone ? [470, 184, 152, 20, 300, 60] : tall ? [356, 134, 112, 16, 196, 48] : [280, 120, 104, 14, 180, 44], end = tall ? 1806 : H - (phone ? 56 : 24);
  /* he writes: the field stands on the keyboard, the answer over it, and Kleegr whole over that */
  if (up) { const e = H - up - 16, write = box(phone ? 32 : 270, e - writeHigh, phone ? 1016 : 780, writeHigh), h = now.writes ? saysHigh : 0, says = box(phone ? 36 : 282, write.y - gap - h, phone ? 1008 : 762, h), r = phone ? 0 : 100, top = phone ? (h ? says.y : write.y) : Math.min(h ? says.y : 1e9, e - 200); return { foot: top - 16, face: { x: 142, y: e - 100, r }, card: box(0, 0, 0, 0), says, talk: box(0, H, 0, 0), write, font, words }; }
  const write_ = end - writeHigh, talk_ = write_ - gap - talkHigh, card_ = talk_ - gap - cardHigh, all = end - card_, r = Math.min(all / 2 - 6, phone ? 192 : tall ? 198 : 176), left = 30 + 2 * r + (phone ? 40 : 46), w = 1046 - left, h = now.writes && !now.signs ? saysHigh : 0, card = box(left, card_, w, cardHigh);
  return { foot: keys.up ? H - keys.up - 12 /* he writes into a field of Kleegr: it stands whole over the keys */ : card_ - (phone ? 26 : 24) - (h ? h + 10 : 0), face: { x: 38 + r, y: card_ + all / 2, r }, card, says: now.writes && now.signs ? card : box(36, card_ - 14 - h, 1008, h), talk: box(left, talk_, w, talkHigh), write: box(left, write_, w, writeHigh), font, words };
}
/** Everything in Kleegr is bigger than on a computer: fewer things, larger ones. Never a close-up: it's the whole page, made for this width. */
bigger.by = () => (isSmall() ? 1.5 : 1.25);
export const desk = ({ H, top, phone, wide, full = 1080 }: Glass): Desk => {
  const side = !!wide, r = roomOf(H, phone, side), a = now.aisle; slim.is(phone);
  if (side) { const C = a ? WIDE_AISLE : SIDE, w = full - C, h = (keys.up ? H - keys.up - 12 : H) - SIGN; return a ? { x: C, y: 60, w: w - 48, h: H - 120, W: Math.round(Math.max(760, Math.min(1080, (w - 48) / 1.5))) } : { x: C, y: SIGN, w, h, W: Math.round(Math.max(800, Math.min(1040, w / (isSmall() ? 1.85 : 1.6)))) }; }
  if (a) { const y = r.words.y + r.words.h; return { x: 36, y, w: 1008, h: Math.max(260, r.foot - y), W: phone ? 620 : 940 }; }
  return { x: 0, y: top, w: 1080, h: Math.max(300, r.foot - top), W: phone ? 540 : isSmall() ? 860 : 1000 };
};
/** Something about the two pictures changed: everything takes its place. */
export const settle = (): void => { place(); dispatchEvent(new Event('resize')); };
