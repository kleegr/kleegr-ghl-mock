export default `
KIND: shop
TRADE: Judaica and seforim store | Sells seforim, silver and gifts, puts names on them and wraps them
NAME: Gilt Edge Seforim
WORK: Order | Orders
STEP: Asked for it; Showed three; Knows the price; On order; On the shelf; Picked up; Got it as a present
WAITS: Knows the price | On order
PRICE: Leather siddur with a name | 68 | 15 | The name in gold or silver
PRICE: Silver becher with a plate | 185 | 15
PRICE: Set of Shas, large | 1150 | 20 | 20 volumes, brought to the house
PRICE: Siddurim for a class, each | 14 | 20 | From 20 pieces, every name on the cover
PRICE: Name in gold on a cover | 12 | 10
EXTRA: Gift wrap with a card | 6
EXTRA: Clear cover for a siddur | 3
QUIET: a set of Shas for a chosson | 1150 | 21 | Hi {first}, the Shas for the chosson is still on hold. Should I wrap it? | Nine cousins are paying together, one forgot. Now it's all here. Yes, wrap it! | They were waiting for one cousin to pay in.
OWES: 26 siddurim for the first grade | 364 | 28 | Just paid. The siddur party was so nice, the bill stayed in the hall!
CLAIM: a white siddur with a name | 80 | There's a yud missing in the name! Make me a new one, for free. | The name goes on exactly as it's written here. Please read it twice. | Oy, that's my own handwriting. I left out the yud!
CALL: I need a present for a bar mitzvah boy who has everything. What do people give? | A present, bar mitzvah boy
LIST: Orders and presents | Order
COLUMN: Needed for | date
COLUMN: Name on it | text
COLUMN: Lies on | choice | Gold shelf/Wrapping table/Back room
COLUMN: Price | money
STANDS: On order/At the gold press/To wrap/At the counter/Picked up
ROW: White leather siddur | 2 | Kallah's name, gold | Gold shelf | 80 | At the gold press
ROW: Brown Chumash set | -1 | Volume 3 didn't come yet | Back room | 145 | On order
ROW: Silver becher with a plate | 0 | No name, only a card | Wrapping table | 191 | To wrap
ROW: Machzorim, set of five | 8 | Last name, silver | Back room | 172 | On order
ROW: Tehillim, forty small ones | 5 | Family name on all of them | Gold shelf | 260 | At the gold press
ROW: Challah board with a knife | 1 | New couple's name | Wrapping table | 128 | To wrap
ROW: Blue Shas, volume 7 | 6 | None, only the volume | Back room | 58 | On order
ROW: Silver candlesticks, low pair | 0 | None | Wrapping table | 340 | At the counter
ROW: Set of Shas, travel size | -3 | Chosson's name, gold | Back room | 495 | Picked up
ACT: On order | It came in | At the gold press | Hi {first}, your {what} came in! If a name goes on it, read the spelling once more. | Read it three times. It's right
ACT: At the gold press | The name is on | To wrap | Hi {first}, the name is on your {what}, letter by letter like on the slip. Now we wrap it. | Beautiful. The big bow, please
ACT: To wrap | Wrapped, bring it out | At the counter | Hi {first}, your {what}: wrapped, with a card on it. Stop at the door, we hand it to you. | You saved me a parking ticket!
ACT: At the counter | Picked up | Picked up | Hi {first}, mazel tov! Somebody had the same idea? Without a name you can change it, 30 days. | They got two the same. I'm coming!
MESS: Is my becher wrapped? I'm double parked and the bris starts at ten! | 3 | You drop the ribbon and look through eleven boxes in gold.
PAPER: Order slip | The name goes on exactly as it's written here. With a name on it, it can't come back. Without a name, 30 days, unopened.
HELLO: Are you looking for a present, or does an order wait for you here?
ASKS: Hi, do you put names on siddurim? How long does it take?
JOB: a present for a teacher | 45 | 1
JOB: a becher for a baby | 95 | 1
JOB: siddurim for 26 girls | 364 | 1
JOB: a bookcase full, new couple | 2400 | 2
JOB: Haggados, all the same | 144 | 2
JOB: a leather set for a chosson | 540 | 3
JOB: prizes for a mesivta | 780 | 3
JOB: a missing volume 12 | 58 | 4
JOB: a challah cover with names | 110 | 5
JOB: a silver esrog box | 460 | 6
JOB: a Shas for a bar mitzvah | 1150 | 7
VISIT: Choose a present together
VISIT: Pick up 26 siddurim
VISIT: Show three bechers
VISIT: Check a name before gold
VISIT: Choose prizes for a cheder
VISIT: Pick up a Shas, two boxes
VISIT: Look at new Haggados
CALENDAR: Pick up
CALENDAR: Publishers
CALENDAR: School orders
CHAT: whatsapp | Did anybody buy him the large Shas already? I don't want to be the second one | Somebody asked, nobody bought. Should I put it away for you? | Yes, before my uncle gets there
CHAT: sms | What can I get for about $50 for a rebbi? | A leather notebook with the name, $44, wrapped | Take that. Two of them
CHAT: whatsapp | Is it the big print or the small print? | Big. I'll take a picture of a page with my finger next to it | Thank you, that helps my father
CHAT: email | We need prizes for 80 boys, between $5 and $8 each. What do you have? | Six ideas attached, with prices. Everything's here, only the clocks take a week | We'll take the third one
CHAT: webchat | Do you have the new sefer that everybody talks about?
CHAT: whatsapp | Can the name still go in silver and not in gold?
CHAT: sms | We got three of the same becher. Can we change two?
TICKET: Pages are upside down | Pages 40 to 56 in volume 2 are upside down. Can I get another one?
TICKET: Wrong card on the gift | We got a card that says happy birthday to somebody we don't know. Who got ours?
TICKET: Box is missing | The becher is beautiful, but it came in a bag and not in the velvet box.
TASK: Call the publisher about volume 3
TASK: New gold foil, last roll
TASK: Read the class list again
TASK: Polish the window silver
TASK: Order boxes for bechers
TASK: Ask who paid in for the Shas
TASK: Put the Haggados in front
PROJECT: Class orders | Every school with its list, names spelled and signed, before the siddur parties start.
PROJECT: Shelf for new couples | Couples pick what they want, and nobody buys the same thing twice.
REVIEW: 5 | They stopped the gold press because one letter looked wrong. It was wrong.
REVIEW: 5 | I said fifty dollars and a rebbi who has everything. Two minutes later it was wrapped.
REVIEW: 4 | They have every sefer. You need time to find the way back out.
REVIEW: 5 | 28 siddurim with 28 names, and not one mistake.
REVIEW: 2 | Volume 3 took five weeks, and I was the one who had to ask.
KNOW: How long does it take to put a name on? | One day, $12. For a whole class, five days.
KNOW: Can I change a present? | 30 days if it's closed and has no name on it.
KNOW: How much is a Shas? | From $495 for the travel size to $1,150 for the large one, wrapped.
KNOW: Can you get one missing volume? | Mostly yes, $58 and about two weeks. Send a picture of the back.
KNOW: Do you wrap? | Yes, $6 with a card. We write what you tell us.
GAP: Do you buy old seforim from an attic?
GAP: Can you ship a present to a chosson in London?
RULE: It's for tomorrow | 1 day before Needed for | Hi {first}, the big day is tomorrow. If your present isn't in your hands yet, write me and we bring it to the door.
RULE: It lies on the shelf | moves to On the shelf | Hi {first}, your order lies on the shelf with your name on it. When do you come by?
RULE: The next simcha | moves to Picked up | Hi {first}, thank you! I wrote down what you gave, so next time you don't give the same again.
TEAM: Counter | in
TEAM: Gold press and wrapping | in
TEAM: School orders | in
STATUS: The first Haggados of the year are here. Yes, I know it's still winter.
STATUS: Three people asked today what to give a rebbi. Here's what all three took: $44.
STATUS: One letter. Read the name twice before you send it to us. Then once more.
FORM: Who is it for? | A bar mitzvah boy; A chosson or kallah; A teacher or rebbi; A baby; A whole class
SNIPPET: Write the name | Hi {first}, please write the name in Hebrew letters, exactly how it should stand on it. I press what you send.
SNIPPET: What do people give? | Up to $50 a leather notebook, up to $100 a small becher, over that a set. I wrap it for you.
FIRM: Cheder | Siddurim with names, every winter
FIRM: Yeshiva | Prizes and seforim by the box
NEWS: Siddur parties | Hi {first}, siddurim with names take five days for a class. Send me the list now, before every school comes in the same week.
NEWS: Haggados are here | Hi {first}, the new Haggados are in, from $8. Everybody wants the same one the week before Pesach. Should I put some away?
CAREFUL: Kleegr keeps the orders, the names as they were written, and who waits for which volume. A question of what one should do goes to a rabbi, never to the AI.
HEARS: judaica, seforim, seforim store, sefarim, sforim, jewish books, siddurim, jewish gifts, book store, bookstore | books, silver gifts, becher
`;
