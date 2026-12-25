export default `
KIND: rent
TRADE: Self storage | Rents out storage units by the month, from a closet to a garage
NAME: Spare Room Storage
WORK: Unit | Units
STEP: Which size?; Came to look; Price is out; Signed; Moved in; Moved out; Bought a shed
WAITS: Price is out | Signed
PRICE: Ten by ten | 215 | 20 | A month, holds a two-bedroom apartment
PRICE: Five by ten | 125 | 20 | A month, holds one room
PRICE: Ten by twenty | 345 | 20 | A month, holds a whole house
PRICE: Business unit with shelves | 290 | 30 | A month, trucks can come from 6 in the morning
PRICE: Closet, five by five | 69 | 15 | A month, for boxes and the Pesach dishes
EXTRA: Round lock | 18
EXTRA: Ten boxes and tape | 35
QUIET: a ten by ten, by the month | 215 | 18 | Hi {first}, the ten by ten is still empty. Do you want it? | We argued two weeks about the old piano. It stays. So yes, please! | They were still arguing about the old piano.
OWES: three months of a business unit | 870 | 32 | Just paid it. I forgot that we even have that unit!
CLAIM: the last month, a full one | 215 | I moved out on the third! Why do I pay the whole month? | Rent is by the month. Empty by the 1st, or the month counts. | Two days too late. That was one expensive couch. Paying now.
CALL: Hi, we're between two houses for three months. How big a unit do we need? | A unit between two houses
LIST: Units | Unit
COLUMN: Day that counts | date
COLUMN: What's going on | text
COLUMN: Size | choice | 5x5/5x10/10x10/10x20
COLUMN: Rent | money
STANDS: Held/Signed, no code yet/In it/Rent is late/Moved out
ROW: Unit 221 by the elevator | -1 | Somebody left a couch in it | 10x10 | 215 | Held
ROW: Unit 114 downstairs | 0 | Truck comes today | 10x20 | 345 | Signed, no code yet
ROW: Unit 307 with shelves | 0 | Card didn't go through | 10x10 | 290 | Rent is late
ROW: Unit 118 by the ramp | 3 | Wants to see it first | 10x20 | 345 | Held
ROW: Unit 402 upstairs | 5 | Moves out, lock comes off | 5x10 | 125 | In it
ROW: Closet 16 in the back | 1 | Dishes, needs it once a year | 5x5 | 69 | Signed, no code yet
ROW: Unit 209 by the stairs | -9 | Two texts, no answer | 5x10 | 125 | Rent is late
ROW: Unit 120 for a caterer | 12 | Wants a second key | 10x20 | 345 | In it
ROW: Unit 315 by the window | -4 | Swept, lock is off | 10x10 | 215 | Moved out
ACT: Held | It's empty now | Signed, no code yet | Hi {first}, {what} is empty and swept. It's {price} a month. You can sign it right here. | Signed! I'm renting the truck
ACT: Signed, no code yet | Send the code | In it | Hi {first}, the gate code for {what}: the last four of your phone number, then the star. | It opened! Thank you
ACT: In it | Rent didn't come | Rent is late | Hi {first}, the rent for {what} didn't go through, {price}. Did you get a new card? | Yes! New card. One second
ACT: In it | Moved out | Moved out | Hi {first}, {what} is empty, thank you. Your rent stops today. | Finally one key less
ACT: Rent is late | Rent came in | In it | Hi {first}, thank you, the rent for {what} came in. Your code works again. | Good, my winter coats are in there
MESS: I'm at the gate with a full truck and three helpers. What's the code? | 2 | You leave the desk and walk out to the gate.
PAPER: Storage agreement | Rent is by the month and due on the 1st. After five days it's $20 more, and the gate code stops. Empty and swept by the 1st, or the month counts.
HELLO: Do you have a unit with us, or are you looking for one?
ASKS: Hi, what fits in a ten by ten? Two couches and many toys?
JOB: a unit between two houses | 215 | 1
JOB: a closet for the Pesach dishes | 69 | 1
JOB: shelves for a store's extra stock | 290 | 1
JOB: a whole house, while they build | 690 | 2
JOB: a bedroom set, came to look | 125 | 2
JOB: tools for a contractor, ground floor | 345 | 3
JOB: files of an office | 125 | 3
JOB: a sukkah that doesn't fit at home | 69 | 4
JOB: a two-bedroom apartment | 215 | 5
JOB: a summer in the mountains, paid | 430 | 6
JOB: one bike and a mattress | 69 | 7
VISIT: Show a ten by ten
VISIT: Truck comes, ground floor
VISIT: Sign and get the lock
VISIT: Moves out, look if it's empty
VISIT: Show two sizes
VISIT: Cut a lock, key is lost
VISIT: Shelves for a store
CALENDAR: Show a unit
CALENDAR: Moves in
CALENDAR: Moves out
CHAT: whatsapp | Does a king bed fit in the five by ten? | Yes, standing up. Then there's room for about twenty boxes. $125 a month | And who gets the bed up the stairs?
CHAT: sms | Lost my key. What now? | We cut the lock for $25, a new one is $18. Bring your license | I'm coming with the license and no pride
CHAT: whatsapp | Can I take it for only one month? | Yes. One month is the least, then you pay by the month | Great, then we start on the 1st
CHAT: email | Do you have two units next to each other, for a store? | Yes, on the ground floor, $290 each with shelves. I can hold them until Tuesday | Please hold them, we come to look
CHAT: webchat | Is it heated in the winter? I have a piano
CHAT: sms | I'm away this month. Can somebody check that my door is closed?
CHAT: facebook | How much is the smallest one you have?
TICKET: Water by the door | There's a puddle in front of my unit. My boxes are dry, but please look.
TICKET: Paid, gate stays closed | I paid this morning, and the gate still doesn't take my code.
TICKET: Rent went up | I pay $205 for two years, and now it's $215. Nobody called me.
TASK: Get the couch out of 221
TASK: Call the three with old cards
TASK: Salt the ramp before the trucks come
TASK: Order round locks, five are left
TASK: New bulb, third floor hallway
TASK: Sweep 315 and take pictures
TASK: Write who moves out on the 1st
PROJECT: Heat on the third floor | People pay more when a piano can stand there.
PROJECT: Twenty more closets | They're always full, and always gone before Pesach.
REVIEW: 5 | They told me I need the smaller one. Who does that?
REVIEW: 5 | Our whole house stood there for five months. Not one box was wet.
REVIEW: 4 | Clean and dry. The elevator is slow when it's the 1st of the month.
REVIEW: 5 | Card ran out, I got one text, paid, done. No lock on my door.
REVIEW: 2 | Stood at the gate for half an hour because nobody sent me the code.
KNOW: What size do I need? | One room is a five by ten, $125. A two-bedroom apartment is a ten by ten, $215.
KNOW: Can I come at night? | The gate opens from 6 in the morning until 10 at night with your code.
KNOW: What if I pay late? | Five days are free. Then it's $20 more, and the code stops until it's paid.
KNOW: How do I move out? | Tell us ten days before, sweep it, take the lock off. Empty by the 1st.
KNOW: What can't I put in? | No food, no gas cans, nothing that lives. Everything else for $69 a month and up.
GAP: Can I plug in a freezer?
GAP: Can a moving company go in without me?
RULE: Tomorrow counts | 1 day before Day that counts | Hi {first}, tomorrow is the day for your unit. Moving in? Bring your license. Moving out? Please sweep it.
RULE: Signed, what now | moves to Signed | Hi {first}, it's yours! Bring a lock, or take ours for $18. You get the gate code before you come.
RULE: Did you like it | moves to Came to look | Hi {first}, thank you for coming by. I can hold that unit for three days without money.
TEAM: Desk | in
TEAM: Yard and gate | in
TEAM: Bills and cards | in
STATUS: One ground floor unit is free. You drive right up to the door. $345.
STATUS: How much goes into a five by ten? One bedroom, a sukkah and a drum set. We counted.
STATUS: Moving out on the 1st? Come a day before. The elevator is all yours.
FORM: What do you want to store? | A few boxes; One room; A whole apartment; Things from my store; I'm not sure
SNIPPET: Which size | Hi {first}, send me two pictures of what you have, and I tell you the size. Most people think too big.
SNIPPET: How the gate works | Type the last four of your phone number, then the star. If it blinks red, write here.
FIRM: Contractor | Tools and ladders, ground floor
FIRM: Store | Stock for the holidays
NEWS: Closets are free | Hi {first}, three small closets are free again, $69 a month. They're gone before Pesach every year. Do you want one?
NEWS: Bring a neighbor | Hi {first}, if somebody you know takes a unit, you get half a month free. Just write us the name.
CAREFUL: Kleegr doesn't open the gate and doesn't see what's inside a unit. It keeps who has which one, who paid, and who got which text.
HEARS: self storage, storage units, storage unit, storage facility, rent storage, rent out storage, mini storage, storage rental, storage place | storage, units
`;
