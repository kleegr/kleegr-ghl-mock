export default `
KIND: out
TRADE: Lawn sprinklers | Puts in, fixes, opens and closes lawn sprinklers
NAME: Every Corner Sprinklers
WORK: Lawn | Lawns
STEP: Asked; Walked the lawn; Price is out; Said yes; Pipes are in; Green and paid; Uses a hose
WAITS: Price is out | Said yes
PRICE: Spring start up | 145 | 45 | Every head checked, the clock is set
PRICE: Winter blow-out | 125 | 30 | Air through every zone
PRICE: New system, six zones | 4900 | 480 | Clock, valves and rain sensor
PRICE: Buildings, the whole season | 1450 | 90 | Start up, three checks, blow-out
PRICE: Fix heads and leaks | 165 | 60 | The first two heads are included
EXTRA: One more head | 45
EXTRA: Rain sensor | 130
QUIET: sprinklers for front and back | 6400 | 18 | Hi {first}, who moves the hose at your house these days? | Me, every evening! I only worried about the new grass. Yes, come already! | They were worried about the new grass.
OWES: a blow-out and two heads | 290 | 27 | Just paid it. The lawn is green, and I turned red when I saw the date!
CLAIM: a pipe that froze and cracked | 380 | It cracked in the winter! I never agreed to pay for the weather. | Book the blow-out by November 15. After that a frozen pipe is yours. | November 15. And I called in December. Ok, I'll pay.
CALL: It's warm out. Can I turn on the sprinklers myself, or do you have to come? | Turning on the sprinklers
LIST: Lawns on the route | Lawn
COLUMN: Route day | date
COLUMN: What | text
COLUMN: Getting in | choice | Somebody home/Basement is open/Nobody home
COLUMN: Price | money
STANDS: Called us/Waits for a part/On the route today/Dug up/Runs right
ROW: The clock with its own ideas | 0 | Runs at noon, not at 5 | Somebody home | 165 | Called us
ROW: The wet spot by the mailbox | 0 | Pipe leaks in zone 2 | Nobody home | 240 | On the route today
ROW: The heads the mower hit | -1 | Three new ones, lower | Nobody home | 210 | Waits for a part
ROW: The new lawn, six zones | 3 | Pipes in, heads tomorrow | Basement is open | 4900 | Dug up
ROW: The yeshiva's ball field | 1 | Start up, eleven zones | Somebody home | 480 | On the route today
ROW: The zone that never stops | 2 | A valve that doesn't close | Basement is open | 285 | Waits for a part
ROW: The corner that stays yellow | 4 | Head looks the wrong way | Somebody home | 165 | Called us
ROW: The strip along the street | 5 | Washes cars, not grass | Nobody home | 165 | Called us
ROW: The front lawn, four zones | -2 | Start up | Basement is open | 145 | Runs right
ACT: Called us | Turn it OFF, coming | On the route today | Hi {first}, turn the big knob on the gray box to OFF. I'm coming today about {what}. | Off! Only the photographer got wet
ACT: Waits for a part | I have the part | On the route today | Hi {first}, I have the part for {what}. I come before noon. Can somebody open the basement? | I'll leave it open. Mind the bikes
ACT: On the route today | I'm digging | Dug up | Hi {first}, I'm digging: {what}. There's a hole with a flag on it. Please nobody mows today. | The dog is already helping you
ACT: Dug up | Hole closed, it runs | Runs right | Hi {first}, {what}: it runs, the hole is closed. It starts at 5 AM, you'll only see green. | At 5 AM I only see my pillow
MESS: The sprinklers just went on, and there are sixty people on the lawn! | 1 | Your whole arm is in the mud, feeling for a valve.
PAPER: Season paper | Start up in the spring is $145, the blow-out in the fall $125. Book the blow-out by November 15, after that a frozen pipe is yours. A head that the mower hit is $45.
HELLO: Is there water where it shouldn't be, or is a corner dry?
ASKS: Hi, my sprinklers water the street. The grass is yellow. Do you fix that?
JOB: a lawn that's half green | 165 | 1
JOB: a start up, five zones | 145 | 1
JOB: a new house, only mud | 4900 | 1
JOB: a lake by the front steps | 285 | 2
JOB: a corner lot, two streets | 6800 | 2
JOB: front and back, no more hose | 6400 | 3
JOB: three buildings, the whole season | 4350 | 3
JOB: a head under the new walkway | 240 | 4
JOB: little pipes for the tomatoes | 680 | 5
JOB: a camp field before the first game | 1450 | 6
JOB: a timer for the garden hose | 60 | 7
VISIT: Start up, six zones
VISIT: Blow out the pipes
VISIT: Find the lost valve
VISIT: Walk a new lawn
VISIT: Move a head, new walkway
VISIT: Set the clock for July
VISIT: Dig by the mailbox
CALENDAR: Route
CALENDAR: New lawns
CALENDAR: Opening lawns
CHAT: sms | The water bill is double. Can that be the sprinklers? | Could be. Go out at 6 in the morning and look for a lake | I have a lake
CHAT: whatsapp | Does somebody have to be home? | Only if the water valve is in the basement. Is it? | What's a valve?
CHAT: email | We have eleven lawns in our complex. What's a start up before May? | $145 each, all of them in two days | Good. Please begin with the one by the office
CHAT: whatsapp | We're making a bris in the yard tomorrow. Can it stay off? | It's off. I turn it back on when the tables are gone. Mazel tov! | You think of everything
CHAT: sms | It's pouring, and they're still running. Isn't that a little silly?
CHAT: webchat | When do I have to close it for the winter?
CHAT: sms | The landscaper hit something. Now we have a fountain
TICKET: Washes my window | Zone 3 washes the dining room window every morning at 5.
TICKET: The neighbor's car | The neighbor parks at the curb and gets a car wash every night. Not happy.
TICKET: Still yellow by the tree | You fixed it Monday, and by the tree it's still yellow.
TASK: Write who has no blow-out day
TASK: Twenty low heads, the mower kind
TASK: Rent the big compressor, two weeks
TASK: Find the valve on the corner lot
TASK: Flags before the walkway crew comes
TASK: Close the hole by the mailbox
TASK: New clock for the school
PROJECT: A map of every lawn | Where the valves are, because nobody ever remembers.
PROJECT: All blow-outs in three weeks | Two trucks and one list, before the first frost.
REVIEW: 5 | Three people looked for that valve before. They found it under the swing set.
REVIEW: 5 | We were away for two weeks in July and came home to green.
REVIEW: 4 | Works great. The first night I thought there's a burglar in the bushes.
REVIEW: 5 | I stood there with an umbrella, and they wrote me which knob to turn.
REVIEW: 2 | Good system, but you could see the lines in the grass for a month.
KNOW: How long should it run? | 20 minutes a zone, three mornings a week. Every day makes lazy grass.
KNOW: When do I have to close it? | By November 15. The blow-out is $125 and takes half an hour.
KNOW: What does a new system cost? | About $820 a zone. Most houses around here need six.
KNOW: Will you ruin my lawn? | We cut thin lines and pull the pipe through. In three weeks you don't see them.
KNOW: Do I have to be home? | Only if the water valve is in the basement. Then we need you for ten minutes.
GAP: Can I turn it off from my phone?
GAP: Does it also work with water from a well?
RULE: Who opens the basement? | 1 day before Route day | Hi {first}, we come tomorrow. The water valve is inside, so who can open the basement for us?
RULE: Leave the flags | moves to Pipes are in | Hi {first}, two weeks no mowing, please. And show the landscaper the little flags, there's a head by each one.
RULE: Blow-out | moves to Green and paid | Hi {first}, enjoy the green! In October I write you for the blow-out, so nothing freezes.
TEAM: Office | in
TEAM: Route | out
TEAM: New lawns | out
STATUS: Found today: one valve. Missing since 2009.
STATUS: Drive through your street at noon. Whoever has water running, send them to us.
STATUS: First frost this week. If there's still water in your pipes, write now, not tomorrow.
FORM: What does the lawn do? | It's dry; It's a swamp; It waters the street; Nothing comes out; No sprinklers yet
SNIPPET: The gray box | Hi {first}, turn the big knob to OFF. Not to RAIN, to OFF. Then nothing runs until I come.
SNIPPET: Yellow in August | Hi {first}, ten minutes more on each zone, always before 6 in the morning. In a week it's green.
FIRM: Apartment complex | Eleven lawns, one price a season
FIRM: Day camp | Ball fields, green by June
NEWS: Before the frost | Hi {first}, the frost always comes a week before you think. Blow-out, $125. Write "air" and you have a day.
NEWS: The grass is waking up | Hi {first}, start up is $145. We check every head, also the one the snow plow met. Which week is good?
CAREFUL: Kleegr doesn't turn water on or off, and doesn't know if a pipe froze. It keeps the route, who opens the basement, and who never booked a blow-out.
HEARS: lawn sprinklers, sprinkler system, sprinkler systems, sprinkler company, sprinkler repair, sprinkler guy, install sprinklers, fix sprinklers, irrigation, irrigation company, irrigation systems, lawn irrigation, underground sprinklers, drip irrigation, sprinkler blow outs | sprinklers, sprinkler
`;
