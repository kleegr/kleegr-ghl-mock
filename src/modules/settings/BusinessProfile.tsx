/** Who the business is: name, logo, address, who stands for it. A new name stands on top of the menu the same second. */
import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Info } from 'lucide-react';
import type { Account } from '@/types';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { phoneWords } from '@/components/talk/channels';
import { BOX, Card, Choose, Flip, Head, Line, Sheet, Tick } from './ui';
import { usePref } from './usePref';

const STATES = 'Connecticut Florida Maryland Michigan New-Jersey New-York Ohio Pennsylvania Other'.split(' ').map((x) => x.replace('-', ' '));
const SHORT: Record<string, string> = { CT: 'Connecticut', FL: 'Florida', MD: 'Maryland', MI: 'Michigan', NJ: 'New Jersey', NY: 'New York', OH: 'Ohio', PA: 'Pennsylvania' };
const ZONES: [string, string][] = [['America/New_York', 'GMT-05:00 America/New_York (EST)'], ['America/Chicago', 'GMT-06:00 America/Chicago (CST)'], ['America/Denver', 'GMT-07:00 America/Denver (MST)'], ['America/Los_Angeles', 'GMT-08:00 America/Los_Angeles (PST)'], ['Europe/London', 'GMT+00:00 Europe/London'], ['Asia/Jerusalem', 'GMT+02:00 Asia/Jerusalem']];
const Q = ({ words }: { words: string }) => <Info size={14} className="ml-1.5 inline text-ink-gray" aria-label={words} />;

function Logo({ id, name, line, size, wide }: { id: string; name: string; line: string; size: string; wide?: boolean }) {
  const [pic, setPic] = usePref<string>(`logo.${id}`, ''), pick = useRef<HTMLInputElement>(null), say = useStore((s) => s.pushToast);
  const take = (f?: File) => {
    if (!f) return; if (!f.type.startsWith('image/') || f.size > 2.5e6) return say({ title: 'Take a picture up to 2.5 MB', variant: 'info' });
    const r = new FileReader(); r.onload = () => { setPic(String(r.result)); say({ title: `${name} is in`, variant: 'success' }); }; r.readAsDataURL(f);
  };
  return (
    <div className="flex flex-wrap items-center gap-4 border-b border-line py-5 first:pt-0">
      <span className={cxBox(wide)}>{pic ? <img src={pic} alt={name} className="max-h-full max-w-full object-contain" /> : <ImagePlus size={18} className="text-ink-gray" />}</span>
      <span className="min-w-[180px] flex-1 text-sm"><b className="block font-medium text-ink">{name}</b><span className="block text-ink-muted">{line}</span><span className="mt-0.5 block text-xs text-ink-gray">{size}</span></span>
      <span className="flex gap-2"><input ref={pick} type="file" accept="image/*" hidden aria-label={`File for ${name}`} onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} /><Button variant="secondary" size="lg" className="!border-brand !text-brand-link" onClick={() => pick.current?.click()}>Upload</Button><Button variant="secondary" size="lg" disabled={!pic} onClick={() => setPic('')}>Remove</Button></span>
    </div>
  );
}
const cxBox = (wide?: boolean) => `grid shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface ${wide ? 'h-20 w-[120px]' : 'mx-5 h-20 w-20'}`;

