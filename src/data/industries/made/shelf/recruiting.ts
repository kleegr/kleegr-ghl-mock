export default `
KIND: broker
TRADE: Recruiting, office jobs | Finds office people for companies, from the front desk to the bookkeeper
NAME: Good Hire
WORK: Search | Searches
STEP: Company called; Job is written; Price is out; Searching; Interviews; Started and paid; Hired a cousin
WAITS: Price is out | Searching
PRICE: Front desk or assistant | 4500 | 45 | Paid when they start, not before
PRICE: Bookkeeper | 7800 | 45
PRICE: Office manager | 9500 | 60
PRICE: Five people for a new office | 24000 | 60 | For companies that are growing
PRICE: First talk about the job | 0 | 20 | What it pays, and who fits in there
EXTRA: Calling three old bosses | 150
EXTRA: Test in spreadsheets, one person | 60
QUIET: an office manager for a school | 9500 | 15 | Hi {first}, I have two people for your office. You pay when one starts. Send them? | Only when one starts? I thought it's half up front. Yes, send both! | They thought half has to be paid up front.
OWES: a bookkeeper who started a month ago | 7800 | 19 | Just paid it. The bookkeeper you sent us found the bill!
CLAIM: the fee for a front desk person | 4500 | I know that person from shul! What am I paying for? | Whoever we send and you hire, there's a fee, also if you knew them. | True. I saw that face every week and never asked.
CALL: My bookkeeper is leaving in two weeks. Do you have somebody who can close a month alone? | a bookkeeper, soon
LIST: Open jobs | Job
COLUMN: Needs somebody by | date
COLUMN: What it pays | text
COLUMN: Has to | text
COLUMN: Our fee | money
STANDS: Looking/Two to meet/Offer is out/Starts soon/Started
ROW: The part-time bookkeeper job | -3 | $38 an hour | Close a month alone | 5200 | Looking
ROW: The front desk job | 0 | $23 an hour | Speak Yiddish, smile on the phone | 4500 | Looking
ROW: The office manager job | 4 | 78 thousand | Say no to eleven people nicely | 9500 | Offer is out
ROW: The dispatcher job | 1 | 62 thousand | Stay calm | 6200 | Two to meet
ROW: The payroll job | 9 | 68 thousand | Know two states | 6800 | Looking
ROW: The purchasing job | 6 | 65 thousand | Haggle | 6500 | Two to meet
ROW: The boss's assistant job | 2 | 58 thousand | Read a terrible handwriting | 5800 | Starts soon
ROW: The order desk job | 5 | $21 an hour | English and Spanish | 4200 | Offer is out
ROW: The collections job | -2 | 52 thousand | Be friendly, but not give in | 5200 | Started
ACT: Looking | I have two | Two to meet | Hi {first}, two good people for {what} are in your email. Please don't wait, others want them too. | Tomorrow at 10 and at 11. I'm making coffee
ACT: Two to meet | They want one | Offer is out | Hi {first}, your offer for {what} is out. I call tonight, when nobody at work is listening. | Don't let this one get away!
ACT: Offer is out | It's a yes | Starts soon | Hi {first}, it's a yes for {what}! They give notice tomorrow. Please order a chair. | The chair is standing there already
ACT: Starts soon | First day | Started | Hi {first}, today is the first day of {what}. Take them to lunch, then they stay. | Pizza is ordered!
MESS: Did you find somebody? I'm answering the phones myself, and I'm not nice | 2 | You're in an interview, hearing somebody's whole life story.
PAPER: Search agreement | You pay the day somebody starts, not before. If they leave in the first 90 days, we find another one, free.
HELLO: Are you looking for people, or are you looking for a job?
ASKS: Hi, we need somebody for the phones, nice and quick. What does it cost?
JOB: somebody for the phones | 4500 | 1
JOB: a bookkeeper, three days | 5200 | 1
JOB: somebody who knows insurance | 6500 | 1
JOB: an assistant for two partners | 5800 | 2
JOB: five people, new warehouse office | 24000 | 2
JOB: a secretary for a yeshiva | 4500 | 3
JOB: a controller, very quiet search | 14000 | 3
JOB: an order desk in Spanish | 4200 | 4
JOB: a manager for a clinic | 9500 | 5
JOB: a payroll person | 6800 | 6
JOB: somebody who does everything | 4500 | 7
VISIT: Interview, front desk
VISIT: Interview, bookkeeper
VISIT: Meet a new company
VISIT: Write the job together
VISIT: Test in spreadsheets
VISIT: How was the first week?
VISIT: Two people meet the boss
CALENDAR: Interviews
CALENDAR: Companies
CALENDAR: First week calls
CHAT: whatsapp | What did they think of me? | They liked you. They want to know if you can start at 8:30 | For them, at 8
CHAT: email | We'd like somebody with ten years of experience, for $18 an hour | For $18 I find somebody with ten weeks. For $27 it works | Let me ask my partner
CHAT: sms | I'm outside for the interview and nobody opens | Ring at the side door. They're all on the phone, that's why they need you | I'm in!
CHAT: whatsapp | How do I say what I want to earn? | One number, not a range. Say it once and be quiet | Ok. I'll practice in the car
CHAT: sms | The person from this morning didn't come
CHAT: email | We interviewed six. Can we see six more?
CHAT: whatsapp | I got a second offer. What do I do?
TICKET: Left after three weeks | The assistant got a better offer and left. You said there's a guarantee.
TICKET: Nobody told me no | I was at an interview two weeks ago and heard nothing. Did they take somebody?
TICKET: Current boss found out | Somebody called my office about me. That can't happen. Who was it?
TASK: Tell four people it's a no
TASK: Ask the school what they thought
TASK: Call old bosses about the dispatcher
TASK: Write the payroll job, two sentences
TASK: Who starts next week? Call them
TASK: First 90 days over, three people
TASK: New resumes, 31 since yesterday
PROJECT: The nice ones who weren't taken | Two hundred good people from last year, with what they can do.
PROJECT: What jobs pay here | One page, so nobody asks for ten years at $18.
REVIEW: 5 | They sent two people, not twenty. We took the first one.
REVIEW: 5 | I looked for a job for five months. Here somebody called me back.
REVIEW: 4 | It took them six weeks. But that person is still here.
REVIEW: 5 | They told us our salary is too low. That hurt, and then it worked.
REVIEW: 2 | Good people, but I never know where my search stands.
KNOW: When do I pay? | The day somebody starts. If you hire nobody, it's $0.
KNOW: What if the person leaves? | In the first 90 days we find another one, free.
KNOW: How long does it take? | A front desk about two weeks, a bookkeeper five. If you answer the same day, it's quicker.
KNOW: What does it cost me to find a job? | Nothing, $0. The company pays us.
KNOW: Will my boss find out? | Not from us. Nobody gets your name before you say yes to that one company.
GAP: Do you find people who work from home?
GAP: Can you look over my resume?
RULE: Two days left | 2 days before Needs somebody by | Hi {first}, you need somebody in two days. Did you like one of the two? A good one is gone by tomorrow.
RULE: One question before we search | moves to Searching | Hi {first}, we're looking. One question: why did the last one leave? The true answer helps me most.
RULE: The first week | moves to Started and paid | Hi {first}, how was the first week? If something is off, tell me now and not after three months.
TEAM: Office | in
TEAM: Talks to companies | in
TEAM: Does the interviews | in
STATUS: Who can close a month alone and wants to be home by four? Write me, quietly.
STATUS: Three offices need somebody for the phones. $23 an hour, coffee is good.
STATUS: You found the right one? Say it today. By tomorrow somebody else did.
FORM: What are you looking for? | Somebody for my office; A bookkeeper; Several people; I'm looking for a job; Just asking what it costs
SNIPPET: Before the interview | Hi {first}, ten minutes early, one question about the company, and turn off your phone. You can do this!
SNIPPET: What we need from you | What it pays, who the boss is, and why the last one left. Then we start today.
FIRM: Wholesaler | Order desk and bookkeeping
FIRM: School Office | Secretaries before the year starts
NEWS: After the holidays | Hi {first}, after Yom Tov everybody looks for people the same week. Do you need somebody? Tell me now, then you're first.
NEWS: One year already | Hi {first}, the person we sent you is there a year. Time for a raise, before I hear from them.
CAREFUL: Kleegr doesn't look for people and doesn't pick anybody. It keeps which job is open, who was sent where, and who has to hear a no. Never say why somebody wasn't taken.
HEARS: recruiting, recruiter, recruiters, recruitment, headhunter, headhunting, find employees for companies, find people for offices, office people for companies, place people in offices, job placement | hiring, resumes, employment agency, placement, candidates
`;
