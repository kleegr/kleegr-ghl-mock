/** His files: put away, renamed, moved into folders, given to a customer, deleted, one, some or all. */
import { Big, plainKind, rows, str } from '@/assistant/rows';
import type { Command, Ctx } from '@/assistant/types';
import { byDay, ruled, type Kind } from '@/assistant/which';
import type { MediaFile } from '@/data/office';
import { nowIso } from '@/store/base';
import type { StoreState } from '@/store/useStore';
import { fullName } from '@/utils';

const whose = (s: StoreState, f: MediaFile) => { const c = s.contacts.find((x) => x.id === f.contactId); return c ? fullName(c).trim() : ''; };
const files = (s: StoreState): Kind<MediaFile> => plainKind<MediaFile>('file', 'files', s.files, (f) => f.name, { also: (f) => `${whose(s, f)} ${f.folder}`, came: (f) => +new Date(f.at), size: (f) => f.kb, hint: 'Say its name, a folder, or a customer.', rule: (w) => ruled<MediaFile>(s.files, w, [
  ...[...new Set(s.files.map((f) => f.folder))].map((x): [RegExp, () => (f: MediaFile) => boolean] => [new RegExp(`\\b(in |from |folder )${/^(pictures?|videos?)$/i.test(x) ? '' : '?'}(the )?(folder )?${x.toLowerCase().replace(/[^a-z0-9 ]/g, '.')}( folder)?\\b`), () => (f) => f.folder === x]),
  [/\b(pictures?|photos?|images?)\b/, () => (f) => f.kind === 'picture'], [/\bpdfs?\b/, () => (f) => f.kind === 'pdf'], [/\bvideos?\b/, () => (f) => f.kind === 'video'], [/\b(sheets?|excel|spreadsheets?)\b/, () => (f) => f.kind === 'sheet'], [/\bbefore pictures?\b/, () => (f) => /before/i.test(f.name)], byDay<MediaFile>((f) => f.at, '(?:from |since )?'),
], (f) => `${f.name} ${whose(s, f)}`, undefined, /^(files?|folder)$/) });
const folder = (c: Ctx, w: string) => c.store().files.find((f) => f.folder.toLowerCase() === w.toLowerCase())?.folder ?? Big(w.replace(/^(the |a |new )*(folder )?/i, '').replace(/ folder$/i, ''));

export const commands: Command[] = [
  { name: 'file.add', does: 'puts a file in: a picture, a price list, a letter', needs: { name: '', 'folder?': '', 'who?': 'which customer it belongs to' }, screen: '/media', async run(a, c) { const n = str(a.name), ext = n.match(/\.(\w{3,4})$/)?.[1]?.toLowerCase(), kind: MediaFile['kind'] = /mp4|mov/.test(ext ?? '') || /video/i.test(n) ? 'video' : /xls|csv/.test(ext ?? '') || /sheet|excel/i.test(n) ? 'sheet' : /pdf|doc/.test(ext ?? '') || /letter|list|paper|contract|agreement|permit/i.test(n) ? 'pdf' : 'picture', p = str(a.who) ? c.find(str(a.who)) : undefined, x = c.store().addTo('files', { name: Big(ext ? n : `${n}.${{ picture: 'jpg', pdf: 'pdf', sheet: 'xlsx', video: 'mp4' }[kind]}`), folder: str(a.folder) ? folder(c, str(a.folder)) : { picture: 'Pictures', pdf: 'Papers', sheet: 'Papers', video: 'Videos' }[kind], kind, kb: 240, at: nowIso(), contactId: p?.id }); await c.hand.ring({ id: x.id }); return { did: `"${x.name}" is in the folder ${x.folder}${p ? `, and at ${fullName(p)}` : ''}`, point: { id: x.id } }; } },
  ...rows<MediaFile>({ area: 'file', alone: true, kind: files, screen: '/media', like: '"all the pictures", "everything in Papers", "Klein\'s", "older than a month"', line: (f, s) => `"${f.name}", folder ${f.folder}${whose(s, f) ? `, ${whose(s, f)}` : ''}`, put: (c, id, p) => c.store().changeIn('files', id, p), drop: (c, id) => c.store().dropFrom('files', id),
    set: { name: ['', (v, f) => ({ name: /\.\w{3,4}$/.test(v) ? Big(v) : `${Big(v)}${f.name.match(/\.\w{3,4}$/)?.[0] ?? ''}` })], folder: ['which folder they go into, also a new one', (v, _f, c) => ({ folder: folder(c, v) })], who: ['which customer they belong to, or nobody', (v, _f, c) => ({ contactId: /^(nobody|none|no)$/i.test(v) ? undefined : c.find(v).id })] },
    copy: (c, f, name) => c.store().addTo('files', { ...f, name: name ? `${name}${f.name.match(/\.\w{3,4}$/)?.[0] ?? ''}` : f.name.replace(/(\.\w{3,4})?$/, ' (copy)$1'), at: nowIso() }) }),
];
