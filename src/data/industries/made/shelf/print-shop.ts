export default `
KIND: order
TRADE: Print shop | Prints invitations, flyers, booklets, envelopes and business cards
NAME: Fold & Ink
WORK: Job | Jobs
STEP: Asked for a price; File came in; Price is out; On the press; Boxed; Picked up and paid; Printed it online
WAITS: Price is out | On the press
PRICE: Box of 500 flyers | 95 | 30 | One side, glossy, tomorrow
PRICE: 400 wedding invitations | 1150 | 90 | Envelopes and reply cards too
PRICE: 500 business cards | 65 | 20 | Thick, both sides
PRICE: Letterheads and envelopes | 320 | 30 | 1,000 of each, for an office
PRICE: Fix your file | 45 | 30 | When the logo is a screenshot
EXTRA: Ready today | 50
EXTRA: Rounded corners | 15
QUIET: 400 wedding invitations | 1150 | 16 | Hi {first}, the date is getting closer. Should I print the 400 invitations? | The other side had to read it first! They like it. Print, yes! | They were waiting for the other side's okay.
OWES: a dinner journal for a yeshiva | 4800 | 31 | Just paid it. The last ad was paid this morning, so here's yours!
CLAIM: 500 flyers, printed again | 95 | The phone number is wrong! You print it again, for free. | After you okay the proof, printing it again is on you. | I okayed it at midnight without glasses. Ok, print it again.
CALL: I need flyers by tonight and I only have a picture on my phone. Is that good enough? | Flyers for tonight
LIST: Jobs in the shop | Job
COLUMN: Needed by | date
COLUMN: Paper | text
COLUMN: How many | number
COLUMN: Price | money
STANDS: File isn't good/Waits for the okay/On the press/Boxed/Picked up
ROW: Wedding invitations | 0 | Cream, raised letters | 400 | 1150 | On the press
ROW: Dinner journals | 4 | 64 pages, glossy cover | 500 | 4800 | Waits for the okay
ROW: Raffle booklets | -1 | Numbered, tear off in three | 2000 | 640 | On the press
ROW: Appeal envelopes | 2 | White, return address | 5000 | 710 | Waits for the okay
ROW: Business cards | 1 | Thick, both sides | 500 | 65 | File isn't good
ROW: Bar mitzvah benchers | 3 | Navy cover, silver letters | 250 | 575 | On the press
ROW: Camp flyers | 5 | Glossy, one side | 3000 | 410 | File isn't good
ROW: Take-out menus | 0 | Folded in three | 1500 | 330 | Boxed
ROW: Price stickers | -3 | On a roll, round | 1000 | 145 | Picked up
ACT: File isn't good | We fixed the file | Waits for the okay | Hi {first}, we fixed the file for your {what}. Read the proof letter by letter, then write okay. | One second, my mother in law reads it too
ACT: Waits for the okay | They said okay | On the press | Hi {first}, thank you! Your {what} are going on the press. From here it's ink, no more changes. | Then I'm not looking at it again!
ACT: On the press | They're boxed | Boxed | Hi {first}, your {what} are cut and boxed, {price}. The box is heavy, bring somebody. | I'm sending two boys right now!
ACT: Boxed | Picked up | Picked up | Hi {first}, thank you! The file for your {what} stays here. Next time just write how many. | Good, because I'm short twenty already
MESS: Are the invitations ready? Eight people sit here to stuff envelopes | 1 | You stop the cutter and count boxes behind the counter.
PAPER: Proof | Please read every name, date and phone number. After you okay the proof, printing it again is on you. Half now, half at the counter.
HELLO: Do you have a file already, or do we make it for you?
ASKS: Hi, how much are 1,000 postcards? I have it in a Word file
JOB: a banner for a preschool | 85 | 1
JOB: 1,000 postcards for a roofer | 210 | 1
JOB: a cookbook for a school | 2900 | 1
JOB: chasuna invitations with a map | 1240 | 2
JOB: receipt books with a copy | 180 | 2
JOB: 3,000 raffle tickets | 390 | 3
JOB: folders for a real estate office | 720 | 3
JOB: a family tree poster | 140 | 4
JOB: place cards for ninety guests | 60 | 5
JOB: a yearbook with 90 pages | 2650 | 6
JOB: cards for a new dentist | 65 | 7
VISIT: Feel the paper samples
VISIT: Read the journal proof
VISIT: Pick up 400 invitations
VISIT: Talk about a yearbook
VISIT: Pick the exact blue
VISIT: Bring the old letterhead
VISIT: Sit together on the wording
CALENDAR: Counter
CALENDAR: Proofs
CALENDAR: Pick up
CHAT: whatsapp | Can you make the letters bigger and the page not bigger? | We'll take out one line. Which one? | The second line, nobody reads it
CHAT: sms | How fast are 500 cards? | Tomorrow by 3. Today is $50 more | Tomorrow is fine
CHAT: email | Here's the journal, 64 pages. Eleven ads are still missing | Got it. The first 40 pages we can proof today | Start, I'm chasing the ads
CHAT: whatsapp | The blue came out darker than on my phone | A phone shines, paper doesn't. Come see it by the window | You're right, it's nicer
CHAT: webchat | Do you print on napkins?
CHAT: sms | I found one more mistake, is it on the press yet?
CHAT: instagram | Who made that invitation with the raised leaves?
TICKET: Twenty invitations short | I counted 380. I still need twenty, and the envelopes too.
TICKET: Pages in the wrong order | In some booklets page 12 comes after page 14. Can you check the box?
TICKET: Wants the file back | Can you send me the file? My cousin wants the same one.
TASK: Order cream paper, one pack left
TASK: Ask for the missing eleven ads
TASK: New blade for the cutter
TASK: Number the raffle booklets again
TASK: Send three proofs before noon
TASK: Empty the scrap paper bin
TASK: Price for the yearbook in writing
PROJECT: Sample books | One for every kind of paper, so nobody has to imagine it.
PROJECT: Season of the journals | Every dinner is in the same six weeks. Paper and hands have to be there.
REVIEW: 5 | They found the wrong date on our invitation. Three of us had read it.
REVIEW: 5 | Sent it at ten, picked it up at four. It still smelled of ink.
REVIEW: 4 | Nice print. The red is a little darker than I thought.
REVIEW: 5 | 500 journals on the tables one hour before the dinner. Nobody saw me sweat.
REVIEW: 2 | Good quality, but I had to call twice to hear it's ready.
KNOW: When can I pick it up? | Flyers and cards one day. Invitations a week, a journal about ten days.
KNOW: Can you use the logo from my phone? | Mostly it's too small. We redraw it once for $45, then you have it forever.
KNOW: Do I see it before you print? | Always. You get a proof, and nothing goes on the press without your okay.
KNOW: What if I need only fifty? | Then it goes on the small machine, from $35.
KNOW: How many extra should I order? | For invitations 25 more. Printing twenty later costs nearly like the first hundred.
GAP: Do you mail them out for us too?
GAP: Can you print a book from the 1800s again?
RULE: Last look | 2 days before Needed by | Hi {first}, your job is needed in two days. If the proof isn't okayed yet, please do it today.
RULE: It's going on | moves to On the press | Hi {first}, your job goes on the press now. You hear from us the minute it's boxed.
RULE: Running low? | moves to Picked up and paid | Hi {first}, thank you! When the box is half empty, write "again", and we print the same.
TEAM: Counter | in
TEAM: Design | in
TEAM: Press and cutter | in
STATUS: 500 journals out the door. The dinner starts at seven, the ink dried at five.
STATUS: Please, somebody who didn't write it should read the proof.
STATUS: Raised letters on cream. Come and feel it, a picture doesn't help.
FORM: What do you need? | Invitations; Flyers or cards; Booklet or journal; Envelopes; Something else
SNIPPET: Send the right file | Hi {first}, please send the PDF, not a picture of it. A picture gets blurry when it's big.
SNIPPET: Where's the proof? | It's in your messages. Read the names, the date and the phone number, and write okay.
FIRM: Office | Letterheads, always the same blue
FIRM: School | Yearbooks, envelopes, raffle books
NEWS: Dinner season | Hi {first}, is your dinner this winter? The journal needs ten days here. Start collecting the ads now.
NEWS: Same again? | Hi {first}, it's half a year since your last cards. Should we print the same again?
CAREFUL: Kleegr doesn't print and doesn't find spelling mistakes. It keeps every proof, who okayed it and when, and tells people when their job is boxed.
HEARS: print shop, print store, printing, printer shop, printing company, print invitations, print flyers, business cards, printing press, letterheads | flyers, invitations, booklets
`;
