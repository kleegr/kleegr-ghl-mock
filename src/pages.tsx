/** Every page and its address, once: the whole Kleegr shows them (App.tsx), and a piece on the empty canvas is cut out of the same ones (canvas/Win.tsx). */
import { Navigate, Route, useLocation } from 'react-router-dom';
import { Dashboard } from '@/modules/dashboard/Dashboard';
import { Conversations } from '@/modules/conversations/more/Parts';
import { Contacts } from '@/modules/contacts/Contacts';
import { Opportunities } from '@/modules/opportunities/Opportunities';
import { Calendars } from '@/modules/calendars/Calendars';
import { Affiliates } from '@/modules/marketing/partners/Affiliates';
import { Prospecting } from '@/modules/marketing/find/Prospecting';
import { AgentTemplates } from '@/modules/ai/Templates';
import { CreatorStudio } from '@/modules/studio/CreatorStudio';
import { Marketing } from '@/modules/marketing/Marketing';
import { Automations } from '@/modules/automations/Automations';
import { Watch } from '@/modules/watch';
import { Sites } from '@/modules/sites/Sites';
import { BookPage } from '@/modules/booking/BookPage';
import { RentPage } from '@/modules/booking/RentPage';
import { LivePage } from '@/modules/sites/LivePage';
import { Reputation } from '@/modules/reputation/Reputation';
import { Reporting } from '@/modules/reporting/Reporting';
import { Payments } from '@/modules/payments/Payments';
import { Phone } from '@/modules/phone/Phone';
import { Statuses } from '@/modules/whatsapp/Statuses';
import { WhatsApp } from '@/modules/whatsapp/app/WhatsApp';
import { KleegrMail } from '@/modules/linked/Mail';
import { Media } from '@/modules/media/Media';
import { Settings } from '@/modules/settings/Settings';
import { Guides } from '@/modules/guides/Guides';
import { Tickets } from '@/modules/tickets/Tickets';
import { Productivity } from '@/modules/productivity/Productivity';
import { NewTasks } from '@/modules/newtasks/Tasks';
import { HelpDesk } from '@/modules/newdesk/HelpDesk';
import { REAL, realPath } from '@/data/real';
import { isFresh } from '@/data/which';
import { AIStudio } from '@/modules/ai/AIStudio';
import { AskAI } from '@/modules/ai/AskAI';
import { ConversationAI } from '@/modules/ai/ConversationAI';
import { VoiceAI } from '@/modules/ai/VoiceAI';
import { ManagedAgents } from '@/modules/ai/ManagedAgents';
import { Knowledge } from '@/modules/ai/Knowledge';
import { AgentHealth } from '@/modules/ai/AgentHealth';
import { AgentLogs } from '@/modules/ai/AgentLogs';
import { AIUsage } from '@/modules/ai/AIUsage';
import { Content } from '@/modules/ai/more/Content';
import { UrlRedirects } from '@/modules/urls/UrlRedirects';
import { Launchpad } from '@/modules/launchpad/Launchpad';
import { Memberships } from '@/modules/memberships/Memberships';
import { MobileApp } from '@/modules/mobile/MobileApp';
import { Placeholder } from '@/modules/placeholder/Placeholder';
import { OwnListPage, OwnPage } from '@/parts/OwnList';
import { Home as FieldHome } from '@/modules/field/Home';
import { Schedule } from '@/modules/field/schedule/Schedule';
import { Visits } from '@/modules/field/Visits';
import { Jobs } from '@/modules/field/Jobs';
import { Requests } from '@/modules/field/Requests';
import { Estimates as FieldEstimates, Invoices as FieldInvoices } from '@/modules/field/Bills';
import { Timesheets } from '@/modules/field/Timesheets';
import { ServicesStaff } from '@/modules/field/ServicesStaff';
import { FieldSettings } from '@/modules/field/FieldSettings';
import { Special } from '@/modules/special/Special';

/** A page the real Kleegr doesn't have leads to the real one of the same thing. */
function Real() { const at = useLocation(); return <Navigate to={realPath(at.pathname + at.search)} replace />; }

