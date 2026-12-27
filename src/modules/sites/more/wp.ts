/** A WordPress site that lives here: how one looks the minute it's there, new or brought over from where it stood. */
export interface Copy { id: string; at: string; why: string }
export interface WpSite { id: string; name: string; at: string; web: string; parts: { name: string; about: string; on: boolean; old?: boolean }[]; copies: Copy[]; fresh: boolean }
export function wpSite(way: 'new' | 'move', name: string, host: string): WpSite {
  const now = new Date().toISOString(), web = way === 'move' ? name.replace(/^https?:\/\//, '') : `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.${host}`;
  return { id: `wp_${Date.now()}`, name: way === 'move' ? web : name.trim(), at: now, web, fresh: true, parts: [{ name: 'Forms', about: 'Whoever writes stands in your contacts.', on: true }, { name: 'Shop', about: 'Sell from the site, paid into Kleegr.', on: false }, { name: 'Speed', about: 'Pages open in about a second.', on: true, old: true }, { name: 'Chat box', about: 'Your chat widget, on every page.', on: true }], copies: [{ id: 'c0', at: now, why: way === 'move' ? 'As it came over' : 'The first day' }] };
}
