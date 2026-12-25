/** Idea 4: just say it. An empty stand, its lane builds it in this folder (idea.ts, shared.tsx). */
import { Space, useBall } from '../shared';

export function Low() {
  useBall(null);
  return <Space><p className="sp-stand">4. just say it</p></Space>;
}
