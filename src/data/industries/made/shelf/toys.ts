export default `
KIND: shop
TRADE: Toy store | Sells toys and games, wraps presents, and packs prizes for schools
NAME: Marble Run Toys
WORK: Present | Presents
STEP: Asked for an idea; Showed two; Knows the price; Put away; Wrapped; Picked up; Has it already
WAITS: Knows the price | Put away
PRICE: Birthday present, wrapped | 35 | 15 | Tell us the age, we do the rest
PRICE: Wooden kitchen with pots | 189 | 20
PRICE: Building set, 900 pieces | 89 | 10
PRICE: Prizes for a school, a hundred | 400 | 60 | $4 each, packed by class
PRICE: Outdoor swing set | 1450 | 60 | Putting it together is $180
EXTRA: Batteries, taped to the box | 6
EXTRA: Balloon on the present | 5
QUIET: 120 prizes for a school | 480 | 18 | Hi {first}, the 120 prizes for your school: should I pack them by class? | The charts weren't full yet! Now all four classes made it. Yes, pack! | They were waiting for the charts to fill up.
OWES: party bags for a whole class | 156 | 14 | Just paid it. I'm still finding glitter in the car!
CLAIM: a building set, 900 pieces | 89 | He got the same one from his aunt. Just take it back! | Closed boxes come back for 14 days. Opened ones stay with you. | You're right. He opened it before we left your parking lot!
CALL: Hi, my nephew turns seven and has everything. What's around thirty dollars, not loud? | A present, boy of seven
LIST: Presents on hold | Present
COLUMN: Needed for | date
COLUMN: Goes with it | text
COLUMN: Age | number
COLUMN: Price | money
STANDS: Looking for it/On order/To wrap/In the back room/Picked up
ROW: Marble run with a motor | 2 | Four batteries, big ones | 8 | 64 | To wrap
ROW: Train set, 60 pieces | -1 | The bridge is missing | 5 | 110 | On order
ROW: Doll house with an elevator | 0 | A family of four | 6 | 149 | On order
ROW: Red tricycle with a bell | 0 | Put together, bow on it | 3 | 79 | In the back room
ROW: Magnet tiles, 100 pieces | 1 | A gift card, no price on it | 4 | 85 | To wrap
ROW: Wooden kitchen with pots | 4 | Same one as her cousin | 3 | 189 | Looking for it
ROW: Board game, four players | 3 | Not one with a hundred cards | 9 | 28 | To wrap
ROW: Yellow dump truck, big one | 6 | Has to be yellow | 2 | 42 | Looking for it
ROW: Puzzle, 1,000 pieces | -2 | Nothing | 12 | 24 | Picked up
ACT: Looking for it | Found it | On order | Hi {first}, I found your {what}! It comes in four days, {price}. Do you want it? | Yes, and don't call the house!
ACT: On order | It came in | In the back room | Hi {first}, it came in! Your {what}: in a black bag, nobody sees a thing. {price}. | Perfect. She's looking at the balloons now
ACT: To wrap | It's wrapped | In the back room | Hi {first}, your {what}: wrapped, a card on it, no price. Batteries are taped to the box. | You think of everything!
ACT: In the back room | Picked up | Picked up | Hi {first}, happy birthday over there! A piece missing from your {what}? Send me a picture. | All pieces are here. For now
MESS: Did the doll house come? She's with me, so don't say it out loud! | 3 | You whisper into the phone and climb to the top shelf.
PAPER: Store slip | A closed box comes back for 14 days. An opened one stays with you, unless something's broken or missing. On hold means 7 days.
HELLO: Do you need an idea for a present, or did you put something away with us?
ASKS: Hi, what do you have for a girl of 5 who has everything already?
JOB: something for twins, not the same | 70 | 1
JOB: a quiet toy for a flight | 22 | 1
JOB: 24 small presents for a class | 96 | 1
JOB: a ride-on car, the blue one | 260 | 2
JOB: a game for grandparents and kids | 32 | 2
JOB: prizes for a summer camp | 950 | 3
JOB: toys for a waiting room | 340 | 3
JOB: a dress-up box with a crown | 54 | 4
JOB: a big puzzle for a bubby | 24 | 5
JOB: a wagon for two | 139 | 6
JOB: a drum for a three-year-old | 38 | 7
VISIT: Pick up a doll house
VISIT: Choose prizes, four classes
VISIT: Put the tricycle together
VISIT: Pick up 24 party bags
VISIT: Look at swing sets
VISIT: Pick up, black bag please
VISIT: Toys for the waiting room
CALENDAR: Pick up
CALENDAR: School orders
CALENDAR: New goods
CHAT: whatsapp | She's 4, loves cooking, and please nothing that sings | A set of wooden fruit you can cut, $26. It makes no sound at all | You're an angel. Wrap it
CHAT: sms | One wheel came off already. We have it one day | Bring it, I put on a new wheel or you get a new truck | He says the new truck
CHAT: whatsapp | We got the same game twice, both closed | Bring one with the slip and choose something for $28 | We're coming after school
CHAT: email | We need 300 prizes for a camp, $2 to $5 each. What's the price for all? | Attached: three mixes, $950 to $1,300, packed by bunk | The second mix. When can it be here?
CHAT: webchat | Do you still have the blue scooter with the lights?
CHAT: whatsapp | How many batteries does it need, and which size?
CHAT: instagram | Is the wooden one in your window for sale?
TICKET: Two pieces are missing | Bag number 4 isn't in the box. He's sitting in front of half a crane.
TICKET: It sings all night | The bear starts to sing by itself at two in the morning. Is there a switch somewhere?
TICKET: Price was on the present | You left the price on it. Now my sister in law knows exactly what I spent.
TASK: Order wheels for the red truck
TASK: Look for a yellow dump truck
TASK: Count what's left of the magnet tiles
TASK: Pack 120 prizes by class
TASK: New batteries in the try-out shelf
TASK: Find bag 4 for the crane
TASK: Take the drums off the bottom shelf
PROJECT: Shelf by age | One look and you're at the right age. No more walking around with "he's seven".
PROJECT: Camp season | Who orders prizes, what they took last year, and boxes ready by June.
REVIEW: 5 | I wrote "girl, 6, loves horses" and picked up a wrapped box an hour later.
REVIEW: 5 | They told me not to buy the expensive one. My kids still play with it.
REVIEW: 4 | Great store. Don't go in with three kids if you're in a hurry.
REVIEW: 5 | A piece was missing after a year, and they had it in a drawer.
REVIEW: 2 | They put it away for me, and then sold it to somebody else.
KNOW: How long do you hold something? | Seven days, in the back, where no child sees it.
KNOW: Can I bring a toy back? | 14 days if the box is closed. If it's broken, always.
KNOW: How much is wrapping? | Nothing. The card is free too, and the price comes off.
KNOW: Do you have small prizes for a class? | From $1 to $5 each. A hundred mixed ones are $400, packed by class.
KNOW: Do you put things together? | A tricycle is free and takes a day. A swing set is $180 at your house.
GAP: Do you take old toys and give something for them?
GAP: Can I send the birthday boy's list to the whole family?
RULE: Birthday's coming | 1 day before Needed for | Hi {first}, the big day is tomorrow, and your present is still in our back room. When do you come by?
RULE: It's put away | moves to Put away | Hi {first}, it's put away in the back, no child can see it. I keep it seven days.
RULE: Same time next year | moves to Picked up | Hi {first}, should I write you two weeks before the next birthday? With an idea, for one year older.
TEAM: Counter | in
TEAM: Wrapping table | in
TEAM: School orders | in
STATUS: Today I tested the marble run with the motor. For two hours. For work.
STATUS: Last four yellow dump trucks. Yes, the yellow ones.
STATUS: Rainy Sunday: three games for under $30 where nobody ends up crying.
FORM: How old is the child? | Under 3; 3 to 5; 6 to 8; 9 to 12; It's for a whole class
SNIPPET: Three questions | Hi {first}, how old, what do they love, and how much noise can the parents take?
SNIPPET: Missing piece | Send me a picture of the box and the page where the piece is. I have three drawers full of pieces.
FIRM: School | Prizes when the charts are full
FIRM: Doctor's office | Toys for the waiting room, easy to wipe
NEWS: Rainy week | Hi {first}, it's going to rain all week. New puzzles and three quiet games are in. Should I put one away for you?
NEWS: Afikoman presents | Hi {first}, the scooters and the big sets are in. Tell me what they're asking for, and it waits in the back in a black bag.
CAREFUL: Kleegr doesn't say which toy is safe for which age, that stands on the box. It keeps what's put away for whom, and never tells the child.
HEARS: toy store, toys, toy shop, sell toys, kids toys, games and toys | games, puzzles, prizes for schools
`;
