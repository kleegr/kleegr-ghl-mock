export default `
KIND: out
TRADE: Moving company | Moves homes and offices, packs them too, and carries the piano
NAME: Last Box Moving
WORK: Move | Moves
STEP: Asked; Showed the rooms; Price is out; Date is held; Moved; Paid; Cousins did it
WAITS: Price is out | Date is held
PRICE: Two-bedroom apartment | 1450 | 360 | Three men, one truck, sixty boxes
PRICE: Three bedrooms or a house | 2650 | 540 | Four men, one long day
PRICE: Somebody packs for you | 680 | 420 | Two people, the kitchen first
PRICE: Office, on a Sunday | 1900 | 480 | Closed Friday, open Monday
PRICE: One heavy thing | 350 | 90 | Piano, safe or a china closet
EXTRA: Twenty boxes, tape and a marker | 75
EXTRA: Box for hanging clothes | 18
QUIET: a three-bedroom from Brooklyn | 2650 | 26 | Hi {first}, do you know your day already? The end of the month is filling up. | Yes! The closing moved twice. Since this morning we have a day. Take us! | They didn't have a closing date yet.
OWES: an office moved on a Sunday | 1900 | 22 | Just paid it. Your bill was in the very last box we opened!
CLAIM: forty boxes more | 280 | It's the same apartment! Why is it $280 more now? | The price is for sixty boxes. Every one more is $7. | I counted again. A hundred. Ok, it's my books.
CALL: We're closing next week and have to be out the same day. Can you still take us? | Out the same day
LIST: Moves | Move
COLUMN: Moving day | date
COLUMN: Watch out | text
COLUMN: Boxes | number
COLUMN: Price | money
STANDS: Date is held/Boxes are there/Everything set/Truck is loaded/Moved in
ROW: Studio on the fourth floor | 0 | No elevator, narrow stairs | 22 | 780 | Truck is loaded
ROW: Grandparents' apartment | -1 | The closing was moved again | 45 | 1450 | Everything set
ROW: Office with thirty desks | 2 | Computers go in a car, not the truck | 110 | 1900 | Boxes are there
ROW: Newlyweds' first apartment | 8 | The gifts are at three houses | 30 | 950 | Date is held
ROW: House with a swing set | 4 | Swing set comes too, bring tools | 140 | 3400 | Boxes are there
ROW: Two-bedroom from Brooklyn | 0 | Elevator is ours only until twelve | 60 | 1450 | Everything set
ROW: Apartment full of seforim | 6 | Small boxes only, they're heavy | 120 | 2100 | Date is held
ROW: Store to the next block | 9 | Shelves come apart first | 85 | 1600 | Date is held
ROW: Basement apartment | -4 | Washing machine stays there | 38 | 890 | Moved in
ACT: Date is held | Bring the boxes | Boxes are there | Hi {first}, the boxes are at your door, with a marker. Write the room on every one. | I'll write "miscellaneous" on all of them
ACT: Boxes are there | Is it all packed? | Everything set | Hi {first}, we come {day}. Is the elevator reserved, and is the kitchen in boxes? | Elevator yes. Kitchen no. Tonight!
ACT: Everything set | Truck is coming | Truck is loaded | Hi {first}, the truck is 25 minutes away, four men. Hold the elevator, the couch goes first. | I'm holding it with my foot
ACT: Truck is loaded | Everything's in | Moved in | Hi {first}, everything is in the new place. It's {price}. Open the box with the sheets first! | Where's the one with the kettle?
MESS: What time exactly? We only have the elevator until twelve | 6 | You're holding one end of a couch, on the stairs.
PAPER: Moving paper | The price is for sixty boxes. Every one more is $7. If your closing moves and we hear it 48 hours before, the new date is free.
HELLO: From where to where, and is there an elevator?
ASKS: Hi, we're moving next month. It's really not much, only a few boxes
JOB: two bedrooms, third floor | 1650 | 1
JOB: a couch from a store | 220 | 1
JOB: a family of eleven | 3900 | 1
JOB: a piano, five steps | 350 | 2
JOB: a studio to the city | 890 | 2
JOB: an office, eighteen desks | 1650 | 3
JOB: a house to New Jersey | 3400 | 3
JOB: a yeshiva dormitory | 2800 | 4
JOB: one bedroom, same building | 540 | 5
JOB: three bedrooms and a shed | 2950 | 6
JOB: a few boxes, really | 380 | 7
VISIT: Look at three bedrooms
VISIT: Two-bedroom, elevator until twelve
VISIT: Pack a kitchen
VISIT: Office, eighteen desks
VISIT: Piano, look at the stairs
VISIT: Bring boxes and tape
VISIT: House to New Jersey
CALENDAR: Moves
CALENDAR: See the rooms
CALENDAR: Packing
CHAT: whatsapp | It's not much, a few boxes and two beds | Could you send me a picture of every room? The basement too | Oh. The basement.
CHAT: sms | Do I have to empty the drawers? | Clothes can stay in. No books, no dishes, nothing that spills | That saves me a whole night
CHAT: email | My building wants an insurance paper from you before you may come in | Every building in the city does. It's attached, with their name on it | They said yes
CHAT: whatsapp | It's snowing. Are we still moving? | Yes, with mats for both hallways. If they close the bridge, a new day is free | Ok, then boots
CHAT: sms | The buyers are standing here with the key, and the truck is only half full
CHAT: webchat | Do you take things off the wall too? Two mirrors and a very big clock
CHAT: facebook | Can I buy twenty boxes from you even if I move by myself?
TICKET: Crack in a table leg | One leg of the dining room table has a crack since the move. It was my grandmother's.
TICKET: One box is missing | We're one box short. It says "kitchen, do not drop" on it.
TICKET: Crib is still in pieces | You took the crib apart, and nobody put it together. Where are the screws?
TASK: Insurance paper for the building downtown
TASK: Forty blankets to the laundry
TASK: Fourth man for tomorrow
TASK: Ask about the elevator, two buildings
TASK: Tape, forty rolls
TASK: Look at the piano stairs first
TASK: Screws in a bag, name on it
PROJECT: Storage, twelve rooms | When a closing moves, the furniture needs a place for a week.
PROJECT: A packing crew | Two people who do nothing but kitchens.
REVIEW: 5 | Fourth floor, no elevator, and they were joking the whole way up.
REVIEW: 5 | They put the beds together before they left. Eleven people slept in a bed that night.
REVIEW: 4 | Everything came whole. One lamp was in the box "bathroom", but I found it.
REVIEW: 5 | Our closing was moved two times, and they moved with it. Not one dollar more.
REVIEW: 2 | The men were great. But from eight to eleven I sat on a box and waited.
KNOW: How much is a move? | In town from $780. Two bedrooms are $1,450, with sixty boxes in it.
KNOW: How early do I have to book? | Two weeks before. For the last days of the month, four weeks.
KNOW: What if our closing moves? | Tell us 48 hours before, and the new date costs nothing.
KNOW: What can't go on the truck? | Paint, gas and plants. And keep your papers and the first night's bag with you.
KNOW: Do you take the beds apart? | Yes, and we put them together the same day. It's in the price.
GAP: Can our furniture stay with you for two weeks?
GAP: Do you take the old couch away?
RULE: Start with the kitchen | 3 days before Moving day | Hi {first}, three days left. The kitchen always takes the longest, start there tonight.
RULE: Reserve the elevator | moves to Date is held | Hi {first}, the date is yours. Please reserve the elevator today, the buildings take their time.
RULE: The last box | moves to Paid | Hi {first}, is everything open? If something is missing or scratched, write us in the first nine days.
TEAM: Office | in
TEAM: Truck one | out
TEAM: Truck two | out
STATUS: Fourth floor, no elevator, one piano. Tonight please don't ask the guys how they are.
STATUS: Eleven boxes with "misc" on them means you open eleven boxes for one kettle.
STATUS: Last day of the month: five moves, two trucks. Next time, think of the fourteenth.
FORM: How big is the move? | One room; Two bedrooms; Three or more; An office; One heavy thing
SNIPPET: Pictures first | Hi {first}, send me a picture of every room, the closets open, and the basement. Then the price stays the price.
SNIPPET: First night | One bag stays with you: sheets, chargers, a knife for the tape and something to eat.
FIRM: Office | Out on Sunday, working on Monday
FIRM: Yeshiva | The dormitory, twice a year
NEWS: The middle of the month | Hi {first}, who do you know that's moving? In the middle of the month it's $150 less, and the elevator is always free.
NEWS: Summer goes first | Hi {first}, June and July go first. Are you moving this summer? Send us the rooms, and we hold a day for $200.
CAREFUL: Kleegr doesn't count boxes and doesn't show the truck on a map. It keeps the day, the elevator time, how many boxes were agreed on, and who knows what.
HEARS: moving company, movers, mover, moving business, moving and storage, move people, move apartments, move houses, move homes, move offices | moving, moves, packing
`;
