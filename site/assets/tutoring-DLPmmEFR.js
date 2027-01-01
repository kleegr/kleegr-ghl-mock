const e=`
KIND: class
TRADE: Tutoring for children | Reading, math and homework, one to one and in small groups
NAME: Stonelark Learning
TOWN: Spring Valley
WORK: Student | Students
STEP: Asked; First time is set; Price is out; Said yes; Comes every week; Finished his twelve; Didn't start
WAITS: Price is out | Said yes
PRICE: First time, see where he stands | 0 | 30 | Half an hour
PRICE: One lesson | 75 | 50 | 50 minutes
PRICE: Twelve lessons | 840 | 50 | One to one, always the same teacher
PRICE: Homework, twelve times | 540 | 50 | Three children at a table
EXTRA: Workbook, math | 18
EXTRA: Workbook, reading | 16
QUIET: twelve lessons of reading | 840 | 14 | Hi {first}, should we keep the hour at 4 for him? Somebody else asked for it. | Keep it, please! We only waited for the report card. | They waited for the report card.
OWES: twelve lessons | 840 | 18 | Paid now. I thought my wife did it, and she thought I did.
CLAIM: a lesson he missed | 75 | $75 for an hour he wasn't there? He had a cold | The same day the lesson counts. With fever it doesn't. | A cold isn't fever. Ok, you're right.
CALL: Hi, my son is in second grade and he guesses half the words. Do you have somebody? | Reading, second grade
LIST: Children | Child
COLUMN: Next hour | date
COLUMN: Comes | text
COLUMN: Subject | choice | Reading/Math/Homework
COLUMN: Lessons left | number
STANDS: Asked/Comes every week/Needs another twelve/Finished
ROW: First grade, reading | 0 | Once a week, 4 PM | Reading | 5 | Comes every week
ROW: Fourth grade, math | 1 | Once a week, 5 PM | Math | 7 | Comes every week
ROW: Fifth grade, math | 2 | Once a week, 5 PM | Math | 1 | Needs another twelve
ROW: Second grade, reading | 1 | Once a week, 3 PM | Reading | 9 | Comes every week
ROW: Third grade, homework | 2 | Once a week, 5 PM | Homework | 5 | Comes every week
ROW: Sixth grade, math | 3 | Once a week, 6 PM | Math | 2 | Needs another twelve
ROW: Second grade, first time | 0 | Half an hour, 4 PM | Reading | 0 | Asked
ROW: Second grade, a whole book | -2 | Once a week, 4 PM | Reading | 0 | Finished
ACT: Asked | Found an hour | Comes every week | Hi {first}, there's an hour free every week, always the same teacher. Should we keep it for him? | Keep it! He already packed a pencil
ACT: Comes every week | Twelve are almost done | Needs another twelve | Hi {first}, his twelve lessons end soon. Should we go on with the same hour? | Same hour, same teacher, please
ACT: Needs another twelve | He can do it alone | Finished | Hi {first}, he doesn't need us any more. That's the best message we get to write. | I'm calling his grandfather right now
MESS: He can't come today, he has fever. Do we lose the lesson? | 2 | You're in the middle of fractions, and the next one waits in the hall.
PAPER: How we work | Tell us until the day before when he can't come, then we find another hour. The same day the lesson counts, but fever is fever. The teacher stays the same.
HELLO: Is it about your child who comes here, or somebody new?
ASKS: Hi, my boy is in third grade and he hates math. Do you have somebody for him?
JOB: reading, first grade | 840 | 1
JOB: math, third grade | 840 | 1
JOB: homework, two brothers | 1080 | 1
JOB: reading, second grade | 840 | 2
JOB: math before a test | 300 | 2
JOB: reading, ten boys of a school | 3000 | 3
JOB: homework, three times a week | 1620 | 3
JOB: math, sixth grade | 840 | 4
JOB: reading, a whole winter | 1680 | 5
JOB: fractions, fifth grade | 840 | 6
JOB: homework, wanted Fridays | 540 | 7
VISIT: Reading, one to one
VISIT: Math, one to one
VISIT: Homework table
VISIT: First time, see where he stands
VISIT: Reading, a second book
VISIT: Math, before a test
VISIT: Talk with the father
CALENDAR: Reading
CALENDAR: Math
CALENDAR: Homework
CHAT: whatsapp | Did he do anything today, or only talk? | Both. Two pages, and a long story about a turtle | We have a turtle now, that explains it
CHAT: sms | Can we do Tuesday instead of Monday this week? | Tuesday at 5 is free. Should I write him in? | Yes, 5 is good
CHAT: whatsapp | He says you explain it better than the teacher | Please don't tell the teacher. Same time next week? | Same time
CHAT: email | Our school looks for somebody for reading, four boys. What does it cost? | $540 for twelve times at one table, always the same teacher. Should I send it in writing? | Please, our principal is in on Monday
CHAT: webchat | Until which grade do you teach math?
CHAT: sms | The blue notebook stayed by you, and the homework is in it
CHAT: whatsapp | They moved the test to tomorrow. Help
TICKET: One lesson too many | The bill says twelve and we count eleven. One was the day of the big snow.
TICKET: Another teacher, no warning | Somebody else sat there on Tuesday, and he didn't say a word the whole hour.
TICKET: Same page again | They did page 31 for the third time. Is there a reason?
TASK: Order workbooks, math
TASK: Copy the old tests, sixth grade
TASK: Call the school about the four boys
TASK: Sharpen all the pencils, really all
TASK: Write two fathers how it's going
TASK: A second table for homework
TASK: Hours for the week of the holiday
PROJECT: One line after every lesson | What he did, and five minutes for at home. Somebody in the office reads it first.
PROJECT: A table for boys from fifth grade | Three at a table, two afternoons, only math.
REVIEW: 5 | From "I hate it" to "it's ok" in one winter. By him that's a love song.
REVIEW: 5 | The teacher waited until he found the word by himself. I never have that patience.
REVIEW: 4 | Very good. It took two weeks until we found an hour that fits.
REVIEW: 5 | They told us after half an hour that it isn't the math, it's the reading.
REVIEW: 3 | Good teaching, but I had to ask how it's going.
KNOW: How much is it? | One lesson $75. Twelve lessons $840. Homework at a table, twelve times, $540.
KNOW: How does it start? | With half an hour, free, only to see where he stands.
KNOW: Is it always the same teacher? | Yes. When the two don't fit, we change after two times.
KNOW: What if he can't come? | Tell us until the day before, then we find another hour. Fever is fever.
KNOW: What does he have to bring? | A pencil and himself. The book is here.
GAP: Do you also come to the house?
GAP: Do you teach on Friday morning?
TEAM: Office | in
TEAM: Reading | in
TEAM: Math | in
STATUS: Two hours got free for math, Tuesday and Thursday at 5. Write the grade.
STATUS: A boy finished his first whole book today. The pizza is on us.
STATUS: Report cards came home. So did ten messages to us. There's still room.
FORM: What is it about? | Reading; Math; Homework; A test is coming
SNIPPET: When he can't come | Tell us until the day before, then we find another hour. The same day the lesson counts, but fever is fever.
SNIPPET: What he needs | A pencil and himself. The book is here.
FIRM: School | Four boys, reading
FIRM: Bookstore | Workbooks and paper
NEWS: Report cards | Hi {first}, was there a grade that surprised you? Come for half an hour, free, and we see where he stands.
NEWS: Before the winter tests | Hi {first}, the tests come in January, and everybody remembers in February. Four lessons, only old tests, $300.
CAREFUL: Kleegr doesn't teach and never says how a child is doing. It keeps the hours, who teaches whom, and what the father heard.
`;export{e as default};
