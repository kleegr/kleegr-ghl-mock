export default `
KIND: order
TRADE: Bike store and repair | Sells bikes for kids and adults, and fixes the ones that come in on three legs
NAME: Kickstand
WORK: Repair | Repairs
STEP: Rolled in; Up on the stand; Knows the price; Go ahead; Ready; Rode home; Left it here
WAITS: Knows the price | Go ahead
PRICE: Tune-up, everything tight | 85 | 60 | Brakes, gears, air, and a clean chain
PRICE: Flat tire, new tube | 25 | 20
PRICE: Kids' bike, 20 inch, new | 189 | 30
PRICE: Delivery bikes, a month | 220 | 60 | Up to four bikes, looked at every week
PRICE: New brakes, front and back | 60 | 40
EXTRA: Helmet, any size | 38
EXTRA: Training wheels, put on | 22
QUIET: a bike for a bar mitzvah boy | 385 | 11 | Hi {first}, the bar mitzvah bike still hangs here. Should I keep it for you? | I had no place to hide it! My neighbor has a garage. Yes, please! | They didn't know where to hide it.
OWES: service on four delivery bikes | 340 | 26 | Just paid it. Those four never stand still, and neither do I!
CLAIM: a flat tire and a safety check | 68 | I came in for a flat! Who asked for a new brake cable? | If something isn't safe and costs under $45, we fix it right away. | Ok, got it. And it does stop when I want now.
CALL: The chain comes off every time he goes uphill. Can you do it while we wait? | A chain that comes off
LIST: Bikes on hooks | Bike
COLUMN: Promised for | date
COLUMN: What it needs | text
COLUMN: Hook | number
COLUMN: Price | money
STANDS: Not looked at/Part is coming/On the stand/Ready/Rode home
ROW: Red bike with a horn | 0 | Training wheels off | 14 | 15 | On the stand
ROW: Green mountain bike | -2 | Bent back wheel | 3 | 118 | Part is coming
ROW: Black delivery bike | 0 | Brakes, both sides | 1 | 60 | Not looked at
ROW: Purple bike, 16 inch | 1 | A seat that stays up | 22 | 34 | On the stand
ROW: Folding bike for the train | 4 | Hinge doesn't lock | 9 | 75 | Part is coming
ROW: Silver bike, baby seat | 2 | Flat, and a safety check | 17 | 68 | Not looked at
ROW: Old three speed, brown | 9 | Cable nobody makes any more | 30 | 95 | Part is coming
ROW: Blue bike, 20 inch | 0 | Tune-up | 11 | 85 | Ready
ROW: Scooter with a loose handle | -3 | One bolt | 26 | 12 | Rode home
ACT: Not looked at | Looked it over | On the stand | Hi {first}, your {what} is up on the stand. It's {price}, and I start now. Good? | Go ahead. I'm counting the hours
ACT: Part is coming | The part is here | On the stand | Hi {first}, the part for your {what} came in. It's up on the stand today. | Great, we took the bus for a week
ACT: On the stand | Done, rode it once | Ready | Hi {first}, your {what} is ready! I rode it around the block. {price}, and bring the helmet. | He's in the car before me!
ACT: Ready | Rode home | Rode home | Hi {first}, have fun! In two weeks come by for five minutes. New cables stretch, and that's free. | He didn't get off it yet
MESS: He's standing in the driveway with his helmet on. Is the bike ready? | 1 | Your hands are black, and thirty bikes hang from the ceiling.
PAPER: Repair tag | If something isn't safe and costs under $45, we fix it right away. Over that we ask. After 60 days on the hook it's $5 a week.
HELLO: Is your bike hanging here already, or are you bringing one in?
ASKS: Hi, what size bike does a boy of eight need? He's tall
JOB: a wheel shaped like an egg | 78 | 1
JOB: a bike left in the snow | 110 | 1
JOB: three bikes for three girls | 567 | 1
JOB: a brake that screams | 60 | 2
JOB: a bike from a garage sale | 85 | 2
JOB: twelve bikes for a camp | 900 | 3
JOB: an electric bike, no power | 240 | 3
JOB: a basket and a bell | 46 | 4
JOB: gears that jump | 85 | 5
JOB: a first bike, 12 inch | 119 | 6
JOB: a bike with no wheels left | 160 | 7
VISIT: Bring in two bikes
VISIT: Measure for a new bike
VISIT: Pick up the red one
VISIT: Four delivery bikes, brakes
VISIT: Try a 20 inch outside
VISIT: Take off the training wheels
VISIT: Pick up five for camp
CALENDAR: Bring it in
CALENDAR: Try and buy
CALENDAR: Delivery bikes
CHAT: whatsapp | It goes click, click, click, but only when I pedal | That's the pedal or the chain. Bring it, two minutes and I know | It was the kickstand!
CHAT: sms | Is a 20 inch too big for a girl of six? | Can she stand over it with both feet down? Then it's right. Come try | Coming at four, she's bouncing
CHAT: whatsapp | How much to put my bike together from a box? | $65, with brakes that really brake. Bring the small bag of screws too | There's a small bag?
CHAT: email | We have four delivery bikes, and one is always broken. Can we pay by the month? | $220 a month. I look at all four every week | Start Monday please
CHAT: webchat | Do you take my old bike when I buy a new one?
CHAT: whatsapp | We found the pump and lost the bike lock key. Can you cut it?
CHAT: instagram | Does the orange one come in small?
TICKET: Brakes scream again | They were quiet for a week, and now the whole block hears me coming.
TICKET: Bell is missing | His bell was on it when we brought it in. It's the one with the frog.
TICKET: Seat slides down | I leave the house tall and I come home short. Can you tighten it?
TASK: Order 20 inch tubes, a box
TASK: Ride the green one, back wheel
TASK: Call who's over 60 days
TASK: Find the frog bell
TASK: Put together six kids' bikes
TASK: Air in every bike outside
TASK: New tags for the hooks
PROJECT: Ready before Pesach | Eighty kids' bikes put together and hung by size, before the first warm Sunday.
PROJECT: Second stand | One for the quick flats, one for the long jobs.
REVIEW: 5 | They took the training wheels off, and he rode home. I ran behind.
REVIEW: 5 | I wanted a new bike. They fixed the old one for $85 and sent me home.
REVIEW: 4 | Good people. In April you stand in line until the corner.
REVIEW: 5 | Our delivery bikes used to break every week. Now I don't think about them.
REVIEW: 2 | Bike rides great. But I came twice, and twice it was still on the hook.
KNOW: How long does a tune-up take? | Two days in winter. In April and May, about a week.
KNOW: How much is a flat? | $25 with the tube, mostly while you wait.
KNOW: Which size does my child need? | Both feet flat on the ground, sitting. Mostly 16 inch at five, 20 inch at seven.
KNOW: Do you fix a bike I bought online? | Yes. Putting it together is $65, everything else like any other bike.
KNOW: How long can it stay here? | 60 days for free. After that, $5 a week.
GAP: Do you rent bikes for one Sunday?
GAP: Can you teach my son to ride?
RULE: Come and ride it home | 2 days after Promised for | Hi {first}, about your bike on our hook: are you coming this week? Somebody small is waiting for it, I'm sure.
RULE: You said go | moves to Go ahead | Hi {first}, thank you, I'm starting. If I find something over $45, I ask you first.
RULE: They grow | moves to Rode home | Hi {first}, should I write you before next spring? Kids grow, and the seat has to go up.
TEAM: Counter | in
TEAM: Repair stand | in
TEAM: New bikes | in
STATUS: Hook 14: training wheels came off today. Best job in the store.
STATUS: Before and after. Yes, it's the same bike. Yes, it stood in the rain for two years.
STATUS: In April it's a week. Today it's two days. Bring it while it's snowing.
FORM: What's with the bike? | A flat; Brakes; Chain or gears; It's in a box; I need a new one
SNIPPET: Measure him | Hi {first}, stand him against a wall with his shoes on, and send me how tall he is. The rest we see when he sits on it.
SNIPPET: Fix it or not | If the frame is straight, it's worth fixing. If the wheel, the chain and the gears are gone, I tell you to stop.
FIRM: Pizza shop | Delivery bikes, looked at every week
FIRM: Summer camp | A whole shed of bikes, every June
NEWS: Before everybody else | Hi {first}, in winter a tune-up takes two days, in April a week. Bring the bikes now, and I keep them until it's warm, for free.
NEWS: They grew | Hi {first}, last year's bike is probably too small. Bring it, I give you something for it on the next size.
CAREFUL: Kleegr doesn't know if a bike is safe to ride, only the one at the stand knows. It keeps which bike hangs on which hook, whose it is, and what they said yes to.
HEARS: bike store, bike shop, bikes, bicycles, bicycle, fix bikes, bike repair | bike, scooters, cycling
`;
