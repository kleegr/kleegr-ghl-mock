import { useParams } from 'react-router-dom';
import {
  BusinessProfile, StaffSection, CalendarsSection, PhoneSection,
  CustomFieldsSection, TagsSection, PipelinesSection, CustomValuesSection,
  NotificationsSection, IntegrationsSection,
} from './sections';

/**
 * The Settings pages. Their list stands in the menu's second column (nav.ts,
 * SETTINGS_NAV); this shows the one that's open. One file per section, so nobody
 * steps on anybody's toes.
 */
function SectionContent({ section }: { section: string }) {
  switch (section) {
    case 'business':      return <BusinessProfile />;
    case 'staff':         return <StaffSection />;
    case 'calendars':     return <CalendarsSection />;
    case 'phones':        return <PhoneSection />;
    case 'custom-fields': return <CustomFieldsSection />;
    case 'tags':          return <TagsSection />;
    case 'pipelines':     return <PipelinesSection />;
    case 'custom-values': return <CustomValuesSection />;
    case 'notifications': return <NotificationsSection />;
    case 'integrations':  return <IntegrationsSection />;
    default:              return <BusinessProfile />;
  }
}

export function SettingsLayout() {
  const params = useParams<{ section?: string }>();
  const activeSection = params.section ?? 'business';

  return (
    <div data-tour="settings.page" className="min-h-full min-w-0 bg-surface px-6 py-6 pb-10">
      <SectionContent section={activeSection} />
    </div>
  );
}
