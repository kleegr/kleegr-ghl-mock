/** What customers may say no to, one thing at a time, instead of everything at once. */
import { useState } from 'react';
import { ArrowRight, Plus, SquarePen, Trash2 } from 'lucide-react';
import type { Subscription } from '@/data/settings';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { BOX, Grid, Head, Line, Note, Sheet, Sign, Switch } from './ui';
import { usePref } from './usePref';

export function Preferences() {
  usePagePath('Preference Management Hub'); const s = useStore(), go = useGo(), [link, setLink] = usePref('email.preferences', true), [form, setForm] = useState<Subscription | 'new' | null>(null), no = s.contacts.filter((c) => c.dnd).length;
  return (
    <Sheet>
      <Head title="Preference management hub"><Button size="lg" data-tour="settings.addConfig" onClick={() => setForm('new')}><Plus size={17} />Create subscription type</Button></Head>
      <label data-tour="settings.toggles" className="mb-4 mt-7 flex items-center gap-2.5 text-sm text-ink-strong"><Switch on={link} onFlip={() => setLink(!link)} label="Add preference management link to email footer" />Add preference management link to email footer</label>
      <Note>Preference settings don't apply to transaction and notification emails.</Note>
      <h2 className="mb-3 mt-5 text-base font-semibold text-ink">Subscription types</h2>
      <Grid tour="settings.configSection" rows={s.subscriptions} empty="No subscription types yet. Create the first one." cols={[{ name: 'Name', width: '28%' }, { name: 'What customers read' }, { name: 'Customers can pick it', right: true, width: '190px' }, { name: 'Actions', right: true, width: '120px' }]} draw={(x) => [<b key="n" className="font-medium text-ink">{x.name}</b>, x.about, <Switch key="s" on={x.on} onFlip={() => s.updateSubscription(x.id, { on: !x.on })} label={`${x.name} can be picked`} />, <span key="a" className="inline-flex"><Sign label={`Edit ${x.name}`} onPress={() => setForm(x)}><SquarePen size={16} /></Sign><Sign bad label={`Delete ${x.name}`} onPress={() => s.removeSubscription(x.id)}><Trash2 size={16} /></Sign></span>]} />
      <button onClick={() => go('/contacts')} className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand-link hover:underline">{no} {no === 1 ? 'customer wants' : 'customers want'} no messages at all<ArrowRight size={14} /></button>
      {form && <Form it={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
    </Sheet>
  );
}
function Form({ it, onClose }: { it?: Subscription; onClose: () => void }) {
  const s = useStore(), [name, setName] = useState(it?.name ?? ''), [about, setAbout] = useState(it?.about ?? '');
  return <Modal open onClose={onClose} size="sm" title={it ? `Edit ${it.name}` : 'Create subscription type'} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim()} onClick={() => { if (it) s.updateSubscription(it.id, { name: name.trim(), about: about.trim() }); else s.addSubscription(name.trim(), about.trim()); onClose(); }}>{it ? 'Save' : 'Create'}</Button></>}><div className="space-y-4"><Line label="Name" need><input autoFocus className={BOX} value={name} placeholder="Reminders" onChange={(e) => setName(e.target.value)} /></Line><Line label="What customers read"><input className={BOX} value={about} placeholder="When it's time to come again" onChange={(e) => setAbout(e.target.value)} /></Line></div></Modal>;
}
