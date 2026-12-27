export default `
KIND: out
TRADE: House cleaning | Sends cleaners to homes, every week or for one big day
NAME: Two Sponges Cleaning
WORK: Cleaning | Cleanings
STEP: Asked; We talked; Price is out; Has a day; Was cleaned; Paid; Found somebody private
WAITS: Price is out | Has a day
PRICE: Regular cleaning, four hours | 160 | 240 | The same person every week
PRICE: Deep cleaning, whole house | 440 | 480 | Two people, behind everything too
PRICE: Moving in or out | 480 | 420 | Empty, inside every cabinet
PRICE: Rental, between guests | 145 | 150 | With sheets and towels
PRICE: Inside the oven and the fridge | 75 | 60
EXTRA: A load of laundry, folded | 25
EXTRA: Windows from inside, each | 8
QUIET: a deep cleaning, six rooms | 440 | 13 | Hi {first}, should we come for the deep cleaning? You don't have to prepare anything. | I wanted to clean up first, so you don't see it. Ok, yes, come! | They wanted to clean up before you come.
OWES: a month of cleaning | 640 | 22 | Just paid it. I can see my table again, and your bill was on it!
CLAIM: inside the oven and the fridge | 75 | I thought a clean kitchen means inside the oven too! | Inside the oven and inside the fridge is $75 more. | Ok, that's fair. I saw how that oven looked.
CALL: My cleaning lady just quit, and I'm making Shabbos for twenty people. Do you have somebody? | Cleaning before Shabbos
LIST: Homes this week | Home
COLUMN: Day | date
COLUMN: Don't forget | text
COLUMN: How we get in | choice | Somebody is home/Lockbox/Neighbor has the key
COLUMN: Price | money
STANDS: Needs a cleaner/All set/On the way/In the house/Clean
ROW: House with five bathrooms | 0 | Start on the top floor | Somebody is home | 240 | In the house
ROW: House with two kitchens | 0 | Two sponges, never mix them | Somebody is home | 160 | All set
ROW: House after the painters | -1 | Dust on top of every door | Lockbox | 440 | Needs a cleaner
ROW: House with a newborn | 0 | Don't ring the bell | Somebody is home | 160 | On the way
ROW: Guest apartment in the basement | 1 | Fresh sheets are in the dryer | Neighbor has the key | 145 | All set
ROW: Small apartment upstairs | 2 | Shoes off at the door | Lockbox | 160 | Needs a cleaner
ROW: House with the white floors | 3 | No bleach, only the green bottle | Somebody is home | 200 | All set
ROW: Empty apartment before a move | 5 | Inside every cabinet | Lockbox | 480 | All set
ROW: House with a big dog | -2 | Dog stays in the yard | Neighbor has the key | 160 | Clean
ACT: Needs a cleaner | Found somebody | All set | Hi {first}, we have somebody for your {what}. And it stays the same person every time. | Somebody who isn't afraid of laundry, please
ACT: All set | On the way | On the way | Hi {first}, I'm sorry, the bus was late. Your cleaner is on the way, 15 minutes. | Ok. I'm leaving the key next door
ACT: On the way | They're inside | In the house | Hi {first}, we're in your {what} now. Is there one room that comes first today? | The kitchen. Don't look at the playroom
ACT: In the house | All clean | Clean | Hi {first}, your {what} is clean, only the floor is still wet. It's {price}. | I'm not letting anybody in
MESS: It's ten after nine and nobody is here. Is somebody coming? | 2 | You call three cleaners, and two are on the bus.
PAPER: House paper | It's $40 an hour, four hours at least. Inside the oven and inside the fridge is $75 more. Canceled on the same day, half is paid.
HELLO: Do you need somebody every week, or for one big cleaning?
ASKS: Hi, do you have somebody for Thursdays? Everybody tells me Thursday is impossible
JOB: every second Tuesday | 160 | 1
JOB: a Thursday before a simcha | 180 | 1
JOB: two rentals, every week | 290 | 1
JOB: a house after a renovation | 520 | 2
JOB: help before Pesach, four days | 1280 | 2
JOB: a house, twice a week | 480 | 3
JOB: an empty apartment | 480 | 3
JOB: four hours every Wednesday | 160 | 4
JOB: a basement after a party | 200 | 5
JOB: a deep cleaning, two people | 440 | 6
JOB: an hour here and there | 40 | 7
VISIT: Four hours, two kitchens
VISIT: Deep cleaning, two people
VISIT: First time, show the house
VISIT: Rental between guests
VISIT: Empty apartment, closing tomorrow
VISIT: Windows and the oven
VISIT: Every Tuesday, top floor first
CALENDAR: Every week
CALENDAR: Big cleanings
CALENDAR: First time
CHAT: whatsapp | Can it be the same person as last week? The spice shelf finally makes sense | Yes. Tuesdays at 9, and it stays that way | Don't tell my sister-in-law who it is
CHAT: sms | Do I have to clean up before they come? | Only what's on the floor. Toys take an hour, and that's not cleaning | The kids are working on it
CHAT: whatsapp | Is Thursday still free? | Thursday is full until spring. On another morning I have somebody very good | That one, please. We'll eat out Thursday
CHAT: email | Two rentals: guests leave at 11, new ones come at 4. Can you do both? | Yes, $145 each, with sheets and towels. Send me the dates | All dates are attached
CHAT: sms | I can't find my peeler since Tuesday. Where do they put things?
CHAT: webchat | Do you do windows from outside too?
CHAT: whatsapp | Can they come an hour later? The whole house is still sleeping
TICKET: The blue vase | The blue vase in the hallway is broken. I only want to know what happened.
TICKET: Two hours, not four | I paid for four hours, and my neighbor says they left after two.
TICKET: Key didn't come back | You were here on Monday, and my neighbor still doesn't have the key.
TASK: Thursday, two homes without a cleaner
TASK: Keys back on the board, numbers only
TASK: Sponges, two colors
TASK: Call about the new cleaner's references
TASK: Vacuum bags, three kinds
TASK: Who can work Sunday morning?
TASK: Add up the hours of the week
PROJECT: People for Thursday | Everybody wants Thursday, so we look for six who only work Thursdays.
PROJECT: The weeks before Pesach | Who gets which week, written down before Purim.
REVIEW: 5 | The same person every week. I don't have to explain anything any more.
REVIEW: 5 | They found my earring in the couch. I was looking for it since the wedding.
REVIEW: 4 | Everything shines. I only needed two days to find the can opener.
REVIEW: 5 | After the renovation there was dust inside the drawers. Now there isn't.
REVIEW: 2 | Good cleaning, but a new person every time, and I start explaining from the beginning.
KNOW: How much is it? | $40 an hour, four hours at least. A whole house, deep, is $440.
KNOW: Is it the same person every time? | Yes. If they can't come, you hear it the evening before, and somebody else comes.
KNOW: Can I have Thursday? | Thursdays go first and cost $20 more. Wednesday nearly always works.
KNOW: Do I have to be home? | No. A lockbox or a neighbor with the key is enough. We write you when we're in.
KNOW: Who brings the sprays? | You have the vacuum and the mop, we bring the rest for $10.
GAP: Can they also watch the baby for an hour?
GAP: Do you iron shirts?
RULE: How do we get in? | 1 day before Day | Hi {first}, we come tomorrow. Is somebody home, or who has the key?
RULE: After the first time | moves to Was cleaned | Hi {first}, how was the first time? Tell me what should be different, and the cleaner knows it before next week.
RULE: Keep the day | moves to Paid | Hi {first}, do you want to keep this day every week? Then nobody else gets it.
TEAM: Office | in
TEAM: Cleaner, mornings | out
TEAM: Big cleanings | out
STATUS: Put down the broom. You don't have to clean before we come. Really.
STATUS: Thursday is full. Wednesday is also a very nice day. Two spots.
STATUS: Behind one fridge today: eleven magnets, a spoon and a permission slip from last year.
FORM: What do you need? | Every week; Every second week; One big cleaning; Moving in or out; Between guests
SNIPPET: Before the first time | Hi {first}, two things: what should never be touched, and which room comes first. The rest we see.
SNIPPET: Same person | Hi {first}, yes, it stays the same person. If they can't come, I tell you the evening before.
FIRM: Vacation rentals | Between guests, sheets and towels
FIRM: Builder | Last cleaning before the keys
NEWS: The weeks before Pesach | Hi {first}, the weeks before Pesach are going now. Which one should be yours? After Purim there's nothing left.
NEWS: A Wednesday opened up | Hi {first}, one Wednesday morning opened up, four hours, $160. Write "mine" and it's yours.
CAREFUL: Kleegr doesn't know who got on the bus. It keeps who goes to which home, how they get in, what they shouldn't touch, and tells the customer with one press.
HEARS: house cleaning, home cleaning, cleaning lady, cleaning ladies, clean houses, clean homes, house cleaner, house cleaners, maid service, maids | housekeeping, cleaning help
`;
