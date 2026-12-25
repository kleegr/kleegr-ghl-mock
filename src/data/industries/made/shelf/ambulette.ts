export default `
KIND: rides
TRADE: Wheelchair and medical rides | Drives people who need a ramp to their appointments and back home
NAME: Ramp & Ride
WORK: Ride | Rides
STEP: Wants a ride; Finding a van; Price is out; Booked; Rides every week; Home and paid; Family drives now
WAITS: Price is out | Booked
PRICE: There and back, in town | 140 | 60 | Ramp van, from door to door
PRICE: One way, in town | 75 | 45
PRICE: There and back, to the city | 290 | 150 | Tolls are in it
PRICE: Rides for a senior home | 1850 | 60 | A month, one bill for all of them
PRICE: Driver waits, by the hour | 50 | 60
EXTRA: Second helper for steps | 45
EXTRA: Our wheelchair for the ride | 20
QUIET: a month of rides, twice a week | 1120 | 15 | Hi {first}, the van is free on both days. Should I put the rides in? | Yes please! My sister wanted to drive instead. She did it for one week. | They had a sister who wanted to drive.
OWES: a month of rides for a senior home | 1850 | 34 | Just paid it. Two trip numbers didn't match, that's all it was!
CLAIM: a ride canceled at the door | 45 | I canceled that ride! Why is there a bill? | Canceled less than two hours before, a ride costs $45. | Right, the van was already in the driveway. Ok, that's fair.
CALL: Hi, I need a van with a ramp for my mother, there and back. Do you have one? | A van with a ramp
LIST: Rides | Ride
COLUMN: Day of the ride | date
COLUMN: Good to know | text
COLUMN: Rides along | choice | Nobody/Family/Aide
COLUMN: Price | money
STANDS: Booked/On the way there/Waits to go home/On the way home/Home
ROW: Round trip to the medical center | 0 | Side entrance, the glass door | Family | 140 | Waits to go home
ROW: Regular rides, twice a week | -2 | Trip numbers are missing | Aide | 280 | Booked
ROW: Two people from the senior home | 0 | Same building, one van | Aide | 150 | On the way there
ROW: Round trip to a bar mitzvah | 4 | The hall has a ramp in the back | Family | 160 | Booked
ROW: Early ride across town | 1 | Ring the lower bell | Nobody | 75 | Booked
ROW: Round trip to the city | 2 | Power chair, needs the big van | Family | 290 | Booked
ROW: Ride home from a family visit | 0 | Two steps, second helper | Nobody | 120 | On the way home
ROW: Airport ride with a ramp | 6 | The chair flies too | Family | 165 | Booked
ROW: Ride to the bank and back | -1 | Driver waited half an hour | Aide | 165 | Home
ACT: Booked | Van left | On the way there | Hi {first}, {what}: the van just left. The driver rings the bell and helps from the door. | Thank you, the coat is on
ACT: On the way there | Dropped off | Waits to go home | Hi {first}, {what}: we're inside, at the desk. When it's over, write "done", and the van comes back. | Good, then I can go back to work
ACT: Waits to go home | Van is coming | On the way home | Hi {first}, {what}: a van is on the way back to you. Stay inside, the driver comes in. | Good! We're by the big plant
ACT: On the way home | They're home | Home | Hi {first}, {what}: home, inside, and the door is closed. Same time next week? | Yes, and the same driver please!
MESS: We're done and sitting by the door. Who's picking us up? | 1 | You ask on the radio who's close, and nobody is.
PAPER: Ride agreement | The price is from door to door, and one person rides along for free. Canceled less than two hours before, a ride costs $45. A driver who waits costs $50 an hour.
HELLO: From which door to which door, and is there a step?
ASKS: Hi, can my father stay in his own chair in your van?
JOB: a ride there and back | 140 | 1
JOB: a van for a family wedding | 210 | 1
JOB: one way, with two steps | 120 | 1
JOB: every Monday, same time | 560 | 2
JOB: a ride to the city | 290 | 2
JOB: a senior home, ten rides | 1400 | 3
JOB: rides for a day program | 1850 | 3
JOB: a van for a power chair | 185 | 4
JOB: three rides a week, same driver | 1680 | 5
JOB: a trip to see the grandchildren | 230 | 6
JOB: a ride in half an hour | 75 | 7
VISIT: Pick up, side entrance
VISIT: There and back, with family
VISIT: Two people, one van
VISIT: Ride home, two steps
VISIT: Van goes in, ramp check
VISIT: Senior home, plan next month
VISIT: Ride to the city
CALENDAR: Rides
CALENDAR: Every week
CALENDAR: Van service
CHAT: whatsapp | It takes longer than they said. Does the van still wait? | It doesn't have to. Write "done", and it comes back for you, no charge | Good. I was watching the clock
CHAT: sms | Can the aide ride along? | Yes, one person rides for free, with a real seat and a belt | Perfect. There's also a bag
CHAT: whatsapp | We have three steps in front. Is that a problem? | No. We send a second helper, that's $45 | Then we don't have to call the neighbor again
CHAT: email | Can you send the bill with the trip numbers? Our office can't pay without them. | Attached, all eleven rides with date and number | That's how we need it every month
CHAT: webchat | How early do I have to book for a Monday?
CHAT: sms | Same driver as last time please. They told each other jokes the whole way
CHAT: whatsapp | We moved. The new place has an elevator, but where do you park?
TICKET: Blanket stayed in the van | A gray blanket is still in the van. It's a favorite one, please bring it back.
TICKET: Charged for waiting | The driver was the one who came late. Why do I pay for waiting?
TICKET: Wrong entrance | The van stood at the front, and we sat at the side for half an hour.
TASK: Trip numbers for the regular rides
TASK: Plan tomorrow's early rides
TASK: Look for the gray blanket
TASK: Ramp on van two is slow
TASK: Bill for the senior home
TASK: Second helper for the two steps
TASK: Write which door, on every ride
PROJECT: Every building with its right door | So no driver looks for the ramp while somebody waits.
PROJECT: A second big van | Power chairs are heavy, and only one ramp here can take them.
REVIEW: 5 | The driver came in, knew the name, and held the umbrella. I can work in peace.
REVIEW: 5 | They brought my grandmother to our wedding and home again. She danced in her chair.
REVIEW: 4 | Always friendly. In the mornings book early.
REVIEW: 5 | I get a text at every door. I don't call anybody any more.
REVIEW: 2 | A good ride there, but we sat an hour until somebody took us home.
KNOW: Can somebody ride along? | Yes, one person for free. A second one is $15.
KNOW: What if it takes longer? | Write "done" when it's over, and a van comes, mostly within 30 minutes. No charge.
KNOW: How early do I have to book? | The day before, until 4 o'clock. The same day is $25 more, if a van is free.
KNOW: We have steps. Can you still come? | Up to five steps, with a second helper, $45.
KNOW: What if we have to cancel? | Until two hours before it costs nothing. After that it's $45.
GAP: Can you wait during a whole wedding?
GAP: Can two chairs ride in one van?
RULE: Tomorrow we come | 1 day before Day of the ride | Hi {first}, tomorrow a van comes for you. Is it still the same door and the same time? Write if something changed.
RULE: It's in the plan | moves to Booked | Hi {first}, the ride is in the plan. Tell me about steps, a bell or a gate code, then nobody has to search.
RULE: The month is over | moves to Home and paid | Hi {first}, thank you for riding with us. Should next month be the same days?
TEAM: Dispatch | in
TEAM: Van one | out
TEAM: Van two | out
STATUS: Today we drove a grandmother to a wedding. She was the first one on the floor.
STATUS: It's icy. The drivers come ten minutes earlier and salt your step before you go out.
STATUS: One place in the morning plan is free from next week. Who needs it?
FORM: What do you need? | One ride; There and back; Every week; A van for a family party; We're a senior home
SNIPPET: Which door | Hi {first}, which entrance should the driver take, and is there a step, a bell or a code? A picture of the door is best.
SNIPPET: Going home | When you're done, just write "done". The van that's closest comes, and you get a text when it leaves.
FIRM: Senior home | Rides all month, one bill
FIRM: Day program | Ten people there and back
NEWS: Snow days | Hi {first}, it's going to snow. If you have a ride this week, we come earlier. Please write if you'd like another day.
NEWS: Family party? | Hi {first}, nobody has to stay home from a wedding because of a ramp. Tell me the date, and a van is there.
CAREFUL: Nothing about anybody's health stands here, and the AI never asks for it. Kleegr keeps who rides, which door, when, and who got a text.
HEARS: ambulette, ambulettes, wheelchair, wheelchairs, wheelchair rides, wheelchair vans, medical rides, medical transportation, medical transport, rides to the doctor, rides for seniors | ramp van, seniors
`;
