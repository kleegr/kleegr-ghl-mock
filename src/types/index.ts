// The shapes of everything in the demo. All of it is made up; dates are ISO and always relative to today.

import type { OfficeData } from '@/data/office';
import type { SettingsData } from '@/data/settings';

export type ID = string;

export interface User {
  id: ID;
  name: string;
  email: string;
  avatarColor: string;
  role: 'admin' | 'user';
  phone?: string;
  isCurrentUser?: boolean;
  /** Foundation fields for the upcoming Staff settings workstream (optional). */
  title?: string;
  status?: 'active' | 'invited' | 'disabled';
  /** Goes out to customers: stands on the field schedule. */
  field?: boolean;
  /** Which services this person does (none = all). */
  serviceIds?: ID[];
  /** Where the day starts, on the drawn map (0 to 100). */
  home?: Spot;
  /** Where it ends, when that's another place. */
  ends?: Spot;
  /** The most visits he gets in a day, a week or a month. */
  limit?: { n: number; per: 'day' | 'week' | 'month' };
  /** His picture: one out of Media Storage, or a small one that was put in. */
  photo?: string;
  /** Off that day: "2026-12-31". */
  daysOff?: string[];
  /** Closed in the middle of a working day, by the day of the week: lunch, or a morning and an evening. */
  breaks?: Record<string, [number, number][]>;
  /** Other hours on one single day ('2026-12-29'), whatever the week says. */
  dayHours?: Record<string, [number, number][]>;
  /** When this one works. None = like the business. */
  hours?: Hours;
  /** What this person may open. None = everything. */
  sees?: 'all' | 'own' | 'no-money';
}

/** A place on the demo's own drawn map, 0 to 100 both ways. */
export interface Spot { x: number; y: number }

export interface Company {
  id: ID;
  name: string;
  industry?: string;
  website?: string;
  phone?: string;
  email?: string;
  street?: string;
  town?: string;
  state?: string;
  zip?: string;
  country?: string;
  /** Their web address, when it isn't the one of the website or the email. */
  domain?: string;
  /** Who put it in: somebody of the team, a file, or Kleegr by itself. */
  createdBy?: string;
  /** What they do, in a line. */
  about?: string;
  contactIds: ID[];
  createdAt: string;
  updatedAt?: string;
}

export interface Contact {
  id: ID;
  /** A card on file that the office put there, or took off. Nothing said: he has one once he paid by card. */
  card?: 'kept' | 'none';
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyId?: ID;
  tags: string[];
  source: string;
  ownerId: ID;
  dnd: boolean;
  /** How he wants to be reached: "only by phone". */ reach?: string;
  createdAt: string;
  lastActivityAt: string;
  customFields: Record<string, string | number | boolean>;
  street?: string;
  town?: string;
  zip?: string;
  spot?: Spot;
  notes?: Note[];
}

/** An inner note: the customer never sees it. */
export interface Note { id: ID; body: string; at: string; by?: ID; /** When its words were changed. */ edited?: string }

export type Channel =
  | 'sms'
  | 'email'
  | 'webchat'
  | 'facebook'
  | 'instagram'
  | 'whatsapp'
  | 'telegram'
  | 'call';

export interface Message {
  id: ID;
  conversationId: ID;
  direction: 'inbound' | 'outbound';
  channel: Channel;
  /** Subject is present for email messages and omitted for chat-style channels. */
  subject?: string;
  /** Demo attachment names and optional email recipients; no files are uploaded. */
  attachments?: string[];
  cc?: string[];
  bcc?: string[];
  body: string;
  createdAt: string;
  status?: 'sent' | 'delivered' | 'read' | 'failed';
  /** Who of the team wrote it. */
  by?: ID;
  /** It went out by itself: the name of the automation or of the AI agent. */
  auto?: string;
  /** Written by the AI, waiting for a person to send it. */
  draft?: boolean;
  /** A suggested answer that gives him this hour: sent, it stands on the calendar. */
  takes?: number; /** What stands on the calendar then. */ takesAs?: string;
  /** A picture of his new card or insurance paper: what it is, where it stands in the lists, the date it had and the new one. done = the new date is in. */
  paper?: { thing: string; name: string; list: ID; row: ID; field: ID; was: string; until: string; done?: 'in' };
  /** A line about something that happened, not a message. */
  event?: 'appointment' | 'invoice' | 'estimate' | 'document' | 'deal' | 'job' | 'review' | 'ticket' | 'form';
  /** What the line or the button belongs to. */
  ref?: { kind: FocusKind; id: ID };
  /** A voice note, in seconds. */
  voice?: number;
  replyTo?: ID;
  callId?: ID;
  /** Passed on from another chat. */
  forwarded?: boolean;
  /** In a group: who wrote it. */
  from?: string;
  /** A rule wrote it: in whose name, and from which number or address. */
  as?: { name: string; at: string };
  /** WhatsApp: a small face under it, and who put it there: 'me', a customer's id, or a name in a group. */
  reactions?: { emoji: string; by: string }[];
  /** WhatsApp: kept with a star, pinned on top of the chat, changed after it was sent, taken back, tagged by the team. */
  starred?: boolean;
  pinned?: boolean;
  edited?: boolean;
  deleted?: boolean;
  tags?: string[];
  /** The WhatsApp Status this answers. */
  status_?: ID;
  /** Written under a post, on Instagram or Facebook (channels/under.ts). */
  comment_?: { post: ID; id: ID };
}

export interface Conversation {
  id: ID;
  contactId: ID;
  channel: Channel;
  unread: boolean;
  starred?: boolean;
  lastMessageAt: string;
  assignedTo?: ID;
  messageIds: ID[];
  /** Only a person answers here, not the AI. */
  aiOff?: boolean;
  /** A WhatsApp group: its name and who's in it. */
  group?: { name: string; members: string[]; about?: string };
  /** Only in the WhatsApp app: on top, silent, put away, among the favorites. */
  pinned?: boolean;
  muted?: boolean;
  archived?: boolean;
  favorite?: boolean;
}

/** One line in the chat with his own assistant on WhatsApp. It stands apart from the customers' chats. */
export interface WaNote {
  id: ID; me: boolean; at: string; body: string;
  /** A voice note, in seconds, and how loud it was along the way (0 to 1). */
  voice?: number; wave?: number[];
  /** What it did or wants to do, and where that stands. */
  deed?: Deed; state?: 'waiting' | 'done' | 'dropped'; go?: Go;
  /** The bill, the task or the hour it made: a small picture of it hangs under the words. */
  shows?: { kind: Deed['kind'] | 'list' | 'status' | 'group'; ids: ID[]; at?: string };
  /** The words of a Status that waits for his yes. */
  post?: string;
  picks?: string[]; read?: boolean;
}

export interface Stage {
  id: ID;
  name: string;
  order: number;
  /** Its own color, when he picked one. */
  color?: string;
}
export interface Pipeline {
  id: ID;
  name: string;
  stages: Stage[];
  /** How the colors of its steps show on the board: a dot before the name, or the whole step tinted. */
  paint?: 'dot' | 'tint';
}

export type OpportunityStatus = 'open' | 'won' | 'lost' | 'abandoned';

/**
 * Per-opportunity activity tallies. These drive the little icon badges on the
 * kanban card (calls / sms / emails / notes / tasks / appointments), so they
 * are real numbers on the record rather than a cosmetic hash.
 */
export interface OpportunityActivity {
  calls: number;
  sms: number;
  emails: number;
  notes: number;
  tasks: number;
  appointments: number;
}

export interface Opportunity {
  id: ID;
  name: string;
  contactId: ID;
  /** Denormalized business/company name shown on the card (GHL “Business Name”). */
  businessName?: string;
  pipelineId: ID;
  stageId: ID;
  monetaryValue: number;
  status: OpportunityStatus;
  /** Lost: why, in a few words. */
  lostWhy?: string;
  ownerId: ID;
  /** User ids following the deal. */
  followers: ID[];
  source?: string;
  tags: string[];
  /** Real activity counts, surfaced on the card and used by the detail drawer. */
  activity: OpportunityActivity;
  /** Most recent touch (call/sms/email/note/etc). */
  lastActivityAt: string;
  /** When the next follow-up is due (set for the follow-up / appointment stages). */
  nextFollowUpAt?: string;
  /** The day he expects a yes. '' = taken off by hand. Read it with closeOf (store/closes.ts). */
  closeAt?: string;
  /** How often that day was moved further away. */
  pushed?: number;
  /** Who created the record — a user name or an automation label like “Workflow”. */
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  /** When it came to the step it stands at now. None = nothing changed on it since `updatedAt`. */
  stepAt?: string;
  /** Marked by hand: this one can't wait. */
  urgent?: boolean;
  customFields?: Record<string, string | number | boolean>;
}

