export default `
KIND: rides
TRADE: Car service | Drives people to the airport, to weddings, to school and across town
NAME: Five Minute Cars
WORK: Ride | Rides
STEP: Wants a ride; Checking the day; Price is out; Booked; On the road; Arrived and paid; Drove themselves
WAITS: Price is out | Booked
PRICE: Ride to JFK | 155 | 90 | Tolls are in it
PRICE: Ride to Newark airport | 115 | 60 | Tolls are in it
PRICE: Van for ten people | 95 | 60 | By the hour, two hours at least
PRICE: House account for an office | 480 | 30 | A month, one bill for all rides
PRICE: Ride in town | 14 | 15
EXTRA: Child seat | 10
EXTRA: Stop on the way | 12
QUIET: a van to the airport, nine people | 240 | 9 | Hi {first}, do you still need the van to the airport? | I was still counting suitcases. It's eleven now. So yes, a big one! | They were still counting suitcases.
OWES: a month of rides for an office | 620 | 19 | Just paid it. I wanted to hand it to the driver, and then I got out!
CLAIM: waiting at the airport | 45 | Why do I pay for waiting? The plane was late, not me! | The first 30 minutes at the airport are free, then every 15 cost $15. | True, I signed it. And tell the driver thank you for waiting.
CALL: Hi, I need a car to JFK tomorrow at five in the morning. How much is that? | An early ride to JFK
LIST: Rides | Ride
COLUMN: Day of the ride | date
COLUMN: Time | text
COLUMN: Good to know | text
COLUMN: Price | money
STANDS: Booked/Driver has it/On the way/Outside/Arrived
ROW: JFK with five suitcases | 0 | 10:30 | Needs the minivan | 155 | On the way
ROW: Forgotten suitcase from Newark | -1 | Before noon | Blue, with a red ribbon | 60 | Driver has it
ROW: Four girls to school | 0 | 8:15 | Every day, two stops | 18 | Outside
ROW: Ride to Newark, one stroller | 1 | 5:15 in the morning | One child seat | 125 | Booked
ROW: Boxes to a Passaic store | 0 | 11:00 | Somebody signs for it | 65 | Driver has it
ROW: Ten people to a wedding | 4 | There and back | Driver waits at the hall | 380 | Booked
ROW: Pick up from the train | 0 | 11:40 | Holds a yellow bag | 22 | Booked
ROW: Grandparents from the airport | 2 | Lands at 9:20 | Sign with their name | 170 | Booked
ROW: Office ride to Manhattan | -2 | 7:30 | House account | 110 | Arrived
ACT: Booked | Give it a driver | Driver has it | Hi {first}, {what}: a driver has it. You get a text when the car leaves. | Good, one thing less to think about
ACT: Driver has it | Car left | On the way | Hi {first}, {what}: the car left just now. Please listen for the driver. | Good, I'm at the window
ACT: On the way | Car is there | Outside | Hi {first}, {what}: the car is at your corner with the lights blinking. Do you see it? | Yes! I was looking the wrong way
ACT: Outside | Arrived | Arrived | Hi {first}, {what}: arrived. It's {price}, you can pay right here. Is anything still in the car? | Paid! And yes, one umbrella
MESS: I'm standing outside with five suitcases. You said five minutes! | 1 | You grab the radio, and you say five minutes again.
PAPER: Ride order | Tolls are in the airport price. The first 30 minutes there are free, then every 15 minutes cost $15. Canceled less than an hour before costs half.
HELLO: From where to where, and how many suitcases?
ASKS: Hi, a car at 4:30 in the morning, six people and a baby?
JOB: JFK at five in the morning | 155 | 1
JOB: a ride home from the train | 22 | 1
JOB: two cars to a wedding | 210 | 1
JOB: a ride every morning, one child | 280 | 2
JOB: a van to Lakewood and back | 390 | 2
JOB: an office with thirty rides | 480 | 3
JOB: guests from the airport, two flights | 310 | 3
JOB: a ride to Newark, one stroller | 125 | 4
JOB: a package to Boro Park | 85 | 5
JOB: a day in the city, driver waits | 420 | 6
JOB: JFK for sixty dollars | 60 | 7
VISIT: JFK, six suitcases
VISIT: Pick up from Newark
VISIT: Ride to the train
VISIT: Van for ten, there and back
VISIT: School, two stops
VISIT: Car goes in for tires
VISIT: Office ride to the city
CALENDAR: Rides
CALENDAR: Every day rides
CALENDAR: Office
CHAT: sms | How long until the car is here? | It's by the gas station now. Three real minutes | Real ones? Ok, I'm going down
CHAT: whatsapp | We land at 9, but there's always a line. When should the driver come? | We look when you land. You write "bags", and the car drives up | That's how it should be
CHAT: whatsapp | Can my daughter ride alone to her piano lesson? | Yes, always with the same driver, and you get a text when she's there | Then every Tuesday at 4, please
CHAT: email | Can our office pay once a month and not every ride? | Yes, one bill on the 1st with every name and every ride on it | Please send me the form
CHAT: webchat | How many suitcases fit in the regular car?
CHAT: sms | I left my phone in the car. This is my neighbor's
CHAT: whatsapp | Is there a car now? Not in five minutes, now
TICKET: Forgot a hat box | There's a black hat box in the trunk. I need it for a wedding tomorrow.
TICKET: Two prices for one ride | On the way there it was $14, and back it was $22. It's the same street.
TICKET: Driver was on the phone | Nice ride, but the driver talked on the phone the whole way.
TASK: Drivers for tomorrow at five
TASK: Find whose umbrella that is
TASK: Bills for the house accounts
TASK: Child seats, count them
TASK: Tires for the gray minivan
TASK: Ask who can drive Sunday night
TASK: Call back the office with thirty rides
PROJECT: Airport rides booked in writing | So nobody has to listen to a voicemail at midnight.
PROJECT: Third minivan | Everybody has more suitcases than they say.
REVIEW: 5 | They said five minutes, and it was five minutes. I had to run.
REVIEW: 5 | Our flight was two hours late, and the driver was still there with the sign.
REVIEW: 4 | Good drivers. Try to get the new minivan, not the old one.
REVIEW: 5 | I left my laptop in the back. It was home before me.
REVIEW: 2 | I waited in the rain, and three times somebody told me five minutes.
KNOW: How much is JFK? | $155 with the tolls. With more than four suitcases you need the minivan, same price.
KNOW: What if my flight is late? | We look when it lands. The first 30 minutes at the airport are free.
KNOW: Do you have child seats? | Yes, $10 for each. Tell us the age when you book.
KNOW: How early do I have to book? | The evening before for the airport. In town, 20 minutes is mostly enough.
KNOW: Can I pay with a card? | Yes, by text after the ride. Or once a month with a house account.
GAP: Can I bring a cat?
GAP: Do you drive to Florida?
RULE: The evening before | 1 day before Day of the ride | Hi {first}, your car is booked for tomorrow. How many suitcases, and does anybody need a child seat?
RULE: It's booked | moves to Booked | Hi {first}, your ride is booked. You get a text when the car leaves, so nobody has to stand outside.
RULE: Look around | moves to Arrived and paid | Hi {first}, thank you for riding with us. Phone, keys, hat? Write now if something is missing.
TEAM: Dispatch | in
TEAM: Morning driver | out
TEAM: Night driver | out
STATUS: Found this week: four umbrellas, one shoe, one very good pen. Come and get them.
STATUS: Snow tonight. If you fly tomorrow, book now and leave half an hour earlier.
STATUS: Minivan is empty from JFK at noon. Landing then? $120.
FORM: Where do you need to go? | JFK; Newark; LaGuardia; In town; Every day, same time
SNIPPET: At the airport | Hi {first}, write "bags" when you have all of them. Then the car drives up to your door, and you don't stand outside.
SNIPPET: House account | One bill on the 1st, with every ride and who rode. You tell us who's allowed to book.
FIRM: Law office | Late rides home, every evening
FIRM: Hotel | Guests to and from the airport
NEWS: Flying for Pesach | Hi {first}, flying for Pesach? Early morning cars go first. Write me the day and the time, and it's yours.
NEWS: Snow tomorrow | Hi {first}, it snows tonight. If you have a ride tomorrow, we come 20 minutes earlier. Please be ready.
CAREFUL: Kleegr doesn't see the cars on a map and doesn't know how far away one is. It keeps every ride, who drives it, and who got a text.
HEARS: car service, taxi, taxis, taxi company, cab company, airport rides, airport car, limo, limos, limousine, black car, rides to the airport, drive people to the airport | drive people, dispatcher, minivans and drivers
`;
