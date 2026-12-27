export default `
KIND: shop
TRADE: Shoe store | Sells shoes for the whole family, and measures every foot
NAME: Both Feet Shoes
WORK: Order | Orders
STEP: Asked for a size; Looking for it; Knows the price; Size is coming; Put away; Picked up; Bought in the city
WAITS: Knows the price | Size is coming
PRICE: Everyday shoes | 74 | 15 | We measure both feet
PRICE: Shoes for a simcha | 96 | 20
PRICE: First walking shoes | 58 | 20 | Bring the baby, not the size
PRICE: Winter boots | 85 | 15
PRICE: Extra wide, ordered for you | 128 | 20 | Here in five days
EXTRA: Soft inner sole | 14
EXTRA: Laces | 4
QUIET: shoes for five children | 395 | 12 | Hi {first}, your five pairs still stand here in one bag. Should I keep them? | I was missing one foot, my son was away! He's a 5. Yes, all five! | One son was away and couldn't be measured.
OWES: three pairs of boots | 255 | 15 | Just paid it. One boot is in the lake already, don't ask!
CLAIM: shoes worn for a month | 96 | They're worn out after a month! I want my money back. | Worn shoes don't come back. If something opens up, we fix it for free. | True, I signed it. He plays soccer in them.
CALL: Hi, do you have black shoes in a 13 wide, by Thursday? | Everyday shoes, 13 wide
LIST: Shoes on hold | Pair
COLUMN: Needed for | date
COLUMN: Missing | text
COLUMN: Stands on | choice | Shelf 1/Shelf 2/Behind the counter
COLUMN: Price | money
STANDS: Looking for a size/Size is coming/Gets stretched/Put away/Picked up
ROW: Black shoes, 13 wide | 1 | 13 wide, a 13 is here | Behind the counter | 128 | Size is coming
ROW: White shoes, size 31 | -1 | One size up too | Shelf 2 | 74 | Size is coming
ROW: Patent shoes, size 38 | 4 | A little wider in front | Shelf 1 | 96 | Gets stretched
ROW: Four pairs for four sisters | 6 | Size 29 | Shelf 2 | 296 | Looking for a size
ROW: Snow boots, size 6 | 0 | Nothing | Shelf 1 | 85 | Put away
ROW: Sneakers, two pairs | 9 | Size 11, no laces | Behind the counter | 148 | Looking for a size
ROW: First shoes, white | 2 | Nothing | Behind the counter | 58 | Put away
ROW: Dress shoes, size 9 | 3 | Longer laces | Shelf 1 | 96 | Gets stretched
ROW: House slippers, three | -2 | Nothing | Shelf 2 | 66 | Picked up
ACT: Looking for a size | Found one, order it | Size is coming | Hi {first}, I found the size: {what}. Three days, and it's here. Do you want it? | Yes! Don't give it to anybody
ACT: Size is coming | The size is here | Put away | Hi {first}, it came! Your {what}: here with your name on the box, {price}. | You saved the whole wedding!
ACT: Gets stretched | Stretched, try again | Put away | Hi {first}, your {what}: a little wider now. Please try them on once more, with socks. | They finally fit!
ACT: Put away | Picked up | Picked up | Hi {first}, wear them on the carpet first. If the sole is clean, you have 14 days to change them. | We only walk on the couch
MESS: Did the 13 wide come? The wedding is tomorrow and I have nothing! | 1 | Seven open boxes, three children, and one shoe is missing.
PAPER: Store slip | Clean soles come back for 14 days, for store credit. Worn shoes don't come back. If something opens up, we fix it for free. What we stretched stays yours.
HELLO: Do we have a pair put away for you, or are you looking for something?
ASKS: Hi, do you have the same shoe in 27, 31 and 36?
JOB: school shoes for six children | 444 | 1
JOB: a wide foot, size 12 | 128 | 1
JOB: sneakers that light up | 62 | 1
JOB: boots before the snow | 85 | 2
JOB: white shoes for a flower girl | 74 | 2
JOB: the same shoe for four sisters | 384 | 3
JOB: shoes for standing all day | 118 | 3
JOB: a first pair | 58 | 4
JOB: dress shoes, size 15 | 128 | 5
JOB: slippers for a grandfather | 42 | 6
JOB: the shoe from the window | 96 | 7
VISIT: Measure four children
VISIT: Pick up two pairs
VISIT: First walking shoes
VISIT: Try the wide ones
VISIT: Shoes to match a dress
VISIT: Stretch a pair
VISIT: Pick up boots
CALENDAR: Try it on
CALENDAR: Repairs
CALENDAR: New goods
CHAT: whatsapp | Do you have this in burgundy? The other side is all burgundy | In a 30 and a 34. The 32 comes this week | Put all three away please
CHAT: sms | He's 7 and his foot is long. Which size do I take? | Bring him, two minutes. A long foot isn't always a bigger size | We come tomorrow
CHAT: whatsapp | How long can you hold them? | Three days, and a week if you write me | I come before that
CHAT: email | We need twenty two pairs for a choir. Can you do that? | Yes, $52 a pair, ready in two weeks. I need the sizes | I measure them tomorrow
CHAT: webchat | Are the boots on sale already?
CHAT: instagram | The black ones on the left, is there a 39?
CHAT: whatsapp | We lost the box. Can I still change them?
TICKET: The sole opens | The sole opens in front. It looks like it's talking.
TICKET: Two left shoes | There are two left shoes in the box. He only noticed after breakfast.
TICKET: It rubs in the back | The new ones rub in the back. She walks like a duck.
TASK: Call the factory about 13 wide
TASK: Find the other left shoe
TASK: Count white shoes, all sizes
TASK: Put the boxes back in order
TASK: Bring three pairs to the shoemaker
TASK: Change the window
TASK: Order small socks
PROJECT: Before school starts | What gets ordered in which sizes, and who measures.
PROJECT: Every size on one shelf | So nobody runs to the basement for a 34.
REVIEW: 5 | They measured six children in twenty minutes, and nobody cried.
REVIEW: 5 | They told me the old ones still fit. Who does that?
REVIEW: 4 | Very good shoes. Before Yom Tov take a book with you.
REVIEW: 5 | The size wasn't there, and they wrote me the minute it came.
REVIEW: 2 | I drove there for a pair they put away, and it was in the other store.
KNOW: How long can I bring them back? | 14 days, when the sole is clean, for store credit.
KNOW: How long do you hold a pair? | Three days. Write us, and it's a week.
KNOW: Do you have wide shoes? | Yes, up to extra wide. What isn't here comes in five days.
KNOW: Do I have to bring the child? | It's better. Two minutes, and it's the right size.
KNOW: Do you stretch shoes? | Yes, for free when they're ours. It takes one night.
GAP: Do you fix heels?
GAP: Can you bring a few sizes to my house?
RULE: Try them on today | 1 day before Needed for | Hi {first}, tomorrow is the big day. Try the shoes on today, with the right socks. I'm still here if they pinch.
RULE: Your box stands here | moves to Put away | Hi {first}, your box stands here with your name on it. I keep it three days. Need longer? Write me.
RULE: Feet grow | moves to Picked up | Hi {first}, small feet grow a size in four months. Should I write you when it's time to measure again?
TEAM: Counter | in
TEAM: Measures and fits | in
TEAM: Stockroom | in
STATUS: New today: boots, from size 22 to 46. By the first snow the middle sizes are gone.
STATUS: Last pairs of the brown ones: a 28, a 33 and a 41. $35. Is one yours?
STATUS: Somebody's left shoe is on my counter. Navy, size 30. Somebody must be hopping.
FORM: What do you need? | School shoes; Something for a simcha; Boots; First shoes; Extra wide
SNIPPET: Which size | Hi {first}, let them stand on a paper, draw around the foot, and send me a picture. Both feet, they're never the same.
SNIPPET: Three days on hold | It stands here three days with your name on it. After that it goes back on the shelf.
FIRM: School | Shoes for a whole choir
FIRM: Foot doctor | Sends everybody who needs it wider
NEWS: Before school starts | Hi {first}, three weeks to school. Come this week and we measure everybody without a line. Which morning?
NEWS: Boots go down | Hi {first}, boots are $45 now. Take one size up, and next winter is done too. Which sizes?
CAREFUL: Kleegr doesn't know by itself which sizes stand on the shelf. It keeps who's waiting for which size, whose box is put away, and who heard that it came.
HEARS: shoe store, shoe stores, shoes, sell shoes, shoe shop, footwear, sneakers, sneaker store, childrens shoes, kids shoes, ladies shoes, mens shoes, boots | slippers, orthopedic shoes
`;
