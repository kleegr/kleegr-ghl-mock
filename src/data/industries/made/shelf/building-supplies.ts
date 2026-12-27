export default `
KIND: shop
TRADE: Building supplies | Sells lumber, sheetrock and doors to contractors, and brings it to the job
NAME: Two By Four Supply
WORK: Order | Orders
STEP: Sent the list; We counted it; Price is out; Said yes; On the truck; Delivered and paid; Bought at the big store
WAITS: Price is out | Said yes
PRICE: Sheetrock, 50 boards, delivered | 890 | 45 | Up to the second floor
PRICE: Framing lumber for a room | 640 | 30 | Studs, plates, and a few more than you think
PRICE: Door with frame, ready to hang | 185 | 15 | Left or right, look twice
PRICE: Everything for a house, first load | 18500 | 120 | Your list, our truck, one bill
PRICE: Special order door | 740 | 20 | Three weeks
EXTRA: Bring it upstairs, by the floor | 85
EXTRA: Box of screws, five pounds | 24
QUIET: lumber and boards for an addition | 7450 | 14 | Hi {first}, I kept your addition at last month's price. Do you still need it? | I was still waiting for the permit. It came this morning! Yes. | They were waiting for the permit.
OWES: a month on the account | 12400 | 33 | Just paid it. My bookkeeper found your bill under a level!
CLAIM: a door that was made to size | 740 | The door is two inches too wide. Take it back. | Doors made to size can't come back. We make them from your numbers. | My guy wrote 34 and not 32. Ok, it's mine.
CALL: I need sixty boards on Maple by 7 tomorrow, second floor. Can you still make it? | Sixty boards by 7
LIST: Loads going out | Load
COLUMN: Goes out | date
COLUMN: What's on it | text
COLUMN: Where to | choice | Driveway/Garage/Second floor/Roof
COLUMN: Worth | money
STANDS: Gets counted/Something is missing/Loaded/On the road/Dropped off
ROW: The load for the corner house | 0 | 60 boards, 12 buckets | Second floor | 1180 | Loaded
ROW: The windows, eleven of them | 0 | One came cracked | Garage | 4650 | Something is missing
ROW: The studs for a basement | 1 | 140 studs, 12 plates | Driveway | 920 | Gets counted
ROW: The shingles | 0 | 34 bundles | Roof | 1560 | On the road
ROW: The kitchen doors | -2 | Handles aren't here | Garage | 2300 | Something is missing
ROW: The first load, new house | 3 | Beams, joists, plywood | Driveway | 18500 | Gets counted
ROW: The deck boards | 2 | 16 footers, 90 of them | Driveway | 2700 | Gets counted
ROW: The insulation, two rooms | 1 | 22 bags | Second floor | 610 | Loaded
ROW: The one with the wrong nails | -4 | New nails | Driveway | 140 | Dropped off
ACT: Gets counted | It's all there | Loaded | Hi {first}, {what}: everything is counted and loaded. The truck leaves at 6:30. | My guys are there at 7
ACT: Something is missing | It came in | Loaded | Hi {first}, what was missing for {what} just came in. It's on the next truck. | Finally! Tell him to honk
ACT: Loaded | It's leaving | On the road | Hi {first}, {what} just left the yard. Please keep the driveway free. | There's a dumpster. I'll move it
ACT: On the road | Dropped off | Dropped off | Hi {first}, {what} is dropped off, the slip is in your messages. Count it today, please. | Counted. Two more than I ordered!
MESS: Five men are standing here since 7. Where's the truck? | 1 | You have two contractors at the counter and a forklift behind you.
PAPER: Account agreement | A month's orders come on one bill, due on the 15th. Count it the day it comes, after that we can't change the slip. Doors made to size can't come back.
HELLO: Is it for a delivery that's coming, or a new order?
ASKS: Hi, can I just send you a picture of my list? It's on a piece of sheetrock
JOB: boards for three bedrooms | 890 | 1
JOB: a list on an envelope | 1350 | 1
JOB: twelve doors, half of them left | 2220 | 1
JOB: lumber for a deck | 2700 | 2
JOB: everything for an addition | 7450 | 2
JOB: windows for an old house | 4650 | 3
JOB: a front door made to size | 740 | 3
JOB: plywood, four stacks | 3800 | 4
JOB: insulation for an attic | 980 | 5
JOB: the first load for a new house | 18500 | 6
JOB: ten buckets of compound | 160 | 7
VISIT: Go over the list, new house
VISIT: Pick up twelve doors
VISIT: Look at windows
VISIT: First load, corner lot
VISIT: Open an account
VISIT: Count the returns
VISIT: Second truck, the shingles
CALENDAR: Truck, morning
CALENDAR: Truck, afternoon
CALENDAR: Go over a list
CHAT: whatsapp | Here's my list, sorry for the handwriting | I read 60 boards and 12 something | Buckets. 12 buckets
CHAT: sms | Forgot corner bead. Is the truck still there? | He's tying it down. How many? | 20! Thank you!
CHAT: email | Can you give me one price for the whole house? | $18,500 for the first load, the price stays for 30 days | Good, I'm talking to the owner tonight
CHAT: whatsapp | Is this door left or right? | Stand outside. Hinges on your left, it's a left door | Then I ordered six wrong ones
CHAT: sms | Do you have 16 footers today?
CHAT: webchat | Can a homeowner buy here too?
CHAT: sms | We have eight boards too many. Do you take them back?
TICKET: Three boards broken | Three from the bottom are broken at the corner. My guy sent a picture.
TICKET: Dropped at the wrong house | Our lumber is lying in front of number 14. We're number 41.
TICKET: Charged for what came back | We sent back eleven studs and they're still on the bill.
TASK: Count the load for tomorrow
TASK: Reorder 16 footers
TASK: Call about the cracked window
TASK: Prices from the mill, new list
TASK: Fix the forklift's left light
TASK: Cover the plywood, it rains
TASK: Call three accounts, past the 15th
PROJECT: A second truck in the morning | Everybody wants it at 7, and there's only one 7.
PROJECT: Lists by picture | They write it on the job, we count it before they're back in the van.
REVIEW: 5 | I send a picture of my list at night, and at 7 it lies on the driveway.
REVIEW: 5 | They called and asked if I really want eleven left doors. I didn't.
REVIEW: 4 | Good people, good lumber. Get there before 7 or stand in line.
REVIEW: 5 | Boards on the second floor before my men had their coffee.
REVIEW: 2 | The truck came at 10 and I paid five men for standing around.
KNOW: When does the truck come? | Two rounds, 6:30 and 12:30. Orders until 4 go out the next morning.
KNOW: Do you bring it upstairs? | Boards to the second floor are in the price. Every floor above is $85.
KNOW: Can I bring something back? | Whole boards and closed boxes, 30 days. Not what was made to size.
KNOW: How long is a price good? | 30 days. Lumber moves up and down, we tell you before it changes.
KNOW: How do I open an account? | One paper and two references, two days. Then one bill a month.
GAP: Do you rent out a lift for the boards?
GAP: Can your driver take our garbage along?
RULE: Count it today | moves to Delivered and paid | Hi {first}, please count the load today and send me a picture if a board is broken.
RULE: Truck comes tomorrow | 1 day before Goes out | Hi {first}, your load comes tomorrow. Is the driveway free, and who's there to open?
RULE: Left or right | moves to Said yes | Hi {first}, before we load: stand outside every door and look where the hinges are. Tell me left or right.
TEAM: Counter and lists | in
TEAM: Loads and drives | out
TEAM: Yard and forklift | in
STATUS: 6:20 in the morning. The truck is full and the coffee is empty.
STATUS: 16 footers are in. Last time they were gone in two days.
STATUS: A list on a pizza box? We read it. We built half a house from one.
FORM: What do you need? | Send a list; Sheetrock; Lumber; Doors and windows; Open an account
SNIPPET: Picture of the list | Hi {first}, just take a picture of the list, also when it's on a wall. We count it and send you one price.
SNIPPET: Left door | Stand outside, in front of the door. If the hinges are on your left, it's a left door.
FIRM: Home builder | First load to last screw, one bill
FIRM: Building office | Doors and boards for repairs
NEWS: Lumber goes up | Hi {first}, the mill sent new prices for next month. What you order this week still goes at the old one.
NEWS: Get in the first truck | Hi {first}, orders until 4 ride with the 6:30 truck. After 4 it's the noon one. Send a picture of your list any time.
CAREFUL: Kleegr doesn't count the yard and doesn't see the truck on a map. It keeps the lists, the slips and who was told when it comes.
HEARS: building supplies, building supply, building materials, lumber yard, lumber, lumberyard, sheetrock, supply contractors, contractor supplies, sell lumber, doors and windows supply | plywood, wood
`;
