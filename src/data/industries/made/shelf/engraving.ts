export default `
KIND: order
TRADE: Engraving and silver | Engraves becher, menorahs, awards and plaques, and polishes and fixes silver
NAME: Name on It
WORK: Engraving | Engravings
STEP: Came in; Names on paper; Price is out; At the machine; In the box; Picked up; Gave it plain
WAITS: Price is out | At the machine
PRICE: Name on one piece | 35 | 20 | A becher, a watch, a knife, in Hebrew or English
PRICE: Silver cup with a name | 260 | 30 | A becher or a baby cup, in a velvet box
PRICE: Polish old silver | 85 | 60 | From a menorah the wax comes out too
PRICE: 25 awards with names | 1450 | 240 | Glass, your logo, every name checked twice
PRICE: Solder a loose leg or arm | 70 | 45 | For candlesticks, trays and menorahs
EXTRA: One more line | 15
EXTRA: Velvet box | 18
QUIET: a silver tray with Hebrew letters | 420 | 12 | Hi {first}, the silver tray is still here. What name should I put on? | I wasn't sure how the kallah spells it! Now I asked. Do it, yes! | They didn't know how the kallah spells her name.
OWES: awards for a company dinner | 1160 | 28 | Just paid it. And my own award says I'm always on time!
CLAIM: a second bar mitzvah becher | 185 | There's a letter missing in the name! I want a new one for free. | We engrave exactly what you write here. Silver can't be erased. | Oh no, I wrote it like that myself. Ok, I'm paying.
CALL: The bar mitzvah is tonight and there's no name on the becher. Can you still do it? | A becher for tonight
LIST: Pieces on the tray | Piece
COLUMN: Needed by | date
COLUMN: What it says | text
COLUMN: Letters | choice | Hebrew/English/Both/None
COLUMN: Price | money
STANDS: Waits for the spelling/At the machine/Being polished/In the box/Picked up
ROW: Bar mitzvah becher | 0 | Full name, one line | Hebrew | 260 | Being polished
ROW: Old family menorah | -2 | Nothing, one arm is loose | None | 155 | Being polished
ROW: Candle tray for a kallah | 1 | Her name, with a question mark | Hebrew | 420 | Waits for the spelling
ROW: Watch for a retirement | 2 | Thirty years, and thank you | English | 55 | At the machine
ROW: Spelling bee trophy | 4 | First place, sixth grade | English | 48 | At the machine
ROW: Baby cup with a handle | 3 | Name and birthday | Both | 95 | Waits for the spelling
ROW: Challah knife | 6 | Two words on the handle | Hebrew | 65 | At the machine
ROW: Silver esrog box | 0 | The family name | Hebrew | 380 | In the box
ROW: Brass plate for a door | -4 | Name and title | English | 60 | Picked up
ACT: Waits for the spelling | I have the spelling | At the machine | Hi {first}, thank you, I have the spelling. Your {what} goes on the machine today. | Read it back to me once more, please
ACT: At the machine | It's engraved | Being polished | Hi {first}, your {what} is engraved, every letter. Now it only gets its shine. | Send me a picture!
ACT: Being polished | It's in the box | In the box | Hi {first}, your {what} is ready, {price}. Hold it with the cloth, not your fingers. | I'm coming in with gloves on!
ACT: In the box | Picked up | Picked up | Hi {first}, enjoy it! If your {what} gets dark, no toothpaste please. Bring it here. | How do you know about the toothpaste?
MESS: Is the becher ready? The car is running and the simcha starts at seven | 1 | You take off the gloves and open eleven little boxes.
PAPER: Spelling slip | We engrave exactly what you write here. Silver can't be erased. A new piece costs what a new piece costs, a new line is $15.
HELLO: Do you have the piece already, or do you pick one here?
ASKS: Hi, can you put four grandchildren's names on one cup? How much is that?
JOB: a bar mitzvah watch, engraved | 45 | 1
JOB: forty medals for a school | 640 | 1
JOB: a menorah black from the attic | 85 | 1
JOB: key chains with a logo | 520 | 2
JOB: a tray for a chasuna | 390 | 2
JOB: a plaque for a new building | 780 | 3
JOB: kiddush cups for six grandsons | 1440 | 3
JOB: a ring with a date inside | 50 | 4
JOB: candlesticks that wobble | 140 | 5
JOB: a cake knife with two names | 65 | 6
JOB: a gift that couldn't wait | 35 | 7
VISIT: Pick a silver cup
VISIT: Write down six names
VISIT: Bring in old candlesticks
VISIT: Choose the letters
VISIT: Go over forty school medals
VISIT: Pick up the awards
VISIT: Look at a dented tray
CALENDAR: Pick a piece
CALENDAR: Bring it in
CALENDAR: Pick up
CHAT: whatsapp | Is the wax going to come out of the little holes? | All of it. Warm water and patience, $85 with the polish | I've been at it with a toothpick since yesterday
CHAT: sms | Does a long name fit on a small becher? | Up to fourteen letters in one line. Longer goes on two | It's sixteen, then two lines
CHAT: email | We need 25 awards for a dinner in two weeks. What do you need from us? | $1,450. The logo and the list of names, spelled the way they like it | List is attached
CHAT: whatsapp | Is this real silver? It was in a drawer | Send me a picture of the bottom, there's a stamp | I see three numbers
CHAT: webchat | Do you engrave on glass too?
CHAT: sms | Can I still add the date under the name?
CHAT: instagram | How much is the tray from your picture?
TICKET: Name isn't in the middle | It's a little too far to the left. Can you even fix that?
TICKET: Dark again | I polished it before Chanukah and it's black again. What am I doing wrong?
TICKET: Box is too small | The Chanukah menorah doesn't fit back in the box with the arm fixed.
TASK: Ask how the kallah spells it
TASK: Solder the menorah arm
TASK: Check 25 names against the list
TASK: Order small velvet boxes
TASK: New diamond tip for the machine
TASK: Count the becher in the window
TASK: Polish everything in the window
PROJECT: Letters on the wall | Every kind of lettering engraved on one plate, so people point at it.
PROJECT: Gifts before Chanukah | Thirty menorahs and becher that only need a name.
REVIEW: 5 | They called me about one letter before they started. It was wrong on my paper.
REVIEW: 5 | I didn't know our menorah was silver. I thought it was black.
REVIEW: 4 | Beautiful letters. I waited half an hour, but in front of nice things.
REVIEW: 5 | 25 awards, 25 names, no mistakes. Our office never managed that.
REVIEW: 2 | Good engraving, but I came for it and nobody found my box.
KNOW: How fast can you put on a name? | One name takes 20 minutes, $35. Before the holidays, one day.
KNOW: How many letters fit on a cup? | Fourteen in one line. A second line is $15 more.
KNOW: What do you need from me? | The name on paper, in the letters you want. We copy it one to one.
KNOW: Do you engrave things I bought somewhere else? | Yes, $35 for a line. Bring it with the box.
KNOW: Can you do a whole school? | Yes. From ten pieces it's $16 each, with the name.
GAP: Can you copy my grandfather's handwriting onto silver?
GAP: Do you buy old silver by weight?
RULE: Two more days | 2 days before Needed by | Hi {first}, you need your piece in two days. If one letter should change, today is the day.
RULE: On the machine | moves to At the machine | Hi {first}, your piece goes on the machine now. You get a picture when it's done.
RULE: Shine once a year | moves to Picked up | Hi {first}, once a year we polish it for you, $25. Only write "shine".
TEAM: Counter | in
TEAM: Machine | in
TEAM: Solder and polish | in
STATUS: This menorah was black this morning. Same menorah.
STATUS: Upsherin, bar mitzvah, vort: putting the name on a present takes twenty minutes.
STATUS: Please, never toothpaste. I see it from the door.
FORM: What do you want on it? | One name; Name and date; A logo; Nothing, only polish; Help me choose
SNIPPET: Send the name | Hi {first}, write the name on paper, the way it should look, and send me a picture of it.
SNIPPET: Taking care of silver | A soft cloth, warm water, dry it right away. No toothpaste, no steel wool, no dishwasher.
FIRM: School | Trophies and medals, every June
FIRM: Office | Awards for the yearly dinner
NEWS: Bring the silver | Hi {first}, two quiet weeks here. Bring all the silver now, five pieces polished for $150.
NEWS: Awards for June | Hi {first}, medals for the end of the year? Send the list early, and every name is checked twice.
CAREFUL: Kleegr doesn't check how a name is spelled. It keeps what the customer wrote, word for word, and tells people when their piece is in the box.
HEARS: engraving, engraver, engrave, engraved, silver store, silversmith, becher, menorahs, trophies, awards and plaques, trophy shop, silver polishing | silver, awards, plaques, medals
`;