/** One person, a team in turn, everybody together, a class with places, or services with several workers. */
export type CalendarKind = 'one' | 'turn' | 'together' | 'class' | 'service';
/** What a customer pays while he books. */
export interface CalendarPay {
  part: 'deposit' | 'full';
  /** The whole price. 0 = the one of the service, or it isn't known yet. */
  price: number;
  /** With a deposit: how much of it, in dollars or as a part of the price. */
  deposit: number;
  of: '$' | '%';
}
export interface Calendar {
  id: ID;
  name: string;
  color: string;
  /** None = the usual one: his own when one person is on it, otherwise the team in turn. */
  kind?: CalendarKind;
  minutes?: number;
  /** Who takes it. None = everybody in the office. */
  userIds?: ID[];
  /** A class: how many places, on which days, and the minute of the day it starts. */
  seats?: number;
  days?: number[];
  starts?: number;
  /** Single dates of a class: one more, at its own hour, or none that day. */
  dates?: { day: string; off?: boolean; at?: number }[];
  /** A calendar of services: which ones. None = all of them. */
  serviceIds?: ID[];
  pay?: CalendarPay;
  /** Stands on the booking page by itself. */
  online?: boolean;
  /** Switched off: nobody can book it. */
  off?: boolean;
  group?: string;
  about?: string;
  /** On its own page: the end of its address, a picture on top, what has to be ticked, the words on the button. */
  slug?: string; photo?: string; consent?: string; button?: string;
  /** The form its questions were taken from. */
  formId?: ID;
  /** When it can be booked: its own hours (none = the ones of the business), minutes kept free after each one, how many minutes before at the latest, the most in a day. */
  hours?: Hours;
  gap?: number;
  notice?: number;
  most?: number;
  /** So many at the same hour: the tables of a restaurant, the chairs of a shop. None = one for each person on it. */
  together?: number;
  /** Kept free before each one. */
  gapBefore?: number;
  /** Minutes between two starts on its page. */
  step?: number;
  /** So many days ahead it can be booked. */
  ahead?: number;
  /** Look Busy: so many percent of the open hours aren't shown to customers. */
  lookBusy?: number;
  /** Round robin: whoever has the fewest, or the higher rank first (3 high, 2 medium, 1 low). */
  turn?: 'even' | 'rank';
  ranks?: Record<ID, 1 | 2 | 3>;
  /** Where it happens: one of the meeting places by its id, or 'ask' = the customer says it. */
  place?: ID;
  /** What stands on the calendar: "{service} with {name}". */
  titled?: string;
  /** false = what's booked online waits until somebody confirms it. */
  sure?: boolean;
  /** Its own questions on the booking page. */
  asks?: { id: ID; label: string; must?: boolean; long?: boolean; options?: string[] }[];
  /** After booking. */
  thanks?: string;
  /** What the customer may do himself, until so many minutes before. */
  change?: { move: boolean; cancel: boolean; until: number };
  /** The customer may take it every day, week or month, up to so many. */
  again?: { unit: 'day' | 'week' | 'month'; most: number };
  notes?: CalendarNote[];
  updatedAt?: string;
}
/** A word that goes out by itself about the appointments of a calendar. `team`: the bell rings for whoever takes it. */
export interface CalendarNote { id: ID; kind: 'booked' | 'moved' | 'cancelled' | 'reminder' | 'after'; on: boolean; by: 'sms' | 'email' | 'whatsapp'; words: string; minutes?: number; team?: boolean }
export interface Appointment {
  id: ID;
  calendarId: ID;
  contactId: ID;
  title: string;
  startTime: string;
  endTime: string;
  status: 'unconfirmed' | 'confirmed' | 'showed' | 'no_show' | 'cancelled';
  /** His own word for that status (Calendar Settings > Preferences). */
  label?: ID;
  location?: string;
  notes?: string;
  /** Who takes it. */
  userId?: ID;
  /** Who else of the team is there. */
  withIds?: ID[];
  serviceId?: ID;
  /** Paid while booking: the invoice, and what's left to pay when he comes. */
  invoiceId?: ID;
  left?: number;
  /** The customer picked it himself on the booking page. */
  online?: boolean;
  /** The box he ticked there, with its words. */
  agreed?: { words: string; at: string };
  /** When it stood before, each time it was moved, the newest last. */
  moved?: { from: string; at: string }[];
  /** The rooms and the equipment it has. */
  roomIds?: ID[];
  /** One of several that repeat. */
  series?: { id: ID; no: number; of: number; words: string };
  /** Why it was cancelled, in the customer's words. */
  why?: string;
  /** Which of the calendar's words went out already. */
  told?: ID[];
  /** A closed hour, not a customer. */
  blocked?: boolean;
  createdAt?: string;
}

/* ── automations ─────────────────────────────────────────────────────── */
export type TriggerKind =
  | 'contact.created' | 'tag.added' | 'message.in' | 'call.missed' | 'form.submitted'
  | 'appointment.booked' | 'appointment.before' | 'appointment.noshow' | 'appointment.done' | 'appointment.cancelled'
  | 'deal.created' | 'deal.stage' | 'deal.won' | 'deal.lost' | 'deal.still'
  | 'invoice.sent' | 'invoice.paid' | 'invoice.overdue' | 'estimate.sent' | 'estimate.accepted' | 'document.signed'
  | 'review.received' | 'list.date' | 'birthday'
  | 'request.created' | 'job.status' | 'visit.scheduled' | 'visit.status' | 'ticket.created' | MoreTriggerKind;
/** The rest of what the real one can start from. What each one is called and says: src/data/starts.ts, what sets it off: src/store/starts.ts. */
export type MoreTriggerKind =
  | 'contact.changed' | 'contact.dnd' | 'tag.removed' | 'note.added' | 'note.changed' | 'score' | 'task.added' | 'task.done' | 'task.due'
  | 'webhook.in' | 'clock' | 'call.done' | 'email.opened' | 'ai.asks' | 'custom' | 'survey.done' | 'quiz.done' | 'link.clicked' | 'lead.ad' | 'ad.chat' | 'video.watched' | 'number.bad' | 'text.failed' | 'page.seen' | 'track' | 'prospect' | 'message.out' | 'video.review'
  | 'booking.service' | 'booking.rental' | 'deal.changed' | 'estimate.declined'
  | 'partner.added' | 'partner.sale' | 'partner.campaign' | 'partner.lead'
  | 'course.joined' | 'course.started' | 'course.done' | 'lesson.started' | 'lesson.done' | 'course.access' | 'course.off'
  | 'order.paid' | 'order.form' | 'subscription' | 'refund' | 'coupon.used' | 'coupon.over' | 'order.sent' | 'product.review' | 'cart.left' | 'cart.added' | 'product.seen'
  | 'list.changed' | 'ivr' | 'post.comment' | 'group.joined' | 'group.left' | 'group.post' | 'group.comment' | 'group.asks' | 'event.joined' | 'certificate' | 'link.made'
  | 'portal.login' | 'portal.file' | 'portal.signup' | 'portal.role' | 'transcript' | 'chat.waits' | 'ticket.changed' | 'ticket.late' | 'ticket.wrote' | 'loyalty' | 'sheet' | 'slack';

export interface Trigger {
  id: ID;
  kind: TriggerKind;
  /** The owner's own words for it. */
  label: string;
  /** The name he gave it. */
  name?: string;
  /** Narrows it: a stage, a tag, a status, a form, a list. */
  only?: string;
  /** For "before" and "late": how many minutes. */
  minutes?: number;
  /** For "wrote": only when one of these stands in it, commas between: "can't, sick, not coming". */
  says?: string;
  /** Only somebody new: nothing of his stands on the board yet. */
  fresh?: boolean;
  /** Only while the office is closed: "when a customer writes at night". */
  closed?: boolean;
  /** "Add filters": all of these have to be so (`any`: one of them). */
  filters?: Cond[];
  any?: boolean;
  /** "Scheduler": which customers it runs for on that day, "Everybody", "Tag: VIP". None = once, for the team. */
  who?: string;
}

export type StepKind =
  | 'sms' | 'email' | 'whatsapp' | 'notify' | 'review' | 'wait' | 'wait.reply' | 'if' | 'tag' | 'untag' | 'note'
  | 'task' | 'assign' | 'deal.add' | 'deal.move' | 'book' | 'invoice' | 'estimate' | 'document' | 'ai' | 'ticket' | 'stop'
  | 'appointment' | 'crowd' | 'list' | 'draft' | MoreStepKind;
