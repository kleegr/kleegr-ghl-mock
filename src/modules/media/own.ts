/** Files somebody puts in himself. The pictures stay in this window only, in Media Storage stands the line for each. */
import type { ID } from '@/types';
import type { MediaFile } from '@/data/office';
import { nowIso } from '@/store/base';
import { useStore } from '@/store/useStore';

export const own = new Map<ID, string>();
const kindOf = (f: File): MediaFile['kind'] => (f.type.startsWith('image/') ? 'picture' : f.type.startsWith('video/') || /\.(mp4|mov|webm)$/i.test(f.name) ? 'video' : /sheet|csv|excel/.test(f.type) || /\.(csv|xlsx?)$/i.test(f.name) ? 'sheet' : /\.(png|jpe?g|webp|gif)$/i.test(f.name) ? 'picture' : 'pdf');
/** Into Media Storage, each one with its size. Gives back what stands there now. */
export function putFiles(files: File[], folder = ''): MediaFile[] {
  const { addTo } = useStore.getState();
  return files.map((f) => { const kind = kindOf(f), r = addTo('files', { name: f.name, folder: folder || (kind === 'picture' ? 'Pictures' : kind === 'video' ? 'Videos' : 'Papers'), kind, kb: Math.max(1, Math.round(f.size / 1024)), at: nowIso() }); if (kind === 'picture' || kind === 'video') { own.set(r.id, URL.createObjectURL(f)); useStore.getState().changeIn('files', r.id, {}); } return r; });
}
