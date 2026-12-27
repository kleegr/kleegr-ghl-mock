export default `
KIND: rides
TRADE: Trucking and dispatch | Moves pallets and full trucks for stores, factories and warehouses
NAME: Backhaul Freight
WORK: Load | Loads
STEP: Wants a rate; Finding a truck; Price is out; Booked; On the road; Delivered and paid; Took somebody cheaper
WAITS: Price is out | Booked
PRICE: One pallet, local | 95 | 45 | Up to 40 miles
PRICE: Box truck for a day | 880 | 480 | With a driver, 26 feet
PRICE: Full truck to Boston | 1250 | 360 | 53-foot trailer
PRICE: Same run every week | 1900 | 480 | For companies, same truck, same driver
PRICE: Six pallets to Chicago | 1350 | 60 | Two or three days on the road
EXTRA: Liftgate | 65
EXTRA: Extra stop | 90
QUIET: six pallets to Chicago | 1350 | 11 | Hi {first}, I have a truck going to Chicago with room. Are your six pallets ready? | Pallet number six wasn't wrapped, and now it is. Yes, send the truck! | They were waiting for one last pallet.
OWES: a full truck to Baltimore | 1080 | 38 | Just paid it. The signed delivery slip was in the wrong pile!
CLAIM: three hours of waiting at the dock | 225 | Since when does it cost money when a truck stands there? | Two hours at the dock are free. After that it's $75 an hour. | My dock guys were at lunch. All of them. Paying now.
CALL: Hi, I have ten pallets in Newark for Boston tomorrow. Do you have a truck? | Ten pallets to Boston
LIST: Loads | Load
COLUMN: Delivers on | date
COLUMN: Picks up in | text
COLUMN: Pallets | number
COLUMN: Rate | money
STANDS: Needs a truck/Driver has it/On the road/At the dock/Delivered
ROW: Paper goods to Boston | 0 | Newark | 12 | 1250 | On the road
ROW: Frozen fish to Albany | -1 | Bronx | 8 | 780 | On the road
ROW: Kitchen cabinets to Philadelphia | 1 | Paterson | 10 | 690 | Driver has it
ROW: Bottled water to Monroe | 0 | Edison | 22 | 540 | At the dock
ROW: Store shelves to Brooklyn | 2 | Elizabeth | 6 | 420 | Needs a truck
ROW: Matzah to Montreal before Pesach | 6 | Brooklyn | 18 | 1850 | Needs a truck
ROW: Steel doors to Hartford | 3 | Passaic | 5 | 610 | Driver has it
ROW: Lamps to Lakewood | 4 | Port Newark | 20 | 980 | Needs a truck
ROW: Folding tables to Queens | -3 | Carteret | 9 | 460 | Delivered
ACT: Needs a truck | Found a truck | Driver has it | Hi {first}, there's a truck for your {what}. Please have everything wrapped, with a label on two sides. | Wrapped, labeled, by door 4
ACT: Driver has it | It's loaded | On the road | Hi {first}, the truck with your {what} is loaded and rolling. I write you when it's there. | Good, I'll tell the warehouse
ACT: On the road | Truck is there | At the dock | Hi {first}, the truck with your {what} is at the dock. The driver needs a signature. | I see it! Opening the door
ACT: At the dock | Signed for | Delivered | Hi {first}, the truck with your {what} is empty, and everything is signed for. The bill is {price}. | All there, nothing broken
MESS: Where's my truck? I have four people standing here to unload | 1 | You call the driver, and it goes to voicemail.
PAPER: Rate confirmation | The rate is for this load only. Two hours at the dock are free, then it's $75 an hour. Whoever signs the slip counts the pallets first.
HELLO: Do you have a load on the road, or do you need a truck?
ASKS: Hi, what does it cost, four pallets from Brooklyn to Baltimore? They're light
JOB: four pallets to Baltimore | 760 | 1
JOB: a truck every Tuesday | 1900 | 1
JOB: one very long crate | 340 | 1
JOB: twenty pallets from the port | 980 | 2
JOB: a cold truck for cheese | 890 | 2
JOB: ten pallets to Boston tomorrow | 1150 | 3
JOB: a store that moves its shelves | 880 | 3
JOB: two stops in New Jersey | 510 | 4
JOB: tiles to Scranton, very heavy | 730 | 5
JOB: a full truck to Buffalo | 1620 | 6
JOB: a pallet for forty dollars | 40 | 7
VISIT: Pick up twelve pallets
VISIT: Port, container number is ready
VISIT: Deliver, dock opens at seven
VISIT: Two stops with the liftgate
VISIT: New customer, look at the dock
VISIT: Truck goes in for brakes
VISIT: Return empty pallets
CALENDAR: Loads
CALENDAR: Dock times
CALENDAR: Truck service
CHAT: sms | Is my load moving or standing? | Rolling since 6:10. I write you when it's at the dock | Ok, then I'll stop calling
CHAT: whatsapp | We don't have a dock, only a driveway. Is that a problem? | No. With a liftgate it comes down to the street, $65 | Good. From the street in, my sons do it
CHAT: email | Please send the signed slip for the Philadelphia load, we can't pay without it. | It's attached, signed at 9:40, all ten pallets | Good, the payment goes out today
CHAT: whatsapp | How many pallets fit in the small truck? | Twelve, if nobody stacks them crooked | Then I need the big one
CHAT: webchat | Do you go to Montreal? What papers do I need?
CHAT: sms | One pallet is leaning. I didn't sign yet. What do I write?
CHAT: email | The store changed the dock time to six in the morning. Can your driver make that?
TICKET: One box is crushed | Eleven pallets are perfect, one has a crushed corner. I wrote it on the slip.
TICKET: Billed for a liftgate | We have a dock. Why is there a liftgate on the bill?
TICKET: Came to the wrong door | Your driver stood at door 2 for an hour. We're door 12.
TASK: Find a truck for the lamps
TASK: Get the signed slip from Albany
TASK: Call the store, change the dock time
TASK: Bill four loads from last week
TASK: Border papers for Montreal
TASK: Brakes on truck number three
TASK: Straps and blankets, order new ones
PROJECT: No truck comes home empty | A list of who has pallets in Boston, Albany and Baltimore.
PROJECT: Signed slips the same day | The faster the slip comes, the faster they pay.
REVIEW: 5 | They told me it's late before my store did. That never happened to me before.
REVIEW: 5 | Twenty-two pallets, not one box missing. And a polite driver.
REVIEW: 4 | Not the cheapest. But the cheapest left my fish in New Jersey.
REVIEW: 5 | I get the signed slip in the afternoon, not after three weeks.
REVIEW: 2 | The load came fine, but I had a crew standing around since seven.
KNOW: How much is one pallet? | $95 local, up to 40 miles. To Boston or Baltimore about $240.
KNOW: How long can you wait at my dock? | Two hours are free. After that it's $75 an hour.
KNOW: What if I don't have a dock? | Then we send a truck with a liftgate, $65 more.
KNOW: When do I have to tell you? | Before 2 o'clock for the next morning. Same day is $120 more, if a truck is free.
KNOW: Is my load insured? | Up to $100,000. If it's worth more, tell us before we load.
GAP: Do you take one couch with the pallets?
GAP: Can you store ten pallets for a week?
RULE: The dock knows | 1 day before Delivers on | Hi {first}, your load comes tomorrow. Is the dock free, and who signs? Two hours to unload are on us.
RULE: Get it ready | moves to Booked | Hi {first}, your truck is booked. Please wrap the pallets and send me how many there are and what they weigh.
RULE: The way back | moves to Delivered and paid | Hi {first}, thank you! If you ever have something coming the other way, write me. An empty truck home is cheaper for you.
TEAM: Dispatch | in
TEAM: Driver | out
TEAM: Slips and bills | in
STATUS: Truck comes back empty from Boston tomorrow. Have pallets there? You get a good price.
STATUS: 4:50 in the morning, three trucks out, one coffee left.
STATUS: Room for five pallets to Baltimore. First one who writes gets it.
FORM: What do you have to move? | One or two pallets; Up to ten; A full truck; Something cold; A container from the port
SNIPPET: What I need for a price | Hi {first}, where from, where to, how many pallets, how heavy, and is there a dock on both sides?
SNIPPET: Before you sign | Count the pallets and look at the corners. If something is broken, write it on the slip before you sign.
FIRM: Warehouse | Two trucks a week to Boston
FIRM: Food importer | Containers from the port, cold
NEWS: Port week | Hi {first}, the port is slow this week. If you have a container coming, send me the number now, and I get you a pick up time.
NEWS: Before Pesach | Hi {first}, from Purim on every truck is full. Tell me now what you move before Pesach, and the rate stays.
CAREFUL: Kleegr doesn't see a truck on a map and doesn't find loads. It keeps every load, who has it, what was signed, and who heard what.
HEARS: trucking, trucking company, freight, tractor trailer, tractor trailers, truck dispatch, dispatch trucks, full truck loads, move pallets, eighteen wheeler | truck loads, trucks, pallets, truck driver
`;
