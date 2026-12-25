export default `
KIND: out
TRADE: IT support for offices | Keeps the computers, the email and the internet of offices running
NAME: Plugged In IT
WORK: Office | Offices
STEP: New call; Walked through; Price is out; Said yes; Setting it up; It all runs; Nephew does it
WAITS: Price is out | Said yes
PRICE: Five computers, a month | 450 | 60 | $90 a computer, and we answer within the hour
PRICE: One hour, from here | 140 | 60 | We look at your screen, you drink your coffee
PRICE: New computer, set up | 1180 | 120 | Files, email and printer, all moved over
PRICE: Twenty computers, a month | 1800 | 60 | For a whole office, new people included
PRICE: Walk through your office | 0 | 45 | We count, and we look in the closet
EXTRA: Old laptop wiped clean | 65
EXTRA: Second screen, hung up | 190
QUIET: backup for nine computers | 1080 | 17 | Hi {first}, one line for your boss: computer breaks, the files are back by lunch. Ok? | Finally in one line! I read it to my boss. It's a yes! | They couldn't explain it to the boss.
OWES: a new computer and moving the files | 1180 | 22 | Just paid it. The reminders went to somebody who doesn't work here any more!
CLAIM: a call on Sunday night | 285 | $285 for ten minutes? You clicked twice! | After 6 and on Sunday the first hour is $285, also for ten minutes. | Ok. But those were two very good clicks.
CALL: Our internet is down and nobody can work. Can somebody look right now? | Internet is down
LIST: Open problems | Problem
COLUMN: Promised for | date
COLUMN: What they say | text
COLUMN: Where | choice | From here/At the office/On our table
COLUMN: Price | money
STANDS: New/Somebody's on it/Waits for a part/Please try it/Solved
ROW: The slow computer in front | -2 | Takes ten minutes to wake up | At the office | 285 | Waits for a part
ROW: The second floor printer | 0 | It says offline, but it's on | From here | 140 | New
ROW: The new bookkeeper's laptop | 1 | Starts tomorrow at 9 | On our table | 1180 | Somebody's on it
ROW: The boss's email | 0 | It sends, but nothing comes in | From here | 70 | Please try it
ROW: The Wi-Fi in the warehouse | 3 | Stops at the ninth row | At the office | 640 | Waits for a part
ROW: The shared folder | 1 | Gone, and nobody touched it | From here | 140 | Somebody's on it
ROW: The password nobody knows | 2 | Who set it up left in the spring | From here | 70 | New
ROW: The scanner at the counter | 4 | It scans, but where to? | From here | 140 | New
ROW: The server among the coats | -4 | Too hot in the closet | At the office | 570 | Solved
ACT: New | Somebody's on it | Somebody's on it | Hi {first}, one of us is looking at {what} right now. Ten minutes, and please don't unplug anything. | Nobody is touching it. We're standing around it
ACT: Somebody's on it | Please try it | Please try it | Hi {first}, I changed something on {what}. Please try it now, and tell me the truth. | It works! What was it?
ACT: Waits for a part | The part is here | Somebody's on it | Hi {first}, the part for {what} came. I put it in before your people come to work. | Great, then nobody has an excuse
ACT: Please try it | It's solved | Solved | Hi {first}, I'm closing {what}. If it comes back this month, it's on us. | It's working. I'm not touching it any more
MESS: Nobody in the office can print, and the boss is standing here | 2 | You're under somebody else's desk, with a flashlight in your mouth.
PAPER: Support agreement | $90 a month for every computer, and somebody answers within the hour. You can stop with 30 days' notice.
HELLO: Can you still work right now, or is everything down?
ASKS: Hi, our computer person left. Do you take over a mess of eleven computers?
JOB: an office with eleven computers | 990 | 1
JOB: email for a new company | 340 | 1
JOB: internet in the back rooms | 640 | 1
JOB: moving an office, cables too | 2800 | 2
JOB: a school with thirty laptops | 2700 | 2
JOB: backup for a law office | 1200 | 3
JOB: four new computers | 4720 | 3
JOB: a folder everybody can see | 420 | 4
JOB: phones and internet, new store | 1650 | 5
JOB: five computers, every month | 450 | 6
JOB: somebody who is always there | 6000 | 7
VISIT: Switch the internet box
VISIT: Two new computers, set up
VISIT: Look in the server closet
VISIT: Cables for the new room
VISIT: New bookkeeper, first morning
VISIT: Count computers, make a price
VISIT: Try if the backup works
CALENDAR: At the office
CALENDAR: From here
CALENDAR: Walk through
CHAT: whatsapp | My screen is black and I have a meeting in five minutes | Is the little light on? Then press it once, long | It was the cable. Don't tell anybody
CHAT: sms | A message says my mailbox is full and I should click here | Don't click! Delete it. That's not from us and not from anybody nice | Good that I asked first
CHAT: whatsapp | We have a new person starting tomorrow. Is a computer ready? | If I know today by 3, it stands there at 9 with the email set up | You know now. Thank you!
CHAT: email | Why do we pay every month when nothing happened? | Nothing happened because we fixed 14 things before you saw them. The list is attached | Ok, I take it back
CHAT: webchat | Can you get back a file I deleted in the summer?
CHAT: sms | It says I have to restart. Should I?
CHAT: whatsapp | Who can see my emails? Only me?
TICKET: Internet stops at 3 o'clock | Every day at three it stops for ten minutes. We already know when to take a break.
TICKET: Still gets the old mail | Somebody left a year ago, and the mail still comes to me. Can you stop it?
TICKET: Wrong number of computers | You bill us for eleven computers, and we have nine. Two went in the garbage.
TASK: Try the backup, three offices
TASK: Close the accounts of who left
TASK: Order two laptops, one more spare
TASK: Which computers are over six years old?
TASK: Bring a fan for the closet
TASK: Label the cables by the dentist
TASK: Renew what runs out in January
PROJECT: No more old computers | Forty computers too old to be safe, changed ten a month.
PROJECT: Every office on paper | One page for each: what they have, where it stands, when it runs out.
REVIEW: 5 | They called me and said my computer is going to break. Next day it did. We were ready.
REVIEW: 5 | Somebody who explains it and doesn't roll their eyes.
REVIEW: 4 | It works. I still don't know what they did.
REVIEW: 5 | Our whole office moved on a Sunday, and Monday morning everybody could print.
REVIEW: 2 | Good people, but I had to explain the same problem to three of them.
KNOW: How fast does somebody answer? | On the monthly plan within one hour. Without a plan, the same day.
KNOW: What does it cost on Sunday? | $285 for the first hour, then $140. Every other day it's $140 from the start.
KNOW: Nothing works. What do I do first? | Turn it off, count to ten, turn it on. That fixes half of it.
KNOW: Can you buy the computer for us? | Yes, $1,180 all set up. Bought alone it's often the wrong one.
KNOW: Do we really need a backup? | $10 a month for a computer. We try it on the first of every month.
GAP: Can you also fix my son's laptop?
GAP: Can I see what my people do on their computers?
RULE: Tomorrow we work on it | 1 day before Promised for | Hi {first}, tomorrow we work on it. Please leave the computer on tonight, and save what you have open.
RULE: Before we set it up | moves to Said yes | Hi {first}, great! Please send me a list of everybody who works there, how the name is spelled, and who needs which printer.
RULE: The first month | moves to It all runs | Hi {first}, everything runs. One thing: when somebody new starts or leaves, write me here the same day.
TEAM: Help desk | in
TEAM: Goes to offices | out
TEAM: Servers and backup | in
STATUS: It says "urgent" and "click here"? It's never urgent. Send it to me first.
STATUS: Before you call: is it plugged in? No shame. It was the plug twice this week.
STATUS: Found today in a closet: a server under eleven winter coats.
FORM: What's going on? | Nothing works; It's slow; New person or new computer; We're moving; I want a price for the office
SNIPPET: Restart first | Hi {first}, please restart it once, really off and on, not only the screen. Then write me what you see.
SNIPPET: A strange email | Don't click on anything in it. Send me a picture of it and leave it where it is.
FIRM: Accounting Office | Fourteen computers, nothing down in April
FIRM: Yeshiva Office | Computers, phones and the printer room
NEWS: Old computers | Hi {first}, some of your computers are over six years old. I made a list, what goes first and what can wait. Want to see it?
NEWS: Who left this year? | Hi {first}, write me the names of everybody who left this year. We close their email before somebody else uses it.
CAREFUL: Kleegr doesn't watch computers and doesn't go into them. It keeps who called about what, who's on it and what was promised. Never ask for a password.
HEARS: it support, it company, it services, it guy, it for offices, managed it services, computer support, tech support, office computers, computers for offices, computer networks, network support, help desk, helpdesk | networks, servers, backups, computer guy
`;
