export default `
KIND: out
TRADE: Towing and roadside | Tows cars, gives jump starts and pulls people out of the snow
NAME: Night Hook Towing
WORK: Tow | Tows
STEP: New call; Asked where; Price is out; Truck goes; Dropped off; Paid; Somebody was faster
WAITS: Price is out | Truck goes
PRICE: Local tow | 145 | 45 | Up to five miles, then $6 a mile
PRICE: Flatbed | 195 | 60 | For all-wheel drive, and after an accident
PRICE: Jump start | 85 | 20 | We test the battery too
PRICE: Clear a parking lot | 650 | 180 | Up to eight cars, before the paving or the plow
PRICE: Winch out of snow or mud | 225 | 60
EXTRA: Two gallons of gas, brought to you | 35
EXTRA: Put the spare on | 60
QUIET: an old truck in the backyard | 420 | 17 | Hi {first}, is the old truck still in your backyard? I can bring the winch. | Yes! I looked two weeks for the key. It was in the truck. | They were looking for the key. It was inside.
OWES: four tows for a body shop | 620 | 31 | Just paid it. Your bill was lying in a glove compartment!
CLAIM: a trip without a tow | 75 | My car started by itself in the end. Why should I pay? | Once the truck is on the road, the trip costs $75. | Fair enough, I'm paying. At least the car runs.
CALL: My car doesn't start and I'm blocking somebody's driveway. How fast can you be here? | Car won't start
LIST: Cars to move | Car
COLUMN: Pickup day | date
COLUMN: What happened | text
COLUMN: Truck | choice | Flatbed/Wheel lift
COLUMN: Price | money
STANDS: Called in/Truck is out/On the truck/In the yard/Gone
ROW: White minivan on the highway | 0 | Overheated, three kids inside | Flatbed | 195 | Called in
ROW: Grey sedan after an accident | -3 | Insurance didn't look yet | Flatbed | 360 | In the yard
ROW: Black car in the garage | 0 | Won't start, low ceiling | Wheel lift | 145 | Truck is out
ROW: Blue pickup from the ditch | 0 | Winched out, nothing broken | Flatbed | 225 | On the truck
ROW: Red car from the lot | -1 | Stood where the school bus turns | Wheel lift | 190 | In the yard
ROW: Delivery van with two flats | 1 | Only one spare in it | Flatbed | 195 | Called in
ROW: Old minivan without plates | 2 | Goes for scrap, title is missing | Flatbed | 145 | Called in
ROW: Convertible with a cover | 5 | Goes to a garage for the winter | Flatbed | 195 | Called in
ROW: Silver car without a key | -2 | Key fell down a storm drain | Wheel lift | 145 | Gone
ACT: Called in | Send the truck | Truck is out | Hi {first}, the truck is on the way to your {what}. The driver calls you from the road. | Thank you! We have the blinkers on
ACT: Truck is out | It's loaded | On the truck | Hi {first}, your {what} is on the truck. Is there anything inside that you need today? | Yes, the car seats!
ACT: On the truck | It's in the yard | In the yard | Hi {first}, your {what} is in our yard, locked. The first day is free. | Good, I'll get it before tomorrow
ACT: In the yard | It can go out | Gone | Hi {first}, your {what} can go. Bring your license and the registration, please. It's {price}. | Coming now, before it's another day
MESS: Where is the truck? I'm on the highway with three kids | 1 | You call the driver, and the driver doesn't pick up.
PAPER: Tow slip | A tow is $145 up to five miles, then $6 a mile. Once the truck is on the road, the trip costs $75. The yard is $55 a day from the second day.
HELLO: Where is the car, and is everybody away from the road?
ASKS: Hi, my car slid off the driveway into the snow. Can you pull it?
JOB: a minivan that overheated | 195 | 1
JOB: a car in the snow | 225 | 1
JOB: eight cars before the paving | 650 | 1
JOB: a car without a key | 145 | 2
JOB: an old van for scrap | 145 | 2
JOB: a school bus, no brakes | 480 | 3
JOB: a forklift to New Jersey | 540 | 3
JOB: a delivery van, two flats | 195 | 4
JOB: a pickup from the ditch | 225 | 5
JOB: a jump start | 85 | 6
JOB: a flat on the bridge | 145 | 7
VISIT: Winch, truck in a backyard
VISIT: Two cars to the dealer
VISIT: Old van for scrap
VISIT: Convertible to the garage
VISIT: Clear the school lot
VISIT: Grey sedan, body shop
VISIT: Jump start, second one today
CALENDAR: Tows
CALENDAR: Planned moves
CALENDAR: Yard pickups
CHAT: whatsapp | It only makes click, click when I turn the key | That's the battery. A jump start is $85, we're there in 40 minutes | Please hurry, I have the carpool
CHAT: sms | It's all-wheel drive, does that matter? | Yes! Then it needs the flatbed, $195. Good that you said it | Nobody ever told me that
CHAT: whatsapp | Can we all go with the driver? We're four | Two can. For the other two please call a car now | Ok, me and the little one
CHAT: email | We're paving the school parking lot. Can you move eight cars the evening before? | Yes, $650 for all eight. Send me the plates and who has the keys | Attached. One has no plates
CHAT: webchat | Is my car by you? It was in front of the bakery ten minutes ago
CHAT: sms | The driver is here, but the key is with my husband in the city
CHAT: facebook | Do you take a car with no engine? What do you pay?
TICKET: Scratch on the bumper | There's a scratch that wasn't there before. Do you have pictures from when you loaded it?
TICKET: Says there was no sign | I was in that lot for five minutes and saw no sign. I want my car back today.
TICKET: Car seat is locked in | Our car seat is in the car in your yard. Can somebody open it this evening?
TASK: Pictures of every car in the yard
TASK: New straps for the flatbed
TASK: Ask the insurance about the grey sedan
TASK: Salt in both trucks before tonight
TASK: Find the title for the old minivan
TASK: Who takes the phone tonight?
TASK: Month's bills to the body shops
PROJECT: A second flatbed | Half of the cars are all-wheel drive now, and one flatbed is never enough.
PROJECT: Signs for four parking lots | Big ones, with our number, so nobody can say there was no sign.
REVIEW: 5 | Rain, highway, two kids in the back. The truck came in half an hour, like they wrote.
REVIEW: 5 | They asked if it's all-wheel drive before they came. The last company didn't, and I paid twice.
REVIEW: 4 | It took an hour, not forty minutes. But I got a text, so I waited inside.
REVIEW: 5 | They took pictures before they hooked it up. That's how you know somebody is honest.
REVIEW: 2 | Good driver. But nobody told me the yard costs money from the second day.
KNOW: How much is a tow? | $145 up to five miles, then $6 a mile. All-wheel drive goes on the flatbed, $195.
KNOW: How fast can you be here? | Around here 30 to 45 minutes. In a snowstorm up to two hours, and we tell you.
KNOW: What do I need to get my car out? | Your license, the registration and the key. The first day is free, then $55 a day.
KNOW: Can I go with the driver? | Two people can. Little ones need their own car seat.
KNOW: Do you take old cars? | Yes, and we pay from $300. We need the title.
GAP: Can you bring my car to Florida?
GAP: Do you tow motorcycles?
RULE: Key in your hand | moves to Truck goes | Hi {first}, please have the key ready and the wheels straight. The driver calls when they're close.
RULE: Another day in the yard | 1 day after Pickup day | Hi {first}, your car still stands in our yard, and every day is $55. When do you come?
RULE: It's dropped off | moves to Dropped off | Hi {first}, the car is there. Please call the shop yourself too, they don't start before they hear you.
TEAM: Dispatch | in
TEAM: Flatbed | out
TEAM: Night truck | out
STATUS: 12 degrees tonight. If your battery is five years old, park it facing out.
STATUS: Two hours of snow, nine cars out of the ditch. Please stay home tonight.
STATUS: All-wheel drive goes on a flatbed. Always. Tell it to your kids too.
FORM: What happened? | It doesn't start; Flat tire; Accident; Stuck in the snow; An old car has to go
SNIPPET: Three things first | Hi {first}, three things please: where exactly, is it all-wheel drive, and is the key with you?
SNIPPET: Out of the yard | Bring your license, the registration and the key. The first day is free, then $55 a day.
FIRM: Body shop | Five or six tows a month
FIRM: Car dealer | Cars from lot to lot
NEWS: Very cold morning | Hi {first}, it's 10 degrees tomorrow morning. If it only clicks, write here right away, a jump start is $85. The first ones get us first.
NEWS: The car behind the house | Hi {first}, do you have an old car that only takes up a parking spot? We take it away and pay you from $300.
CAREFUL: Kleegr doesn't show the truck on a map and doesn't know the traffic. It keeps which car is whose, where it stands, and who got a text.
HEARS: towing, tow truck, tow trucks, towing company, tow cars, i tow, we tow, roadside, roadside help, roadside assistance, wrecker, wreckers | jump start, jump starts, winch, broken down cars, junk cars
`;
