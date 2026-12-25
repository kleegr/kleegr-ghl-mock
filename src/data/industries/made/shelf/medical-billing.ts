export default `
KIND: cases
TRADE: Medical billing | Sends the bills of doctors' offices to the insurance, and goes after what comes back
NAME: Clean Claim Billing
WORK: Practice | Practices
STEP: Office called; Saw the claims; Price is out; Getting access; First month; Runs with us; Does it in-house
WAITS: Price is out | Getting access
PRICE: One doctor, a month | 950 | 45 | $5 on every $100 that comes in
PRICE: Old unpaid claims, up to 200 | 1400 | 60 | We go back twelve months
PRICE: New doctor, all insurances | 450 | 60 | The forms, and then the calling
PRICE: Five doctors, a month | 4200 | 60 | For a group, with a report every week
PRICE: Look at your last fifty claims | 0 | 30 | You see what you're losing
EXTRA: Patient bills by mail, a month | 85
EXTRA: One more insurance for a doctor | 90
QUIET: the old claims from last year | 1400 | 20 | Hi {first}, those old claims get harder every week. Should we take them off your desk? | I was embarrassed to show you how many there are. Yes, take them all! | They were embarrassed to show you the pile.
OWES: a month of billing, two doctors | 1850 | 26 | Just paid it. Now you know how it is to wait for insurance!
CLAIM: the fee on what patients paid themselves | 310 | Why do you take from the copays? My front desk collected those. | $5 on every $100 that comes in, also what patients pay at the desk. | Also at the desk. Ok, there it is.
CALL: We're two doctors, and half of our claims come back. Can you take over the billing? | Claims that come back
LIST: Unpaid claims | Claim
COLUMN: Answer is due | date
COLUMN: Why it came back | text
COLUMN: How many | number
COLUMN: Worth | money
STANDS: Came back/Waits for the office/Sent again/On hold with them/Approved
ROW: The six wrong birthdays | -2 | The birthday doesn't match | 6 | 840 | Sent again
ROW: The big one, two pages | 0 | They say page 2 never came | 1 | 2400 | On hold with them
ROW: The four old cards | 1 | Insurance changed in the fall | 4 | 620 | Waits for the office
ROW: The eleven from one afternoon | 1 | No referral number | 11 | 1980 | Waits for the office
ROW: The one they lost twice | 3 | Nobody there knows | 1 | 310 | Sent again
ROW: The new doctor's first batch | 6 | The doctor isn't on their list yet | 14 | 2650 | Came back
ROW: The two maiden names | 2 | The name from before the wedding | 2 | 290 | Came back
ROW: The small ones under fifty | 8 | Nobody ever looked at them | 23 | 780 | Came back
ROW: The three for second insurance | -4 | The first one had to pay first | 3 | 540 | Approved
ACT: Came back | Fixed, goes out again | Sent again | Hi {first}, about {what}: I found out why. It's fixed and went out again today. | That was it? One little number?
ACT: Waits for the office | Got what was missing | Sent again | Hi {first}, I got what was missing for {what}. It all goes out tonight. | Good. It was under a coffee cup
ACT: Sent again | Call the insurance | On hold with them | Hi {first}, no answer yet about {what}. I'm calling them now. That can take an hour. | Better you than me!
ACT: On hold with them | They're paying it | Approved | Hi {first}, I finally got a person about {what}. The answer is yes, give it ten days. | Ten days I can live with. Thank you!
MESS: Did they pay the big one already? I have payroll tomorrow | 2 | You're on hold about exactly that one, forty minutes already.
PAPER: Billing agreement | You send us every visit by the next morning. Our bill comes on the 5th. Either side can stop with 60 days' notice.
HELLO: Are you a doctor's office, or are you calling about a bill you got?
ASKS: Hi, our biller left last week and nobody knows the password. Can you help?
JOB: billing for two doctors | 1850 | 1
JOB: claims nobody sent since summer | 1400 | 1
JOB: a therapist who works alone | 380 | 1
JOB: a new doctor, six insurances | 900 | 2
JOB: a clinic with five doctors | 4200 | 2
JOB: 140 old claims | 1400 | 3
JOB: a dentist's insurance side | 950 | 3
JOB: a second office in Brooklyn | 950 | 4
JOB: three months without a biller | 2850 | 5
JOB: an eye doctor, every month | 950 | 6
JOB: only the hard claims | 650 | 7
VISIT: Go over the month together
VISIT: Look at fifty claims
VISIT: Show the new front desk
VISIT: Papers for the new doctor
VISIT: Meet the office manager
VISIT: Why copays don't add up
VISIT: Plan for the old claims
CALENDAR: Monthly report
CALENDAR: First look
CALENDAR: Front desk training
CHAT: whatsapp | A patient says our bill is wrong | Send me the number on top of the bill. I look and call the patient myself | You're the best
CHAT: email | Do we need the back of the insurance card too? | Always both sides. The address for the claims is on the back | Then we scan both from now on
CHAT: sms | How did we do this month? | $38,400 came in, $4,100 more than last month | Nice! What changed?
CHAT: whatsapp | The new doctor starts in two weeks. Can we bill right away? | Not yet. The insurances need about 90 days. Let's talk today | Oh no. Ok, call me at 2
CHAT: sms | They sent us a check and I don't know for what
CHAT: email | The insurance wants us to send money back. Do we have to?
CHAT: webchat | Do you also work with speech therapists?
TICKET: Patient got billed twice | The insurance paid, and the patient still got a bill from us. That's embarrassing.
TICKET: Payment on the wrong doctor | A $920 check is under the wrong doctor's name. Can you move it?
TICKET: Report doesn't match the bank | Your report says 38 and the bank says 36. Where are the two thousand?
TASK: Call about everything over 30 days
TASK: Ask three offices for card pictures
TASK: Post yesterday's checks
TASK: New prices for codes in January
TASK: Papers for the new doctor, page 9
TASK: Which claims run out this month?
TASK: Send the monthly reports
PROJECT: Old claims, one last try | 312 of them, the biggest first, before their time runs out.
PROJECT: One page for front desks | What to ask and what to scan, so fewer come back.
REVIEW: 5 | Money that was a year old suddenly came in. I had written it off.
REVIEW: 5 | They told us our own front desk was the problem. They were right.
REVIEW: 4 | Good work. The first month was a lot of questions.
REVIEW: 5 | My wife did the billing at night. Now she sleeps, and more comes in.
REVIEW: 2 | They're good, but I had to ask for the report every month.
KNOW: How long until the money comes? | Most insurances pay in about 21 days. After 30 days we call them.
KNOW: What do you cost? | $5 on every $100 that comes in. If nothing comes in, you pay nothing.
KNOW: Why do claims come back? | Nine out of ten times it's a wrong name, birthday or card. We fix it in two days.
KNOW: How long for a new doctor? | About 90 days until the insurances say yes. Start before the first day.
KNOW: What do you need from our office? | Every visit by the next morning, and the insurance card, both sides.
GAP: Can you answer when patients call about a bill?
GAP: What happens with our old billing company?
RULE: Time to call | 1 day after Answer is due | Hi {first}, the insurance is late with an answer. We're calling them. You don't have to do anything.
RULE: What we need first | moves to Getting access | Hi {first}, welcome! To start we need a login of our own, never yours, and the list of your insurances.
RULE: The first month | moves to First month | Hi {first}, this month you see less money than usual, that's the change. From the second month it's steady.
TEAM: Front desk | in
TEAM: Claims | in
TEAM: Calls insurances | in
STATUS: On hold with an insurance for 52 minutes. The music doesn't get better.
STATUS: One wrong digit in a birthday, and nobody gets paid. We look before we send.
STATUS: Is there a drawer with old claims in your office? Open it. We don't laugh.
FORM: What's going on with your billing? | Claims come back; Our biller left; New doctor starts; Old unpaid claims; I want a second look
SNIPPET: Both sides, please | Hi {first}, please scan the front and the back of the card, every time, also when nothing changed.
SNIPPET: Where is my claim | It's with the insurance. Most answer in 21 days. After 30 days we call them, you don't have to ask.
FIRM: Clinic | Five doctors, a report every week
FIRM: Therapy Center | Claims for twelve therapists
NEWS: New cards in January | Hi {first}, in January half of your patients have a new insurance card. Please ask everybody and scan both sides.
NEWS: Old claims | Hi {first}, claims older than ten months run out soon. Send us the list, we tell you what's still worth it.
CAREFUL: Kleegr doesn't send claims to an insurance and isn't made for health records. It keeps which claim waits for whom. Never ask for a patient's name or what they came for.
HEARS: medical billing, medical biller, billing for doctors, doctor billing, bill insurance for doctors, bill for doctors, medical claims, dental billing, credentialing, billing for clinics, billing for therapists | denials, unpaid claims, billing company, insurance claims
`;
