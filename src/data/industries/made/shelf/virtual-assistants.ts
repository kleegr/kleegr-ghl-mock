export default `
KIND: shifts
TRADE: Virtual assistants | Finds office people who work from far away, and makes sure they show up
NAME: Second Desk Remote
WORK: Seat | Seats
STEP: Asked; Wrote down the job; Price is out; Said yes; First week; Runs well, paid; Hired a cousin
WAITS: Price is out | Said yes
PRICE: Full day, a month | 1480 | 60 | 40 hours a week, New York hours
PRICE: Half day, a month | 820 | 45 | Mornings or afternoons
PRICE: Answers the phone, a month | 1650 | 60 | Friendly, and in your name
PRICE: Five people with a manager, a month | 7400 | 90 | For a company, one bill
PRICE: One week, to try | 290 | 30 | Same person who stays after
EXTRA: Sunday, a month | 140
EXTRA: Bookkeeping, on top | 220
QUIET: a full day for a busy office | 1480 | 14 | Hi {first}, she's still free, the one who did inboxes for a doctor. Should I hold her? | I had to clean my inbox first so she doesn't faint. It's hopeless. Yes! | They were ashamed of their inbox.
OWES: five people for two months | 14800 | 22 | Just paid it. The girl you sent found the bill in my mail!
CLAIM: a month somebody quit in the middle | 820 | She stayed only two weeks. Why the whole month? | If somebody leaves, a new person comes in three days, and the month goes on. | The new one came on day two, that's true. She's better, too.
CALL: I have 3,000 emails I didn't read. Can somebody do that for me? | Somebody for the inbox
LIST: Seats this week | Seat
COLUMN: Starts | date
COLUMN: Works on | text
COLUMN: Which hours | choice | 9 to 5/Mornings/Afternoons/Sunday too
COLUMN: A month | money
STANDS: Nobody yet/They talk today/First week/Sits well/Changed
ROW: The inbox with 3,000 mails | 0 | Mail and calendar | 9 to 5 | 1480 | They talk today
ROW: The phone for a plumber | -1 | Calls, books jobs | Sunday too | 1790 | Nobody yet
ROW: The orders of an online store | 1 | Orders and returns | 9 to 5 | 1480 | First week
ROW: The books for two buildings | 2 | Bills, rent list | Mornings | 1040 | They talk today
ROW: The designer, half day | 3 | Pictures for posts | Afternoons | 940 | Nobody yet
ROW: The five for an insurance office | 0 | Renewals | 9 to 5 | 7400 | First week
ROW: The one who chases bills | -2 | Calls about money | Mornings | 820 | Nobody yet
ROW: The doctor's front desk | 5 | Appointments | 9 to 5 | 1650 | They talk today
ROW: The lawyer's typist | -6 | Letters | Afternoons | 820 | Sits well
ACT: Nobody yet | Found two | They talk today | Hi {first}, for {what} I have two good ones. Do you have 15 minutes today, by video? | At 2, if the kids are quiet
ACT: They talk today | That's the one | First week | Hi {first}, {what}: it's settled, the first day is {day}. I'm there the first hour too. | Do I have to clean my desk?
ACT: First week | They get along | Sits well | Hi {first}, how was the first week with {what}? Give me one thing that should be better. | She organized me. I found my own number!
ACT: Sits well | Send somebody new | Changed | Hi {first}, for {what} a new person starts tomorrow. Everything was written down, you explain nothing twice. | Overnight? You people are crazy
MESS: It's 9:20 and nobody is online. My phone rings and rings! | 1 | You have three offices waiting, and it's night where they live.
PAPER: Seat agreement | One price a month, no contract for a year. If it doesn't fit, a new person comes in three days for $0. You stop with two weeks' notice.
HELLO: Do you have somebody from us already, or is it the first time?
ASKS: Hi, can they really answer like they sit in my office?
JOB: somebody for 3,000 mails | 1480 | 1
JOB: a phone that rings all day | 1650 | 1
JOB: half a day for a bookkeeper | 1040 | 1
JOB: an online store's returns | 1480 | 2
JOB: a girl who makes nice posts | 940 | 2
JOB: five people for renewals | 7400 | 3
JOB: somebody who chases bills | 820 | 3
JOB: a front desk for a clinic | 1650 | 4
JOB: orders for a warehouse | 1480 | 5
JOB: mornings for a contractor | 820 | 6
JOB: somebody just for one week | 290 | 7
VISIT: Video talk, two people
VISIT: Write down the job
VISIT: First hour together
VISIT: End of the first week
VISIT: Go over five seats
VISIT: Second talk, bookkeeper
VISIT: Plan for the busy season
CALENDAR: Video talks
CALENDAR: First days
CALENDAR: How is it going
CHAT: whatsapp | Does she work when it's a holiday there? | She works by your calendar, not hers. Your days off are her days off | Even Chol Hamoed? Perfect
CHAT: sms | Can she see my bank account? | Only what you open. We start with nothing and add slowly | Good, then slowly
CHAT: email | We need five people for renewals, starting next month | $7,400 a month with a manager. Four are ready, the fifth talks to you on Tuesday | Tuesday at 10
CHAT: whatsapp | She's too polite to tell me she doesn't understand | I'll talk to her tonight. Tomorrow she asks | She asked eleven things. Great!
CHAT: sms | Is somebody free just for tomorrow?
CHAT: webchat | What if I don't like the person?
CHAT: email | Can one of them speak Yiddish?
TICKET: Nobody online at 9 | Second time this month. My customers think we closed.
TICKET: Sent it to the wrong one | A price list for one customer went to another one. That's bad.
TICKET: Two bills this month | I got one for the old person and one for the new one.
TASK: Two people for the plumber's phone
TASK: Check who's online, 8:55
TASK: Ask about the first week, three
TASK: Test English on the phone
TASK: Write down the job, rent list
TASK: Somebody for tomorrow, one day
TASK: Bills on the 1st
PROJECT: A second one for every seat | Somebody who knows the job and jumps in when the first one is out.
PROJECT: A book for each office | How they answer the phone, who's who, what never to say.
REVIEW: 5 | I have an inbox with zero in it. I took a picture for my wife.
REVIEW: 5 | She quit, and two days later the new one knew everything already.
REVIEW: 4 | Very good. The first week you have to explain a lot.
REVIEW: 5 | My customers ask me where she sits. I say: in the back.
REVIEW: 2 | Good person, but twice nobody was there at 9.
KNOW: What does it cost? | $1,480 a month for a full day, $820 for half. No year, no agency fee.
KNOW: How fast can somebody start? | You talk to two people within three days, and the first day is the week after.
KNOW: What if it doesn't work out? | A new person comes in three days, for $0. Everything is written down already.
KNOW: Do they work our hours? | Yes, New York time, and your holidays.
KNOW: How do I know they're working? | You see the hours every evening, and a short list of what was done.
GAP: Can they come to us for a week to learn?
GAP: Do you find people for the office here too?
RULE: Write it down | moves to Wrote down the job | Hi {first}, tonight please write down ten things you did today that you didn't have to do yourself. That's the job.
RULE: Tomorrow at nine | 1 day before Starts | Hi {first}, tomorrow is the first day. Please have the logins ready, only the ones needed at first.
RULE: First week over | moves to First week | Hi {first}, how did the first days go? Tell me one thing that's good, and one that isn't.
TEAM: Talks to offices | in
TEAM: Finds people | in
TEAM: Watches the hours | in
STATUS: 3,000 mails on Sunday. Zero on Thursday. She's on vacation now. No, she isn't.
STATUS: Ten things you did today that somebody else could do. Write them down once.
STATUS: It's 9 in Monsey and 9 in the evening there. Good evening and good morning!
FORM: What takes your time? | Emails; The phone; Bills and books; Orders; All of it
SNIPPET: Ten things | Hi {first}, write down ten things you did today that you didn't have to do yourself. Send me the list, that's how we start.
SNIPPET: New person | If it doesn't fit, tell me in one line. A new person comes in three days, and you explain nothing twice.
FIRM: Insurance office | Five people for renewals
FIRM: Online store | Orders, returns and questions
NEWS: Before the busy season | Hi {first}, in six weeks your phone doesn't stop. A person who starts now knows everything by then. Should I look for one?
NEWS: Is there a list? | Hi {first}, what do you still do yourself at ten at night? Send me the list. I know somebody who's awake then.
CAREFUL: Kleegr doesn't check if somebody sits at the computer. It keeps who works for whom, which hours were agreed, and what was said after the first week.
HEARS: virtual assistant, virtual assistants, remote workers, remote staff, remote employees, outsourcing, outsourced staff, offshore staff, office help overseas, people overseas | remote, assistants, overseas
`;
