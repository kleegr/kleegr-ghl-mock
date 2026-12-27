export default `
KIND: out
TRADE: Office cleaning | Cleans offices, schools and stores in the evening, when everybody went home
NAME: After Six Cleaning
WORK: Office | Offices
STEP: Asked; Walked through; Price is out; Got the keys; First night done; Runs, paid; Nephew got it
WAITS: Price is out | Got the keys
PRICE: Small office, three evenings a week | 640 | 90 | A month, up to ten desks
PRICE: Big office, every evening | 1480 | 150 | A month, with kitchen and bathrooms
PRICE: Floor stripped and waxed | 950 | 300 | In one night, dry by the morning
PRICE: Whole building, every evening | 3200 | 300 | A month, for schools and medical offices
PRICE: Windows, inside and outside | 380 | 120
EXTRA: Case of paper towels | 42
EXTRA: Garbage bags, big box | 28
QUIET: an office, three evenings a week | 780 | 27 | Hi {first}, who's taking out your garbage now? We can start with one evening to try. | We had the boss's nephew doing it. He quit today. Yes, please start! | They let the boss's nephew do it.
OWES: a month of evenings in a school | 1850 | 19 | Just paid it. It was in the pile your people never touch!
CLAIM: paper towels and soap for a month | 138 | We pay you every month. Why is the soap extra? | Paper, soap and garbage bags are extra, by what you use. | Right. Forty people wash their hands here. Send me the link.
CALL: The alarm in our office is going off, I think it's your cleaner. What do we do? | Alarm at night
LIST: Offices | Office
COLUMN: Next evening | date
COLUMN: What they want | text
COLUMN: How we get in | choice | Key/Alarm code/Guard opens
COLUMN: A month | money
STANDS: Needs somebody/Covered/Something missed/Going back/All clean
ROW: Warehouse with two bathrooms | 0 | Soap, every evening | Key | 520 | Covered
ROW: Lobby with two elevators | -1 | Salt from the street | Guard opens | 460 | Going back
ROW: Second floor of a school | -2 | Floor should be waxed already | Guard opens | 950 | Needs somebody
ROW: Eye doctor's waiting room | 0 | Magazines in one pile | Alarm code | 780 | Covered
ROW: Insurance office upstairs | 0 | Kitchen garbage, always two bags | Alarm code | 640 | Something missed
ROW: Office with the open kitchen | 1 | Never touch papers on a desk | Key | 890 | Needs somebody
ROW: Shul with a big hall | 2 | Chairs back in rows | Key | 1400 | Covered
ROW: Showroom with glass walls | 1 | Fingerprints, both sides | Alarm code | 890 | Covered
ROW: Small office by the train | -3 | Plants, only a little water | Key | 380 | All clean
ACT: Needs somebody | It's covered | Covered | Hi {first}, somebody new comes to the {what}. They have your list, and they know the alarm. | Tell them the back door sticks
ACT: Covered | It's done | All clean | Hi {first}, the {what} is clean, lights off, alarm on. The paper towels are nearly out. | Add a case, please
ACT: Something missed | Send somebody now | Going back | Hi {first}, I'm sorry. Our day person is on the way to the {what}, and that comes first. | Thank you. Conference room first, please
ACT: Going back | It's fixed | All clean | Hi {first}, it's done now, and it stands on the list for every evening. Sorry about this morning. | Just before they walked in. Thanks!
MESS: The garbage is still full, and we have a meeting at nine | 5 | It's twenty to nine, and your night crew is asleep.
PAPER: Evening agreement | A small office is $640 a month for three evenings a week. Paper, soap and garbage bags are extra, by what you use. Either side can stop with 30 days' notice.
HELLO: How many desks is it, and how many bathrooms?
ASKS: Hi, we're twelve people and nobody takes out the garbage. What does it cost?
JOB: twelve desks, two bathrooms | 640 | 1
JOB: a store, every evening | 890 | 1
JOB: a preschool, small toilets | 1250 | 1
JOB: a warehouse office | 520 | 2
JOB: three floors, one elevator | 2700 | 2
JOB: a showroom, all glass | 890 | 3
JOB: a school, every evening | 3200 | 3
JOB: an eye doctor | 780 | 4
JOB: a lobby in the winter | 460 | 5
JOB: a floor, stripped and waxed | 950 | 6
JOB: an office with four people | 380 | 7
VISIT: Walk through, twelve desks
VISIT: Wax the school floor
VISIT: Get the key and code
VISIT: Windows, both sides
VISIT: First night, go together
VISIT: Check with the flashlight
VISIT: Lobby, salt on the floor
CALENDAR: Walk-throughs
CALENDAR: Evenings
CALENDAR: Floors and windows
CHAT: sms | There's a meeting here tonight, forty people. Can you come at 9, not 7? | Sure, 9 it is. Should we take out the garbage twice? | Yes, there will be pizza
CHAT: whatsapp | Who was here last night? The coffee machine never looked like this | Somebody new. I'll tell them you noticed, that's a big thing | Please send them again
CHAT: email | Could the paper and soap get their own bill? Our bookkeeper asks every month | From this month on, two bills. This one is attached | Perfect, that ends the discussion
CHAT: whatsapp | The new code for the alarm is changed since today | Good that you wrote. Only tonight's person and I get it | Thanks, last time we had the police here
CHAT: webchat | We're moving offices in the spring. Can you take the new one and drop the old?
CHAT: sms | There's no paper in the ladies' room again
CHAT: email | Can somebody wash the chairs too? Fourteen chairs, grey, or they used to be
TICKET: My lunch is gone | I had a container in the fridge with my name on it, and this morning it was gone.
TICKET: Light on all night | The light in the conference room was on all night, and the door wasn't locked.
TICKET: Papers were moved | Somebody put the papers from my floor into one pile. They were in order there!
TASK: Two keys for the new person
TASK: Buckets of wax, for the school
TASK: Paper towels, eleven offices
TASK: Walk through with a flashlight, unannounced
TASK: Fix the vacuum on the third floor
TASK: Who covers the shul this week?
TASK: Supply bills, month's end
PROJECT: One day person | For the mornings when something was missed, so nobody waits until evening.
PROJECT: Floors in the quiet week | Wax all the schools while they're closed.
REVIEW: 5 | I wrote at 8:15 that something was missed. At 8:50 it was done.
REVIEW: 5 | They never touch a paper on my desk. The last ones made it neat, it was terrible.
REVIEW: 4 | Clean every morning. The soap runs out sometimes, but one text and it's there.
REVIEW: 5 | Somebody waters the plants. We never asked for it. We'll never leave.
REVIEW: 2 | First month perfect. Then a new person every week, and nobody knew our alarm.
KNOW: How much is it for a small office? | $640 a month for three evenings a week, up to ten desks.
KNOW: What isn't in the price? | Paper, soap and bags, by what you use. Windows are $380, waxing a floor is $950.
KNOW: Who has our key? | Two people, and both names stand on your paper. The key has a number, never an address.
KNOW: What do you do with papers on the floor? | We don't touch paper. Only what's in the basket goes out, that's the rule.
KNOW: Can we stop if we don't like it? | Yes, with 30 days' notice. The first evening is free, to try.
GAP: Who decides what's too old in the fridge?
GAP: Can you put the dishes away too?
RULE: Something special? | 1 day before Next evening | Hi {first}, we're with you tomorrow evening. A late meeting, a party, a new code? Write it here.
RULE: After the first night | moves to First night done | Hi {first}, last night was the first time. Look under one desk and tell me what you think.
RULE: We have the keys | moves to Got the keys | Hi {first}, we have your key and the code. Only two people know it, and you know who.
TEAM: Office | in
TEAM: Night crew | out
TEAM: Day person | out
STATUS: 11 PM. Fourteen offices, all dark, all clean. Good night.
STATUS: Street salt eats a waxed floor in one winter. Put down a mat. Or call us in spring.
STATUS: Dear office with the pizza boxes: they don't fit in the basket. We took them. You're welcome.
FORM: How big is it? | Up to 10 desks; 10 to 30 desks; A whole floor; A school; A store
SNIPPET: Something was missed | Hi {first}, I'm sorry, you're right. Somebody comes this morning, and I check it myself tonight.
SNIPPET: To give a price | Hi {first}, three things: how many desks, how many bathrooms, and how many evenings a week?
FIRM: School | Every evening, floors in the summer
FIRM: Property owner | Lobby, stairs and elevators
NEWS: Salt on the floor | Hi {first}, the salt from the street comes in with every shoe. Entrance washed every evening until spring, $120 a month. Want it?
NEWS: When you're closed | Hi {first}, which day is your office closed this winter? That's the best night to wax the floor, $950.
CAREFUL: Kleegr doesn't open doors and doesn't see who's in the building at night. It keeps who has which office, what they want there, and who already got an answer this morning.
HEARS: office cleaning, clean offices, commercial cleaning, janitorial, janitor, janitors, office cleaners, cleaning offices, clean schools | night cleaning, clean buildings, floor waxing
`;
