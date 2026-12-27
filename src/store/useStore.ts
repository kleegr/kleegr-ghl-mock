import { givenTo } from './leads';
import { contactsMoved, dealMoved } from './owners';
import { keepFirst, untouched } from './first';
import { create } from 'zustand';
import { HOME_PLAN } from '@/data/business';
import { setClock } from '@/data/clock';
import { generateDemoData } from '@/data/seed';
import { accountSlice, type AccountSlice } from './account';
import { aiSlice, type AiSlice } from './ai';
import { automationSlice, type AutomationSlice } from './automations';
import { nowIso, spoken } from './base';
import { refuse, Sane } from './sane';
import { stepSince } from './cardRules';
import { calendarSlice, minutesOf, whoTakes, type CalendarSlice } from './calendars';
import { noteAbout } from './calNotes';
import { cardsFor, cardsSlice, type CardsSlice, statusAt } from './cards';
import { deskSlice, type DeskSlice } from './desk';
import { phoneSlice, type PhoneSlice } from './phone';
import { along, fieldSlice, type FieldSlice } from './field';
import { officeSlice, type OfficeSlice } from './office';
import { moneySlice, type MoneySlice } from './money';
import { partsSlice, plainParts, type PartsSlice } from './parts';
import { plainSettings, settingsSlice, type SettingsSlice } from './settings';
import { watchStarts } from './starts';
import { talkSlice, type TalkSlice } from './talk';
import { firmBy } from '@/data/where';
import { waSlice, type WaSlice } from './wa';
import { watchSlice, type WatchSlice } from './watch';
import type {
  Appointment,
  Channel,
  Company,
  Contact,
  Conversation,
  DemoData,
  ID,
  Message,
  Opportunity,
  Task,
} from '@/types';

let toastSeq = 0;
let mutationSeq = 0;

const makeId = (prefix: string) => `${prefix}_${Date.now()}_${++mutationSeq}`;
export interface Toast {
  id: number;
  title: string;
  description?: string;
  variant: 'default' | 'success' | 'info';
  /** Somebody wrote, and he's on another page (channels/Notice.tsx). */ wrote?: { who: ID; on: 'instagram' | 'facebook'; words: string };
}

type Mode = 'demo' | 'tutorial';

/** Fields a caller may supply when creating an opportunity; the rest are defaulted. */
export interface AddOpportunityInput {
  name: string;
  contactId: ID;
  pipelineId: ID;
  stageId: ID;
  status?: Opportunity['status'];
  monetaryValue?: number;
  ownerId?: ID;
  source?: string;
  tags?: string[];
  followers?: ID[];
  businessName?: string;
}

/** Any subset of an opportunity may be patched (id is fixed). */
export type OpportunityPatch = Partial<Omit<Opportunity, 'id'>>;

/**
 * Fields a caller may supply when creating a contact. The Add Contact drawer
 * sends the full set; older callers (and tutorials) still satisfy this because
 * everything beyond the four required fields is optional.
 */
export interface AddContactInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  source: string;
  tags?: string[];
  ownerId?: ID;
  companyId?: ID;
  dnd?: boolean;
  customFields?: Record<string, string | number | boolean>;
}

/** Any subset of a contact may be patched (id is fixed). */
export type ContactPatch = Partial<Omit<Contact, 'id'>>;

/** Fields a caller may supply when creating a company. */
export type AddCompanyInput = { name: string } & Partial<Omit<Company, 'id' | 'name' | 'contactIds' | 'createdAt'>>;

/** Editable fields for the lightweight CRM tasks used across Contacts and Conversations. */
export interface AddTaskInput {
  title: string;
  description?: string;
  dueDate: string;
  assigneeId?: ID;
  contactId?: ID;
  priority?: Task['priority'];
  status?: Task['status'];
  column?: Task['column'];
  projectId?: ID;
  steps?: Task['steps'];
  repeats?: Task['repeats'];
  dealId?: ID;
  rowId?: ID;
  /** No word at the corner, when several are made at once. */
  quiet?: boolean;
}

export type TaskPatch = Partial<Omit<Task, 'id'>>;
export type AppointmentPatch = Partial<Omit<Appointment, 'id'>>;

export interface AddAppointmentInput {
  calendarId: ID;
  contactId: ID;
  title: string;
  startTime: string;
  endTime: string;
  status?: Appointment['status'];
  location?: string;
  notes?: string;
  userId?: ID;
  withIds?: ID[];
  serviceId?: ID;
  online?: boolean;
  blocked?: boolean;
}