/** The rest of the steps of the real one. What each one is called: src/data/moreSteps.ts, what it does: src/store/moreActs.ts. */
export type MoreStepKind =
  | 'contact.find' | 'field' | 'unassign' | 'dnd' | 'contact.copy' | 'contact.delete' | 'follow' | 'unfollow' | 'chat.mark' | 'score' | 'merge' | 'mail.check'
  | 'call' | 'voicemail' | 'messenger' | 'instagram' | 'hand.text' | 'hand.call' | 'livechat' | 'call.log' | 'bot' | 'bot.book' | 'comment' | 'rcs' | 'wa.buttons' | 'wa.file' | 'push'
  | 'slack' | 'webhook' | 'sheet' | 'loop' | 'goal' | 'goto' | 'value' | 'format' | 'math' | 'start.date' | 'flow.add' | 'flow.out' | 'drip' | 'code'
  | 'agent' | 'ai.write' | 'ai.sum' | 'ai.wants' | 'ai.translate' | 'ai.extract' | 'ai.look' | 'ai.picture'
  | 'appointment.status' | 'appointment.note' | 'deal.find' | 'deal.remove' | 'deal.owner' | 'charge' | 'invoice.every' | 'stock'
  | 'ads' | 'audit' | 'partner' | 'course' | 'course.off' | 'certificate' | 'portal' | 'group' | 'group.off' | 'points' | 'company'
  | /** On the phone, while somebody is on the line: what he hears, what he presses, whose phone rings. */ 'ivr.say' | 'ivr.ask' | 'ivr.ring' | 'ivr.mail' | 'ivr.end';

/** One thing that's so or not: of an If / else, a filter on a start, or what a wait waits for. */
export interface Cond { /** With `day`: only the first (2: the second) one of the month, 5 = the last. */ nth?: number; of: 'answered' | /** He ordered again since this began. */ 'again' | 'tag' | 'paid' | 'says' | 'source' | 'custom' | /** Every second one: "Split", "A/B test". */ 'half' | /** The AI looks at his last words and decides: value = the question. */ 'ai' | /** "<4", ">=4": the review he left since this began. */ 'stars' | /** ">500": the bill, the price or the deal it's about. */ 'amount' | 'booked' | 'signed' | 'closed' | 'new' | /** The ticket is solved, the job is done. */ 'done' | /** One of us wrote back to him. */ 'us' | /** Where he lives. */ 'town' | /** What he wants: his card, his note, his words. */ 'about' | /** What stands in one field of his card: `field` and `op`. */ 'field' | /** Where his opportunity stands. */ 'stage' | 'deal' | 'owner' | 'appointment' | 'calendar' | /** "Tuesday", or several: "Tuesday, Thursday". */ 'day' | /** What time it is: ">17:00", "<9:00", "12:00-13:00". */ 'time' | /** "December", "July, August". */ 'month' | /** What the caller pressed on the phone. */ 'pressed' | 'link' | 'opened' | /** Which start brought him in. */ 'start'; value?: string; not?: boolean; field?: string; op?: 'is' | 'not' | 'has' | 'hasnt' | 'empty' | 'filled' | 'more' | 'less'; /** "Split": how much of what's left goes this way, 0 to 1. */ share?: number }

export interface Step {
  id: ID;
  kind: StepKind;
  label: string;
  /** "Action name": what he calls this box himself. */
  name?: string;
  /** The words that go out, the tag, the task. {first} {business} {service} {when} {amount} are filled in. */
  text?: string;
  minutes?: number;
  /** "Wait": until so long before the appointment, instead of so long from now. */
  before?: boolean;
  /** For "if": answered, a tag, paid, a word in the last message, family. On a wait: it waits until this is so. */
  test?: Cond;
  /** The conditions after the first one, all of them or (`any`) one of them. */
  tests?: Cond[];
  any?: boolean;
  /** "If / else" with more than one branch: the name of this one, and of the one for everybody else. The next branch is an if by itself, alone in `no`, with `elseIf`. */
  way?: string;
  other?: string;
  elseIf?: boolean;
  /** "Wait": until this day and hour ("2026-12-30T09:00"), or so long after the appointment. */
  until?: string;
  after?: boolean;
  /** It only goes on inside these hours. */
  window?: Hours;
  /** "Goal": who gets here without it goes on, stops, or waits until it happens. `only`: which tag, which link. */
  miss?: 'on' | 'end' | 'wait';
  only?: string;
  /** An email's subject, what stands on top of a word to the team. */
  subject?: string;
  /** Goes along: names of files. */
  files?: string[];
  yes?: Step[];
  no?: Step[];
  /** Paused: it stands there, the run goes past it. */
  off?: boolean;
  /** "Notes" on a box: a word for the team, nobody else sees it. */
  remark?: string;
  userId?: ID;
  /** "Assign to user": these, one after the other. */
  userIds?: ID[];
  /** Whom it goes to, when that isn't the customer himself: "Tag: free", "Workers: Free = Yes", "Orders: Client". */
  who?: string;
  max?: number;
  /** "Send an invoice": a new one, for a share of the price: "Deposit, 30%". "Send a paper to sign": a new one with this name. */
  what?: string;
  /** What stands on that new paper. */
  body?: string;
  /** "Change a list": which one, and field by field: "+1", "-1", "=Open", "-{last}" takes a name out, "+{last}" puts one in. */
  list?: string;
  set?: Record<string, string>;
  /** A new line in that list instead of a change on his line. "today" is the day it runs. */
  add?: boolean;
  /** "Ask several": what happens with the one who's taken, and what the others hear. */
  then?: Step[];
  others?: string;
}

/** To watch it: who does it, what he writes or fills in, what he answers later. All of it made up. */
export interface Show { who?: string; words?: string; channel?: Channel; answers?: string[]; amount?: number; stars?: number; review?: string; /** Which day and hour it is when it starts: "Monday 6:10 AM". */ at?: string; /** What stands on its button: "A worker can't come". */ label?: string; /** The owner says what it costs, and the paper goes out: the sums he can press. */ price?: number[]; /** Which small screens stand beside it, when the steps alone don't say it. */ tiles?: string[]; /** What the headline says after his name: "can't come today". */ now?: string }

/** Several asked the same thing at once: "Who can come Monday at 7?" One gets it. */
export interface Crowd { id: ID; runId: ID; /** The automation that asked. */ by?: string; stepId: ID; contactId: ID; text: string; at: string; asked: ID[]; taken?: ID; takenAt?: string; rowRef?: { listId: ID; rowId: ID }; then?: Step[]; others?: string }

/** One customer going through one automation. */
export interface Run {
  id: ID;
  workflowId: ID;
  contactId: ID;
  startedAt: string;
  endedAt?: string;
  /** Why it ended early. */
  ended?: string;
  /** What's still to do, first one first. */
  left: Step[];
  /** When the next one is due. */
  at: number;
  /** Stops here until the customer answers or the time is up. */
  waitsForReply?: boolean;
  /** id = the step, ref = the record it made or changed. */
  log: { at: string; step: string; did: string; id?: ID; ref?: { kind: FocusKind; id: ID }; /** What a condition found: "Tags: VIP". */ why?: string }[];
  /** What brought him in: the name of the start, "Added by hand", "Test". */
  from?: string;
  /** Stands at this step until something is so, or the time is up. */
  waitsAt?: ID;
  ref?: { kind: FocusKind; id: ID };
  /** Which line of a list it's about, by list: also when he no longer stands on it. */
  rows?: Record<ID, ID>;
  vars?: Record<string, string>;
  /** A try by hand: no waiting and no quiet times. */
  rush?: boolean;
}

export interface Workflow {
  id: ID;
  name: string;
  status: 'published' | 'draft';
  /** Lifetime "Total Enrolled" count shown in the list/overview. */
  enrolled: number;
  trigger: string;
  /** Plain-language "what this workflow does" note shown in the list + builder. */
  explanation?: string;
  /** Optional demo display metadata (all cosmetic, never persisted). */
  category?: string;
  /** Contacts currently moving through the workflow ("Active Enrolled" column). */
  activeEnrolled?: number;
  /** Pre-formatted display timestamps; fall back to derived values when absent. */
  lastUpdatedAt?: string;
  createdAt?: string;
  /** Flags a published workflow that has a recent execution error to review. */
  needsReview?: boolean;
  /** Short last-error string surfaced in the Needs Review tab + Overview. */
  lastError?: string;
  triggers?: Trigger[];
  steps?: Step[];
  /** Stops when the customer answers. */
  stopOnReply?: boolean;
  /** The hours go by each customer's own clock, not by ours. */ zone?: 'contact';
  /** "Allow re-entry" switched off: everybody goes through only once. */
  once?: boolean;
  /** "Allow multiple opportunities" switched off: somebody with two deals comes in with the first one only. */
  oneDeal?: boolean;
  /** Whose name and address stand on what goes out. None = the business. */
  sender?: { name?: string; email?: string; number?: string };
  /** "Mark as read": what it writes itself doesn't leave the chat unread. */
  read?: boolean;
  /** Texts only go out inside these hours; what comes up in between goes out when it opens again. None = at any hour. */
  hours?: Hours;
  show?: Show;
}

