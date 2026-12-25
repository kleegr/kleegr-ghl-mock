export default `
KIND: out
TRADE: Landscaping and snow | Keeps lawns and gardens in the summer, and driveways open in the winter
NAME: Two Season Landscaping
WORK: Yard | Yards
STEP: New call; Drove by; Price is out; On the list; Done; Paid; The kids shovel
WAITS: Price is out | On the list
PRICE: Driveway, plowed | 65 | 20 | Every time there are three new inches
PRICE: Lawn, every week | 240 | 40 | A month, April to November
PRICE: Spring cleanup | 380 | 240 | Leaves, beds and edges
PRICE: Parking lot, plow and salt | 480 | 90 | Each time, before the first car comes
PRICE: Evergreen, planted, each | 135 | 30 | Six feet high
EXTRA: Walkway and steps by hand | 35
EXTRA: Bag of salt at your door | 14
QUIET: a row of twenty evergreens | 2700 | 31 | Hi {first}, do you still want the evergreens along the fence? I'm ordering the trees now. | Yes! We waited for the neighbor to pay half. Not happening. Do it. | They were waiting for the neighbor to pay half.
OWES: snow in a school parking lot | 1440 | 24 | Just paid it. The snow melted, and I forgot it was ever there!
CLAIM: a second plowing in one night | 65 | You came twice in one night! I only need it once. | Every three new inches we come again, $65 each time. | It was seven inches, I measured. Ok, twice is right.
CALL: The city plow just closed my driveway again with a wall of snow. Can you come back? | Wall of snow again
LIST: Yards and driveways | Driveway
COLUMN: Next time | date
COLUMN: Watch out | text
COLUMN: Who goes | choice | Plow/Shovels/Garden crew
COLUMN: Price | money
STANDS: On the list/Plow is close/Needs salt/Waits for weather/Done
ROW: Last leaf cleanup | -2 | It's all under the snow now | Garden crew | 320 | Waits for weather
ROW: Parking lot of a preschool | 0 | Buses come at half past seven | Plow | 480 | Needs salt
ROW: Corner house, long sidewalk | 0 | Mailbox stands close to the curb | Shovels | 110 | Plow is close
ROW: Short driveway, two cars | 1 | Basketball hoop on the left | Plow | 65 | On the list
ROW: Long driveway on the hill | 0 | Pile the snow on the right side | Plow | 120 | On the list
ROW: Shul lot and the steps | 0 | Side door too, by hand | Shovels | 540 | On the list
ROW: Hedge along the porch | 6 | Ground is frozen | Garden crew | 760 | Waits for weather
ROW: Shared driveway, three houses | 2 | Everybody pays a third | Plow | 150 | On the list
ROW: Bakery lot | -1 | Leave the delivery door free | Plow | 220 | Done
ACT: On the list | You're next | Plow is close | Hi {first}, you're next, about 25 minutes. Is the driveway free? We can't plow under a car. | Moving the van in my slippers
ACT: Plow is close | It's plowed | Needs salt | Hi {first}, the {what} is plowed. The salt comes in an hour. Until then, walk like a penguin. | Penguin. Understood.
ACT: Needs salt | Salt is down | Done | Hi {first}, the {what} is plowed and salted, {price}. Three more inches, and we come again. | I didn't even hear you!
ACT: Waits for weather | It's finished | Done | Hi {first}, the weather was with us today, and the {what} is finished, {price}. Look out the window! | It looks like a park
MESS: Are you coming to plow? I have to leave at six | 5 | It's four in the morning, and you have nineteen driveways left.
PAPER: Winter agreement | A driveway for two cars is $65. Every three new inches we come again, $65 each time. If a car is in the way and we have to come back, that's $40.
HELLO: Is it about the snow or about the garden?
ASKS: Hi, how much for the winter? Small driveway, two cars and eleven steps
JOB: a driveway, all winter | 65 | 1
JOB: a garden nobody touched | 680 | 1
JOB: snow by hand, eleven steps | 75 | 1
JOB: a lawn, every week | 240 | 2
JOB: mulch, eight yards | 760 | 2
JOB: a parking lot, sixty cars | 480 | 3
JOB: a hedge, much too high | 420 | 3
JOB: a spring cleanup | 380 | 4
JOB: a driveway on a hill | 120 | 5
JOB: the last leaves | 320 | 6
JOB: one time, tonight only | 90 | 7
VISIT: Drive by, give a price
VISIT: Stakes along the driveway
VISIT: Plow, homes on the hill
VISIT: Salt, school lot
VISIT: Plant the evergreens
VISIT: Cut the front hedge
VISIT: Walk the garden together
CALENDAR: Snow
CALENDAR: Garden
CALENDAR: Drive by, price
CHAT: whatsapp | Do I have to call you every time it snows? | No. Three inches, and we come by ourselves. You sleep | Now that's worth the money
CHAT: email | The buses come into our lot at 7. How do we know it's open? | You're the first stop, plowed by 5:30, $480 each time | Then put us on the list
CHAT: sms | The hedge is over the window. We turn on the light at noon | We cut it in March, $280. I write you the week before | March! Ok, I'll buy a lamp
CHAT: whatsapp | How many trees do I need for 60 feet? | Twenty, three feet apart. $135 each, planted | And when do I stop seeing the neighbor?
CHAT: sms | There's ice on the steps and my parents come at 10. Can somebody bring salt?
CHAT: webchat | Do you take branches too? One is lying on the trampoline
CHAT: whatsapp | Our snow is in front of the neighbor's gate now. The neighbor has a shovel
TICKET: Mailbox is bent | The plow took my mailbox along last night. It's lying in the middle of the lawn.
TICKET: Grass came off | The snow is gone, and now I see that six feet of grass went with it.
TICKET: Nobody came this morning | I sat in the car at six and couldn't get out. We are on the list, right?
TASK: Stakes along the new driveways
TASK: Two pallets of salt
TASK: Grease the plow before tonight
TASK: Who shovels steps tonight?
TASK: Order twenty evergreens, six feet
TASK: Put the mailbox back up
TASK: Spring prices, all the gardens
PROJECT: A second plow route | One for the hill and one for downtown, so nobody waits past six.
PROJECT: Spring list by February | Cleanups, mulch and lawns, signed before the first warm day.
REVIEW: 5 | I heard the plow at half past four, turned around and slept until seven.
REVIEW: 5 | They put stakes along the driveway in November. In April the grass was still there.
REVIEW: 4 | Driveway was perfect. The steps came an hour later.
REVIEW: 5 | Twenty trees, all in one line. We finally sit outside.
REVIEW: 2 | Good job. But I leave at five, and homes come after the schools. Say that before.
KNOW: When do you come? | When three inches are down. Schools first, homes until seven in the morning.
KNOW: How much is a driveway? | $65 for two cars, each time. A long one starts at $120.
KNOW: Do I have to move the car? | Yes. We can't plow under it, and coming back is $40.
KNOW: The city plow closed my driveway. What now? | Write us, we come back when the street is done, $30.
KNOW: When do the lawns start? | The first week of April, then every week until November, $240 a month.
GAP: Do you take snow off the roof?
GAP: Can your crew put up our sukkah?
RULE: Cars to one side | 1 day before Next time | Hi {first}, we're with you tomorrow. Please keep the driveway free, we can't plow under a car.
RULE: You don't have to call | moves to On the list | Hi {first}, you're on the list. Three inches, and we come by ourselves. You don't have to call.
RULE: And in the spring? | moves to Paid | Hi {first}, thank you! Should I write you down for the spring cleanup too? March fills up first.
TEAM: Office | in
TEAM: Plow | out
TEAM: Shovels and garden | out
STATUS: 4 in the morning, six inches, two plows. Is your car in the driveway? Now is the time.
STATUS: Yes, the city plow came after us. We know. We're coming back.
STATUS: Planted today: twenty evergreens in one line. Not one is crooked, we looked twice.
FORM: What do you need? | Snow, all winter; Snow, only now; Lawn every week; Spring cleanup; Trees or a hedge
SNIPPET: When we come | Hi {first}, when three inches are down we start. Schools first, homes until seven. You don't have to call.
SNIPPET: Price for a garden | Hi {first}, send me a picture from the street and one from the back door. I drive by this week.
FIRM: School | The lot open before the buses
FIRM: Apartment complex | Snow, lawns and all the walkways
NEWS: Six inches tonight | Hi {first}, six inches tonight, and we start at three. Please put the cars to one side, and take in the basketball hoop.
NEWS: The spring list | Hi {first}, the spring list is open. Cleanup $380, lawn $240 a month. Whoever writes first gets the first week of April.
CAREFUL: Kleegr doesn't know how much snow fell and doesn't show the plow on a map. It keeps who's on the list and who's next, and one press tells them.
HEARS: landscaping, landscaper, landscapers, snow removal, snow plowing, plow snow, snow plow, lawn care, lawn mowing, mow lawns, cut grass, cut the grass | gardening, gardens, lawns, snow, mulch
`;