export interface StartConversationInput {
  contactId: ID;
  channel: Channel;
  body: string;
  subject?: string;
}

export interface SendMessageOptions {
  channel?: Channel;
  subject?: string;
  attachments?: string[];
  cc?: string[];
  bcc?: string[];
  /** WhatsApp: the message it answers, or a voice note in seconds. */
  replyTo?: ID;
  voice?: number;
}

export interface StoreState extends DemoData, AccountSlice, MoneySlice, TalkSlice, AutomationSlice, FieldSlice, AiSlice, OfficeSlice, DeskSlice, PhoneSlice, WatchSlice, WaSlice,
  PartsSlice, SettingsSlice, CardsSlice, CalendarSlice {
  mode: Mode;
  sidebarCollapsed: boolean;
  searchOpen: boolean;
  toasts: Toast[];
  /** Bumps on Reset Demo so session-only module providers can remount. */
  demoRevision: number;
  /** Goes up with every new visitor and with every other business that opens. Small stores of one page start clean with it (utils/perVisitor.ts). */
  visitor: number;

  // global dialer (foundation — opens from the topbar phone button; demo-safe)
  dialerOpen: boolean;
  dialerPrefill: string;

  // tutorial engine (Tutorial Mode — in-memory only)
  activeTutorialId: string | null;
  tutorialStep: number;
  completedTutorials: string[];
  completionCardId: string | null;

  // contextual help ("What is this?") — additive, in-memory only.
  // helpMode toggles the question-mark/explain affordance; activeHelpKey is the
  // catalog key currently being explained (see src/help/helpContent.ts).
  helpMode: boolean;
  activeHelpKey: string | null;

  // ui
  setMode: (m: Mode) => void;
  toggleSidebar: () => void;
  setSearchOpen: (v: boolean) => void;
  openDialer: (prefill?: string) => void;
  closeDialer: () => void;
  pushToast: (t: Omit<Toast, 'id'>) => void;
  dismissToast: (id: number) => void;

  // tutorial actions
  startTutorial: (id: string) => void;
  tutorialNext: () => void;
  tutorialBack: () => void;
  exitTutorial: () => void;
  completeTutorial: (id: string) => void;
  dismissCompletion: () => void;

  // contextual help actions
  toggleHelpMode: () => void;
  openHelp: (key: string) => void;
  closeHelp: () => void;

  // mutations (all in-memory, session only)
  resetDemo: () => void;
  addContact: (input: AddContactInput) => Contact;
  updateContact: (id: ID, patch: ContactPatch) => void;
  removeContacts: (ids: ID[]) => void;
  addTagToContacts: (ids: ID[], tag: string) => void;
  removeTagFromContacts: (ids: ID[], tag: string) => void;
  assignOwnerToContacts: (ids: ID[], ownerId: ID) => void;
  addCompany: (input: AddCompanyInput) => Company;
  updateCompany: (id: ID, patch: Partial<Omit<Company, 'id' | 'contactIds'>>) => void;
  removeCompanies: (ids: ID[]) => void;
  setContactCompany: (contactId: ID, companyId?: ID) => void;

  // conversation + message lifecycle (all simulated and session-only)
  startConversation: (input: StartConversationInput) => Conversation;
  sendMessage: (conversationId: ID, body: string, options?: SendMessageOptions) => Message | void;
  appendInboundReply: (conversationId: ID, body: string, channel?: Channel) => Message | void;
  updateMessageStatus: (messageId: ID, status: NonNullable<Message['status']>) => void;
  markConversationRead: (conversationId: ID) => void;
  setConversationUnread: (conversationId: ID, unread: boolean) => void;
  toggleConversationStar: (conversationId: ID) => void;
  removeConversation: (conversationId: ID) => void;
  moveOpportunity: (opportunityId: ID, toStageId: ID) => void;

  // opportunity CRUD (in-memory, session only)
  addOpportunity: (input: AddOpportunityInput) => Opportunity;
  updateOpportunity: (id: ID, patch: OpportunityPatch) => void;
  removeOpportunity: (id: ID) => void;
  removeOpportunities: (ids: ID[]) => void;
  bulkUpdateOpportunities: (ids: ID[], patch: OpportunityPatch) => void;

  bookAppointment: (input: Pick<Appointment, 'calendarId' | 'contactId' | 'title' | 'startTime' | 'endTime' | 'location'>) => void;
  addAppointment: (input: AddAppointmentInput) => Appointment;
  /** quiet: whoever does it writes the customer himself. */
  updateAppointment: (id: ID, patch: AppointmentPatch, o?: { quiet?: boolean }) => void;
  removeAppointment: (id: ID) => void;
  addTask: (input: AddTaskInput) => Task;
  updateTask: (id: ID, patch: TaskPatch) => void;
  removeTask: (id: ID) => void;
  toggleTask: (taskId: ID) => void;
  markAllNotificationsRead: () => void;
}

