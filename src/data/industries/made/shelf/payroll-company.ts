export default `
KIND: cases
TRADE: Payroll company | Runs the payroll for small businesses, with the taxes and the year-end forms
NAME: Check Day Payroll
WORK: Client | Clients
STEP: Called us; Showed last quarter; Price is out; Setting up; First payroll ran; Every week now; Still by hand
WAITS: Price is out | Setting up
PRICE: Weekly payroll, up to 10 people | 140 | 20 | A month, direct deposit and taxes included
PRICE: Weekly payroll, up to 30 people | 260 | 30 | A month
PRICE: Year-end forms, up to 25 people | 185 | 60 | Printed, mailed and sent in
PRICE: Three companies, one owner | 480 | 45 | A month, three separate bills
PRICE: Look at your last quarter | 0 | 30
EXTRA: A run outside your day | 45
EXTRA: Letter from the state, answered | 95
QUIET: payroll for nine people, the year | 1680 | 20 | Hi {first}, do you still write the checks by hand? Should we take it over? | Every week until midnight! I thought we're too small for you. Yes, take it. | They thought nine people are too small for you.
OWES: a month's payroll for 41 people | 420 | 29 | Just paid it. You pay all my people on time, and I forget you!
CLAIM: a second run in one week | 45 | $45 for one little check? I only forgot one guy! | Every run outside your day is $45, also for one check. | Ok, I signed that. I won't forget him again.
CALL: Hi, I got a letter from the state about payroll taxes. Should I be nervous? | A state letter
LIST: Payrolls this week | Payroll
COLUMN: Check day | date
COLUMN: What's missing | text
COLUMN: People | number
COLUMN: How they get paid | choice | Direct deposit/Paper checks/Both
STANDS: Waits for hours/Hours are in/Waits for a yes/Sent/Everybody got paid
ROW: The bakery's payroll | 1 | One night shift, not written down | 14 | Both | Waits for a yes
ROW: The electrician's payroll | -1 | A new worker without a form | 6 | Direct deposit | Hours are in
ROW: The school's payroll | 2 | Three substitutes, how many days? | 41 | Paper checks | Waits for hours
ROW: The car wash payroll | 1 | Tips, by person | 11 | Both | Waits for hours
ROW: The dental office payroll | 0 | Nothing, only the yes | 8 | Direct deposit | Waits for a yes
ROW: The grocery's payroll | 2 | Overtime, two cashiers | 27 | Direct deposit | Hours are in
ROW: The flower shop's bonus run | 3 | Before tax or after? | 4 | Paper checks | Waits for hours
ROW: The trucking payroll | 0 | Nothing | 19 | Direct deposit | Sent
ROW: The hall's waiters | -2 | Nothing | 33 | Paper checks | Everybody got paid
ACT: Waits for hours | Ask for the hours | Hours are in | Hi {first}, for {what} I'm only missing the hours. A picture of the paper is fine. | Here it is. The coffee stain is a 7
ACT: Hours are in | Send the numbers | Waits for a yes | Hi {first}, {what} is counted. Look it over and write yes, then it goes out. | Give me five minutes, I'm on a ladder
ACT: Waits for a yes | Changed, sent out | Sent | Hi {first}, still in time! The change is in, and {what} goes out now. | Thank you! They were all looking at me
ACT: Sent | It's all done | Everybody got paid | Hi {first}, {what} is done, taxes too. The stubs are in your email. Good week! | The best kind of message
MESS: Wait, did you send it already? I forgot somebody's whole night shift | 1 | You stop the run, count again, and four others are waiting.
PAPER: Payroll agreement | Hours are here by noon, two days before check day. Taxes go out the same day as the checks.
HELLO: Do we do your payroll already, or are you starting new?
ASKS: Hi, I just hired my first worker. What do I have to do now?
JOB: a first worker, everything new | 140 | 1
JOB: eleven people, three states | 340 | 1
JOB: a nanny, every week | 75 | 1
JOB: a restaurant with tips | 290 | 2
JOB: two companies, same workers | 360 | 2
JOB: a switch before New Year | 260 | 3
JOB: a school, 41 people | 420 | 3
JOB: payroll for a new store | 140 | 4
JOB: a contractor, paper checks | 140 | 5
JOB: a dental office, direct deposit | 140 | 6
JOB: seven people, cash in envelopes | 140 | 7
VISIT: Go through last quarter
VISIT: First payroll, together
VISIT: Read the state's letter
VISIT: Year-end, check the addresses
VISIT: Three companies, one talk
VISIT: Set up direct deposit
VISIT: Bonus run, how much
CALENDAR: First talk
CALENDAR: Year-end
CALENDAR: Deadlines
CHAT: whatsapp | One of my guys says his check is short | Nine hours less than last week. I'm sending you the page | Ok, somebody forgot about leaving early
CHAT: sms | Can I give a bonus without it being half gone? | It's taxed like pay. Tell me what should be in the hand, I count it backwards | $500. In the hand
CHAT: whatsapp | I'm on vacation and nobody has the hours | Same as last week for everybody? You can fix it next time | Same as last week. You're a genius
CHAT: email | We want to switch before the new year. What do you need from us? | Last quarter's papers, and a form for each of the 22 people. We do the rest | That I can do
CHAT: webchat | Do you also do a household with one nanny?
CHAT: whatsapp | A worker moved and didn't tell anybody. Where did the year-end form go?
CHAT: sms | I pressed yes too fast. Is it too late?
TICKET: Wrong bank account | One worker changed banks and told me today. The money went to the old one. What now?
TICKET: Name is spelled wrong | The check has one letter too many and the bank won't take it. Can you print a new one?
TICKET: Letter from the state | They say I owe $312 for a quarter you did. Can you look before I pay it?
TASK: Year-end addresses, 60 still missing
TASK: Order envelopes for the forms
TASK: Answer two letters from the state
TASK: New minimum wage, check every client
TASK: Call who didn't send hours
TASK: Bonus runs before the new year
TASK: Print paper checks for the school
PROJECT: Year-end | Eleven hundred forms, out by the end of January. Every wrong address costs a stamp and a call.
PROJECT: No more paper checks | Forty clients still print them. Who goes to direct deposit first?
REVIEW: 5 | I used to do it at the kitchen table until one in the morning. My wife sends regards.
REVIEW: 5 | The state sent a letter. I sent them the letter. I never heard about it again.
REVIEW: 4 | Always right. A little strict with the noon deadline, and they're right about that too.
REVIEW: 5 | I forgot a guy, wrote at the last minute, and everybody still got paid.
REVIEW: 2 | Good people, but in January I couldn't get anybody on the phone for three days.
KNOW: Until when do you need the hours? | By noon, two days before check day. After that it's a second run, $45.
KNOW: What does it cost? | $140 a month for up to 10 people, $260 for up to 30. Taxes are included.
KNOW: I hired somebody. What do you need? | The tax form, the ID page and the pay by hour. Before the first check, please.
KNOW: When do the year-end forms come? | By the end of January. Send us new addresses before the first of the year.
KNOW: Can I switch in the middle of the year? | Yes. We need every pay stub since January, and it takes about ten days.
GAP: Can workers see their pay stubs on the phone?
GAP: Do you also do workers' comp?
RULE: Where are the hours | 2 days before Check day | Hi {first}, two days to check day. Please send the hours by noon, a picture is fine.
RULE: We're setting up | moves to Setting up | Hi {first}, welcome! First we need one tax form for each person. Send them as you get them.
RULE: After the first one | moves to First payroll ran | Hi {first}, the first one ran. Ask your people if every name and number on the stub is right.
TEAM: Front desk | in
TEAM: Payroll | in
TEAM: Taxes and letters | in
STATUS: Bonus before the new year? Write me the name and the number that should be in the hand.
STATUS: A worker moved? Send us the address now, not after the form comes back.
STATUS: New year, new minimum wage. We checked all of our clients. Did yours?
FORM: How many people do you pay? | Only one; Up to 10; Up to 30; More than 30; I'm just opening
SNIPPET: Got a letter | Hi {first}, don't pay it yet and don't throw it out. Send me a picture of every page.
SNIPPET: New worker | I need the tax form, what you pay an hour, and the first day. Before the first check, please.
FIRM: School | Forty people, teachers and substitutes
FIRM: Restaurant | Waiters, tips, two pay rates
NEWS: Year-end | Hi {first}, the year-end forms go out in January. Did any worker move or change a name? Send it now, please.
NEWS: Minimum wage | Hi {first}, the minimum wage changes with the new year. We already looked at your list. Write yes, and we change it.
CAREFUL: Kleegr doesn't count wages or send money to workers. It keeps who sent hours, who said yes and what's still missing. No tax advice, a person answers that.
HEARS: payroll company, payroll service, payroll business, do payroll, run payroll, payroll for businesses, payroll for small businesses | payroll, payrolls, pay stubs, direct deposit for workers, pay other people's workers
`;