export function BusinessProfile() {
  usePagePath('Business Profile');
  const account = useStore((s) => s.account), setAccount = useStore((s) => s.setAccount), say = useStore((s) => s.pushToast);
  const [f, setF] = useState<Account>(account), put = (p: Partial<Account>) => setF((x) => ({ ...x, ...p }));
  useEffect(() => setF(account), [account]);
  const [legal, setLegal] = usePref('legalName', ''), [law, setLaw] = useState(legal), [currency, setCurrency] = usePref('currency', 'USD'), [language, setLanguage] = usePref('language', 'English (United States)');
  const [country, setCountry] = usePref('country', 'United States'), [kind, setKind] = usePref('businessType', 'Limited Liability Company or Sole Proprietorship'), [idKind, setIdKind] = usePref('registrationType', 'USA: Employer Identification Number (EIN)'), [no, setNo] = usePref('notRegistered', false), [area, setArea] = usePref('regions', 'USA and Canada');
  const [first, ...rest] = f.owner.split(' '), [job, setJob] = usePref('position', 'Owner'), [repMail, setRepMail] = usePref('repEmail', ''), [double, setDouble] = usePref('contacts.double', false), [by, setBy] = usePref('contacts.first', 'Email'), [second, setSecond] = usePref('contacts.second', 'Phone');
  const [verify, setVerify] = usePref('email.verify', false), [off, setOff] = usePref('email.unsubscribe', true), [merge, setMerge] = usePref('facebook.merge', false), [late, setLate] = usePref('invoices.reminders', true);
  const save = (patch: Partial<Account>) => { if (law !== legal) setLegal(law); setAccount(patch); say({ title: 'Business profile updated', variant: 'success' }); };
  const button = (patch: () => Partial<Account>, ok = true) => <Button size="lg" disabled={!ok} onClick={() => save(patch())}>Update Information</Button>;

  return (
    <Sheet>
      <div data-tour="settings.businessProfile">
        <Head big title="Business Profile Settings" line="Manage your business profile information & settings" />
        <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
          <div className="space-y-5">
            <Card title="General Information" foot={button(() => ({ name: f.name.trim(), email: f.email, phone: f.phone, website: f.website, trade: f.trade }), !!f.name.trim())}>
              <Logo id="full" name="Full logo" wide line="Your complete logo, shown on invoices, forms and in emails." size="Wide · 350 × 180 px · up to 2.5 MB" />
              <Logo id="icon" name="Sidebar icon" line="A small square version of your logo, used when the full logo doesn't fit." size="Square · at least 128 × 128 px · up to 2.5 MB" />
              <div className="grid gap-x-4 gap-y-5 pt-5 sm:grid-cols-2">
                <Line label="Friendly Business Name" need wide><input className={BOX} value={f.name} onChange={(e) => put({ name: e.target.value })} /></Line>
                <Line label="Legal Business Name" wide hint="Enter the exact legal business name, as it's registered"><input className={BOX} value={law} placeholder={account.name} onChange={(e) => setLaw(e.target.value)} /></Line>
                <Line label="Business Email"><input type="email" className={BOX} value={f.email} onChange={(e) => put({ email: e.target.value })} /></Line>
                <Line label="Business Phone"><input className={BOX} value={phoneWords(f.phone)} onChange={(e) => put({ phone: e.target.value })} /></Line>
                <Line label="Business Website" wide><input className={BOX} value={f.website} onChange={(e) => put({ website: e.target.value })} /></Line>
                <Line label="Business Niche"><input className={BOX} value={f.trade} onChange={(e) => put({ trade: e.target.value })} /></Line>
                <Line label="Business Currency"><Choose label="Business Currency" value={currency} onChange={setCurrency} options={[['USD', 'US Dollar (USD)'], ['CAD', 'Canadian Dollar (CAD)'], ['GBP', 'British Pound (GBP)'], ['EUR', 'Euro (EUR)'], ['ILS', 'New Shekel (ILS)']]} /></Line>
              </div>
            </Card>
            <Card title="Business Information" foot={button(() => ({}))}>
              <div className="space-y-5">
                <Line label="Business Type"><Choose label="Business Type" value={kind} onChange={setKind} options={['Limited Liability Company or Sole Proprietorship', 'Partnership', 'Corporation', 'Non-profit Corporation', 'Co-operative']} /></Line>
                <Line label="Business Registration ID Type"><Choose label="Business Registration ID Type" value={idKind} onChange={setIdKind} options={['USA: Employer Identification Number (EIN)', 'Canada: Business Number (CBN)', 'Other']} /></Line>
                <Tick on={no} onFlip={() => setNo(!no)}>My business is not registered</Tick>
                <div><p className="mb-1 text-sm font-medium text-ink-strong">Business Regions of Operations</p>{['USA and Canada', 'Europe', 'Israel', 'Other places'].map((x) => { const l = area.split('|').filter(Boolean); return <Tick key={x} on={l.includes(x)} onFlip={() => setArea((l.includes(x) ? l.filter((y) => y !== x) : [...l, x]).join('|'))}>{x}</Tick>; })}</div>
              </div>
            </Card>
          </div>
          <div className="space-y-5">
            <Card label="Business Physical Address" title={<>Business Physical Address<Q words="Stands on invoices and in emails" /></>} foot={button(() => ({ street: f.street, town: f.town, zip: f.zip, state: f.state, timezone: f.timezone }))}>
              <div className="grid gap-x-4 gap-y-5 sm:grid-cols-[2fr_1fr]">
                <Line label="Street Address" wide><input className={BOX} value={f.street} onChange={(e) => put({ street: e.target.value })} /></Line>
                <Line label="City"><input className={BOX} value={f.town} onChange={(e) => put({ town: e.target.value })} /></Line>
                <Line label="Postal/Zip Code"><input className={BOX} value={f.zip} onChange={(e) => put({ zip: e.target.value })} /></Line>
                <Line label="State / Prov / Region" wide><Choose label="State" value={SHORT[f.state] ?? (STATES.includes(f.state) ? f.state : 'Other')} onChange={(v) => put({ state: Object.keys(SHORT).find((k) => SHORT[k] === v) ?? v })} options={STATES} /></Line>
                <Line label="Country" wide><Choose label="Country" value={country} onChange={setCountry} options={['United States', 'Canada', 'United Kingdom', 'Belgium', 'Israel']} /></Line>
                <Line label="Time Zone" need wide><Choose label="Time Zone" value={f.timezone} onChange={(timezone) => put({ timezone })} options={ZONES.some((z) => z[0] === f.timezone) ? ZONES : [[f.timezone, f.timezone], ...ZONES]} /></Line>
                <Line label="Platform Language" wide><Choose label="Platform Language" value={language} onChange={setLanguage} options={['English (United States)', 'English (United Kingdom)', 'Spanish', 'French']} /></Line>
              </div>
            </Card>
            <Card title="Authorized Representative" foot={button(() => ({ owner: f.owner.trim() }), !!f.owner.trim())}>
              <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                <Line label="First Name"><input className={BOX} value={first} onChange={(e) => put({ owner: [e.target.value.trimStart(), ...rest].join(' ') })} /></Line>
                <Line label="Last Name"><input className={BOX} value={rest.join(' ')} onChange={(e) => put({ owner: `${first} ${e.target.value}` })} /></Line>
                <Line label="Representative Email" wide><input type="email" className={BOX} value={repMail || f.email} onChange={(e) => setRepMail(e.target.value)} /></Line>
                <Line label="Job Position" wide><Choose label="Job Position" value={job} onChange={setJob} options={['Owner', 'CEO', 'Manager', 'General Manager', 'Office manager', 'Other']} /></Line>
              </div>
            </Card>
            <Card title="General" tour="settings.toggles">
              <Tick on={merge} onFlip={() => setMerge(!merge)}>Merge Facebook contacts by matching contact names from Messenger conversations</Tick>
              <Tick on={verify} onFlip={() => setVerify(!verify)}>Verify the email address when the first email is sent to a new contact</Tick>
              <Tick on={late} onFlip={() => setLate(!late)}>Remind customers of invoices that are late</Tick>
              <Tick on={off} onFlip={() => setOff(!off)}>Add an unsubscribe link at the foot of your emails</Tick>
              {off && <p className="ml-6 mt-1 rounded border border-line bg-surface-sunken px-3 py-2 text-13 text-ink-gray">If you no longer wish to receive these emails you may unsubscribe at any time.</p>}
            </Card>
            <Card title="Contact Deduplication Preferences">
              <Flip on={double} onFlip={() => setDouble(!double)} label="Allow Duplicate Contact" />
              <div className="mt-4 space-y-5"><Line label="Find existing contacts based on"><Choose label="Find existing contacts based on" value={by} onChange={setBy} options={['Email', 'Phone']} /></Line><Line label="Second preference for search (Optional)"><Choose label="Second preference" value={second} onChange={setSecond} options={['Phone', 'Email', 'None']} /></Line></div>
            </Card>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
