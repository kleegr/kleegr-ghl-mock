/// <reference types="vite/client" />
interface ImportMetaEnv {
  /** "1" in the build that runs as plain files inside another page (npm run build:page). */
  readonly VITE_PAGE?: string;
}
