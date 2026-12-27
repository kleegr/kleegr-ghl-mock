/** Settings: one address per page. The old addresses lead to where the thing stands now. */
import type { ComponentType } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Apps } from './Apps';
import { AuditLogs } from './AuditLogs';
import { BusinessProfile } from './BusinessProfile';
import { Email } from './Email';
import { Fields } from './Fields';
import { Objects } from './Objects';
import { Phones } from './Phones';
import { Preferences } from './Preferences';
import { Profile } from './Profile';
import { Marketplace } from './Market';
import { Billing, Labs, PrivateIntegrations, Providers } from './Tech';
import { UserPage } from './UserPage';
import { Users } from './Users';
import { Values } from './Values';
import { WhatsApp } from './WhatsApp';

const PAGES: Record<string, ComponentType> = { business: BusinessProfile, profile: Profile, staff: Users, phones: Phones, email: Email, whatsapp: WhatsApp, integrations: Apps, preferences: Preferences, log: AuditLogs, fields: Fields, values: Values, objects: Objects, billing: Billing, private: PrivateIntegrations, apps: Marketplace, providers: Providers, labs: Labs };
const MOVED: Record<string, string> = { 'my-staff': '/settings/staff', 'custom-fields': '/settings/fields', 'custom-values': '/settings/values', tags: '/contacts?tab=tags', pipelines: '/opportunities?tab=pipelines', calendars: '/calendars?tab=settings' };

export function Settings() {
  const { section = 'business', id } = useParams(), Page = id ? UserPage : PAGES[section];
  if (!Page) return <Navigate replace to={section === 'notifications' ? '/settings/profile?tab=bells' : MOVED[section] ?? '/settings/business'} />;
  return <div data-tour="settings.page" className="min-h-full"><Page /></div>;
}