/** Minutes since midnight per weekday, Sunday first. null = closed. */
export type Hours = ([number, number] | null)[];

export interface Campaign {
  id: ID;
  type: 'email' | 'sms';
  name: string;
  status: 'sent' | 'scheduled' | 'draft';
  audienceSize: number;
  sentAt?: string;
  /** Who gets it: "Everybody", a tag, a list. */
  audience?: string;
  sendAt?: string;
  metrics: {
    delivered?: number;
    openRate?: number;
    clickRate?: number;
    replyRate?: number;
    bounceRate?: number;
    optOutRate?: number;
  };
  content: { subject?: string; body: string; /** The gray line beside the subject. */ preview?: string; /** A second subject: half get this one first, the rest get the better one. */ other?: string };
  /** Whose name stands on it, and the address it comes from. */
  from?: { name: string; address: string };
  /** Goes out in small groups: how many an hour. */
  batch?: number;
  /** This AI agent writes it, and answers whoever writes back. */
  agent?: ID;
  /** Put away: not in the list any more, still there. */
  away?: boolean;
  /** Built out of parts (data/bits.ts); `content.body` holds the same as plain words. */
  rows?: import('@/data/bits').Row[]; look?: import('@/data/bits').MailLook;
  /** An A/B test, and going out in portions (store/mailing.ts). */
  test?: import('@/store/mailing').MailTest; pace?: import('@/store/mailing').Pace;
  /** What became of it for everybody it went to. `paused`: the rest waits. `again`: this one was sent once more to who didn't open it. `of`: it is that second one. */
  hits?: import('@/store/mailing').Hit[]; paused?: boolean; again?: ID; of?: ID; /** Answers go here. */ reply?: string;
}

export interface Task {
  id: ID;
  title: string;
  description?: string;
  dueDate: string;
  assigneeId: ID;
  contactId?: ID;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'completed';
  /** Column on the board; done = completed. */
  column?: 'backlog' | 'todo' | 'doing' | 'review' | 'done';
  /** On the new page: a status of its own (Doing, Blocked, one he made). `column` holds the nearest of the five. */
  state?: string;
  projectId?: ID;
  /** On the new page: which list of its space. */
  list?: ID;
  startDate?: string;
  steps?: { id: ID; title: string; done: boolean; who?: ID; priority?: 'low' | 'medium' | 'high' | 'urgent'; due?: string }[];
  comments?: Note[];
  createdAt?: string;
  /** Comes back by itself when it's done. */
  repeats?: 'daily' | 'weekly' | 'monthly';
  dealId?: ID;
  /** The line of one of his own lists it's about. */
  rowId?: ID;
  /** What happened to it, newest last. */
  log?: { at: string; words: string }[];
  tags?: string[];
  followers?: ID[];
  /** Time somebody wrote down or clocked, in minutes. */
  time?: { id: ID; by: ID; minutes: number; at: string }[];
  clockIn?: string;
  starred?: boolean;
}

export interface Project {
  id: ID;
  name: string;
  color: string;
  ownerId: ID;
  contactId?: ID;
  dueAt?: string;
  about?: string;
  /** The small sign on its tile. */
  sign?: string;
  status?: 'planning' | 'active' | 'on_hold' | 'completed';
}

export interface Ticket {
  id: ID;
  number: string;
  title: string;
  contactId?: ID;
  channel: 'email' | 'whatsapp' | 'internal';
  stage: 'open' | 'progress' | 'hold' | 'resolved' | 'archived';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  assigneeId?: ID;
  topic?: string;
  dueAt?: string;
  unread?: boolean;
  createdAt: string;
  /** What the customer wrote and what we answered; notes stand apart. */
  thread: { id: ID; from: 'customer' | 'us'; body: string; at: string; by?: ID; files?: string[] }[];
  notes: Note[];
  kind?: 'question' | 'incident' | 'problem' | 'request';
  tags?: string[];
  followers?: ID[];
  steps?: { id: ID; title: string; done: boolean }[];
  /** Out of sight until then. */
  snoozedUntil?: string;
  /** On the new page: its own status (Blocked, one he made). `stage` holds the nearest of the five. */
  state?: string;
  /** The same for a priority he made. */
  level?: string;
  sub?: string;
  /** What was changed on it, newest last. */
  log?: { at: string; by: ID; words: string }[];
  files?: string[];
  linked?: ID[];
  cc?: string[];
}

export interface Review {
  id: ID;
  source: 'google' | 'facebook';
  rating: 1 | 2 | 3 | 4 | 5;
  author: string;
  text: string;
  createdAt: string;
  replied: boolean;
  replyText?: string;
  contactId?: ID;
  /** Written by the AI, not posted yet. */
  suggested?: string;
  /** The AI posts it then, by itself. */
  due?: number;
}

export interface ReviewRequest { id: ID; contactId: ID; channel: 'sms' | 'email' | 'whatsapp'; at: string; auto?: string; status: 'sent' | 'opened' | 'reviewed'; /** How often he was asked, and when last. */ asked?: number; lastAt?: string }

export interface Call {
  id: ID;
  contactId: ID;
  direction: 'inbound' | 'outbound' | 'missed';
  durationSec: number;
  createdAt: string;
  voicemailTranscript?: string;
  /** Who picked up: a person or an AI agent. */
  answeredBy?: ID;
  ai?: boolean;
  /** Every word, in order. `en`: the same in English, when they spoke another language. */
  lines?: { who: 'caller' | 'us'; text: string; en?: string }[];
  /** Another language than English. */ lang?: string;
  summary?: string;
  /** What it did: booked, took a message, sent a text. */
  did?: string[];
  /** It was a call on WhatsApp. */
  wa?: boolean;
  /** What the caller wants on something he already has with us. It waits for a yes of the office. */
  ask?: { words: string; under?: string; list?: ID; row?: ID; field?: ID; was?: number; to?: number; /** A new line in that list, by the names of its fields. */ add?: Record<string, string | number | boolean>; cancel?: ID; /** The field that says what he wants now, on the line itself. It has its own yes there. */ wish?: ID; /** What the yes says on its button. */ yes?: string; /** The yes is a call to him. */ call?: boolean; /** There's nothing to say no to: the other button calls him. */ no?: 'call'; /** What he gets as a text after the yes. */ thanks: string; done?: 'yes' | 'no' };
}

/** A WhatsApp Status. In the past = it's up or it was, in the future = planned. */
export interface WaStatus {
  id: ID; words: string; color: string; at: string; /** Under the words instead of a color. */ photo?: string;
  /** "Everybody" or "Tag: regular". */ to?: string; without?: ID[]; by?: ID; /** Only these people. */ only?: ID[];
  /** Not planned yet, only written. */ draft?: boolean; /** Only the office sees it. */ name?: string; /** Everybody who opens it gets this tag. */ tag?: string; likes?: ID[];
  /** A photo, a video or a voice note instead of words on a color; the words stand under it. */ kind?: 'photo' | 'video' | 'voice'; file?: string; secs?: number;
  repeat?: { every: 'day' | 'week' | 'month'; day?: number }; /** How many days it stays up; WhatsApp takes it down after one, so it's posted again. */ days?: number;
  viewers: { contactId: ID; at: string }[]; replies: { contactId: ID; at: string; words: string }[];
}
export interface PhoneRules {
  /** What goes back to whoever writes STOP, and START. {business} is the name. */ stopWords?: string; startWords?: string;
  voicemail: boolean; voicemailWords: string; record: boolean; timeout: number; /** Everybody at once, or one after the other. */ ring: 'all' | 'turn'; afterHours: 'ai' | 'voicemail'; whatsappReply: string; declineWhatsapp: boolean; /** They never see a Status. */ neverShow: ID[]; /** When "Add to queue" posts. */ postTimes: { day: number; min: number }[];
  /** "Press 1 for..." */ menu: { key: string; words: string; to: string }[];
}
export interface Snippet { id: ID; name: string; body: string; /** Goes along when it's put into a message. */ files?: string[]; /** Nothing = a text. */ kind?: 'sms' | 'email'; used?: number }

