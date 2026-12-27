export default `
KIND: out
TRADE: Garage doors | Fixes and hangs garage doors and openers
NAME: Up & Down Garage Doors
WORK: Door | Doors
STEP: Called; Looked at it; Price is out; Door is ordered; Day is set; Hung and paid; Opens by hand
WAITS: Price is out | Door is ordered
PRICE: A broken spring | 340 | 60 | Two new springs, not one
PRICE: New opener | 575 | 120 | Two remotes and a keypad
PRICE: New double door | 2650 | 240 | The old one goes with us
PRICE: Loading dock, a visit | 480 | 120 | Up to three doors
PRICE: Come and look | 75 | 30 | Comes off the repair
EXTRA: Extra remote | 45
EXTRA: Twelve quiet rollers | 120
QUIET: a black door with windows | 2950 | 15 | Hi {first}, does the old door still go up? The new one waits for your yes. | It goes up if I kick it. We finally agree on black. Yes! | They were still arguing about the color at home.
OWES: two springs and a keypad | 465 | 16 | Just paid it. I drive in, the door closes, and I forget the whole world!
CLAIM: both springs on the big door | 340 | One spring broke! Why do I pay for two? I never agreed to that. | Springs get changed in pairs, $340, also when only one is broken. | Ok, I signed that. My neighbor changed only one. Twice.
CALL: There was a bang like thunder in the garage, and now the door doesn't move! | A broken spring
LIST: Doors to fix | Door
COLUMN: We come | date
COLUMN: What | text
COLUMN: Car | choice | Locked in/Outside/No car
COLUMN: Price | money
STANDS: Stuck/Waits for a part/New door is ordered/On the way/Works
ROW: The double door in front | 0 | Spring broke, big bang | Locked in | 340 | Stuck
ROW: The white door with windows | 1 | New, 16 feet wide | Outside | 2650 | New door is ordered
ROW: The opener that only hums | -1 | Little gear is worn out | Outside | 185 | Waits for a part
ROW: The left one that jumped | 0 | Off the track, a bike | Locked in | 260 | On the way
ROW: The dock door, number two | 0 | Cable snapped | No car | 480 | Stuck
ROW: The door that opens at night | 2 | Listens to another remote | Outside | 145 | Waits for a part
ROW: The wood door that swelled | 3 | Rubs, needs one panel | Outside | 720 | Waits for a part
ROW: The black double door | 8 | New door and opener | Outside | 3225 | New door is ordered
ROW: The bakery's side door | -3 | Quiet rollers | No car | 120 | Works
ACT: Stuck | We're coming | On the way | Hi {first}, about {what}: please don't lift it, it weighs 300 pounds. We're there in forty minutes. | Ok, hands off. Today we all walk
ACT: Waits for a part | The part is here | On the way | Hi {first}, the part for {what} is here. We come tomorrow at 9. Please park outside tonight. | Good that you said it. Going out now
ACT: New door is ordered | It came in | On the way | Hi {first}, {what} came in without a scratch. We hang it tomorrow. Please empty the first six feet. | Six feet of bicycles. We'll need all night
ACT: On the way | Up and down, done | Works | Hi {first}, we're done with {what}. We opened it ten times. Tell the kids, nobody runs under it. | It's so quiet, I went out to look
MESS: The door won't open, the car is inside, and carpool is in ten minutes! | 1 | You're winding a spring, and now you can't even sneeze.
PAPER: Work slip | Springs get changed in pairs, $340, also when only one is broken. Coming to look is $75, and that comes off the repair. A new door takes two to three weeks, half when we order.
HELLO: Is the car stuck inside, or is it about a new door?
ASKS: Hi, my garage door goes down, thinks about it, and comes up again. Normal?
JOB: a door that comes back up | 165 | 1
JOB: a loud bang, nothing moves | 340 | 1
JOB: remotes for five drivers | 225 | 1
JOB: a door that a minivan met | 1150 | 2
JOB: a door that wakes the baby | 120 | 2
JOB: a double door, black | 3225 | 3
JOB: six dock doors, all springs | 960 | 3
JOB: an opener with a battery | 640 | 4
JOB: a carriage door with handles | 4100 | 5
JOB: two springs, same morning | 340 | 6
JOB: a door for half the money | 1300 | 7
VISIT: Hang the white door
VISIT: Change two springs
VISIT: Back on the track
VISIT: Set up three remotes
VISIT: Measure for a new door
VISIT: Dock doors, the warehouse
VISIT: Make a loud door quiet
CALENDAR: Repairs
CALENDAR: New doors
CALENDAR: Measuring
CHAT: whatsapp | It goes down and right back up, like it forgot something | Look at the two little eyes by the floor. Is something in front? | A spider web! You're a genius
CHAT: sms | We lost the last remote. Do I need a new opener now? | No. $45 and ten minutes, and we erase the lost one | Make it two, I know us
CHAT: email | We have eleven garages in our complex. Can somebody look after them? | Twice a year, oil and springs, $85 a door. Offer is attached | Thank you, it's on the table tonight
CHAT: whatsapp | Is there a gray that isn't sad? | Three of them. I bring the pieces, you hold them next to the brick | Come when the sun is out
CHAT: sms | The keypad doesn't take our code since the storm
CHAT: webchat | How much is a door with little windows on top?
CHAT: facebook | It's so loud, the whole street knows when I come home. Can you fix that?
TICKET: The light stays on | The light on the opener is on all night, like a store.
TICKET: Still screams going down | It's better, but on the last foot it still screams.
TICKET: Scratch on a new panel | Second panel from the bottom. I saw it when the sun was low.
TASK: Springs for both trucks, two sizes missing
TASK: Ask the factory about the black door
TASK: Three old doors to the scrap yard
TASK: Program the remotes for tomorrow
TASK: Measure the crooked opening again
TASK: Tall ladder to dock two
TASK: Order rollers, the quiet ones
PROJECT: Nine spring sizes on every truck | So nobody drives back to the shop while a car is locked in.
PROJECT: The yearly visit | Oil, screws and springs, before it goes bang.
REVIEW: 5 | Bang at 7, out of the garage at 8:30. I made my train.
REVIEW: 5 | I thought I need a new opener. It was a spider web. They charged nothing.
REVIEW: 4 | Beautiful door. Two weeks were three, but I heard it from them first.
REVIEW: 5 | The baby sleeps right over the garage. Now I can come home late.
REVIEW: 2 | It works, but they left one remote, and we're three drivers.
KNOW: How fast can you come? | If a car is locked in, the same day. Everything else within two days.
KNOW: Why do you change both springs? | They're the same age. The second one breaks a few months later, and that's $340 again.
KNOW: What does a new door cost? | From $1,450 for a single, $2,650 for a double, and the old one goes with us.
KNOW: Can I open it by hand? | With the red cord, yes. With a broken spring no, it weighs 300 pounds.
KNOW: How long does a new door take? | Two to three weeks until it comes, then half a day.
GAP: Do you also fix driveway gates?
GAP: Can I open it from my phone when the cleaning help comes?
RULE: Park outside tonight | 1 day before We come | Hi {first}, we come tomorrow. Please park outside tonight, or your car has to stay home with us.
RULE: The old one has to hold | moves to Door is ordered | Hi {first}, your door is ordered, two to three weeks. Until then please be nice to the old one.
RULE: Once a year | moves to Hung and paid | Hi {first}, once a year it wants oil and somebody to look at the springs. That's $95. Should I write you?
TEAM: Phone | in
TEAM: Springs and openers | out
TEAM: New doors | out
STATUS: This spring opened a door 14,000 times. This morning at 6 it had enough.
STATUS: Before you buy a new opener: wipe the two little eyes by the floor.
STATUS: Old door at 9, new door at 12. Swipe.
FORM: What does the door do? | Nothing; Goes down and comes back up; Makes noise; I want a new one; The remote doesn't work
SNIPPET: The red cord | Hi {first}, only when the door is closed: pull the red cord and lift slowly. If it's very heavy, stop and wait for us.
SNIPPET: A blinking light | Hi {first}, wipe the two little eyes by the floor and move the bikes. Half of the time that's it.
FIRM: Warehouse | Dock doors, checked twice a year
FIRM: Apartment complex | Eleven garages, one bill
NEWS: The first cold morning | Hi {first}, springs break on the first cold morning, always when somebody has to leave. We look at yours now, $95.
NEWS: Come home quietly | Hi {first}, twelve new rollers, $120, one hour. Nobody hears any more when you come home.
CAREFUL: Kleegr doesn't open a door and doesn't know why it's stuck. It keeps whose car is locked in, what was ordered and who was told.
HEARS: garage door, garage doors, garage door repair, garage door company, garage door opener, garage door openers, garage openers, garage door springs, garage door guy, overhead door, overhead doors, loading dock doors, roll up doors | dock doors, gate openers
`;
