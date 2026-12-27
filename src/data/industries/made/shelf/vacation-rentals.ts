export default `
KIND: rent
TRADE: Vacation rentals | Rents out houses and bungalows upstate, by the week or for a Shabbos
NAME: Two Porches Upstate
WORK: Stay | Stays
STEP: Asked for a date; Sent three houses; Price is out; Deposit is in; They're there; Left it clean, paid; Went to a hotel
WAITS: Price is out | Deposit is in
PRICE: House with a pool, a week | 3400 | 0 | Six bedrooms, two ovens
PRICE: Bungalow, the whole summer | 9500 | 0 | Eight weeks, a porch, a swing set
PRICE: House, Thursday to Sunday | 1650 | 0 | Up to 14 beds
PRICE: A retreat for a company | 6800 | 60 | Two houses side by side, 40 beds
PRICE: Look after your house, a month | 380 | 60 | For owners. We rent it out and clean it
EXTRA: Folding bed with linen | 25
EXTRA: Late leaving, until 6 | 150
QUIET: a big house for a family week | 3400 | 15 | Hi {first}, the house by the lake is still free that week. Should I hold it? | My sister finally asked her boss. She's off! Yes, hold it. | They were waiting for a sister to get off.
OWES: a retreat with two houses | 6800 | 21 | Just paid it. Everybody came home happy and nobody sent me the bill!
CLAIM: 26 people in a house for 14 | 900 | A cleaning fee of $900? We swept before we left! | Every person over 14 is $75, for beds, water and cleaning. | The cousins came too, it's true. Ok, I pay it.
CALL: Do you have a big house for next week, with a pool? We're four families. | A house for four families
LIST: Houses this week | House
COLUMN: They come | date
COLUMN: Beds | number
COLUMN: Who cleans | choice | Morning team/Afternoon team/Nobody yet
COLUMN: Price | money
STANDS: Free/Held for somebody/Being cleaned/Guests are in/Left, all good
ROW: The one by the lake | 0 | 16 | Morning team | 3400 | Being cleaned
ROW: The yellow one with two ovens | 1 | 14 | Nobody yet | 1650 | Held for somebody
ROW: The big porch | -2 | 12 | Afternoon team | 2900 | Guests are in
ROW: The one at the end of the road | 0 | 10 | Afternoon team | 1450 | Being cleaned
ROW: Bungalow 14 | 3 | 7 | Morning team | 1150 | Held for somebody
ROW: The one with the pool table | 5 | 18 | Nobody yet | 3800 | Free
ROW: The small one by the creek | 2 | 6 | Nobody yet | 890 | Free
ROW: Bungalow 9 | -4 | 8 | Morning team | 1150 | Guests are in
ROW: The red barn | -6 | 22 | Afternoon team | 4200 | Left, all good
ACT: Free | Hold it for them | Held for somebody | Hi {first}, I'm holding {what} for you until tomorrow night, {price}. The deposit is half. | Sending it tonight. The kids are packing already
ACT: Held for somebody | Send the cleaners | Being cleaned | Hi {first}, the cleaners are at {what}. I send you the door code when they're done. | Is there a blech in the kitchen?
ACT: Being cleaned | Ready, code is out | Guests are in | Hi {first}, {what} is ready. The code for the door is in the next message. Enjoy! | We're twenty minutes away, perfect!
ACT: Guests are in | They left, looks good | Left, all good | Hi {first}, I walked through {what}. Everything's fine, your deposit goes back tomorrow. | We forgot one shoe under a bed!
MESS: We're standing at the door with nine kids and the code doesn't work! | 3 | You're in the car, and it's the old code.
PAPER: Rental agreement | Half when you book, the rest a week before. Up to 14 people, every person more is $75. You leave by 11, and the deposit comes back in three days.
HELLO: Which dates, and how many beds do you need?
ASKS: Hi, do you have something for a big family that isn't too far?
JOB: a house for a week in July | 3400 | 1
JOB: a place for three nights | 1650 | 1
JOB: beds for thirty people | 4200 | 1
JOB: a bungalow for the summer | 9500 | 2
JOB: a quiet house for two | 890 | 2
JOB: a retreat for an office | 6800 | 3
JOB: a house near a camp | 2900 | 3
JOB: a week with grandparents | 2600 | 4
JOB: two houses next to each other | 5800 | 5
JOB: an owner who wants it looked after | 380 | 6
JOB: a house right on the water | 5200 | 7
VISIT: Show the house by the lake
VISIT: Hand over the keys
VISIT: Walk through, they left
VISIT: Look at a new house
VISIT: Pool man comes
VISIT: Count beds and linen
VISIT: Meet the owner
CALENDAR: They come
CALENDAR: They leave
CALENDAR: Cleaning
CHAT: whatsapp | How far is it to the next store? | Six minutes. And there's a truck with bread twice a week | A bread truck! We're coming
CHAT: sms | The pool is cold | The heater needs a day. I turn it on from here now | The boys went in anyway
CHAT: email | We need two houses for our office, 40 people, two nights | $6,800 for both, they stand side by side. The dates are free | Send me the paper please
CHAT: whatsapp | Can we come at 11 and not at 3? | The cleaners are done at 1. I call you the minute they are | 1 is great
CHAT: sms | How does the second oven turn on?
CHAT: webchat | Do you take a dog?
CHAT: instagram | Is that porch still free in August?
TICKET: No hot water | First two showers were fine and then ice. We're eleven people.
TICKET: One bed is missing | You wrote 14 beds and we count 13. Somebody sleeps on the couch.
TICKET: Deposit didn't come back | We left on Sunday a week ago and I still don't see it.
TASK: New code for the lake house
TASK: Six folding beds to the barn
TASK: Who cleans the yellow one?
TASK: Give back three deposits
TASK: Light bulbs, bungalow 9
TASK: Take pictures of the new porch
TASK: Call the pool man
PROJECT: Six more houses | Owners who don't want to drive up every week and look.
PROJECT: Every house has its own page | Where the breaker is, how the oven works, when the garbage goes.
REVIEW: 5 | Four families, two ovens, one pool. Nobody fought. That says it all.
REVIEW: 5 | The code came, the lights were on, and there were cold drinks.
REVIEW: 4 | Beautiful place. One bed squeaks so much that we drew lots.
REVIEW: 5 | We forgot a teddy bear. It came by mail two days later.
REVIEW: 2 | Nice house, but the pool was green the first day.
KNOW: When can we come and leave? | From 3, and you leave by 11. Later leaving is $150, if nobody comes after you.
KNOW: How much do I pay now? | Half when you book, the rest a week before.
KNOW: Is there linen? | Sheets yes, for every bed. Towels you bring, or $6 a set.
KNOW: How many people can we be? | As many as there are beds. Every person more is $75.
KNOW: What if we have to cancel? | Until 21 days before, everything back. After that we keep half, unless we rent it again.
GAP: Can we make a barbecue on the porch?
GAP: Is there a place to learn close by?
RULE: Everything about the house | 3 days before They come | Hi {first}, three more days! Bring towels and a sweater, it's cold at night. The code comes when it's clean.
RULE: Held until tomorrow | moves to Price is out | Hi {first}, I'm holding it for you until tomorrow night. Half as a deposit, and it's yours.
RULE: What did you forget? | moves to Left it clean, paid | Hi {first}, thanks for leaving it so nice! Did you forget something? We look under every bed.
TEAM: Bookings and phone | in
TEAM: Cleaning teams | out
TEAM: Fixes things, pools | out
STATUS: This porch is free from Sunday. That's coffee you smell.
STATUS: Found under the beds this month: 14 socks, one flute, a teddy bear. He's already on his way home.
STATUS: July is full. August has three houses and one barn.
FORM: What are you looking for? | A week; Two or three nights; The whole summer; A retreat; I have a house to rent out
SNIPPET: The code | Hi {first}, the door code comes the minute the cleaners are out. Press it slowly, and then the lock sign.
SNIPPET: What to bring | Towels, a sweater, and something for mosquitoes. Pots, plates and linen are there.
FIRM: Office | A retreat every year, 40 beds
FIRM: House owner | We rent it out, clean it and fix it
NEWS: The summer list is open | Hi {first}, you were with us last summer. The list opens this week, and you choose first. Which house was it?
NEWS: A quiet week | Hi {first}, the week after the holidays is the quietest one up here, and it costs a third less. Four houses are free.
CAREFUL: Kleegr doesn't open doors and doesn't see who's in a house. It keeps which house is free, who paid the deposit, and what was promised.
HEARS: vacation rental, vacation rentals, vacation homes, bungalows, bungalow colony, bungalow, summer homes, summer houses, short term rentals, weekend rentals, vacation houses, rent houses upstate, villas, airbnb | upstate, summer
`;
