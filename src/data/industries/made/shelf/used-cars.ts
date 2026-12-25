export default `
KIND: order
TRADE: Used cars | Buys used cars, gets them through inspection and sells them from the lot
NAME: Second Gear Autos
WORK: Sale | Sales
STEP: Asked about one; Test drive; Price is out; Deposit is in; Getting it ready; Drove off; Bought somewhere else
WAITS: Price is out | Deposit is in
PRICE: Deposit to hold a car | 500 | 15 | Comes off the price
PRICE: Warranty, twelve months | 895 | 20 | Engine and gearbox
PRICE: Plates and papers | 175 | 30
PRICE: Cargo van for a company | 21900 | 60 | Shelves are in already
PRICE: Family minivan | 17900 | 60 | Inspected, two keys, new tires
EXTRA: Second key | 240
EXTRA: Winter mats | 85
QUIET: a blue SUV, 41,000 miles | 19400 | 13 | Hi {first}, the blue SUV is still on the lot. Do you want it? | I was measuring car seats. Three fit in the back! So yes, it's mine. | They were measuring if three car seats fit.
OWES: the second half of a delivery van | 4200 | 16 | Just paid it. Sorry, I live in that van now!
CLAIM: the warranty | 895 | I never asked for a warranty. Take it off, please. | Twelve months warranty on engine and gearbox, $895, paid within 30 days. | Oh, I did sign that. So the noise is covered?
CALL: The white minivan in your pictures, is it still there? Can I drive it today? | A minivan to try out
LIST: Sold cars | Car
COLUMN: Pick up | date
COLUMN: What's missing | text
COLUMN: Pays with | choice | Bank loan/Check/Cash
COLUMN: Price | money
STANDS: Waits for the title/In our shop/Plates and papers/Ready on the lot/Drove off
ROW: Gray sedan with low miles | 0 | Plates | Check | 12400 | Plates and papers
ROW: White minivan with new tires | -2 | Title from the auction | Bank loan | 17900 | Waits for the title
ROW: Black SUV with three rows | 1 | Inspection sticker | Bank loan | 23500 | In our shop
ROW: Small red two-door | 3 | Front brakes | Cash | 7900 | In our shop
ROW: Cargo van with shelves | 2 | Company papers | Bank loan | 21900 | Plates and papers
ROW: Station wagon from one owner | 0 | Nothing | Check | 5800 | Ready on the lot
ROW: Blue hatchback with a sunroof | 5 | Title from another state | Check | 9600 | Waits for the title
ROW: Pickup truck with a plow | 4 | Light on the plow | Bank loan | 26400 | In our shop
ROW: Beige sedan | -3 | Nothing | Cash | 6900 | Drove off
ACT: Waits for the title | The title came | In our shop | Hi {first}, the title for your {what} came in. Now it goes through inspection. | Good, I was already nervous
ACT: In our shop | Passed inspection | Plates and papers | Hi {first}, your {what} passed inspection. Send me your insurance card, and I do the plates. | Here it is, both sides
ACT: Plates and papers | It's ready | Ready on the lot | Hi {first}, your {what} has its plates and is washed. Both keys are at the desk. | I'm two minutes away!
ACT: Ready on the lot | Drove off | Drove off | Hi {first}, enjoy the {what}! If a light ever comes on, write here first. | Only the seat heater is on. I love it
MESS: Is my car ready? My ride drops me off there in ten minutes | 1 | You run out to the lot and look for the key.
PAPER: Deposit slip | $500 holds the car for five days and comes off the price. If the bank says no, you get it back. After five days the car goes back on the lot.
HELLO: Did you see a car on our lot, or are you looking for one?
ASKS: Hi, is the black SUV still there? What's your last price?
JOB: a minivan under fifteen thousand | 14900 | 1
JOB: a first car, not red | 8900 | 1
JOB: a pickup before the snow | 24800 | 1
JOB: a hatchback, test drive | 9600 | 2
JOB: an SUV they both want to drive | 22800 | 2
JOB: a sedan, their mechanic looks first | 11700 | 3
JOB: two vans for a caterer | 39800 | 3
JOB: a wagon with a deposit on it | 5800 | 4
JOB: a minivan, second key is coming | 16900 | 5
JOB: a small car, paid in cash | 7900 | 6
JOB: a car for two thousand dollars | 2000 | 7
VISIT: Test drive, white minivan
VISIT: Pick up the sedan
VISIT: Their mechanic comes to look
VISIT: Trade-in, look at the old one
VISIT: Sign and take the keys
VISIT: Test drive, two SUVs
VISIT: Vans for a caterer
CALENDAR: Test drives
CALENDAR: Pick up
CALENDAR: Auction days
CHAT: whatsapp | What's the last price on the minivan? | $17,900, with new tires and two keys. Did you drive it yet? | Not yet. Can I come at 4?
CHAT: sms | How many owners did the gray one have? | One, a teacher. 38,000 miles, all the service papers are in it | Then please don't sell it before I come
CHAT: whatsapp | Would you take my old car too? | Sure, bring it with you. We look at it in ten minutes | It has no back bumper, just so you know
CHAT: email | Can my mechanic look at the SUV before I put money down? | Of course. $500 holds it for five days. If it's a no, you get it back | Good, we're coming tomorrow
CHAT: webchat | Do you have anything with sliding doors under 12,000?
CHAT: sms | A yellow light came on. It looks like a teapot
CHAT: facebook | Is this one still for sale or does it only look like that?
TICKET: Only one key | You said two keys. I have one, and my daughter has the car.
TICKET: Plates are late | The paper in my window runs out next week. Where are my plates?
TICKET: Wind noise from the door | It drives great, but the back door whistles on the highway.
TASK: Call the auction about the title
TASK: Second key for the minivan
TASK: Jump the cars in the last row
TASK: New pictures, without snow on them
TASK: Take the sold ones off the website
TASK: Battery for the hatchback
TASK: Move the pickup to the front
PROJECT: Every car with twenty pictures | Then they don't come only to see if there's a third row.
PROJECT: Fence and lights for the back row | So the last row sells too.
REVIEW: 5 | They told me about the dent before I saw it. That's why I bought there.
REVIEW: 5 | My mechanic looked for an hour and found nothing. I think it hurt a little.
REVIEW: 4 | Good car. The second key came a week later, but it came.
REVIEW: 5 | Two years, 30,000 miles, one oil light. Our second car is from here too.
REVIEW: 2 | Drove an hour for a car that was sold in the morning.
KNOW: Can you hold a car for me? | Yes, $500 holds it for five days, and it comes off the price.
KNOW: Can my mechanic look at it? | Yes, on the lot or in their own shop, up to two hours.
KNOW: Do you take my old car? | Yes. Bring the title and both keys, we say a price in ten minutes.
KNOW: How long until I can drive it home? | About four days. Inspection, plates and a wash. A loan takes one day more.
KNOW: Is there a warranty? | Twelve months on engine and gearbox, $895.
GAP: Can you ship a car to Florida?
GAP: Can I pay half by check and half by card?
RULE: Bring it with you | 1 day before Pick up | Hi {first}, tomorrow you get your car! Bring your license, the insurance card and the bank check.
RULE: The car is yours | moves to Deposit is in | Hi {first}, your deposit is in, and the car is off the lot. Nobody else gets it.
RULE: First oil change | moves to Drove off | Hi {first}, enjoy it! After 5,000 miles it wants fresh oil. Write here, and we find you a time.
TEAM: Desk and papers | in
TEAM: Lot, test drives | in
TEAM: Gets cars ready | in
STATUS: New on the lot: minivan, one owner, no crumbs. I looked under every seat.
STATUS: Pickup with a plow, $26,400. It snows whether you have one or not.
STATUS: Which one would you take, the blue one or the gray one? Same price.
FORM: What are you looking for? | Minivan; SUV; Small car; Van for work; I want to sell mine
SNIPPET: Before you come | Hi {first}, bring your license, and the child seats too if you have some. Then we see right away if they fit.
SNIPPET: Last price | The price on the window is the price. New tires, the inspection and two keys are in it.
FIRM: Caterer | Two vans, one with cooling
FIRM: Painting company | Used cargo vans, two a year
NEWS: Trade it in | Hi {first}, we need clean used minivans this month. If yours is ten years old or less, send a picture and get a price today.
NEWS: Before the snow | Hi {first}, two cars with four-wheel drive came in, from $14,900. Want to drive one before the snow does?
CAREFUL: Kleegr doesn't know what's wrong with a car and doesn't look up its history. It keeps which car is whose, what's missing, and what was signed.
HEARS: used cars, used car, sell cars, selling cars, car dealer, car dealership, used car lot, preowned cars, buy and sell cars | car lot, test drive
`;
