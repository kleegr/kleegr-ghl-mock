export default `
KIND: order
TRADE: Car wash and detailing | Washes and details cars, outside and all the way under the seats
NAME: Suds & Shine
WORK: Wash | Washes
STEP: Drove in; Walked around it; Price is out; Key is here; Drying; Drove off happy; Waits for rain
WAITS: Price is out | Key is here
PRICE: In and out | 48 | 35 | Outside, vacuum, windows, cup holders
PRICE: Full detail, sedan | 220 | 180
PRICE: Full detail, minivan | 290 | 240 | Every seat folded up, and what's under it
PRICE: Ten company vans, a month | 520 | 240 | Each van twice, before they start in the morning
PRICE: Outside only | 22 | 10
EXTRA: Baby seat, washed | 35
EXTRA: Headlights, clear again | 80
QUIET: a full detail before a sale | 290 | 15 | Hi {first}, is the van sold, or should we make it look new first? | Three people came, looked inside and left! Yes, please take it. | They tried to sell it the way it was.
OWES: ten vans for a month | 520 | 24 | Just paid it. First time I can read our name on the vans!
CLAIM: sand in the carpet | 40 | $40 more for sand? We were at the beach one day! | Sand, gum or dog hair in the carpet is $40 more. | Fine, I signed it. You can keep the sand.
CALL: A whole cup of coffee with milk went into the back seat. Can I come right now? | Coffee in the seat
LIST: Cars and keys | Car
COLUMN: Promised for | date
COLUMN: Good to know | text
COLUMN: Key | choice | Hook 1/Hook 2/Hook 3/Not here yet
COLUMN: Price | money
STANDS: On the way in/Being cleaned/Seats are wet/Ready/Drove off
ROW: The black minivan | 0 | Three baby seats, pretzels everywhere | Hook 1 | 325 | Seats are wet
ROW: The blue seven seater | -1 | Milk in the carpet, the smell comes back | Hook 2 | 330 | Seats are wet
ROW: The silver sedan | 0 | Wants no perfume, please | Hook 3 | 48 | Being cleaned
ROW: The white pickup truck | 0 | Cement on the door | Hook 1 | 95 | Being cleaned
ROW: The gray SUV | 1 | Lease goes back this week | Not here yet | 290 | On the way in
ROW: The bakery's van | 1 | Flour in every corner | Not here yet | 110 | On the way in
ROW: The red convertible | 2 | Only by hand, not the tunnel | Not here yet | 220 | On the way in
ROW: The old station wagon | 0 | Eleven dollars in coins, in the bag | Hook 2 | 290 | Ready
ROW: The green hatchback | -2 | In and out | Hook 3 | 48 | Drove off
ACT: On the way in | We have the key | Being cleaned | Hi {first}, we started on {what}. Is there anything under the seats you still need? | One left shoe, size 9, since the summer
ACT: Being cleaned | Seats are washed | Seats are wet | Hi {first}, the seats in {what} are washed. They need two more hours to dry. | Ok, then I walk. They say it's healthy
ACT: Seats are wet | Dry and ready | Ready | Hi {first}, {what} is dry and ready! Whatever we found under the seats is in the bag. | Oh no. How big is the bag?
ACT: Ready | Key is gone | Drove off | Hi {first}, thank you! If it rains by tomorrow, the next outside wash is on us. | Then I know what happens tomorrow
MESS: Is my van dry? Carpool is in twenty minutes and I'm on foot | 1 | You run out with wet hands and feel every seat.
PAPER: Drop-off slip | Please take out what's worth money. Washed seats need three hours to dry, so the time we say is for dry seats.
HELLO: Is your car here with us now, or do you want to bring it?
ASKS: Hi, how much to make a minivan with five kids look like a car?
JOB: a lease that goes back | 290 | 1
JOB: gum on the ceiling | 88 | 1
JOB: a taxi, once a week | 192 | 1
JOB: smoke smell in a sedan | 260 | 2
JOB: eight vans, a flower shop | 416 | 2
JOB: a detail before Pesach | 290 | 3
JOB: yellow headlights, both | 80 | 3
JOB: a boat on a trailer | 340 | 4
JOB: juice in the seat belt | 75 | 5
JOB: a gift, with a bow | 235 | 6
JOB: outside only, looks like rain | 22 | 7
VISIT: Full detail, minivan
VISIT: Bring in the convertible
VISIT: Company vans, all six
VISIT: Pick up, seats dry
VISIT: Look at a coffee stain
VISIT: Headlights, one hour
VISIT: Detail before the lease ends
CALENDAR: Details
CALENDAR: Company vans
CALENDAR: Pick up
CHAT: whatsapp | How long is the line now? | Four cars, about twenty minutes. After 2 it's empty | I'll come after 2
CHAT: sms | Did you find a gold earring? | We did. Under the third row, with a lollipop on it | You're the best. Keep the lollipop
CHAT: whatsapp | Do I have to take the baby seats out myself? | No, we do it. We wash them for $35 each and put them back tight | That alone is worth the trip
CHAT: email | How much is it for ten vans, twice a month? They have to leave at 7 | $520 a month. We do them the evening before | Send it to me, I'll sign it
CHAT: webchat | Does the monthly pass work for two cars?
CHAT: whatsapp | It's snowing. Is there any point in coming today?
CHAT: sms | My mirror folds in, and now it doesn't fold out
TICKET: Rained the next day | It rained this morning. You said then the next one is free. How do I get it?
TICKET: Smell came back | It smelled great for three days. Now it's warm milk again. Can you look?
TICKET: Seat in the wrong place | I'm five foot two and drove home with my chin on the wheel. Please push it back next time.
TASK: Salt off the floor drains
TASK: Order microfiber towels, two hundred
TASK: Brush number three pulls to the left
TASK: Empty the lost and found drawer
TASK: Write who won a free wash
TASK: Price in writing for the flower vans
TASK: Fill up the soap before the rush
PROJECT: The monthly pass | $59 a month, wash as often as you want. Two hundred members by summer.
PROJECT: Weeks before Pesach | Every slot gets a time, so forty minivans don't stand in the street.
REVIEW: 5 | I didn't know the seats are beige.
REVIEW: 5 | They found my wedding ring under the seat and called me before I missed it.
REVIEW: 4 | Spotless. But my radio is on a Spanish station now, and I kind of like it.
REVIEW: 5 | The lease people walked around it three times and found nothing.
REVIEW: 2 | Very clean, but they said one hour and I stood there for two and a half.
KNOW: How much is it for a minivan? | In and out is $48. The full detail, under every seat, is $290.
KNOW: How long does a detail take? | A sedan three hours, a minivan four. Washed seats need three more to dry.
KNOW: What if it rains? | If it rains by the next day, the outside wash is free. Bring the slip.
KNOW: Can you get the smell out? | Milk and smoke mostly need two rounds. That's $260 together.
KNOW: Do you do it by hand? | Yes, if you want. Outside by hand is $55, the tunnel is $22.
GAP: Do you come to the office and wash there?
GAP: Can you take out a dent too?
RULE: Come and get it | 1 day after Promised for | Hi {first}, your car is clean, dry and a little lonely. When do you come for the key?
RULE: Before the key | moves to Key is here | Hi {first}, we have the key. If you need something from the glove box, write now.
RULE: The bag from the seats | moves to Drove off happy | Hi {first}, enjoy it! Three weeks from now it needs an in and out. Should I remind you?
TEAM: Front window | in
TEAM: Tunnel | in
TEAM: Details | in
STATUS: From under one minivan's seats: 14 pacifiers, a library book, and half a birthday cake.
STATUS: Salt eats your car from below. This week the underbody wash comes with every in and out.
STATUS: No line right now. Really. Somebody should come before it fills up.
FORM: What does it need? | Outside only; In and out; Full detail; Something spilled; Company cars
SNIPPET: Before you come | Hi {first}, take out what you need, leave the crumbs to us. Baby seats we take out ourselves.
SNIPPET: Is it dry | Washed seats need three hours. In the winter four. I write you the minute you can sit in it.
FIRM: Bakery | Four vans, flour in every corner
FIRM: Car service | Twelve cars, once a week
NEWS: Before Pesach | Hi {first}, forty minivans want the same three days before Pesach. Book yours now, crumbs out from under every seat, $290.
NEWS: Salt on the road | Hi {first}, after the snow comes the salt, and it doesn't wait. Outside with the underbody is $30 this week.
CAREFUL: Kleegr doesn't see the line or what the wash machine does. It knows whose car is here, where the key hangs and who heard that it's ready.
HEARS: car wash, carwash, wash cars, car washes, detailing, detail cars, car detailing, auto detailing, detail shop | clean cars, cars washed
`;
