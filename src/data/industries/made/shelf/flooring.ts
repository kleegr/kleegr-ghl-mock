export default `
KIND: out
TRADE: Flooring | Puts in wood and vinyl floors, and sands old ones like new
NAME: Plank by Plank Floors
WORK: Floor | Floors
STEP: Asked; Measured; Price is out; Color is picked; Day is set; Done and paid; Did it alone
WAITS: Price is out | Color is picked
PRICE: Sanding, one room | 1150 | 480 | Three coats, your color
PRICE: Oak floor, one room | 2900 | 480 | About 200 square feet, wood and work
PRICE: Vinyl planks, a basement | 4200 | 480 | 600 square feet, water doesn't bother it
PRICE: Store floor, overnight | 6800 | 480 | We leave at 7, you open at 9
PRICE: Measure and bring samples | 0 | 45 | Real wood in your light, not a picture
EXTRA: Cut a door shorter | 45
EXTRA: Move the furniture, one room | 180
QUIET: white oak for the first floor | 12400 | 17 | Hi {first}, your oak is still on hold. What's in the way? | A piano! Where do I put a piano? If you move it, yes. | They didn't know where to put the piano.
OWES: a sanded floor in four rooms | 3900 | 19 | Just paid it. Sorry! We're all still walking around in socks, so it stays nice.
CLAIM: leveling the kitchen floor | 640 | $640 for leveling? It was flat enough for twenty years! I never agreed. | If it's not level underneath, we level it for $4 a square foot. | True, I signed it. The kids' marbles always rolled to the stove.
CALL: The scratches from the high chair are down to the wood. Can you sand one room? | Sanding one room
LIST: Floors in work | Floor
COLUMN: We start | date
COLUMN: What | text
COLUMN: The room is | choice | Empty/Still full/Ours to empty
COLUMN: Price | money
STANDS: Wood is ordered/Wood rests in the house/Sanding/Drying/Done
ROW: The living room | 0 | White oak, second coat | Empty | 2900 | Sanding
ROW: The stairs, fourteen steps | 1 | Oak steps, no more carpet | Empty | 2600 | Wood rests in the house
ROW: The dining room and hallway | 0 | Three coats, the last one wet | Empty | 2300 | Drying
ROW: The kitchen | -2 | Waits for the cabinet people | Still full | 3400 | Wood is ordered
ROW: The basement playroom | 5 | Vinyl planks, gray | Still full | 4200 | Wood is ordered
ROW: The three bedrooms upstairs | 3 | Carpet out, oak in | Ours to empty | 8700 | Wood rests in the house
ROW: The shoe store floor | 7 | Overnight, 900 square feet | Ours to empty | 6800 | Wood is ordered
ROW: The study with the burn mark | 2 | Two new boards, then sand | Empty | 1350 | Sanding
ROW: The front hall, herringbone | -4 | Walnut, matte | Empty | 5400 | Done
ACT: Wood is ordered | The wood is here | Wood rests in the house | Hi {first}, the boxes for {what} come today. They rest in the house for five days, heat on. | They rest better than I do
ACT: Wood rests in the house | We start tomorrow | Sanding | Hi {first}, tomorrow at 8 we start with {what}. Everything has to be out, the closets too. | Nobody ever thinks of the closets!
ACT: Sanding | Last coat is on | Drying | Hi {first}, {what}: last coat is on. Nobody goes in until I write, also not the cat. | The cat asks for how long
ACT: Drying | Socks are fine | Done | Hi {first}, {what}: socks now, shoes tomorrow, furniture in three days, rugs in two weeks. | Four pairs of socks just ran past me!
MESS: Can we walk on it yet? I have four kids standing at the edge | 3 | You're on your knees with the nail gun, two houses away.
PAPER: Floor agreement | If it's not level underneath, we level it for $4 a square foot. The rooms are empty when we come, or we empty them for $180 a room. Walk on it when we write you, not before.
HELLO: Is it a new floor, or is there wood that we can sand?
ASKS: Hi, I lifted a corner of the carpet. I think there's wood. What now?
JOB: wood under an old carpet | 1950 | 1
JOB: a floor that got wavy | 1800 | 1
JOB: a basement that got wet once | 4200 | 1
JOB: scratches from moving the refrigerator | 650 | 2
JOB: four rooms before moving in | 4600 | 2
JOB: stairs without the carpet | 2600 | 3
JOB: a zigzag floor for the front hall | 5400 | 3
JOB: a squeak next to the crib | 280 | 4
JOB: a dark floor that should be light | 5200 | 5
JOB: a shul hall, sanded | 7800 | 6
JOB: a floor they bought online | 1400 | 7
VISIT: Measure three rooms
VISIT: Bring oak samples
VISIT: Look under the carpet
VISIT: Carry in the boxes
VISIT: Sand the living room
VISIT: Last coat, nobody walks
VISIT: Fix one squeak
CALENDAR: Measuring
CALENDAR: Floor days
CALENDAR: Showroom
CHAT: whatsapp | I pulled up the carpet in one corner. Is that real wood? | That's oak from the fifties. Don't buy a floor, let us sand it | I could cry. I vacuumed that carpet for nine years
CHAT: sms | Does it smell when you finish it? | One evening. Open the windows and sleep at your mother's | She's making supper already
CHAT: email | Our lobby has tracks from all the strollers. Can it be done at night? | Two nights. By 7 in the morning people walk on it. Price is attached | Good, let's do it next week
CHAT: whatsapp | How much is it per square foot? | Oak $14, vinyl $7, everything included. How many rooms? | Three, and a hallway that isn't straight
CHAT: sms | Somebody drove a scooter over it. Is there something for that?
CHAT: webchat | Do you take the old carpet with you?
CHAT: instagram | What's the color in your last picture called?
TICKET: A gap by the wall | Since the heat is on there's a gap. I can put a quarter in it.
TICKET: The closet door is stuck | The floor is beautiful, but now the closet doesn't open.
TICKET: One board is darker | Maybe nobody sees it, but I see it. Can you change that one?
TASK: Six boxes of oak didn't come
TASK: Cut two doors in the hallway
TASK: Ask the cabinet people when they're done
TASK: Sandpaper for the big machine
TASK: Get the samples back from three houses
TASK: Count the stairs again
TASK: Old carpet to the dump
PROJECT: Big samples in every truck | So nobody picks a color from a phone any more.
PROJECT: Sanding with less dust | A new machine, because that's the first thing everybody asks.
REVIEW: 5 | They sanded three rooms, and I didn't find dust on one plate.
REVIEW: 5 | Under our ugly carpet was oak. They could have sold me a floor and didn't.
REVIEW: 4 | Beautiful floor. Three days without a hallway is long with eight people.
REVIEW: 5 | You put a marble down, and it stays where you put it.
REVIEW: 2 | Good work, but it's lighter than the little piece they showed me.
KNOW: When can we walk on it? | Socks after a day, furniture after three days, rugs after two weeks.
KNOW: Why does the wood lie in my house first? | It gets used to your air for five days. If not, you get gaps in the winter.
KNOW: Do you move the furniture? | Yes, $180 a room. A piano too, but tell us before.
KNOW: How many times can you sand a floor? | Real oak three or four times. Vinyl never.
KNOW: Wood or vinyl? | In a basement always vinyl, $7 a square foot. Upstairs wood, you can sand it again.
GAP: Can you match the floor in the next room?
GAP: Do you also do tile?
RULE: Also the closets | 2 days before We start | Hi {first}, in two days we start. Please empty the closets too. Everybody forgets the closets.
RULE: The color is final | moves to Color is picked | Hi {first}, your color is written down and the wood gets ordered. Still not sure? Tell me by tomorrow.
RULE: Felt under the chairs | moves to Done and paid | Hi {first}, please put felt under every chair today. One chair can do more than ten kids.
TEAM: Showroom | in
TEAM: Sands and finishes | out
TEAM: Puts floors in | out
STATUS: Left half sanded, right half not yet. Same floor, seventy years old.
STATUS: What's under this carpet? We find out at 9.
STATUS: Twenty boxes of walnut left from a big job. Enough for one room, $900.
FORM: What kind of floor? | New wood; Sand the old one; Vinyl for the basement; Stairs; Something squeaks
SNIPPET: The day before | Hi {first}, please leave the heat at 68, empty the rooms, and keep a path to the bathroom that isn't this one.
SNIPPET: Don't mop yet | Hi {first}, no water on it for two weeks. A dry mop is enough, and never steam.
FIRM: Home builder | Oak for every new house
FIRM: Clothing store | A new floor without closing
NEWS: When you're away | Hi {first}, going away for a week? That's the week to sand a floor. You come home and it's dry. Two weeks are still open.
NEWS: One year later | Hi {first}, your floor is a year old. One more coat now is $480, and you don't need sanding for ten years.
CAREFUL: Kleegr doesn't see the floor and doesn't know what's under a carpet. It keeps the color, the day, and who was told not to walk on it yet.
HEARS: flooring, epoxy, epoxy floors, epoxy flooring, wood floors, wood flooring, hardwood, hardwood floors, floor sanding, sand floors, floor refinishing, refinish floors, install floors, put in floors, new floors, vinyl floors, vinyl flooring, laminate, laminate floors, parquet, flooring company, flooring store | floors, floor, floor guy
`;
