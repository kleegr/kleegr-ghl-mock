export default `
KIND: class
TRADE: Tutoring for kids | Helps children with reading, math, kriah and Gemara, one on one
NAME: One More Page
WORK: Student | Students
STEP: Report card came; Short test; Price is out; Hours are set; Comes every week; Passed and paid; Sister helps now
WAITS: Price is out | Hours are set
PRICE: One hour, one child | 80 | 60 | Two together are $55 each
PRICE: Twice a week, one month | 620 | 60 | Always the same tutor
PRICE: Ten hours before the Regents | 780 | 60 | Only with old tests
PRICE: A tutor for your school | 700 | 60 | Ten hours a week, in your building
PRICE: First talk, short test | 45 | 30 | Comes off the first month
EXTRA: Written report for the school | 80
EXTRA: Tutor comes to the house | 15
QUIET: reading help for a third grader | 620 | 15 | Hi {first}, we also come to the house, and nobody sees it. Should we start? | That's it! He doesn't want his friends to see him. At home, yes! | They didn't want the friends to find out.
OWES: ten hours before the Regents | 780 | 19 | Just paid. It was an 87! I forgot to tell you, and to pay.
CLAIM: a report for the school | 80 | Eighty dollars for one page? It's only a letter to the school! | Written reports for the school are paid like one hour, $80. | Ok, I signed that. And the principal read every word. Paying.
CALL: My daughter is in fourth grade, and we both cry over fractions. Can you help us? | Fractions, fourth grade
LIST: Kids and their hours | Hour
COLUMN: Next hour | date
COLUMN: Where | choice | Here/At home/In school
COLUMN: What's hard | text
COLUMN: Package | money
STANDS: Waits for a tutor/Needs an hour/Hour is set/Was here/Doesn't need us
ROW: Sixth grade math | 0 | Here | Fractions, test tomorrow | 320 | Needs an hour
ROW: First grade kriah | -2 | At home | Mixes up two letters | 620 | Waits for a tutor
ROW: Algebra for the Regents | 2 | Here | Got a 62 last time | 780 | Hour is set
ROW: Third grade reading | 1 | At home | Reads it, can't say it over | 620 | Hour is set
ROW: Eighth grade Gemara | 4 | Here | Test for the new mesivta | 900 | Waits for a tutor
ROW: Tenth grade essay | 3 | Here | Has a title, and nothing else | 400 | Needs an hour
ROW: Homework for the twins | 0 | At home | One notebook, two children | 520 | Was here
ROW: First year of English | 5 | In school | Came from Antwerp in the summer | 700 | Hour is set
ROW: Times tables by heart | -5 | Here | Everything with a seven | 320 | Doesn't need us
ACT: Waits for a tutor | Found a tutor | Needs an hour | Hi {first}, I found the right tutor for your {what}. Very patient, and can start this week. | Patient is good. You'll see why
ACT: Needs an hour | Give the next hour | Hour is set | Hi {first}, I moved somebody. The next hour is for your {what}. Bring the book! | You saved the report card. And my evening
ACT: Hour is set | They were here | Was here | Hi {first}, your {what} went well today. Ten minutes at home tonight, not more. | Ten minutes? It takes an hour to start
ACT: Was here | They can do it | Doesn't need us | Hi {first}, your {what}: that's it, you don't need us any more. We're a little sad! | A 94! It's hanging on the fridge
MESS: He has a math test tomorrow, and he tells me now! Anything tonight? | 1 | You're with one student, and three mothers want tonight.
PAPER: Tutoring agreement | An hour that's cancelled after noon the same day is paid. A written report for the school is paid like one hour, $80. The tutor stays the same.
HELLO: Which grade is it, and what's the hard part?
ASKS: Hi, do you have somebody for seventh grade math? Very smart, very lazy
JOB: math for a seventh grader | 620 | 1
JOB: kriah before first grade | 620 | 1
JOB: a bas mitzvah speech | 160 | 1
JOB: reading for two sisters | 880 | 2
JOB: help with Gemara, eighth grade | 900 | 2
JOB: a reading tutor, whole school | 2800 | 3
JOB: algebra, two evenings | 640 | 3
JOB: homework, four afternoons | 1040 | 4
JOB: a year of English, newcomer | 700 | 5
JOB: ten hours of chemistry | 780 | 6
JOB: spelling, once a week | 320 | 7
VISIT: First talk, short test
VISIT: Math, seventh grade
VISIT: Reading, two sisters
VISIT: Regents, an old test
VISIT: Kriah, first hour
VISIT: Talk with both parents
VISIT: Homework for the twins
CALENDAR: Lessons
CALENDAR: First talks
CALENDAR: At their house
CHAT: whatsapp | Did he learn something today, or only talk? | Both. Four pages, and a long story about a turtle | Yes. We have a turtle now
CHAT: sms | Can two children share one hour? | In the same grade, yes, $55 each | One grade apart, but she's ahead of him
CHAT: whatsapp | She says you explain it better than the teacher | Please don't tell the teacher. Same time on Tuesday? | Same time
CHAT: email | Our school needs somebody for reading, ten hours a week. What does it cost? | $700 a week, always the same person. Two of ours can come and meet you | Please send both, the principal is in on Monday
CHAT: whatsapp | The teacher moved the test to tomorrow. Help
CHAT: sms | The blue notebook stayed by you, and it's the one with the homework
CHAT: webchat | Do you have somebody who can explain math in Yiddish?
TICKET: Another tutor, no warning | Somebody else came on Tuesday, and my son didn't say one word the whole hour.
TICKET: Page 31 again | They did page 31 for the third time. Is there a reason for that?
TICKET: One hour too many | The bill says nine hours, and we had eight. One was cancelled because of the snow.
TASK: Find somebody for kriah, afternoons
TASK: Copy the old Regents tests
TASK: Write the report for the school
TASK: Ask three parents how it's going
TASK: Move Tuesday, there's a test
TASK: Buy pencils, again
TASK: Call back the new principal
PROJECT: Two lines after every hour | What they did, and what to do at home. Before the parents ask.
PROJECT: A group before the Regents | Six students, four evenings, only old tests.
REVIEW: 5 | From a 58 to an 81 in one winter. And my kitchen is quiet again.
REVIEW: 5 | My son asked if the tutor can come along on vacation.
REVIEW: 4 | Very good tutor. It took two weeks until we found an hour that fits.
REVIEW: 5 | After one talk they told me it isn't the math. It's the reading.
REVIEW: 2 | Good teaching, but I only heard how it's going when I called.
KNOW: How long until we see something? | In math often after 3 times. Reading takes about 8 weeks.
KNOW: Do you come to the house? | Yes, up to 5 miles, for $15 more.
KNOW: Is it always the same tutor? | Yes. If the two of them don't fit after 2 times, we change.
KNOW: What if we have to cancel? | Until noon the same day it's free. After that it's paid.
KNOW: How much is it? | $80 for one child. Two together are $55 each.
GAP: Do you also teach English to parents?
GAP: Do you have somebody for the high school entrance test?
RULE: Tomorrow with the book | 1 day before Next hour | Hi {first}, tomorrow is the next hour. Please bring the book, the last test, and a pencil that writes.
RULE: Hours are set | moves to Hours are set | Hi {first}, your hours are set, always the same tutor. What's the teacher's name in school?
RULE: Is it easier? | moves to Comes every week | Hi {first}, is the homework already easier at home? Yes, no, or a little is enough.
TEAM: Office | in
TEAM: Tutor, reading | in
TEAM: Tutor, comes home | out
STATUS: Report cards came home today. Our phone knows it too.
STATUS: A boy learned the times tables today, one stair for every answer.
STATUS: Three afternoon hours are free from next week. Write the grade and what's hard.
FORM: What is it about? | Reading; Math; Kriah; Gemara; A test is coming
SNIPPET: Before the first hour | Hi {first}, send me a picture of the last test, also if it's a bad one. Then I know where we start.
SNIPPET: At home | Ten minutes every day help more than two hours on Sunday. And the phone sleeps in another room.
FIRM: School | A reading tutor, ten hours weekly
FIRM: Yeshiva | Help before the entrance test
NEWS: Report cards | Hi {first}, was there a grade you didn't like? Send us a picture of it. A first talk and a short test, $45, and you know what's missing.
NEWS: Regents in June | Hi {first}, the Regents are in June, and everybody remembers in May. Ten hours, only old tests, $780. We start in April.
CAREFUL: Kleegr doesn't teach and can't promise a grade. It keeps the hours, who teaches whom, what they did, and what the parents heard.
HEARS: tutoring, tutor, tutors, tutoring center, homework help, help kids with reading, reading help, math help, kriah, test prep, regents prep, teach kids math, teach kids to read | help with school, reading, math
`;
