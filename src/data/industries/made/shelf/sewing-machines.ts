export default `
KIND: order
TRADE: Sewing machine repair | Fixes sewing machines, for homes and for shops that sew
NAME: Bobbin & Belt
WORK: Repair | Repairs
STEP: Brought in; Opened up; Price is out; Part ordered; Ready; Picked up; Not worth it
WAITS: Price is out | Part ordered
PRICE: Tune-up and cleaning | 85 | 45 | Oil, belt, new needle
PRICE: New motor | 190 | 60
PRICE: Timing and hook | 140 | 60 | When it skips stitches
PRICE: Shop machines, a visit | 260 | 120 | Up to four machines at your place
PRICE: Look at it | 25 | 20 | Comes off the repair
EXTRA: Box of needles | 12
EXTRA: New foot pedal | 48
QUIET: a serger with a broken timing | 240 | 19 | Hi {first}, your serger is still here. Should I order the part? | Oh! I thought you were waiting for the part. Yes, do it. | They thought you were waiting for a part.
OWES: two machines for a sewing shop | 370 | 24 | Just paid it. Sorry, it was under a pile of fabric!
CLAIM: storage after ninety days | 45 | Forty-five dollars for storage? Nobody told me that. | After 90 days a machine that isn't picked up costs $15 a month. | Ok, I signed that. I'm coming to get it.
CALL: My machine makes a loud noise and eats the fabric. Can I bring it today? | A machine that jams
LIST: Machines on the shelf | Machine
COLUMN: Promised for | date
COLUMN: What's wrong | text
COLUMN: Shelf | choice | A/B/Window
COLUMN: Price | money
STANDS: Waits for a look/Waits for a part/On the table/Ready/Picked up
ROW: Old green serger | -2 | Timing is off | B | 240 | Waits for a part
ROW: White machine, plastic case | 0 | Jams | A | 85 | On the table
ROW: Black one in the wood table | 1 | Belt is torn | Window | 95 | On the table
ROW: Small travel machine | 3 | Doesn't start | A | 60 | Waits for a look
ROW: Embroidery machine | 5 | Hoop doesn't move | B | 210 | Waits for a part
ROW: Shop machine, straight stitch | 2 | Leaks oil | A | 140 | Waits for a look
ROW: Pink machine for a girl | 0 | New needle and pedal | Window | 73 | Ready
ROW: Heavy one from the sixties | 7 | New motor | B | 190 | Waits for a part
ROW: Silver machine, six years old | -4 | Tune-up | A | 85 | Picked up
ACT: Waits for a look | I looked at it | Waits for a part | Hi {first}, we opened {what}. It's {price}, and the part takes about a week. Ok? | Yes, go ahead
ACT: Waits for a part | The part is here | On the table | Hi {first}, the part for {what} came in. It's on the table now. | Finally! Thank you
ACT: On the table | It's ready | Ready | Hi {first}, {what} is ready. It runs like new, {price}. We're open until 6. | Wonderful, I'm coming at 5!
ACT: Ready | Picked up | Picked up | Hi {first}, thank you! Sew a little with it, and write if something isn't right. | It's so quiet now!
MESS: Is my machine ready? I have a dress to finish tonight | 3 | You put down the screwdriver and look on three shelves.
PAPER: Repair slip | We look at it for $25, and that comes off the repair. A machine that isn't picked up in 90 days costs $15 a month.
HELLO: Is it a machine that's here already, or a new one?
ASKS: Hi, do you fix old machines from my grandmother? It weighs a ton
JOB: a machine that skips stitches | 140 | 1
JOB: a machine that doesn't start | 85 | 1
JOB: six machines for a school | 510 | 1
JOB: a new motor | 190 | 2
JOB: a serger that eats fabric | 140 | 2
JOB: an old one from the attic | 85 | 3
JOB: four shop machines, a visit | 260 | 3
JOB: a torn belt | 95 | 4
JOB: a new pedal | 73 | 5
JOB: a quilting machine | 210 | 6
JOB: a machine for forty dollars | 85 | 7
VISIT: Bring in two machines
VISIT: Pick up the serger
VISIT: Try the machine together
VISIT: Shop visit, four machines
VISIT: Look at an old one
VISIT: Embroidery machine, first look
VISIT: Pick up and learn to thread
CALENDAR: Bring it in
CALENDAR: Pick up
CALENDAR: Shop visits
CHAT: whatsapp | It makes a noise like a tractor | Bring it in, I listen to it for free | On my way
CHAT: sms | How much is it if it only needs a belt? | $95, and it's ready the same day | Great, I'll bring it tomorrow
CHAT: whatsapp | Is it worth fixing a machine from 1970? | Those are the best ones. $85 and it runs another 30 years | Then please do it
CHAT: email | We have six machines in the school that need service before the winter. What does it cost? | $85 each, and we do all six in one day | Please send it in writing
CHAT: webchat | Do you sell used machines too?
CHAT: sms | I got it home and the light doesn't go on
CHAT: instagram | Is that green one for sale?
TICKET: Still skips stitches | I got it back on Tuesday and it still skips. Can you look again?
TICKET: The case is broken | The handle of the case was fine when I brought it in.
TICKET: Wants the old part back | Can I have the old motor? My husband wants to see it.
TASK: Order belts, we have two left
TASK: Try out the green serger
TASK: Call the parts supplier about the motor
TASK: Clean the window machines
TASK: Write tags for shelf B
TASK: Price for the school in writing
TASK: Throw out what nobody picked up
PROJECT: Second work table | So two people can fix at the same time.
PROJECT: Sell the old machines | Twelve machines nobody picked up, fixed and cleaned.
REVIEW: 5 | My mother's machine was dead for ten years. It sews again.
REVIEW: 5 | They told me what it costs before they opened it.
REVIEW: 4 | Took a day longer, but they wrote me before I called.
REVIEW: 5 | We have nine machines in the shop. Nobody else gets them quiet.
REVIEW: 2 | Good work, but I stood there and nobody knew which shelf it was on.
KNOW: How long does a repair take? | Most take four days. If a part has to come, about two weeks.
KNOW: How much is it to look at it? | $25, and that comes off the repair.
KNOW: Do you come to us? | For shops yes, $260 for up to four machines.
KNOW: Do you fix sergers? | Yes. Most need the timing set, that's $140.
KNOW: What if it's not worth it? | Then we tell you, and you pay only the $25.
GAP: Do you rent out machines?
GAP: Can you teach my daughter to sew on it?
RULE: Come and get it | 3 days after Promised for | Hi {first}, your machine is ready and waits for you. When do you come?
RULE: The part is ordered | moves to Part ordered | Hi {first}, the part is ordered. You hear from us the minute it's here.
RULE: Time for oil | moves to Picked up | Hi {first}, once a year it needs oil and a new needle. Write here when it's time.
TEAM: Counter | in
TEAM: Repair table | in
TEAM: Shop visits | out
STATUS: On the table today: a machine from 1950. Listen how quiet it runs.
STATUS: Before you throw it out, send us a picture. Most of them need a belt.
STATUS: Three machines nobody picked up, fixed and cleaned. $120 each.
FORM: What's wrong with it? | It skips; It jams; Makes noise; Doesn't start; Something else
SNIPPET: How to bring it | Hi {first}, please bring the pedal and the cable too. We need both to try it.
SNIPPET: Worth it or not | An old metal machine is nearly always worth it. A plastic one under $100 mostly isn't.
FIRM: Sewing shop | Six machines, looked after every month
FIRM: School | Machines for the sewing class
NEWS: Before Pesach | Hi {first}, everybody sews before Pesach. Bring your machine now, and it's back in four days.
NEWS: Once a year | Hi {first}, it's a year since we had your machine. Oil, belt and needle, $85?
CAREFUL: Kleegr doesn't know what's broken inside. It keeps which machine is whose, and who heard what.
HEARS: sewing machine, sewing machines, serger, sergers | machines for sewing
`;
