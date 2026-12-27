export default `
KIND: cases
TRADE: Software company | Builds programs and apps for other businesses, and keeps them running
NAME: Plain Button Software
WORK: Project | Projects
STEP: Asked; Listened to it; Price is out; Signed; Being built; Works and paid; Stays with the paper
WAITS: Price is out | Signed
PRICE: Program for one office | 9500 | 60 | Six weeks, a look every week
PRICE: Phone app | 18000 | 90 | Both kinds of phones
PRICE: Two programs that talk to each other | 2800 | 60 | So nobody types it twice
PRICE: We look after it, a month | 650 | 30 | For companies. Small changes are in it
PRICE: First talk, with a drawing | 0 | 60 | You show how you do it today
EXTRA: One more person who may log in | 15
EXTRA: Bring over the old list | 480
QUIET: a program for a warehouse | 9500 | 20 | Hi {first}, are you still counting your warehouse on paper? I kept the drawing. | The paper got wet yesterday. All of it. Yes, please start! | They still trusted the paper.
OWES: three months of looking after | 1950 | 27 | Just paid it. Nothing broke, so I forgot you exist!
CLAIM: a button that wasn't in the plan | 900 | It's one button! Why does a button cost $900? | What isn't on the list we both signed is a new price. | The button sends 400 bills, true. Ok, build it.
CALL: We type every order in three times. Can you make that one time? | Orders typed three times
LIST: What people reported | Report
COLUMN: Promised for | date
COLUMN: Where it happens | text
COLUMN: How bad | choice | Nobody can work/Annoying/Only ugly
COLUMN: Hours | number
STANDS: Can't find it yet/Found it/Being fixed/They try it/Works
ROW: The bills come out twice | 0 | On the first of the month | Nobody can work | 3 | Found it
ROW: The slow Monday | 1 | Only Mondays, 9 to 10 | Annoying | 6 | Can't find it yet
ROW: The name that's too long | 2 | On the label | Only ugly | 1 | Being fixed
ROW: The app that forgets | -1 | On older phones | Annoying | 5 | They try it
ROW: The report nobody asked for | 4 | Comes at 3 AM | Annoying | 2 | Being fixed
ROW: The wrong sum in line 40 | 0 | Orders over 40 lines | Nobody can work | 4 | Can't find it yet
ROW: The picture upside down | 3 | From the driver's phone | Only ugly | 2 | Found it
ROW: The new driver's login | -2 | At the warehouse | Nobody can work | 1 | They try it
ROW: The green that's blue | -5 | Front page | Only ugly | 1 | Works
ACT: Can't find it yet | Found it! | Found it | Hi {first}, I found it: {what}. It's one small thing, and it hid well. | I knew it isn't me!
ACT: Found it | Fix it | Being fixed | Hi {first}, we're fixing {what} right now. You can go on working. | Working is a big word today
ACT: Being fixed | Let them try | They try it | Hi {first}, {what} should be gone. Please do it once the way you always do. | Clicking like a madman. Looks good
ACT: They try it | It holds | Works | Hi {first}, {what} is done and closed. If it ever comes back, just answer here. | It didn't come back. I almost miss it
MESS: 400 bills just went out twice! Did you see that? | 1 | You're showing somebody the new version, and your phone doesn't stop.
PAPER: Building agreement | We build what's on the list we both signed, in six weeks, and you look at it every week. A new wish gets its own price. A third now, a third in the middle, a third when it works.
HELLO: Does something not work right now, or do you want something new?
ASKS: Hi, we do everything in a sheet with 14,000 lines. Can you save us?
JOB: orders typed three times | 2800 | 1
JOB: a list with 14,000 lines | 9500 | 1
JOB: an app for drivers | 18000 | 1
JOB: a program from 2004 | 14500 | 2
JOB: two offices, one list | 6800 | 2
JOB: labels that print by themselves | 3400 | 3
JOB: an app for parents of a camp | 12500 | 3
JOB: a warehouse on paper | 9500 | 4
JOB: a price list for forty stores | 11000 | 5
JOB: a program for a printer's jobs | 9500 | 6
JOB: an idea on a napkin | 18000 | 7
VISIT: Watch how they work, one day
VISIT: Weekly look, version three
VISIT: Go over the list, sign it
VISIT: First talk with a drawing
VISIT: Teach the office, one hour
VISIT: Switch over on a Sunday
VISIT: Look at the old program
CALENDAR: First talks
CALENDAR: Weekly look
CALENDAR: Switching over
CHAT: whatsapp | It says error and a long number | Send me a picture. And what did you press before? | Nothing. Ok, everything
CHAT: email | What does it cost if we want it in Yiddish too? | $1,800 more, and it reads from right to left everywhere | My father will finally use it
CHAT: sms | Is it down or is it me? | It's your internet. Try your phone without the wifi | It's me. Sorry
CHAT: whatsapp | Can we see it before it's done? | Every Tuesday, 20 minutes. You click, I write down | I like that, no surprises
CHAT: sms | My secretary wants the button bigger
CHAT: webchat | Do you build things like Kleegr?
CHAT: email | Can we get our data out if we ever leave?
TICKET: Same error every Monday | Every Monday at 9:15 it hangs for ten minutes. We drink coffee.
TICKET: New girl can't get in | She started today and stands behind me since an hour.
TICKET: Somebody deleted a customer | Our biggest customer is gone from the list. Can you bring him back?
TASK: Find out what happens Mondays
TASK: Copy of everything, test it
TASK: Price for the bigger button
TASK: Write down what we promised
TASK: New phones to try the app
TASK: Call about the signed list
TASK: Show version three on Tuesday
PROJECT: One page for every customer | What's being built, what's broken, what comes next.
PROJECT: Older phones on the shelf | Eleven of them, because half the drivers have one of those.
REVIEW: 5 | They sat in our office a whole day and only watched. Then they built it.
REVIEW: 5 | We type it once now. My secretary brought them a cake.
REVIEW: 4 | Works well. Six weeks were eight.
REVIEW: 5 | I pressed the wrong thing and deleted a year. It was back in ten minutes.
REVIEW: 2 | Good program. But for every small wish there's a new price.
KNOW: How long does it take? | A program for one office about six weeks. An app about three months.
KNOW: Can we see it while you build? | Yes, every Tuesday, 20 minutes. You click, we listen.
KNOW: What if something breaks? | If nobody can work, we answer in 15 minutes. Everything else the same day.
KNOW: Who owns it in the end? | You do, with all of your data, the day the last bill is paid.
KNOW: Do we need new computers? | Almost never. It runs in the browser, on phones too.
GAP: Can you teach our old bookkeeper to use it?
GAP: What happens if you go on vacation?
RULE: Show me your day | moves to Listened to it | Hi {first}, please collect one day of papers, sheets and yellow notes for me. The messy ones help most.
RULE: Every Tuesday | moves to Being built | Hi {first}, from now on you see it every Tuesday for 20 minutes. Bring the person who'll really use it.
RULE: Did it hold? | 2 days after Promised for | Hi {first}, two days later: does it still work? If you see it once more, answer with a picture.
TEAM: Listens and draws | in
TEAM: Builds it | in
TEAM: Answers when it breaks | in
STATUS: We watched somebody type the same order three times today. That ends in six weeks.
STATUS: Version one: 14 buttons. Version four: three. The customer says thank you.
STATUS: The best sentence of the week: "My father used it alone."
FORM: What takes up your day? | Typing things twice; A list that's too long; An old program; I want an app; Something else
SNIPPET: Picture of the error | Hi {first}, a picture of the whole screen please, and what you pressed right before. Nothing is also an answer.
SNIPPET: New wish | Good idea! It isn't on our list, so I send you a small price for it today, and you decide.
FIRM: Distributor | Orders, labels and stock in one place
FIRM: Day camp | An app for the parents
NEWS: What's new | Hi {first}, three small things are new since today, and one of them was your idea. Look at the green dot.
NEWS: Before your busy season | Hi {first}, your busy weeks are coming. Should we go through everything once before, so nothing stops in the middle?
CAREFUL: Kleegr doesn't write programs and can't look into theirs. It keeps who reported what, what was promised for when, and which list was signed.
HEARS: software company, software, software developer, software developers, app developer, build apps, make apps, programmer, programmers, programming, custom software, develop software, develop apps, coding | apps, programs, computers
`;
