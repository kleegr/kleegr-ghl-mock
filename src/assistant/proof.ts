/**
 * He interviews Kleegr (Chaim, Dec 27, 1:05 PM: "it should be able to answer questions from the user, showcase"): what he asks about, what's true about it, and the page that proves it, all in the same moment. No AI in it, so it's there with
 * his last word: whoever writes without the thinking part gets the answer and the page, and with the thinking part or the voice the page stands there already while the answer comes. `node scripts/check-asks.mjs`.
 */
import { card, fits, heard, several } from '@/know';
import { knows_ } from './cards';
import { aboutIt } from './itself';
import { typed } from './typed';
import { featureFor } from '@/tools/features';

export interface Known { /** The card it comes from, '' = words of ours. */ id: string; say: string; /** The page that proves it, '' = no page does. */ to: string; sure: number }
/** Where the card names no page, or one that proves nothing: the one that shows it best. */
const SHOWN: Record<string, string> = {
  'kleegr.prices': '/settings/staff', 'kleegr.parts': '/', 'kleegr.setup-price': '', 'kleegr.offer': '', 'kleegr.support': '/conversations', 'kleegr.who': '/', 'kleegr.start': '/contacts?tab=imports', 'kleegr.this-talk': '', 'kleegr.not-there': '/integrations', 'big.price': '/settings/staff', 'big.not': '/integrations',
  'field-job.wages': '/field-services/schedule', 'field-job.live-location': '/field-services/schedule', 'field-job.truck-stock': '/field-services/jobs', 'money.bookkeeping': '/payments?tab=books', 'product.register': '/payments?tab=products', 'mail.connect': '/conversations', 'mail.who-sees': '/conversations', 'email.hebrew': '/marketing/email?tab=emails', 'app.what': '/mobile-app',
};
/** The things owners ask first, in the words they ask them (UNDERSTANDING.md, PLAYED.md, VISITORS.md). The first line that fits wins, so whatever names something of its own stands above what's general. */
const IT = '(?:it|this|kleegr|the system|the ai|ai|that|this thing|you)', CAN = `(?:can|could|does|do|will|would|is|are) (?:${IT})`;
const r = (s: string) => new RegExp(s, 'i');
const ASKS: [RegExp, string][] = [
  // what clients really ask (the five talks): by itself, who types it in, which businesses
  [r(`\\b(?:who|somebody|someone|i|we|my (?:girl|secretary|office))\\b.{0,24}\\b(?:types?|enters?|fill(?:s|ing)? (?:it )?in|put(?:s)? (?:in )?(?:the |all the |all this |everything|it all)(?:information|info|data|stuff)?(?: in)?)\\b.{0,24}\\b(?:in|everything|information|info|data)?\\W*$|\\b(?:lot|much) (?:of )?work to (?:keep|run|maintain)\\b|\\bkeep it up ?to ?date\\b`), 'kleegr.once'],
  [r(`\\b(?:who else|which (?:businesses|companies)|what (?:kind|type)s? of (?:business(?:es)?|compan(?:y|ies)|people)|who)\\b.{0,16}\\b(?:uses?|using|takes?|buys?|has|works? with|signs? up|is it for|is this for)\\b(?!.*\\b(?:my|our)\\b)`), 'kleegr.kinds'],
  [r(`\\b(?:certificat\\w*|certified|compliance|attestation|soc ?(?:2|two)|iso ?\\d*|audit(?:ed)?)\\b`), 'kleegr.certificate'],
  [r(`\\b(?:eras\\w+|delet\\w+|wreck\\w*|mess (?:it |everything )?up|break (?:it|something|everything))\\b.*\\b(?:worker|salesm[ae]n|employee|secretary|somebody|someone|he|she|they|people|guy|girl)s?\\b|\\b(?:worker|salesm[ae]n|employee|secretary|somebody|someone|he|she|they|people|guy|girl)s?\\b.*\\b(?:eras\\w+|delet\\w+|wreck\\w*|mess (?:it |everything )?up|break (?:it|something|everything))\\b`), 'set.permissions'],
  // why should I switch
  [r(`^(?!.*\\b(?:import|bring|move|load|put|get)\\b).*\\b(?:excel|spread ?sheets?|google sheets?|paper|notebook|white ?board)\\b.*\\b(?:why|switch|change|enough|fine|better|need (?:this|you|it|kleegr)|works? for (?:me|us))\\b|\\bwhy\\b.*\\b(?:excel|spread ?sheets?|sheets?|paper|notebook)\\b|\\bbetter than (?:an? |my )?(?:excel|spread ?sheet|paper|google sheets?)`), 'kleegr.why-sheet'],
  [r(`\\b(?:three|four|five|six|seven|eight|\\d+|many|several|different|a lot of|too many) (?:different )?(?:programs?|apps?|systems?|tools|subscriptions|softwares?)\\b(?!.*\\b(?:connect|talk to)\\b)|^(?=(?:.*\\b(?:quick ?books|jobber|google calendar|calendly|mail ?chimp|excel|whats ?app|outlook|trello|monday|slack|housecall)\\b){2,}).*\\b(?:why|change|switch|need)\\b|\\bone (?:program|system|place) for (?:everything|all)\\b|\\beverything in one\\b`), 'kleegr.why-many'],
  [r(`\\b(?:better|different|cheaper|nicer|why (?:this|you|kleegr)|switch|instead)\\b.*\\b(?:hub ?spot|monday(?:\\.com)?|salesforce|zoho|jobber|service ?titan|house ?call|builder ?trend|crm|others?|another|the rest|competition|what i have|everybody else|go ?high ?level)\\b|\\b(?:already|now|today) (?:have|use|got|pay for|work with)\\b.*\\b(?:systems?|crm|program|software|hub ?spot|monday|salesforce|zoho|jobber|service ?titan|builder ?trend)\\b|\\b(?:have|use|got) (?:a |an |our |my )?(?:own )?(?:systems?|crm|program|software)(?: already| now)?\\b(?!.*\\b(?:connect|work with|talk to)\\b)|\\bwhy (?:should|would|do) (?:i|we|somebody|anybody|a person)\\b.{0,30}\\b(?:switch|change|leave|move|take|buy|need|use|pay|want|choose|go)\\b|\\bwhat(?:'s| is| makes)?(?: it| this| you| kleegr)? (?:so )?(?:special|different|unique|new)\\b(?!.*\\bmessages?\\b)|\\bhow (?:is|are) (?:${IT}) (?:any )?(?:different|better|special)\\b|\\b(?:better|different) (?:than|from)\\b(?!.*\\b(?:my|our) (?:last|old)\\b)`), 'kleegr.why-system'],
  [r(`\\b(?:how (?:do|can|will|would) (?:i|we)|(?:can|could|do) (?:i|we)|where do (?:i|we)) (?:know|see|find out)\\b.{0,24}\\bhow much (?:i|we) (?:make|made|earn|sold|sell)\\b`), 'report.money'],
  [r(`\\b(?:ach|bank transfer|from (?:his|their|the) bank)\\b`), 'money.bank-transfer'],
  [r(`\\b(?:still|also|then|keep|need|stop)\\b.{0,16}\\bquick ?books\\b`), 'money.quickbooks'],
  [r(`\\bexport\\b.*\\b(?:up ?load|import|in|here)\\b`), 'kleegr.move-over'],
  [r(`\\bhow long\\b.{0,24}\\b(?:people|workers|guys|girls|team|office|everybody)\\b.{0,24}\\b(?:know|learn|use|work)\\b`), 'kleegr.training'],
  [r(`\\b(?:somebody|someone|anybody|you|people) (?:there|around|available)\\b|\\b24 ?(?:/|hours?)\\b(?!.*\\b(?:phone|calls?|answer)\\b)`), 'kleegr.support'],
  [r(`\\b(?:see|know|find out|tell)\\b.{0,16}\\bwhere\\b.{0,24}\\b(?:stands?|is up to|we(?:'re| are) up to|holds?|is at)\\b|\\bwhere (?:every|each|the|a|my) ?(?:job|project|order|deal|case|file|customer|client|loan|thing)s?\\b.{0,8}\\b(?:stands?|is up to|are|is)\\b`), 'deal.board'],
  [r(`\\b(?:everything|all|whole)\\b.{0,16}\\b(?:about|of|on|from|with) (?:one|a|each|every|the|that|this) (?:customer|client|person|tenant|patient)\\b`), 'contact.page'],
  [r(`\\b(?:with|for) my (?:partner|brother|wife|son|father)\\b`), 'set.users'],
  // he pays somebody else for it, and it's in here (Chaim, Dec 27, 1:40 PM: "a lot of people are paying")
  [r(`\\b(?:docu ?sign|daki ?sign|doc ?hub|panda ?doc|hello ?sign|sign ?now|adobe sign|ring ?central|grasshopper|vonage|8x8|dial ?pad|open ?phone|calendly|acuity|mail ?chimp|constant contact|jot ?form|type ?form|wix|square ?space)\\b`), 'kleegr.stop-paying'],
  [r(`\\b(?:xero|wave|woo ?commerce|google sheets?)\\b(?=.*\\b(?:work|connect|talk|integrat\\w*|sync|hook|with)\\b)|\\b(?:work|connect|talk|integrat\\w*|sync|hook)\\b.*\\b(?:xero|wave|woo ?commerce|google sheets?)\\b`), 'program.known'],
  [r(`\\b(?:work|connect\\w*|talk|integrat\\w*|sync|hook(?:ed)?(?: up)?|go(?:es)?)\\b.{0,12}\\b(?:with|to|into)\\b.{0,10}\\b(?:my|our|the|another|other|any|what i)\\b.{0,14}\\b(?:program|system|software|app|programs|systems|crm|have|accounting|books|website|store)\\b|\\b(?:integrations?|connections?)\\b`), 'program.unknown'],
  // these name something of their own, so nothing general takes them
  [r(`\\b(?:see|sees|know|knows|find out|hide)\\b.{0,16}\\b(?:the |my |our )?(?:prices?|money|bills?|profit)\\b|\\b(?:see|sees|know|knows)\\b.{0,20}\\b(?:how much|what) (?:i|we) (?:make|made|earn|charge|take in)\\b`), 'money.who-sees'],
  [r(`\\bwhat (?:do |does |did )?(?:my |the |our )?(?:workers?|people|guys|employees?|secretary|girls?|team|staff|each one|everybody|they) (?:do|does|did|are doing|is doing)\\b|\\bwho (?:does|did) what\\b`), 'report.who-did'],
  [r(`\\bsign(?:s|ed)?\\b.{0,24}\\b(?:on (?:the|his|her|their|a) phone|online|with (?:his|a|the) finger|by email|contracts?|papers?|estimates?)\\b|\\b(?:contracts?|papers?)\\b.{0,16}\\bsign`), 'paper.sign'],
  [r(`\\bshopify\\b`), 'store.shopify'],
  // the money
  [r(`\\b(?:whatsapp|phone|numbers?|line|texts?|minutes?|calls?)\\b.{0,24}\\b(?:cost|price|extra)\\b|\\b(?:cost|price|charge|pay)\\b.{0,24}\\b(?:for|per|each|every) (?:a |the |each |every )?(?:whatsapp|phone|number|line|texts?|messages?|minutes?|calls?)\\b`), 'kleegr.by-use'],
  [r(`\\b(?:per|every|each|for each|for every|extra for) (?:user|person|head|seat|worker|employee|login)\\b|\\bpay more (?:for|if)\\b.*\\b(?:people|workers|users|guys)\\b|\\b(?:\\d{2,}|forty|fifty|sixty|twenty|thirty|a hundred) (?:people|users|guys|workers|employees)\\b.*(?:\\b(?:97|ninety|cost|pay|price|month|much)\\b|\\$)|(?:\\b(?:97|cost|pay|price|much)\\b|\\$).*\\b(?:\\d{2,}|forty|fifty|sixty|twenty|thirty|a hundred) (?:people|users|guys|workers|employees)\\b`), 'kleegr.people'],
  [r(`\\bset ?up (?:fee|cost|price)\\b|\\b(?:cost|price|charge|pay|fee|much)\\b.{0,24}\\b(?:to |for (?:the )?|the )?(?:set ?(?:it |this |me )?up|start|install\\w*|begin)\\b|\\bdown payment\\b|\\bup ?front\\b`), 'kleegr.setup-price'],
  [r(`\\b(?:hidden|surprises?|the catch|small print|fine print|extra (?:fees?|costs?|charges?)|what else do i pay)\\b`), 'kleegr.by-use'],
  [r(`\\b(?:free trial|try (?:it|this|kleegr)(?: out)?(?: (?:first|for free|before|at home))?\\W*$|try (?:it|this|kleegr) (?:out|first|before|free|at)|test (?:it|this) (?:first|at home|before)|book (?:a|the|my) (?:free )?demo|discount|(?:how|what|when|who).{0,24}\\bcredit|credit (?:work|for)|(?:the|that|this|full|whole) \\$?(?:250|two hundred fifty)|(?:better|lower|cheaper|best|special|good|friends?) (?:price|deal|rate)|(?:make|give|do) (?:it|me|this|us) (?:any )?(?:cheaper|less|better)|(?:come|go) down (?:on|with|in) (?:the |your )?price|i know (?:chaim|naftula|the owner|the boss)|special (?:offer|price|deal)|(?:show|expo) (?:price|special|offer|deal)|a deal)\\b`), 'kleegr.offer'],
  [r(`^\\W*(?:(?:and|so|ok(?:ay)?|but|wait)[, ]+)*(?:is|are) (?:it|this|kleegr|you) (?:really |all )?(?:free|expensive|cheap|costly)\\b|\\bhow much\\W*$|\\bhow much (?:is|does|do|would|will|are|for) (?:${IT}|all this|the whole thing|everything|a month|me|we|i)\\b(?!.*\\b(?:owe|make|made|earn|sold|sell|came|spend|spent)\\b)|\\bwhat(?:'s| is| are| does| would| will| do)\\b.{0,20}\\b(?:the price|prices?|(?:it|this|kleegr|you) (?:cost|charge|run)|cost me)\\b|\\bpric(?:e|es|ing)\\W*$|\\b(?:cheaper|cheapest|too expensive|monthly (?:fee|price)|a month\\b.*\\bpay|plans? (?:do|are|is))\\b`), 'kleegr.prices'],
  [r(`\\b(?:contract|locked in|commit\\w*|sign (?:up )?for (?:a|one|the) year|month to month|cancel (?:any ?time|it|kleegr|whenever|my (?:plan|subscription)|the (?:plan|subscription))|(?:can|could|how do) (?:i|we) (?:cancel|quit|leave|get out|stop)\\W*$|(?:if|when) (?:i|we) (?:want to |decide to |ever )?(?:leave|stop|quit|cancel)\\W*$|(?:stop|end) (?:paying|the subscription))\\b|\\b(?:can|could|how do|what if|if|when) (?:i|we) (?:want to |decide to |ever )?(?:leave|quit|cancel|get out)\\W*$`), 'kleegr.leave'],
  [r(`\\bwho owns\\b|\\bis (?:it|the data|my (?:data|list|information)) (?:mine|still mine)\\b|\\b(?:go|goes|went) out of business\\b|\\b(?:you|kleegr) (?:close|closes|shuts?) (?:up|down)\\b|\\btake (?:my|the|our) (?:data|customers|list|stuff|information) (?:out|with|back)\\b`), 'kleegr.leave'],
  // getting it, getting help
  [r(`\\b(?:who|do you|will you|does (?:somebody|someone|your team)) (?:sets?|installs?|builds?|does|puts?)\\b.{0,16}\\b(?:up|in|install|for me|for us|set ?up)\\b|\\b(?:do|have) (?:i|we) (?:have to |got to |need to )?(?:do|set|build|make) (?:it|this|that|everything|all (?:of )?(?:this|that))(?: up)? (?:all )?(?:myself|ourselves|alone|by myself)\\b|\\bhow (?:long|fast|quick(?:ly)?|soon)\\b.{0,30}\\b(?:run(?:ning)?|take|ready|set ?up|start(?:ed)?|have it|live|working|go)\\b|\\bwhen can (?:i|we) (?:start|have|get|use)\\b|\\bhow do (?:i|we) (?:start|begin|get started)\\b`), 'kleegr.start'],
  [r(`\\b(?:hard|easy|difficult|complicated|simple|long) (?:to|for)\\b.{0,24}\\b(?:learn|use|understand|work)|\\b(?:is|isn't) (?:${IT}) (?:too |very |so )?(?:hard|complicated|difficult|easy|simple)\\b|\\bnot (?:a |so |very |too )?(?:good|great|big) (?:with|on|in|at) (?:computers?|technology|tech)\\b|\\bcomputer (?:person|guy|people)\\b|\\b(?:who|will (?:you|somebody)) (?:teach\\w*|train\\w*|shows?)\\b|\\btraining\\b|\\bmy (?:people|workers|guys|team|office|secretary) (?:won't|will never|can't|don't know how)\\b`), 'kleegr.training'],
  [r(`\\b(?:support|help ?line|customer service)\\b(?!.*\\b(?:my|our) customers\\b)|\\bwho (?:helps|do i call|can i call|will help|answers me)\\b|\\b(?:real|live) (?:person|human|people|guy)\\b.*\\b(?:call|talk|speak|there|help|reach|you)\\b|\\b(?:something|it) (?:breaks|goes wrong|doesn't work|stops working)\\b.*\\b(?:who|call|help|then|what)\\b|\\b(?:if|when) i(?:'m| am| get) stuck\\b|\\bcan i (?:call|reach|talk to|speak to) (?:you|somebody|someone|a person)\\b`), 'kleegr.support'],
  [r(`\\b(?:move|bring|get|take|put|load|transfer|import)\\b.{0,14}\\b(?:my |our |all (?:my|the|our) |the )(?:old |whole |existing |customer )*(?:customers?|clients|lists?|contacts|data|information|excel|spreadsheet|stuff)\\b(?!.*\\b(?:out|leave)\\b)`), 'kleegr.move-over'],
  // what it is, who it is
  [r(`\\b(?:are you|is (?:this|somebody|someone|anybody)|do you) (?:record\\w*|listen\\w*|sav\\w*|keep\\w*)\\b|\\bis (?:this|it|that|what i (?:say|said)|my (?:talk|conversation|voice)) (?:being )?(?:saved|recorded|kept|stored|private)\\b|\\bwho (?:hears|listens|sees) (?:this|what i|me)\\b`), 'kleegr.this-talk'],
  [r(`\\bwho (?:made|makes|built|builds|owns|is behind|are you guys|runs)\\b.{0,16}\\b(?:this|it|kleegr|you)?\\W*$|\\bwhere (?:are you|is kleegr)\\b|\\bhow many (?:customers|clients|companies|businesses|people) (?:do you have|use|are using|have)\\b|\\b(?:is this|are you) (?:a )?(?:real company|new|legit|local)\\b`), 'kleegr.who'],
  [r(`\\bwhat (?:can't|can not|doesn't|isn't|won't|does it not)\\b|\\bwhat(?:'s| is) (?:missing|not (?:in|there))\\b|\\b(?:anything|something) (?:it|kleegr|you) can't\\b`), 'kleegr.not-there'],
  [r(`\\b(?:who|what) are you\\b(?! guys)`), 'kleegr.who'],
  // the AI
  [r(`\\b(?:mistakes?|wrong|stupid|crazy|nonsense|make (?:things|stuff) up|trust)\\b.*\\b(?:ai|it|robot|computer)\\b|\\b(?:ai|it|robot|computer)\\b.*\\b(?:mistakes?|(?:says?|tells?|writes?|does|do) (?:something |anything )?(?:wrong|stupid|crazy))\\b`), 'ai.mistakes'],
  [r(`\\b(?:know|notice|tell|hear|realize)\\b.{0,24}\\b(?:it's|its|it is|is|that) (?:an? |the )?(?:ai|robot|machine|computer|not (?:a )?(?:real|person))\\b|\\bsounds? like (?:a )?(?:robot|person|real|human)\\b`), 'ai.says-its-ai'],
  [r(`\\b(?:replace|instead of|get rid of|fire|don't need|save me)\\b.{0,20}\\b(?:secretar\\w+|girls?|people|workers?|office|receptionist|employees?|staff|bookkeeper)\\b|\\btake (?:away )?(?:jobs|the job)\\b`), 'ai.your-people'],
  [r(`\\b(?:is (?:it|this|that) )?(?:chat ?gpt|gemini|open ?ai|which ai|what ai)\\b`), 'ai.privacy'],
  [r(`\\b(?:english|spanish|yiddish|hebrew|russian|french|languages?)\\b`), 'ai.languages'],
  [r(`\\bwhat (?:does|can|will|do) (?:the |your |this )?(?:ai|agent|robot|assistant)\\b|\\b(?:is there|do you have|has it|have) (?:an? )?(?:ai|ai agent|agent|assistant)\\b|\\b(?:run|manage|handle|do) (?:my|the|our) (?:whole |entire )?(?:office|business|company|kleegr|account)\\b|\\bdo (?:it|everything|the work|things|all that) (?:for me|by itself|alone|itself)\\b|\\bjust (?:tell|ask|talk to|text) (?:it|you|the ai)\\b|\\btell it what\\b`), 'kleegr.ai-agent'],
  // the phone and the messages
  [r(`\\b(?:flip|simple|kosher|old|dumb|basic) (?:cell ?)?phones?\\b`), 'text.simple-phone'],
  [r(`\\b(?:lose|lost|stole|stolen|break|broke)\\b.{0,16}\\bmy (?:phone|cell)\\b`), 'kleegr.lost-phone'],
  [r(`\\b(?:keep|change|new|same|port|switch|lose|give up|my (?:own|old)|existing)\\b.{0,20}\\b(?:phone )?numbers?\\b`), 'phone.port'],
  [r(`\\b(?:miss(?:ed|es|ing)?|don't (?:pick|answer)|didn't (?:pick|answer)|can't (?:pick|answer)|nobody (?:picks|answers|picked|answered))\\b.{0,24}\\b(?:calls?|phone|up)\\b|\\btexts? (?:them |him |her |people |everybody |back )?back\\b.{0,30}\\bcall`), 'auto.missed-call'],
  [r(`\\b(?:busy|after hours|at night|night|weekends?|lunch|closed|24|sleep\\w*|driving)\\b.*\\b(?:answers?|picks? up|calls?|phone)\\b|\\b(?:answers?|picks? up|takes?|calls?|phone)\\b.*\\b(?:busy|after hours|at night|night|weekends?|lunch|closed|24|sleep\\w*|driving)\\b`), 'ai.phone-backup'],
  [r(`\\b(?:answers?|pick(?:s|ed|ing)? up|takes?|handles?)\\b.{0,24}\\b(?:phones?|calls?)\\b|\\bphone (?:agent|ai|robot)\\b|\\bai (?:on|for) the phone\\b`), 'ai.phone-agent'],
  [r(`${CAN}.{0,12}\\b(?:call (?:people|customers|them|my|somebody|everybody|leads)|make (?:the )?(?:phone )?calls)\\b`), 'ai.phone-outbound'],
  [r(`\\brecord\\w*\\b.*\\bcalls?\\b|\\bcalls?\\b.*\\brecord\\w*\\b|\\bhear (?:the|my|what)\\b.*\\bcalls?\\b`), 'phone.recording'],
  [r(`\\b(?:remember|know|see|find out|show me|tell me)\\b.{0,20}\\bwho called\\b|\\bwhat (?:he|she|they|the customer) (?:said|wanted) on the phone\\b`), 'ai.phone-after'],
  [r(`\\b(?:ai|it|robot|by itself|automatic\\w*)\\b.{0,16}\\b(?:answers?|reply|replies|write back|writes back)\\b.{0,20}\\bwhats ?app\\b|\\bwhats ?app\\b.{0,30}\\bby itself\\b`), 'whatsapp.ai'],
  [r(`\\b(?:all|everybody|whole office|my (?:guys|people|workers|team|girls)|several|two|three|more people)\\b.{0,40}\\bwhats ?app\\b|\\bone whats ?app\\b`), 'whatsapp.inbox'],
  [r(`^(?!.*\\b(?:group|status|voice|blocked|forward|react\\w*|list|everybody|old chats?|off)\\b).*\\bwhats ?app\\b`), 'whatsapp.inbox'],
  [r(`\\b(?:picture|photo|image|video)s?\\b.*\\b(?:tenant|customer|client|people|they|he|she)s?\\b.*|\\b(?:tenants?|customers?|clients?|people|they|he|she)\\b.*\\bsends?\\b.{0,14}\\b(?:pictures?|photos?|images?|videos?)\\b`), 'ai.chat-pictures'],
  [r(`\\b(?:text|message|email|write|send)\\b.{0,24}\\b(?:all|everybody|everyone|every one of|whole list|thousands?|hundreds?)\\b.{0,16}\\b(?:my |the |of )?(?:customers?|clients?|people|list|tenants?|patients?|once)?`), 'text.many'],
  [r(`\\b(?:read|see|get|connect|answer|bring in|work with)\\b.{0,14}\\b(?:my |our |the )?(?:e-?mails?|gmail|outlook)\\b(?!.*\\bcalendar\\b)`), 'mail.connect'],
  // the calendar and what runs by itself
  [r(`\\b(?:no.?shows?|don't (?:show|come)|doesn't (?:show|come)|didn't (?:show|come)|forget to come|not show up)\\b`), 'auto.no-show'],
  [r(`\\b(?:remind(?:s|er|ers)?)\\b.{0,30}\\b(?:my |the |our |to )?(?:customers?|clients?|people|patients?|tenants?|them|appointments?|visits?)\\b`), 'calendar.reminders'],
  [r(`\\b(?:customers?|clients?|people|they|patients?|somebody)\\b.{0,24}\\b(?:book|make an appointment|schedule|pick a time)\\b.{0,30}\\b(?:them ?sel(?:f|ves)|alone|online|by itself|on (?:my|the) (?:website|site))\\b|\\bonline booking\\b|\\bbooking (?:page|link)\\b`), 'calendar.booking-page'],
  [r(`${CAN}.{0,12}\\b(?:book|make|schedule|set)\\b.{0,14}\\b(?:appointments?|visits?|meetings?|jobs?)\\b`), 'ai.phone-booking'],
  [r(`\\b(?:google|outlook|my|apple|phone'?s?) calendar\\b`), 'calendar.sync'],
  [r(`\\b(?:shabbos|shabbat|sabbath|yom ?tov|holidays?|friday (?:night|afternoon)|vacation)\\b`), 'auto.pause'],
  [r(`\\b(?:turn|switch|shut) (?:it|this|that|the ai|everything) off\\b|\\bstop it\\W*\\?`), 'auto.stop'],
  [r(`\\bfollow(?:s|ing)? ?up\\b|\\bchase (?:leads|people|customers|estimates|quotes)\\b`), 'money.estimate-follow'],
  [r(`\\b(?:tell|call|let|text|warn|alert|notify) me (?:know )?(?:if|when|right away|before)\\b`), 'auto.tell-team'],
  // the money of his business
  [r(`\\b(?:chase|remind|run after|collect|get (?:my|the) money|don't pay|doesn't pay|didn't pay|not paying|pay late|late payers?|overdue|unpaid)\\b(?!.*\\b(?:who|which|how (?:many|much))\\b)`), 'money.reminders'],
  [r(`\\b(?:who|whether|(?:can|could|does|do|will|should|let|hide|sees?)) ?(?:my |the |our )?(?:[a-z]+ ){0,2}(?:see|sees|look|know|hide)\\b.{0,30}\\b(?:prices?|money|bills?|how much (?:i|we) (?:make|made|earn|charge)|what (?:i|we) (?:make|made|earn|charge)|profit|numbers|payments?)\\b|\\bhide (?:the |my )?(?:prices?|money|numbers)\\b`), 'money.who-sees'],
  [r(`\\b(?:who sees what|sees? (?:everything|what|all of (?:it|this)|only|too much)|not (?:let|allow)|permissions?|access|restrict|block (?:my|a) (?:worker|driver|employee))\\b`), 'set.permissions'],
  [r(`\\bpayroll\\b|\\bpay my (?:workers?|people|guys|employees?|staff)\\b|\\bwages\\b`), 'field-job.wages'],
  [r(`\\b(?:where (?:is|are) (?:my|the) (?:guys?|trucks?|drivers?|men|crew|workers?)|gps|track (?:my |the |our )?(?:trucks?|drivers?|cars?|guys|workers?|vans?)|live location|on a map)\\b`), 'field-job.live-location'],
  [r(`\\b(?:inventory|stock|warehouse|what's on (?:the|my) shel(?:f|ves))\\b`), 'shops.stock'],
  [r(`\\b(?:cash )?register\\b|\\bpos\\b|\\bpoint of sale\\b`), 'product.register'],
  [r(`\\b(?:which|what|if (?:a|the)|when (?:a|the)) (?:jobs?|projects?)\\b.{0,24}\\b(?:los(?:t|es|ing)|make|made|over|profit|cost)\\b|\\bjob cost\\w*|\\bover budget\\b`), 'money.job-cost'],
  [r(`\\b(?:pay|paid|payments?)\\b.{0,24}\\b(?:cards?|online|link|apple pay|zelle|check|phone)\\b|\\bhow (?:do|can|will) (?:people|customers?|they|my customers?|clients?) pay\\b|\\b(?:take|accept|charge)\\b.{0,12}\\b(?:cards?|payments?|credit)\\b`), 'money.invoice'],
  // his own business, his own way
  [r(`\\b(?:look like|with) (?:my|our) (?:company|logo|brand|colors?|own (?:logo|colors?|name))\\b|\\bmy (?:logo|colors?|brand)\\b|\\bchange (?:it|this|things|the (?:look|names?|words|menu|colors?))\\b.{0,24}\\b(?:want|myself|like|way)?\\b|\\bcustomi[sz]\\w*|\\bmy (?:own )?way\\b`), 'kleegr.look'],
  [r(`\\b(?:build|make|develop|add)\\b.{0,16}\\b(?:something|anything|a|an) (?:special|custom|own|extra|feature|new)\\b|\\bcustom\\b|\\bif (?:it's|something(?:'s| is)) not (?:in )?there\\b`), 'custom.how'],
  [r(`\\b(?:only|just) (?:one|me|a small|one man|two|myself|us two)\\b|\\bone man (?:show|business|company)\\b|\\bi work alone\\b|\\btoo small\\b|\\bstart small\\b|\\bsmall business(?:es)?\\b`), 'kleegr.parts'],
  [r(`\\b(?:handle|enough for|work (?:for|with)|good for|big enough|run)\\b.{0,16}\\b(?:\\d{2,}|forty|fifty|sixty|hundred|\\d+ (?:stores?|locations?|branches|offices)|(?:two|three|four|five|six) (?:stores?|locations?|offices))\\b|\\bfor (?:big|large|bigger) (?:companies|company|business)\\b`), 'big.size'],
  // a store online, a website, the internet, the app
  [r(`\\border(?:s|ing)? (?:from me |from us |things |stuff )?(?:online|on (?:my|the) (?:website|site))\\b|\\b(?:online|web) (?:store|shop)\\b|\\bsell (?:things |stuff )?online\\b`), 'store.shop'],
  [r(`\\bmake(?:s)?\\b.{0,12}\\bweb ?sites?\\b|\\b(?:have|build|host|do|need)\\b.{0,14}\\bweb ?sites?\\b`), 'site.website'],
  [r(`\\b(?:hack\\w*|safe|secure|security|steal|stolen|privacy)\\b`), 'kleegr.security'],
  [r(`\\b(?:wi-?fi|internet)\\b|\\b(?:goes|is|went|go) down\\b|\\bpower (?:goes )?out\\b`), 'kleegr.goes-down'],
  [r(`\\b(?:is there|do you have|have you got|got) (?:an? )?app\\b|\\b(?:on|from) (?:my|the|a) (?:phone|cell|iphone|android|tablet|ipad)\\b(?!.*\\b(?:sign|pay)\\b)`), 'app.what'],
  [r(`\\bneed (?:a|to (?:buy|have) a) (?:computer|laptop|server)\\b|\\binstall (?:something|anything|it|a program)\\b`), 'app.computer'],
  [r(`\\b(?:post|posts|put)\\b.{0,24}\\b(?:instagram|facebook|social|tik ?tok|linkedin|google)\\b|\\b(?:instagram|facebook|social media)\\b(?!.*\\b(?:messages?|write|answers?|comments?|ads?)\\b)`), 'post.plan'],
  [r(`\\bget (?:me |us )?(?:more |google |better )*reviews?\\b|\\bask\\w* (?:for|people for) (?:a )?reviews?\\b`), 'review.ask'],
  [r(`\\bwhat (?:is|are) (?:kleegr|this|it)\\W*$`), 'kleegr.what'],
];
/** Which page has it already. */ const PAID: [RegExp, string][] = [[/ring|grass|vonage|8x8|dial|open ?phone/i, '/settings/phones'], [/calendly|acuity/i, '/calendars?tab=settings'], [/chimp|constant/i, '/marketing/email?tab=emails'], [/form/i, '/sites?tab=forms'], [/wix|square/i, '/sites?tab=websites']];
/** It says yes to what's there and no to what isn't, in the first word (his own people's talks: "it depends" lost them). */
const YESNO = /^\W*(?:(?:and|so|but|ok(?:ay)?|wait|hey|also|now|then|well|if .{3,40}?,)[, ]+)*(?:is there|do you have|have you got|does|do|can|could|will|would) (?!(?:i|we) (?:have to|need(?: to)?|got to|must)\b)/i, SAYS = /^(?:yes|no|sure|nobody|only|it doesn't|it's not|it isn't|what lies|days, not|the ai answers|you keep|the team)\b/i;
/** Asked this way, the same fact begins with another word. */
const WAYS: [string, RegExp, string][] = [
  ['kleegr.leave', /\b(?:contract|locked|commit\w*|sign|year|stuck)\b/i, 'No. '], ['kleegr.leave', /\b(?:cancel|leave|quit|stop|out)\b/i, 'Yes. '], ['kleegr.leave', /\b(?:owns?|mine)\b/i, 'You do. '], ['kleegr.security', /\b(?:safe|secure|private)\b/i, 'Yes. '],
  ['kleegr.training', /\b(?:hard|difficult|complicated)\b/i, 'No. '], ['kleegr.training', /\b(?:easy|simple)\b/i, 'Yes. '], ['phone.port', /\b(?:have to|need to|must|change|new|lose|give up)\b/i, 'No. '], ['ai.your-people', /\b(?:replace|instead|fire|take)\b/i, 'No. '], ['kleegr.setup-price', /./, ''], ['kleegr.by-use', /./, ''], ['money.quickbooks', /\b(?:still|also|need)\b/i, ''], ['money.job-cost', /./, ''], ['ai.privacy', /./, ''], ['calendar.look-busy', /./, ''],
];
/** And here it's another sentence. */
/** "I know Chaim, give me a better price": his own joke for it (Dec 27, 1:58 PM). */ const HAGGLES = /\b(?:better|lower|cheaper|best|good|friends?) (?:price|deal|rate)\b|\b(?:make|give|do) (?:it|me|this|us) (?:any )?(?:cheaper|less|better)\b|\bdown (?:on|with|in) (?:the |your )?price\b|\bi know (?:chaim|naftula|the owner|the boss)\b|\bmy discount\b/i;
const OTHER: [string, RegExp, string][] = [
  ['kleegr.stop-paying', /\b(?:docu|daki|doc ?hub|panda|sign|adobe)/i, 'Signing is in Kleegr already, so you may not have to pay for that one any more.'], ['kleegr.stop-paying', /\b(?:ring|grass|vonage|8x8|dial|open ?phone)/i, 'The phone system is in Kleegr already, so you may not have to pay for that one any more.'],
  ['kleegr.stop-paying', /\b(?:calendly|acuity)/i, 'Booking online is in Kleegr already, so you may not have to pay for that one any more.'], ['kleegr.stop-paying', /\b(?:chimp|constant)/i, 'Emails to your whole list are in Kleegr already, so you may not have to pay for that one any more.'], ['kleegr.stop-paying', /\b(?:form)/i, 'Forms are in Kleegr already, so you may not have to pay for that one any more.'], ['kleegr.stop-paying', /\b(?:wix|square)/i, 'Your website can live in Kleegr too, so you may not have to pay for that one any more.'],
  ['kleegr.security', /\b(?:hack|steal|stolen|get in|break)/i, 'Only people you give a login get in. And you can shut a login off any time.'], ['ai.languages', /\b(?:yiddish|hebrew)\b/i, 'Not Yiddish and not Hebrew. The AI answers in English, Spanish, Russian, French and more.'],
  ['kleegr.goes-down', /\bneed\b/i, 'Yes, to look at it. But what runs by itself goes on, also when your own internet is down.'], ['money.invoice', /\bpay/i, 'He gets the bill on his phone, presses Pay, and it stands here as paid.'],
  ['kleegr.who', /\b(?:who|what) are you\b(?! guys)/i, 'I\u2019m the Kleegr demonstrator, an AI. Ask me anything about Kleegr, and I show you, for your business.'], ['kleegr.who', /\bwhat (?:is|are|does)\b/i, 'Everything about a customer in one place: his calls, WhatsApp, jobs and bills. And the small things it does by itself.'], ['kleegr.who', /\bhow many\b/i, 'The team right here can tell you exactly.'],
  ['auto.stop', /\b(?:turn|switch|shut|off)\b/i, 'Any time, with one press. And the moment a customer answers, it stops by itself.'], ['auto.pause', /\b(?:shabb\w+|sabbath)\b/i, 'It rests whenever you say. You set it once, and after that it goes on by itself.'],
  ['kleegr.offer', /\btrial\b/i, 'There\u2019s a free demo, made for your business. Book it by December 31, and you get a two hundred fifty dollar credit.'], ['kleegr.offer', /\b(?:credit|250|two hundred (?:and )?fifty)\b/i, 'It\u2019s half of your setup, up to two hundred fifty dollars, for whoever books the free demo by December 31.'], ['kleegr.offer', HAGGLES, 'Me they don\u2019t let near the money. But book your free demo by December 31, and you get a two hundred fifty dollar credit.'],
  ['kleegr.people', /\d{2,}|\b(?:ten|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|hundred)\b/i, 'It starts at ninety-seven dollars a month and goes up with what you need. We don\u2019t charge per user, and the team right here gives you your exact price.'],
  ['kleegr.start', /\b(?:who|myself|ourselves|you (?:do|set|install|build)|your team|for (?:me|us))\b/i, 'Our team does it with you. With AI it\u2019s running in days, not weeks.'],
  ['set.permissions', /\b(?:eras|delet|wreck|mess|break)/i, 'Only if you let him. For each one you set what he sees and what he may delete.'], ['money.who-sees', /^\W*(?:\w+ ){0,2}(?:can|could|does|do|will|would) /i, 'Only if you want it. You decide for each one: who sees the money, and who sees none of it.'],
  ['set.permissions', /^\W*(?:\w+ ){0,2}(?:can|could|does|do|will|would) (?:my|the|everybody|they|he|she|people|all)\b/i, 'Only if you want it. You tick for each one what he may open.'],
];
/** A question that wants a yes or a no. */ const AUX = /^\W*(?:(?:and|so|but|ok(?:ay)?|wait|hey|also|now|then|well)[, ]+)*(?:is|isn't|are|do|does|did|can|could|will|would|am|have|has)\b/i;
const SURE = 1.5;
/** Here nothing happens on the page, it only opens: these are answered by words. */
const QUIET = /^kleegr\.(?:prices|setup-price|offer|support|this-talk|who|start|by-use|certificate|kinds|not-there|once|stop-paying|goes-down|lost-phone|what)$|^program\.known$|^ai\.privacy$/;
/** The deed that shows it (HANDS: feature.show, src/tools/deeds.ts), '' = its page is enough. */ export const deedOf = (k: Known): string => (!k.id || QUIET.test(k.id) || !featureFor(k.id)?.orders.length ? '' : k.id);
/** What does it cost, and nothing else in it. */ export const PRICE = /^kleegr\.(?:prices|people|parts|setup-price|by-use)$/;
export const isAsked = (said: string): boolean => { const w = typed(said).trim(); return /\?\s*$/.test(w) || /^\W*(?:(?:and|so|but|ok(?:ay)?|wait|hey|also|now|then|well|kleegr|tell me|i want to know)[, ]+)*(?:how|what|who|whose|why|when|where|which|do|does|did|is|isn't|are|aren't|can|can't|could|will|would|should|have you|has it)(?:'s|'re)?\b/i.test(w); };
export function knowsIt(said: string): Known | undefined {
  const w = typed(said).trim(); let id = ASKS.find(([x]) => x.test(w))?.[1] ?? '', say = '', sure = 9;
  if (id === 'kleegr.what') id = 'kleegr.who'; if (id === 'program.known') return { id, say: 'Yes, that one connects. Our team sets it up with you.', to: '/settings/integrations', sure }; if (!id || !card(id)) { const own = aboutIt(w); if (own) return { ...own, to: SHOWN[own.id] ?? (own.id ? card(own.id)?.at ?? '' : '/'), sure }; const [x] = several(w, 2); if (!x || x.s < SURE) return undefined; id = x.c.id; sure = x.s; }
  const c = card(id)!, way_ = WAYS.find(([i, x]) => i === id && x.test(w))?.[2], way = way_ && /^(?:Yes|No)\b/.test(way_) && !AUX.test(w) ? '' : way_; say = OTHER.find(([i, x]) => i === id && x.test(w))?.[2] ?? c.say; if (say === c.say && !SAYS.test(say)) say = `${way ?? (YESNO.test(w) && /^(?:yes|first|switch|plan)$/.test(c.has) ? 'Yes. ' : '')}${say}`;
  return { id, say, to: id === 'kleegr.stop-paying' ? PAID.find(([x]) => x.test(w))?.[1] ?? c.at : SHOWN[id] ?? c.at, sure };
}
/** What he asks and who thinks or talks gets it too: the true answer first, in our words, then the cards around it. */
const truth = (w: string): string => { const k = isAsked(w) ? knowsIt(w) : undefined; return k && k.sure > 2 ? k.say : ''; };
knows_({ hears: (w, before) => { const t = truth(w); return [...(t ? [{ id: `truth ${t.slice(0, 40)}`, text: `He asks exactly this, and this is the true answer. Say it in your own few words, nothing added: ${t}` }] : []), ...heard(w, before)]; }, for: (w, before) => { const t = truth(w); return `${t ? `- THE ANSWER TO EXACTLY THIS, true and enough: ${t}\n` : ''}${fits(w, before)}`; } });
