export default `
KIND: shop
TRADE: Pharmacy | Fills refills, orders what's missing, and brings the bag to the door
NAME: Corner Mortar Pharmacy
WORK: Order | Orders
STEP: Asked; Looked it up; Told the price; Said yes; In the bag; Picked up and paid; Stays where they are
WAITS: Told the price | Said yes
PRICE: Delivery to the door | 5 | 15 | Before supper, Sunday to Thursday
PRICE: Move everything over to us | 0 | 20 | We call the other pharmacy ourselves
PRICE: Week boxes, packed, a month | 35 | 30 | Every day has its own little door
PRICE: First aid boxes for a school | 680 | 45 | Twelve boxes, filled and labeled
PRICE: Special order from the shelf list | 48 | 10 | Usually here the next morning
EXTRA: Caps that open easily | 2
EXTRA: A second bag for the bungalow | 6
QUIET: a family of nine, moved over | 85 | 17 | Hi {first}, should we call your old pharmacy, so you don't have to? | You call them? That's the only thing I didn't want to do. Yes! | They didn't want to call the old pharmacy.
OWES: a month of deliveries for a camp | 940 | 25 | Just paid it. The bill was in the first aid box, of all places!
CLAIM: a special order nobody can send back | 118 | I want to bring this back. Nobody said it stays with me. | What we order specially for you can't go back on our shelf. | Right, that's what I signed. My mistake.
CALL: Hi, is my refill ready, and can somebody bring it to the house before supper? | A refill to the house
LIST: Bags for today | Bag
COLUMN: Goes out | date
COLUMN: Waits for | choice | Nothing/The office calls back/The morning truck
COLUMN: How it goes | choice | Delivery/Counter/Window
COLUMN: To pay | money
STANDS: Asked for/Waits for an answer/Being packed/Ready/They have it
ROW: The bag for nine kids | 0 | Nothing | Delivery | 64 | Being packed
ROW: The one with the cooler pack | 0 | The morning truck | Delivery | 85 | Asked for
ROW: The week boxes, upstairs | 1 | Nothing | Delivery | 35 | Being packed
ROW: The refill from Tuesday | -2 | The office calls back | Counter | 20 | Waits for an answer
ROW: The big vitamins order | 2 | The morning truck | Counter | 148 | Asked for
ROW: The school's twelve boxes | 4 | Nothing | Delivery | 680 | Being packed
ROW: The bag nobody came for | -1 | Nothing | Counter | 32 | Ready
ROW: The one for the airport | 0 | The office calls back | Window | 45 | Waits for an answer
ROW: The two for the same house | -3 | Nothing | Delivery | 28 | They have it
ACT: Asked for | Pack it | Being packed | Hi {first}, we're packing {what} now. You hear from me the minute it's closed. | Thank you, no rush
ACT: Waits for an answer | They said yes | Being packed | Hi {first}, the office answered about {what}. We're packing it now, you don't have to call anybody. | You called for me? Wonderful!
ACT: Being packed | It's ready | Ready | Hi {first}, {what} is ready, {price}. Should the driver bring it, or are you coming? | The driver please, before supper
ACT: Ready | They have it | They have it | Hi {first}, thanks! When it gets low, answer this text, and we start the next one. | That's all? I love it
MESS: I'm standing at the window. They said it's ready! | 4 | You look in four drawers, with five people behind them.
PAPER: Special order slip | What we order specially for you is paid when we order it and can't go back. It's usually here the next morning by 11.
HELLO: Is it a refill, or something new?
ASKS: Hi, can you take everything over from my old pharmacy? For nine people
JOB: refills for the whole family | 64 | 1
JOB: a delivery every Thursday | 20 | 1
JOB: a special cream for dry hands | 48 | 1
JOB: moving over from a big chain | 45 | 2
JOB: week boxes for a grandmother | 35 | 2
JOB: first aid boxes for a day camp | 680 | 3
JOB: vitamins for a whole class | 210 | 3
JOB: a box for a road trip | 38 | 4
JOB: three bags for one building | 72 | 5
JOB: deliveries for a senior home | 940 | 6
JOB: one thing we didn't carry | 26 | 7
VISIT: Pick up at the window
VISIT: Show how the week box works
VISIT: Bring twelve boxes to a school
VISIT: Deliveries, the evening round
VISIT: Go over the whole list
VISIT: The senior home, every month
VISIT: Bring the old bottles
CALENDAR: Delivery rounds
CALENDAR: Ask at the counter
CALENDAR: Schools and camps
CHAT: sms | Is it ready? | Closed the bag two minutes ago. Window or driver? | Driver, I'm in slippers
CHAT: whatsapp | We're upstate for the summer. Can you send it there? | Yes, two trips a week. $6, and leave the bungalow number | Number 14, the one with the bikes
CHAT: email | We need first aid boxes for twelve classrooms before school starts | Twelve boxes, $680, filled and labeled. Next week? | Next week is perfect
CHAT: sms | The driver was here and nobody opened | The bag is back with us. He goes again at 6 | We'll listen for the bell this time
CHAT: whatsapp | Which one of these two bags is for the baby?
CHAT: webchat | Do you deliver to Airmont too?
CHAT: facebook | Do you carry the big box of tissues?
TICKET: One was missing in the bag | There were supposed to be three things in the bag and I count two.
TICKET: Nobody told me it's ready | I found out it was lying there since Monday. Can I get a text next time?
TICKET: Went to the wrong door | My neighbor has my bag. She was very nice about it.
TASK: Call back the three offices
TASK: Clear the drawer from last week
TASK: Labels for the school's boxes
TASK: Small bags, we have forty left
TASK: Ask who still wants a text
TASK: Two driver rounds on Thursday
TASK: Order cooler packs before the summer
PROJECT: A text when it gets low | So nobody finds out on Sunday night that the bottle is empty.
PROJECT: A second window | One for picking up, one for questions, and a shorter line.
REVIEW: 5 | They called my old pharmacy for me. I didn't have to say one word.
REVIEW: 5 | The driver knows which door sticks. That says everything.
REVIEW: 4 | Always friendly. On Thursday the line goes to the street.
REVIEW: 5 | A text when it's ready. I stopped driving there for nothing.
REVIEW: 2 | It was ready on Monday, and nobody told me until Wednesday.
KNOW: How do I move over to you? | Tell us the name of your old one. We call them, usually one day, $0.
KNOW: When does the driver come? | Two rounds, 2 and 6. $5 to the door, $0 over $50.
KNOW: When is a refill ready? | If everything is there, in 20 minutes. If we have to order, the next morning.
KNOW: Can somebody else pick it up for me? | Yes, tell us the name first. We ask for it at the window.
KNOW: How long does a bag wait for me? | Ten days. Then it goes back on the shelf, and we pack it again when you call.
GAP: Do you have a scale for the baby I can rent?
GAP: Can I pay for my mother's bag from here?
RULE: Come and get it | moves to In the bag | Hi {first}, your bag is closed and has your name on it. Window or driver?
RULE: The last question | 1 day before Goes out | Hi {first}, your bag goes out tomorrow. Is there anything else we should put in?
RULE: Still lying here | 3 days after Goes out | Hi {first}, your bag still lies here. Should the driver bring it tonight?
TEAM: Counter and window | in
TEAM: Packs the bags | in
TEAM: Driver, two rounds | out
STATUS: Going upstate? Tell us before you're on the road, not from the road.
STATUS: The driver goes at 2 and at 6. Text us by 5, and it's at your door before supper.
STATUS: Found on our counter: one glove, one list for the grocery.
FORM: What can we do for you? | Refill; Move over to you; Deliver to my house; Boxes for a school; Something else
SNIPPET: We call them | Hi {first}, just tell me the name of your old pharmacy. We call them, you don't have to do anything.
SNIPPET: Window or driver | It's ready! Should the driver bring it on his next round, or are you coming to the window?
FIRM: Senior home | Week boxes for thirty people
FIRM: Day camp | First aid boxes and deliveries
NEWS: Before you go upstate | Hi {first}, leaving for the summer? Tell us the day, and everything for two months lies ready in one bag.
NEWS: The driver goes twice now | Hi {first}, our driver goes out at 2 and at 6 now. Text us until 5, and it comes before supper.
CAREFUL: Kleegr isn't made for health records, and nobody here gives medical advice. It keeps which bag is ready and who heard about it. Never ask what somebody takes, or what for.
HEARS: pharmacy, pharmacies, pharmacist, drug store, drugstore, refills, fill prescriptions | prescriptions, vitamins
`;
