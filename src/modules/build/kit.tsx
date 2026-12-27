/** What can be put in: the parts with their names and what each starts with. */
import { AlignLeft, CalendarDays, ChevronsUpDown, Clock, Code2, FileText, Heading, HelpCircle, Image as ImageIcon, List, MapPin, Menu, Minus, MousePointerClick, PanelBottom, Percent, Share2, Shapes, ShoppingBag, Star, Text, Type, Video } from 'lucide-react';
import type { Bit, BitKind, MailLook, Row } from '@/data/bits';
import { newRow } from '@/data/bits';
import { newId } from '@/store/base';
import type { StoreState } from '@/store/useStore';
import { mail as writeMail } from '../office/write';

export const NAME: Record<BitKind, [string, typeof Type]> = { text: ['Text', Text], head: ['Headline', Heading], sub: ['Sub-Headline', Type], list: ['Bullet List', List], image: ['Image', ImageIcon], button: ['Button', MousePointerClick], line: ['Divider', Minus], space: ['Spacer', ChevronsUpDown], social: ['Social Icons', Share2], video: ['Video', Video], logo: ['Logo', Shapes], timer: ['Countdown Timer', Clock], product: ['Product', ShoppingBag], code: ['Custom Code', Code2], foot: ['Footer', PanelBottom], faq: ['FAQ', HelpCircle], progress: ['Progress Bar', Percent], form: ['Form', FileText], survey: ['Survey', AlignLeft], calendar: ['Calendar', CalendarDays], map: ['Map', MapPin], reviews: ['Reviews', Star], menu: ['Navigation Menu', Menu], part: ['Section', PanelBottom] };
export const label = (b: Bit, mail?: boolean) => (mail && (b.kind === 'head' || b.kind === 'sub') ? 'Text' : b.kind === 'text' && !mail ? 'Paragraph' : NAME[b.kind][0]);
export const MAIL_PARTS: BitKind[] = ['text', 'image', 'button', 'logo', 'line', 'space', 'social', 'video', 'product', 'timer', 'code', 'foot'];
export const PAGE_PARTS: [string, BitKind[]][] = [['Text', ['head', 'sub', 'text', 'list']], ['Media', ['image', 'video', 'logo']], ['Button and forms', ['button', 'form', 'survey', 'calendar']], ['Blocks', ['faq', 'reviews', 'product', 'timer', 'progress', 'map', 'menu', 'social', 'line', 'space', 'code']]];
export const FONTS = ['Inter', 'Arial', 'Georgia', 'Helvetica', 'Times New Roman', 'Trebuchet MS', 'Verdana'];

const bit = (kind: BitKind, x: Partial<Bit> = {}): Bit => ({ id: newId('bit'), kind, ...x });
/** What a new part starts with, out of this business. */
export function made(kind: BitKind, s: StoreState, mail?: boolean): Bit {
  const a = s.account, p = s.products.find((x) => x.kind === 'service') ?? s.products[0], low = (p?.name ?? a.trade).toLowerCase();
  switch (kind) {
    case 'text': return bit(kind, { text: mail ? 'Hi {first},\n\nwrite here what you want to say.' : `${a.name} in ${a.town}. You get the price in writing before anything starts, and an answer the same day.` });
    case 'head': return bit(kind, { text: `${p?.name ?? a.name} in ${a.town}` }); case 'sub': return bit(kind, { text: `Everything about ${low}, from people who do it every day` });
    case 'list': return bit(kind, { text: 'The price in writing first\nA text before we come\nAn answer the same day' }); case 'image': return bit(kind, { src: p?.name ?? a.trade }); case 'video': return bit(kind, { src: a.trade });
    case 'button': return bit(kind, { text: 'Pick a time', to: '/book', align: mail ? 'left' : 'center' }); case 'logo': return bit(kind, { align: 'center' }); case 'space': return bit(kind, { tall: 32 });
    case 'timer': return bit(kind, { of: s.timers[0]?.id }); case 'product': return bit(kind, { of: p?.id, to: '/book' }); case 'code': return bit(kind, { text: '<p style="text-align:center">Your own code</p>' });
    case 'faq': return bit(kind, { items: [{ q: 'When can you come?', a: 'Pick a time on this page, or call us. You get an answer the same day.' }, { q: 'What does it cost?', a: 'You get the price in writing before anything starts.' }, { q: 'Where do you work?', a: `In ${a.town} and all around it.` }] });
    case 'progress': return bit(kind, { text: 'Almost there: 60%', wide: 60 }); case 'form': return bit(kind, { of: s.forms[0]?.id }); case 'survey': return bit(kind, { of: s.surveys[0]?.id }); case 'calendar': return bit(kind, { of: s.calendars[0]?.id, text: 'Pick a time' });
    default: return bit(kind);
  }
}

