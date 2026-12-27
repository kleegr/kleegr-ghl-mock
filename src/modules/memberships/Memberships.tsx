/** Client Apps: the portal, courses, the group, events, certificates. */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, ChevronDown, EllipsisVertical, Megaphone, Sparkles, Users } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { newId, nowIso } from '@/store/base';
import { usePagePath, useTab } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { useFocus } from '@/utils/useFocus';
import { AREA, copy, Dots, Drawer, Field, Page, Pill, say, usd } from '../office/kit';
import { PhotoArt } from '../sites/PhotoArt';
import { AppBuilder } from './AppBuilder';
import { Credentials } from './Credentials';
import { Events } from './Events';
import { Portal } from './Portal';
import { MyRoom, RoomSettings, TeamRooms } from './Room';
import { courseFrom } from './course';
import { CourseRoom } from './more/CourseRoom';
import { Groups } from './more/Groups';
import { courseCover } from './more/Learn';
import { CourseBoard, CourseSettings, News, Offers, Progress, Talk, useCourseList } from './more/CourseMore';

const TABS = [{ id: 'portal', label: 'Client Portal' }, { id: 'courses', label: 'Courses' }, { id: 'communities', label: 'Communities' }, { id: 'events', label: 'Events' }, { id: 'credentials', label: 'Credentials' }, { id: 'room', label: 'My room' }, { id: 'rooms', label: 'Team rooms' }, { id: 'room-settings', label: 'Meeting Room' }, { id: 'builder', label: 'Client App Builder' }];
export function Memberships() {
  const [tab, setTab] = useTab(TABS, 'portal'), [open, setOpen] = useState<ID | null>(null);
  useFocus(['course', 'login', 'event'], (id, kind) => { setTab(kind === 'course' ? 'courses' : kind === 'event' ? 'events' : 'portal'); setOpen(kind !== 'login' || useStore.getState().contacts.some((c) => c.id === id) ? id ?? null : null); });
  usePagePath('Client Apps', TABS, tab, (t) => { setTab(t); setOpen(null); });
  return <Page title={TABS.find((t) => t.id === tab)?.label ?? ''}><div>{tab === 'portal' && <Portal open={open} setOpen={setOpen} />}{tab === 'courses' && <Courses key={open ?? ''} first={open} />}{tab === 'communities' && <Groups />}{tab === 'events' && <Events key={open ?? ''} first={open} />}{tab === 'credentials' && <Credentials />}{tab === 'room' && <MyRoom />}{tab === 'rooms' && <TeamRooms />}{tab === 'room-settings' && <RoomSettings />}{tab === 'builder' && <AppBuilder />}</div></Page>;
}

