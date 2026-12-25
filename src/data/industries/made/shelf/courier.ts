export default `
KIND: rides
TRADE: Same-day courier | Picks up envelopes and boxes and brings them across the city the same day
NAME: Doorbell Couriers
WORK: Delivery | Deliveries
STEP: Called or wrote; Size and address; Price is out; Booked; With the driver; Signed and paid; Mailed it
WAITS: Price is out | Booked
PRICE: Envelope, same day | 36 | 45 | Until 5 o'clock
PRICE: Box, same day | 58 | 60 | Up to 40 pounds
PRICE: Rush, two hours | 95 | 90 | Straight there, no other stops
PRICE: Pick up every day | 680 | 30 | For stores and offices, a month
PRICE: Second trip | 18 | 30 | When nobody opened
EXTRA: Signature on paper | 8
EXTRA: Two copies there, one back | 22
QUIET: a pick up every day at four | 680 | 17 | Hi {first}, should the driver start coming at four? | My son did it on his bike. Then came the snow. Yes, please come! | They had a son who did it on his bike.
OWES: fifteen envelopes for an office | 540 | 25 | Just paid it. The check was in the one envelope I forgot to give you!
CLAIM: the second trip | 18 | Why do I pay twice for one envelope? | If nobody opens the door, the second trip is $18. | That's on me. I forgot to tell them you're coming.
CALL: Hi, I have papers that have to be signed in Manhattan by three. Can you still make that? | Papers by three o'clock
LIST: Deliveries | Delivery
COLUMN: Has to be there | date
COLUMN: Where to | text
COLUMN: Size | choice | Envelope/Box/Big box
COLUMN: Price | money
STANDS: To pick up/With the driver/Nobody home/Handed over/Slip sent
ROW: Passport for a flight | 0 | Only into the right hands | Envelope | 95 | With the driver
ROW: Box of wedding invitations | -1 | The bell doesn't work | Box | 58 | Nobody home
ROW: Papers to sign, three copies | 0 | Fifth floor, one copy comes back | Envelope | 58 | To pick up
ROW: Keys to an apartment | 0 | Doorman takes it | Envelope | 36 | With the driver
ROW: Two suits for a wedding | 1 | Hang them, don't fold them | Big box | 74 | To pick up
ROW: Cake samples for a hall | 0 | Kitchen door, keep it flat | Box | 95 | Handed over
ROW: Court papers, before noon | 1 | Window 4, needs a stamp | Envelope | 95 | To pick up
ROW: Curtain fabric, one roll | 2 | Freight entrance until 4 | Big box | 82 | To pick up
ROW: Payroll checks | -2 | Front desk | Envelope | 36 | Slip sent
ACT: To pick up | Picked up | With the driver | Hi {first}, {what}: the driver has it. You get a text the minute somebody signs. | Good, I'm watching my phone
ACT: With the driver | Handed over | Handed over | Hi {first}, {what}: handed over and signed for, two minutes ago. The slip comes next. | I can breathe again! Thank you
ACT: With the driver | Nobody opens | Nobody home | Hi {first}, {what}: the driver rang three times. Is there another bell, or a neighbor? | Try the side door, they're in the basement
ACT: Nobody home | Try again | With the driver | Hi {first}, {what}: we're going there again today. Please tell them to listen for the bell. | I called. Now somebody's sitting by the window
ACT: Handed over | Send the slip | Slip sent | Hi {first}, {what}: here's the slip, with the name and the time. It's {price}. | That's all I needed
MESS: Did the passport get there? The flight leaves in six hours! | 1 | You call the driver, who's looking for a parking spot.
PAPER: Pick up order | We ring twice and wait five minutes. If nobody opens the door, the second trip is $18. Anything worth more than $500, tell us before we take it.
HELLO: Is something on the way already, or should we pick up?
ASKS: Hi, can you bring a cake to Queens without it falling over?
JOB: an envelope to Brooklyn, today | 36 | 1
JOB: twelve gift baskets, twelve doors | 432 | 1
JOB: a dress that's needed by two | 95 | 1
JOB: a pick up every day at noon | 680 | 2
JOB: a box to three stores | 116 | 2
JOB: papers there and back | 58 | 3
JOB: samples for forty customers | 1290 | 3
JOB: a phone somebody forgot | 58 | 4
JOB: keys, only to the doorman | 36 | 5
JOB: one set of plans, rolled up | 58 | 6
JOB: a letter that can wait a week | 36 | 7
VISIT: Pick up fifteen envelopes
VISIT: Signature on three copies
VISIT: Rush to Manhattan
VISIT: Store pick up at four
VISIT: Suits, bring the rack
VISIT: Doorman building, two boxes
VISIT: Second trip, side door
CALENDAR: Pick up
CALENDAR: Daily customers
CALENDAR: Office
CHAT: sms | Who signed for it? They say they didn't get anything | The front desk, 11:42, here's the slip | Found it. It's under the front desk
CHAT: whatsapp | Can you pick up at 3 and be in Brooklyn by 4? | Yes, as a rush, $95, straight there | Go. It's a blue envelope
CHAT: whatsapp | The driver is here, but we're not done packing. Five minutes? | Ten are free. After that it's $15 | We're taping as fast as we can
CHAT: email | Can we get one bill a month for all the envelopes? | Yes, on the 1st, every envelope with its slip next to it | Then please add the store too
CHAT: webchat | How big can a box be? It's a lamp
CHAT: sms | I gave the driver the wrong envelope. The right one is still on my desk
CHAT: whatsapp | Do you go up to the fifth floor or only to the lobby?
TICKET: Box came upside down | It said "this side up" on all four sides. Guess how it came.
TICKET: Left with a neighbor | You left it with a neighbor I never talk to. Now I have to go there.
TICKET: Wrong floor on the slip | The slip says second floor. We're on the third. Please fix it for our papers.
TASK: Call the invitations back to the van
TASK: Get the side door code
TASK: Bills for the everyday customers
TASK: Two parking tickets, look at them
TASK: Send the missing slips from yesterday
TASK: Order padded envelopes
TASK: Rack for suits in van two
PROJECT: A list of every side door | Bells that don't work, doormen, codes, and where one can park.
PROJECT: Second driver for Manhattan | Before three o'clock everybody wants the same hour.
REVIEW: 5 | My passport was in the wrong city. At six it was in my hand.
REVIEW: 5 | I get the name of who signed before I even ask.
REVIEW: 4 | Fast and friendly. The box had one tired corner.
REVIEW: 5 | Forty baskets before Purim, and nobody got the neighbor's.
REVIEW: 2 | It got there, but I called three times until somebody told me so.
KNOW: Until when can I still send today? | Until 2 o'clock for the same day. After that as a rush, $95.
KNOW: How do I know it got there? | You get a text and the signed slip, mostly within ten minutes.
KNOW: What if nobody's home? | We ring twice and wait five minutes. The second trip is $18.
KNOW: How heavy can it be? | Up to 40 pounds for $58. More than that, send us a picture first.
KNOW: Can you wait and bring something back? | Yes, there and back is $58, and the first ten minutes of waiting are free.
GAP: Do you deliver on Sunday?
GAP: Can you bring a painting without a box?
RULE: Listen for the bell | 1 day before Has to be there | Hi {first}, your delivery is planned for tomorrow. Who opens the door, and is there a second bell?
RULE: We're coming to get it | moves to Booked | Hi {first}, the driver is booked. Please close it well and write a name and a phone number on it.
RULE: One more today | moves to Signed and paid | Hi {first}, thank you! If you have something every day, one pick up a day is cheaper than calling each time.
TEAM: Dispatch | in
TEAM: Driver, city | out
TEAM: Driver, Brooklyn | out
STATUS: Today: one passport, two suits, eleven envelopes and a cake. The cake is still standing.
STATUS: Van goes to Lakewood at noon. Is something of yours going there?
STATUS: Purim baskets: send me the list, not the baskets. I tell you how many vans.
FORM: What has to go? | An envelope; A box; Something that breaks; A lot of stops; Something every day
SNIPPET: What I need | Hi {first}, please send me both addresses, the floor, a phone number there, and until when it has to arrive.
SNIPPET: Where's my envelope | You get two texts from us: one when the driver has it, one with the name of who signed.
FIRM: Law office | Papers to sign, there and back
FIRM: Bridal store | Dresses to the seamstress and back
NEWS: Purim baskets | Hi {first}, are you sending baskets this Purim? Send the list early. In the last two days every van is full.
NEWS: Every day at four | Hi {first}, you sent nine things this month. With a pick up every day you'd pay less. Should I show you?
CAREFUL: Kleegr doesn't see where the driver is and can't hold a signature pad. It keeps what goes where, who has it, and who was told.
HEARS: courier, couriers, courier service, messenger service, same day delivery, same day deliveries, deliver envelopes, deliver packages, delivery service, deliver parcels | messenger, deliveries, envelopes
`;
