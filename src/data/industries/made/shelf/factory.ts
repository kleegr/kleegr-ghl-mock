export default `
KIND: order
TRADE: Factory | Makes it, and delivers it to stores and companies
NAME: Your Company
WORK: Order | Orders
STEP: Asked; Drawing came in; Price is out; Sample is approved; Made and packed; Delivered; Had it made somewhere else
WAITS: Price is out | Sample is approved
PRICE: Item 1042, a hundred | 480 | 30
PRICE: Item 1057, a hundred | 850 | 45
PRICE: Item 1063, made to size | 1200 | 60 | Out of your drawing
PRICE: A sample | 95 | 30 | Comes off the first order
PRICE: Set up the machine | 180 | 45 | Once for every new item
EXTRA: Your name on the box | 60
EXTRA: Ready in a week | 150
QUIET: five hundred of item 1042 | 2400 | 15 | Hi {first}, the sample is here and the machine is free next week. Should we start on the five hundred? | My partner had to see the sample first. He likes it. Yes, start! | The partner had to see the sample first.
OWES: the order from last month | 1360 | 23 | Just paid it. It went to the wrong mailbox, sorry!
CLAIM: setting up the machine | 180 | What did you set up? You make this every day! | Every new item needs its own set up, $180, once. | Once and never again. Ok, that's fair.
CALL: Hi, how fast can you make three hundred of them? We ran out. | Three hundred, fast
LIST: Orders in work | Order
COLUMN: Promised for | date
COLUMN: Good to know | text
COLUMN: Pieces | number
COLUMN: Price | money
STANDS: Waits for material/Sample is made/On the machine/Packed/Delivered
ROW: Item 1042 | 0 | Same as last time | 900 | 4320 | On the machine
ROW: Item 1057 | -1 | The thick one | 360 | 3060 | On the machine
ROW: Item 1063, made to size | 3 | Two inches longer | 40 | 1200 | Waits for material
ROW: Item 1088 | 2 | In gray | 240 | 1290 | Sample is made
ROW: Item 1105 | 5 | With their own label | 300 | 1350 | On the machine
ROW: Item 1120 | 4 | Rounded corners | 120 | 1228 | Sample is made
ROW: Item 1042, small order | 0 | Pick up by hand | 50 | 240 | Packed
ROW: Item 1131 | 8 | First time | 650 | 2910 | Waits for material
ROW: Item 1057, for a chain | -4 | Three addresses | 150 | 1275 | Delivered
ACT: Waits for material | Material is here | Sample is made | Hi {first}, the material is here. Here's a picture of the sample for your {what}. Is it right? | Yes, exactly like that
ACT: Sample is made | They like it | On the machine | Hi {first}, thank you! Your {what}: on the machine, all like the sample. | Good. We need them by the end of the week
ACT: On the machine | They're packed | Packed | Hi {first}, your {what}: done and packed, {price}. Should we deliver, or do you pick up? | Please deliver, back door
ACT: Packed | Delivered | Delivered | Hi {first}, thank you! Please count them with the driver. | Count was right
MESS: Are my nine hundred done? My truck stands outside | 1 | You stop the machine and count boxes out loud.
PAPER: Sample okay | We make what you approved on the sample. A change after that is a new sample. Setting up a new item is $180, once.
HELLO: Is it an order that's in work, or something new?
ASKS: Hi, can you make this for us? I'm sending you the drawing
JOB: five hundred, made to size | 2400 | 1
JOB: a sample out of a drawing | 95 | 1
JOB: item 1042, a thousand | 4800 | 1
JOB: item 1088 in another color | 1290 | 2
JOB: boxes with their own name | 960 | 2
JOB: item 1063 for a school | 1200 | 3
JOB: three hundred, needed fast | 1590 | 3
JOB: same as last year | 3060 | 4
JOB: item 1120, two sizes | 1228 | 5
JOB: the first order for a chain | 5400 | 6
JOB: fifty, too small for us | 240 | 7
VISIT: Look at a sample
VISIT: Pick up 900 pieces
VISIT: Bring a drawing
VISIT: See the machines
VISIT: Pick up a small order
VISIT: Material comes in
VISIT: Talk about a big order
CALENDAR: Deliveries
CALENDAR: Samples
CALENDAR: Material
CHAT: whatsapp | Can you make this two inches longer? | Yes. It's a new set up, $180 once, and the price stays | Good, go ahead
CHAT: sms | When is my order done? | Thursday. It's on the machine right now | Perfect
CHAT: email | Please send me a price for a thousand | Attached. From a thousand it's eight percent less | Thanks, I show it to my partner
CHAT: whatsapp | One box had a different color in it | Take a picture. The right ones go out tomorrow | Sent. Thanks for the quick answer
CHAT: webchat | What's the smallest order you make?
CHAT: sms | Can you hold my order for a week?
CHAT: whatsapp | Is the material in already?
TICKET: Eleven pieces short | We counted 889, and it should be 900. Can you look?
TICKET: Wrong size | Forty of them are too short. We sent you the drawing twice.
TICKET: Needs a paper for the customs | We ship them out, and they want to know what it's made of.
TASK: Order more material
TASK: Call the three who owe the most
TASK: Sample for the new customer
TASK: Service for machine two
TASK: New prices for next year
TASK: Look for the drawing of item 1063
TASK: Boxes are running low
PROJECT: A second shift | Who comes, which machine, and which orders go there.
PROJECT: One price list | The same price for everybody, with what's off from a thousand.
REVIEW: 5 | They told me Thursday, and it was Thursday.
REVIEW: 5 | The sample was right the first time.
REVIEW: 4 | Good work. The box could be stronger.
REVIEW: 5 | Three hundred in five days, when nobody else could.
REVIEW: 2 | Two days late, and I had to call to hear it.
KNOW: What's the smallest order? | A hundred pieces. A sample is $95 and comes off the first order.
KNOW: How long does it take? | Two weeks from the day you approve the sample.
KNOW: Do you deliver? | Yes, with our own truck, or you pick up.
KNOW: Can you make it out of my drawing? | Yes. You get a sample first, and nothing starts before you say yes.
KNOW: When do I pay? | Half with the order, half when it's delivered.
GAP: Do you ship by sea?
GAP: Can I come and see how it's made?
RULE: Ready tomorrow | 1 day before Promised for | Hi {first}, your order should be ready tomorrow. I write you when it's packed.
RULE: We start | moves to Sample is approved | Hi {first}, thank you, we start. You hear from me when it's packed.
RULE: Again next month | moves to Delivered | Hi {first}, thank you! Should I put the same order down for next month?
TEAM: Orders and prices | in
TEAM: Runs the floor | in
TEAM: Packing and truck | out
STATUS: One machine is free next week. Who needs something fast?
STATUS: The new samples are here.
STATUS: Order by Thursday, and it's on the machine on Monday.
FORM: What do you need made? | Something you make already; Out of my drawing; A sample first; Something else
SNIPPET: Send me the drawing | Hi {first}, send me a drawing or a picture with the sizes, and you get a price the same day.
SNIPPET: It's packed | Hi {first}, your order is packed. Should we deliver, or do you pick up?
FIRM: Chain of stores | Orders every month
FIRM: Contractor | Orders for every job
NEWS: Prices go up | Hi {first}, material goes up on the 10th. What you order before then stays at the old price.
NEWS: New item | Hi {first}, we make something new. Should I send you a sample?
CAREFUL: Kleegr doesn't run the machines and doesn't count by itself. It keeps who ordered what, what was approved, what's in work, what's late and who owes.
`;
