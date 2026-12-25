export default `
KIND: out
TRADE: Excavation and site work | Digs foundations, trenches and driveways, and takes houses down
NAME: Level Ground Site Work
WORK: Dig | Digs
STEP: Asked; Walked the lot; Price is out; Signed; Pipes are marked; Dug and paid; Took somebody cheaper
WAITS: Price is out | Signed
PRICE: Foundation for a house | 14500 | 960 | Digging, and the dirt goes away
PRICE: Trench for a water line, 60 feet | 3800 | 480 | Open and closed the same day
PRICE: Take down an old house | 22000 | 960 | With the papers for the town
PRICE: Machine with a man, a day | 1650 | 480 | For builders, eight hours
PRICE: Walk the lot | 0 | 45 | Have the plan with you
EXTRA: Truckload of gravel | 620
EXTRA: Haul one more load of dirt | 450
QUIET: a foundation behind the old house | 14500 | 19 | Hi {first}, I have a machine free next week. Is your lot ready to dig? | We were waiting for the last tree to come down. It's down! Come. | They were waiting for a tree to come down.
OWES: two foundations for a builder | 29000 | 26 | Just paid it. The houses stand already, how did I forget the hole!
CLAIM: a rock nobody saw | 4200 | $4,200 for a rock? You looked at the lot yourself! | Rock we have to hammer is $350 an hour, on top of the price. | Twelve hours on one rock. I saw it. Ok.
CALL: We're building an addition and need a hole behind the house. When can you come and look? | A hole for an addition
LIST: Machines and lots | Lot
COLUMN: Digging day | date
COLUMN: Which machine | choice | The big one/The small one/Two machines
COLUMN: Loads of dirt | number
COLUMN: Price | money
STANDS: Waits for the marks/Ready to dig/Hole is open/Inspector comes/Filled and flat
ROW: The corner lot, foundation | 0 | The big one | 38 | 14500 | Ready to dig
ROW: The trench by the school | -1 | The small one | 4 | 3800 | Hole is open
ROW: The old white house | 5 | The big one | 26 | 22000 | Waits for the marks
ROW: The driveway up the hill | 1 | Two machines | 12 | 8700 | Ready to dig
ROW: The pool for a day camp | 3 | The big one | 45 | 11200 | Waits for the marks
ROW: The addition with a gate | 0 | The small one | 9 | 5400 | Inspector comes
ROW: The parking lot | 8 | Two machines | 60 | 31000 | Waits for the marks
ROW: The drain behind the shul | 2 | The small one | 3 | 4600 | Ready to dig
ROW: The septic hole | -5 | The big one | 11 | 6900 | Filled and flat
ACT: Waits for the marks | Pipes are marked | Ready to dig | Hi {first}, the pipes on {what} are marked. Please don't move the little flags, we dig {day}. | One flag is in my son's room
ACT: Ready to dig | The hole is open | Hole is open | Hi {first}, {what}: the hole is open and the fence stands around it. Keep the kids behind it, please. | They've been at the window since 7!
ACT: Hole is open | Call the inspector | Inspector comes | Hi {first}, {what} is dug to the inch. The inspector was called, nobody fills anything before he comes. | How deep is it? It looks like a pool!
ACT: Inspector comes | Signed, fill it | Filled and flat | Hi {first}, he signed. {what} is filled and flat, and the street is swept. | You even swept? My wife says thank you
MESS: The concrete truck is here at 7 tomorrow. Is the hole ready? | 1 | You're in the machine, and it's too loud to hear the phone.
PAPER: Digging agreement | We start when the pipes are marked, that takes three days. Rock we have to hammer is $350 an hour more. Half when we start, half when it's flat.
HELLO: Is it a new hole, or is one open already?
ASKS: Hi, how much is it to dig out a basement under a house that stands?
JOB: a foundation for a two family | 16800 | 1
JOB: a trench to the street | 3800 | 1
JOB: a wet yard that never dries | 4600 | 1
JOB: a shed that has to go | 1900 | 2
JOB: a driveway on a hill | 8700 | 2
JOB: an old house to take down | 22000 | 3
JOB: a machine for two days | 3300 | 3
JOB: a pool for a camp | 11200 | 4
JOB: a parking lot for a school | 31000 | 5
JOB: a septic hole | 6900 | 6
JOB: a hole for a big tree | 850 | 7
VISIT: Walk the lot with the plan
VISIT: Foundation, first day
VISIT: Trench, open and closed
VISIT: Meet the inspector
VISIT: Bring the small machine
VISIT: Look at a wet yard
VISIT: Twelve loads out
CALENDAR: Digging
CALENDAR: Walk the lot
CALENDAR: Trucks
CHAT: whatsapp | We found a pipe that isn't on any plan | Nobody touches it. I'm there in 20 minutes | We're all standing around it like at a show
CHAT: sms | Can you start tomorrow? | The pipes have to be marked first, that's three days. I write you the day today | Good. I'll make coffee
CHAT: email | I need prices for four lots in a row | $14,500 each, and $1,000 less if we do all four at once | Then all four
CHAT: whatsapp | Where does all the dirt go? | $450 a load, away. Or we leave you two loads for the garden | Two loads for my wife please
CHAT: sms | The truck is blocking the school bus
CHAT: webchat | Do you also take down a garage?
CHAT: facebook | How deep do you dig for a pool?
TICKET: Mud on the street | The whole block is brown, and the town already called me.
TICKET: Neighbor's wall has a crack | He says it's from your machine. Did anybody take pictures before?
TICKET: Charged one load too many | I counted eleven trucks and the bill says twelve.
TASK: Call for the marks, three lots
TASK: Grease the big machine
TASK: Pictures of the neighbor's wall
TASK: Two trucks for tomorrow at 7
TASK: Plates for the open trench
TASK: Papers for taking the house down
TASK: Sweep the street by the school
PROJECT: A third machine | One stands always broken, and builders don't wait.
PROJECT: Pictures before every dig | The neighbor's wall, the sidewalk and the street, so nobody has to argue.
REVIEW: 5 | 7 in the morning they were there, by 4 the hole was, and the street was clean.
REVIEW: 5 | They found the old pipe before the machine did.
REVIEW: 4 | Straight walls, good men. Rain cost us two days.
REVIEW: 5 | My boys talk about the big machine until today.
REVIEW: 2 | Good hole. But my lawn has tracks on it like a tank came through.
KNOW: When can you start? | Three days after the pipes are marked. In spring about two weeks.
KNOW: What if you hit rock? | Then we hammer, $350 an hour. We call you before we start.
KNOW: Do you take the dirt away? | Yes, $450 a load. A foundation is around 38 loads.
KNOW: What does a day with a machine cost? | $1,650 with the man, eight hours, and one trip in and out.
KNOW: Do we need a permit? | For a foundation yes, you or your builder get it. For taking a house down we do the papers.
GAP: Can you dig in the winter when it's frozen?
GAP: Do you buy clean dirt?
RULE: Leave the flags | moves to Pipes are marked | Hi {first}, please leave the little flags where they are. Yellow is gas, red is electric.
RULE: We're coming | 1 day before Digging day | Hi {first}, tomorrow at 7 the machine comes. Please move the cars, and tell the neighbor it's loud.
RULE: Let it settle | moves to Dug and paid | Hi {first}, thanks! The ground goes down a little in the first months. If it sinks more than an inch, write me.
TEAM: Office and trucks | in
TEAM: Runs the big machine | out
TEAM: Runs the small one | out
STATUS: This was a hill on Sunday.
STATUS: Found today, six feet down: a bottle, a horseshoe, and a pipe nobody knew about.
STATUS: Rain. The machines sleep, and so do we.
FORM: What should we dig? | A foundation; A trench; A driveway; Take something down; I need a machine
SNIPPET: Before we dig | Hi {first}, the pipes have to be marked first. We call for it, it takes three days and costs $0.
SNIPPET: Rock | Nobody sees a rock from above. If we hit one, we stop, call you, and then it's $350 an hour.
FIRM: Home builder | Foundations, one after the other
FIRM: Property manager | Drains and broken water lines
NEWS: Before the ground freezes | Hi {first}, about five weeks are left before the ground is hard. If a foundation has to be in, tell me now.
NEWS: Wet yard? | Hi {first}, look at your yard after this rain. If the water stands for two days, a drain is $4,600, and it stays dry.
CAREFUL: Kleegr doesn't know what's under the ground and doesn't see where a machine is. It keeps when the pipes were marked, who signed, and who comes when.
HEARS: excavation, excavating, excavator, excavators, site work, demolition, dig foundations, digging, dig, take down houses, backhoe, bulldozer, trenches, septic systems | foundations, dirt, gravel
`;
