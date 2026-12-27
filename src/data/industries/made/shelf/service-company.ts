export default `
KIND: cases
TRADE: Service company | Does the work for people and for companies
NAME: Your Company
WORK: Job | Jobs
STEP: Asked; We talked; Price is out; Said yes; In work; Done; Went with somebody else
WAITS: Price is out | Said yes
PRICE: Small job | 180 | 60
PRICE: Regular job | 640 | 120
PRICE: Big job | 2400 | 240
PRICE: Every month | 450 | 60 | You stop when you want
PRICE: One hour | 95 | 60
EXTRA: Needed today | 75
EXTRA: Outside of our hours | 60
QUIET: a big job | 2400 | 15 | Hi {first}, your price from two weeks ago is still good. Should I put you on the calendar? | I had to ask my partner, and she was away. Now it's a yes! | They had to ask a partner who was away.
OWES: the last job | 640 | 27 | Just paid it. It was sitting in my mail the whole time, sorry!
CLAIM: a regular job | 640 | I didn't know it would be this much! | The price was sent in writing, and you said yes to it. | You're right, I found the message. I'm paying it today.
CALL: Hi, somebody told me about you. Can you help me this week? | Somebody new, this week
LIST: Open jobs | Job
COLUMN: Promised for | date
COLUMN: What's missing | text
COLUMN: Who waits | choice | We do/They do/Nobody
COLUMN: Price | money
STANDS: Waits for them/On the calendar/In work/Stuck/Done
ROW: Regular job | 3 | An answer | They do | 640 | Waits for them
ROW: Big job, first part | 0 | Nothing | Nobody | 2400 | In work
ROW: Small job | -2 | One paper | They do | 180 | Stuck
ROW: Every month, for an office | 1 | Nothing | Nobody | 450 | On the calendar
ROW: Regular job, second time | 4 | A picture of it | They do | 640 | Waits for them
ROW: Two hours | 0 | Nothing | Nobody | 190 | In work
ROW: Big job for a company | 6 | A signature | They do | 2400 | Waits for them
ROW: Small job, needed fast | 1 | Nothing | We do | 255 | On the calendar
ROW: Regular job, last week | -4 | Nothing | Nobody | 640 | Done
ACT: Waits for them | They answered | On the calendar | Hi {first}, thank you, now I have everything for your {what}. It's on the calendar. | Good, see you then
ACT: On the calendar | We started | In work | Hi {first}, we started on your {what}. You hear from me the minute it's done. | Great, thank you
ACT: Stuck | It goes on | In work | Hi {first}, your {what} goes on again. I had to wait for one thing, and it's here. | Thanks for telling me
ACT: In work | It's done | Done | Hi {first}, your {what}: done! The bill is in here, {price}. | That was fast
MESS: Is it done yet? I called twice today | 2 | You leave what you're doing and ask around who has it.
PAPER: What we do | What's written here is what we do, at this price. Anything on top gets its own price before we start.
HELLO: Is it about something we do for you already, or something new?
ASKS: Hi, somebody told me about you. What does it cost?
JOB: a small job, this week | 180 | 1
JOB: something for an office | 640 | 1
JOB: a price for every month | 450 | 1
JOB: a big job, two parts | 2400 | 2
JOB: a regular job for a neighbor | 640 | 2
JOB: every month, for a school | 450 | 3
JOB: three hours | 285 | 3
JOB: the same as last year | 640 | 4
JOB: a big job for a company | 2400 | 5
JOB: a small job, needed fast | 255 | 6
JOB: two hours | 190 | 7
VISIT: First talk
VISIT: Regular job
VISIT: Big job, first part
VISIT: Look at it together
VISIT: Small job
VISIT: Every month, for an office
VISIT: Go over the price
CALENDAR: First talk
CALENDAR: Jobs
CALENDAR: Office
CHAT: whatsapp | How much is a small job? | $180. Do you want me to put you in for this week? | Yes, Tuesday please
CHAT: sms | Can we move tomorrow to after 12? | Sure. Is 12:30 good? | Perfect
CHAT: email | Can you send me the price in writing? | Attached. It's good for 30 days | Looks good. When can you start?
CHAT: whatsapp | My neighbor asks if you can help there too | Gladly! Send me the number, I'll write today | Sent
CHAT: webchat | Do you also do small jobs?
CHAT: sms | Can somebody call me back today?
CHAT: whatsapp | Is mine done?
TICKET: Took longer than you said | You said Tuesday, and it's Thursday. What happened?
TICKET: Paid twice | I see two payments on my card. Can you look?
TICKET: Wrong name on the bill | Can you put the bill on my company's name?
TASK: Call back about the price
TASK: Call the three who owe the most
TASK: Ask for the missing paper
TASK: Answer the last review
TASK: Look over next week
TASK: Send the price to the school
TASK: Close last month's bills
PROJECT: Every price in one place | One list, so everybody says the same price.
PROJECT: Somebody for the busy weeks | Who do we ask, and what do they need to know on the first day?
REVIEW: 5 | They wrote back in a minute, and everything was the way they said.
REVIEW: 5 | Fair price, and it stayed that price.
REVIEW: 4 | Good work. One day later than they said, but they told me.
REVIEW: 5 | I didn't have to call once.
REVIEW: 2 | Good work, but nobody told me it would take longer.
KNOW: What does it cost? | A small job is $180, a regular one $640. For more you get a price in writing.
KNOW: How fast can you come? | Mostly this week. Needed today is $75 more.
KNOW: When do I pay? | When it's done. For a big job half when we start.
KNOW: Can I have it every month? | Yes, $450 a month, and you stop when you want.
KNOW: Do you work for companies too? | Yes, with one bill at the end of the month.
GAP: Do you work outside of the county?
GAP: Can I pay in three parts?
RULE: It's tomorrow | 1 day before Promised for | Hi {first}, your job should be done tomorrow. You hear from me.
RULE: Thank you | moves to Said yes | Hi {first}, thank you! You get a day and a time from us today.
RULE: Were you happy | moves to Done | Hi {first}, it's done. Were you happy with it? If not, write me here.
TEAM: Office | in
TEAM: Does the jobs | out
TEAM: Bills | in
STATUS: Two free spots this week. Write "me", and one is yours.
STATUS: Thank you for the nice words this week!
STATUS: A price in writing the same day. Just write what you need.
FORM: What do you need? | A small job; A big job; Every month; A price first
SNIPPET: The price | Hi {first}, here's the price in writing. It's good for 30 days.
SNIPPET: One thing is missing | Hi {first}, for your job I still need one thing from you. Then it goes on the calendar.
FIRM: Office | Every month
FIRM: School | A few times a year
NEWS: Free spots | Hi {first}, we have two free spots next week. Should I hold one for you?
NEWS: Time for the next one | Hi {first}, it's a while since the last time. Should I put you in again?
CAREFUL: Kleegr doesn't do the job itself. It keeps who asked, what was promised and for when, what's missing, and who still has to pay.
`;
