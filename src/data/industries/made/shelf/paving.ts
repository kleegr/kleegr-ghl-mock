export default `
KIND: out
TRADE: Driveways and paving | Paves driveways and parking lots, seals them and paints the lines
NAME: Smooth Drive Paving
WORK: Driveway | Driveways
STEP: Asked; Measured; Price is out; Signed; Dug out; Rolled and paid; Threw in gravel
WAITS: Price is out | Signed
PRICE: A new driveway for two cars | 8900 | 480 | Digging, stone, two layers
PRICE: Sealing a driveway | 375 | 90 | The cracks get filled first
PRICE: Patching a hole | 450 | 90 | Cut square, so it stays in
PRICE: Parking lot, seal and lines | 3800 | 480 | Up to 40 spots, also at night
PRICE: Come and measure | 0 | 30
EXTRA: Drain across the driveway | 1150
EXTRA: Block edge, ten feet | 320
QUIET: a new driveway with a drain | 10050 | 25 | Hi {first}, we're on your street next week. Should we do your driveway too? | The dumpster finally left! It looks like the moon there. Yes, come! | They still had a dumpster standing on it.
OWES: sealing a lot, and new lines | 3800 | 29 | Just paid it. The lines are so straight, now people even park straight!
CLAIM: two trucks of stone | 880 | Two trucks of stone? Where are they? I never agreed to any stones! | Soft ground gets dug out and filled with stone, $440 a truck. | True, I signed that. My car used to sink there every spring.
CALL: My driveway is more hole than driveway. How much is a new one? | A new driveway
LIST: Driveways in work | Driveway
COLUMN: Asphalt comes | date
COLUMN: What | text
COLUMN: Cars go | choice | On the street/To the neighbor/Nobody asked
COLUMN: Price | money
STANDS: On the list/Dug out/Stone is in/Cooling/Done
ROW: The long one on the hill | 0 | New, with a drain | To the neighbor | 11400 | Stone is in
ROW: The wide one on the corner | 0 | New, rolled yesterday | On the street | 8900 | Cooling
ROW: The shared driveway | -3 | Two houses, two opinions | Nobody asked | 9600 | On the list
ROW: The lot behind the store | 2 | Old one out, 38 spots | On the street | 46500 | On the list
ROW: The piece by the curb | 1 | The snow plow took it | On the street | 650 | Dug out
ROW: The circle in front | 5 | New, with a block edge | To the neighbor | 14200 | On the list
ROW: The school's bus lane | 4 | Two layers, buses are heavy | Nobody asked | 16500 | Dug out
ROW: The path to the side door | 3 | Narrow, all by hand | Nobody asked | 2100 | Stone is in
ROW: The one with the oak roots | -6 | Roots cut, new stone | On the street | 9300 | Done
ACT: On the list | We dig tomorrow | Dug out | Hi {first}, we dig out {what} tomorrow at 7. All cars out, even the one that won't start. | That one we'll have to push
ACT: Dug out | The stone is in | Stone is in | Hi {first}, the stone is in: {what}. It has to settle for two days, then the black comes. | The kids already took the nice stones
ACT: Stone is in | Black and rolled | Cooling | Hi {first}, {what}: black and rolled. Three days no cars, and no bikes with a kickstand. | How do I explain that to five kids?
ACT: Cooling | One more roll | Done | Hi {first}, no cars on {what}, please. Tomorrow the small roller goes over it, and it's like new. | I took away the keys. Until further notice
MESS: My son parked on it! Now there's a tire print. What do I do? | 2 | The truck is here with hot asphalt, and it won't wait.
PAPER: Driveway agreement | We dig eight inches, put in stone and roll two layers. Soft ground gets dug out and filled with stone, $440 a truck. No cars for three days, or the tire print is yours.
HELLO: Is it a driveway or a parking lot, and for about how many cars?
ASKS: Hi, you're doing my neighbor's driveway. What's my price while the truck is here?
JOB: the same as the neighbor's | 8900 | 1
JOB: a puddle in front of the garage | 1150 | 1
JOB: a hole that eats stroller wheels | 450 | 1
JOB: a spot for a third car | 3400 | 2
JOB: roots that lift the asphalt | 6200 | 2
JOB: a driveway that's only gravel | 7800 | 3
JOB: forty spots and new arrows | 3800 | 3
JOB: a block edge on both sides | 2600 | 4
JOB: a steep one that ices over | 9900 | 5
JOB: sealing before the winter | 375 | 6
JOB: one thin layer over the old | 4200 | 7
VISIT: Measure with the wheel
VISIT: Dig out, day one
VISIT: Asphalt at 8
VISIT: Seal two driveways
VISIT: Paint lines at night
VISIT: Look at a puddle
VISIT: Show the block samples
CALENDAR: Measuring
CALENDAR: Asphalt days
CALENDAR: Sealing
CHAT: sms | Can you do it before our party on Sunday? | Then sixty people can't park for three days. After the party is better | Good that I asked
CHAT: whatsapp | The other one is $2,000 cheaper. Why? | Ask how thick. We put three inches, rolled twice | They said it depends. So yours
CHAT: email | Our lot has 38 spots, and 50 cars want in. Can new lines help? | I drew it. You get 44, and nobody backs into the pole. $3,800, in one night | 44 is already better
CHAT: whatsapp | It's raining. Are you still coming? | No, hot asphalt and rain don't go together. First dry morning | Ok, then I park there one more night
CHAT: sms | There's grass coming through on the side. Is that normal?
CHAT: webchat | How long do I wait until I can seal a new one?
CHAT: facebook | Do you do basketball courts too?
TICKET: A puddle by the garage | One inch deep, exactly where I get out of the car.
TICKET: Oil on the new driveway | Our guest's car left a spot, on the second day! Can you get it out?
TICKET: The curb is cracked | The curb was whole before the truck turned around.
TASK: Six tons from the plant for tomorrow
TASK: Look at the rain, all week
TASK: Tape around the fresh one
TASK: The roller leaks again
TASK: Get both neighbors to sign
TASK: Count the spots at the store
TASK: Order ten pails of sealer
PROJECT: Three driveways on one street | One day, one roller, and everybody pays less.
PROJECT: Our own second roller | The small one is always at the other job.
REVIEW: 5 | The water used to run into my garage. Now it runs to the street, where it belongs.
REVIEW: 5 | They came for my neighbor. By Thursday four of us had a new driveway.
REVIEW: 4 | Smooth like glass. Three days without parking is long with three cars.
REVIEW: 5 | Since then the kids are only outside. It's the best scooter track on the block.
REVIEW: 2 | Nice driveway, but the roller started at 6:40. In the morning.
KNOW: When can I drive on it? | After three days. In a heat wave five, and don't turn the wheel while you stand.
KNOW: How much is a new one? | About $9 a square foot, with the digging and the stone.
KNOW: Can you put a layer over the old one? | Yes, for about half. But in three years every old crack is back.
KNOW: When do I seal it? | The first time after six months, then every three years. $375.
KNOW: Do you work in the winter? | Holes, yes. New ones from April, the plant doesn't cook in the cold.
GAP: Can you put heat under it, so the snow melts?
GAP: Do you clear the snow in the winter too?
RULE: No cars, no sprinklers | 1 day before Asphalt comes | Hi {first}, the asphalt comes tomorrow. Tonight please no cars, no garbage cans and no sprinklers.
RULE: It looks terrible | moves to Dug out | Hi {first}, I know, now it looks terrible. The stone comes next, and two days later it's black.
RULE: First seal | moves to Rolled and paid | Hi {first}, thank you! In six months it needs its first seal. I write you then, you don't have to remember.
TEAM: Office | in
TEAM: Digs and hauls | out
TEAM: Asphalt crew | out
STATUS: 300 degrees, eight men, one hour. After that it's a rock.
STATUS: One bucket of water on a new driveway. Look where it runs.
STATUS: We're on your side of town all week. You can smell us.
FORM: What is it today? | Full of holes; Only gravel; Small cracks; A parking lot; Nothing yet
SNIPPET: Three days | Hi {first}, no cars, no kickstands and no ladders for three days. It's hard on top and still soft inside.
SNIPPET: Seal or new? | If you see cracks, we seal it. If you see the ground, it's time for a new one.
FIRM: Supermarket | The lot, sealed every spring
FIRM: School | Bus lane and arrows
NEWS: Two houses from you | Hi {first}, next week we pave two houses from you. If we do yours the same day, the trucks are free, $600 less.
NEWS: Before the plant closes | Hi {first}, soon the plant closes for the winter. A small hole now is a big hole in April. $450, and it's shut.
CAREFUL: Kleegr doesn't know the ground or the weather. It keeps who moves which car, what was signed, and what day the asphalt comes.
HEARS: paving, paving company, paving contractor, driveways, asphalt, asphalt paving, blacktop, pave driveways, driveway paving, new driveways, seal driveways, driveway sealing, sealcoating, seal coating, parking lots, line painting, line striping | driveway, pavers, paver
`;
