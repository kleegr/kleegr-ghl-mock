/**
 * HOW PEOPLE REALLY SAY IT: "half the time I don't know which hall still has my chairs". The stories listen for their own words; these are the other ways to say the same, one trouble each, and they count before everything else.
 * In small letters, with straight apostrophes. The first one that fits is meant.
 */
const LEND = /\brent|lend|gemach|equipment|scaffold|\btools?\b|dumpster|container/i, SELLS = /whole ?sale|distribut|factory|manufactur|import|bak(?:ery|e)|food|flowers?|florist|grocer|suppl(?:y|ies)|print|butcher|meat|fish|deli\b|pizza|restaurant|cater/i;
export const SAYS: [id: string, says: RegExp, only?: RegExp][] = [
  ['back', /\bwhich \w+ (?:still )?(?:has|have|got) (?:my|our)\b|\b(?:keep|keeps|keeping|hold|holds) (?:my|our) \w+ for (?:weeks|months|days|years)\b|never see (?:it|them|those) again|\bwhich \w+ (?:my|our) \w+ (?:is|are) (?:on|at|in)\b|who (?:still )?has (?:my|our|which) \w+/, LEND],
  ['billing', /\b(?:write|writing|do|doing|make|making|type|typing|send|sending) (?:up |out )?(?:the |my |all (?:the |my )?)?(?:bills|invoices)\b(?! that| to the city)/],
  ['followup', /\bquot(?:e|es|ed|ing)\b.{0,50}\b(?:nobody|never|no one|nothing)\b|\b(?:nobody|no one) (?:answers|gets|calls|writes|comes) (?:to )?(?:us |me |you )?back\b|\bleads?\b.{0,24}\b(?:cold|dies?|dead|nowhere|disappear)\b/],
  ['papers', /\b(?:fill|fills|filling|filled) (?:out |in )?(?:the |my |our |their |any )?(?:forms?|papers?|paperwork)\b|\bbeg\w*\b.{0,40}\b(?:statements?|papers?|forms?|documents?|stubs?)\b|\bshoe ?box\w*\b|\breceipts?\b.{0,30}\b(?:missing|late|never)\b|\btax season\b|\bwithout (?:the |their |an? )?(?:\w+ )?(?:card|papers?|forms?)\b/],
  ['waiting', /\b(?:never|don'?t|doesn'?t|not|forever to) (?:send|sends|give|gives|get) (?:me |us )(?:the |their |any )?(?:texts?|pictures?|photos?|content|logo|words|copy)\b|\bnever ready to (?:print|go|cut)\b|\bwaiting list\b.{0,20}\b(?:weeks|months)\b/],
  ['delivered', /\bonly took (?:half|some|part)\b|\bsent (?:half|some|part) (?:of it )?back\b|\b(?:can'?t|couldn'?t|how do i) prove\b|\bnever got (?:the|their|my|it)\b.{0,12}\b(?:package|box|delivery|order)\b|\bsays (?:he|they) (?:fixed|did|cleaned|finished) it\b/],
  ['status', /\b(?:lying|sitting|standing|lies|sits|lie|sit) (?:here|there|around)\b.{0,60}\bpick\w*|\b(?:is|are) (?:ready|here|in)\b.{0,16}\b(?:and|but) nobody (?:picks|comes|calls)\b|\bnobody (?:told|tells) (?:her|him|them|the customers?)\b|\bcontainers?\b.{0,12}\blate\b|\bcalls? (?:me )?where (?:is|are)\b/],
  ['parts', /\b(?:don'?t|doesn'?t|didn'?t|never|not) (?:have|had|got|bring|brought) the (?:right )?parts?\b/],
  ['missed', /\b(?:texts?|calls?|rings?) (?:me )?(?:while|when) i'?m\b|\b(?:lose|losing|lost|miss) (?:\w+ )?(?:jobs|work|customers|calls|business)\b.{0,30}\b(?:pick up|answer|phone)\b/],
  ['schedule', /\b(?:two|2|three|3) \w+ (?:want|wanted|took|booked|ask for) the same\b|\bwho(?:'?s| is) (?:on|at|in) (?:which|what) \w+|\bwalk[- ]?ins?\b|\bwent to the wrong \w+|\b(?:rain|snow)\w*\b.{0,24}\b(?:moves|changes|cancel\w*)\b|\b(?:drivers?|boys?|guys?|men) get lost\b/],
  ['orders', /\borders?\b.{0,40}\b(?:papers?|notes|napkins|post-?its|scraps)\b/, SELLS],
  ['twice', /\b(?:number of (?:guests|people|plates)|guest count|menus?|drawings?|plans?) (?:changes?|changed)\b|\b(?:has|have|had|with|use|used) (?:the |an )?old (?:ones?|drawings?|plans?|versions?|menu)\b|\bon (?:little |small |loose )(?:papers|notes|napkins|scraps)\b|\b(?:lose|loses|lost) (?:the |that )(?:paper|address|note|slip)\b|\bnotebooks?\b/],
  ['between', /\bin (?:the|my|our) other (?:store|location|branch)\b/],
  ['low', /\bshel(?:f|ves) (?:is|are|was|stands?) empty\b|\bempty shel(?:f|ves)\b|\bwaits? for (?:one|a) (?:small |little |single )?(?:part|piece|hinge|screw|box|thing)\b/],
  ['runsout', /\b(?:forg[eo]t\w*|miss(?:ed|es)?) (?:a |the |my |our )?(?:court |filing |closing )?(?:dates?|deadlines?)\b/],
  ['hire', /\b(?:quit|quits|leaves?|left)\b.{0,16}\bafter (?:a|one|two|three|\d+) (?:days?|weeks?|months?)\b|\b(?:staff|girls|guys|workers|aides|teachers|counselors|drivers) (?:quit|quits|leaves?|keep leaving)\b(?! (?:the|a|my|me|their)\b)/],
  ['wrong', /\b(?:deliver\w+|orders?|packages?|boxes|furniture)\b.{0,16}\bcomes? back\b.{0,16}\b(?:broken|damaged|wrong)\b/],
  ['service', /\bnobody (?:booked|books|remembers)\b.{0,24}\b(?:maintenance|service|check\w*|tune\w*)|\bmaintenance\b.{0,24}\b(?:nobody|forg[eo]t|never)\b/],
  ['where', /\bnobody knows (?:whose|which (?:is|one))\b|\bno idea whose\b|\bwhich \w+ (?:were|was|are|is) (?:cleaned|done|finished|ready|fixed|started)\b|\balmost (?:done|ready|finished)\b/],
  ['sells', /\btoo (?:much|many) of (?:the|one|this)\b|\b(?:sit|sits|hang|hangs|lie|lies) (?:there )?(?:for|all) (?:months|years|season)\b/],
  ['many', /\bsame (?:\w+ )?questions?\b/],
  ['owed', /\bstop(?:s|ped)? paying\b/],
  ['leaves', /\b(?:remember|know) what (?:he|she|they|somebody|someone) (?:gave|bought|ordered|wanted|got|said)\b|\bcalls? the same (?:person|customer|client|people)\b/],
  ['callback', /\bwho (?:asked|called|wanted|wrote)\b.{0,20}\b(?:about|for|which|what)\b/],
  ['tasks', /\b(?:complain\w*|ask\w*)\b.{0,16}\bforg[eo]t\w* who\b/],
  ['extras', /\bone more (?:change|thing|small thing)\b|\bwants? to (?:add|change) (?:something|one|a)\b|\bchang\w+ (?:the |their )?\w+ in the middle\b/],
  ['crew', /\b(?:driver|man|men|guy|worker|girl|aide|one of (?:them|mine))\b.{0,10}\b(?:is|gets?|got|calls? in) sick\b/],
];
/** What this sentence means, whoever says it. '' = none of these. */
export const saysIt = (w: string, does: string): string => SAYS.find(([, r, only]) => r.test(w) && (!only || only.test(does)))?.[0] ?? '';