export interface Product {
  id: ID;
  name: string;
  price: number;
  type: 'one_time' | 'recurring';
  /** A service takes time and somebody who does it; a product is handed over. */
  kind?: 'service' | 'product';
  minutes?: number;
  category?: string;
  about?: string;
  color?: string;
  createdAt?: string;
  updatedAt?: string;
  /** Has a page of its own where anybody can buy it. false = switched off. Nothing said: a product has one, a service doesn't. */
  link?: boolean;
  /** How many are there. None = nobody counts them. */
  stock?: number;
  /** His own number for it. */
  sku?: string;
  /** It's sold on when none is left. */
  oversell?: boolean;
  /** What was there when he switched the counting off. */
  counted?: number;
  /** A picture out of Media Storage. */
  photo?: string;
  /** Small, medium, large: each with its own price and length. */
  sizes?: { id: ID; name: string; price: number; minutes?: number }[];
  /** A subscription: how often it's paid. Nothing said: every month. */
  every?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  /** So many free days before the first payment, a fee once at the start, and after how many payments it ends. */
  trial?: number; setup?: number; times?: number;
  /** What it costs him. Customers never see it. */
  cost?: number;
  /** No tax goes on it. */
  noTax?: boolean;
}
/** Money that came in. A bill can have several. */
export interface Payment { id: ID; amount: number; how: 'card' | 'check' | 'cash' | 'bank' | 'gift'; at: string; /** What the office wrote next to it: the number of the check, who brought it. */ note?: string; /** Nobody pressed Pay: the card on file was charged. */ onFile?: boolean; /** Went back to the customer: all of it or a part. */ back?: { amount: number; at: string; why?: string }; /** The number of the receipt that went out for it. */ receipt?: string }
export interface InvoiceLineItem {
  productId: ID;
  name: string;
  qty: number;
  unitPrice: number;
  /** A few words under the name. */
  about?: string;
  /** Pictures of it: from Media Storage (their id) or put in here. */
  photos?: string[];
  /** The tax of the bill isn't counted on this line. */
  noTax?: boolean;
  /** On a paper to sign: he may choose it, and it counts only once he did (`picked`). */
  pick?: boolean; picked?: boolean;
  /** Only on the first bill of what repeats: the setup fee. */
  once?: boolean;
  /** Which of its prices: small, large. */
  sizeId?: ID;
}
/** One price paid in parts, each on its own day: percent of it, or dollars. The last one takes what's over. */
export interface PayPlan { by: 'percent' | 'fixed'; parts: { id: ID; name?: string; share: number; dueAt: string }[] }
/** How a repeating bill goes on: every second week, so many times, until a day, the card by itself. */
export interface Repeat { /** Every so many weeks, months, years. */ every?: number; /** The first one goes out then, once somebody pressed Start (`set`). */ from?: string; set?: boolean; until?: string; times?: number; /** Which one of them this is, 1 for the first. */ no?: number; /** So many days before it's due. */ ahead?: number; /** The card on file is charged by itself. */ card?: boolean; /** It came to its end, nobody cancelled it. */ over?: boolean; /** It began with so many free days, with his card left there. */ trial?: number; /** On hold until somebody presses Resume. */ pausedAt?: string }
/** What goes on top when it isn't paid so many days after the due date. */
export interface LateFee { amount: number; percent: boolean; days: number }
export interface Invoice {
  id: ID;
  number: string;
  contactId: ID;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  issuedAt: string;
  dueAt: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  tax: number;
  total: number;
  name?: string;
  paidAt?: string;
  paidBy?: Payment['how'];
  sentAt?: string;
  /** One of several bills for the same price. */
  part?: { of: ID; no: number; all: number; label?: string };
  /** Only the deposit, asked for when this estimate got its yes. The bill for all of it grows out of this one, so nobody is billed twice. */
  depositOf?: ID;
  /** Only a part of its job, the job isn't billed yet with it. */
  jobPart?: boolean;
  jobId?: ID;
  recurring?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  repeat?: Repeat;
  /** Paid in parts, inside this one bill. Then `dueAt` is always the day of the next open part. */
  plan?: PayPlan;
  /** It doesn't count any more (void). Its number stays. */
  voidAt?: string;
  /** A repeating one that doesn't go on. */
  stoppedAt?: string;
  reminders?: string[];
  /** The customer opened it. */
  seenAt?: string;
  payments?: Payment[];
  /** A line from the business at the foot. */
  note?: string;
  late?: LateFee;
  /** It was put on, in dollars. It's in the total. */
  lateFee?: number;
  /** The customer may add a tip. */
  tips?: boolean;
  /** What he added. It's in the total. */
  tip?: number;
  /** What the card cost, on top, when he passes that on (Commerce Settings > Miscellaneous Charges). */
  cardFee?: number;
  /** Names of what goes along with it. */
  files?: string[];
  /** Bought on the page of this product, not billed by hand. */
  link?: ID;
  /** It came as an order: from where, how it gets to the customer, and when it went out. */
  order?: { from: OrderFrom; way?: 'ship' | 'pickup'; done?: string; /** Which of his places it's picked up at. */ place?: string; /** The number the carrier gave it. */ track?: string; carrier?: string };
  /** The rate that `tax` was counted with. It's counted again when the items change. */
  taxed?: { name: string; rate: number };
  /** The coupon that was taken off. Its amount stands as a line of its own. */
  coupon?: ID;
  /** What stands in the fields he made for his bills (billFields), by the field's id. */
  fields?: Record<ID, string>;
  /** No reminder goes out for this one. */
  quiet?: boolean;
  /** The card for it didn't go through: when, when it was tried again, and how it ended. */
  fail?: { at: string; tries: string[]; over?: 'paid' | 'gave up'; /** The bill made for it by itself. */ bill?: ID };
}

/* ── the shop's side of Commerce ─────────────────────────────────────── */
export type OrderFrom = 'shop' | 'link' | 'gift';
/** Something off with a code. How often it was used is counted out of the bills. */
export interface Coupon {
  id: ID; name: string; code: string; kind: 'percent' | 'amount'; off: number; on: boolean; starts: string; ends?: string;
  /** Only for these products. None = for everything. */
  productIds?: ID[];
  /** How many times in all. */
  limit?: number;
  /** One time for each customer. */
  once?: boolean;
}
/** What's left on it is always counted: the amount less what it paid. */
export interface GiftCard { id: ID; code: string; contactId: ID; amount: number; soldAt: string; until?: string; /** The bill it was sold with. */ invoiceId?: ID; words?: string; off?: boolean; uses: { invoiceId: ID; amount: number; at: string }[] }
/** Somebody put things in the cart and left. */
export interface Checkout { id: ID; contactId: ID; items: InvoiceLineItem[]; from: OrderFrom; at: string; reminders: string[]; /** Came back and bought. */ orderId?: ID }
/** Everything under Commerce > Commerce Settings. */
export interface CommerceSettings {
  receipts: { on: boolean; title: string; prefix: string; start: number; fromName: string; fromEmail: string; subject: string; words: string };
  /** `auto`: it goes on every new invoice and estimate. */
  taxes: { id: ID; name: string; rate: number; auto: boolean; /** As on the real page: what it is for, its number, who it goes to, since when it's there. */ about?: string; number?: string; agency?: string; at?: string }[];
  /** Tax display settings: the price a customer sees has the tax in it already. */
  prices?: { taxed: boolean };
  /** Tax zones: whoever lives in one of these pays this rate in place of the usual one. `states`: "NJ", or a country's name. */
  taxZones?: { id: ID; name: string; states: string[]; tax?: ID }[];
  /** The first four ring the bell in the office, the last two write the customer. */
  notify: { payment: boolean; order: boolean; estimate: boolean; document: boolean; ready: boolean; gift: boolean; /** To the customer: the order is in; the cart waits. */ thanks: boolean; cart: boolean };
  /** What the customer gets, message by message. Empty words = the usual ones. */
  says: Record<'thanks' | 'ready' | 'gift' | 'cart', { subject: string; words: string }> & { /** The cart is asked about after so many hours. */ after: number };
  shipping: { on: boolean; rates: { id: ID; name: string; price: number; /** Nothing to pay from this sum on. */ freeFrom?: number }[]; /** Free from: counted with the tax in it. */ taxIn: boolean; /** Where no zone fits nothing is shipped. */ block: boolean; /** Where to, with which of the prices. None = everywhere, all of them. */ zones: { id: ID; name: string; states: string[]; rates: ID[] }[] };
  pickup: { on: boolean; words: string; /** More than one place to come to. Empty = the business itself. */ places: { id: ID; name: string; street: string; town: string }[] };
  /** Empty = the business's own address. */
  origin: { name: string; street: string; town: string; zip: string };
  repeats: { by: 'chat' | 'sms' | 'email' | 'whatsapp'; /** None = like every other invoice. */ dueDays?: number; stop: boolean; /** The card didn't go through: tried again so many days later, each time. */ tries: { id: ID; days: number }[]; /** None of them worked: it's cancelled. */ giveUp: boolean; /** A bill of its own goes out for what didn't come in. */ bill: boolean };
  charges: { id: ID; name: string; amount: number; percent: boolean }[];
  /** One percent on top for whoever pays by card, there where it's ticked. */
  processing?: { on: boolean; name: string; percent: number; where: ('invoice' | 'link' | 'store')[] };
  link: { button: string; thanks: string; qty: boolean; code: boolean; theme: 'plain' | 'soft' | 'dark' | 'bold'; /** Colors out of this look of the business. */ brand?: ID; ground?: string; color?: string };
  /** How his bills go out, and what comes along from the price list. Empty words = the usual ones. */
  bills: { fromName: string; fromEmail: string; subject: string; invoice: string; estimate: string; /** What stands about a product comes on the line. */ about: boolean; /** Its number too. */ sku: boolean; /** Something new on a bill comes into the price list. */ keep: boolean };
}

