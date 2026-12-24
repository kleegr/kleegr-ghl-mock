/** His own addresses, and short ones that lead somewhere. */
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { copy, Drawer, Field, INPUT, Page, Pill, say, Table } from '../office/kit';

const TABS = [{ id: 'domains', label: 'Domains' }, { id: 'redirects', label: 'URL Redirect' }];
export function UrlRedirects() {
  const [tab, setTab] = useState('domains'), domains = useStore((s) => s.domains), redirects = useStore((s) => s.redirects), a = useStore((s) => s.account), pages = useStore((s) => s.pages), { addTo, changeIn, dropFrom } = useStore.getState(), [make, setMake] = useState<{ id?: string; from: string; to: string } | null>(null), [name, setName] = useState<string | null>(null);
  usePagePath('Domains', TABS, tab, setTab);
  const save = () => { if (!make?.from.trim()) return; const from = `/${make.from.trim().toLowerCase().replace(/^\/+/, '').replace(/[^a-z0-9/-]+/g, '-')}`; if (make.id) changeIn('redirects', make.id, { from, to: make.to }); else addTo('redirects', { from, to: make.to, used: 0 }); setMake(null); say('Saved', `${a.website}${from}`); };
  return (
    <Page title="Domains" tabs={TABS} active={tab} onTab={setTab} right={tab === 'domains' ? <Button onClick={() => setName('')}><Plus size={16} />Add a domain</Button> : <Button onClick={() => setMake({ from: '', to: '/book' })}><Plus size={16} />New redirect</Button>}>
      <div className="mx-auto max-w-[1100px]">
        {tab === 'domains' ? <Table rows={domains} cols={[{ head: 'Domain', wide: true, cell: (d) => <b className="font-semibold">{d.name}</b> }, { head: 'For', cell: (d) => d.for }, { head: 'Status', cell: (d) => <Pill tone={d.ok ? 'green' : 'orange'}>{d.ok ? 'Connected' : 'Waiting for the settings'}</Pill> }]} menu={(d) => [...(d.ok ? [] : [{ label: 'Check again', run: () => { changeIn('domains', d.id, { ok: true }); say('Connected', d.name); } }]), { label: 'Delete', bad: true, run: () => dropFrom('domains', d.id) }]} />
          : <Table rows={redirects} onRow={(r) => setMake(r)} cols={[{ head: 'Address', wide: true, cell: (r) => <b className="font-semibold">{a.website}{r.from}</b> }, { head: 'Leads to', cell: (r) => <span className="text-ink-muted">{r.to}</span> }, { head: 'Used', right: true, cell: (r) => r.used }]} menu={(r) => [{ label: 'Change', run: () => setMake(r) }, { label: 'Copy', run: () => copy(`${a.website}${r.from}`, 'Link copied') }, { label: 'Delete', bad: true, run: () => dropFrom('redirects', r.id) }]} />}
        {make && <Drawer open onClose={() => setMake(null)} title={make.id ? 'Change the redirect' : 'New redirect'} foot={<Button disabled={!make.from.trim()} onClick={save}>Save</Button>}><div className="space-y-4"><Field label="Short address"><input autoFocus className={INPUT} value={make.from} onChange={(e) => setMake({ ...make, from: e.target.value })} placeholder="/offer" /></Field><Field label="Leads to"><select className={INPUT} value={make.to} onChange={(e) => setMake({ ...make, to: e.target.value })}>{[...new Set(['/book', '/review', make.to, ...pages.map((p) => p.slug)])].map((x) => <option key={x}>{x}</option>)}</select></Field></div></Drawer>}
        {name !== null && <Drawer open onClose={() => setName(null)} title="Add a domain" foot={<Button disabled={!/\w+\.\w+/.test(name)} onClick={() => { addTo('domains', { name: name.trim().toLowerCase().replace(/^https?:\/\//, ''), for: 'Website', ok: false }); setName(null); say('Added', 'Two settings at your domain company, and it\'s connected.'); }}>Add</Button>}><Field label="Domain"><input autoFocus className={INPUT} value={name} onChange={(e) => setName(e.target.value)} placeholder={`www.${domains[0]?.name ?? ''}`} /></Field></Drawer>}
      </div>
    </Page>
  );
}
