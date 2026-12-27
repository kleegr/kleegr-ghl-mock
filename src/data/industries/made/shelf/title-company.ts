export default `
KIND: cases
TRADE: Title company | Checks who owns a house, clears what's in the way, and runs the closing
NAME: Clear Deed Title
WORK: File | Files
STEP: Order came in; Searching; Price is out; Report is out; Date is set; Closed and paid; Went elsewhere
WAITS: Price is out | Report is out
PRICE: Title for a house | 2400 | 60 | Search, insurance and the closing table
PRICE: Title for a refinance | 1150 | 45
PRICE: Search only, no insurance | 325 | 30 | About five days
PRICE: Building with six units | 6900 | 90 | With every paper the bank asks for
PRICE: Rush, in two days | 275 | 30 | On top, if the town plays along
EXTRA: Certificate from the town | 85
EXTRA: Closing at your kitchen table | 150
QUIET: title for a two family house | 2850 | 13 | Hi {first}, the price for your two family: should I start the search today? | The seller changed his mind twice. Now it's signed! Start, yes. | They were waiting for the seller to sign.
OWES: three searches for an investor | 975 | 26 | Just paid it. Two of the three I bought, so thank you!
CLAIM: a search for a deal that stopped | 325 | We never closed. Why should I pay for a title? | The search is $325, also when the deal doesn't close. | It doesn't close, right. You did the search. Sent.
CALL: We signed a contract on Sunday and the lawyer says we need title. What do you need from me? | Title for a new contract
LIST: Closings coming up | Closing
COLUMN: Closing day | date
COLUMN: Still in the way | text
COLUMN: Who has it now | choice | Town/Bank/Seller's lawyer/Us
COLUMN: Our bill | money
STANDS: Searching/Something came up/Waits for a paper/Clear to close/Closed
ROW: The blue two family | -1 | An old loan, paid in 1998 | Bank | 2850 | Something came up
ROW: The corner lot | 6 | The survey | Seller's lawyer | 1900 | Waits for a paper
ROW: The six units | 9 | Two water bills | Town | 6900 | Searching
ROW: The refinance, third time | 2 | Nothing | Us | 1150 | Clear to close
ROW: The house with the extra kitchen | 4 | Certificate from the town | Town | 2400 | Waits for a paper
ROW: The one with two spellings | 3 | One letter in a name | Us | 2400 | Something came up
ROW: The new house, first owner | 12 | Final inspection | Town | 3100 | Searching
ROW: The store with an upstairs | 0 | Keys | Us | 3600 | Clear to close
ROW: The condo by the station | -3 | Nothing | Us | 1800 | Closed
ACT: Searching | Found something | Something came up | Hi {first}, on {what} we found something old that has to go first. We write to them today. | From before we were born, I bet
ACT: Something came up | Ask for the paper | Waits for a paper | Hi {first}, for {what} there's one paper missing. I asked for it and I ask again every morning. | Better you than my lawyer!
ACT: Waits for a paper | It's here, all clear | Clear to close | Hi {first}, {what} is clear to close! Everybody got the word. Bring your ID and a pen. | I'm bringing three pens
ACT: Clear to close | Closed | Closed | Hi {first}, {what} is closed. The deed goes to the county today, and mazel tov! | We're standing in the kitchen right now!
MESS: The movers come tomorrow! Did the bank send that letter? | 1 | You're on hold with a bank that changed its name twice.
PAPER: Order for title | We search and tell you what's in the way. The search is $325, also when the deal doesn't close. If it closes, it's part of the price.
HELLO: Do you have a file with us, or is it a new contract?
ASKS: Hi, what does title cost for a house for $640,000?
JOB: title for a first house | 2400 | 1
JOB: a refinance before the rate goes | 1150 | 1
JOB: a search before he makes an offer | 325 | 1
JOB: a lot with no address | 1900 | 2
JOB: a house two brothers own | 2600 | 2
JOB: a building with six units | 6900 | 3
JOB: a store with an apartment | 3600 | 3
JOB: a house with an old loan | 2850 | 4
JOB: a condo, closing on Tuesday | 1800 | 5
JOB: a new house in a new street | 3100 | 6
JOB: a deal somebody else took | 2400 | 7
VISIT: Closing, two family
VISIT: Closing at a kitchen table
VISIT: Go over the report
VISIT: Sign the refinance
VISIT: Pick up the deed
VISIT: Meet the investor, three files
VISIT: Closing, store and upstairs
CALENDAR: Closings
CALENDAR: Go over the report
CALENDAR: Signing outside
CHAT: whatsapp | Is my file clear yet? | One paper from the town is missing, they said tomorrow. Everything else is clear | Then I'll ask you tomorrow at 9!
CHAT: email | Can you close on the 14th? The rate is locked until the 15th | Yes, 10 or 1. Which one? | 10. We'll all sleep better
CHAT: sms | What do I bring to the closing? | Your ID, the check from the bank, and your wife | All three are ready
CHAT: whatsapp | I'm the broker. Did the seller's lawyer send the survey? | This morning. It's in the file | You're faster than my own office
CHAT: sms | They spelled my name wrong on page 4
CHAT: webchat | Do you also work in New Jersey?
CHAT: email | Can my father sign for me? I'm out of the country
TICKET: Name is spelled wrong | On page 4 it says one S. We have two, also on the ID.
TICKET: Nobody told me it moved | I took a day off for the closing and it's on Thursday now?
TICKET: Two bills for one search | I got a bill from you and one with the closing. It's the same search.
TASK: Call the bank about 1998
TASK: Ask the town again, two files
TASK: Send tomorrow's closing papers
TASK: Fix one letter, page 4
TASK: Copies for the seller's lawyer
TASK: Order the survey
TASK: Bring pens, the good ones
PROJECT: Every broker sees his own file | So he doesn't have to call and ask where it stands.
PROJECT: Old files, one place | Eleven boxes from the first years, by street and number.
REVIEW: 5 | A loan from 1998 stood in our way. They found somebody who found the paper.
REVIEW: 5 | Every morning one line: what's missing and who has it. I could sleep.
REVIEW: 4 | Smooth closing. The coffee could be stronger.
REVIEW: 5 | As a broker I send them everybody. Nobody calls me angry.
REVIEW: 2 | They moved the date, and I heard it from the seller.
KNOW: How long does a title take? | A house about ten days. Rush in two days is $275 more, if the town plays along.
KNOW: What do you need to start? | The contract, or only the address and both names. We start the same day.
KNOW: What does it cost? | A house from $2,400. Tell us the price of the house, and you have ours in an hour.
KNOW: What do I bring to the closing? | Your ID and the bank check. We tell you the amount one day before.
KNOW: What if you find something? | We tell you the same day, and who has to fix it. Most things take a week.
GAP: Can we close in the evening?
GAP: Do you hold the keys if we move in early?
RULE: What I need from you | moves to Searching | Hi {first}, we started. Please send me the contract and a picture of your ID, both sides.
RULE: Bring this along | 1 day before Closing day | Hi {first}, tomorrow you close. ID, bank check, and time for one hour. I send you the amount by 4.
RULE: One year later | moves to Closed and paid | Hi {first}, enjoy the house! Keep our folder. When somebody asks for a paper one day, it's in there.
TEAM: Orders and phone | in
TEAM: Searches | in
TEAM: Closes at the table | out
STATUS: Found today: a loan from 1998, paid, and nobody ever told the county.
STATUS: Four closings, eleven pens, one very happy grandmother.
STATUS: Before you make an offer, look who really owns it. $325, five days.
FORM: What's it about? | Buying a house; Refinance; Only a search; A building; I'm a broker
SNIPPET: What to bring | Hi {first}, bring your ID and the check from the bank. The rest lies on the table.
SNIPPET: Where it stands | Your file is open. I write you every time a paper comes in, you don't have to ask.
FIRM: Real estate office | Title for every house they sell
FIRM: Investor | Searches before every offer
NEWS: Rates moved | Hi {first}, rates moved this week. If you refinance, your old file is still here, and it goes in half the time.
NEWS: For brokers | Hi {first}, from now on you get one line about every file of yours, each morning at 9. Which address should I add?
CAREFUL: Kleegr doesn't say who owns a house and gives no legal advice. It keeps what's missing in which file, who has it, and who was told.
HEARS: title company, title insurance, title agency, title search, title searches, title office, closings, real estate title, do closings, abstract company | title, deeds
`;