function Courses({ first }: { first: ID | null }) {
  const l = useStore((s) => s.courses), a = useStore((s) => s.account), contacts = useStore((s) => s.contacts), { addTo, changeIn, dropFrom, joinCourse, write } = useStore.getState(), [open, setOpen] = useState<ID | null>(first), [tab, setTab] = useState<'lessons' | 'people'>('lessons'), [at, setAt] = useState(0), [ask, setAsk] = useState<string | null>(null), [who, setWho] = useState(''), c = l.find((x) => x.id === open), lesson = c?.lessons[at];
  const list = useCourseList(l), [sp] = useSearchParams(), nav = useNavigate(), said = sp.get('part') as PartOf | null, part: PartOf = said && COURSE.some((x) => x[0] === said) ? said : 'all', setPart = (p: PartOf) => nav(`/memberships?tab=courses${p === 'all' ? '' : `&part=${p}`}`), [order, setOrder] = useState(false), [bring, setBring] = useState<string | null>(null), copyOf = (x: (typeof l)[number]) => { const { id: _, ...r } = x; void _; addTo('courses', { ...r, name: `${x.name}, copy`, published: false, students: [], createdAt: nowIso(), lessons: x.lessons.map((q) => ({ ...q, id: newId('ls') })) }); say('Copied'); };
  const build = () => { const x = addTo('courses', courseFrom((ask ?? '').trim())); setAsk(null); setAt(0); setOpen(x.id); };
  const scratch = () => { const x = addTo('courses', { name: 'New course', about: '', price: 0, published: false, lessons: [{ id: newId('ls'), title: 'First lesson', minutes: 5, text: '' }], students: [], createdAt: nowIso() }); setAt(0); setOpen(x.id); }, take = () => { const l_ = (bring ?? '').split(/\n+/).map((x) => x.trim()).filter(Boolean); if (l_.length < 2) return; const x = addTo('courses', courseFrom(l_[0], l_.slice(1).map((title) => ({ title, text: '' })))); setBring(null); setAt(0); setOpen(x.id); say('The course came over', `${l_.length - 1} lessons`); };
  const set = (patch: object) => c && changeIn('courses', c.id, patch), setLesson = (patch: object) => c && lesson && set({ lessons: c.lessons.map((x) => (x.id === lesson.id ? { ...x, ...patch } : x)) });
  if (c) return <CourseRoom key={c.id} c={c} back={() => setOpen(null)} />;
  return (
    <div data-tour="courses.page">{part === 'board' ? <CourseBoard open={(id) => { setAt(0); setTab('lessons'); setOpen(id); }} /> : part === 'offers' ? <Offers /> : part === 'far' ? <Progress /> : part === 'news' ? <News /> : part === 'talk' ? <Talk /> : part === 'settings' ? <CourseSettings /> : <><div className="-mx-4 -mt-4 mb-4 border-b border-line bg-surface px-4 py-3 sm:-mx-5 sm:-mt-5 sm:px-5"><h2 className="text-lg font-semibold text-ink">Products</h2><p className="text-13 text-ink-muted">Manage or create new courses</p></div>
      <div className="mb-3 flex flex-wrap items-center gap-3"><span className="min-w-[240px] max-w-[500px] flex-1 [&>*]:!w-full">{list.find}</span><span className="flex-1" />{list.sort}<Button variant="secondary" onClick={() => setPart('news')}><Megaphone size={15} />Announcements</Button><Dots label="More options" width={210} items={[{ label: 'Manage Comments', run: () => setPart('talk') }, { label: 'Library Sorting', run: () => setOrder(true) }]}><span className="grid h-9 w-9 place-items-center rounded-md border border-line-strong bg-surface text-ink-strong"><EllipsisVertical size={16} /></span></Dots></div>
      <div className="mb-4 flex items-center justify-between"><span className="text-13 font-medium text-ink-muted">{list.rows.length} Products</span><Dots label="Create New" width={230} items={[{ label: 'Start from scratch', run: scratch }, { label: 'Import from Kajabi', run: () => setBring('') }, { label: 'Create using Ask AI', run: () => setAsk('') }]}><span className="flex h-9 items-center gap-1.5 rounded-md bg-brand px-3.5 text-sm font-semibold text-white">Create New<ChevronDown size={16} /></span></Dots></div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.rows.map((x) => { const all = x.students.length * Math.max(1, x.lessons.length), done = x.students.reduce((n, q) => n + q.done.length, 0); return <article key={x.id} data-id={x.id} role="button" tabIndex={0} onClick={() => { setAt(0); setTab('lessons'); setOpen(x.id); }} className="group cursor-pointer">{courseCover(x, a.color, 190)}<h3 className="mt-3 flex items-start gap-2 text-sm font-semibold text-ink"><span className="flex-1 group-hover:text-brand-link">{x.name}</span><span onClick={(e) => e.stopPropagation()}><Dots items={[{ label: 'Preview', run: () => nav(`/sites/learn-${x.id}`) }, { label: 'Edit Details', run: () => { setAt(0); setTab('lessons'); setOpen(x.id); } }, { label: 'Share Course', run: () => copy(`${a.website}/courses/${x.id.replace(/\W/g, '').slice(-4)}`, 'Link copied') }, { label: 'Clone', run: () => copyOf(x) }, { label: x.published ? 'Close it' : 'Open it to people', run: () => changeIn('courses', x.id, { published: !x.published }) }, { label: 'Delete', bad: true, run: () => dropFrom('courses', x.id) }]} /></span></h3><p className="mt-1.5 flex flex-wrap items-center gap-2 text-13 text-ink-muted"><span className="flex items-center gap-1.5 rounded-full bg-surface-sunken px-2.5 py-0.5"><Users size={13} />{x.students.length} members</span><span>{x.lessons.length} lessons</span><span>{x.price ? usd(x.price) : 'Free'}</span>{!x.published && <Pill>Draft</Pill>}{!!x.students.length && <span>{all ? Math.round((done / all) * 100) : 0}% done</span>}</p></article>; })}</div>
      {order && <Sorting onClose={() => setOrder(false)} />}{bring !== null && <Drawer open width={480} onClose={() => setBring(null)} title="Import from Kajabi" foot={<><Button variant="secondary" onClick={() => setBring(null)}>Cancel</Button><Button disabled={bring.split(/\n+/).filter((x) => x.trim()).length < 2} onClick={take}>Import</Button></>}><Field label="Name of the course, then its lessons, one on a line"><textarea autoFocus rows={9} className={AREA} value={bring} onChange={(e) => setBring(e.target.value)} placeholder={'Books for a small business\nWhat to keep, and what to throw out\nA bill, from start to paid\nThe end of the month'} /></Field></Drawer>}
      {ask !== null && <Drawer open onClose={() => setAsk(null)} title="Create using Ask AI" foot={<Button className="!border-[#6938ef] !bg-[#6938ef]" onClick={build}><Sparkles size={15} />Build it</Button>}><Field label="What should people learn?"><textarea autoFocus rows={3} className={AREA} value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="How to keep the books of a small business" /></Field></Drawer>}</>}
    </div>
  );
}

type PartOf = 'board' | 'all' | 'offers' | 'far' | 'settings' | 'news' | 'talk';
const COURSE: readonly (readonly [PartOf, string])[] = [['board', 'Course Dashboard'], ['all', 'Course Products'], ['offers', 'Offers'], ['far', 'Course Analytics'], ['settings', 'Course Settings'], ['talk', 'Comments'], ['news', 'Announcements']];
/** In what order the courses stand in the customer's library. */
function Sorting({ onClose }: { onClose: () => void }) {
  const l = useStore((s) => s.courses), move = (i: number, d: number) => { const n = [...l], [x] = n.splice(i, 1); n.splice(Math.max(0, i + d), 0, x); useStore.setState({ courses: n }); };
  return <Drawer open width={440} onClose={onClose} title="Library Sorting" foot={<Button onClick={() => { useStore.getState().setPref('course.sort', 'library'); onClose(); say('Saved', 'Customers see them in this order.'); }}>Save</Button>}><div className="space-y-2">{l.map((x, i) => <div key={x.id} data-id={x.id} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2.5 text-sm font-medium text-ink"><span className="w-5 text-ink-gray">{i + 1}</span><span className="flex-1">{x.name}</span><button type="button" aria-label={`${x.name} higher`} disabled={!i} onClick={() => move(i, -1)} className="grid h-8 w-8 place-items-center rounded text-ink-gray disabled:opacity-30"><ArrowUp size={15} /></button><button type="button" aria-label={`${x.name} lower`} disabled={i === l.length - 1} onClick={() => move(i, 1)} className="grid h-8 w-8 place-items-center rounded text-ink-gray disabled:opacity-30"><ArrowDown size={15} /></button></div>)}</div></Drawer>;
}
