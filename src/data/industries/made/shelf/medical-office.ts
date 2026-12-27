export default `
KIND: in
TRADE: Medical office | Doctors for the whole family: checkups, papers for school, a time for today, and bills that wait at the insurance
NAME: Orchard Medical
WORK: Visit | Visits
STEP: Asked for a time; Has a time; Was here; Bill is at the insurance; Patient pays; Closed; Went somewhere else
WAITS: Bill is at the insurance | Patient pays
PRICE: Checkup, once a year | 240 | 30 | With the papers for work or school
PRICE: First visit | 320 | 45 | We take the time to get to know you
PRICE: Child, checkup and school papers | 190 | 30
PRICE: Today, without a time | 165 | 20 | Every day from eight, also Sunday
PRICE: Specialist, first talk | 380 | 40
PRICE: Ask the nurse on the phone | 0 | 10
EXTRA: Form for camp | 25
EXTRA: Copy of all your papers | 15
QUIET: the yearly checkup, three children | 570 | 13 | Hi {first}, all three are due for the yearly checkup. Should I put them one after another? | One after another, yes! And Thursday, please. | Three checkups that were due in the fall.
OWES: her part of two visits | 130 | 18 | I thought the insurance paid it all! Just paid it, sorry.
CLAIM: a visit nobody came to | 45 | Why do I pay $45? I wasn't even there! | The hour was kept for you. Write us the day before, and next time it's free. | Ok, that's fair. Can I come Tuesday?
CALL: Hi, my son needs a paper for school tomorrow, and he had no checkup this year. Is there a time today? | A checkup for school today
LIST: Who comes today | Visit
COLUMN: Comes | date
COLUMN: What for | text
COLUMN: With whom | choice | Dr. Landau/Dr. Roth/Dr. Feder/The nurse
COLUMN: Price | money
STANDS: Asked for a time/Has a time/Waits in front/Inside/Done
ROW: Checkup for school, two boys | 0 | School papers, both of them | Dr. Landau | 380 | Waits in front
ROW: First visit, new in town | 0 | Brings the papers of the old office | Dr. Roth | 320 | Has a time
ROW: Yearly checkup, 10:30 | 0 | Paper for work | Dr. Roth | 240 | Inside
ROW: Form for camp, three girls | 1 | Forms are filled out already | The nurse | 75 | Has a time
ROW: Checkup, only after five | 2 | Works in the city | Dr. Feder | 240 | Asked for a time
ROW: Specialist, first talk | -2 | Insurance has to say yes first | Dr. Feder | 380 | Asked for a time
ROW: Whole family, one after another | 4 | Six people, one hour and a half | Dr. Landau | 1130 | Has a time
ROW: Paper for a new job | 0 | Needs it before four | The nurse | 165 | Waits in front
ROW: Yearly checkup, a grandfather | -1 | His daughter brings him | Dr. Roth | 240 | Done
ACT: Asked for a time | Offer 4:40 | Has a time | Hi {first}, about {what}: 4:40 is free today. Is it good? | 4:40 is great, thank you!
ACT: Has a time | We run late | Waits in front | Hi {first}, about {what}: the doctor runs twenty minutes late. Stay home a bit longer, we write you when to leave. | Best message I ever got from a doctor
ACT: Waits in front | The room is free | Inside | Hi {first}, about {what}: the room is free, second door on the left. | Coming
ACT: Inside | All done | Done | Hi {first}, about {what}: your papers are here, one press and you have them. | That was fast. Thank you!
MESS: I'm outside for twenty minutes. Does anybody know I'm here? | 1 | Two phones ring, and somebody stands at the window.
PAPER: Before your first visit | The hour is kept for you. Who can't come writes the day before, then it costs nothing. What the insurance doesn't pay comes to you in one bill, with a page that says why.
HELLO: Do you need a time today, a paper, or do you have a question about a bill?
ASKS: Hi, are you taking new patients? We just moved, a family of six
JOB: checkup for four children | 760 | 1
JOB: first visit, new in town | 320 | 1
JOB: paper for work, today | 165 | 1
JOB: yearly checkup | 240 | 2
JOB: a specialist, first talk | 380 | 2
JOB: checkups for a whole office | 5760 | 3
JOB: camp forms for 60 girls | 1500 | 3
JOB: yearly checkup, husband and wife | 480 | 4
JOB: a time every Sunday | 660 | 5
JOB: checkup before a new job | 240 | 6
JOB: a family from out of town | 960 | 7
VISIT: Checkup
VISIT: First visit
VISIT: Two boys, school papers
VISIT: Yearly checkup
VISIT: Forms for camp
VISIT: A family of six
VISIT: Checkup, late time
CALENDAR: Dr. Landau
CALENDAR: Dr. Roth
CALENDAR: The nurse
CHAT: whatsapp | Is there anything after five? | Wednesday at 5:20, with Dr. Feder | Take it! Thank you
CHAT: sms | Did my insurance answer? | They said yes this morning. Pick a day, and we write you in | Finally! Monday
CHAT: whatsapp | I lost the paper for school | It's here again, one press | You saved my morning
CHAT: email | We're an office of 24 people and everybody needs a checkup this month | We keep two mornings for you, twelve people each. Here's the price | Perfect, I send you the names
CHAT: webchat | Do you take the State plan?
CHAT: sms | I think I left my umbrella in the waiting room
CHAT: whatsapp | Can I get a copy of all my papers? We're moving
TICKET: Two bills for one visit | One says $65 and one says $40. Which one is right?
TICKET: Waited an hour | I had a time at nine and went in at ten. Nobody said anything.
TICKET: The form came back | School says a signature is missing on page two.
TASK: Call who didn't come yesterday
TASK: Six forms for camp wait for a signature
TASK: Two bills came back from the insurance, send them again
TASK: Order gloves and paper for the tables
TASK: Fill the free hour on Thursday
TASK: Write down who opens on Sunday
TASK: New family, get the papers from their old office
PROJECT: Nobody waits an hour | A text goes out when the doctor runs late, so people wait at home.
PROJECT: Every checkup that's due | 214 people weren't here for over a year. Forty a week get a message.
REVIEW: 5 | They wrote me to stay home another twenty minutes. Which doctor does that?
REVIEW: 5 | Four children, one hour, all the school papers done.
REVIEW: 4 | Good doctors. The parking is a story of its own.
REVIEW: 5 | I asked about a bill at ten at night and had an answer.
REVIEW: 2 | Nice doctor, but I called four times until somebody picked up.
KNOW: Are you taking new patients? | Yes. The first visit takes 45 minutes. Bring your card and the papers from your old office.
KNOW: Can I come today? | Yes, every day from eight without a time. Write us first, then you wait at home and not here.
KNOW: How much is a checkup? | $240, for a child $190. If you have insurance, we ask them first and tell you your part before.
KNOW: How do I get a school paper? | Write us the name of the child. If there was a checkup this year, you have it in an hour.
KNOW: Why did I get a bill? | It's the part your insurance left to you. The page with it says why, and you can pay it in parts.
GAP: Do you come to the house?
GAP: Can I talk to the doctor by video?
RULE: The day before | 1 day before Comes | Hi {first}, we see you tomorrow. Can't come? Write now, somebody waits for that hour.
RULE: How was it | moves to Was here | Hi {first}, thank you for coming. Is there still a question? Write it here, somebody answers today.
RULE: Your part of the bill | moves to Patient pays | Hi {first}, the insurance paid its part. Yours is on this page, with the reason. You can pay it in parts too.
TEAM: Front desk | in
TEAM: Bills and insurance | in
TEAM: Nurse | in
STATUS: School wants papers this week? Write us the name, you have them in an hour.
STATUS: Sunday from nine to one, without a time. Write first, wait at home.
STATUS: Once a year. It takes thirty minutes, and we remind you, so you don't have to.
FORM: What do you need? | A checkup; A paper for school or work; A time today; A question about a bill; We're new
SNIPPET: Your insurance | Hi {first}, we ask your insurance first and write you your part before you come. No surprises.
SNIPPET: First visit | Hi {first}, please bring your card, the papers from your old office, and ten minutes of patience for the forms.
FIRM: School | Papers for 300 children every fall
FIRM: Company | Checkups for everybody who starts there
NEWS: Checkups before camp | Hi {first}, every camp wants a form this year again. Come in January, it's quiet and you're done.
NEWS: Open on Sunday | Hi {first}, we're open on Sunday from nine to one now. No time needed, only write first.
CAREFUL: Kleegr keeps the times, the forms, the reminders and the bills. It holds no medical records and gives no advice about anybody's health, that stays with the doctor and in his program.
HEARS: medical office, medical center, urgent care, family doctor, primary care, pediatrician, pediatrics, doctors office | patients, checkups
`;
