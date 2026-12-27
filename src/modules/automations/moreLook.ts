/** The picture and the color of each of the rest of the steps, by what they're about. */
import {
  AtSign, Award, BadgeCheck, Bot, BookOpen, Braces, CircleX, Clock, Building2, Calculator, CalendarCheck2, CalendarClock, ClipboardList, Copy, CreditCard, Eye, FileSpreadsheet, Flag, Gauge, GitMerge, Hash, Image, Languages, LayoutGrid, ListChecks, MailOpen, Megaphone, MessageCircle, MessageCircleOff, MessageSquareText, MousePointerClick, Package, PenLine, PhoneCall, PhoneOutgoing,
  Repeat, Search, Smartphone, Sparkles, Star, StickyNote, Tag as TagIcon, Target, Video, Trash2, Type, UserCog, UserMinus, UserPlus, Users, Voicemail, Webhook, Workflow as Flow, CornerUpLeft, Droplets, SquarePen, type LucideIcon,
} from 'lucide-react';
import { MORE } from '@/data/moreSteps';
import type { MoreStepKind, TriggerKind } from '@/types';

const BLUE = ['#eff4ff', '#155eef'], GREEN = ['#ebfbf1', '#067647'], LILAC = ['#f5f2ff', '#5925dc'], AMBER = ['#fffaeb', '#b54708'], GRAY = ['#f2f4f7', '#475467'];
const I: Record<MoreStepKind, [LucideIcon, string[]]> = {
  'contact.find': [Search, GRAY], field: [SquarePen, GRAY], unassign: [UserMinus, AMBER], dnd: [MessageCircleOff, GRAY], 'contact.copy': [Copy, GRAY], 'contact.delete': [Trash2, GRAY], follow: [Eye, AMBER], unfollow: [Eye, GRAY], 'chat.mark': [Star, AMBER], score: [Gauge, GRAY], merge: [GitMerge, GRAY], 'mail.check': [AtSign, GRAY],
  call: [PhoneCall, GREEN], voicemail: [Voicemail, BLUE], messenger: [MessageCircle, BLUE], instagram: [MessageCircle, LILAC], 'hand.text': [MessageSquareText, AMBER], 'hand.call': [PhoneOutgoing, AMBER], livechat: [MessageSquareText, BLUE], 'call.log': [ClipboardList, AMBER], bot: [Bot, LILAC], 'bot.book': [CalendarClock, LILAC], comment: [StickyNote, AMBER], rcs: [Smartphone, BLUE], 'wa.buttons': [MousePointerClick, GREEN], 'wa.file': [Image, GREEN], push: [Smartphone, LILAC],
  slack: [Hash, LILAC], webhook: [Webhook, GRAY], sheet: [FileSpreadsheet, GREEN], loop: [Repeat, LILAC], goal: [Flag, GREEN], goto: [CornerUpLeft, LILAC], value: [Braces, GRAY], format: [Type, GRAY], math: [Calculator, GRAY], 'start.date': [CalendarClock, LILAC], 'flow.add': [Flow, BLUE], 'flow.out': [Flow, GRAY], drip: [Droplets, LILAC], code: [Braces, GRAY],
  agent: [Sparkles, LILAC], 'ai.write': [PenLine, LILAC], 'ai.sum': [ClipboardList, LILAC], 'ai.wants': [Target, LILAC], 'ai.translate': [Languages, LILAC], 'ai.extract': [SquarePen, LILAC], 'ai.look': [Eye, LILAC], 'ai.picture': [Image, LILAC],
  'appointment.status': [CalendarCheck2, BLUE], 'appointment.note': [StickyNote, AMBER], 'deal.find': [Search, BLUE], 'deal.remove': [Trash2, GRAY], 'deal.owner': [UserCog, AMBER], charge: [CreditCard, GREEN], 'invoice.every': [Repeat, BLUE], stock: [Package, GRAY], ads: [Megaphone, AMBER], audit: [LayoutGrid, AMBER], partner: [UserPlus, AMBER],
  course: [BookOpen, BLUE], 'course.off': [BookOpen, GRAY], certificate: [Award, AMBER], portal: [BadgeCheck, BLUE], group: [Users, BLUE], 'group.off': [Users, GRAY], points: [Star, AMBER], company: [Building2, GRAY],
  'ivr.say': [Megaphone, BLUE], 'ivr.ask': [Hash, LILAC], 'ivr.ring': [PhoneCall, GREEN], 'ivr.mail': [Voicemail, BLUE], 'ivr.end': [CircleX, GRAY],
};
export const MORE_LOOK = Object.fromEntries(MORE.map((x) => [x.kind, { icon: I[x.kind][0], color: I[x.kind][1], about: x.about }])) as Record<MoreStepKind, { icon: LucideIcon; color: string[]; about: string }>;
/** The same for the map of what runs side by side. */
export const MORE_ICON = Object.fromEntries(MORE.map((x) => [x.kind, [I[x.kind][0], ...I[x.kind][1]]])) as Record<MoreStepKind, [LucideIcon, string, string]>;

const T: [RegExp, LucideIcon][] = [[/^contact\.dnd/, MessageCircleOff], [/^contact/, SquarePen], [/^tag/, TagIcon], [/^note/, StickyNote], [/^score/, Gauge], [/^task/, ListChecks], [/^(webhook|custom|track)/, Webhook], [/^clock/, Clock], [/^(call|transcript|ivr)/, PhoneCall], [/^email/, MailOpen], [/^ai/, Bot], [/^(survey|quiz|order\.form)/, ClipboardList], [/^link\.clicked/, MousePointerClick], [/^(lead|ad\.|prospect)/, Megaphone], [/^(video)/, Video], [/^(number|text)/, MessageCircleOff], [/^page/, Eye], [/^message/, MessageSquareText], [/^booking/, CalendarClock], [/^deal/, Target], [/^estimate/, CircleX], [/^partner/, UserPlus], [/^(course|lesson)/, BookOpen], [/^(subscription)/, Repeat], [/^(refund|coupon)/, CreditCard], [/^(order|product|cart)/, Package], [/^(post|group|event)/, Users], [/^certificate/, Award], [/^portal/, BadgeCheck], [/^link/, GitMerge], [/^(chat|ticket)/, Clock], [/^loyalty/, Star], [/^sheet/, FileSpreadsheet], [/^slack/, Hash]];
/** The picture of one of the rest of the starts. */
export const startIcon = (k: TriggerKind): LucideIcon | undefined => T.find(([re]) => re.test(k))?.[1];
