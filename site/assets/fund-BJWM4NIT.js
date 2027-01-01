const e=`
KIND: cases
TRADE: A fund that helps homes | Coats in the winter, school bags in the summer, food before the holidays
NAME: Warmbrook Fund
WORK: Promise | Promises
STEP: Said it; Reminded; Half came; A day is set; It came; Every year; Not this time
WAITS: Half came | A day is set
PRICE: One coat | 36 | 15 | Warm, new, with a zipper that closes
PRICE: Five coats | 180 | 15
PRICE: Ten coats | 360 | 15
PRICE: One school bag, packed | 54 | 15
PRICE: A holiday box | 72 | 15 | For one home
PRICE: Every month | 36 | 15
QUIET: ten coats, like last winter | 360 | 18 | Hi {first}, last winter your ten coats were all gone in two evenings. Should we count on you again? | Of course! I thought I did it already. | They thought they gave already.
OWES: what was said at the evening | 360 | 30 | Just sent it. It was on my desk under the bills!
CLAIM: a promise from the evening | 180 | Did I say 180? I remember 18 | At the evening you wrote down: five coats, $180. | My handwriting, I see it. Then it's 180!
CALL: Hi, I have a few coats, almost new. Where do I bring them? | Brings coats
LIST: Gifts | Gift
COLUMN: Day | date
COLUMN: For | choice | Coats/School bags/Holiday food/Where it's needed
COLUMN: How | choice | Card/Card, every month/Check/Cash
COLUMN: How much | money
STANDS: Said it/Came in/Letter is written/Thanked
ROW: Five coats | -2 | Coats | Card | 180 | Came in
ROW: Ten coats | -3 | Coats | Card | 360 | Came in
ROW: Coats, a check | -2 | Coats | Check | 1000 | Came in
ROW: Where it's needed | -4 | Where it's needed | Check | 500 | Letter is written
ROW: Holiday food | -11 | Holiday food | Card | 180 | Thanked
ROW: Every month | -1 | Where it's needed | Card, every month | 36 | Thanked
ROW: School bags | 2 | School bags | Check | 540 | Said it
ROW: Coats from a store | -7 | Coats | Check | 1800 | Thanked
ACT: Said it | It came in | Came in | Thank you, {first}! It came in today, and it goes to coats. | Good. Use it where it's cold
ACT: Came in | The letter is written | Letter is written | Hi {first}, a real letter is on the way to you, with a stamp. | I like letters
ACT: Letter is written | Thanked | Thanked | Hi {first}, thank you once more. Twenty children are warm because of you. | Twenty! I tell my wife
MESS: Did my check come in? I never heard anything | 3 | The storage room is full of boxes, and the phone is on top of the highest one.
PAPER: Helping us | Whoever drives or packs never says who lives behind a door. A home is a number, and it stays a number.
HELLO: Do you want to bring something, give something or help?
ASKS: Hi, I have two evenings free. Can I help with the packing?
JOB: said it at the evening | 360 | 1
JOB: when the winter starts | 1000 | 1
JOB: like last year | 360 | 1
JOB: reminded once | 250 | 2
JOB: wants to pay in two parts | 1800 | 2
JOB: the other half | 270 | 3
JOB: a store gives what its men give | 1800 | 4
JOB: ten coats and ten more | 720 | 5
JOB: a class collected | 180 | 5
JOB: every winter | 500 | 6
JOB: not this time | 1000 | 7
VISIT: Packing, 12 helpers
VISIT: Talk with a donor
VISIT: Coats come in
VISIT: Packing, the sizes 4 to 8
VISIT: Drivers, who takes which doors
VISIT: Two pallets at the back door
VISIT: Talk about the summer
CALENDAR: Packing evenings
CALENDAR: The coat drive
CALENDAR: Talks with donors
CHAT: whatsapp | Do you take coats that were worn one winter? | Yes, when the zipper closes and it's clean. The door in the back, until 5 | Good, I have three
CHAT: sms | What time is the packing? | At 7, and we finish by 9. There's soup | You could have started with the soup
CHAT: whatsapp | I can drive, but only with a small car | A small car is four doors. That helps a lot | Put me down
CHAT: email | Our class collected $180 in coins. How do we bring it to you? | Mazel tov to the class! Any day until 5, and we show them the coats | They want to count it again first
CHAT: webchat | Can I give every month and stop when I want?
CHAT: sms | I have ten hats too, do you take hats?
CHAT: whatsapp | Is it only for children?
TICKET: No letter came | I gave before the holidays and no letter came. My bookkeeper asks.
TICKET: The door in the back was closed | I stood there at 4:30 with two bags.
TICKET: Two reminders | I already sent it, and then a second reminder came.
TASK: Count hats and gloves
TASK: Soup for Wednesday
TASK: Tape and markers for the storage room
TASK: Ask the store for forty boxes
TASK: Write the class a thank you
TASK: Key for the back door
TASK: Who drives on Thursday
PROJECT: The coat drive | 412 coats out in two evenings. Who packs, who drives, which sizes are missing.
PROJECT: School bags in the summer | Who gives, what goes into a bag, and by when.
REVIEW: 5 | I brought three coats, and they remembered my name the next year.
REVIEW: 5 | One short letter a year, and you know what came of it.
REVIEW: 5 | I packed one evening and came back for four.
REVIEW: 4 | Good people. The door in the back is hard to find.
REVIEW: 5 | You give, somebody says thank you, and nobody makes a big thing out of it.
KNOW: Where do I bring coats? | 90 Highview Road, the door in the back, Sunday to Thursday 10 to 5.
KNOW: What do you take? | New or like new, clean, with a zipper that closes.
KNOW: How can I give? | On our page, once or every month. Or a check to Warmbrook Fund.
KNOW: How can I help? | Pack on a Wednesday evening, or drive. You don't need a big car.
KNOW: Who gets it? | That we don't say. A home is a number by us, and only one person knows more.
GAP: Do you take strollers?
GAP: Can a whole class come to pack?
TEAM: Homes and what they need | in
TEAM: Helpers and drivers | out
TEAM: Donors and letters | in
STATUS: 280 coats are out. 60 children still wait, most of them size 4 to 8.
STATUS: Wednesday at 7 we pack. Bring nothing, only yourself.
STATUS: Zippers! Who can fix a zipper? We have eleven.
FORM: How do you want to help? | Pack; Drive; Bring coats; Call people; Give
SNIPPET: Where to bring coats | 90 Highview Road, the door in the back, Sunday to Thursday 10 to 5. New or like new, with a zipper that closes.
SNIPPET: How to give | You can give right here, once or every month. A check goes to Warmbrook Fund, 90 Highview Road.
FIRM: Clothing store | Coats with the tags on
FIRM: School | A class that collects
NEWS: What your coats did | Hi {first}, 412 coats went out last winter, 31 more than the year before. The smallest was size 2. Thank you for your part in it.
NEWS: School bags | Hi {first}, in the summer we pack school bags. One packed bag is $54, with pencils that are really sharp.
CAREFUL: Kleegr doesn't say who gets help, and nobody writes it in. It keeps who gave, who was thanked, and who said he would.
`;export{e as default};
