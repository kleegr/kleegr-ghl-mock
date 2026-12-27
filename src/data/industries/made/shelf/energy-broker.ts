export default `
KIND: cases
TRADE: Energy broker | Finds stores, buildings and schools a better price for electric and gas
NAME: Second Meter Energy
WORK: Contract | Contracts
STEP: Asked us; Sent the bill; Prices are out; Signed; Switched over; Supplier paid us; Stays and overpays
WAITS: Prices are out | Signed
PRICE: Compare prices, electric or gas | 0 | 20 | The supplier pays us, not you
PRICE: Check a year of bills | 240 | 60 | Every meter, every line
PRICE: Wrong sales tax on the bill | 380 | 90 | For schools, shuls and apartment houses
PRICE: Energy report, two city buildings | 900 | 120 | Once a year, due in the spring
PRICE: Every meter watched, a year | 360 | 30 | You hear from us before a contract ends
EXTRA: One more meter, checked | 35
EXTRA: Report in the last week | 150
QUIET: a bakery's electric, at a fixed price | 1150 | 11 | Hi {first}, that price is gone, but today's is close. Should I hold it for you? | I thought it was one of those energy calls! My neighbor uses you. Yes. | They thought it was one of those energy calls.
OWES: energy reports for two buildings | 900 | 27 | Just paid it. I thought it was just another electric bill!
CLAIM: leaving a contract early | 250 | $250 to leave? Nobody told me it's for two years! | The price is fixed for 24 months. Leaving early costs $250 a meter. | 24 months, there it is. Ok, then I stay.
CALL: Hi, our electric bill went up by a third, and we didn't plug in anything new. Why? | A bill that jumped
LIST: Contracts that end | Contract
COLUMN: Ends | date
COLUMN: Good to know | text
COLUMN: Meter | choice | Electric/Gas/Both
COLUMN: A month | money
STANDS: Bill is missing/Getting prices/Offer is out/Held until 4/Switched
ROW: The supermarket's electric | 5 | Two partners, both have to say yes | Electric | 6800 | Offer is out
ROW: The laundromat's gas | -6 | On the high rate since it ended | Gas | 840 | Getting prices
ROW: The pizza store's gas | 9 | Page two of the bill is missing | Gas | 620 | Bill is missing
ROW: The school's electric and gas | 14 | The board meets once a month | Both | 4300 | Offer is out
ROW: The hallway lights, 48 apartments | 20 | Eleven meters, one owner | Electric | 1450 | Getting prices
ROW: The office above the bank | 12 | The landlord gets the bill | Electric | 390 | Bill is missing
ROW: The hall's air conditioning | 2 | Only 24 months, not 36 | Electric | 2900 | Held until 4
ROW: The cold storage, both meters | 33 | Runs day and night, good price | Electric | 9100 | Getting prices
ROW: The hardware store's electric | -10 | Fixed for 24 months | Electric | 710 | Switched
ACT: Bill is missing | The bill came | Getting prices | Hi {first}, the bill is here, every page. By tomorrow you have three prices for {what}. | I never looked at page two in my life
ACT: Getting prices | Three prices are in | Offer is out | Hi {first}, {what}: the best of three is {price} a month, fixed. It's good until 4. | And if I answer at 5?
ACT: Offer is out | Got it again | Held until 4 | Hi {first}, I got it again: {what}, {price} a month. Until 4. Sign on your phone. | Signing now, before my partner thinks again
ACT: Held until 4 | It's signed | Switched | Hi {first}, it's done: {what}, fixed for 24 months. The lights won't even blink. | And I bought candles
MESS: Is the price from this morning still good? My partner just said yes | 1 | You call the supplier, and the price moved an hour ago.
PAPER: Yes to ask | We may ask for your meter's history and get prices for you. The supplier pays us, and how much stands in the contract.
HELLO: Do you have a bill in front of you, or a letter that something ends?
ASKS: I got a letter that our electric contract ends. Is that good or bad?
JOB: a deli, electric and gas | 1380 | 1
JOB: a letter nobody understands | 640 | 1
JOB: four stores, one owner | 5200 | 1
JOB: a shul's heating gas | 980 | 2
JOB: a nursing home, both meters | 7400 | 2
JOB: a warehouse, new freezers | 3900 | 3
JOB: a dentist, electric | 460 | 3
JOB: a car wash, gas | 1240 | 4
JOB: a school, tax off | 4300 | 5
JOB: 48 apartments, hallway lights | 1450 | 6
JOB: a cafe, still high rate | 520 | 7
VISIT: Go through the bill
VISIT: Three prices, side by side
VISIT: Find the basement meter
VISIT: Sign before 4
VISIT: Meet both partners
VISIT: Two buildings, energy report
VISIT: Contract ends, new price
CALENDAR: Bill check
CALENDAR: Sign by 4
CALENDAR: Contracts that end
CHAT: whatsapp | My price is fixed. Why is the bill higher? | Your price stayed. The delivery part is the utility's, and that went up | So one half is fixed and one half is not
CHAT: sms | Somebody at the door wants to see my bill. Is that you? | No. We never come without calling. Don't show it | Good. I gave them a donut and no bill
CHAT: whatsapp | If I switch, who comes when the power is out? | The same utility as always. Only one line on the bill changes | That's what I wanted to hear
CHAT: email | We have eleven meters and I don't know what ends when. Can you make a list? | Yes. Send me one bill for each, and you get one page with all the dates | You'll have them tonight
CHAT: webchat | Do you also do private houses?
CHAT: whatsapp | I sent you page one. There are six more pages. You need them all?
CHAT: sms | My supplier writes that my price gets adjusted. What does adjusted mean?
TICKET: Still the old supplier | You said it switches this month. The bill still has the old name on it. What happened?
TICKET: Two bills at once | I got one from the old one and one from the new one. Do I pay both?
TICKET: The price went up | It was supposed to be fixed. I'm paying $90 more than last month. Can you explain it?
TASK: Prices for the laundromat, today
TASK: Ask for page two, pizza store
TASK: Who ends in the next 60 days?
TASK: Write to the school board
TASK: Energy report, building two
TASK: Ask the supplier about our payment
TASK: Call the one on the high rate
PROJECT: Nobody falls on the high rate | Everybody hears from us 90 days before a contract ends, and again at 30.
PROJECT: Spring reports | Thirty-one buildings, and every one needs its numbers before the city's day.
REVIEW: 5 | Three people called me about energy that week. Only one asked to see the bill.
REVIEW: 5 | They told me my old price is good, stay there. So I sent them all my cousins.
REVIEW: 4 | Saved us $400 a month. I still don't understand the bill, but I like the number.
REVIEW: 5 | They found eleven years of wrong tax on our school's gas bill.
REVIEW: 2 | I said yes at 5, the price was good until 4. Say that louder, please.
KNOW: What does it cost me? | Nothing. The supplier pays us, and how much stands in your contract, to the cent.
KNOW: Who do I call when the power is out? | The same utility as always. Only the supplier's line on your bill changes.
KNOW: How long is a contract? | Mostly 12, 24 or 36 months. Leaving early costs $250 a meter or more.
KNOW: What do you need from me? | One bill, every page, not older than two months. A picture is fine.
KNOW: How long is a price good? | The same day, mostly until 4. The market moves, and then we ask again.
GAP: I have solar on the roof. Can I still fix a price?
GAP: What happens to the contract if I sell the store?
RULE: It ends in 60 days | 60 days before Ends | Hi {first}, your contract ends in 60 days. After that comes the high rate. Send me your last bill?
RULE: You're signed | moves to Signed | Hi {first}, it's in. The switch shows on the next bill or the one after. Nobody turns off anything.
RULE: The first new bill | moves to Switched over | Hi {first}, your first bill with the new price is coming. Send me a picture, and I check the number.
TEAM: Office | in
TEAM: Prices | in
TEAM: Sees the stores | out
STATUS: Look at the line that says supply. Is it over 14 cents? Send me a picture.
STATUS: Prices are down this morning. Whose contract ends before summer? Write "bill".
STATUS: Told a customer today: don't switch, yours is good. That's also a service.
FORM: What is it for? | Store or restaurant; Apartment house; School or shul; Office or warehouse; I only got a letter
SNIPPET: Every page | Hi {first}, please send every page of the bill. The meter number and the end date hide on page two.
SNIPPET: Delivery and supply | The bill has two halves. Supply is the price we get you. Delivery is the utility's, nobody can change that.
FIRM: Supermarket | Electric, 24 months, six freezers
FIRM: Management office | Hallway lights in nine buildings
NEWS: Prices moved | Hi {first}, prices went down this week. Does your contract end this year? Then we can already lock the next one today.
NEWS: Before the summer | Hi {first}, the air conditioning doubles every bill in the summer. Do you know what you pay for a kilowatt hour? Send a picture.
CAREFUL: Kleegr doesn't know today's energy prices and doesn't read a meter. It knows what ends when, who has to say yes and which page is missing. Never promise a saving.
HEARS: energy broker, energy consultant, electricity broker, energy brokerage, sell electricity, sell energy, energy contracts, lower electric bills, save on electric bills, electric and gas rates, commercial energy, energy supplier, esco | electric bills, energy, electricity for stores
`;
