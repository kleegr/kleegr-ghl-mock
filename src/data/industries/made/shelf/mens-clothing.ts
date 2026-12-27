export default `
KIND: shop
TRADE: Men's clothing store | Sells suits, shirts, hats and coats for men, and has them fitted
NAME: Second Button Menswear
WORK: Order | Orders
STEP: Asked for a size; Looking for it; Knows the price; Size is coming; Put away; Picked up; Bought in the city
WAITS: Knows the price | Size is coming
PRICE: Suit, two pants | 320 | 45 | Fitting is in the price
PRICE: White shirts, six | 168 | 15 | Regular or slim
PRICE: Hat, with its box | 240 | 30 | We shape it for you
PRICE: Winter coat, long | 380 | 20
PRICE: Suit for a chosson | 690 | 60 | Two fittings, ready in three weeks
EXTRA: Second pair of pants | 85
EXTRA: Tie | 28
QUIET: a suit for a simcha | 320 | 12 | Hi {first}, your navy suit still hangs here, size 42. Should I keep it? | I started eating less, that's why I waited! It's still 42. Keep it! | They hoped for one size smaller.
OWES: suits for three brothers | 960 | 15 | Just paid it. One pair of pants is ripped already, don't ask!
CLAIM: pants made shorter | 320 | They're too short now! I'm not paying for that. | We shorten where you tell us. After that it can't come back. | That's my signature, yes. I stood on my toes.
CALL: Hi, do you have a black suit in a 40 long, by Thursday? | Suit, two pants, 40 long
LIST: Suits on hold | Suit
COLUMN: Needed for | date
COLUMN: Missing | text
COLUMN: Hangs on | choice | Rack 1/Rack 2/Behind the counter
COLUMN: Price | money
STANDS: Looking for a size/Size is coming/At the tailor/Put away/Picked up
ROW: Black suit, 40 long | 1 | 40 long, a 40 regular is here | Behind the counter | 320 | Size is coming
ROW: Navy suit, 42 | -1 | Second pants | Rack 2 | 405 | Size is coming
ROW: Suit for a chosson | 4 | Sleeves half an inch | Rack 1 | 690 | At the tailor
ROW: Three suits for three brothers | 6 | A 36 slim | Rack 2 | 960 | Looking for a size
ROW: Long winter coat, 44 | 0 | Nothing | Rack 1 | 380 | Put away
ROW: White shirts, a dozen | 9 | Neck 17, sleeve 36 | Behind the counter | 336 | Looking for a size
ROW: Hat, size 59 | 2 | Nothing | Behind the counter | 240 | Put away
ROW: Bar mitzvah suit, first one | 3 | Pants two inches shorter | Rack 1 | 220 | At the tailor
ROW: Six ties for a wedding | -2 | Nothing | Rack 2 | 168 | Picked up
ACT: Looking for a size | Found one, order it | Size is coming | Hi {first}, I found your size: {what}. Three days, and it's here. Do you want it? | Yes! Don't give it to anybody
ACT: Size is coming | The size is here | Put away | Hi {first}, it came! Your {what}: hangs here with your name, {price}. | You saved the wedding!
ACT: At the tailor | Back from the tailor | Put away | Hi {first}, back from the tailor: your {what}. Please try it on once before the big day. | I come after work
ACT: Put away | Picked up | Picked up | Hi {first}, leave the tag on until you're sure. With a tag you have 14 days to change it. | I'm wearing it already
MESS: Is the 40 long here? The wedding is tomorrow and I have nothing! | 1 | Four boys want suits, and your mouth is full of pins.
PAPER: Store slip | You can bring it back for 14 days, with the tag, for store credit. We shorten where you tell us. After that it can't come back. A hat that was shaped stays yours.
HELLO: Do we have something put away for you, or are you looking for something?
ASKS: Hi, do you have a black suit, 38 short, and a hat to go with it?
JOB: suits for four brothers | 1280 | 1
JOB: a first hat | 240 | 1
JOB: six shirts, slim, neck 15 | 168 | 1
JOB: a long coat that fits | 380 | 2
JOB: a suit in a 52 | 340 | 2
JOB: suits for a whole wedding party | 3200 | 3
JOB: a gray suit for the office | 320 | 3
JOB: a vest for an old suit | 95 | 4
JOB: a chosson with two fittings | 690 | 5
JOB: ties, all the same | 168 | 6
JOB: a hat that got rained on | 35 | 7
VISIT: Try on a suit
VISIT: Pin the pants
VISIT: Second fitting for a chosson
VISIT: Shape a hat
VISIT: Pick up a coat
VISIT: Fit three brothers
VISIT: Pick up twelve shirts
CALENDAR: Try it on
CALENDAR: Tailor
CALENDAR: New goods
CHAT: whatsapp | Do you have this in charcoal? The other boy has black | In a 38 and a 44. The 42 comes this week | Put the 42 away please
CHAT: sms | I'm a 41. What do I take? | The 42. We take it in for free, making it bigger we can't | Good, a 42 then
CHAT: whatsapp | How long can you hold it? | Three days, and a week if you write me | I come before that
CHAT: email | We need suits for eleven boys in a choir. Can you do that? | Yes, $190 each, ready in three weeks. I need the sizes | I measure them tomorrow
CHAT: webchat | Are the coats on sale already?
CHAT: instagram | The gray one on the left, is there a 46?
CHAT: whatsapp | I lost the tag but I never wore it. Can I still change it?
TICKET: Button came off | The top button came off before we even got to the hall. Can you send me one?
TICKET: Two different blacks | The new pants and the jacket are both black, and in the sun they're not the same.
TICKET: The hat is tight | After two hours the hat gives me a headache.
TASK: Call the factory about 40 long
TASK: Steam the new suits
TASK: Bring five suits to the tailor
TASK: Hang back what's in the fitting room
TASK: Count white shirts, all sizes
TASK: Change the window
TASK: Order hat boxes
PROJECT: The winter season | What gets ordered in which sizes, and when it has to hang here.
PROJECT: One wall of shirts | Every neck and every sleeve in one place, all year.
REVIEW: 5 | I'm a 52 and for once I had a choice.
REVIEW: 5 | They told me the cheaper one sits better. It did.
REVIEW: 4 | Very good suits. Before Yom Tov you stand on the sidewalk.
REVIEW: 5 | The size wasn't there, and they wrote me the minute it came.
REVIEW: 2 | I drove there for a suit they put away, and it hung on the wrong rack.
KNOW: How long can I bring it back? | 14 days, with the tag, for store credit. What was shortened stays yours.
KNOW: How long do you hold something? | Three days. Write us, and it's a week.
KNOW: How much is it to shorten a suit? | It's in the price. It takes four days.
KNOW: Which sizes do you have? | From 34 to 56, short, regular and long. What isn't here, we order.
KNOW: Do you clean hats? | Yes, $35. You have it back in two days.
GAP: Do you rent out suits?
GAP: Can you bring a few sizes to my house?
RULE: Try it on today | 1 day before Needed for | Hi {first}, tomorrow is the big day. Try the suit on today, with the shoes. I'm still here if a button is missing.
RULE: It hangs here | moves to Put away | Hi {first}, it hangs here with your name on it. I keep it three days. Need longer? Write me.
RULE: Shirts wear out first | moves to Picked up | Hi {first}, wear it well! Should I write you when the white shirts are three for two?
TEAM: Counter | in
TEAM: Fitting room | in
TEAM: Tailor | in
STATUS: New today: charcoal, from 36 to 54. By Thursday the middle sizes are gone.
STATUS: Last pieces of the long coat: a 38, a 44 and a 50. $240. Is one yours?
STATUS: Somebody left with the wrong hat. His is size 58 and it's on my counter.
FORM: What do you need? | A suit; Shirts; A hat; A coat; Something for a chosson
SNIPPET: Which size | Hi {first}, write me your size, how tall you are, and regular or slim. In between, take the bigger one.
SNIPPET: Three days on hold | It hangs here three days with your name on it. After that it goes back on the rack.
FIRM: Tailor | Everything that needs a needle
FIRM: Dry cleaner | Sends everybody whose suit is finished
NEWS: The new season is in | Hi {first}, the new suits hang here. Write me your size, and I put two away before it gets wild.
NEWS: Coats go down | Hi {first}, long coats are $240 now. I have your size today, on Thursday maybe not. Should I keep one?
CAREFUL: Kleegr doesn't know by itself which sizes hang on the rack. It keeps who's waiting for which size, what's put away, and who heard that it came.
HEARS: mens clothing, men s clothing, mens clothes, men s clothes, mens clothing store, mens suits, men s suits, suits, suit store, menswear, mens wear, mens store, hats, hat store, suits and hats, mens hats, mens shirts | shirts, ties, coats
`;
