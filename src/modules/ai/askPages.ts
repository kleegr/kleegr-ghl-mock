/** The pages one can add to a question, and what a question on each of them is about. The first topic is what it answers when the words alone say too little. */
import { pageOf, NAV } from '@/components/shell/nav';
import { hisWords } from '@/store/parts';
import { useStore } from '@/store/useStore';

export const PAGES: Record<string, { topics: string[]; ask: string }> = {
  '/': { topics: ['today', 'how'], ask: 'How was this week?' },
  '/contacts': { topics: ['new', 'source', 'best', 'quiet', 'which'], ask: 'How many new customers this month?' },
  '/conversations': { topics: ['waiting', 'silent', 'calls'], ask: 'Who\'s waiting for an answer?' },
  '/opportunities': { topics: ['deals', 'stuck', 'won'], ask: 'How much is out there all together?' },
  '/calendars': { topics: ['appointments', 'free', 'noshow'], ask: 'What\'s on for tomorrow?' },
  '/payments?tab=invoices': { topics: ['owe', 'income'], ask: 'Who owes me money?' },
  '/payments?tab=products': { topics: ['sells', 'price'], ask: 'What sells best?' },
  '/documents': { topics: ['papers'], ask: 'What isn\'t signed yet?' },
  '/field-services/schedule': { topics: ['jobs', 'crew', 'unplanned'], ask: 'Who\'s working tomorrow?' },
  '/field-services/jobs': { topics: ['jobs', 'unplanned'], ask: 'What isn\'t on the calendar yet?' },
  '/field-services/estimates': { topics: ['estimates'], ask: 'Which estimates are still open?' },
  '/field-services/invoices': { topics: ['owe', 'income'], ask: 'Who owes me money?' },
  '/field-services/timesheets': { topics: ['crew'], ask: 'How many hours did they work this week?' },
  '/automations?tab=workflows': { topics: ['rules'], ask: 'Which automations are on?' },
  '/reputation': { topics: ['reviews'], ask: 'What do they say about us?' },
  '/marketing/email?tab=emails': { topics: ['campaigns'], ask: 'How did the last campaign go?' },
  '/sites?tab=forms': { topics: ['forms'], ask: 'Who filled in a form?' },
  '/ai/logs': { topics: ['aidid', 'gaps'], ask: 'What did the AI do this week?' },
  '/ai/knowledge': { topics: ['gaps'], ask: 'What didn\'t the AI know?' },
  '/ai/usage': { topics: ['aicost'], ask: 'What does the AI cost me?' },
  '/productivity': { topics: ['tasks'], ask: 'What\'s on my list?' },
  '/tickets': { topics: ['tickets'], ask: 'Which tickets are open?' },
};
/** The name the page has in his menu. */
export const labelOf = (path: string) => { const name = pageOf(path)?.label ?? NAV.find((g) => g.path === path)?.label ?? 'Page'; return hisWords(useStore.getState())[name] ?? name; };
