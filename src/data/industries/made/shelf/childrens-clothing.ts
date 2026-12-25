export default `
KIND: shop
TRADE: Children's clothing store | Sells children's clothes, from baby knits to boys' suits, and finds the missing size
NAME: Button Row
WORK: Order | Orders
STEP: Asked for a size; Looking for it; Knows the price; Size is coming; Put away; Picked up; Bought in the city
WAITS: Knows the price | Size is coming
PRICE: Weekday outfit | 48 | 15 | Shirt and skirt, or shirt and pants
PRICE: Dress for a simcha | 95 | 20
PRICE: Boy's suit, made shorter | 165 | 30 | Sizes 4 to 18
PRICE: School sweaters, a class | 1040 | 45 | 26 pieces with the school's name
PRICE: Baby knit set with a hat | 58 | 15
EXTRA: Matching bow | 9
EXTRA: Gift box with a ribbon | 5
QUIET: matching outfits for six children | 540 | 12 | Hi {first}, your six matching outfits still hang here. Should I keep them for you? | I was missing the baby's size! It's 12 months. Yes, all six! | They didn't know the baby's size yet.
OWES: four winter coats | 380 | 15 | Just paid it. One coat is lost already, don't ask!
CLAIM: a boy's suit, made shorter | 165 | The pants are too short on him now! I'm not paying for this. | We shorten where you tell us. After that it can't come back. | That's my signature, yes. How did he grow in two weeks?
CALL: Hi, do you have white shirts for a boy of nine, and one for his father? | White shirts, size 9
LIST: Bags on hold | Bag
COLUMN: Needed for | date
COLUMN: Missing | text
COLUMN: Hangs on | choice | Rack 1/Rack 2/Behind the counter
COLUMN: Price | money
STANDS: Looking for a size/Size is coming/At the tailor/Put away/Picked up
ROW: Navy dress, size 6 | 1 | Size 6, all others are here | Behind the counter | 95 | Size is coming
ROW: Three boys' vests, gray | -1 | Size 12 | Rack 2 | 126 | Size is coming
ROW: Bar mitzvah suit, dark blue | 4 | Pants two inches shorter | Rack 1 | 220 | At the tailor
ROW: Cream sweaters, four sizes | 6 | Size 3 and the baby's | Rack 2 | 192 | Looking for a size
ROW: Winter coat, size 8 | 0 | Nothing | Rack 1 | 110 | Put away
ROW: Pleated skirts, a dozen | 9 | Size 10, three pieces | Behind the counter | 384 | Looking for a size
ROW: Baby knit set in white | 2 | Nothing | Behind the counter | 58 | Put away
ROW: Velvet dress with a collar | 3 | A smaller belt | Rack 1 | 118 | At the tailor
ROW: Knee socks, two dozen | -2 | Nothing | Rack 2 | 96 | Picked up
ACT: Looking for a size | Found one, order it | Size is coming | Hi {first}, I found the missing size for your {what}. Three days, and it's here. Do you want it? | Yes! Don't give it to anybody
ACT: Size is coming | The size is here | Put away | Hi {first}, the size came! Your {what}: in a bag with your name, {price}. | You saved the whole wedding!
ACT: At the tailor | Back from the tailor | Put away | Hi {first}, back from the tailor: your {what}. Please try it on once before the big day. | This time everybody stands still, promise
ACT: Put away | Picked up | Picked up | Hi {first}, leave the tag on until you're sure. With a tag you have 14 days to change it. | Nobody here wants to take it off
MESS: Did the size 6 come? The wedding is tomorrow and she has nothing! | 1 | Eleven strollers in the store, and you're up on a ladder.
PAPER: Store slip | You can bring it back for 14 days, with the tag, for store credit. Holiday clothes, 3 days. What we shortened stays yours.
HELLO: Do we have a bag put away for you, or are you looking for something?
ASKS: Hi, do you have the same dress in 4, 7 and 10?
JOB: matching dresses for cousins | 760 | 1
JOB: a white shirt, slim, size 14 | 28 | 1
JOB: school skirts for three girls | 126 | 1
JOB: a first suit, size 3 | 120 | 2
JOB: a navy sweater with buttons | 52 | 2
JOB: outfits for a family picture | 465 | 3
JOB: sweaters for a whole class | 1040 | 3
JOB: a coat that lasts two winters | 130 | 4
JOB: a baby set for a bris | 58 | 5
JOB: vests for three boys | 126 | 6
JOB: the dress from the window | 145 | 7
VISIT: Try on a boy's suit
VISIT: Pick up four coats
VISIT: Match dresses for five girls
VISIT: Pin the pants, again
VISIT: Choose sweaters for a school
VISIT: Pick up the baby set
VISIT: Try the dress, bring shoes
CALENDAR: Try it on
CALENDAR: Tailor
CALENDAR: New goods
CHAT: whatsapp | Do you have this in burgundy? The kallah's side is all burgundy | In a 4 and a 6. The 8 comes this week | Put all three away please
CHAT: sms | She's 7 but small. Which size do I take? | Take the 6. If it's wrong, you have 14 days with the tag | Perfect, a 6 then
CHAT: whatsapp | How long can you hold the bag? | Three days, and a week if you write me | I'm coming before that, I promise
CHAT: email | Can you make sweaters with our school's name, 26 pieces? | Yes, $40 each, ready in three weeks. I need the sizes | The teacher is making the list
CHAT: webchat | Are the winter coats on sale already?
CHAT: instagram | The one on the left, in a 2, is it still there?
CHAT: whatsapp | I lost the tag but I never used it. Can I still change it?
TICKET: Button came off | The top button came off before we even got to the hall. Can you send me one?
TICKET: Two different navy | The skirt and the sweater are both navy, and next to each other they're not the same navy.
TICKET: Two sizes in one bag | There's one size 5 and one size 8 in the bag. I have twins.
TASK: Call the factory about size 6
TASK: Steam the velvet dresses
TASK: Bring three suits to the tailor
TASK: Hang back what's in the fitting room
TASK: Count white shirts, all sizes
TASK: Picture of the new window
TASK: Find the other left shoe
PROJECT: Pesach season | What gets ordered in which colors, and who works the late nights.
PROJECT: One rack for the school | Every size of the uniform in one place, all year.
REVIEW: 5 | I sent a list with seven kids and seven sizes. It was ready in one bag.
REVIEW: 5 | They told me the dress is nicer without the bow. The bow costs $9.
REVIEW: 4 | Lovely clothes. Before Yom Tov you can't get in with a stroller.
REVIEW: 5 | The size wasn't there, and they wrote me the minute it came.
REVIEW: 2 | I drove there for a suit they put away, and it hung on the wrong rack.
KNOW: How long can I bring it back? | 14 days, with the tag, for store credit. Holiday clothes, 3 days.
KNOW: How long do you hold something? | Three days. Write us, and it's a week.
KNOW: How much is it to shorten a suit? | It's in the price. It takes four days.
KNOW: Can you get a size you don't have? | Mostly yes, in three to five days. You pay when it's here.
KNOW: Do you have the school uniforms? | Yes, sizes 4 to 16. A sweater is $40 with the name on it.
GAP: Do you take back last year's coats?
GAP: Can you bring a few sizes to my house to try on?
RULE: Try it on today | 1 day before Needed for | Hi {first}, tomorrow is the big day. Try everything on today, also the shoes. I'm still here if a button is missing.
RULE: Your bag hangs here | moves to Put away | Hi {first}, your bag hangs here with your name on it. I keep it three days. Need longer? Write me.
RULE: Next size up | moves to Picked up | Hi {first}, wear it well! Should I write you when the next season comes in their sizes?
TEAM: Counter | in
TEAM: Fitting room | in
TEAM: Stockroom | in
STATUS: New today: burgundy, from 3 months to size 14. By Thursday the middle sizes are gone.
STATUS: Last pieces of the gray coat: a 4, a 7 and a 12. $60. Is one yours?
STATUS: Somebody's left shoe is on my counter. Navy, size 11. Somebody must be hopping.
FORM: What do you need? | Matching outfits; A boy's suit; Something for a baby; School clothes; One missing size
SNIPPET: Which size | Hi {first}, write me the age and which size fits now. If it's in between, take the bigger one.
SNIPPET: Three days on hold | It hangs here three days with your name on it. After that it goes back on the rack, somebody's always crying for that size.
FIRM: School | Sweaters and skirts with a name
FIRM: Photographer | Matching outfits for family pictures
NEWS: Yom Tov clothes are in | Hi {first}, the new season is on the racks. Write me ages and colors, and I put a bag together before it gets wild.
NEWS: Coats go down | Hi {first}, winter coats are $60 now. Take one size up, and next winter is done too. Which sizes?
CAREFUL: Kleegr doesn't know by itself which sizes hang on the rack. It keeps who's waiting for which size, whose bag is put away, and who heard that it came.
HEARS: children's clothing, childrens clothing, kids clothing, kids clothes, children's clothes, childrens clothes, clothes for kids, baby clothes, boys suits | girls dresses, school uniforms, clothing store
`;