/** The brand that holds now, for its letters: what he never touched stays as it is. */
export const lettersOf = (s: Pick<StoreState, 'brands'>): { text?: string; heads?: string } => { const b = s.brands.find((x) => x.main) ?? s.brands[0]; return { text: b && b.text !== 'Inter' ? b.text : undefined, heads: b && b.heads !== b.text ? b.heads : undefined }; };
export const mailLook = (s: StoreState): MailLook => { const v = (id: string, u: string) => String(s.prefs.find((p) => p.id === id)?.value ?? u), l = lettersOf(s); return { bg: '#f2f4f7', paper: '#ffffff', font: v('mail.font', l.text ?? 'Arial'), ...(l.heads ? { heads: l.heads } : {}), width: 600, round: 10, link: s.account.color }; };
/** Plain words made into parts: the logo, the words, a button, the line under it. */
export function rowsFrom(body: string, s: StoreState, o: { head?: string; picture?: string; button?: string; to?: string } = {}): Row[] {
  const size = Number(s.prefs.find((p) => p.id === 'mail.size')?.value ?? 15), text = body.trim(), cut = text.search(/\n\n(?=(thank|warm|best|kind|see you|your )\b|[^\n]{2,40}$)/i), up = cut > 0 ? text.slice(0, cut) : text, down = cut > 0 ? text.slice(cut).trim() : '';
  return [newRow(1, [bit('logo', { align: 'left' })], { pad: 14 }), ...(o.picture ? [newRow(1, [bit('image', { src: o.picture, to: o.to ?? '/book' })])] : []), newRow(1, [...(o.head ? [bit('head', { text: o.head })] : []), bit('text', { text: up, size }), bit('button', { text: o.button ?? 'Pick a time', to: o.to ?? '/book' }), ...(down ? [bit('text', { text: down, size })] : [])]), newRow(1, [bit('line'), bit('foot')])];
}
/** Whole emails to start from. */
export interface Ready { id: string; name: string; subject: string; rows: (s: StoreState) => Row[] }
const say = (idea: string, s: StoreState) => writeMail(idea, s.account, s.products), svc = (s: StoreState, i: number) => { const l = s.products.filter((p) => p.kind === 'service'); return (l[i % Math.max(1, l.length)] ?? s.products[0]); };
export const READY: Ready[] = [
  { id: 'welcome', name: 'Welcome new subscribers', subject: 'Welcome, {first}!', rows: (s) => [newRow(1, [bit('logo'), bit('head', { text: 'Welcome, {first}!', align: 'center' }), bit('text', { text: `It's good to have you with us. Here is what you can count on at {business}.`, align: 'center' })], { pad: 18 }), newRow(3, []), newRow(1, [bit('button', { text: 'Pick a time', to: '/book', align: 'center' }), bit('line'), bit('social'), bit('foot')])].map((r) => (r.cols.length === 3 ? { ...r, cols: ['The price in writing first', 'A text before we come', 'An answer the same day'].map((t, i) => [bit('image', { src: svc(s, i)?.name, high: 110 }), bit('text', { text: t, align: 'center', bold: true, size: 14 })]) } : r)) },
  { id: 'launch', name: 'Product launch', subject: 'New with us: something you asked for', rows: (s) => { const p = svc(s, 1); return [newRow(1, [bit('logo', { align: 'left' })], { pad: 14 }), newRow(1, [bit('image', { src: p?.name, high: 260, round: 0 })], { pad: 0 }), newRow(1, [bit('head', { text: `New: ${p?.name ?? 'something new'}` }), bit('text', { text: `Hi {first},\n\n${p?.about ?? 'you asked for it, and now it\'s here.'} You hear it first.` }), bit('button', { text: 'Take a look', to: '/book' })]), newRow(2, []), newRow(1, [bit('line'), bit('foot')])].map((r) => (r.cols.length === 2 ? { ...r, cols: [[bit('product', { of: svc(s, 2)?.id, to: '/book' })], [bit('product', { of: svc(s, 3)?.id, to: '/book' })]] } : r)); } },
  { id: 'news', name: 'Newsletter update', subject: 'What\'s new at {business}', rows: (s) => { const one = (i: number, side: boolean) => { const p = svc(s, i), pic = [bit('image', { src: p?.name, high: 150 })], words = [bit('text', { text: p?.name ?? 'News', bold: true, size: 18 }), bit('text', { text: p?.about ?? 'A few words about it.' }), bit('button', { text: 'Read more', to: '/sites/home', tall: 8, size: 14 })]; return { ...newRow(2), cols: side ? [pic, words] : [words, pic] }; }; return [newRow(1, [bit('logo'), bit('head', { text: 'What\'s new this month', align: 'center' })], { pad: 18 }), one(0, true), newRow(1, [bit('line')]), one(1, false), newRow(1, [bit('line'), bit('social'), bit('foot')])]; } },
  { id: 'offer', name: 'An offer with a clock', subject: '{first}, only until the clock runs out', rows: (s) => { const p = svc(s, 0); return [newRow(1, [bit('logo'), bit('head', { text: `15% off ${p?.name.toLowerCase() ?? 'this week'}`, align: 'center', size: 32 }), bit('timer', { of: s.timers[0]?.id }), bit('text', { text: 'Hi {first}, pick your time before the clock runs out and the price is yours.', align: 'center' }), bit('button', { text: 'Take the offer', to: '/book', align: 'center', size: 17, tall: 15 })], { pad: 22 }), newRow(1, [bit('image', { src: p?.name })]), newRow(1, [bit('line'), bit('foot')])]; } },
  { id: 'miss', name: 'We miss you', subject: '{first}, it\'s been a while', rows: (s) => rowsFrom(say('we haven\'t seen you in a while', s).body, s, { head: 'It\'s been a while', picture: s.account.trade }) },
  { id: 'review', name: 'Ask for a review', subject: 'How did we do, {first}?', rows: () => [newRow(1, [bit('logo'), bit('head', { text: 'How did we do?', align: 'center' }), bit('text', { text: 'Hi {first},\n\ntwo words from you help us a lot. It takes one minute.', align: 'center' }), bit('button', { text: 'Write a review', to: '/review', align: 'center' })], { pad: 22 }), newRow(1, [bit('line'), bit('foot')])] },
];
/** Blocks for an email that are ready to drop in. */
export const MAIL_BLOCKS: { name: string; row: (s: StoreState) => Row }[] = [
  { name: 'Picture and words', row: (s) => ({ ...newRow(2), cols: [[bit('image', { src: svc(s, 0)?.name, high: 160 })], [bit('text', { text: svc(s, 0)?.name ?? '', bold: true, size: 18 }), bit('text', { text: svc(s, 0)?.about ?? 'A few words.' }), bit('button', { text: 'Read more', to: '/book', tall: 8, size: 14 })]] }) },
  { name: 'Two products', row: (s) => ({ ...newRow(2), cols: [[bit('product', { of: svc(s, 0)?.id, to: '/book' })], [bit('product', { of: svc(s, 1)?.id, to: '/book' })]] }) },
  { name: 'What a customer said', row: (s) => { const r = s.reviews.find((x) => x.rating === 5); return newRow(1, [bit('text', { text: `"${r?.text ?? 'Very good work, and on time.'}"`, italic: true, align: 'center', size: 18 }), bit('text', { text: r?.author ?? '', align: 'center', bold: true })], { bg: '#f8fafc', pad: 18 }); } },
  { name: 'Signature', row: (s) => ({ ...newRow(2, [], { share: [1, 4], side: true }), cols: [[bit('logo', { text: '-', align: 'left', size: 52 })], [bit('text', { text: `${s.account.owner}\n{business}\n{business phone}`, size: 14 })]] }) },
];