const fresh = () => { const data: DemoData = generateDemoData(); return { ...data, ...cardsFor(data) }; };
/** A change on a card doesn't start its days over, only another step does. */
const stepped = (o: Opportunity, patch: OpportunityPatch, now: string) => ({ stepAt: patch.stageId && patch.stageId !== o.stageId ? now : stepSince(o) });

/**
 * How it stood when it was fresh the last time. Starting over makes all of the data anew and draws the whole Kleegr from nothing: at the start of the page that happened three times and for every next visitor
 * twice, because two asked for it one after the other. Fresh stays fresh: before anybody touched it, and in the same breath.
 */
let begun: StoreState | undefined, hot = false, touched = false;
if (typeof window !== 'undefined') for (const x of ['pointerdown', 'keydown']) window.addEventListener?.(x, () => { touched = true; }, { capture: true, once: true });
const LOOSE = new Set(['toasts', 'sidebarCollapsed', 'searchOpen', 'dialerOpen', 'lastTick']);
function nothingSince(now: StoreState): boolean {
  if (!hot && (now.visitor || touched || performance.now() > 60_000)) return false; const s = (begun ??= useStore.getInitialState());
  return (Object.keys(now) as (keyof StoreState)[]).every((k) => now[k] === s[k] || typeof now[k] === 'function' || LOOSE.has(k));
}
export const useStore = create<StoreState>((write, get, api) => {
  // every amount goes through one door: src/store/sane.ts
  const set = ((p: Partial<StoreState> | ((s: StoreState) => Partial<StoreState>)) => { const was = get(), next = typeof p === 'function' ? p(was) : p; if (was && next !== was && refuse(was, next)) return; write(next); }) as typeof write;
  api.setState = set as typeof api.setState;
  Sane.tell = (no) => get().pushToast({ title: no.say.replace(', is that right?', '?').replace(' What should it be?', ''), description: no.soft ? "Is that right? Then press it once more." : 'Nothing was changed.', variant: 'info' });
  return ({
  ...cardsSlice(set, get),
  ...fresh(),
  ...accountSlice(set, get),
  ...moneySlice(set, get),
  ...talkSlice(set, get),
  ...automationSlice(set, get),
  ...fieldSlice(set, get),
  ...aiSlice(set, get),
  ...deskSlice(set, get),
  ...officeSlice(set, get),
  ...calendarSlice(set, get),
  ...phoneSlice(set, get),
  ...watchSlice(set, get),
  ...waSlice(set, get),
  ...partsSlice(set, get),
  ...settingsSlice(set, get),
  mode: 'demo',
  sidebarCollapsed: false,
  searchOpen: false,
  dialerOpen: false,
  dialerPrefill: '',
  toasts: [],
  demoRevision: 0,
  visitor: 0,
  activeTutorialId: null,
  tutorialStep: 0,
  completedTutorials: [],
  completionCardId: null,
  helpMode: false,
  activeHelpKey: null,

  setMode: (mode) => set({ mode }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSearchOpen: (searchOpen) => set(searchOpen ? { searchOpen, dialerOpen: false, dialerPrefill: '' } : { searchOpen }),
  openDialer: (prefill = '') => set({ dialerOpen: true, dialerPrefill: prefill }),
  closeDialer: () => set({ dialerOpen: false, dialerPrefill: '' }),
  pushToast: (t) => {
    const id = ++toastSeq;
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }));
    setTimeout(() => get().dismissToast(id), t.wrote ? 9000 : 3800);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),

  // ── Tutorial Mode (Arcade-style guided walkthroughs) ───────────────────────────────
  // All state is in-memory; resetDemo() clears it along with the seeded data.
  startTutorial: (id) =>
    set({ activeTutorialId: id, tutorialStep: 0, completionCardId: null, mode: 'tutorial' }),
  tutorialNext: () => set((s) => ({ tutorialStep: s.tutorialStep + 1 })),
  tutorialBack: () => set((s) => ({ tutorialStep: Math.max(0, s.tutorialStep - 1) })),
  exitTutorial: () => set({ activeTutorialId: null, tutorialStep: 0 }),
  completeTutorial: (id) =>
    set((s) => ({
      activeTutorialId: null,
      tutorialStep: 0,
      completionCardId: id,
      completedTutorials: s.completedTutorials.includes(id)
        ? s.completedTutorials
        : [...s.completedTutorials, id],
    })),
  dismissCompletion: () => set({ completionCardId: null }),

  // ── Contextual help ("What is this?") ──────────────────────────────────────
  // Additive slice for the future help popover (Developer 2). Turning help mode
  // off also clears any open explanation so the two never get out of sync.
  toggleHelpMode: () =>
    set((s) => (s.helpMode ? { helpMode: false, activeHelpKey: null } : { helpMode: true })),
  openHelp: (key) => set({ activeHelpKey: key }),
  closeHelp: () => set({ activeHelpKey: null }),

  resetDemo: () => {
    if (nothingSince(get())) return;
    const demoRevision = get().demoRevision + 1;
    setClock();
    set({
      ...untouched(),
      ...fresh(),
      ...plainParts(),
      ...plainSettings(),
      plan: HOME_PLAN,
      focus: null,
      clock: 0,
      lastTick: Date.now(),
      pace: { ms: 0 },
      demoRevision,
      visitor: get().visitor + 1,
      activeTutorialId: null,
      tutorialStep: 0,
      completedTutorials: [],
      completionCardId: null,
      helpMode: false,
      activeHelpKey: null,
    });
    begun = get(); hot = true; setTimeout(() => { hot = false; }, 0);
  },

  addContact: (input) => {
    const id = makeId('c_new'), firm = input.companyId ? undefined : firmBy(get(), input.email); /* by the email, when that switch is on */
    if (firm) input = { ...input, companyId: firm.id ?? get().addCompany({ name: firm.name, domain: firm.domain, createdBy: 'Kleegr, by the email' }).id };
    const contact: Contact = {
      id,
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      companyId: input.companyId,
      tags: input.tags ?? ['lead'],
      source: input.source,
      ownerId: input.ownerId ?? 'u_me',
      dnd: input.dnd ?? false,
      createdAt: new Date().toISOString(),
      lastActivityAt: new Date().toISOString(),
      customFields: input.customFields ?? {},
    };
    set((s) => {
      const companies = input.companyId
        ? s.companies.map((co) =>
            co.id === input.companyId ? { ...co, contactIds: [...co.contactIds, id] } : co,
          )
        : s.companies;
      return { contacts: [contact, ...s.contacts], companies };
    });
    get().pushToast({ title: 'Contact created', description: `${contact.firstName} ${contact.lastName}`.trim(), variant: 'success' });
    get().emit('contact.created', { contactId: id });
    return contact;
  },

  updateContact: (id, patch) => {
    const owner = get().contacts.find((c) => c.id === id)?.ownerId;
    set((s) => {
      const companyChanged = Object.prototype.hasOwnProperty.call(patch, 'companyId');
      const nextCompanyId =
        patch.companyId && s.companies.some((company) => company.id === patch.companyId)
          ? patch.companyId
          : undefined;
      return {
        contacts: s.contacts.map((c) =>
          c.id === id
            ? {
                ...c,
                ...patch,
                ...(companyChanged ? { companyId: nextCompanyId } : {}),
                id: c.id,
                lastActivityAt: new Date().toISOString(),
              }
            : c,
        ),
        companies: companyChanged
          ? s.companies.map((company) => ({
              ...company,
              contactIds:
                company.id === nextCompanyId
                  ? Array.from(new Set([...company.contactIds.filter((contactId) => contactId !== id), id]))
                  : company.contactIds.filter((contactId) => contactId !== id),
            }))
          : s.companies,
      };
    });
    if (patch.ownerId && patch.ownerId !== owner) set((s) => contactsMoved(s, [id], patch.ownerId!));
  },

  removeContacts: (ids) => {
    const target = new Set(ids);
    set((s) => {
      const removedConversationIds = new Set(
        s.conversations
          .filter((conversation) => target.has(conversation.contactId))
          .map((conversation) => conversation.id),
      );

      return {
        contacts: s.contacts.filter((contact) => !target.has(contact.id)),
        companies: s.companies.map((company) => ({
          ...company,
          contactIds: company.contactIds.filter((contactId) => !target.has(contactId)),
        })),
        conversations: s.conversations.filter(
          (conversation) => !target.has(conversation.contactId),
        ),
        messages: s.messages.filter(
          (message) => !removedConversationIds.has(message.conversationId),
        ),
      };
    });
  },

  addTagToContacts: (ids, tag) => {
    const clean = tag.trim();
    if (!clean) return;
    const target = new Set(ids);
    set((s) => ({
      contacts: s.contacts.map((c) =>
        target.has(c.id) && !c.tags.includes(clean) ? { ...c, tags: [...c.tags, clean] } : c,
      ),
    }));
    ids.forEach((contactId) => get().emit('tag.added', { contactId, only: clean }));
  },

  removeTagFromContacts: (ids, tag) => {
    const target = new Set(ids);
    set((s) => ({
      contacts: s.contacts.map((c) =>
        target.has(c.id) ? { ...c, tags: c.tags.filter((t) => t !== tag) } : c,
      ),
    }));
  },

  assignOwnerToContacts: (ids, ownerId) => {
    const target = new Set(ids);
    set((s) => ({
      contacts: s.contacts.map((c) => (target.has(c.id) ? { ...c, ownerId } : c)),
    }));
    set((s) => contactsMoved(s, ids, ownerId));
  },

  addCompany: (input) => {
    const company: Company = {
      ...input,
      id: makeId('co_new'),
      name: input.name.trim(),
      industry: input.industry?.trim() || undefined,
      website: input.website?.trim() || undefined,
      phone: input.phone?.trim() || undefined,
      createdBy: input.createdBy ?? get().users.find((u) => u.isCurrentUser)?.name,
      contactIds: [],
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ companies: [company, ...s.companies] }));
    get().pushToast({ title: 'Company added', description: `${company.name} was added.`, variant: 'success' });
    return company;
  },

  updateCompany: (id, patch) => set((s) => ({ companies: s.companies.map((c) => (c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c)) })),

  removeCompanies: (ids) => set((s) => ({ companies: s.companies.filter((c) => !ids.includes(c.id)), contacts: s.contacts.map((c) => (c.companyId && ids.includes(c.companyId) ? { ...c, companyId: undefined } : c)) })),

  setContactCompany: (contactId, companyId) => {
    const state = get();
    if (!state.contacts.some((contact) => contact.id === contactId)) return;
    const validCompanyId = companyId && state.companies.some((company) => company.id === companyId)
      ? companyId
      : undefined;
    set((s) => ({
      contacts: s.contacts.map((contact) =>
        contact.id === contactId
          ? { ...contact, companyId: validCompanyId, lastActivityAt: new Date().toISOString() }
          : contact,
      ),
      companies: s.companies.map((company) => ({
        ...company,
        contactIds:
          company.id === validCompanyId
            ? Array.from(new Set([...company.contactIds.filter((id) => id !== contactId), contactId]))
            : company.contactIds.filter((id) => id !== contactId),
      })),
    }));
  },

  startConversation: (input) => {
    const state = get();
    const contact = state.contacts.find((item) => item.id === input.contactId);
    if (!contact) throw new Error(`Cannot start a conversation for unknown contact ${input.contactId}`);
    const createdAt = new Date().toISOString();
    const conversationId = makeId('conv');
    const message: Message = {
      id: makeId('msg'),
      conversationId,
      direction: 'outbound',
      channel: input.channel,
      subject: input.subject?.trim() || undefined,
      body: input.body.trim(),
      createdAt,
      status: 'sent',
    };
    const conversation: Conversation = {
      id: conversationId,
      contactId: input.contactId,
      channel: input.channel,
      unread: false,
      starred: false,
      lastMessageAt: createdAt,
      assignedTo: state.users.find((user) => user.isCurrentUser)?.id ?? state.users[0]?.id,
      messageIds: [message.id],
    };
    set((s) => ({
      conversations: [conversation, ...s.conversations],
      messages: [...s.messages, message],
      contacts: s.contacts.map((item) =>
        item.id === input.contactId ? { ...item, lastActivityAt: createdAt } : item,
      ),
    }));
    return conversation;
  },

  sendMessage: (conversationId, body, options) => {
    const cleanBody = body.trim();
    if (!cleanBody) return;
    const conv = get().conversations.find((c) => c.id === conversationId);
    if (!conv) return;
    const channel = options?.channel ?? conv.channel;
    const msg: Message = {
      id: makeId('msg'),
      conversationId,
      direction: 'outbound',
      channel,
      subject: options?.subject?.trim() || undefined,
      attachments: options?.attachments?.length ? [...options.attachments] : undefined,
      cc: options?.cc?.length ? [...options.cc] : undefined,
      bcc: options?.bcc?.length ? [...options.bcc] : undefined,
      replyTo: options?.replyTo,
      voice: options?.voice,
      body: cleanBody,
      createdAt: new Date().toISOString(),
      status: 'delivered',
      by: get().users.find((u) => u.isCurrentUser)?.id,
    };
    set((s) => ({
      messages: [...s.messages, msg],
      conversations: s.conversations.map((c) =>
        c.id === conversationId
          ? { ...c, channel, messageIds: [...c.messageIds, msg.id], lastMessageAt: msg.createdAt, unread: false }
          : c,
      ),
      contacts: s.contacts.map((contact) =>
        contact.id === conv.contactId ? { ...contact, lastActivityAt: msg.createdAt } : contact,
      ),
    }));
    return msg;
  },

  appendInboundReply: (conversationId, body, channelOverride) => {
    const cleanBody = body.trim();
    if (!cleanBody) return;
    const conv = get().conversations.find((c) => c.id === conversationId);
    if (!conv) return;
    const channel = channelOverride ?? conv.channel;
    const msg: Message = {
      id: makeId('msg'),
      conversationId,
      direction: 'inbound',
      channel,
      body: cleanBody,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({
      messages: [...s.messages, msg],
      conversations: s.conversations.map((c) =>
        c.id === conversationId
          ? { ...c, channel, messageIds: [...c.messageIds, msg.id], lastMessageAt: msg.createdAt, unread: true }
          : c,
      ),
      contacts: s.contacts.map((contact) =>
        contact.id === conv.contactId ? { ...contact, lastActivityAt: msg.createdAt } : contact,
      ),
    }));
    get().heard(conv.contactId, msg);
    return msg;
  },

  updateMessageStatus: (messageId, status) =>
    set((s) => ({
      messages: s.messages.map((message) =>
        message.id === messageId && message.direction === 'outbound'
          ? { ...message, status }
          : message,
      ),
    })),

  markConversationRead: (conversationId) =>
    set((s) => ({
      conversations: s.conversations.map((c) => (c.id === conversationId ? { ...c, unread: false } : c)),
    })),

  setConversationUnread: (conversationId, unread) =>
    set((s) => ({
      conversations: s.conversations.map((conversation) =>
        conversation.id === conversationId ? { ...conversation, unread } : conversation,
      ),
    })),

  toggleConversationStar: (conversationId) =>
    set((s) => ({
      conversations: s.conversations.map((conversation) =>
        conversation.id === conversationId
          ? { ...conversation, starred: !conversation.starred }
          : conversation,
      ),
    })),

  removeConversation: (conversationId) =>
    set((s) => ({
      conversations: s.conversations.filter((conversation) => conversation.id !== conversationId),
      messages: s.messages.filter((message) => message.conversationId !== conversationId),
    })),

  moveOpportunity: (opportunityId, toStageId) => {
    const s = get(), was = s.opportunities.find((o) => o.id === opportunityId), pipe = s.pipelines.find((p) => p.stages.some((x) => x.id === toStageId));
    if (!was || !pipe || was.stageId === toStageId) return;
    get().updateOpportunity(opportunityId, { stageId: toStageId, pipelineId: pipe.id, status: statusAt(pipe, toStageId), lastActivityAt: nowIso() });
  },

  addOpportunity: (input) => {
    const nowIso = new Date().toISOString();
    const state = get();
    const contact = state.contacts.find((c) => c.id === input.contactId);
    // "Allow duplicate opportunities" is off: whoever stands there already stays, and nobody gets a second card
    const there = state.prefs.find((p) => p.id === 'deal.twice')?.value === false ? state.opportunities.find((o) => o.contactId === input.contactId && o.pipelineId === input.pipelineId && o.status === 'open') : undefined;
    if (there) { state.pushToast({ title: 'Stands there already', description: `"${there.name}" is open. Duplicate opportunities are switched off.`, variant: 'info' }); return there; }
    const company = contact?.companyId ? state.companies.find((co) => co.id === contact.companyId) : undefined;
    const ownerId =
      input.ownerId ??
      givenTo(state, input.contactId) ?? // somebody new who was given out: his card stands with the same one
      state.users.find((u) => u.isCurrentUser)?.id ??
      state.users[0]?.id ??
      'u_me';
    const opp: Opportunity = {
      id: makeId('opp_new'),
      name: input.name.trim() || (contact ? `${contact.firstName} ${contact.lastName}` : 'New Opportunity'),
      contactId: input.contactId,
      businessName: input.businessName?.trim() || company?.name,
      pipelineId: input.pipelineId,
      stageId: input.stageId,
      monetaryValue: input.monetaryValue ?? 0,
      status: input.status ?? 'open',
      ownerId,
      followers: input.followers ?? [],
      source: input.source?.trim() || undefined,
      tags: input.tags ?? [],
      activity: { calls: 0, sms: 0, emails: 0, notes: 0, tasks: 0, appointments: 0 },
      lastActivityAt: nowIso,
      createdBy: state.users.find((u) => u.id === ownerId)?.name ?? 'You',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    set((s) => ({ opportunities: [opp, ...s.opportunities] }));
    get().pushToast({ title: 'Opportunity created', description: opp.name, variant: 'success' });
    get().emit('deal.created', { contactId: opp.contactId, only: get().pipelines.find((p) => p.id === opp.pipelineId)?.name, ref: { kind: 'opportunity', id: opp.id } });
    return opp;
  },

  updateOpportunity: (id, patch) => {
    const was = get().opportunities.find((o) => o.id === id);
    if (!was) return;
    set((s) => ({
      opportunities: s.opportunities.map((o) =>
        o.id === id ? { ...o, ...patch, ...stepped(o, patch, nowIso()), id: o.id, updatedAt: nowIso() } : o,
      ),
    }));
    if (patch.ownerId && patch.ownerId !== was.ownerId) set((s) => dealMoved(s, was, patch.ownerId!));
    const ref = { kind: 'opportunity' as const, id };
    const stage = get().pipelines.flatMap((p) => p.stages).find((x) => x.id === patch.stageId);
    if (stage && patch.stageId !== was.stageId) get().emit('deal.stage', { contactId: was.contactId, only: stage.name, ref });
    if (patch.status && patch.status !== was.status && (patch.status === 'won' || patch.status === 'lost')) get().emit(patch.status === 'won' ? 'deal.won' : 'deal.lost', { contactId: was.contactId, ref });
  },

  removeOpportunity: (id) =>
    set((s) => ({ opportunities: s.opportunities.filter((o) => o.id !== id) })),

  removeOpportunities: (ids) => {
    const target = new Set(ids);
    set((s) => ({ opportunities: s.opportunities.filter((o) => !target.has(o.id)) }));
  },

  bulkUpdateOpportunities: (ids, patch) => {
    const target = new Set(ids);
    const nowIso = new Date().toISOString();
    set((s) => ({
      opportunities: s.opportunities.map((o) =>
        target.has(o.id) ? { ...o, ...patch, ...stepped(o, patch, nowIso), id: o.id, updatedAt: nowIso } : o,
      ),
    }));
  },

  bookAppointment: (input) => {
    get().addAppointment(input);
  },

  addAppointment: (input) => {
    // nobody named: the calendar says who it is. A class has its own length, and "everybody together" is everybody.
    const c = input.blocked ? undefined : get().calendars.find((x) => x.id === input.calendarId), from = +new Date(input.startTime), to = c?.kind === 'class' ? from + minutesOf(c) * 60_000 : +new Date(input.endTime);
    const auto = c && (!input.userId || c.kind === 'together') ? whoTakes(get(), c, from, to, { serviceId: input.serviceId }) : {}, userId = input.userId ?? auto.userId ?? 'u_me', rest = input.withIds ?? [auto.userId, ...(auto.withIds ?? [])].filter((id): id is ID => !!id && id !== userId && c?.kind === 'together');
    const appt: Appointment = { ...input, id: makeId('appt_new'), userId, withIds: rest.length ? rest : undefined, endTime: new Date(to).toISOString(), status: input.status ?? 'confirmed', createdAt: nowIso() };
    set((s) => ({ appointments: [...s.appointments, appt].sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)) }));
    if (appt.blocked) return appt;
    get().pushToast({ title: 'Appointment booked', description: `${appt.title}, ${spoken(appt.startTime)}`, variant: 'success' });
    get().happened(appt.contactId, 'appointment', `${appt.title}, ${spoken(appt.startTime)}`, { kind: 'appointment', id: appt.id });
    get().emit('appointment.booked', { contactId: appt.contactId, ref: { kind: 'appointment', id: appt.id }, vars: { when: spoken(appt.startTime), service: appt.title } });
    noteAbout(get, appt.id, 'booked'); return appt;
  },

  updateAppointment: (id, patch, o) => {
    const was = get().appointments.find((a) => a.id === id);
    if (!was) return;
    set((s) => ({
      appointments: s.appointments
        .map((appointment) =>
          appointment.id === id ? { ...appointment, ...patch, ...(patch.startTime && patch.startTime !== was.startTime && !was.blocked ? { moved: [...(was.moved ?? []), { from: was.startTime, at: new Date().toISOString() }] } : {}), id: appointment.id } : appointment,
        )
        .sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)),
      visits: along(s, was, patch),
    }));
    if (was.blocked) return;
    const ref = { kind: 'appointment' as const, id }, vars = { when: spoken(patch.startTime ?? was.startTime), service: patch.title ?? was.title };
    if (patch.startTime && patch.startTime !== was.startTime) get().happened(was.contactId, 'appointment', `Moved to ${vars.when}: ${vars.service}`, ref);
    if (!o?.quiet) { if (patch.startTime && patch.startTime !== was.startTime) noteAbout(get, id, 'moved'); if (patch.status === 'cancelled' && was.status !== 'cancelled') noteAbout(get, id, 'cancelled'); }
    if (patch.status && patch.status !== was.status) {
      if (patch.status === 'cancelled') get().happened(was.contactId, 'appointment', `Cancelled: ${vars.service}, ${vars.when}`, ref);
      const kind = ({ cancelled: 'appointment.cancelled', no_show: 'appointment.noshow', showed: 'appointment.done' } as const)[patch.status as 'showed'];
      if (kind) get().emit(kind, { contactId: was.contactId, ref, vars });
    }
  },

  removeAppointment: (id) =>
    set((s) => ({ appointments: s.appointments.filter((appointment) => appointment.id !== id) })),

  addTask: (input) => {
    const state = get();
    const task: Task = {
      id: makeId('task'),
      title: input.title.trim() || 'New task',
      description: input.description?.trim() || undefined,
      dueDate: input.dueDate,
      assigneeId:
        input.assigneeId ??
        state.users.find((user) => user.isCurrentUser)?.id ??
        state.users[0]?.id ??
        'u_me',
      contactId: input.contactId,
      priority: input.priority ?? 'medium',
      status: input.column === 'done' ? 'completed' : input.status ?? 'open',
      column: input.column ?? (input.status === 'completed' ? 'done' : 'todo'),
      projectId: input.projectId,
      repeats: input.repeats,
      dealId: input.dealId,
      rowId: input.rowId,
      steps: input.steps ?? [],
      comments: [],
      createdAt: nowIso(),
    };
    set((s) => ({ tasks: [task, ...s.tasks] }));
    if (!input.quiet) get().pushToast({ title: 'Task added', description: task.title, variant: 'success' });
    return task;
  },

  updateTask: (id, patch) =>
    set((s) => ({
      tasks: s.tasks.map((task) =>
        task.id === id
          ? { ...task, ...patch, id: task.id, ...(patch.column ? { status: patch.column === 'done' ? 'completed' as const : 'open' as const } : patch.status ? { column: patch.status === 'completed' ? 'done' as const : task.column === 'done' ? 'todo' as const : task.column } : {}) }
          : task,
      ),
    })),

  removeTask: (id) =>
    set((s) => ({ tasks: s.tasks.filter((task) => task.id !== id) })),

  toggleTask: (taskId) => get().moveTask(taskId, get().tasks.find((t) => t.id === taskId)?.status === 'open' ? 'done' : 'todo'),

  markAllNotificationsRead: () =>
    set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
});
});

/** The rest of what an automation can start from: seen by looking at what changed. */
useStore.subscribe(watchStarts);
/** Once a second: whatever fell due happens (reminders, waits, late bills). */
if (typeof window !== 'undefined') window.setInterval(() => useStore.getState().tick(), 1000);
keepFirst(useStore.getState());
