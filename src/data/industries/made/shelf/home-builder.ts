export default `
KIND: out
TRADE: Home building | Builds new houses, from the lot until the keys
NAME: Front Porch Builders
WORK: House | Houses
STEP: Asked; Walked the lot; Price is out; Signed; Permit is in; Has the keys; Took another builder
WAITS: Price is out | Signed
PRICE: House with four bedrooms | 685000 | 480 | From the hole to the keys, about ten months
PRICE: Two family house | 1140000 | 480 | Two kitchens, two doors, one roof
PRICE: Second floor on top | 148000 | 480 | You can stay downstairs
PRICE: Basement, finished | 62000 | 480 | Six weeks, with its own door
PRICE: Walk the lot | 0 | 60 | We bring a drawing and a first number
EXTRA: Outlet for an electric car | 1560
EXTRA: One more window | 940
QUIET: a house on a corner lot | 685000 | 21 | Hi {first}, your house is still only on paper. What's missing? | My wife wants the kitchen in the back, facing the yard. Can that be? | The kitchen faced the street on the plan.
OWES: the framing payment | 92000 | 12 | Just paid it. Sorry! We were standing in the living room without walls, and forgot everything.
CLAIM: one more bathroom upstairs | 24500 | $24,500 for a bathroom? You said there's room for it! | Every change is on paper with a price before we build it. | You're right, I signed it in the car. We need it anyway.
CALL: We bought a lot. What does a house with four bedrooms cost to build? | House with four bedrooms
LIST: Houses now | House
COLUMN: Keys | date
COLUMN: Now | text
COLUMN: Waits for | choice | Nothing/The town/The owner/A sub
COLUMN: Price | money
STANDS: Foundation/Frame and roof/Pipes and electric/Walls and floors/Done
ROW: The house on the hill | 95 | Roof gets closed this week | Nothing | 742000 | Frame and roof
ROW: The two family on the corner | 140 | Concrete is dry, waits for the inspector | The town | 1140000 | Foundation
ROW: The house with the porch | 38 | Second coat of paint | Nothing | 698000 | Walls and floors
ROW: The house next to the shul | 74 | Pipes on the second floor | A sub | 815000 | Pipes and electric
ROW: The long narrow lot | 210 | Digging | Nothing | 655000 | Foundation
ROW: The house with nine bedrooms | 61 | Which tile in five bathrooms | The owner | 1285000 | Walls and floors
ROW: Second floor for a family of ten | -4 | Stairs go in, four days late | Nothing | 148000 | Walls and floors
ROW: The house behind the school | 88 | Meters and panel | A sub | 720000 | Pipes and electric
ROW: The basement with its own door | -3 | They moved in | Nothing | 62000 | Done
ACT: Foundation | The frame goes up | Frame and roof | Hi {first}, {what}: the concrete is dry and the wood is here. From tomorrow it looks like a house. | We drive by every evening!
ACT: Frame and roof | The roof is closed | Pipes and electric | Hi {first}, {what}: the roof is closed. Come before the walls close, and show us where the outlets go. | We come on Sunday with a tape measure
ACT: Pipes and electric | The town said yes | Walls and floors | Hi {first}, {what}: the town looked at everything, and the walls close now. Tile and doors have to be picked by Monday. | Five bathrooms. We picked four
ACT: Walls and floors | Here are the keys | Done | Hi {first}, {what} is ready. We walk through every room together, and then you get the keys. | I can't believe it!
MESS: When do we get the keys? My lease ends in six weeks! | 3 | You're on a roof, and three trucks can't get in.
PAPER: House agreement | You pay in five parts, each one when that part of the house stands. Every change is on paper with a price before we build it. The keys come when the town has signed.
HELLO: Do you have a lot already, or are you still looking?
ASKS: Hi, we have a lot. What does it cost to build a house with five bedrooms?
JOB: a house on an empty lot | 685000 | 1
JOB: a two family with two doors | 1140000 | 1
JOB: a second floor for two bedrooms | 148000 | 1
JOB: a house where an old one stood | 790000 | 2
JOB: a lot with a steep back | 730000 | 2
JOB: a house with a ground floor bedroom | 712000 | 3
JOB: two houses, one street | 1370000 | 3
JOB: a kitchen that faces the yard | 698000 | 4
JOB: a basement with its own door | 62000 | 5
JOB: a house that waited two years | 655000 | 6
JOB: a plan bought online | 590000 | 7
VISIT: Walk the lot
VISIT: Walk through with the owner
VISIT: Inspection before the walls
VISIT: Mark the outlets
VISIT: Concrete for the garage
VISIT: Hang the front door
VISIT: Go through the last list
CALENDAR: Lots and prices
CALENDAR: On the houses
CALENDAR: Town and inspections
CHAT: whatsapp | Can we still make the kitchen two feet longer? | Until Thursday, then the frame stands. $3,800, the paper is on your phone | I signed. She's jumping
CHAT: sms | How long does it take from today? | The town two months, and then about ten. You see every week where it stands | So by Pesach next year
CHAT: email | We bought three lots next to each other. Can you give us one price for all? | Yes, and the third one gets cheaper. Plans and price are attached | I sit down with it tonight
CHAT: whatsapp | Is somebody there today? The door is open | Yes, the pipes come in today. Put on a hard hat and look | It's bigger than on paper!
CHAT: sms | The neighbor asks how long the truck stands in front of his house
CHAT: webchat | Do you build only houses, or also a second floor?
CHAT: instagram | Which stone is that in the front?
TICKET: A door sticks | The door of the back bedroom sticks since it rained.
TICKET: A crack over a window | There's a thin line over the window on the stairs. Is that something?
TICKET: One room stays cold | The corner room is always colder than the others.
TASK: Ask the town for the inspection
TASK: Order windows, eleven weeks
TASK: Call the concrete truck for seven
TASK: Get a paper signed before the wall closes
TASK: Send the owner this week's pictures
TASK: Rent a lift for the roof
TASK: Pay the frame crew
PROJECT: Every change on paper | No change gets built before somebody signed it.
PROJECT: One list for the last week | Every room, every small thing, one page.
REVIEW: 5 | Every week we got pictures and one line about what's next. I never had to ask.
REVIEW: 5 | They told us about the rock under the lot before we bought it.
REVIEW: 4 | Beautiful house. The windows came five weeks late.
REVIEW: 5 | We changed our mind eleven times, and every time we knew the price first.
REVIEW: 2 | The house is good, but the driveway took until the summer.
KNOW: How long does a house take? | About ten months after the permit. The permit takes six to nine weeks.
KNOW: When do we pay? | In five parts. Each one when that part of the house stands.
KNOW: Can we still change something? | Yes, until that part gets built. You see the price first and sign it.
KNOW: Do you have an architect? | We work with yours, or we bring one. Plans start at $9,500.
KNOW: What does it cost? | Most of our houses are between $655,000 and $1,300,000, without the lot.
GAP: Do you help with the bank?
GAP: Can we live in the basement while you build upstairs?
RULE: Pick the tile | moves to Permit is in | Hi {first}, your permit is in! Tile, doors and faucets take the longest. Can we sit down this week?
RULE: Walk through | 7 days before Keys | Hi {first}, in one week you get the keys. Let's walk through every room and write down what's missing.
RULE: First winter | moves to Has the keys | Hi {first}, new wood moves in the first winter. Write down what sticks, and we come once for all of it.
TEAM: Office and town | in
TEAM: Runs the houses | out
TEAM: Carpenter | out
STATUS: Yesterday a hole, today a floor.
STATUS: Four men, one beam, no crane. It's up.
STATUS: Come see a house before the walls close. Sunday at 11, bring boots.
FORM: What do you want to build? | A new house; A two family; A second floor; A basement; I'm still looking for a lot
SNIPPET: Before the walls close | Hi {first}, the walls close on Monday. Take a picture of every wall, one day you'll look for a pipe.
SNIPPET: This week at your house | Hi {first}, this week: the roof, the back windows, and the first pipes. Nothing waits for you.
FIRM: Architect | Draws what we build
FIRM: Bank | Pays the house in five parts
NEWS: One place in the spring | Hi {first}, we start three houses in the spring, and two have a name already. Should we walk your lot?
NEWS: Your house is a year old | Hi {first}, one year in the house! We come and go through every door, window and drain. When does it suit you?
CAREFUL: Kleegr doesn't order concrete and doesn't talk to the town by itself. It keeps every house, every change with its price, and what each one waits for.
HEARS: home building, home builder, home builders, house builder, house builders, build houses, builds houses, building houses, build homes, building homes, install houses, install homes, install a house, install whole houses, new houses, new homes, custom homes, custom houses, new home construction, house building, one family houses, single family homes, two family houses, whole houses, houses from the ground up, homes from the ground up | whole house, build a house
`;
