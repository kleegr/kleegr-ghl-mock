/** Everybody who works in the system, and what each one may see. */
import { useState } from 'react';
import { Mail, Plus, SquarePen, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { User } from '@/types';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useFocus } from '@/utils/useFocus';
import { Avatar, Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { phoneWords } from '@/components/talk/channels';
import { couldTake, leaves } from './gone';
import { BOX, Choose, CopyIt, Find, Grid, Head, Line, Sheet, Sieve, Sign } from './ui';

export const typeOf = (u: User) => `Account - ${u.role}`;
export function Users() {
  usePagePath('Users');
  const go = useNavigate(), { users, addStaff, removeStaff, updateStaff, pushToast } = useStore(), [role, setRole] = useState(''), [q, setQ] = useState(''), [adding, setAdding] = useState(false), [out, setOut] = useState<User | null>(null), [heir, setHeir] = useState('');
  useFocus('staff', (id) => { if (id) go(`/settings/staff/${id}`); });
  const w = q.trim().toLowerCase(), rows = users.filter((u) => (!role || u.role === role) && (!w || `${u.name} ${u.email} ${u.phone ?? ''} ${u.id}`.toLowerCase().includes(w)));
  return (
    <Sheet>
      <div data-tour="settings.staff">
        <Head title="Users" />
        <div className="mb-2 mt-5 flex flex-wrap items-center justify-between gap-3">
          <Sieve label="User role" value={role} onPick={setRole} options={[['admin', 'Admin'], ['user', 'User']]} />
          <span className="flex items-center gap-2"><Find value={q} onChange={setQ} placeholder="name, email, phone, ids" /><Button data-tour="settings.addConfig" onClick={() => setAdding(true)}><Plus size={16} />Add user</Button></span>
        </div>
        <Grid tour="settings.configSection" rows={rows} empty="Nobody with that name." onOpen={(u) => go(`/settings/staff/${u.id}`)} cols={[{ name: 'Name', width: '28%' }, { name: 'Email', width: '28%' }, { name: 'Phone number' }, { name: 'User type' }, { name: 'Actions', right: true, width: '150px' }]} draw={(u) => [
          <span key="n" className="flex items-center gap-2.5 font-medium text-ink"><Avatar name={u.name} size="sm" /><span className="min-w-0"><span className="block truncate">{u.name}{u.isCurrentUser && <span className="ml-2 text-13 font-normal text-ink-gray">you</span>}</span>{u.title && <span className="block truncate text-xs font-normal text-ink-gray">{u.title}</span>}</span></span>,
          <span key="e" className="block min-w-0"><span className="block truncate font-medium text-ink">{u.email}</span><span className="flex items-center gap-1 text-xs text-ink-gray"><span className="truncate">id: {u.id}</span><CopyIt text={u.id} label={`Copy the id of ${u.name}`} /></span></span>, <span key="p" className="whitespace-nowrap">{phoneWords(u.phone ?? '')}</span>, <span key="t" className="rounded bg-surface-behind px-2 py-1 text-13 font-medium">{typeOf(u)}</span>,
          <span key="a" className="inline-flex"><Sign label={`Edit ${u.name}`} onPress={() => go(`/settings/staff/${u.id}`)}><SquarePen size={16} /></Sign><Sign bad label={`Delete ${u.name}`} disabled={!!u.isCurrentUser} onPress={() => setOut(u)}><Trash2 size={16} /></Sign><Sign label={`Send ${u.name} the invitation again`} disabled={!!u.isCurrentUser} onPress={() => { updateStaff(u.id, { status: 'invited' }); pushToast({ title: `${u.name} gets the invitation again`, variant: 'success' }); }}><Mail size={16} /></Sign></span>,
        ]} />
      </div>
      {adding && <Add onClose={() => setAdding(false)} onDone={(x) => { const u = addStaff({ ...x, status: 'invited' }); pushToast({ title: `${u.name} is in`, description: 'Now pick what this person may see.', variant: 'success' }); go(`/settings/staff/${u.id}?tab=rights`); }} />}
      <Modal open={!!out} onClose={() => setOut(null)} size="sm" title={`Delete ${out?.name}?`} footer={<><Button variant="secondary" onClick={() => setOut(null)}>Cancel</Button><Button variant="danger" onClick={() => { const to = users.find((u) => u.id === (heir || couldTake(useStore.getState(), out!)[0]?.id)); if (to) leaves(out!, to); else removeStaff(out!.id); pushToast({ title: `${out!.name} is out`, description: to && `${to.name} has everything now`, variant: 'success' }); setOut(null); setHeir(''); }}>Delete</Button></>}>{out && <><p className="mb-4 text-sm text-ink-muted">Customers, open jobs, appointments and tasks go to somebody else in one go.</p><Line label="Who takes over"><Choose label="Who takes over" value={heir || (couldTake(useStore.getState(), out)[0]?.id ?? '')} onChange={setHeir} options={couldTake(useStore.getState(), out).map((u): [string, string] => [u.id, u.name])} /></Line></>}</Modal>
    </Sheet>
  );
}
function Add({ onClose, onDone }: { onClose: () => void; onDone: (x: { name: string; email?: string; phone?: string; title?: string; role: User['role'] }) => void }) {
  const [f, setF] = useState({ first: '', last: '', email: '', phone: '', title: '', role: 'user' }), box = (k: 'first' | 'last' | 'email' | 'phone' | 'title', label: string, need?: boolean, wide?: boolean) => <Line label={label} need={need} wide={wide}><input autoFocus={k === 'first'} className={BOX} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></Line>;
  const name = `${f.first.trim()} ${f.last.trim()}`.trim();
  return (
    <Modal open onClose={onClose} title="Add user" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!f.first.trim()} onClick={() => onDone({ name, role: f.role as User['role'], ...(f.email && { email: f.email }), ...(f.phone && { phone: f.phone }), ...(f.title && { title: f.title }) })}>Next</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">{box('first', 'First name', true)}{box('last', 'Last name')}{box('email', 'Email', false, true)}{box('phone', 'Phone')}{box('title', 'What this person does')}<Line label="User role" wide><Choose label="User role" value={f.role} onChange={(role) => setF({ ...f, role })} options={[['user', 'User'], ['admin', 'Admin']]} /></Line></div>
    </Modal>
  );
}
