export default `
KIND: out
TRADE: Fences and gates | Puts up vinyl, wood and chain link fences, and gates that close
NAME: Good Neighbor Fence
WORK: Fence | Fences
STEP: Asked; Walked the line; Price is out; Signed; Ground is marked; Up and paid; Neighbor said no
WAITS: Price is out | Signed
PRICE: White vinyl, 100 feet | 6200 | 480 | Six feet high, every post in concrete
PRICE: Cedar, 100 feet | 5200 | 480 | The nice side looks at the neighbor
PRICE: New gate | 780 | 180 | Closes by itself, with a lock
PRICE: Chain link, 200 feet | 6800 | 480 | For lots, yards and ball fields
PRICE: Measure and walk the line | 0 | 45 | Have the survey ready
EXTRA: Take down the old fence, 10 feet | 70
EXTRA: Post cap with a light | 38
QUIET: a white fence with a gate | 6980 | 24 | Hi {first}, I still have your fence on the list. What did the neighbor say? | They pay half if it's white on their side too! It is? Then yes! | They were waiting for the neighbor to agree.
OWES: a cedar fence and two gates | 6760 | 20 | Just paid it. Three weeks now, and not one ball at the neighbor's!
CLAIM: nine post holes in rock | 585 | Extra for rocks? I ordered a fence. The rocks were there before you came! | Where we hit rock, every post hole is $65 more. | Ok, I signed that. We live in Rockland, what did I expect.
CALL: I need a white fence for the back yard, about a hundred feet. When can you measure? | A white fence
LIST: Fences going up | Fence
COLUMN: Digging day | date
COLUMN: Feet | number
COLUMN: Next door | choice | Neighbor knows/Neighbor doesn't know/Neighbor pays half
COLUMN: Price | money
STANDS: Waits for the survey/Ground gets marked/Posts are in/Panels go up/Done
ROW: The white one around the yard | 0 | 140 | Neighbor doesn't know | 8680 | Posts are in
ROW: The cedar with the wide gate | 1 | 90 | Neighbor knows | 5460 | Panels go up
ROW: The black one around the pool | -2 | 120 | Neighbor knows | 7900 | Waits for the survey
ROW: The short one by the driveway | 2 | 35 | Neighbor pays half | 2170 | Ground gets marked
ROW: The chain link around the lot | 4 | 200 | Neighbor knows | 6800 | Ground gets marked
ROW: The yeshiva's ball fence | 7 | 110 | Neighbor knows | 9900 | Waits for the survey
ROW: The one the wind took | 1 | 24 | Neighbor pays half | 1250 | Posts are in
ROW: The dog run behind the garage | 5 | 60 | Neighbor doesn't know | 2100 | Waits for the survey
ROW: The picket fence in front | -6 | 45 | Neighbor knows | 2300 | Done
ACT: Waits for the survey | The survey came | Ground gets marked | Hi {first}, I have the survey for {what}. Now they mark the gas and water, then we dig. | Tell them the sprinklers too, please
ACT: Ground gets marked | Posts go in | Posts are in | Hi {first}, the posts for {what} are in. Two days nobody leans on them, the concrete is wet. | Too late. There's a small hand in it
ACT: Posts are in | It's on your side | Panels go up | Hi {first}, {what}: every post stands six inches on your side, like on the survey. Panels come tomorrow. | They went back in. With the tape measure!
ACT: Panels go up | It's up | Done | Hi {first}, we're done with {what}. Go through the gate with both hands full, it closes alone. | It closed on my foot. Perfect!
MESS: The neighbor is outside with a tape measure and says it's on their side! | 1 | Let go now, and the post falls over in wet concrete.
PAPER: Fence agreement | We stay six inches on your side, by your survey. Where we hit rock, every post hole is $65 more. Half when you sign, half when the gate closes.
HELLO: Is it a new fence, or did the wind take the old one?
ASKS: Hi, the dog is at the neighbor's again. How much is a fence?
JOB: a yard with three neighbors | 9300 | 1
JOB: a gate that drags on the ground | 380 | 1
JOB: a fence for a dog that jumps | 6200 | 1
JOB: a pool fence before the inspection | 7400 | 2
JOB: two panels after the wind | 690 | 2
JOB: one fence, two neighbors pay | 6200 | 3
JOB: a fence on top of a wall | 5800 | 3
JOB: a lot full of machines | 6800 | 4
JOB: a gate for two cars | 3400 | 5
JOB: a day camp ball field | 8900 | 6
JOB: a fence the neighbor didn't want | 4600 | 7
VISIT: Walk the property line
VISIT: Dig twenty holes
VISIT: Panels, second day
VISIT: Hang the double gate
VISIT: Talk to both neighbors
VISIT: Fix a gate that drags
VISIT: Measure a builder's lot
CALENDAR: Measuring
CALENDAR: Crew days
CALENDAR: Gates
CHAT: sms | Which side of the fence is mine, the nice one? | With wood the nice side looks at the neighbor. Vinyl is nice on both | Then vinyl. I'm not that good a neighbor
CHAT: whatsapp | My survey is from 1988. Is it still good? | If the house didn't move, yes. Send me a picture of it | It didn't move
CHAT: email | The town wants a fence around our lot in ten days. Can you do that? | Chain link, 200 feet, $6,800. Marking the ground takes three days, so say yes today | Yes. Today
CHAT: whatsapp | Can it be lower by the kitchen window? My mother likes to look out | Two panels at four feet, same price | She says you're a good person
CHAT: facebook | How high can it be before the town gets involved?
CHAT: sms | The gate opens by itself when there's wind
CHAT: webchat | Do you take away the old fence too?
TICKET: The gate doesn't catch | It only closes if I lift it and give it a kick.
TICKET: You hit a sprinkler pipe | Since the posts are in there's a small lake by the third one.
TICKET: A panel rattles | Every windy night it sounds like somebody's knocking.
TASK: Order ground marks for two houses
TASK: Twelve bags of concrete for tomorrow
TASK: Ask again for the missing survey
TASK: Four white post caps
TASK: Who took the long level?
TASK: Write the neighbor who pays half
TASK: Bring back the rock drill
PROJECT: A row of samples by the office | Six kinds next to each other, so people can touch them.
PROJECT: Gates that open from the car | Everybody asks. We need a man who does motors.
REVIEW: 5 | Both neighbors like it. That never happened before on this street.
REVIEW: 5 | They found the old survey stakes under the bushes. No fight, no lawyers.
REVIEW: 4 | Straight like a ruler. Took a week longer because the ground had to be marked.
REVIEW: 5 | The dog walked around it twice, looked at me, and went in.
REVIEW: 2 | The fence is good. They put the dirt from the holes on my flower bed.
KNOW: What does a foot cost? | Vinyl $62, cedar $52, chain link $34. That's with the posts in concrete.
KNOW: How close to the line can it be? | We stay six inches on your side. Without a survey we don't dig.
KNOW: How long does it take? | About three days until the ground is marked, then two days of work.
KNOW: When can we use it? | Two days after the posts go in. Before that nobody leans on them.
KNOW: Should I tell my neighbor? | Yes, a week before. Some of them pay half.
GAP: Do you paint old fences?
GAP: What if the neighbor's tree stands on the line?
RULE: Show us the pipes | 2 days before Digging day | Hi {first}, in two days we dig. Where are the sprinkler pipes? Nobody marks those, only you know.
RULE: Leave the little flags | moves to Ground is marked | Hi {first}, please leave the little flags in the grass. Yellow is gas, blue is water. Kids love to collect them.
RULE: After the frost | moves to Up and paid | Hi {first}, the first winter a gate can sink a little. If it drags, write me. In the first year it's $0.
TEAM: Office | in
TEAM: Digs, sets posts | out
TEAM: Panels and gates | out
STATUS: Twenty posts, one string. Look along the top.
STATUS: This rock came out of hole number seven. Now it has flowers around it.
STATUS: That was some wind. If your fence is lying down, send a picture, we're out all day.
FORM: Who should stay in, or out? | Kids; A dog; The neighbors; It's for a pool; It's a building lot
SNIPPET: The survey | Hi {first}, look in the folder from when you bought the house. It's a drawing with your lines on it. A picture is enough.
SNIPPET: Wood or vinyl | Wood costs less today and wants paint every three years. Vinyl costs more today and wants a hose.
FIRM: Home builder | Chain link around every new lot
FIRM: Day camp | Ball fields and gates every spring
NEWS: The ground is soft again | Hi {first}, the ground is soft and the list is still short. A fence you order this week stands in three weeks.
NEWS: Does it still close? | Hi {first}, after the winter gates drag. We set yours straight for $95. Lift it once, and write me if it scratches the ground.
CAREFUL: Kleegr doesn't know where the property line is, and never says which neighbor is right. It keeps the survey, the paper, and what was said to whom.
HEARS: fence, fences, fencing, fence company, fence contractor, fence guy, vinyl fence, vinyl fences, wood fences, chain link, chain link fences, install fences, build fences, put up fences, fences and gates, pool fences | gates, gate, railings
`;