export interface Estimate {
  id: ID;
  number: string;
  name: string;
  contactId: ID;
  status: 'draft' | 'sent' | 'accepted' | 'declined' | 'invoiced';
  issuedAt: string;
  validUntil: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  tax: number;
  total: number;
  sentAt?: string;
  seenAt?: string;
  acceptedAt?: string;
  declinedAt?: string;
  note?: string;
  files?: string[];
  /** The invoice goes out by itself after a yes. */
  thenBill?: boolean;
  plan?: PayPlan;
  invoiceId?: ID;
  jobId?: ID;
  requestId?: ID;
  /** Who made it. */
  by?: ID;
  taxed?: Invoice['taxed'];
  fields?: Record<ID, string>;
}

/** A paper to sign. */
export interface Paper {
  id: ID;
  title: string;
  contactId: ID;
  status: 'draft' | 'waiting' | 'completed' | 'archived';
  body: string;
  value?: number;
  createdAt: string;
  updatedAt: string;
  sentAt?: string;
  seenAt?: string;
  signedAt?: string;
  /** What was drawn with the finger, as an svg path in a 300 x 90 box. */
  signature?: string;
  signedName?: string;
  /** Written in the editor: piece by piece. Without them it's only the text in `body`. */
  pieces?: PaperPiece[];
  /** Who else signs it, and whether one waits for the other. */
  more?: ID[];
  order?: boolean;
  signs?: { by: ID; name: string; at: string; signature?: string }[];
  /** What happens with the money once it's signed. */
  pay?: { every?: 'monthly'; now?: boolean; send?: boolean; auto?: boolean; parts?: { name: string; percent: number }[] };
  mail?: { from?: string; email?: string; subject?: string };
  look?: { ground?: string; side?: number };
  values?: { name: string; value: string }[];
  /** The bill that came out of it by itself. */
  invoiceId?: ID;
  /** Nobody can sign it after this day. */
  until?: string;
  /** It came out of this public one, signed by whoever opened the link. */
  open?: ID;
  /** Nobody signed it on the phone: the office marked it as completed. */
  byHand?: boolean;
}
/** One piece of a paper, one under the other. "break" starts a new page. */
export interface PaperPiece {
  id: ID;
  kind: 'heading' | 'text' | 'list' | 'image' | 'video' | 'table' | 'products' | 'break' | 'signature' | 'field' | 'date' | 'initials' | 'check' | 'card';
  text?: string;
  align?: 'center' | 'right';
  bold?: boolean;
  italic?: boolean;
  rows?: string[][];
  items?: InvoiceLineItem[];
  /** A picture of the Media Storage, or "logo". */
  photo?: string;
  must?: boolean;
  /** What the customer put in. */
  answer?: string;
}

/* ── field services ──────────────────────────────────────────────────── */
export type RequestStatus = 'new' | 'scheduled' | 'action' | 'converted' | 'archived';
export interface FieldRequest {
  id: ID; number: string; title: string; contactId: ID; about: string; status: RequestStatus;
  createdAt: string; serviceIds: ID[]; /** Products he wants with it. */ goodIds?: ID[]; /** Up to ten: what's to be seen on it, or one that was put in. */ photos?: string[]; /** Only the team sees them. */ notes?: Note[];
  from?: string; /** Somebody comes and looks first. */ siteVisitId?: ID; jobId?: ID; estimateId?: ID; reason?: string;
}
export interface JobLine { id: ID; productId?: ID; name: string; kind: 'service' | 'product'; qty: number; rate: number; /** Its size takes longer or shorter than the service says. */ minutes?: number }
export interface Job {
  id: ID; number: string; title: string; contactId: ID; lines: JobLine[]; createdAt: string; createdBy?: ID;
  /** Only these two are said by a person; everything else the system works out itself. */
  closed?: boolean; cancelled?: boolean; action?: string;
  notes: Note[]; requestId?: ID; estimateId?: ID; invoiceIds: ID[];
  /** Not a real job: what a site visit of this request hangs on. It stands in no list of jobs. */
  siteOf?: ID;
  /** Checklists put on this job by hand, besides the ones its services bring. */
  lists?: ID[];
}
/** One point of a checklist on a visit. value = what was written, picked or the date. */
export interface CheckItem { id: ID; title: string; done: boolean; must?: boolean; kind?: 'check' | 'text' | 'choice' | 'date'; options?: string[]; value?: string; list?: ID }
export type JobStatus = 'unscheduled' | 'scheduled' | 'progress' | 'action' | 'ready' | 'closed' | 'cancelled';
export type VisitStatus = 'pending' | 'onway' | 'checkedin' | 'completed' | 'noshow' | 'cancelled' | 'invalid';
export interface Visit {
  id: ID; jobId: ID; title: string; start: string; end: string; anytime?: boolean; userIds: ID[];
  status: VisitStatus; /** The team's own word for that state, when it isn't the usual one. */ label?: ID; notes: Note[]; checklist: CheckItem[];
  /** The customer picked it himself on the booking page. */ online?: boolean;
}
export interface TimeEntry { id: ID; visitId: ID; userId: ID; start: string; end?: string; note?: string; edited?: string }
export interface ServiceArea { id: ID; name: string; radius: number; spot: Spot; towns: string[]; userIds: ID[]; fee?: number; /** These ZIP codes instead of the circle. */ zips?: string[]; /** Minutes kept free before each visit there, besides the drive. */ before?: number }

