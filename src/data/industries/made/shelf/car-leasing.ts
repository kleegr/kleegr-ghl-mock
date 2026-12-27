export default `
KIND: broker
TRADE: Car leasing | Finds people the right lease and brings the car to the door with plates on it
NAME: Zero Down Auto
WORK: Lease | Leases
STEP: Wants a car; Sent two options; Price is out; At the bank; Car is coming; Delivered; Dealer got them
WAITS: Price is out | At the bank
PRICE: Eight-seat minivan | 539 | 30 | A month, 15,000 miles a year
PRICE: Small SUV | 389 | 30 | A month, 10,000 miles a year
PRICE: Sedan | 329 | 30 | A month, 10,000 miles a year
PRICE: Company cars | 479 | 45 | A month for each, three cars or more
PRICE: Somebody takes over your lease | 450 | 30 | When you want out before the end
EXTRA: Rubber mats, three rows | 140
EXTRA: Lost second key | 320
QUIET: an eight-seat minivan, by the month | 539 | 21 | Hi {first}, your lease ends soon. Should I order the minivan? | Yes, order it! We couldn't find the second key to the old one. | They were looking for the second key.
OWES: plates and delivery for two cars | 780 | 17 | Just paid it. The check was in the old car, and that went back!
CLAIM: the money at delivery | 1434 | You told me zero down! So what is this $1,434? | Zero down. First month, bank fee and plates come at delivery, $1,434. | I see. Zero down, and then $1,434 down. Fine, I'm paying.
CALL: My lease ends in April. What can I get for around four hundred? | A lease that ends
LIST: Cars on order | Car
COLUMN: Delivery | date
COLUMN: Still missing | text
COLUMN: Miles a year | choice | 10,000/12,000/15,000
COLUMN: A month | money
STANDS: At the bank/Waits for the car/Plates and insurance/Ready to deliver/Delivered
ROW: Black SUV with three rows | -1 | Pay stub for the bank | 12,000 | 589 | At the bank
ROW: White minivan with eight seats | 1 | Second key of the old one | 15,000 | 539 | Waits for the car
ROW: Gray sedan with heated seats | 0 | Insurance card | 10,000 | 329 | Plates and insurance
ROW: Small blue SUV | 2 | Insurance card | 10,000 | 389 | Plates and insurance
ROW: Electric car in white | 5 | A plug in the garage | 10,000 | 299 | Waits for the car
ROW: Silver minivan with a roof rack | 0 | Nothing | 15,000 | 524 | Ready to deliver
ROW: Red hatchback for a student | 6 | A parent who signs too | 12,000 | 279 | At the bank
ROW: Cargo van with shelves | 8 | Company papers | 15,000 | 545 | At the bank
ROW: Dark gray SUV | -3 | Nothing | 10,000 | 419 | Delivered
ACT: At the bank | Bank said yes | Waits for the car | Hi {first}, the bank said yes. Your {what} is on order, {price} a month. | Wow, that was fast
ACT: Waits for the car | The car is here | Plates and insurance | Hi {first}, your {what} is here! Send me your insurance card, and I do the plates. | Sending it now! Where do I sign?
ACT: Plates and insurance | Plates are on | Ready to deliver | Hi {first}, the plates are on your {what}. Please empty the old car, also under the seats. | We found eleven pacifiers
ACT: Ready to deliver | Delivered | Delivered | Hi {first}, enjoy the {what}! Half a year before it ends, I write you. | It smells so new!
MESS: Is my car here already? The old one goes back tomorrow! | 2 | You call the dealer, and you're listening to hold music.
PAPER: Lease order | Zero down. First month, bank fee and plates are paid at delivery. Every mile over the limit costs 25 cents. The old car goes back with both keys.
HELLO: Does your lease end soon, or is it a new car?
ASKS: Hi, eight seats for under 500 a month, is there such a thing?
JOB: a minivan for four car seats | 539 | 1
JOB: a lease that ends in April | 389 | 1
JOB: something under three hundred | 299 | 1
JOB: a first car, a parent signs | 279 | 2
JOB: an SUV, black or nothing | 589 | 2
JOB: two cars in one family | 868 | 3
JOB: a sedan with 15,000 miles | 354 | 3
JOB: the same minivan again | 524 | 4
JOB: a hybrid for a long drive | 365 | 5
JOB: a small SUV in dark blue | 389 | 6
JOB: a luxury car for sedan money | 429 | 7
VISIT: Deliver the minivan
VISIT: Take the old car back
VISIT: Sign at the kitchen table
VISIT: Look at the colors
VISIT: Check scratches before the return
VISIT: Four cars for an office
VISIT: Hand over keys and plates
CALENDAR: Deliveries
CALENDAR: Lease returns
CALENDAR: Talk and sign
CHAT: whatsapp | What do you have with eight seats under 550? | Two minivans. White is $539, silver is $524, both 15,000 miles | Silver. What do you need from me?
CHAT: sms | My lease ends in March. When do we start? | Now. A car in the right color takes about six weeks | Ok, same car, and this time not white
CHAT: whatsapp | Can I give it back with a scratch on the door? | Smaller than a credit card is fine. Send me a picture | It's a very long credit card
CHAT: email | We need four cars for our salespeople. What would that be a month? | $1,916 for all four, zero down. I'll send it in writing | Good, two of them in black please
CHAT: webchat | Is the $299 one really zero down?
CHAT: sms | My insurance wants the long number of the car. Where do I find it?
CHAT: instagram | Do you get this one in dark green?
TICKET: Plates aren't here | The paper in the window runs out next week, and the real plates still didn't come.
TICKET: Bill for the old car | I gave the old car back, and now the bank wants $395. What is that?
TICKET: Only one key | The new car came with one key. You said two.
TASK: Call the bank about the black SUV
TASK: Ask three dealers for a silver one
TASK: Get insurance cards for tomorrow's deliveries
TASK: Look who has a lease ending soon
TASK: New bank prices, change the list
TASK: Send a driver for the sedan
TASK: Take pictures before the return
PROJECT: Every lease end on the calendar | So nobody calls three days before the car has to go back.
PROJECT: Second delivery driver | The last week of the month everybody wants the car on the same day.
REVIEW: 5 | The minivan stood in my driveway with plates on it. I signed on the hood.
REVIEW: 5 | They wrote me half a year before my lease ended. I had no idea.
REVIEW: 4 | Wanted blue, got gray. But forty dollars a month less than the dealer.
REVIEW: 5 | Four cars in our family, all from here. I never sat in a showroom.
REVIEW: 2 | Good price, but I only heard about the bank fee at the door.
KNOW: What does zero down mean? | Nothing toward the price. The first month, the bank fee and the plates still come at delivery.
KNOW: How many miles do I get? | 10,000 a year. With 15,000 it's about $25 a month more.
KNOW: What do you need from me? | License, insurance card and your last pay stub. The bank mostly answers in a day.
KNOW: Can I get out before the end? | Somebody can take over your lease. That's $450 and takes about three weeks.
KNOW: What if I drive too many miles? | Every mile over costs 25 cents when the car goes back.
GAP: Can I drive a leased car to Canada?
GAP: Can two people be on one lease?
RULE: Bring the card and the keys | 1 day before Delivery | Hi {first}, your car comes tomorrow. Did you call the insurance? And are both old keys there?
RULE: It goes to the bank | moves to At the bank | Hi {first}, it's at the bank now. Please send your license and a pay stub, then it goes fast.
RULE: Tell me the miles | moves to Delivered | Hi {first}, enjoy it! Once a year send me your miles, so there's no surprise at the end.
TEAM: Office | in
TEAM: Banks and plates | in
TEAM: Delivers the cars | out
STATUS: Eight seats, zero down, $539 a month. The price is good until the end of the month.
STATUS: Does your lease end before the summer? Write me the month. I do the rest.
STATUS: Third minivan this week on the same block. They know each other now.
FORM: What should it be? | Eight-seat minivan; SUV; Sedan; Electric; I don't know yet
SNIPPET: What I need from you | Hi {first}, please send your license, your insurance card and your last pay stub. A picture of each is enough.
SNIPPET: Before you give it back | Hi {first}, both keys, both mats, and take the toll tag off the window. People forget the toll tag.
FIRM: Sales office | Four cars, new every three years
FIRM: Home care agency | Small cars for their aides
NEWS: Your lease ends | Hi {first}, your lease ends in about six months. New ones take weeks to come. Same car again, or something else?
NEWS: Last days of the month | Hi {first}, on the first the banks change their prices. Until then the eight-seater is $539. Want one?
CAREFUL: Kleegr doesn't know what the bank says or what stands at a dealer. It keeps who wants which car, when each lease ends, and what was signed.
HEARS: car leasing, car lease, car leases, lease cars, leasing cars, auto leasing, lease broker, leasing broker, car broker, leasing company | leasing, leases, zero down
`;
