export default `
KIND: cases
TRADE: Grant writing | Finds grants for schools, shuls and small businesses, and writes them
NAME: Page Thirty-One Grants
WORK: Grant | Grants
STEP: Called; Found one; Price is out; Papers come in; Being written; Sent in; Too late now
WAITS: Price is out | Papers come in
PRICE: One grant, start to end | 2600 | 60 | From the first question until it's sent in
PRICE: List of grants that fit | 650 | 45 | With dates, for the whole year
PRICE: The report after you win | 900 | 45 | They want to see every receipt
PRICE: All year, for an organization | 1500 | 60 | A month, as many grants as fit
PRICE: First talk | 0 | 30 | What do you need the money for?
EXTRA: In one week, not three | 400
EXTRA: Budget made from your receipts | 350
QUIET: a grant for a school kitchen | 2600 | 22 | Hi {first}, the kitchen grant is still open for four weeks. Should I start? | It's still open? We thought we missed it! Yes, start tonight! | They thought the last day was over.
OWES: the security grant for a shul | 3200 | 30 | Just paid it. Two of us have to sign the checks, and one was away!
CLAIM: writing the gym grant | 2200 | We didn't get the grant. So why is there a bill? | You pay for the writing, also when the answer is no. | That's my signature. Ok. Which one do we try next?
CALL: Somebody told me there's money for cameras at our school. Can you find out how we get it? | Money for school cameras
LIST: Grants in work | Grant
COLUMN: Ready by | date
COLUMN: Last day | date
COLUMN: Still missing | text
COLUMN: Our price | money
STANDS: Waits for papers/Being written/They read it/Ready to send/Sent in
ROW: The school lunch grant | -2 | 6 | How many children, exactly | 1800 | Being written
ROW: The camera grant | 0 | 0 | Nothing, only the button | 2600 | Ready to send
ROW: The playground grant | 4 | 13 | Three prices from builders | 2400 | Waits for papers
ROW: The grant for a van | 1 | 5 | The board has to sign | 2600 | They read it
ROW: The small business grant | 6 | 14 | Last year's tax return | 1200 | Waits for papers
ROW: The library computer grant | 9 | 21 | A letter from a teacher | 1500 | Waits for papers
ROW: The after-school grant | 2 | 8 | One good story | 2200 | Being written
ROW: The solar roof grant | 5 | 12 | Twelve electric bills | 2800 | They read it
ROW: The food pantry grant | -5 | -3 | Nothing | 1900 | Sent in
ACT: Waits for papers | It's all here | Being written | Hi {first}, I have every paper for {what}. Now leave me alone with it for a week. | The board list too? A miracle!
ACT: Being written | Please read it | They read it | Hi {first}, {what} is in your email. Check the numbers and the names, not the commas. | I found one number. Good that I looked
ACT: They read it | They like it | Ready to send | Hi {first}, thank you for reading {what}. Now it's closed, please no more new ideas. | Only one little one? No? Ok
ACT: Ready to send | Send it in | Sent in | Hi {first}, {what} is in, and we have a number back. You can breathe now. | Breathing! Now we wait
MESS: Is it in already? They close at five and I'm shaking here | 2 | You're waiting for page 31 to load, like everybody else.
PAPER: Writing agreement | One grant is $2,600, half when we start. Your last paper has to be here a week before the last day.
HELLO: Do you know which grant you want, or should we look for one?
ASKS: Hi, is there a grant for a small bakery? Everybody says there's money somewhere
JOB: cameras for a school | 2600 | 1
JOB: a grant for a bakery | 1200 | 1
JOB: new windows for a shul | 2600 | 1
JOB: a van for a camp | 2600 | 2
JOB: a school, grants all year | 18000 | 2
JOB: books for a library | 1500 | 3
JOB: a kitchen that feeds 200 | 2600 | 3
JOB: a playground with a fence | 2400 | 4
JOB: teachers for after school | 2200 | 5
JOB: the report for last year | 900 | 6
JOB: one that closes tomorrow | 2600 | 7
VISIT: First talk, bring numbers
VISIT: See the old playground
VISIT: Go through the budget
VISIT: Read it together, aloud
VISIT: Board meeting, ten minutes
VISIT: Collect receipts for the report
VISIT: Plan the year, twelve grants
CALENDAR: First talk
CALENDAR: Read together
CALENDAR: Last days
CHAT: whatsapp | How many children should I write? | The number that's true. They ask for the list later | Then it's 214 and not 250
CHAT: email | Here are our papers, 46 of them | Thank you! I need nine. The tax letter isn't there, the one-page thing | It's in the safe, one minute
CHAT: sms | We won!!! | Mazel tov! Don't buy anything yet. First read what you may spend it on | Oops. I told them already to order
CHAT: whatsapp | Can you write that we're the only ones in the area? | I'll write that you had 90 children on the waiting list. That's stronger, and it's true | You're good
CHAT: email | They want a letter from somebody important. Who do I ask?
CHAT: sms | Is there one for a leaking roof?
CHAT: webchat | We're a small store with three workers. Is there anything for us?
TICKET: Wrong budget went in | The budget says 40 chairs, and we told you 60. Can they still change that?
TICKET: Nobody told us the answer | We heard from another school that the answers are out. What about ours?
TICKET: The report is due | They want receipts for everything until the end of the month. I have half of them in a bag.
TASK: Get the tax letter, three schools
TASK: Ask the builder for three prices
TASK: Read page 12 aloud, once more
TASK: Which grants open in January?
TASK: Find one good story, after-school
TASK: Send it a day early
TASK: Write to the ones who lost
PROJECT: One folder for every organization | Tax letter, board list and budget, so nobody looks for them at night.
PROJECT: The year on one wall | Sixty grants with their last days, for every kind of organization.
REVIEW: 5 | We tried twice alone and got nothing. With them we got a playground.
REVIEW: 5 | They told us this grant isn't for us. That saved us $2,600.
REVIEW: 4 | They ask a lot of questions. The people who give the money ask more.
REVIEW: 5 | It went in three days early. Alone we always sent it at 4:58.
REVIEW: 2 | It's written very well, but I had to ask if it was sent.
KNOW: What do I pay if we don't get it? | The same. You pay for the writing, $1,200 to $3,200, said before we start.
KNOW: How long does it take? | Three weeks if your papers are here. In one week it's $400 more.
KNOW: Which papers do you need? | Four: the tax letter, last year's budget, the board list and your insurance.
KNOW: When do we hear an answer? | Mostly after three to six months. You hear it from us the same day.
KNOW: Do you take a part of the money? | No, $0. Most grants don't allow it. You pay one price, and you know it before.
GAP: Is there a grant to pay our rent?
GAP: Can you come to our board meeting?
RULE: What's still missing | 7 days before Last day | Hi {first}, one week left. Is there a paper you still wanted to send me? After tomorrow it gets very tight.
RULE: Four papers | moves to Papers come in | Hi {first}, we're starting! Please send four papers: tax letter, last year's budget, board list, insurance.
RULE: It's sent in | moves to Sent in | Hi {first}, it's in. Now it takes three to six months. Please don't call them, I ask when it's time.
TEAM: Office | in
TEAM: Writes | in
TEAM: Papers and budgets | in
STATUS: Three grants closed today. All three went in yesterday. I'm going to sleep.
STATUS: Is your school kitchen from 1985? Send me a picture. That's worth more than two pages.
STATUS: They don't want to hear what you need. They want to hear who eats there every day.
FORM: What do you need money for? | Safety and cameras; A building or a roof; Teachers and programs; A kitchen or food; My business
SNIPPET: The four papers | Hi {first}, I need the tax letter, last year's budget, the list of your board and your insurance. Pictures are fine.
SNIPPET: The answer was no | Most get a no the first time. We ask them why, and next year half of it is already written.
FIRM: School | Three to five grants a year
FIRM: Food Pantry | One grant and two reports
NEWS: What opens in January | Hi {first}, in January many grants open again. Tell me the one thing your place needs most, and I look what fits.
NEWS: Keep the receipts | Hi {first}, whoever won this year has to show receipts. Put them in one envelope today, and in the summer you'll thank me.
CAREFUL: Kleegr doesn't write the grant and doesn't know who will get one. Never say that somebody will win, and never that a grant exists if you didn't check.
HEARS: grant writer, grant writers, grant writing, write grants, grants for schools, grants for businesses, grant proposals, grant applications, apply for grants, find grants, i do grants | grants, grant, nonprofits, proposals
`;