/* ── AI ──────────────────────────────────────────────────────────────── */
export interface ChatAgent {
  id: ID; name: string; channels: Channel[]; mode: 'off' | 'suggest' | 'auto';
  /** Which knowledge base it answers from. None = the first one. */
  kb?: ID; calendarId?: ID; handoverTo?: ID; delay: number; role: string; goals: string[]; rules: string[]; examples: string[];
  /** The goals he put in himself: these it asks first. */ own?: string[];
  /** The talk that made it. */
  talk: { who: 'you' | 'ai'; text: string; picks?: string[] }[];
  /** Him as the customer, trying it out. */
  tries?: { at: string; who: 'you' | 'ai'; text: string; gap?: ID; note?: string }[];
  /** The order it goes in, step by step. None: as it comes. */ flow?: FlowStep[];
  /** What it says when somebody asks for what it may never do, by the rule. None: it finds the words. */ instead?: Record<string, string>;
  updatedAt: string;
}
/** One step of a chat: it asks something, says something, or offers two free times. */
export interface FlowStep { id: ID; kind: 'ask' | 'say' | 'offer'; words: string }
export interface VoiceAgent {
  id: ID; name: string; voice: string; greeting: string; job: string; rules: string[]; published: boolean;
  /** Only when nobody picks up, or always. */
  answers: 'backup' | 'always'; /** Which of his numbers it answers. None: the first one. */ numberId?: ID; hours?: Hours; /** Which clock its hours go by. None: the business's own. */ zone?: string; kb?: ID; calendarId?: ID; passTo?: ID; textAfter: boolean; updatedAt: string;
  /** What it was told, and what it made of it. */
  talk?: ChatAgent['talk'];
  instead?: ChatAgent['instead'];
  /** Speaks these too, as soon as the caller does. English always. */ langs?: string[];
  /** Hangs up on recordings, sellers and silence. Left out: yes. */ noSpam?: boolean;
  /** What happens when the call is over. Left out: the usual. */ after?: { note?: boolean; task?: boolean; fields?: boolean; tell?: boolean };
}
export interface Knowledge { id: ID; q: string; a: string; from: 'faq' | 'website' | 'file' | 'text' | 'table'; /** Which knowledge base. None = the first one. */ base?: ID }
/** One of several knowledge bases. No name = the business's own. links = the pages it read; none = all that are published. */
export interface KnowledgeBase { id: ID; name: string; /** What it's for, in his words. */ about?: string; createdAt: string; updatedAt: string; links?: ID[] }
/** A text, a table or a file in a knowledge base. A file that isn't plain text has no words here, and so nothing is answered from it. */
export interface KnowledgeDoc { id: ID; base: ID; kind: 'text' | 'table' | 'file'; title: string; text?: string; head?: string[]; rows?: string[][]; size?: number; at: string }
/** Something somebody asked and the AI didn't know. */
export interface Gap { id: ID; q: string; at: string; from: string; agentId?: ID; /** The knowledge base that was asked, when it wasn't an agent. */ base?: ID; answer?: string }
export interface AgentSession { id: ID; agentId: ID; contactId: ID; channel: Channel; at: string; minutes: number; messages: number; did: string[]; callId?: ID; conversationId?: ID; /** The words, when they stand nowhere else. */ lines?: { who: 'caller' | 'us'; text: string }[] }
/** One time an office agent worked. text = what it wrote. deed = what waits for a yes. */
export interface OfficeRun { id?: ID; at: string; did: string; text?: string; deed?: Deed; state?: 'waiting' | 'done' | 'dropped'; go?: Go }
export interface OfficeAgent { id: ID; name: string; about: string; starts: string; on: boolean; runs: OfficeRun[]; /** Shows it first and waits for a yes. Left out: yes, it asks. */ asks?: boolean; updatedAt?: string }
export interface AiUsage { limit: number; used: { name: string; amount: number }[] }

/** Where something opens: the page, and the record on it. */
export interface Go { path: string; focus?: [FocusKind, ID] }
/** Something the AI wants to do: what, to whom, with which words. It happens when a person says yes. */
export interface Deed {
  kind: 'message' | 'remind' | 'book' | 'move' | 'cancel' | 'task' | 'invoice' | 'sendinvoice' | 'paid' | 'contact' | 'tag' | 'note' | 'step' | 'won' | 'lost' | 'review' | 'block' | 'limit' | 'agent' | 'do' | /** A job, an order or a bill out of a paper: `name` says which, `ref` is the file. */ 'paper';
  /** For 'do': one of the assistant's commands, carried out on the screen after the yes. */ run?: { name: string; args: Record<string, unknown> };
  title: string; to: ID[]; words?: string; at?: string; until?: string; amount?: number; name?: string; ref?: ID; channel?: Channel; phone?: string;
  /** What "Approve for me" still asks before: messages, money, taking something away. */
  risk: 'message' | 'money' | 'delete' | 'change';
}
/** An answer that was counted, not guessed. */
export interface Answer {
  /** The same in words somebody says, without the codes. */ aloud?: string;
  /** What it understood. Empty: nothing. */
  topic: string;
  /** One plain sentence, always first. */
  say: string;
  lines?: string[];
  table?: { head: string[]; /** Columns with numbers, at the right. */ right?: number[]; rows: { id: ID; cells: string[]; go?: Go }[] };
  open?: Go & { label: string };
  /** Questions that come next, or what it can do when it didn't understand. */
  next: string[];
}
export interface AskTurn { id: ID; who: 'you' | 'ai'; text: string; /** What was added to the question with the +: the names that show, the customer and the page behind them. */ with?: string[]; about?: ID; page?: string; /** The file he put to it (modules/ai/files). */ file?: ID; answer?: Answer; deed?: Deed; state?: 'waiting' | 'done' | 'dropped'; go?: Go; picks?: string[]; /** Still looking: what it looks into right now. */ busy?: string }
/** One talk with Ask AI. rev: which visitor it belongs to. from: the ready one it goes on from. */
export interface AskTalk { id: ID; title: string; at: string; turns: AskTurn[]; rev?: number; from?: ID }

/* ── the account's own lists ─────────────────────────────────────────── */
export type FieldType = 'text' | 'choice' | 'date' | 'money' | 'number' | 'yesno' | 'picture' | 'signature' | 'customer' | 'sum' | 'link';
/** On a form, survey or quiz: how a question looks and what it does there. */
export type AskLook = 'email' | 'phone' | 'long' | 'many' | 'file' | 'rating' | 'address' | 'head' | 'words' | 'picture' | 'terms' | 'hidden' | 'sell' | 'pay';
export interface AskRule { of: ID; is: 'is' | 'not' | 'has' | 'filled' | 'empty'; value?: string }
export interface ListField { /** Only for whoever ticks it off: cards and tables don't show it. */ tick?: true; /** Forms only, all of them. */ look?: AskLook; hint?: string; help?: string; half?: boolean; /** Shows only then. */ when?: AskRule; /** Which slide of a survey it stands on. */ page?: number; /** An answer leads to another slide, to the end, or out. */ jump?: { value: string; to: number | 'end' | 'out' }[]; /** Quiz: what each answer is worth. */ points?: Record<string, number>; /** The answer also stands on the contact, under this name. */ keep?: boolean; /** The answer goes into one of his own lists: "list.field". */ into?: string; /** What it starts with. */ start?: string; id: ID; name: string; type: FieldType; options?: string[]; /** For "sum": other fields with + - * / , like "[people] / [at a table]", rounded up. */ sum?: string; must?: boolean; /** For "link": which list it points into, one of his own by id, or "jobs", "deals", "staff"... (src/parts/source.ts) */ of?: string }
export interface ListRow { id: ID; values: Record<ID, string | number | boolean>; createdAt: string; /** Who takes care of it, who follows it, and what was written about it. */ ownerId?: ID; followers?: ID[]; notes?: Note[] }
export interface OwnList { id: ID; one: string; many: string; icon: string; fields: ListField[]; rows: ListRow[]; /** Tell the customer or the office so many days before that date. */ tell?: { fieldId: ID; days: number; to: 'customer' | 'office'; text: string }; formOpen?: boolean; createdAt?: string; /** A sentence about it. */ about?: string; /** Two with the same name don't go in. */ unique?: boolean; /** What the window for a new one asks, in this order: fields, and associations as "tie:id". Missing: every field. */ ask?: ID[] }

