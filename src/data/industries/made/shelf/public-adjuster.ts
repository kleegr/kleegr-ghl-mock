export default `
KIND: cases
TRADE: Public adjuster | Writes up the damage after a fire or a flood, and talks to the insurance for the owner
NAME: Fair Sum Adjusters
WORK: Claim | Claims
STEP: Called; Saw the damage; Terms are out; Signed; Sent to insurance; They paid; Does it alone
WAITS: Terms are out | Signed
PRICE: Claim for a house | 4800 | 90 | $10 of every $100 they pay you
PRICE: Claim for a store | 9200 | 120 | With what you lost while you were closed
PRICE: Claim they said no to | 3500 | 90 | We open it again
PRICE: Building with apartments | 16500 | 120 | For owners, every unit by itself
PRICE: Come and look | 0 | 60 | The same day, if it still drips
EXTRA: List of everything in the house | 350
EXTRA: Second opinion on the roof | 275
QUIET: a kitchen after a small fire | 4800 | 12 | Hi {first}, did the insurance send somebody already? Don't sign before we look at it. | They offered $6,000 for a whole kitchen. I almost signed. Yes, come! | They almost took the first offer.
OWES: our part of a store's claim | 9200 | 24 | Just paid it. With what they paid in the end, I'm smiling!
CLAIM: our part of the second check | 1200 | They sent the second check to me. Why do you get a part? | Our part is $10 of every $100, from every check of this claim. | Every check, it says so. You ran after that one for months.
CALL: A pipe burst over our kitchen and the insurance offers almost nothing. Can you look at it? | A low offer
LIST: Claims with the insurance | Claim
COLUMN: Answer is due | date
COLUMN: They say | text
COLUMN: They offer | money
COLUMN: We ask for | money
STANDS: Pictures and list/Sent in/They came to look/We say no to that/Agreed
ROW: The kitchen under the bath | -1 | Old pipe, not ours | 6000 | 48000 | We say no to that
ROW: The store after the fire | 0 | Need the sales list | 0 | 92000 | Sent in
ROW: The roof the wind took | 2 | Coming on Tuesday | 0 | 31000 | Sent in
ROW: The basement full of toys | 4 | Not yet sent | 0 | 18500 | Pictures and list
ROW: The bakery's cold room | 1 | Half of it | 14000 | 27000 | They came to look
ROW: The six apartments | 6 | Every unit by itself | 0 | 165000 | Pictures and list
ROW: The tree on the garage | 0 | Yes to the garage only | 9500 | 16000 | We say no to that
ROW: The yeshiva's ceiling | 3 | Somebody comes Monday | 0 | 42000 | Sent in
ROW: The smoke next door | -6 | Yes | 12800 | 13000 | Agreed
ACT: Pictures and list | Send it in | Sent in | Hi {first}, {what} went in today: 84 pictures and a list of four pages. Now they have 15 days. | Four pages! I forgot half of those things
ACT: Sent in | They're coming | They came to look | Hi {first}, their man looked at {what} today. I was there and showed him what he walked past. | He walked past a hole?
ACT: They came to look | That's too little | We say no to that | Hi {first}, the offer for {what} is too low. Don't cash a check yet, I'm writing them today. | I'll put it in the drawer
ACT: We say no to that | They agreed | Agreed | Hi {first}, they agreed on {what}. The check is on its way, and it's a lot more than the first one. | You're serious? I have to sit down
MESS: They sent me a check. Can I cash it? | 1 | You're on a roof with their man, and he's listening.
PAPER: Agreement for a claim | We get $10 of every $100 that they pay you, also of a second check. If they pay nothing, you pay nothing. You can stop within three days.
HELLO: Did something just happen, or is there an offer already?
ASKS: Hi, they say it's not covered. Is that really true?
JOB: a ceiling that came down | 3200 | 1
JOB: a check that's too small | 4800 | 1
JOB: a store with smoke in it | 9200 | 1
JOB: a roof after a storm | 3100 | 2
JOB: a claim they said no to | 3500 | 2
JOB: a basement full of toys | 1850 | 3
JOB: a bakery's cold room | 2700 | 3
JOB: six apartments, one pipe | 16500 | 4
JOB: a yeshiva's ceiling | 4200 | 5
JOB: smoke from next door | 1300 | 6
JOB: a fence and a mailbox | 280 | 7
VISIT: Look at the damage
VISIT: Meet their man, bring the list
VISIT: Take pictures, every room
VISIT: Go over the offer
VISIT: Count what was in the store
VISIT: Second look at the roof
VISIT: Sign, and send it in
CALENDAR: First look
CALENDAR: Insurance comes
CALENDAR: Go over offers
CHAT: whatsapp | Should I throw out the wet carpet? | Not yet! Take pictures, cut a small piece, then you may | I have a piece in a bag. It smells
CHAT: sms | Their man comes at 10. What do I say? | Say hello and give him coffee. I'm there at 9:45 | Coffee I can do
CHAT: email | They want a list of everything that was in the store | I have it from your bills, 212 lines. Look over it tonight please | Two boxes are missing, the rest is perfect
CHAT: whatsapp | How long does this take? | A house about ten weeks. They have to answer within 15 days each time | Ok. I bother you every week then
CHAT: sms | They want to talk to me without you
CHAT: webchat | Do you also do car accidents?
CHAT: email | The mortgage bank is on the check too. What now?
TICKET: Nothing for three weeks | I didn't hear one word for three weeks. Did they answer you?
TICKET: Wrong sum on the letter | You wrote 31 and we said 34. Which one did they get?
TICKET: Picture of my bedroom | There's a picture of my messy bedroom in the papers. Can it come out?
TASK: Write them about the kitchen
TASK: 84 pictures, put in order
TASK: Call who's over 15 days
TASK: Prices for new cabinets
TASK: Ladder for the roof on Tuesday
TASK: Copy of three policies
TASK: Sales list from the store
PROJECT: A list for every kind of room | What's in a kitchen, a playroom, a store. So nobody forgets the small things.
PROJECT: Every claim on one page | What they offered, what we asked for, and whose turn it is.
REVIEW: 5 | They offered six. With them it was forty one. Thousand.
REVIEW: 5 | They found things on the list that I didn't know I had.
REVIEW: 4 | Got us a fair sum. It took four months, and I called a lot.
REVIEW: 5 | They told me honestly: this one isn't worth it, do it yourself.
REVIEW: 2 | Good result, but I had to ask every time where it stands.
KNOW: What do you cost? | $10 of every $100 they pay you. If they pay nothing, neither do you.
KNOW: How long does it take? | A house about ten weeks. They have 15 days for every answer.
KNOW: Can I clean up already? | Take pictures first, every room and every corner. Keep a piece of what you throw out.
KNOW: They offered something already. Is it too late? | No. As long as you didn't sign that it's final, we can open it again.
KNOW: Do I have to be there when they come? | Yes, and we are too. It takes about an hour.
GAP: Do you know a good contractor for after?
GAP: Can you look at my policy before something happens?
RULE: Don't sign yet | moves to Saw the damage | Hi {first}, please don't sign or cash anything from them before we talked. And keep taking pictures.
RULE: They're late | 1 day after Answer is due | Hi {first}, they should have answered yesterday. I'm writing them today, you don't have to do anything.
RULE: Where it stands | moves to Sent to insurance | Hi {first}, it's with them now. Every Thursday you get one line from me, also when nothing happened.
TEAM: Office and lists | in
TEAM: Looks at damage | out
TEAM: Talks to insurances | in
STATUS: They walked past the hole. We didn't.
STATUS: First offer: one page. Our answer: 41 pages and a piece of carpet in a bag.
STATUS: Take five minutes today and film your house, every closet. You'll thank me one day.
FORM: What happened? | Water; Fire or smoke; Wind or a tree; They said no; The offer is too low
SNIPPET: Pictures first | Hi {first}, before you touch anything: pictures from the door, from every corner, and up close. Then call me.
SNIPPET: Every Thursday | You hear from me every Thursday, also when nothing moved. If they call you, just say: talk to my adjuster.
FIRM: Property manager | Burst pipes and roofs, all buildings
FIRM: Store owner | Goods, shelves and the days it was closed
NEWS: After the storm | Hi {first}, go around your house once after last night. Look up at the roof and the gutters. Send me a picture if something hangs.
NEWS: Film your house | Hi {first}, five minutes with your phone, every closet open. Send it to yourself. If something ever happens, that's worth thousands.
CAREFUL: Kleegr doesn't say what an insurance pays and gives no legal advice. It keeps the pictures, the offers, and whose turn it is to answer.
HEARS: public adjuster, public adjusters, insurance adjuster, insurance claims for owners, fire claims, flood claims, claims adjuster, adjuster, fight with the insurance | adjusting, claims
`;
