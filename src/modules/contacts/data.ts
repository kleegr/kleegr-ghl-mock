/**
 * Contacts module — local demo data & domain helpers.
 *
 * Everything here is module-scoped and session-only. It deliberately lives
 * inside the Contacts workstream (rather than the shared seed) so the CRM screen
 * can be enriched without touching src/data/seed.ts. All identities are
 * demo-safe (generic labels, no real people/businesses).
 */
/* ─────────────────────────── Add-contact options ─────────────────────────── */

export const CONTACT_TYPES = ['Lead', 'Customer', 'Prospect', 'Partner'] as const;

export const TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'America/Anchorage',
  'Pacific/Honolulu',
];

export const CONTACT_SOURCES = [
  'Facebook Ads', 'Google Ads', 'Website Form', 'Referral',
  'Instagram', 'Cold Outreach', 'Walk-in', 'Webinar',
];

/* ─────────────────────────── Import wizard ─────────────────────────── */

export const IMPORT_TARGET_FIELDS = [
  { id: 'firstName', label: 'First Name' },
  { id: 'lastName', label: 'Last Name' },
  { id: 'email', label: 'Email' },
  { id: 'phone', label: 'Phone' },
  { id: 'source', label: 'Source' },
  { id: 'tags', label: 'Tags' },
  { id: 'company', label: 'Company' },
  { id: '__skip', label: 'Do not import' },
];

export interface ImportColumn {
  csvHeader: string;
  /** Suggested mapping target id (editable in step 2). */
  suggested: string;
  sample: string;
}

/** A demo-safe sample file — what a user would see after “uploading” a CSV. */
export const SAMPLE_IMPORT = {
  fileName: 'customers.csv',
  rowCount: 5,
  columns: [
    { csvHeader: 'First Name', suggested: 'firstName', sample: 'Mendy' },
    { csvHeader: 'Last Name', suggested: 'lastName', sample: 'Strauss' },
    { csvHeader: 'Email Address', suggested: 'email', sample: 'mendy.strauss@ramapopost.com' },
    { csvHeader: 'Mobile', suggested: 'phone', sample: '(845) 555-0141' },
    { csvHeader: 'Lead Source', suggested: 'source', sample: 'Website Form' },
    { csvHeader: 'Labels', suggested: 'tags', sample: 'lead; newsletter' },
    { csvHeader: 'Business', suggested: 'company', sample: 'Hillcrest Realty' },
    { csvHeader: 'Internal Note', suggested: '__skip', sample: 'imported batch 7' },
  ] as ImportColumn[],
  preview: [
    { firstName: 'Mendy', lastName: 'Strauss', email: 'mendy.strauss@ramapopost.com', phone: '(845) 555-0141', source: 'Website Form' },
    { firstName: 'Karen', lastName: 'Burke', email: 'karen.burke@hillsidemail.net', phone: '(845) 555-0163', source: 'Referral' },
    { firstName: 'Ahron', lastName: 'Fried', email: 'ahron.fried@tappanmail.com', phone: '(718) 555-0117', source: 'Google Ads' },
    { firstName: 'Suri', lastName: 'Klar', email: 'suri.klar@valleyinbox.net', phone: '(347) 555-0129', source: 'Walk-in' },
    { firstName: 'Luz', lastName: 'Ortega', email: 'luz.ortega@ramapopost.com', phone: '(845) 555-0188', source: 'Instagram' },
  ],
};
