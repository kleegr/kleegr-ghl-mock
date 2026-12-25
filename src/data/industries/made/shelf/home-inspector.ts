export default `
KIND: out
TRADE: Home inspection | Looks at a house from the roof to the boiler before somebody buys it
NAME: Attic to Boiler
WORK: Inspection | Inspections
STEP: Called; Wants a day; Price is out; Booked; Was there; Report is out; Bought without looking
WAITS: Price is out | Booked
PRICE: One-family house | 625 | 180 | About three hours, you can walk along
PRICE: Two-family house | 795 | 210
PRICE: Condo or apartment | 450 | 120
PRICE: Store or small building | 1400 | 240 | For companies, with a report for the bank
PRICE: Look again after repairs | 195 | 60 | Did they really fix it?
EXTRA: Radon test | 175
EXTRA: Termite report | 95
QUIET: an inspection for a two-family | 795 | 11 | Hi {first}, about the two-family: should I set up the time with the agent myself? | You do that? I've waited two weeks for that agent. Yes, please! | They were waiting for the agent to call back.
OWES: an inspection and a termite report | 720 | 33 | Just paid it. It was in box 41, we're still unpacking!
CLAIM: coming a second time | 195 | $195 to come again? It's not my fault the water was off! | If water, gas or lights are off, coming again costs $195. | Fine, it says so. I'm sending this bill to the seller.
CALL: We're buying a house and have ten days to look at it. Do you have time this week? | a house, ten days
LIST: Reports to finish | Report
COLUMN: Report promised for | date
COLUMN: What else to test | text
COLUMN: Who lets me in | choice | Agent/Seller/Key box
COLUMN: Price | money
STANDS: On the calendar/Was there/Waits for the lab/Writing it/Report is out
ROW: The flat-roof house | -1 | Radon | Seller | 970 | Waits for the lab
ROW: The yellow corner house | 0 | Termites | Agent | 720 | Writing it
ROW: The split level | 1 | Radon and termites | Agent | 895 | Was there
ROW: The third floor condo | 2 | Nothing | Key box | 450 | On the calendar
ROW: The farmhouse with a well | 3 | Water | Seller | 850 | Waits for the lab
ROW: The oil tank house | 1 | Tank in the yard | Agent | 925 | Writing it
ROW: The store under two apartments | 5 | Camera in the sewer | Key box | 1400 | On the calendar
ROW: The freshly painted house | 2 | Radon | Key box | 800 | Was there
ROW: The brick ranch | -3 | Termites | Seller | 720 | Report is out
ACT: On the calendar | I was there | Was there | Hi {first}, I'm done with {what}, three hours and 214 pictures. The report comes as promised. | 214? I only saw the kitchen!
ACT: Was there | Test is in | Waits for the lab | Hi {first}, the test from {what} is at the lab. They need two days, and I'm writing already. | Ok, I'll tell my lawyer two days
ACT: Waits for the lab | Lab answered | Writing it | Hi {first}, the lab answered about {what}. It goes into the report now, with what it means. | Good or bad? No, don't say. I'll wait
ACT: Writing it | Report is out | Report is out | Hi {first}, the report on {what} is in your email. Read page one first, that's what matters. | 68 pages! Ok, page one
MESS: Where's the report? My lawyer needs it today, before four | 2 | You're lying in a crawl space, and your phone lights up.
PAPER: Inspection agreement | We look at what we can see and reach, not behind walls or under snow. The report comes within one day.
HELLO: Is it a house you want to buy, or your own?
ASKS: Hi, how much is an inspection? We signed last night and I'm nervous
JOB: a house with three additions | 625 | 1
JOB: a two-family, both tenants home | 795 | 1
JOB: a condo for their son | 450 | 1
JOB: a new house, last look | 625 | 2
JOB: a store with a basement | 1400 | 2
JOB: a house with a well | 800 | 3
JOB: radon only | 175 | 3
JOB: a split level, this week | 720 | 4
JOB: look again after the repairs | 195 | 5
JOB: a colonial with a pool | 625 | 6
JOB: a house, gone by lunch | 625 | 7
VISIT: Yellow house, agent opens
VISIT: Two-family, key box
VISIT: Pick up the radon test
VISIT: Look again, new boiler
VISIT: New house, before closing
VISIT: Go through the report together
VISIT: Condo, third floor
CALENDAR: Inspections
CALENDAR: Pick up tests
CALENDAR: Talk about reports
CHAT: whatsapp | Is it a good house? | It's a house from 1962 that somebody loved. Read page one, and then call me | Calling you in five minutes
CHAT: sms | The agent says nobody ever takes an inspection any more | The agent isn't the one who pays for the new roof | You know what? Book it
CHAT: whatsapp | Can my father-in-law come along? He knows houses | Sure. He holds the flashlight | He's already looking for his boots
CHAT: email | Can you change the word "old" in the report? The seller is upset | The boiler is from 1987. I can write "from 1987" | That's fair
CHAT: sms | It snowed. Can you still see the roof?
CHAT: whatsapp | What's radon, and do I need it?
CHAT: webchat | We live here 20 years. Do you also look at a house nobody is selling?
TICKET: The faucet nobody saw | We moved in, and the faucet in the basement drips. It isn't in the report.
TICKET: Report went to the agent | The agent had the report before me. I paid for it, please send it only to me.
TICKET: Page 14 says left | It says the crack is on the left side, and it's on the right. The bank is asking.
TASK: Write the report, yellow house
TASK: Mail the two radon tests
TASK: Ask the agent about the gas
TASK: New batteries for both flashlights
TASK: Move the roof, rain tomorrow
TASK: Send reports to three lawyers
TASK: Bill for the look after repairs
PROJECT: Page one in plain words | Five things that matter, before the other 60 pages.
PROJECT: Second inspector | In April we say no to two houses a day.
REVIEW: 5 | They found a leak behind the washing machine. The seller took off $9,000.
REVIEW: 5 | Three hours, and answered every question my mother had. She had many.
REVIEW: 4 | Very thorough. I couldn't sleep after reading it, but very thorough.
REVIEW: 5 | They told me what's serious and what's just an old house.
REVIEW: 2 | Good inspection, but I waited two days for the report, and I had three.
KNOW: How long does it take? | A one-family about three hours. The report comes within one day.
KNOW: Can I come along? | Please do, best for the last 45 minutes. Bring shoes you don't love.
KNOW: Do I need the radon test? | It's $175 and takes two days. Here many houses have a basement, so most people do it.
KNOW: Can the house fail? | No, it isn't a test. You see what costs money now, and what can wait five years.
KNOW: Do you fix what you find? | Never, not for a dollar. Whoever inspects shouldn't earn on the repair.
GAP: Can you tell me what the repairs will cost?
GAP: Do you also look for mold?
RULE: The report is coming | 1 day before Report promised for | Hi {first}, tomorrow you get the report. Set aside half an hour, read page one, and then we talk.
RULE: Page one first | moves to Report is out | Hi {first}, did you read page one? If something scares you, call me before you call the seller.
RULE: Everything has to be on | moves to Booked | Hi {first}, you're booked. Please ask the seller that water, gas and lights are on, and that I can get to the attic.
TEAM: Office | in
TEAM: Inspector | out
TEAM: Second inspector | out
STATUS: Found today in an attic: a train set, a sled and a very wet corner.
STATUS: Buying in the winter? Ask the seller for a picture of the roof without snow.
STATUS: Open every faucet at the same time. Then you know more than from ten pictures.
FORM: What are you buying? | One-family; Two-family; Condo; Store or building; I live here already
SNIPPET: What's in it | Hi {first}, roof, attic, boiler, pipes, electric, walls and basement. Radon and termites cost extra.
SNIPPET: Don't be scared | Every report is long, also for a good house. Read page one, then call me, then worry.
FIRM: Law Office | Buyers who need the report quickly
FIRM: Relocation Company | Families moving in from far
NEWS: One year later | Hi {first}, it's almost a year in your house. Before the builder's year is over, let me look once more. $195.
NEWS: Selling in the spring? | Hi {first}, whoever sells in the spring should know now what an inspector will find. I look before the buyer does.
CAREFUL: Kleegr doesn't see what's wrong in a house and doesn't write the report. Never say that a house is good or bad, and never what a repair costs.
HEARS: home inspector, home inspection, home inspections, house inspector, house inspections, inspect homes, inspect houses, building inspector, radon test | inspections, inspector, inspect
`;
