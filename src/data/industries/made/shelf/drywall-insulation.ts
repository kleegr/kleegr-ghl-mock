export default `
KIND: out
TRADE: Drywall and insulation | Insulates, hangs boards, tapes and sands, until the painter can come
NAME: Smooth Wall Drywall
WORK: Job | Jobs
STEP: Asked; Measured it; Price is out; Said yes; Boards are up; Smooth and paid; Did it himself
WAITS: Price is out | Said yes
PRICE: Room, boards and taping | 1450 | 480 | Three coats, sanded
PRICE: Whole house, ready to paint | 14800 | 960 | About 220 boards
PRICE: Spray foam, one floor | 4600 | 480 | Nobody in the house for a day
PRICE: Ceiling after a leak | 580 | 180 | Cut out, closed, and you don't see where
PRICE: Every apartment in a building | 6200 | 960 | For owners and builders, each one
EXTRA: Round corners, a room | 160
EXTRA: Quiet board for one wall | 240
QUIET: a basement with three rooms | 5200 | 16 | Hi {first}, is the electric in the walls? Then I can close your basement. | The electrician forgot one plug. Now it's all in. Yes, close it! | They were waiting for the electrician's last plug.
OWES: four apartments, ready to paint | 24800 | 31 | Just paid it. The painter asked who made those walls. Beautiful!
CLAIM: closing a wall a second time | 380 | You closed it, why do I pay again? | If somebody opens a wall after we close it, closing it again is $380. | The plumber forgot a pipe. I'll send it to him.
CALL: The electrician is done and I need the whole floor closed by next week. Can you do that? | A floor to close
LIST: Floors in work | Floor
COLUMN: Painter comes | date
COLUMN: Boards | number
COLUMN: Which coat | choice | None yet/First/Second/Third
COLUMN: Price | money
STANDS: Walls still open/Boards are up/Being taped/Gets sanded/Ready to paint
ROW: The basement on the corner | 0 | 64 | Second | 5200 | Being taped
ROW: The second floor, new house | 2 | 110 | None yet | 7400 | Boards are up
ROW: The kitchen without walls | 4 | 26 | None yet | 1900 | Walls still open
ROW: The four apartments | 7 | 340 | First | 24800 | Being taped
ROW: The office by the station | -1 | 48 | Third | 3900 | Gets sanded
ROW: The ceiling after the bath | 0 | 3 | Second | 580 | Being taped
ROW: The boys' room | 1 | 14 | Third | 1450 | Gets sanded
ROW: The attic with the slope | 5 | 38 | None yet | 4100 | Walls still open
ROW: The hallway | -4 | 9 | Third | 720 | Ready to paint
ACT: Walls still open | Everybody's done, close it | Boards are up | Hi {first}, {what}: the boards are up. If somebody forgot a wire, now is a bad time. | I asked them three times. They swear
ACT: Boards are up | Start taping | Being taped | Hi {first}, first coat is on in {what}. It has to dry a day, please keep the heat on. | Heat is on, 70 degrees
ACT: Being taped | Last coat is dry | Gets sanded | Hi {first}, tomorrow we sand {what}. Close the doors and cover the couch, it gets white. | We're going to my sister
ACT: Gets sanded | Painter can come | Ready to paint | Hi {first}, {what} is smooth and swept. Your painter can come tomorrow. | I put my hand on it. Like glass!
MESS: The painter is standing here at 8 with his men. Is it dry? | 1 | You're on stilts, with a trowel in each hand.
PAPER: Wall agreement | Before we close a wall, everybody else is done. Opening and closing it again is $380. Three coats, each one dries a day. Half when boards are up.
HELLO: Are the walls open or closed right now?
ASKS: Hi, do you come for a small hole too? A doorknob went through the wall
JOB: a hole from a doorknob | 180 | 1
JOB: a ceiling with a brown ring | 580 | 1
JOB: a floor to close by next week | 7400 | 1
JOB: a room that's always cold | 980 | 2
JOB: a basement with three rooms | 5200 | 2
JOB: a quiet wall between neighbors | 1150 | 3
JOB: spray foam for an attic | 4600 | 3
JOB: an office with nine rooms | 9800 | 4
JOB: a new house, 220 boards | 14800 | 5
JOB: four apartments at once | 24800 | 6
JOB: a garage ceiling | 1300 | 7
VISIT: Measure a basement
VISIT: Hang boards, three men
VISIT: Second coat
VISIT: Sand, windows open
VISIT: Spray foam, one floor
VISIT: Look at a wet ceiling
VISIT: Small holes, three rooms
CALENDAR: Boards
CALENDAR: Coats
CALENDAR: Measuring
CHAT: whatsapp | Can the painter come tomorrow? | The last coat went on at 4. Give it until Tuesday | He says you say that to everybody
CHAT: sms | I still see a line on the ceiling | By day or with the lamp on the side? | With the lamp. By day it's perfect
CHAT: email | Price per apartment for four, two bedrooms each? | $6,200 each, boards and three coats, ready to paint | Good, when can you start?
CHAT: whatsapp | How bad is the dust? | One bad day. We close the doors with plastic and vacuum after | One day we survive
CHAT: sms | The plumber wants to open the wall again
CHAT: webchat | Do you also paint?
CHAT: facebook | Can you make a round corner like that?
TICKET: I see the screws | In the boys' room I count eleven little circles through the paint.
TICKET: Crack over the door | Since the heat is on there's a thin line over the kitchen door.
TICKET: White dust in the closets | It came into every closet, also the closed ones.
TASK: Order 110 boards, second floor
TASK: Ask if the wires are in
TASK: Buckets of compound, 14
TASK: Fix the left stilt
TASK: Third coat by the station
TASK: Tell the painter Tuesday
TASK: Plastic for four doors
PROJECT: A lift for the boards | So three men don't carry 64 boards down a staircase.
PROJECT: Everybody signs before we close | Electric, plumbing, alarm: one line from each, and then the wall goes up.
REVIEW: 5 | The painter asked me who did the walls. That's the best review there is.
REVIEW: 5 | A leak took my ceiling. Today I can't find the place any more.
REVIEW: 4 | Smooth like paper. The dust we'll find until Pesach.
REVIEW: 5 | They called and asked: is really everything in the wall? It wasn't.
REVIEW: 2 | Good walls, but the painter waited two days for the last coat.
KNOW: How long does a room take? | One day for boards, three for the coats. Each one has to dry.
KNOW: What does a room cost? | Around $1,450 with everything, ready to paint.
KNOW: Do you fix small holes? | Yes, $180 for up to three. We come twice, because it has to dry.
KNOW: When can the painter come? | One day after we sanded. We write him ourselves, if you want.
KNOW: Do we have to move out? | For boards no. For spray foam one day and one night.
GAP: Can you make a wall that hides a door?
GAP: Do you take away old plaster?
RULE: Is everything in? | moves to Said yes | Hi {first}, before we close: electric, plumbing, alarm, speakers. Is everybody done? Please ask them once more.
RULE: Keep it warm | moves to Boards are up | Hi {first}, please keep the heat at 70 this week, also at night. Cold walls don't dry.
RULE: The painter | 1 day before Painter comes | Hi {first}, tomorrow the painter can come. We swept, but please wipe the window sills once.
TEAM: Office and prices | in
TEAM: Hangs boards | out
TEAM: Tapes and sands | out
STATUS: 110 boards, two flights of stairs, three men. Ask us about our backs.
STATUS: Can you find where the leak was? We can't any more either.
STATUS: He's not tall. Those are stilts.
FORM: What do you need closed? | One room; A whole floor; A ceiling after a leak; Small holes; Spray foam
SNIPPET: Three days | Hi {first}, it's three coats, and each one dries a day. If I rush it, you see it later.
SNIPPET: Before we close | Please walk through once with your phone and film every open wall. One day you'll look for a pipe.
FIRM: Home builder | Whole houses, ready to paint
FIRM: Property manager | Ceilings after every leak
NEWS: Cold rooms | Hi {first}, which room is always cold at your place? One wall with new insulation is $980, and it's done in two days.
NEWS: Before the summer | Hi {first}, basements are what everybody wants now. If the kids should be down there in July, we should measure this month.
CAREFUL: Kleegr doesn't know what's inside a wall and doesn't measure. It keeps who said "I'm done", which coat is on, and when the painter was told.
HEARS: drywall, dry wall, sheetrock contractor, sheetrock guy, hang sheetrock, taping, spackle, spackling, insulation, spray foam, plaster, plastering | walls, ceilings
`;