/* ── pages and forms ─────────────────────────────────────────────────── */
/** The look of a form: its colors, letters, corners, where the names of the questions stand. */
export interface FormLook { color?: string; paper?: string; ink?: string; font?: string; round?: number; width?: number; labels?: 'top' | 'left' | 'inside'; wide?: boolean; shadow?: boolean; line?: string; /** Room between two questions, a picture on top, and boxes or only a line. */ gap?: number; photo?: string; field?: 'box' | 'line' }
export interface FormDef { /** Schedule visibility: from when until when it takes answers, and what people read before and after. */ hours?: { from?: string; to?: string; before?: string; after?: string }; /** A PDF of every submission goes to the customer's documents. */ pdf?: boolean; /** Whoever comes back finds his name in it. */ sticky?: boolean; /** Left halfway, it goes on where he stopped. */ resume?: boolean; look?: FormLook; /** An email that goes back by itself to whoever fills it in. */ reply?: { on: boolean; subject: string; text: string }; /** How it stood each time it was saved. */ versions?: { at: string; fields: ListField[]; look?: FormLook }[]; /** After it's sent: the words, a page, or the next step of the funnel. */ after?: 'words' | 'link' | 'next'; to?: string; /** Tags for whoever fills it in. */ tags?: string[]; /** Tell the office. */ quiet?: boolean; /** What stands there for whoever is sent out by an answer. */ out?: string; /** One line over the slides that says how far he is. */ bar?: boolean; /** Opened during the visit. */ seen?: number; /** Quiz: from so many points on he sees this. */ results?: { from: number; title: string; text: string }[]; id: ID; name: string; fields: ListField[]; thanks: string; /** Words on the button. */ button?: string; rows: { id: ID; at: string; contactId?: ID; values: Record<ID, string>; /** The page he filled it in on. */ page?: ID }[]; createdAt: string; updatedAt?: string }
export interface PageBlock { id: ID; kind: 'top' | 'text' | 'services' | 'photo' | 'hours' | 'reviews' | 'form' | 'booking' | 'button' | 'foot' | /** Built out of single parts (data/bits.ts). */ 'rows'; rows?: import('@/data/bits').Row[]; /** Its own ground, the space inside, the side it stands on, and where it isn't shown. */ bg?: string; pad?: number; align?: 'left' | 'center' | 'right'; hide?: 'phone' | 'computer'; title?: string; text?: string; button?: string; formId?: ID; /** A number that stands big: a special price. */ price?: number; /** Letters bigger than usual. */ size?: 'big' | 'huge'; /** Services with or without their prices, and which ones. */ prices?: boolean; serviceIds?: ID[]; /** The price stands over the title. */ priceUp?: boolean; /** What the form asks. */ fields?: ListField[]; /** The picture he picked. */ src?: string; /** The button's own color, when he said one for the button. */ buttonColor?: string }
/** Comes over the page: right away, after so many seconds, after so much of the page, when he wants to leave, or from a button. */
export interface PagePopup { on: boolean; when: 'after' | 'scroll' | 'leave' | 'button'; n: number; width: number; rows: import('@/data/bits').Row[] }
export interface SitePage { /** The website it belongs to, when it isn't the main one. */ site?: string; /** Whoever opens it types this first. */ lock?: string; popup?: PagePopup; font?: string; ground?: string; seo?: { title?: string; about?: string }; /** Opened during the visit. */ seen?: number; id: ID; name: string; slug: string; published: boolean; color: string; dark?: boolean; blocks: PageBlock[]; versions: { at: string; words: string; blocks: PageBlock[]; color: string; dark?: boolean }[]; updatedAt: string; starred?: boolean; /** The talk that made it. */ talk?: { who: 'you' | 'ai'; text: string }[] }

/* ── the account itself ──────────────────────────────────────────────── */
export interface Account {
  name: string; owner: string; trade: string; logoText: string; phone: string; email: string; website: string;
  street: string; town: string; state: string; zip: string; hours: Hours; timezone: string;
  /** The color HIS customers see: booking page, forms, invoices. The system itself keeps its own. */
  color: string;
  /** One piece of work, in his words: job, order, case. */
  work: { one: string; many: string };
  /** How it bills: days until due, the line at the foot, where card money goes, the program for the books. */
  billing?: { /** How his papers look (Customize Your Template). */ papers?: { invoice?: PaperLook; estimate?: PaperLook }; /** What every new invoice starts with. */ late?: LateFee; tips?: boolean; dueDays?: number; note?: string; processor?: string; books?: { to: string; since: string }; /** All that are connected. `processor` is the one new card payments go to. */ connected?: string[]; /** What's taken by hand. None = all three. */ byHand?: ('cash' | 'check' | 'bank')[] };
}
/** `off`: what doesn't stand on them. `words`: what stands there instead. `more`: lines of his own under the business. */
export interface PaperLook { line?: string; pay?: string; button?: string; off?: string[]; words?: Record<string, string>; more?: string[] }
/** What `setLook` takes: his words, what isn't in his menu, what's pinned. Kept in the store's `parts` and `pins` (src/store/parts.ts). */
export interface Look {
  names: Record<string, string>;
  menu: { path: string; label?: string; hidden?: boolean }[];
  pinned: string[];
  uses?: string[];
}
/** 'phone' = what the customer sees of an invoice, an estimate or a paper. Its id is that record's id. */
export type FocusKind =
  | 'contact' | 'company' | 'conversation' | 'message' | 'opportunity' | 'pipeline' | 'appointment' | 'day' | 'invoice' | 'estimate' | 'document'
  | 'workflow' | 'run' | 'review' | 'task' | 'project' | 'ticket' | 'request' | 'job' | 'visit' | 'agent' | 'voice' | 'office' | 'gap' | 'knowledge' | 'list' | 'row'
  | 'page' | 'form' | 'product' | 'campaign' | 'call' | 'staff' | 'phone' | 'notification' | 'crowd' | 'status'
  /** Field services. The id is a person and a day, "u_3|2026-12-29": that day's route, that person's phone. */
  | 'route' | 'worker' | 'setting' | 'course' | 'event' | 'login' | 'report'
  /** Commerce. An order is an invoice that came by itself, its id is that invoice's. */
  | 'order' | 'checkout' | 'coupon' | 'giftcard';
export interface Focus { kind: FocusKind; id?: ID; n: number }

export interface Notification {
  id: ID;
  type: 'new_lead' | 'missed_call' | 'appointment' | 'payment' | 'review' | 'task' | 'ticket' | 'job';
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  link?: string;
}

export interface LeadSourceDatum {
  source: string;
  value: number;
}

export interface DemoData extends OfficeData, SettingsData {
  users: User[];
  companies: Company[];
  contacts: Contact[];
  conversations: Conversation[];
  messages: Message[];
  pipelines: Pipeline[];
  opportunities: Opportunity[];
  calendars: Calendar[];
  appointments: Appointment[];
  workflows: Workflow[];
  campaigns: Campaign[];
  tasks: Task[];
  reviews: Review[];
  calls: Call[];
  products: Product[];
  invoices: Invoice[];
  notifications: Notification[];
  leadSources: LeadSourceDatum[];
  phoneNumbers: PhoneNumber[];
  account: Account;
  runs: Run[];
  crowds: Crowd[];
  estimates: Estimate[];
  papers: Paper[];
  projects: Project[];
  tickets: Ticket[];
  reviewRequests: ReviewRequest[];
  requests: FieldRequest[];
  jobs: Job[];
  visits: Visit[];
  timeEntries: TimeEntry[];
  areas: ServiceArea[];
  chatAgents: ChatAgent[];
  voiceAgents: VoiceAgent[];
  officeAgents: OfficeAgent[];
  knowledge: Knowledge[];
  gaps: Gap[];
  sessions: AgentSession[];
  aiUsage: AiUsage;
  lists: OwnList[];
  statuses: WaStatus[];
  waNotes: WaNote[];
  phoneRules: PhoneRules;
  snippets: Snippet[];
  forms: FormDef[];
  pages: SitePage[];
  coupons: Coupon[];
  giftCards: GiftCard[];
  checkouts: Checkout[];
}


/* ─────────────────────────────────────────────────────────────────────
 * FOUNDATION TYPES (Wave 3) — shared contracts for the next module workstreams.
 *
 * These are intentionally added ahead of the modules that will consume them so
 * the upcoming developers (Phone settings, Custom Fields, Dashboard editor,
 * Documents/Contracts) build against one agreed shape instead of inventing
 * their own. `PhoneNumber` is already wired (seed + store + Settings + dialer);
 * the rest are scaffolding and are safe to extend.
 * ───────────────────────────────────────────────────────────────────── */

/** A provisioned phone number on the account (Settings → Phone Numbers, dialer). */
export interface PhoneNumber {
  id: ID;
  number: string;
  label: string;
  type: 'local' | 'toll_free';
  status: 'active' | 'inactive' | 'porting';
  /** Rings here too. */
  forward?: string;
  /** Seconds before it goes to the voicemail or the AI. */
  timeout?: number;
}

/** A custom field definition (Settings → Custom Fields). */
export interface CustomFieldDefinition {
  id: ID;
  name: string;
  type: 'text' | 'number' | 'dropdown' | 'date' | 'checkbox';
  scope: 'contact' | 'opportunity' | 'company';
  /** Folder/group the field is organized under (GHL groups custom fields). */
  folder?: string;
  options?: string[];
}

/** A single widget on a saved dashboard (Dashboard editor workstream). */
export interface DashboardWidget {
  id: ID;
  kind: 'kpi' | 'lineChart' | 'barChart' | 'pieChart' | 'table' | 'list';
  title: string;
  /** Free-form config consumed by the future dashboard renderer. */
  config?: Record<string, string | number | boolean>;
}

/** A user-saved dashboard layout (Dashboard editor workstream). */
export interface SavedDashboard {
  id: ID;
  name: string;
  widgets: DashboardWidget[];
  isDefault?: boolean;
}

/** A document / contract record (Documents & Contracts workstream). */
export interface DocumentRecord {
  id: ID;
  name: string;
  contactId?: ID;
  status: 'draft' | 'sent' | 'viewed' | 'signed' | 'void';
  createdAt: string;
  updatedAt?: string;
  /** e.g. 'contract', 'proposal', 'invoice', 'form'. */
  kind?: string;
}
