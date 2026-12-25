export default `
KIND: rent
TRADE: Medical supplies | Rents and sells hospital beds, wheelchairs and lifts, and sets them up at home
NAME: Steady Step Supply
WORK: Rental | Rentals
STEP: Called; Checked what fits; Price is out; Said yes; Set up at home; Came back, paid; Borrowed one
WAITS: Price is out | Said yes
PRICE: Hospital bed, a month | 185 | 60 | We bring it, build it, and show how it goes up
PRICE: Wheelchair, a month | 65 | 20 | Three widths, bring the door size
PRICE: Knee scooter, a week | 35 | 15 | The kids will want a turn
PRICE: Supplies for a senior home, a month | 1450 | 45 | Every Monday, one list, one bill
PRICE: Lift chair, to keep | 890 | 45 | Four colors, it stands you up
EXTRA: Ramp for two steps, a month | 40
EXTRA: Table that rolls over the bed | 25
QUIET: a bed and a table, two months | 395 | 13 | Hi {first}, the bed is free this week. Should we bring it on Monday? | We had to move the piano out of that room first. It's out! Yes. | They had to clear the room first.
OWES: three months of supplies for a home | 4350 | 22 | Just paid it. Sorry, our office moved and so did your bill!
CLAIM: a wheelchair that stayed five months | 325 | I thought we paid it once. Who rents a chair by the month? | The chair is $65 for every month that starts, until it's back here. | Every month, yes. I read it now. It was in the garage.
CALL: We need a hospital bed at home by tomorrow. Can you bring it and build it up? | A bed by tomorrow
LIST: What's out there | Piece
COLUMN: Should come back | date
COLUMN: Which size | text
COLUMN: Where it stands | choice | Downstairs/Upstairs/No elevator
COLUMN: A month | money
STANDS: Gets cleaned/Goes out/At their house/Should be back/Back on the shelf
ROW: The electric bed, long one | 12 | 84 inches | Upstairs | 185 | At their house
ROW: The narrow wheelchair | -3 | 16 inches | Downstairs | 65 | Should be back
ROW: The wide wheelchair | 0 | 22 inches | No elevator | 85 | Goes out
ROW: The knee scooter with a basket | 1 | Fits all | Downstairs | 95 | At their house
ROW: The ramp for the holidays | 5 | Six feet | Downstairs | 40 | At their house
ROW: The bed for the third floor | 0 | 80 inches | No elevator | 185 | Goes out
ROW: The walker with a seat | -8 | Medium | Upstairs | 30 | Should be back
ROW: The lift, the heavy one | 20 | Holds 400 pounds | Downstairs | 240 | Gets cleaned
ROW: The bath bench | -4 | White, long | Upstairs | 20 | Back on the shelf
ACT: Gets cleaned | On the truck | Goes out | Hi {first}, {what} is clean and on the truck. We call when we're ten minutes away. | The front door is open
ACT: Goes out | It stands there | At their house | Hi {first}, {what} stands there and works. If anything squeaks, write me, day or night. | He pressed every button already
ACT: At their house | Ask for it back | Should be back | Hi {first}, do you still need {what}? If not, we pick it up and the bill stops. | Yes, take it! It blocks the hallway
ACT: Should be back | It came back | Back on the shelf | Hi {first}, we have {what} back. The bill stops today. | Good. We hope we don't need it again!
MESS: The bed goes up and doesn't come down any more! | 1 | It's the plug behind the headboard, and only you know that.
PAPER: Rental paper | A month starts the day we set it up, and every month that starts is paid. We pick it up for $0, one day after you call.
HELLO: Is it something new, or something of ours that stands at your house?
ASKS: Hi, do you rent wheelchairs for one week? We have a wedding
JOB: a wheelchair for a wedding | 65 | 1
JOB: a bed for my mother's visit | 185 | 1
JOB: something for three steps | 40 | 1
JOB: a chair that stands you up | 890 | 2
JOB: four walkers for a senior home | 220 | 2
JOB: two beds for two months | 740 | 3
JOB: a scooter for a broken toe | 70 | 3
JOB: a ramp for a shul | 480 | 4
JOB: a bed on the second floor | 185 | 5
JOB: everything for a senior home | 1450 | 6
JOB: a wheelchair for the airport | 65 | 7
VISIT: Set up a bed, second floor
VISIT: Pick up a wheelchair
VISIT: Measure the bathroom door
VISIT: Try three lift chairs
VISIT: Monday round, senior home
VISIT: Fix a wheel on a walker
VISIT: Show them how the lift works
CALENDAR: Bring and set up
CALENDAR: Pick up
CALENDAR: Come and try
CHAT: whatsapp | Does the bed fit through a 28 inch door? | It comes in three pieces, each one fits through 24 | Then even my kitchen door works
CHAT: sms | Can you come today still? | Yes, between 4 and 6. Two men, 25 minutes, and it stands | You have no idea how that helps
CHAT: email | We need gloves and pads for thirty rooms, every week | $1,450 a month, every Monday, on one bill | Start this Monday please
CHAT: whatsapp | We don't need the chair any more | We come tomorrow, and the bill stops today | That's fair, thank you
CHAT: sms | Which side does the table go on?
CHAT: webchat | Do you have a wheelchair a child fits in?
CHAT: facebook | Can I come and sit in the lift chairs?
TICKET: The wheel squeaks | You hear my father coming from the other end of the house.
TICKET: Billed after it came back | You took the bed on the 3rd and I still got a bill for the new month.
TICKET: The remote is gone | We looked under the bed and in it. Can you bring another remote?
TASK: Clean the two beds from yesterday
TASK: Order sixteen inch wheelchairs
TASK: Call about everything that's late
TASK: Charge the lift overnight
TASK: Batteries for four remotes
TASK: Load the Monday round
TASK: Find the ramp, the six foot one
PROJECT: A number on every piece | So everybody knows which chair stands at whose house.
PROJECT: A corner to try chairs | Four of them next to each other, with a coffee.
REVIEW: 5 | Called at 11, and at 4 the bed stood there. They even plugged in the phone.
REVIEW: 5 | They measured our door by picture, and it fit by half an inch.
REVIEW: 4 | Good chair, good people. The pick up took one day longer.
REVIEW: 5 | The driver showed my mother every button until she laughed.
REVIEW: 2 | I had to call twice until they came for the wheelchair.
KNOW: How fast can you bring a bed? | If you call before 1, the same day. It takes 25 minutes to set up.
KNOW: What if we need it only a week? | Chairs and scooters go by the week, from $25. Beds go by the month.
KNOW: Do you carry it upstairs? | Yes, $0 up to the second floor. Above that $30 a floor.
KNOW: When does the bill stop? | The day you tell us. We pick it up one day later.
KNOW: Can we buy what we rented? | Yes, and the first two months come off the price.
GAP: Can you send a chair to a hotel in Florida?
GAP: Do you take old wheelchairs?
RULE: Still needed? | 2 days before Should come back | Hi {first}, do you still need it next month? If not, we pick it up and the bill stops.
RULE: Before we come | moves to Said yes | Hi {first}, please clear a space of 4 by 8 feet, close to a plug. We do the rest.
RULE: Does it work? | moves to Set up at home | Hi {first}, everything stands. If something squeaks or sticks, write me right away.
TEAM: Counter and phone | in
TEAM: Brings and sets up | out
TEAM: Cleans and fixes | in
STATUS: A bed in 25 minutes, with two men and one screwdriver.
STATUS: A wedding out of town and grandfather should dance too? We have a chair for that.
STATUS: Somewhere out there is a walker of ours with a blue ribbon. We miss it.
FORM: What do you need at home? | A bed; A wheelchair; Something for the bath; A ramp; Supplies every month
SNIPPET: Measure the door | Hi {first}, please measure the narrowest door on the way, from frame to frame. A picture with the tape is best.
SNIPPET: Bill stops | Just write me when you don't need it any more. We come the next day, and the bill stops when you write.
FIRM: Senior home | Gloves, pads and beds, every Monday
FIRM: Home care agency | Chairs and lifts for their people
NEWS: For the holidays | Hi {first}, is somebody coming who needs a ramp or a chair? They go fast before Yom Tov. Tell me now and it's yours.
NEWS: Look in the garage | Hi {first}, is there still something of ours in your garage? Tell us, we pick it up for $0.
CAREFUL: Kleegr isn't made for health records and doesn't say what somebody needs. It keeps which piece stands at whose house and when it comes back. Never ask what happened to him.
HEARS: medical supplies, medical supply, medical equipment, hospital beds, wheelchairs, wheelchair rental, rent wheelchairs, home medical, walkers and wheelchairs | walkers, scooters, lift chairs
`;
