/**
 * What opens the owner of each business up, and the ONE thing to offer for what he says (lane 4, SELL.md). Nothing here comes by itself: she asks, he answers, she offers, he says yes.
 * Made by pitch-source/sell/make.py, so change it there. `node scripts/check-sell.mjs` tries it.
 */
import type { Args } from '@/canvas/types';
import type { Move } from './industries/troubles';

/** Where it comes from: a piece of a ready story (troubles.ts), with what happens on it, or a piece of the list. */
export type What = { story: string; n: number } | { piece: string; args?: Args; /** Done before it comes. */ before?: Move[]; /** What happens on it when it stands there. */ does?: Move[] };
/** What it is, so that a no counts for everything like it. */
export type Kind = 'text' | 'bill' | 'paper' | 'phone' | 'board' | 'calendar' | 'rule' | 'list' | 'reviews' | 'site' | 'team';
export interface Offer { key: string; /** His words that bring it up. */ hears: string; /** How she offers it: he can say yes or no to it. */ says: string; /** On the button. */ yes: string; /** The short word when he said yes, before it comes. */ word: string; what: What; kind: Kind }
/** One question about him, either this or that. A pick leads to an offer, or with a ? to the next question. */
export interface Ask { says: string; picks: Record<string, string> }
export interface Sell { /** `open` is the first one, `more` the one when that led nowhere or after the first thing. */ asks: Record<string, Ask>; offers: Offer[] }

