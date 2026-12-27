export default `
KIND: shop
TRADE: Ladies' clothing store | Sells dresses, suits and coats for ladies, and finds the missing size
NAME: Hem and Hanger
WORK: Order | Orders
STEP: Asked for a size; Looking for it; Knows the price; Size is coming; Put away; Picked up; Bought in the city
WAITS: Knows the price | Size is coming
PRICE: Weekday dress | 118 | 20 | Sizes 2 to 24
PRICE: Dress for a simcha | 285 | 45 | Sleeves and neck closed, by you or by us
PRICE: Two piece suit | 340 | 45 | The jacket gets fitted for free
PRICE: Winter coat, wool | 395 | 20
PRICE: Skirt, pleated or straight | 78 | 15
EXTRA: Longer sleeves | 45
EXTRA: Slip for under it | 24
QUIET: a suit for a bar mitzvah | 340 | 12 | Hi {first}, your gray suit still hangs here with your name. Should I keep it? | I was waiting for my sister's color! She takes green. Yes, keep mine! | They waited to hear the sister's color.
OWES: two dresses and a coat | 410 | 15 | Just paid it. I wore the coat three times already, sorry!
CLAIM: a dress made shorter | 285 | It's too short now! I won't pay for that. | We cut where the pin is, and you see it in the mirror first. | You're right, I said one inch more. I signed under it.
CALL: Hi, do you have a navy dress in a 14, with real sleeves? | Dress for a simcha, size 14
LIST: Dresses on hold | Dress
COLUMN: Needed for | date
COLUMN: Missing | text
COLUMN: Hangs on | choice | Rack 1/Rack 2/Behind the counter
COLUMN: Price | money
STANDS: Looking for a size/Size is coming/At the seamstress/Put away/Picked up
ROW: Navy dress, size 14 | 1 | Size 14, a 12 is here | Behind the counter | 285 | Size is coming
ROW: Gray suit, size 8 | -1 | Jacket one size down | Rack 2 | 340 | Size is coming
ROW: Olive dress for a sister | 4 | Sleeves two inches longer | Rack 1 | 310 | At the seamstress
ROW: Three dresses, one color | 6 | Size 20 and size 6 | Rack 2 | 855 | Looking for a size
ROW: Wool coat, black, size 10 | 0 | Nothing | Rack 1 | 395 | Put away
ROW: Pleated skirts, two | 9 | Size 16 | Behind the counter | 156 | Looking for a size
ROW: Cream blouse with a collar | 2 | Nothing | Behind the counter | 68 | Put away
ROW: Dress for the mother of a kallah | 3 | Neck closed, sleeves done | Rack 1 | 460 | At the seamstress
ROW: Black weekday dress, size 4 | -2 | Nothing | Rack 2 | 118 | Picked up
ACT: Looking for a size | Found one, order it | Size is coming | Hi {first}, I found your size: {what}. It takes three days. Do you want it? | Yes! Don't give it to anybody
ACT: Size is coming | The size is here | Put away | Hi {first}, it came! Your {what}: hangs here with your name, {price}. | You saved my week!
ACT: At the seamstress | Back, with sleeves | Put away | Hi {first}, back from the seamstress: your {what}. Please try it on once, with your shoes. | I come today, with the shoes
ACT: Put away | Picked up | Picked up | Hi {first}, leave the tag on until you're sure. With the tag you have 14 days to change it. | I'm sure since the fitting room
MESS: Is my 14 here? The wedding is tomorrow and I have nothing to wear! | 1 | Nine people wait for two fitting rooms, and you're holding pins.
PAPER: Store slip | You can bring it back for 14 days, with the tag, for store credit. We cut where the pin is, and you see it in the mirror first. What was cut stays yours.
HELLO: Do we have something put away for you, or are you looking for something?
ASKS: Hi, do you have the same dress in a 6, a 12 and a 20?
JOB: one color for four sisters | 1140 | 1
JOB: a black dress that isn't boring | 165 | 1
JOB: a suit for the office | 340 | 1
JOB: a coat with a real collar | 395 | 2
JOB: a size 22 with sleeves | 285 | 2
JOB: dresses for a whole wedding party | 2280 | 3
JOB: a skirt to go with a jacket | 78 | 3
JOB: a robe for a gift | 95 | 4
JOB: a navy dress for the summer | 128 | 5
JOB: the dress from the window | 310 | 6
JOB: a blouse in exactly that green | 68 | 7
VISIT: Try on a suit
VISIT: Pin the sleeves
VISIT: Match dresses for four sisters
VISIT: Pick up a coat
VISIT: Second fitting, with shoes
VISIT: Choose a color for a wedding
VISIT: Pick up two skirts
CALENDAR: Try it on
CALENDAR: Seamstress
CALENDAR: New goods
CHAT: whatsapp | Do you have this in burgundy? The other side is all burgundy | In a 10 and a 16. The 12 comes this week | Put the 12 away please
CHAT: sms | I'm between a 12 and a 14. What do I take? | The 14. We take it in for free, making it bigger we can't | Smart. The 14
CHAT: whatsapp | How long can you hold it? | Three days, and a week if you write me | I come before that
CHAT: email | We are nine ladies and need one color. Can you do that? | Yes, sizes 4 to 22, ready in three weeks. I need the list | My sister makes the list tonight
CHAT: webchat | Are the coats on sale already?
CHAT: instagram | The navy one on the left, is there a 10?
CHAT: whatsapp | I lost the tag but I never wore it. Can I still change it?
TICKET: The zipper sticks | The zipper stops in the middle. I had to climb out of it.
TICKET: Two different blacks | The skirt and the jacket are both black, and in the sun they're not the same.
TICKET: The belt is missing | The dress came home without its belt.
TASK: Call the factory about size 14
TASK: Steam the new suits
TASK: Bring four dresses to the seamstress
TASK: Hang back what's in the fitting rooms
TASK: Count black skirts, all sizes
TASK: Change the window
TASK: Order more hangers
PROJECT: The winter season | What gets ordered in which sizes, and when it has to hang here.
PROJECT: One color, nine sizes | A page where a whole family picks together.
REVIEW: 5 | I'm a size 22 and for once I had a choice.
REVIEW: 5 | They told me not to take it. Then they found the right one.
REVIEW: 4 | Beautiful things. Before Yom Tov there are two fitting rooms for thirty people.
REVIEW: 5 | The size wasn't there, and they wrote me the minute it came.
REVIEW: 2 | I drove there for a dress they put away, and it hung in the other store.
KNOW: How long can I bring it back? | 14 days, with the tag, for store credit. What was cut stays yours.
KNOW: How long do you hold something? | Three days. Write us, and it's a week.
KNOW: Do you make sleeves longer? | Yes, $45. It takes four days.
KNOW: Which sizes do you have? | From 2 to 24. What isn't here, we order.
KNOW: Do you do one color for a family? | Yes. Give us three weeks and the list of sizes.
GAP: Do you take back last year's coats?
GAP: Can you bring a few sizes to my house?
RULE: Try it on today | 1 day before Needed for | Hi {first}, tomorrow is the big day. Try it on today, with the shoes. I'm still here if a button is missing.
RULE: It hangs here | moves to Put away | Hi {first}, it hangs here with your name on it. I keep it three days. Need longer? Write me.
RULE: New season | moves to Picked up | Hi {first}, wear it well! Should I write you when the new season comes in your size?
TEAM: Counter | in
TEAM: Fitting rooms | in
TEAM: Seamstress | in
STATUS: New today: navy, from size 4 to 22. By Thursday the middle sizes are gone.
STATUS: Last pieces of the gray coat: a 6, a 12 and a 20. $220. Is one yours?
STATUS: Somebody left one earring in fitting room 2. It's behind the counter.
FORM: What do you need? | Something for a simcha; A suit; A coat; Everyday things; One missing size
SNIPPET: Which size | Hi {first}, write me the size you wear now, and if it's tight anywhere. In between, take the bigger one.
SNIPPET: Three days on hold | It hangs here three days with your name on it. After that it goes back on the rack.
FIRM: Seamstress | Everything that needs a sleeve
FIRM: Shoe store | Shoes that go with a dress
NEWS: The new season is in | Hi {first}, the new dresses hang here. Write me your size, and I put three away before it gets wild.
NEWS: Coats go down | Hi {first}, winter coats are $220 now. I have your size today, on Thursday maybe not. Should I keep one?
CAREFUL: Kleegr doesn't know by itself which sizes hang on the rack. It keeps who's waiting for which size, what's put away, and who heard that it came.
HEARS: ladies clothing, ladies clothes, ladies clothing store, womens clothing, womens clothes, women s clothing, women s clothes, ladies wear, ladies dresses, womens dresses, dresses for ladies, dress store, dress stores, dresses, evening gowns, ladies suits, modest clothing, tznius clothing, ladies boutique | gowns, blouses, skirts, robes
`;
