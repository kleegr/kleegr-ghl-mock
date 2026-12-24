import { BrowserRouter, MemoryRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/shell/AppShell';
import { Dashboard } from '@/modules/dashboard/Dashboard';
import { Conversations } from '@/modules/conversations/Conversations';
import { Contacts } from '@/modules/contacts/Contacts';
import { Opportunities } from '@/modules/opportunities/Opportunities';
import { Calendars } from '@/modules/calendars/Calendars';
import { Marketing } from '@/modules/marketing/Marketing';
import { Automations } from '@/modules/automations/Automations';
import { Sites } from '@/modules/sites/Sites';
import { Reputation } from '@/modules/reputation/Reputation';
import { Reporting } from '@/modules/reporting/Reporting';
import { Payments } from '@/modules/payments/Payments';
import { Phone } from '@/modules/phone/Phone';
import { Integrations } from '@/modules/integrations/Integrations';
import { Media } from '@/modules/media/Media';
import { Settings } from '@/modules/settings/Settings';
import { Guides } from '@/modules/guides/Guides';
import { Productivity } from '@/modules/productivity/Productivity';
import { AIStudio } from '@/modules/ai/AIStudio';
import { AskAI } from '@/modules/ai/AskAI';
import { ConversationAI } from '@/modules/ai/ConversationAI';
import { VoiceAI } from '@/modules/ai/VoiceAI';
import { ManagedAgents } from '@/modules/ai/ManagedAgents';
import { Knowledge } from '@/modules/ai/Knowledge';
import { AgentLogs } from '@/modules/ai/AgentLogs';
import { AIUsage } from '@/modules/ai/AIUsage';
import { Onboardings } from '@/modules/onboardings/Onboardings';
import { UrlRedirects } from '@/modules/urls/UrlRedirects';
import { Launchpad } from '@/modules/launchpad/Launchpad';
import { Memberships } from '@/modules/memberships/Memberships';
import { MobileApp } from '@/modules/mobile/MobileApp';
import { Placeholder } from '@/modules/placeholder/Placeholder';
import { Assistant } from '@/assistant/Assistant';

/** Inside another page the address can't change, so the router keeps it to itself there. */
const Router = import.meta.env.VITE_PAGE ? MemoryRouter : BrowserRouter;
/** There a page can be opened by name: put `kleegrStart = '/contacts?tab=companies'` on the window first. */
const start = () => {
  const first = (window as { kleegrStart?: string }).kleegrStart;
  return import.meta.env.VITE_PAGE && first ? { initialEntries: [first] } : {};
};

export default function App() {
  return (
    <Router {...start()}>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/conversations" element={<Conversations />} />
          <Route path="/contacts" element={<Contacts />} />
          <Route path="/opportunities" element={<Opportunities />} />
          <Route path="/calendars" element={<Calendars />} />
          <Route path="/marketing/email" element={<Marketing type="email" />} />
          <Route path="/marketing/sms" element={<Marketing type="sms" />} />
          <Route path="/automations" element={<Automations />} />
          <Route path="/automations/workflow/:workflowId" element={<Automations />} />
          <Route path="/sites" element={<Sites />} />
          <Route path="/reputation" element={<Reputation />} />
          <Route path="/reporting" element={<Reporting />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/phone" element={<Phone />} />
          {/* Tasks & Projects consolidated into Productivity. /tasks is kept as a
              hidden compatibility redirect (the smoke test asserts the literal
              "/tasks" is still declared here). */}
          <Route path="/tasks" element={<Navigate to="/productivity" replace />} />
          <Route path="/productivity" element={<Productivity />} />
          <Route path="/tickets" element={<Productivity />} />
          <Route path="/integrations" element={<Integrations />} />
          <Route path="/media" element={<Media />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/settings/:section" element={<Settings />} />
          <Route path="/guides" element={<Guides />} />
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
          <Route path="/ai/usage" element={<AIUsage />} />
          <Route path="/ai/knowledge" element={<Knowledge />} />
          <Route path="/ai-studio" element={<AIStudio />} />
          <Route path="/ai-studio/:pageId" element={<AIStudio />} />
          <Route path="/ai-studio/:pageId/live" element={<AIStudio live />} />
          <Route path="/ai-agents" element={<Navigate to="/ai/conversation" replace />} />
          <Route path="/urls" element={<UrlRedirects />} />
          <Route path="/onboardings" element={<Onboardings />} />
          <Route path="/mobile-app" element={<MobileApp />} />
          {/* Foundation routes for upcoming module workstreams (polished placeholders). */}
          <Route path="/companies" element={<Placeholder />} />
          <Route path="/documents" element={<Payments />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Assistant />
    </Router>
  );
}
