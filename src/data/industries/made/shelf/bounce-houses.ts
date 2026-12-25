export default `
KIND: rent
TRADE: Bounce houses and slides | Rents out bounce houses, sets them up and takes them down again
NAME: Shoes Off Please
WORK: Booking | Bookings
STEP: Asked for Sunday; Measured the yard; Price is out; Day is held; Up and jumping; Down and paid; Bought their own
WAITS: Price is out | Day is held
PRICE: Castle, all day | 285 | 45 | 15 by 15 feet, up to eight children
PRICE: Castle with a slide | 395 | 60 | Needs 20 by 25 feet
PRICE: Obstacle course, forty feet | 750 | 90 | Two at a time, who's first
PRICE: Fun day for a school | 2400 | 180 | Four pieces, two people who watch, five hours
PRICE: Water slide, in the summer | 525 | 60
EXTRA: Cotton candy machine | 95
EXTRA: Generator for the park | 125
QUIET: a castle and a slide | 630 | 16 | Hi {first}, we bring our own long cable. Should I keep your Sunday? | That was the problem, the plug is in the garage! Then yes, keep it! | They had no plug near the grass.
OWES: a fun day at a yeshiva | 2400 | 32 | Just paid. The boys ask every single day when you're coming back.
CLAIM: cleaning out a castle | 150 | A hundred fifty for cleaning? They're kids, what did you expect? | Silly string, gum or face paint inside costs $150 to clean. | Ok. It was silly string, and I know which cousin brought it.
CALL: Do you have something for Sunday? It's twenty kids, and my yard isn't so big. | A castle for Sunday
LIST: Castles and slides | Booking
COLUMN: Truck goes | date
COLUMN: Stands on | choice | Grass/Blacktop/Gym floor
COLUMN: Good to know | text
COLUMN: Price | money
STANDS: Booked/On the truck/Up and jumping/Rolled up/Dry and put away
ROW: Red and yellow castle | 0 | Grass | Backyard, gate of 36 inches | 285 | Booked
ROW: Slide with two lanes | -1 | Blacktop | In a driveway, car behind it | 345 | Up and jumping
ROW: Forty-foot obstacle course | 0 | Gym floor | Plug is behind the stage | 750 | On the truck
ROW: Two slides for a school | 3 | Gym floor | Wants the insurance paper | 1100 | Booked
ROW: Castle with a slide | 0 | Grass | Dog has to stay inside | 395 | Up and jumping
ROW: Small blue castle | 1 | Gym floor | Hall, ceiling is 12 feet | 240 | Booked
ROW: Four fun day pieces | 6 | Blacktop | Generator, two helpers | 2400 | Booked
ROW: Castle that got wet | 0 | Grass | Has to dry two days | 285 | Rolled up
ROW: Big block party castle | -4 | Blacktop | Twelve sandbags | 310 | Dry and put away
ACT: Booked | We're coming | On the truck | Hi {first}, we're coming with the {what}! If it rains in the morning, the day moves for free. | Good! They're standing at the window already
ACT: On the truck | It's up | Up and jumping | Hi {first}, the {what}: up and tied down. Shoes off, no food inside, and one parent watches. | My father in law went in first
ACT: Up and jumping | We're packing up | Rolled up | Hi {first}, we rolled up the {what}. The socks we found are on your porch. | Can't it stay till tomorrow? They're begging me
ACT: Rolled up | Clean and dry | Dry and put away | Hi {first}, the {what} came home, and nothing is torn. Thank you for keeping the pizza out! | I stood at the entrance like a guard
MESS: It looks like rain. Are you still coming? | 1 | You look up at the sky, like everybody else.
PAPER: Rental paper | A parent watches the whole time. If it rains in the morning, the day moves for free. Silly string, gum or face paint inside is $150 to clean.
HELLO: Which day is it, and does it stand on grass, blacktop or inside?
ASKS: Hi, what do you have for kids from 3 to 11? Twenty of them
JOB: a castle for a birthday | 285 | 1
JOB: a slide in a driveway | 345 | 1
JOB: something for a block party | 680 | 1
JOB: two slides in a gym | 1100 | 2
JOB: a castle, narrow gate | 240 | 2
JOB: a fun day, 300 children | 2400 | 3
JOB: an obstacle course for camp | 750 | 3
JOB: a castle for an upsherin | 285 | 4
JOB: a castle with a slide | 395 | 5
JOB: a castle and cotton candy | 380 | 6
JOB: a castle for every Sunday | 285 | 7
VISIT: Set up a castle
VISIT: Pick up the slide
VISIT: Look at the yard
VISIT: Obstacle course, school gym
VISIT: Measure the gate
VISIT: Fun day, first piece
VISIT: Bring the small castle
CALENDAR: Truck
CALENDAR: Measure yards
CALENDAR: Warehouse
CHAT: whatsapp | The gate to my yard is 32 inches. Does it go through? | The big one no. The small castle rolls through at 30 | Then the small one. Don't tell my son
CHAT: sms | It's loud. Can I turn that thing off for a minute? | No! That's the blower. Off means the castle lies down | Ok ok, my mother in law had her hand on it
CHAT: whatsapp | How many can jump at one time? | Eight little ones or five big ones, but not mixed | I'll make two lines
CHAT: email | We're planning a fun day in June for 300 children. What do you have? | Four pieces, two people who watch, five hours, $2,400. The insurance paper comes with it | Please hold the day for us
CHAT: whatsapp | One side is getting soft. What do I do??
CHAT: sms | We found a sneaker in the slide. Is it from the kids before us?
CHAT: instagram | Do you have that slide with two lanes?
TICKET: Slide was still wet | The slide was wet from the morning. I had eleven kids with wet socks.
TICKET: Holes in the new grass | There are six holes from your pegs in my grass, and it's three weeks old. What now?
TICKET: Came when the guests came | The party was at 2 and you came at 2. Twenty kids stood there and watched you pump.
TASK: Dry the castle from yesterday
TASK: Look at Sunday's weather
TASK: Sew the torn corner
TASK: Send the school the insurance paper
TASK: Fill twelve sandbags
TASK: Wash the slide with the footprints
TASK: Listen to the blower that whistles
PROJECT: A room for drying | After rain we have three wet castles and one garage.
PROJECT: Winter in the gyms | Schools have a gym and kids with energy. Who do we write to?
REVIEW: 5 | Twenty kids, four hours, and nobody asked for anything. I drank a hot coffee.
REVIEW: 5 | They called me at 7 about the rain, before I called them.
REVIEW: 4 | Great castle, very clean. The blower is loud, sit on the other side of the yard.
REVIEW: 5 | 300 children at our fun day, and the two people who watch knew half the names.
REVIEW: 2 | Kids loved it, but it stood in my driveway until the next evening.
KNOW: What if it rains? | Tell us by 8 in the morning, and you move the day for free.
KNOW: How much space do I need? | 20 by 20 feet, a gate of 36 inches, and no branches over it.
KNOW: Does one of you stay with it? | A parent watches, or one of us does, for $35 an hour.
KNOW: Can it stand on blacktop? | Yes. We bring 12 sandbags and don't need pegs.
KNOW: Can we keep it overnight? | Yes, $75 more. The blower goes off at 9, or your neighbors call you.
GAP: Can the parents jump too?
GAP: Do you sell your old ones?
RULE: Look at the sky | 1 day before Truck goes | Hi {first}, we come tomorrow! Please pick up toys and what the dog left on the grass, and move the cars.
RULE: Day is held | moves to Day is held | Hi {first}, your day is held. Please measure the gate, everybody thinks theirs is wider.
RULE: Next year | moves to Down and paid | Hi {first}, thank you! Is anybody still jumping? Tell us the next date early, June fills up first.
TEAM: Office | in
TEAM: Truck and setup | out
TEAM: Watches the kids | out
STATUS: Found in one castle today: nine socks, two yarmulkas and half a cookie.
STATUS: Sunday looks dry. One castle is still free, write "jump".
STATUS: The new obstacle course is here. We only tested it eleven times.
FORM: Where should it stand? | Grass; Blacktop; Inside a gym; In a park; I have to measure
SNIPPET: Before we come | Hi {first}, please measure the gate and tell me where the closest plug is. The rest is ours.
SNIPPET: While it stands | Shoes off, no food, no silly string, and the blower stays on. That's all the rules.
FIRM: School | A fun day in June
FIRM: Day camp | A slide every second week
NEWS: June is filling up | Hi {first}, the Sundays in June go first. Castle for the whole day, $285, and if it rains, you move it for free.
NEWS: Winter vacation | Hi {first}, no school and no snow? The small castle fits into a basement with a nine foot ceiling. $240 for the day.
CAREFUL: Kleegr doesn't know the weather and doesn't watch children. It keeps which day, which yard, which piece, and what the customer signed.
HEARS: bounce house, bounce houses, bouncy castle, bouncy castles, bounce castle, moon bounce, moonwalks, inflatables, inflatable slides, water slides, jumping castles | inflatable, slides for kids
`;
