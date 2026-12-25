/** Idea 3: be the customer. An empty stand, its lane builds it in this folder (idea.ts, shared.tsx). */
import { Space, useBall } from '../shared';

export function Low() {
  useBall(null);
  return <Space><p className="sp-stand">3. be the customer</p></Space>;
}