export const PAGES = (
  <>
      <Route path="/" element={<Dashboard />} />
<Route path="/special" element={REAL ? <Real /> : <Special />} />
<Route path="/conversations" element={<Conversations />} />
<Route path="/contacts" element={<Contacts />} />
<Route path="/opportunities" element={<Opportunities />} />
<Route path="/calendars" element={<Calendars />} />
<Route path="/marketing/email" element={<Marketing type="email" />} />
<Route path="/marketing/affiliates" element={<Affiliates />} />
<Route path="/marketing/prospecting" element={<Prospecting />} />
<Route path="/ai/templates" element={<AgentTemplates />} />
<Route path="/creator-studio" element={<CreatorStudio />} />
<Route path="/marketing/sms" element={<Marketing key="sms" type="sms" />} />
<Route path="/automations" element={<Automations />} />
<Route path="/automations/workflow/:workflowId" element={<Automations />} />
<Route path="/watch" element={REAL ? <Real /> : <Watch />} />
<Route path="/sites" element={<Sites />} />
<Route path="/book" element={<BookPage />} />
<Route path="/rent" element={<RentPage />} />
<Route path="/book/:slug" element={<BookPage />} />
<Route path="/sites/:slug" element={<LivePage />} />
<Route path="/reputation" element={<Reputation />} />
<Route path="/reporting" element={<Reporting />} />
<Route path="/payments" element={<Payments />} />
<Route path="/phone" element={<Phone />} />
<Route path="/mail" element={<KleegrMail />} />
<Route path="/whatsapp" element={<WhatsApp />} />
<Route path="/whatsapp-status" element={<Statuses />} />
{/* Tasks & Projects consolidated into Productivity. /tasks is kept as a
    hidden compatibility redirect (the smoke test asserts the literal
    "/tasks" is still declared here). */}
<Route path="/tasks" element={<Navigate to="/productivity" replace />} />
<Route path="/productivity" element={isFresh() ? <NewTasks /> : <Productivity />} />
<Route path="/tickets" element={isFresh() ? <HelpDesk /> : <Tickets />} />
<Route path="/integrations" element={<Navigate replace to="/settings/integrations" />} />
<Route path="/media" element={<Media />} />
<Route path="/settings" element={<Settings />} />
<Route path="/settings/:section" element={<Settings />} />
<Route path="/settings/staff/:id" element={<Settings />} />
<Route path="/guides" element={REAL ? <Real /> : <Guides />} />
{/* Kleegr workspaces reproduced with fictional, demo-safe content. */}
<Route path="/launchpad" element={<Launchpad />} />
<Route path="/memberships" element={<Memberships />} />
<Route path="/ask-ai" element={<AskAI />} />
<Route path="/ai/managed" element={<ManagedAgents />} />
<Route path="/ai/managed/:agentId" element={<ManagedAgents />} />
<Route path="/ai/voice" element={<VoiceAI />} />
<Route path="/ai/voice/:agentId" element={<VoiceAI />} />
<Route path="/ai/conversation" element={<ConversationAI />} />
<Route path="/ai/conversation/:agentId" element={<ConversationAI />} />
<Route path="/ai/logs" element={<AgentLogs />} />
<Route path="/ai/health" element={<AgentHealth />} />
<Route path="/ai/content" element={<Content />} />
<Route path="/ai/usage" element={<AIUsage />} />
<Route path="/ai/knowledge" element={<Knowledge />} />
<Route path="/ai-studio" element={<AIStudio />} />
<Route path="/ai-studio/:pageId" element={<AIStudio />} />
<Route path="/ai-studio/:pageId/live" element={<AIStudio live />} />
<Route path="/ai-agents" element={<Navigate to="/ai/conversation" replace />} />
<Route path="/urls" element={<UrlRedirects />} />
<Route path="/onboardings" element={<Navigate to="/productivity?tab=projects" replace />} />
<Route path="/mobile-app" element={<MobileApp />} />
<Route path="/lists/:id" element={<OwnListPage />} />
<Route path="/own/:id" element={<OwnPage />} />
{/* Foundation routes for upcoming module workstreams (polished placeholders). */}
<Route path="/companies" element={<Placeholder />} />
<Route path="/documents" element={<Payments />} />
<Route path="/field-services" element={<FieldHome />} />
<Route path="/field-services/schedule" element={<Schedule />} />
<Route path="/field-services/visits" element={<Visits />} />
<Route path="/field-services/jobs" element={<Jobs />} />
<Route path="/field-services/requests" element={<Requests />} />
<Route path="/field-services/estimates" element={<FieldEstimates />} />
<Route path="/field-services/invoices" element={<FieldInvoices />} />
<Route path="/field-services/timesheets" element={<Timesheets />} />
<Route path="/field-services/services" element={<ServicesStaff />} />
<Route path="/field-services/settings" element={<FieldSettings />} />
<Route path="*" element={<Navigate to="/" replace />} />
  </>
);