/** `any`: a business nobody wrote a page for. */
export const SELL: Record<string, Sell> = {
  construction: {
    asks: {
      open: { says: 'What do you have more of right now: jobs, or prices that are out?', picks: { Jobs: '?jobs', 'Prices out there': 'quiet' } },
      jobs: { says: 'What slows them down: the customer, your guys, or the money?', picks: { 'The customer': 'extras', 'My guys': 'subs', 'The money': 'pay' } },
    },
    offers: [
      { key: 'quiet', hears: 'disappear|ghost|no answer|never call|send (out )?(a )?(price|quote|estimate)|estimates? (is|are) out|too expensive for them|prices? out', says: 'Should I ask a customer who never answered your price?', yes: 'Yes, ask', word: 'Asking now.', what: { story: 'quiet', n: 1 }, kind: 'text' },
      { key: 'write', hears: 'write (up )?(the )?(estimate|price|quote)s?|estimates? (all|at) night|kitchen table|takes me hours', says: 'Should I write up a price while you watch?', yes: 'Yes, do it', word: 'Writing it up.', what: { piece: 'estimate.card', args: { who: 'Linda Murphy' }, before: [{ do: 'estimate.make', with: { who: 'Linda Murphy', what: 'Bathroom', amount: '17500' } }] }, kind: 'bill' },
      { key: 'extras', hears: 'extras?|while you.?re at it|change(d|s)? (his|her|their) mind|never agreed|change orders?|one more thing', says: 'Want every extra signed before you start it?', yes: 'Yes, show me', word: 'Here comes the extra.', what: { story: 'extras', n: 1 }, kind: 'paper' },
      { key: 'pay', hears: 'last payment|don.?t pay|owes?|chas(e|ing)|paid late|money|collect', says: 'Should I ask somebody who owes you, nicely?', yes: 'Yes, ask', word: 'Asking, nicely.', what: { story: 'pay', n: 1 }, kind: 'bill' },
      { key: 'thirds', hears: 'deposit|up ?front|in parts|half way|draws?', says: 'Want the price in three parts, each one asked for by itself?', yes: 'Yes, show me', word: 'In three parts.', what: { piece: 'invoice.thirds' }, kind: 'bill' },
      { key: 'subs', hears: 'subs?|show up|crew|my guys|plumber|electrician|schedule|days? move|late', says: 'Want the whole job to move, and everybody to know?', yes: 'Yes, show me', word: 'Moving the days.', what: { story: 'subs', n: 1 }, kind: 'team' },
      { key: 'call', hears: 'phone|pick up|missed|voicemail|on (a|the) (ladder|roof|job)', says: 'Want to hear who picks up when you can\'t? You call.', yes: 'Yes, I call', word: 'Go ahead, call.', what: { piece: 'call' }, kind: 'phone' },
      { key: 'update', hears: 'calls me (all|every|five)|where (are|do) (you|we) (stand|hold)|what.?s happening|asks? me every day', says: 'Want your customer to see where it stands, without asking you?', yes: 'Yes, show me', word: 'This is what she sees.', what: { piece: 'portal', args: { who: 'Shmuel Weiss' } }, kind: 'site' },
    ],
  },
  'property-management': {
    asks: {
      open: { says: 'How many doors do you have, a few or a few hundred?', picks: { 'A few': '?few', 'A few hundred': '?many' } },
      few: { says: 'What gets you out of bed: the water, or the rent?', picks: { 'The water': 'water', 'The rent': 'rent' } },
      many: { says: 'Who drives you crazier, the tenants or the owners?', picks: { 'The tenants': 'water', 'The owners': 'owner' } },
    },
    offers: [
      { key: 'water', hears: 'leak|water|no heat|at night|emergenc|repairs?|super|toilet|boiler', says: 'Want to see what happens while you sleep?', yes: 'Show me', word: 'Ten at night, watch.', what: { story: 'water', n: 0 }, kind: 'text' },
      { key: 'call', hears: 'they call|calls? me|phone', says: 'Want to be the tenant? You call, somebody picks up.', yes: 'Yes, I call', word: 'Go ahead, call.', what: { piece: 'call' }, kind: 'phone' },
      { key: 'rent', hears: 'rent|don.?t pay|late|owes?|first of the month|chas', says: 'Should I ask a tenant for the rent, nicely?', yes: 'Yes, ask', word: 'Asking now.', what: { story: 'rent', n: 1 }, kind: 'bill' },
      { key: 'proof', hears: 'nobody told|never got|he says he|court|notice', says: 'Want to see every message a tenant got, with the day?', yes: 'Show me', word: 'Here\'s all of it.', what: { story: 'rent', n: 2 }, kind: 'text' },
      { key: 'empty', hears: 'empty|vacan|rent (it )?out|show(ing)?s|apartment is', says: 'Should I ask who still wants the empty one?', yes: 'Yes, ask', word: 'Asking now.', what: { story: 'empty', n: 1 }, kind: 'text' },
      { key: 'owner', hears: 'owners?|landlord|reports?|statement', says: 'Want the owner to hear it from you first?', yes: 'Yes, show me', word: 'A text to the owner.', what: { story: 'water', n: 2 }, kind: 'rule' },
      { key: 'lease', hears: 'lease|renew|runs? out|moves? out', says: 'Want to know two months before a lease ends?', yes: 'Show me', word: 'The next one that ends.', what: { piece: 'own.date' }, kind: 'list' },
      { key: 'buildings', hears: 'buildings|units|all of them|where (does|do) .* stand|overview', says: 'Want all your buildings, one line each?', yes: 'Yes, show me', word: 'Your buildings.', what: { piece: 'thing.lines', args: { what: ['Linden Court', 'Highview House', '40 Union Road', 'Elm Street 9'] } }, kind: 'list' },
    ],
  },
  'home-services': {
    asks: {
      open: { says: 'Is it just you, or do you have guys on the road?', picks: { 'Just me': '?me', 'I have guys': '?guys' } },
      me: { says: 'What gets you more: the phone, or the bills at night?', picks: { 'The phone': 'call', 'The bills': 'bill' } },
      guys: { says: 'What do they ask you all day: where to go, or who\'s first?', picks: { 'Where to go': 'day', 'Who\'s first': 'cold' } },
    },
    offers: [
      { key: 'cold', hears: 'emergenc|no heat|cold|middle of the night|at night|flood|leak', says: 'Want to see a call get solved without a drive?', yes: 'Show me', word: 'First cold morning. Watch.', what: { story: 'cold', n: 0 }, kind: 'text' },
      { key: 'onway', hears: 'where is he|where are you|when (is|does) he|wait(ing)? for (him|us)|late', says: 'Should your customer get a text when your man is coming?', yes: 'Yes, show me', word: 'One button, in the van.', what: { story: 'cold', n: 1 }, kind: 'team' },
      { key: 'bill', hears: 'bills?|invoice|at night|paperwork|write it up', says: 'Want the bill to go out when the job is done?', yes: 'Yes, show me', word: 'He\'s done. Watch.', what: { story: 'cold', n: 2 }, kind: 'bill' },
      { key: 'day', hears: 'schedule|dispatch|who goes|vans?|trucks?|techs?|my guys|route', says: 'Want to see two of your guys, side by side?', yes: 'Show me', word: 'Your guys, tomorrow.', what: { piece: 'work.day' }, kind: 'team' },
      { key: 'call', hears: 'phone|calls?|pick up|missed|under a (sink|boiler)', says: 'Want to hear who picks up for you? You call.', yes: 'Yes, I call', word: 'Go ahead, call.', what: { piece: 'call' }, kind: 'phone' },
      { key: 'quiet', hears: 'price|quote|estimate|no answer|disappear|new (boiler|unit|system)', says: 'Should I ask a customer who never answered your price?', yes: 'Yes, ask', word: 'Asking now.', what: { story: 'winter', n: 1 }, kind: 'text' },
      { key: 'pay', hears: 'don.?t pay|owes?|chas|late|collect', says: 'Should I ask somebody who owes you, nicely?', yes: 'Yes, ask', word: 'Asking, nicely.', what: { story: 'leak', n: 1 }, kind: 'bill' },
      { key: 'again', hears: 'broke(n)? again|for free|you broke|call ?back|warranty', says: 'Want to see what a customer said no to, signed?', yes: 'Show me', word: 'Here\'s his name on it.', what: { story: 'leak', n: 2 }, kind: 'paper' },
      { key: 'yearly', hears: 'maintenance|every year|service plan|check ?up|filters?', says: 'Want your customers reminded once a year, by itself?', yes: 'Yes, show me', word: 'Once a year.', what: { piece: 'own.date' }, kind: 'rule' },
    ],
  },
  insurance: {
    asks: {
      open: { says: 'What eats your day more, renewals or certificates?', picks: { Renewals: 'renew', Certificates: 'cert' } },
      more: { says: 'And who calls the ones who pay late?', picks: { 'I do': 'late', Nobody: 'late' } },
    },
    offers: [
      { key: 'renew', hears: 'renew|looking around|shop(ping)? around|went up|leaves?|leaving', says: 'Want to see who renews next, before they look around?', yes: 'Show me', word: 'The next ones.', what: { piece: 'own.date' }, kind: 'rule' },
      { key: 'cert', hears: 'certificates?|coi|proof of insurance|holder', says: 'Want to see where every certificate stands?', yes: 'Show me', word: 'All of them, one list.', what: { piece: 'own.list' }, kind: 'list' },
      { key: 'late', hears: 'late|cancel|lapse|don.?t pay|missed payment', says: 'Should I ask a client before the policy ends?', yes: 'Yes, ask', word: 'Asking now.', what: { piece: 'talk', args: { who: 'Shmuel Weiss' }, does: [{ says: 'Shmuel Weiss', words: 'My son has his license since June. Is that bad?' }, { do: 'message.send', with: { who: 'Shmuel Weiss', words: 'Hi Shmuel, your auto policy renews soon. Did anything change, a new car or a new driver?', channel: 'text' } }, { until: 'My son has his license s' }] }, kind: 'text' },
      { key: 'signed', hears: 'never told|your mistake|my son|e.?and.?o|told you|didn.?t want', says: 'Want a client\'s "no, thank you" on paper, signed?', yes: 'Yes, show me', word: 'Here\'s his name.', what: { piece: 'paper.sign', args: { who: 'Avrumy Green', what: 'Leave him off' } }, kind: 'paper' },
      { key: 'both', hears: 'only the car|house and car|bundle|cross|other policies', says: 'Should I ask a client who only has the car with you?', yes: 'Yes, ask', word: 'Asking about the house.', what: { piece: 'talk', args: { who: 'Kevin Howard' }, does: [{ says: 'Kevin Howard', words: 'I never thought of that. Can I send you what I pay now?' }, { do: 'message.send', with: { who: 'Kevin Howard', words: 'Hi Kevin, your car is with us. Who has the house? I can look at both together.', channel: 'text' } }, { until: 'I never thought of that.' }] }, kind: 'text' },
      { key: 'quote', hears: 'quote|price|no answer|think about it', says: 'Should I ask somebody who never answered your quote?', yes: 'Yes, ask', word: 'Asking now.', what: { piece: 'talk', args: { who: 'Diane Coleman' }, does: [{ says: 'Diane Coleman', words: 'Only one, is a broken pipe in it? If yes, I take it.' }, { do: 'message.send', with: { who: 'Diane Coleman', words: 'Hi Diane, any questions on the price for the house?', channel: 'text' } }, { until: 'Only one, is a broken pi' }, { rest: 1 }, { do: 'estimate.yes', with: { who: 'Diane Coleman' } }] }, kind: 'text' },
    ],
  },
  accounting: {
    asks: {
      open: { says: 'What\'s worse in the season, the papers or the phone?', picks: { 'The papers': 'papers', 'The phone': 'call' } },
      more: { says: 'How many times do you ask for the same paper?', picks: { 'Three times': 'papers', 'I stopped counting': 'papers' } },
    },
    offers: [
      { key: 'papers', hears: 'papers?|documents?|w.?2|1099|missing|send me|bank statements?|shoebox', says: 'Want it to ask for what\'s missing, by name, till it\'s in?', yes: 'Yes, show me', word: 'What\'s still missing.', what: { piece: 'rule.did', args: { name: 'A paper is missing' } }, kind: 'rule' },
      { key: 'letter', hears: 'irs|letter|notice|audit|panic', says: 'Want to see a worried client calm down in a minute?', yes: 'Show me', word: 'Sunday night. Watch.', what: { piece: 'talk', args: { who: 'Kevin Howard' }, does: [{ says: 'Kevin Howard', words: 'Oh! I thought I have to pay all of that by Monday. Thank you!' }, { do: 'message.comes-in', with: { who: 'Kevin Howard', words: 'I got a letter from the IRS. Do I owe them now??' } }, { until: 'Oh! I thought I have to ' }] }, kind: 'text' },
      { key: 'call', hears: 'phone|calls?|april|season', says: 'Want to hear who picks up in April? You call.', yes: 'Yes, I call', word: 'Go ahead, call.', what: { piece: 'call' }, kind: 'phone' },
      { key: 'where', hears: 'is it done|where.?s my|status|refund', says: 'Want clients to see where it stands, without asking you?', yes: 'Yes, show me', word: 'What he sees.', what: { piece: 'portal' }, kind: 'site' },
      { key: 'pay', hears: 'owes?|don.?t pay|my (own )?bills?|collect|late', says: 'Should I ask a client to pay your bill, nicely?', yes: 'Yes, ask', word: 'Asking, nicely.', what: { piece: 'talk', args: { who: 'Eli Mandel' }, does: [{ do: 'invoice.remind', with: { who: 'Eli Mandel', how: 'text' } }, { until: 'Paid $' }] }, kind: 'bill' },
      { key: 'sign', hears: 'sign|engagement|letter of|new clients?|price', says: 'Want the engagement letter signed on the phone?', yes: 'Yes, show me', word: 'She signs it now.', what: { piece: 'paper.sign' }, kind: 'paper' },
      { key: 'monthly', hears: 'every month|bookkeeping|monthly', says: 'Want that bill to go out by itself every month?', yes: 'Yes, show me', word: 'Every month, by itself.', what: { piece: 'invoice.monthly' }, kind: 'bill' },
    ],
  },
  'medical-dental': {
    asks: {
      open: { says: 'What hurts more, the empty chair or the phone?', picks: { 'The empty chair': 'fill', 'The phone': 'call' } },
      more: { says: 'Somebody cancels at ten. What happens to that hour?', picks: { 'It stays empty': 'fill', 'We call around': 'fill' } },
    },
    offers: [
      { key: 'fill', hears: 'cancel|no.?shows?|empty|hole|last minute|didn.?t come', says: 'Want to see that hour filled again?', yes: 'Show me', word: 'Asking who wants it.', what: { piece: 'asked', before: [{ do: 'crowd.ask', with: { words: 'Hi {first}, an hour opened up on Monday at eleven. Do you want it?', who: 'who wants to come sooner' } }] }, kind: 'text' },
      { key: 'call', hears: 'phone|calls?|front desk|window', says: 'Want to hear who picks up when nobody can? You call.', yes: 'Yes, I call', word: 'Go ahead, call.', what: { piece: 'call' }, kind: 'phone' },
      { key: 'plan', hears: 'think about it|treatment|plan|crown|didn.?t (come )?back', says: 'Should I ask a patient who said "I\'ll think about it"?', yes: 'Yes, ask', word: 'Asking now.', what: { piece: 'talk', args: { who: 'Shmuel Weiss' }, does: [{ says: 'Shmuel Weiss', words: 'Nobody told me that it pays! Yes, please.' }, { do: 'message.send', with: { who: 'Shmuel Weiss', words: 'Hi Shmuel, your insurance still pays half of the crown this year. Should I find you a time?', channel: 'text' } }, { until: 'Nobody told me that it p' }] }, kind: 'text' },
      { key: 'remind', hears: 'remind|forget|forgot|confirm', says: 'Want the reminders to go out by themselves?', yes: 'Yes, show me', word: 'The day before.', what: { piece: 'rule', args: { name: 'Tomorrow you come' } }, kind: 'rule' },
      { key: 'pay', hears: 'co.?pay|his part|balance|owes?|don.?t pay|insurance paid', says: 'Should I ask a patient for the part that\'s open?', yes: 'Yes, show me', word: 'Asking, nicely.', what: { piece: 'talk', args: { who: 'Hershy Braun' }, does: [{ do: 'invoice.remind', with: { who: 'Hershy Braun', how: 'text' } }, { until: 'Paid $' }] }, kind: 'bill' },
      { key: 'forms', hears: 'forms?|clipboard|paper(s|work)?|new patients?', says: 'Want patients to fill it in at home, on the phone?', yes: 'Yes, show me', word: 'The form he gets.', what: { piece: 'form' }, kind: 'site' },
      { key: 'recall', hears: 'six months|check ?ups?|clean(ing)?|recall|once a year', says: 'Want patients called back after six months, by itself?', yes: 'Yes, show me', word: 'Every six months.', what: { piece: 'own.date' }, kind: 'rule' },
    ],
  },
  'real-estate': {
    asks: {
      open: { says: 'Do you have more buyers now, or more houses?', picks: { Buyers: 'match', Houses: 'sign' } },
      more: { says: 'Somebody writes at eleven at night. When does she hear from you?', picks: { 'In the morning': 'sign', 'Right away': 'sign' } },
    },
    offers: [
      { key: 'sign', hears: 'at night|first|fast|leads?|zillow|sign|answer', says: 'Want to see who answers at eleven at night?', yes: 'Show me', word: 'Twenty to eleven. Watch.', what: { piece: 'talk', args: { who: 'Kevin Howard' }, does: [{ says: 'Kevin Howard', words: 'Three bedrooms. And Sunday is good!' }, { do: 'message.comes-in', with: { who: 'Kevin Howard', words: 'I saw your sign on Cedar Court. Is the house still for sale?' } }, { until: 'Three bedrooms. And Sund' }] }, kind: 'text' },
      { key: 'match', hears: 'buyers?|bedrooms|looking for|which house', says: 'Want to see who\'s looking, and for what?', yes: 'Show me', word: 'Everybody who\'s looking.', what: { piece: 'own.list', args: { list: 'Who looks' } }, kind: 'list' },
      { key: 'quiet', hears: 'nothing|disappear|no answer|thinking|saw it', says: 'Should I ask a buyer who only said "nice"?', yes: 'Yes, ask', word: 'Asking now.', what: { piece: 'talk', args: { who: 'Faigy Schwartz' }, does: [{ says: 'Faigy Schwartz', words: 'The price. For a little less we would look again.' }, { do: 'message.send', with: { who: 'Faigy Schwartz', words: 'Hi Faigy, you saw 31 Highview Road. Was it the kitchen, or the price?', channel: 'text' } }, { until: 'The price. For a little ' }] }, kind: 'text' },
      { key: 'closing', hears: 'closing|contract|inspection|deadline|falls? apart|attorney', says: 'Want to see where every closing stands?', yes: 'Show me', word: 'Your closings.', what: { piece: 'deal.board' }, kind: 'board' },
      { key: 'seller', hears: 'sellers?|what.?s happening|calls? me every day', says: 'Want every buyer asked after a showing, by itself?', yes: 'Yes, show me', word: 'After every look.', what: { piece: 'rule', args: { name: 'After they saw it' } }, kind: 'rule' },
      { key: 'show', hears: 'showings?|book|appointments?|when can', says: 'Want buyers to pick the hour themselves?', yes: 'Yes, show me', word: 'The hours they see.', what: { piece: 'book' }, kind: 'calendar' },
      { key: 'team', hears: 'my agents|who answered|team', says: 'Want to see who hasn\'t been answered yet?', yes: 'Show me', word: 'Who\'s still waiting.', what: { piece: 'inbox' }, kind: 'text' },
    ],
  },
  mortgage: {
    asks: {
      open: { says: 'What holds up your files more, the papers or the bank?', picks: { 'The papers': 'papers', 'The bank': 'files' } },
      more: { says: 'How many files do you have open right now?', picks: { 'Under ten': 'papers', More: 'files' } },
    },
    offers: [
      { key: 'papers', hears: 'papers?|pay ?stubs?|documents?|missing|conditions?|stips', says: 'Want it to ask by itself, till every paper is in?', yes: 'Yes, show me', word: 'What\'s still missing.', what: { piece: 'thing.lines' }, kind: 'text' },
      { key: 'files', hears: 'files?|loans?|where (does|do)|bank|underwrit|closing', says: 'Want all your files, one line each?', yes: 'Yes, show me', word: 'Your files, by closing day.', what: { piece: 'own.list', args: { list: 'Loans' } }, kind: 'list' },
      { key: 'lock', hears: 'lock|rate|expires?|runs? out', says: 'Want to know a week before a rate lock ends?', yes: 'Show me', word: 'The next one that ends.', what: { piece: 'own.date' }, kind: 'rule' },
      { key: 'couch', hears: 'credit|bought|car|couch|before closing', says: 'Want it to ask before closing, "anything new on credit?"', yes: 'Yes, show me', word: 'Two weeks before.', what: { piece: 'own.date', args: { list: 'Loans', field: 'Closing' }, before: [{ do: 'list.remind', with: { list: 'Loans', field: 'Closing', days: '14', to: 'customer', words: 'Hi {first}, two weeks to the closing. Anything new on credit? No new car before the key, please.' } }] }, kind: 'rule' },
      { key: 'realtor', hears: 'realtor|agent|asks me every day', says: 'Want to see which realtor sends you people?', yes: 'Show me', word: 'Who sent whom.', what: { piece: 'own.list', args: { list: 'Realtors' } }, kind: 'list' },
      { key: 'letter', hears: 'letter|pre.?approv|tonight|house they saw', says: 'Want to see a realtor ask for a letter at night?', yes: 'Show me', word: 'Ten at night. Watch.', what: { piece: 'talk', args: { who: 'Usher Reich' }, does: [{ says: 'Usher Reich', words: 'You are the best. We write the offer now.' }, { do: 'message.comes-in', with: { who: 'Usher Reich', words: 'We want to make an offer tonight. Can I get a letter?' } }, { until: 'You are the best. We wri' }] }, kind: 'text' },
      { key: 'quiet', hears: 'disappear|looking|no answer|old (clients?|leads?)', says: 'Should I ask who\'s still looking for a house?', yes: 'Yes, ask', word: 'Asking now.', what: { piece: 'talk', args: { who: 'Hershy Braun' }, does: [{ says: 'Hershy Braun', words: 'Yes! We saw one on Sunday. Is our letter still good?' }, { do: 'message.send', with: { who: 'Hershy Braun', words: 'Hi Hershy, still looking for a house?', channel: 'text' } }, { until: 'Yes! We saw one on Sunda' }] }, kind: 'text' },
    ],
  },
  'law-firm': {
    asks: {
      open: { says: 'What worries you more, a deadline or a client who doesn\'t answer?', picks: { 'A deadline': 'days', 'No answer': 'reach' } },
      more: { says: 'Somebody new calls. Who talks to him first?', picks: { Me: 'new', 'My secretary': 'new' } },
    },
    offers: [
      { key: 'days', hears: 'deadline|dates?|court|calendar|statute', says: 'Want the next deadlines, one line each?', yes: 'Yes, show me', word: 'The next days.', what: { piece: 'own.date' }, kind: 'list' },
      { key: 'reach', hears: 'doesn.?t answer|silent|can.?t reach|new phone|never told', says: 'Should I tell a client where the case stands?', yes: 'Yes, do it', word: 'Telling now.', what: { piece: 'talk', args: { who: 'Wolf Silber' }, does: [{ says: 'Wolf Silber', words: 'Thank you. That is all I wanted to know.' }, { do: 'message.send', with: { who: 'Wolf Silber', words: 'Hi Wolf, the letter to them went out. They have ten days to answer, and I write you the day I hear.', channel: 'text' } }, { until: 'Thank you. That is all I' }] }, kind: 'text' },
      { key: 'new', hears: 'new clients?|calls?|intake|consult', says: 'Want new clients to say what happened before you talk?', yes: 'Yes, show me', word: 'One question first.', what: { piece: 'form' }, kind: 'site' },
      { key: 'sign', hears: 'retainer|sign|agreement|engagement', says: 'Want the retainer signed on the phone?', yes: 'Yes, show me', word: 'He signs it now.', what: { piece: 'paper.sign' }, kind: 'paper' },
      { key: 'quick', hears: 'quick question|calls? me|all day|update', says: 'Want to see who hasn\'t heard from you in a while?', yes: 'Show me', word: 'Who heard, and when.', what: { piece: 'own.list', args: { list: 'Matters' } }, kind: 'list' },
      { key: 'pay', hears: 'bills?|owes?|don.?t pay|retainer ran out|trust', says: 'Should I ask a client to pay your bill, nicely?', yes: 'Yes, ask', word: 'Asking, nicely.', what: { piece: 'talk', args: { who: 'Burich Ackerman' }, does: [{ do: 'invoice.remind', with: { who: 'Burich Ackerman', how: 'text' } }, { until: 'Paid $' }] }, kind: 'bill' },
    ],
  },
  staffing: {
    asks: {
      open: { says: 'What do you look for right now, people or clients?', picks: { People: 'shift', Clients: 'client' } },
      more: { says: 'One can\'t come at six in the morning. How many do you call?', picks: { Ten: 'shift', 'Till one says yes': 'shift' } },
    },
    offers: [
      { key: 'shift', hears: 'can.?t come|no.?shows?|empty shift|fill|tomorrow|monday|workers?|people', says: 'Want to ask eight people at once?', yes: 'Yes, all of them', word: 'One press, eight texts.', what: { piece: 'asked', before: [{ do: 'shift.ask', with: { order: 'Lakeside Catering' } }] }, kind: 'text' },
      { key: 'client', hears: 'clients?|orders?|rates|no answer|didn.?t call back', says: 'Should I ask a company that never answered your rates?', yes: 'Yes, ask', word: 'Asking now.', what: { piece: 'talk', args: { who: 'Robert Hayes' }, does: [{ says: 'Robert Hayes', words: 'Do they bring their own shoes? If yes, send me three.' }, { do: 'message.send', with: { who: 'Robert Hayes', words: 'Hi Robert, any questions on the rates for the site clean-up?', channel: 'text' } }, { until: 'Do they bring their own ' }, { rest: 1 }, { do: 'estimate.yes', with: { who: 'Robert Hayes' } }] }, kind: 'text' },
      { key: 'hours', hears: 'hours|time ?sheets?|says four|signed', says: 'Want the hours signed by the client, same day?', yes: 'Yes, show me', word: 'He signs the hours.', what: { piece: 'paper.sign', args: { who: 'Diane Coleman', what: 'Hours to sign' } }, kind: 'paper' },
      { key: 'pay', hears: 'don.?t pay|owes?|invoice|late|payroll', says: 'Should I ask somebody who owes you, nicely?', yes: 'Yes, ask', word: 'Asking, nicely.', what: { piece: 'talk', args: { who: 'Diane Coleman' }, does: [{ do: 'invoice.remind', with: { who: 'Diane Coleman', how: 'text' } }, { until: 'Paid $' }] }, kind: 'bill' },
      { key: 'cards', hears: 'papers?|i.?9|osha|cards?|licen[cs]e|expires?', says: 'Want to know a month before a card runs out?', yes: 'Show me', word: 'The next one that ends.', what: { piece: 'own.date' }, kind: 'list' },
      { key: 'call', hears: 'five in the morning|phone|calls?', says: 'Want to hear who picks up at five? You call.', yes: 'Yes, I call', word: 'Go ahead, call.', what: { piece: 'call' }, kind: 'phone' },
      { key: 'new', hears: 'find people|apply|new people|hire', says: 'Want workers to apply from their phone?', yes: 'Yes, show me', word: 'What they fill in.', what: { piece: 'form' }, kind: 'site' },
    ],
  },
  electricians: {
    asks: {
      open: { says: 'What do you wait for more, the inspector or the customer?', picks: { 'The inspector': 'passed', 'The customer': 'half' } },
      more: { says: 'It passed. Who sends the last bill?', picks: { 'I do': 'passed', 'Whoever remembers': 'passed' } },
    },
    offers: [
      { key: 'passed', hears: 'inspect|permit|town|passed|last (part|payment|third)|stamp', says: 'Want the last bill to go out when it passed?', yes: 'Yes, show me', word: 'He was here. Watch.', what: { story: 'inspector', n: 1 }, kind: 'bill' },
      { key: 'half', hears: 'price|quote|no answer|too much|think about it', says: 'Should I ask a customer who never answered your price?', yes: 'Yes, ask', word: 'Asking now.', what: { story: 'half', n: 1 }, kind: 'text' },
      { key: 'warm', hears: 'at night|emergenc|dark|no power|smell|warm|spark', says: 'Want to see what a customer hears at ten to nine?', yes: 'Show me', word: 'Sunday night. Watch.', what: { story: 'warm', n: 1 }, kind: 'text' },
      { key: 'permits', hears: 'permits?|papers?|which town', says: 'Want every permit, one line each?', yes: 'Yes, show me', word: 'Your permits.', what: { piece: 'own.list' }, kind: 'list' },
      { key: 'found', hears: 'who did this|behind the wall|not to code|extra|found', says: 'Want the price on the customer\'s phone while you stand there?', yes: 'Yes, show me', word: 'The extra, with a price.', what: { piece: 'estimate.yes' }, kind: 'bill' },
      { key: 'signed', hears: 'meat|power (is )?off|nobody told me|damage', says: 'Want the customer to sign that the power goes off?', yes: 'Yes, show me', word: 'His name on it.', what: { story: 'inspector', n: 2 }, kind: 'paper' },
      { key: 'call', hears: 'phone|calls?|pick up', says: 'Want to hear who picks up for you? You call.', yes: 'Yes, I call', word: 'Go ahead, call.', what: { piece: 'call' }, kind: 'phone' },
    ],
  },
  'solo-contractor': {
    asks: {
      open: { says: 'What takes your evening, the phone calls or the bills?', picks: { 'The calls': 'call', 'The bills': 'bill' } },
      more: { says: 'Who picks up when you\'re on a ladder?', picks: { Nobody: 'call', 'My wife': 'call' } },
    },
    offers: [
      { key: 'call', hears: 'phone|calls?|pick up|voicemail|missed|ladder', says: 'Want to hear who picks up for you? You call.', yes: 'Yes, I call', word: 'Go ahead, call.', what: { piece: 'call' }, kind: 'phone' },
      { key: 'bill', hears: 'bills?|invoice|write|sunday|evening', says: 'Should I write a bill while you watch?', yes: 'Yes, do it', word: 'Writing it.', what: { piece: 'invoice.card', args: { who: 'Diane Coleman' }, before: [{ do: 'invoice.make', with: { who: 'Diane Coleman', what: 'Leak repair', amount: '185' } }] }, kind: 'bill' },
      { key: 'pay', hears: 'owes?|don.?t pay|small|collect|late', says: 'Should I ask somebody who owes you, nicely?', yes: 'Yes, ask', word: 'Asking, nicely.', what: { piece: 'talk', args: { who: 'Naftuli Einhorn' }, does: [{ do: 'invoice.remind', with: { who: 'Naftuli Einhorn', how: 'text' } }, { until: 'Paid $' }] }, kind: 'bill' },
      { key: 'missed', hears: 'missed|voicemail|call back|forgot', says: 'Want a text to go out when you couldn\'t pick up?', yes: 'Show me', word: 'A call you missed.', what: { piece: 'call.missed' }, kind: 'phone' },
      { key: 'book', hears: 'when can you|book|schedule|appointment', says: 'Want customers to pick a free hour themselves?', yes: 'Yes, show me', word: 'The hours they see.', what: { piece: 'book' }, kind: 'calendar' },
      { key: 'stars', hears: 'more work|customers|word of mouth|reviews?', says: 'Should I ask your last customer for a review?', yes: 'Yes, ask', word: 'Asking.', what: { piece: 'review.ask' }, kind: 'reviews' },
    ],
  },
  'auto-repair': {
    asks: {
      open: { says: 'What blocks your lift more, parts or a customer who doesn\'t answer?', picks: { Parts: 'ready', 'No answer': 'found' } },
      more: { says: 'You find more than she came for. How do you get her yes?', picks: { 'I call': 'found', 'I wait': 'found' } },
    },
    offers: [
      { key: 'found', hears: 'found|brakes?|lift|yes or no|doesn.?t (answer|pick up)|approve', says: 'Want the customer\'s yes by phone, while the car\'s up?', yes: 'Yes, show me', word: 'One button: yes.', what: { piece: 'estimate.yes' }, kind: 'bill' },
      { key: 'ready', hears: 'is it ready|ready|pick(ed)? up|where.?s my car|calls?', says: 'Should the customer get a text when the car is ready?', yes: 'Yes, show me', word: 'One press: it\'s ready.', what: { piece: 'talk', args: { who: 'Shmuel Weiss' }, does: [{ says: 'Shmuel Weiss', words: 'Good, I come at five.' }, { do: 'deal.move', with: { which: 'Shmuel Weiss', to: 'Ready' } }, { until: 'Good, I come at five.' }] }, kind: 'text' },
      { key: 'due', hears: 'oil|inspection|when is|come back|once a year|due', says: 'Want customers told when the oil is due?', yes: 'Yes, show me', word: 'The next ones due.', what: { piece: 'own.date' }, kind: 'rule' },
      { key: 'back', hears: 'still does it|for free|came back|last time|what did (we|you) do', says: 'Want to see everything one car ever had?', yes: 'Show me', word: 'This car, everything.', what: { piece: 'thing', args: { what: 'Odyssey' } }, kind: 'list' },
      { key: 'pay', hears: 'owes?|don.?t pay|paid|late', says: 'Should I ask somebody who owes you, nicely?', yes: 'Yes, ask', word: 'Asking, nicely.', what: { piece: 'talk', args: { who: 'Yanky Zimmerman' }, does: [{ do: 'invoice.remind', with: { who: 'Yanky Zimmerman', how: 'text' } }, { until: 'Paid $' }] }, kind: 'bill' },
      { key: 'book', hears: 'book|drop off|appointment|full|schedule', says: 'Want customers to pick a time to drop it off?', yes: 'Yes, show me', word: 'The times they see.', what: { piece: 'book' }, kind: 'calendar' },
      { key: 'stars', hears: 'reviews?|google|customers', says: 'Should I ask a happy customer for a review?', yes: 'Yes, ask', word: 'Asking.', what: { piece: 'review.ask' }, kind: 'reviews' },
    ],
  },
  retail: {
    asks: {
      open: { says: 'Do they ask you more by phone, or on WhatsApp?', picks: { Phone: 'call', WhatsApp: 'inbox' } },
      more: { says: 'Something new comes in. Who hears about it?', picks: { 'Whoever walks in': 'new', 'I post it': 'new' } },
    },
    offers: [
      { key: 'new', hears: 'new|collection|sale|came in|nobody knows|post|status|holiday|season', says: 'Want to text everybody who bought last season?', yes: 'Yes, all of them', word: 'One text to them.', what: { piece: 'text.many', args: { words: 'Hi {first}, the new things for spring are here. Tell me a size, and I put it aside for you.' } }, kind: 'text' },
      { key: 'inbox', hears: 'whatsapp|messages?|ask us|size|do you have', says: 'Want all the questions in one list?', yes: 'Yes, show me', word: 'Who\'s waiting.', what: { piece: 'inbox' }, kind: 'text' },
      { key: 'wait', hears: 'not in|out of|when (is|does) it come|call me when|wanted', says: 'Should a customer hear it the minute it\'s in?', yes: 'Yes, show me', word: 'It came in. Watch.', what: { piece: 'talk', args: { who: 'Malky Stern' }, does: [{ says: 'Malky Stern', words: 'On my way! Do you have it for her sister too?' }, { do: 'deal.move', with: { which: 'Malky Stern', to: 'Came in' } }, { until: 'On my way! Do you have i' }] }, kind: 'text' },
      { key: 'call', hears: 'phone|calls?|busy|line', says: 'Want to hear who picks up when it\'s full? You call.', yes: 'Yes, I call', word: 'Go ahead, call.', what: { piece: 'call' }, kind: 'phone' },
      { key: 'pickup', hears: 'pick(ed)? up|layaway|holds?|special order|alterations?', says: 'Want a text to go out before the week is over?', yes: 'Yes, show me', word: 'One more day.', what: { piece: 'rule', args: { name: 'We keep it one more day' } }, kind: 'rule' },
      { key: 'gift', hears: 'gifts?|gift cards?|coupons?', says: 'Want to sell gift cards too?', yes: 'Yes, show me', word: 'A gift card. Watch.', what: { piece: 'gift.card' }, kind: 'bill' },
      { key: 'stars', hears: 'reviews?|google|more customers', says: 'Should I ask a happy customer for a review?', yes: 'Yes, ask', word: 'Asking.', what: { piece: 'review.ask' }, kind: 'reviews' },
    ],
  },
  'e-commerce': {
    asks: {
      open: { says: 'What do they write you more, before they buy or after?', picks: { Before: 'chat', After: 'where' } },
      more: { says: 'Somebody fills a cart and goes. What happens?', picks: { Nothing: 'cart', 'A mail goes out': 'cart' } },
    },
    offers: [
      { key: 'where', hears: 'where.?s my|order|tracking|deliver|arriv|lost|after', says: 'Should I answer a customer who asks where it is?', yes: 'Yes, do it', word: 'Telling now.', what: { piece: 'talk', args: { who: 'Rachel Neuman' }, does: [{ says: 'Rachel Neuman', words: 'That was fast. Thank you!' }, { do: 'message.send', with: { who: 'Rachel Neuman', words: 'Hi Rachel, it went out yesterday. It should be with you tomorrow.', channel: 'text' } }, { until: 'That was fast. Thank you' }] }, kind: 'text' },
      { key: 'cart', hears: 'carts?|abandon|left|didn.?t (buy|finish)', says: 'Should I ask a customer who left a full cart?', yes: 'Yes, ask', word: 'One cart, still full.', what: { piece: 'cart.left' }, kind: 'text' },
      { key: 'chat', hears: 'question|before|at night|midnight|chat|help', says: 'Want to see who answers at midnight on your shop?', yes: 'Show me', word: 'Midnight. Watch.', what: { piece: 'chatbox' }, kind: 'site' },
      { key: 'back', hears: 'returns?|exchange|wrong|refund|size', says: 'Want to see what happens when a box came broken?', yes: 'Show me', word: 'It came broken. Watch.', what: { piece: 'talk', args: { who: 'Kevin Howard' }, does: [{ says: 'Kevin Howard', words: 'You send it today? Wow. Here is the picture.' }, { do: 'message.comes-in', with: { who: 'Kevin Howard', words: 'The box came broken. Two candles are in pieces.' } }, { until: 'You send it today? Wow. ' }] }, kind: 'text' },
      { key: 'again', hears: 'again|repeat|come back|old customers|last year', says: 'Want to write everybody who bought last year?', yes: 'Yes, all of them', word: 'One mail to them.', what: { piece: 'email.many', args: { words: 'Hi {first}, last year you sent our boxes to your customers. The new ones are here. Should I put some aside for you?' } }, kind: 'text' },
      { key: 'stars', hears: 'reviews?|stars|trust', says: 'Should I ask a customer whose order came for a review?', yes: 'Yes, ask', word: 'Asking.', what: { piece: 'review.ask' }, kind: 'reviews' },
    ],
  },
  restaurant: {
    asks: {
      open: { says: 'What do you want more of, tables or catering?', picks: { Tables: 'call', Catering: 'cater' } },
      more: { says: 'Somebody asks for a party for sixty. Who writes it up?', picks: { 'I do, at night': 'cater', 'Nobody has time': 'cater' } },
    },
    offers: [
      { key: 'cater', hears: 'cater|kiddush|simcha|party|event|people|quote|price', says: 'Should I write up a price while you watch?', yes: 'Yes, do it', word: 'Writing it up.', what: { piece: 'estimate.card', args: { who: 'Miriam Spitzer' }, before: [{ do: 'estimate.make', with: { who: 'Miriam Spitzer', lines: 'Family style for forty 1920, dessert table 360' } }] }, kind: 'bill' },
      { key: 'count', hears: 'count|how many|ninety|changed|last minute|final', says: 'Want it to ask for the final count by itself?', yes: 'Yes, show me', word: 'Four days before.', what: { piece: 'rule', args: { name: 'The last number' } }, kind: 'rule' },
      { key: 'deposit', hears: 'deposit|cancel|no.?shows?', says: 'Want a deposit when they book?', yes: 'Yes, show me', word: 'Held by a deposit.', what: { piece: 'book.deposit' }, kind: 'bill' },
      { key: 'call', hears: 'phone|calls?|busy|rush|take.?out', says: 'Want to hear who picks up at the busiest hour?', yes: 'Show me', word: 'Go ahead, call.', what: { piece: 'call' }, kind: 'phone' },
      { key: 'quiet', hears: 'no answer|never called|didn.?t (book|order)|disappear', says: 'Should I ask a customer who never answered your price?', yes: 'Yes, ask', word: 'Asking now.', what: { piece: 'talk', args: { who: 'Diane Coleman' }, does: [{ says: 'Diane Coleman', words: 'Can we have the kugel too? Then yes!' }, { do: 'message.send', with: { who: 'Diane Coleman', words: 'Hi Diane, any questions on the menu for your party?', channel: 'text' } }, { until: 'Can we have the kugel to' }, { rest: 1 }, { do: 'estimate.yes', with: { who: 'Diane Coleman' } }] }, kind: 'text' },
      { key: 'stars', hears: 'reviews?|google|stars|bad', says: 'Want to see one bad review get a good answer?', yes: 'Show me', word: 'The one that hurts.', what: { piece: 'review.answer' }, kind: 'reviews' },
      { key: 'again', hears: 'again|last year|come back|regular', says: 'Want to ask everybody from last year?', yes: 'Yes, all of them', word: 'One text to them.', what: { piece: 'text.many', args: { words: 'Hi {first}, last year you made your party by us. Should I keep the room for you again?' } }, kind: 'text' },
    ],
  },
  'salon-spa': {
    asks: {
      open: { says: 'What\'s harder, the phone while you work, or people who don\'t come?', picks: { 'The phone': 'call', 'They don\'t come': 'remind' } },
      more: { says: 'Before the holidays, how do you keep everybody apart?', picks: { 'A book': 'book', 'In my head': 'book' } },
    },
    offers: [
      { key: 'call', hears: 'phone|calls?|hands|pick up', says: 'Want to hear who picks up while you work? You call.', yes: 'Yes, I call', word: 'Go ahead, call.', what: { piece: 'call' }, kind: 'phone' },
      { key: 'remind', hears: 'don.?t come|no.?shows?|forgot|cancel|late', says: 'Want clients to get a text the day before?', yes: 'Yes, show me', word: 'The day before.', what: { piece: 'rule', args: { name: 'Before a fitting' } }, kind: 'rule' },
      { key: 'book', hears: 'book|yom tov|appointments?|schedule|season', says: 'Want clients to pick their time, with a deposit?', yes: 'Yes, show me', word: 'The hours they see.', what: { piece: 'book.deposit' }, kind: 'calendar' },
      { key: 'ready', hears: 'ready|pick(ed)? up|repair|lies', says: 'Should a client hear it when it\'s ready?', yes: 'Yes, show me', word: 'One press: it\'s ready.', what: { piece: 'talk', args: { who: 'Malky Stern' }, does: [{ says: 'Malky Stern', words: 'Thank you! I send my daughter in an hour.' }, { do: 'deal.move', with: { which: 'Malky Stern', to: 'Ready' } }, { until: 'Thank you! I send my dau' }] }, kind: 'text' },
      { key: 'card', hears: 'color|last time|size|what did we|remember|formula', says: 'Want to see everything about one client?', yes: 'Show me', word: 'Her page.', what: { piece: 'contact.card' }, kind: 'list' },
      { key: 'again', hears: 'come back|again|wash|every (month|few weeks)', says: 'Want clients reminded when it\'s time for a wash?', yes: 'Yes, show me', word: 'When it\'s time again.', what: { piece: 'own.date' }, kind: 'rule' },
    ],
  },
  school: {
    asks: {
      open: { says: 'What eats your time more, registration or tuition?', picks: { Registration: 'register', Tuition: 'pay' } },
      more: { says: 'The bus is late. How do the parents find out?', picks: { 'We call': 'all', 'A mail': 'all' } },
    },
    offers: [
      { key: 'register', hears: 'regist|enroll|papers?|forms?|new (students?|families)', says: 'Want parents to do it at home, on the phone?', yes: 'Yes, show me', word: 'What a mother sees.', what: { piece: 'form' }, kind: 'site' },
      { key: 'missing', hears: 'missing|didn.?t send|health form|still need', says: 'Want it to ask only the ones who miss a paper?', yes: 'Yes, show me', word: 'Who\'s missing what.', what: { piece: 'rule.did' }, kind: 'rule' },
      { key: 'pay', hears: 'tuition|late|owes?|don.?t pay|every month', says: 'Should it ask for the tuition, so you don\'t have to?', yes: 'Yes, show me', word: 'Asking, nicely.', what: { piece: 'talk' }, kind: 'bill' },
      { key: 'monthly', hears: 'monthly|every month|installments?|plan', says: 'Want the tuition to go out by itself, every month?', yes: 'Yes, show me', word: 'Every month, by itself.', what: { piece: 'invoice.monthly' }, kind: 'bill' },
      { key: 'all', hears: 'bus|snow|closed|tell (all|the) parents|email|didn.?t see', says: 'Want one text to one class?', yes: 'Yes, show me', word: 'One class, one text.', what: { piece: 'text.many' }, kind: 'text' },
      { key: 'full', hears: 'full|waiting list|places|classes?|groups?', says: 'Want to see a class with its places?', yes: 'Show me', word: 'One class.', what: { piece: 'class' }, kind: 'calendar' },
    ],
  },
  'event-venue': {
    asks: {
      open: { says: 'What\'s harder, filling the dates or the two mothers?', picks: { 'The dates': 'date', 'The mothers': 'both' } },
      more: { says: 'Somebody holds a date. How long do you wait?', picks: { 'A week': 'hold', 'Too long': 'hold' } },
    },
    offers: [
      { key: 'date', hears: 'dates?|free|calendar|book|fill|june|season', says: 'Want families to see free dates themselves?', yes: 'Yes, show me', word: 'Free dates.', what: { piece: 'book' }, kind: 'calendar' },
      { key: 'hold', hears: 'hold|deposit|never came back|reserv|wait', says: 'Want a deposit to hold the date?', yes: 'Yes, show me', word: 'Held by a deposit.', what: { piece: 'book.deposit' }, kind: 'bill' },
      { key: 'both', hears: 'mothers?|families|agreed|white|blue|changes?', says: 'Want a page that both families sign?', yes: 'Yes, show me', word: 'One page, two names.', what: { piece: 'paper.sign' }, kind: 'paper' },
      { key: 'count', hears: 'count|how many|guests|last minute|final', says: 'Want it to ask for the final count by itself?', yes: 'Yes, show me', word: 'Ten days before.', what: { piece: 'rule.say', args: { name: 'the final count' } }, kind: 'rule' },
      { key: 'thirds', hears: 'payments?|second|half|late|owes?|paid', says: 'Want the price in three parts, each asked for by itself?', yes: 'Yes, show me', word: 'In three parts.', what: { piece: 'invoice.thirds' }, kind: 'bill' },
      { key: 'quiet', hears: 'no answer|looked at|showed|disappear', says: 'Should I ask somebody who saw the hall and went quiet?', yes: 'Yes, ask', word: 'Asking now.', what: { piece: 'talk' }, kind: 'text' },
    ],
  },
  'marketing-agency': {
    asks: {
      open: { says: 'What costs you more, the changes or waiting for the client?', picks: { 'The changes': 'round', Waiting: 'wait' } },
      more: { says: 'How many rounds are in your price?', picks: { Two: 'round', 'I never said': 'round' } },
    },
    offers: [
      { key: 'round', hears: 'changes?|revisions?|rounds?|version|again', says: 'Want the third change to have a price, by itself?', yes: 'Yes, show me', word: 'Change number three.', what: { piece: 'estimate.yes' }, kind: 'bill' },
      { key: 'yes', hears: 'never said|approve|proof|sign.?off|print', says: 'Want a yes in writing before it goes to print?', yes: 'Yes, show me', word: 'A yes, with a name.', what: { piece: 'paper.sign' }, kind: 'paper' },
      { key: 'wait', hears: 'waiting|pictures?|content|send me|doesn.?t answer', says: 'Want it to ask for the logo till it\'s there?', yes: 'Yes, show me', word: 'What\'s still missing.', what: { piece: 'rule.did' }, kind: 'rule' },
      { key: 'monthly', hears: 'retainer|monthly|every month|bill', says: 'Want the retainer to go out by itself?', yes: 'Yes, show me', word: 'Every month, by itself.', what: { piece: 'invoice.monthly' }, kind: 'bill' },
      { key: 'jobs', hears: 'projects?|deadlines?|who does|team|where (is|are)', says: 'Want to see one project, with who has what?', yes: 'Show me', word: 'One project.', what: { piece: 'project' }, kind: 'team' },
      { key: 'leads', hears: 'leads|own (clients|marketing)|quote|no answer', says: 'Should I ask a customer who never answered your price?', yes: 'Yes, ask', word: 'Asking now.', what: { piece: 'talk' }, kind: 'text' },
    ],
  },
  nonprofit: {
    asks: {
      open: { says: 'What do you need more right now, hands or money?', picks: { Hands: 'hands', Money: 'last' } },
      more: { says: 'Somebody gives thirty-six dollars. When does he hear thank you?', picks: { 'Same day': 'thanks', 'When we get to it': 'thanks' } },
    },
    offers: [
      { key: 'hands', hears: 'volunteers?|drivers?|hands|help|who can|thursday', says: 'Want to ask everybody with a car, at once?', yes: 'Yes, all of them', word: 'Everybody with a car.', what: { piece: 'asked' }, kind: 'text' },
      { key: 'last', hears: 'money|donors?|donat|last year|campaign|gave|raise', says: 'Want to see who gave last year and not yet this year?', yes: 'Show me', word: 'Last year, not yet.', what: { piece: 'contact.list' }, kind: 'list' },
      { key: 'thanks', hears: 'thank|receipt|letter', says: 'Want the thank you out in the same minute, by name?', yes: 'Yes, show me', word: 'Thirty-six dollars. Watch.', what: { piece: 'talk' }, kind: 'text' },
      { key: 'pledge', hears: 'pledge|promised|said he|owes?|dinner', says: 'Want pledges reminded, softly?', yes: 'Yes, show me', word: 'A soft word.', what: { piece: 'rule', args: { name: 'a pledge' } }, kind: 'rule' },
      { key: 'case', hears: 'who gets|private|names|families|cases?', says: 'Want to pick who sees which name?', yes: 'Show me', word: 'Who sees what.', what: { piece: 'own.who' }, kind: 'team' },
      { key: 'dinner', hears: 'dinner|seats?|tables?|event|tickets?', says: 'Want to see the places for the dinner?', yes: 'Show me', word: 'The dinner.', what: { piece: 'event' }, kind: 'calendar' },
    ],
  },
  gym: {
    asks: {
      open: { says: 'What hurts more, the ones who leave or the empty classes?', picks: { 'They leave': 'gone', 'Empty classes': 'class' } },
      more: { says: 'Somebody doesn\'t come for ten days. Who notices?', picks: { Nobody: 'gone', 'The coach': 'gone' } },
    },
    offers: [
      { key: 'gone', hears: 'leave|cancel|stopped|don.?t come|february|quit|miss', says: 'Want to know after ten days who stopped coming?', yes: 'Show me', word: '"Missed you." Watch.', what: { piece: 'rule.did' }, kind: 'rule' },
      { key: 'class', hears: 'class(es)?|full|empty|places|spots', says: 'Want to see one class with its places?', yes: 'Show me', word: 'Six in the morning.', what: { piece: 'class' }, kind: 'calendar' },
      { key: 'failed', hears: 'card|declin|didn.?t go through|payments?|owes?', says: 'Should a member hear that the card didn\'t work?', yes: 'Yes, show me', word: 'Telling, nicely.', what: { piece: 'talk' }, kind: 'bill' },
      { key: 'monthly', hears: 'members?(hip)?|monthly|every month', says: 'Want to see what comes in every month?', yes: 'Show me', word: 'Every month.', what: { piece: 'pay.monthly' }, kind: 'bill' },
      { key: 'waiver', hears: 'waiver|sign|liab|injur', says: 'Want the waiver signed on the phone?', yes: 'Yes, show me', word: 'He signs it now.', what: { piece: 'paper.sign' }, kind: 'paper' },
      { key: 'new', hears: 'new (members|people)|trial|january|sign up|leads', says: 'Want people to join from their phone?', yes: 'Yes, show me', word: 'What they fill in.', what: { piece: 'form' }, kind: 'site' },
    ],
  },
  'travel-agency': {
    asks: {
      open: { says: 'Do you do more groups, or families?', picks: { Groups: 'change', Families: 'quiet' } },
      more: { says: 'A flight moves by three hours. Who tells them?', picks: { 'I call': 'change', 'They see it': 'change' } },
    },
    offers: [
      { key: 'change', hears: 'flight|changed|moved|delay|group|everybody', says: 'Want to tell a whole group at once?', yes: 'Yes, all of them', word: 'One group, one text.', what: { piece: 'text.many' }, kind: 'text' },
      { key: 'pass', hears: 'passport|visa|expires?|documents?|papers?', says: 'Want to know months before a passport runs out?', yes: 'Show me', word: 'The next one that ends.', what: { piece: 'own.date' }, kind: 'list' },
      { key: 'quiet', hears: 'price|quote|no answer|book(ed)? somewhere|think', says: 'Should I ask a customer who went quiet?', yes: 'Yes, ask', word: 'Asking now.', what: { piece: 'talk' }, kind: 'text' },
      { key: 'trip', hears: 'hotel|address|what was|where do we|itinerary', says: 'Want customers to have the whole trip on their phone?', yes: 'Yes, show me', word: 'What they see.', what: { piece: 'portal' }, kind: 'site' },
      { key: 'thirds', hears: 'deposit|payments?|balance|owes?|parts', says: 'Want the price in three parts, each asked for by itself?', yes: 'Yes, show me', word: 'In three parts.', what: { piece: 'invoice.thirds' }, kind: 'bill' },
      { key: 'again', hears: 'again|last year|every (summer|winter)|come back', says: 'Want to ask everybody from last winter?', yes: 'Yes, all of them', word: 'Last winter.', what: { piece: 'contact.list' }, kind: 'list' },
    ],
  },
  coaching: {
    asks: {
      open: { says: 'What\'s harder, getting them or keeping them?', picks: { 'Getting them': 'first', 'Keeping them': 'slip' } },
      more: { says: 'Somebody cancels for the third time. What do you do?', picks: { 'I write him': 'slip', 'I wait': 'slip' } },
    },
    offers: [
      { key: 'slip', hears: 'cancel|too busy|stopped|quiet|keep(ing)?|slip', says: 'Want to know when somebody cancels a second time?', yes: 'Show me', word: 'The second time.', what: { piece: 'rule.say', args: { name: 'cancels twice' } }, kind: 'rule' },
      { key: 'first', hears: 'free (call|talk)|first|getting|leads|new clients?|no answer', says: 'Should I ask somebody from the first free talk?', yes: 'Yes, ask', word: 'Asking now.', what: { piece: 'talk' }, kind: 'text' },
      { key: 'notes', hears: 'last time|notes?|remember|what did we', says: 'Want your last notes in front of you?', yes: 'Yes, show me', word: 'What you said last time.', what: { piece: 'contact.note' }, kind: 'list' },
      { key: 'book', hears: 'book|times?|schedule|back and forth|calendar', says: 'Want people to pick the hour themselves?', yes: 'Yes, show me', word: 'The hours they see.', what: { piece: 'book' }, kind: 'calendar' },
      { key: 'sign', hears: 'proposal|sign|agreement|contract|engagement', says: 'Want the proposal signed on the phone?', yes: 'Yes, show me', word: 'He signs it now.', what: { piece: 'paper.sign' }, kind: 'paper' },
      { key: 'course', hears: 'course|program|group|videos?|lessons?', says: 'Want your lessons in one place, one after the other?', yes: 'Yes, show me', word: 'Your course.', what: { piece: 'course' }, kind: 'site' },
    ],
  },
  any: {
    asks: {
      open: { says: 'What\'s harder by you, getting them or getting paid?', picks: { 'Getting them': 'quiet', 'Getting paid': 'pay' } },
      more: { says: 'Somebody calls and you\'re busy. What happens?', picks: { 'I call back': 'call', 'I lose him': 'call' } },
    },
    offers: [
      { key: 'quiet', hears: 'no answer|disappear|never call|quote|price|think about it|getting', says: 'Should I ask a customer who never answered your price?', yes: 'Yes, ask', word: 'Asking now.', what: { piece: 'talk' }, kind: 'text' },
      { key: 'pay', hears: 'don.?t pay|owes?|late|chas|collect|paid|money', says: 'Should I ask somebody who owes you, nicely?', yes: 'Yes, ask', word: 'Asking, nicely.', what: { piece: 'talk' }, kind: 'bill' },
      { key: 'call', hears: 'phone|calls?|busy|pick up|missed', says: 'Want to hear who picks up when you can\'t? You call.', yes: 'Yes, I call', word: 'Go ahead, call.', what: { piece: 'call' }, kind: 'phone' },
      { key: 'ready', hears: 'missed|couldn.?t pick up|call(ed)? back|voicemail', says: 'Want a text to go out when you missed one?', yes: 'Yes, show me', word: 'When you missed one.', what: { piece: 'rule', args: { name: 'missed call' } }, kind: 'rule' },
      { key: 'sign', hears: 'sign|agreed|contract|never said|paper', says: 'Want it signed on the phone?', yes: 'Yes, show me', word: 'A name on it.', what: { piece: 'paper.sign' }, kind: 'paper' },
      { key: 'book', hears: 'book|appointments?|schedule|times?|when can', says: 'Want people to pick the hour themselves?', yes: 'Yes, show me', word: 'The hours they see.', what: { piece: 'book' }, kind: 'calendar' },
      { key: 'date', hears: 'every year|once a|runs? out|expires?|again|remind', says: 'Want customers reminded before the date?', yes: 'Yes, show me', word: 'The next one.', what: { piece: 'own.date' }, kind: 'list' },
      { key: 'stars', hears: 'more (work|customers)|reviews?|google|word of mouth', says: 'Should I ask a happy customer for a review?', yes: 'Yes, ask', word: 'Asking.', what: { piece: 'review.ask' }, kind: 'reviews' },
    ],
  },
};
