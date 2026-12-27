export default `
KIND: out
TRADE: Kitchen remodeling | Takes out old kitchens and puts in new ones, cabinets, counters and all
NAME: Second Sink Kitchens
WORK: Kitchen | Kitchens
STEP: Asked; Measured; Price is out; Plan is final; Day is set; Done and paid; Went to another
WAITS: Price is out | Plan is final
PRICE: Full kitchen, everything new | 38000 | 480 | Five weeks. Three payments
PRICE: New doors, old cabinets stay | 9600 | 480 | One week, and you cook every evening
PRICE: Counter and sink | 5400 | 480 | Measured on one day, in two weeks later
PRICE: Second kitchen for Pesach | 21500 | 480 | In the basement, two sinks
PRICE: Come and measure | 0 | 60 | You get a drawing you can walk around in
EXTRA: Lights under the cabinets | 640
EXTRA: Pull out for the garbage | 280
QUIET: a kitchen with an island | 38000 | 18 | Hi {first}, your kitchen drawing still hangs here. What's missing on it? | A place for the mixer! It weighs more than my son. With that, yes. | The mixer had no place on the plan.
OWES: new doors on forty cabinets | 4800 | 16 | Just paid it. Sorry! We keep opening them for the neighbors.
CLAIM: a second sink in the island | 2350 | $2,350 for a sink? Nobody told me it's extra! | Water in the island is $2,350 extra, because the floor gets opened. | True, that's my name. And I'm at that sink all day.
CALL: Hi, the drawers fall out when I open them. Can you do only new doors and drawers? | New doors, old cabinets stay
LIST: Kitchens in work | Kitchen
COLUMN: We start | date
COLUMN: What | text
COLUMN: They cook | choice | In the basement/On two burners/At a neighbor's
COLUMN: Price | money
STANDS: Cabinets are ordered/Old one is out/Cabinets are in/Counter is in/Done
ROW: The kitchen with the island | -9 | White oak, two sinks | In the basement | 41200 | Cabinets are in
ROW: The kitchen for ten people | -3 | A second oven, longer counter | On two burners | 46800 | Old one is out
ROW: Forty doors, painted | 0 | New doors, new handles | On two burners | 9600 | Old one is out
ROW: The basement kitchen | 6 | Only for Pesach, two sinks | At a neighbor's | 21500 | Cabinets are ordered
ROW: The narrow kitchen | -14 | Drawers in place of doors | At a neighbor's | 28400 | Counter is in
ROW: The kitchen without a window | 9 | Lights under every cabinet | In the basement | 33900 | Cabinets are ordered
ROW: A counter with a burn mark | -1 | New stone, same sink | On two burners | 5400 | Cabinets are in
ROW: The kitchen next to the store | 12 | Small fridge, big counter | On two burners | 18700 | Cabinets are ordered
ROW: The corner nobody could reach | -20 | Shelves that turn out | In the basement | 12300 | Done
ACT: Cabinets are ordered | Cabinets are here | Old one is out | Hi {first}, the cabinets for {what} came. We start as planned. Please pack the kitchen, we have boxes. | Forty boxes. Where did it all come from?
ACT: Old one is out | Cabinets stand | Cabinets are in | Hi {first}, {what}: the cabinets stand. Open every door tonight and tell me what bothers you. | The left one hits the fridge a little
ACT: Cabinets are in | Counter is in | Counter is in | Hi {first}, the stone for {what} is in. Nothing hot on it until tomorrow. | We just stand here and touch it
ACT: Counter is in | You can cook | Done | Hi {first}, {what}: water and gas are on. Cook something, and send us a picture. | Chicken soup. Four burners at once!
MESS: Which day is the stone coming? I have twenty guests in two weeks! | 1 | You're holding a cabinet over your head, with both hands.
PAPER: Kitchen agreement | One third when you sign, one third when the cabinets come, one third at the end. Water in the island is $2,350 extra, because the floor gets opened. After the plan is final, a change costs what it costs.
HELLO: Is it a whole new kitchen, or do the cabinets stay?
ASKS: Hi, can you do a kitchen between Succos and Chanukah?
JOB: a kitchen that's too dark | 33900 | 1
JOB: a drawer for every pot | 1850 | 1
JOB: a second sink for dairy | 2350 | 1
JOB: a kitchen in an old house | 38000 | 2
JOB: new doors, the boxes stay | 9600 | 2
JOB: a stone counter, eleven feet | 5400 | 3
JOB: a corner for the coffee | 2900 | 3
JOB: a table that slides out | 3200 | 4
JOB: a basement kitchen for Pesach | 21500 | 5
JOB: cabinets up to the ceiling | 7400 | 6
JOB: a kitchen they drew themselves | 26000 | 7
VISIT: Measure a kitchen
VISIT: Show the drawing
VISIT: Take out the old cabinets
VISIT: Hang the cabinets
VISIT: Measure for the stone
VISIT: Put in the sink
VISIT: Straighten all the doors
CALENDAR: Measuring
CALENDAR: Kitchen days
CALENDAR: Showroom
CHAT: whatsapp | How long are we without a kitchen? | Five weeks. We put two burners and a sink in the basement for you | Then we survive it
CHAT: sms | Oak or painted, what holds longer with kids? | Painted shows every fork. Oak you clean and forget | Oak
CHAT: email | We need the same kitchen in eight apartments. Can you give us one price? | Yes, $14,200 each, two a week. The drawing is attached | I show it to my partner tonight
CHAT: whatsapp | Does the dishwasher go left or right of the sink? | You're right handed, so left. Then nobody walks into the open door | Who thinks of such things!
CHAT: sms | One door hangs a little lower than the others. Can somebody come?
CHAT: webchat | Do you do only the counter?
CHAT: instagram | What color are the cabinets in your last picture?
TICKET: A drawer closes too hard | The big drawer closes with a bang. The baby wakes up every time.
TICKET: One handle is missing | We counted. Forty doors and thirty nine handles.
TICKET: The light buzzes | The light under the cabinet buzzes when the oven is on.
TASK: One cabinet came in the wrong color
TASK: Call about the stone
TASK: Order handles, forty two
TASK: Bring two burners to a basement
TASK: Draw the island longer
TASK: Pick up the sink
TASK: Take the old kitchen away
PROJECT: A kitchen you can walk through | On a big screen, before one screw is turned.
PROJECT: Everything here before we start | No kitchen gets opened until every cabinet stands in our warehouse.
REVIEW: 5 | They asked where the mixer goes. Nobody ever asked me that.
REVIEW: 5 | Five weeks they said, and in five weeks we cooked for twenty.
REVIEW: 4 | Very nice kitchen. The stone came four days late.
REVIEW: 5 | They told me to keep the boxes and change only the doors. That saved us a lot.
REVIEW: 2 | Good work, but I had to ask three times about one handle.
KNOW: How long does a kitchen take? | Five weeks for everything new. Only doors, one week.
KNOW: Can we cook meanwhile? | We put two burners and a sink in another room. It's in the price.
KNOW: What does a kitchen cost? | Most are between $28,000 and $46,000. You get it in writing with a drawing.
KNOW: Do you order the oven? | You buy it, we measure for it and put it in.
KNOW: When do we pay? | A third when you sign, a third when the cabinets come, a third at the end.
GAP: Do you take away the old fridge?
GAP: Do you also do bathrooms?
RULE: Pack the kitchen | 3 days before We start | Hi {first}, in three days the old kitchen goes out. Pack the plates, and keep one pot and six forks outside.
RULE: The plan is final | moves to Plan is final | Hi {first}, your plan is final and the cabinets get ordered. Still thinking about the corner? Tell me by tomorrow.
RULE: Doors move a little | moves to Done and paid | Hi {first}, in the first month doors move a little. Write down which ones, and we come once for all of them.
TEAM: Drawings and prices | in
TEAM: Hangs the cabinets | out
TEAM: Pipes, lights and finish | out
STATUS: Eleven cabinets, one narrow staircase, four men. It's inside.
STATUS: Guess what was behind the old oven. Thirteen forks.
STATUS: One stone counter left over, nine feet, gray. $900 and it's yours.
FORM: What bothers you in your kitchen? | No place for anything; Too dark; Old doors; We need two sinks; Everything
SNIPPET: The day before | Hi {first}, tomorrow at 8 the old kitchen goes out. We cover the floor from the door.
SNIPPET: New stone | Hi {first}, the counter is stone, but it doesn't like oil. Wipe it the same day, and it stays like this.
FIRM: Landlord | The same kitchen, eight times
FIRM: Appliance store | Sends everybody who buys an oven
NEWS: Before Pesach | Hi {first}, whoever wants a kitchen before Pesach has to order the cabinets this month. Three places are left.
NEWS: One year later | Hi {first}, your kitchen is a year old. We come once, straighten every door and check the sink. $120.
CAREFUL: Kleegr doesn't draw the kitchen and doesn't order cabinets by itself. It keeps the plan, the day, the changes, and who said yes to them.
HEARS: kitchen remodeling, kitchen renovation, kitchen renovations, do kitchens, renovate kitchens, remodel kitchens, redo kitchens, build kitchens, new kitchens, install kitchens, kitchen contractor, kitchen design, custom kitchens, put in kitchens, only kitchens, just kitchens, kitchens only | kitchens, kitchen, kitchen counters
`;
