/**
 * Every single order, too, is seen being done: before it happens his hand goes to the button it would be done with (or to the line it's about) and taps it, and then the light goes to what
 * changed. Which button: by its name for the ones where nothing else would tell, else the one on that page that says so itself ("Create Coupon", "Add contact", "New").
 * It never waits and never holds anything up: no such button in sight, and the order simply happens.
 */
import { find } from '@/assistant/hand';
import type { Args } from '@/assistant/types';

/** The buttons that say too little about themselves, or stand beside one that says the same. */
export const BUTTON: Record<string, string> = {
  'contact.add': 'contacts.addButton', 'contact.bring': 'Import', 'calendar.book': 'calendars.bookButton', 'calendar.block': 'calendars.bookButton', 'deal.add': 'opportunities.add', 'invoice.make': 'payments.createInvoice', 'estimate.make': 'payments.createEstimate', 'paper.make': 'payments.createDocument', 'link.make': 'payments.createLink',
  'message.send': 'conversations.composer', 'message.later': 'conversations.composer', 'text.many': 'marketing.newCampaign', 'email.many': 'marketing.newCampaign', 'mailing.send': 'marketing.newCampaign', 'message.many': 'conversations.composer', 'automation.make': 'automations.addButton', 'review.ask': 'reputation.requestButton', 'task.add': 'tasks.addButton', 'post.write': 'social.new', 'staff.new': 'settings.addConfig',
  'form.make': 'form.new', 'page.make': 'studio.box', 'page.template': 'sites.newSite', 'giftcard.sell': 'Create Gift Card', 'whatsapp.write': 'New chat', 'whatsapp.ask': 'New chat', 'blog.write': 'Create blog', 'mail.connect': 'Connect Gmail', 'prospect.find': 'Add prospect', 'form.ask': 'form.new', 'automation.publish': 'automations.publishToggle', 'coupon.make': 'payments.createCoupon', 'price.change': 'payments.createProduct', 'agent.new': 'ai.createAgent', 'knowledge.make': 'knowledge.create', 'customfield.make': 'settings.addConfig', 'board.make': 'opportunities.createPipelineBtn', 'smartlist.make': 'contacts.newList', 'job.make': 'field.jobs.new', 'worked.add': 'field.times.add', 'call.again': 'topbar.dialer', 'phone.call': 'topbar.dialer',
};
/** The tab where that button stands, when the order itself only knows the big page. */
export const AT: Record<string, string> = { 'invoice.make': '/payments?tab=invoices', 'estimate.make': '/payments?tab=estimates', 'coupon.make': '/payments?tab=coupons', 'link.make': '/payments?tab=links', 'giftcard.sell': '/payments?tab=gift-cards', 'board.make': '/opportunities?tab=pipelines', 'mailkind.make': '/marketing/email?tab=templates', 'staff.new': '/settings/staff', 'agent.new': '/ai/conversation?tab=agents', 'template.make': '/documents?part=templates' };
const MAKES = /^(?:make|add|new|book|post)$/, SAYS = /^(?:\+ ?)?(?:new|create|add|book|write|upload|start|connect|invite|build)\b/i;
const flat = (e: Element) => (e.getAttribute('aria-label') || (e as HTMLElement).innerText || '').replace(/\s+/g, ' ').trim();
const there = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && !(e as HTMLButtonElement).disabled; };
/** What the commands call it, and what the page does. */
const ALSO: Record<string, RegExp> = { deal: /opportunit/i, contact: /contact/i, page: /website|site|page/i, paper: /document/i, staff: /user|employee/i, lesson: /course/i, group: /communit/i, calgroup: /group/i, whatsapp: /chat/i, worked: /entry/i, rental: /listing/i, faces: /view/i, score: /rule/i, meetplace: /location/i, brand: /design kit/i, project: /project|space/i, area: /area/i, file: /upload|file/i, mail: /gmail|outlook|mail/i, prospect: /prospect/i, remind: /reminder/i, pickup: /pickup/i, zone: /zone/i, stars: /review/i, collection: /collection/i, team: /conversation/i, turn: /^add$/i, giftcard: /gift/i, template: /template/i, billfield: /field/i, qr: /qr/i, clicks: /link/i, mailing: /campaign|email/i, voice: /agent/i, partner: /affiliate/i, customfield: /field/i, room: /room/i, board: /pipeline/i, smartlist: /smart list/i, price: /product|service/i, sequence: /sequence/i, clip: /testimonial/i, mailkind: /template/i, word: /value/i, knowledge: /knowledge/i, hoursplan: /schedule|plan|hours/i };

/** The button for this command on the page that stands there now, or the line it's about. */
export function tapOf(name: string, a: Args, page: ParentNode | null = document.querySelector('[data-shell] main') ?? document.querySelector('main')): HTMLElement | null {
  const [area, verb] = name.split('.'), own = BUTTON[name]; if (own) { const e = find(own); if (e) return e; } if (!page) return null;
  if (MAKES.test(verb)) {
    const thing = ALSO[area] ?? new RegExp(area.replace(/s$/, ''), 'i'); let best: HTMLElement | null = null, score = 0;
    for (const e of page.querySelectorAll<HTMLElement>('button,a')) { const w = flat(e); if (!w || w.length > 44 || !SAYS.test(w) || !there(e) || e.closest('[data-id]')) continue; const its = thing.test(w) || thing.test(e.getAttribute('data-tour') ?? ''); if (!its && !/^(?:\+ ?)?(?:new|create|add)(?: new)?$/i.test(w)) continue; /* "Create Agent" isn't the button for a rule */ const s = 1 + (its ? 2 : 0) + (/^(?:\+ ?)?(?:new|create|add)\b/i.test(w) ? 0.5 : 0) + (/\bwith ai|folder|import|smart list\b/i.test(w) && !thing.test(w) ? -1 : 0); if (s > score) { score = s; best = e; } }
    return best;
  }
  // a change or a goodbye: the line it's about, when it's one and stands there
  for (const k of ['which', 'who', 'what', 'name']) { const v = a[k]; if (typeof v !== 'string' || v.length < 3 || v.length > 60 || /^(?:all|every|the last|the first|it|them|those|these)\b/i.test(v)) continue; const e = find({ text: v }), row = e?.closest<HTMLElement>('[data-id],tr,li'); if (e && page.contains(e)) return row && page.contains(row) ? row : e; }
  return null;
}
