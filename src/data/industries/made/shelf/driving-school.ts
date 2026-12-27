export default `
KIND: class
TRADE: Driving school | Teaches people to drive and brings them to the road test
NAME: Both Mirrors
WORK: Student | Students
STEP: Got the permit; First lesson; Price is out; Package bought; Test is booked; Passed and paid; Father teaches now
WAITS: Price is out | Package bought
PRICE: One lesson | 75 | 45 | We pick you up at home or at work
PRICE: Ten lessons | 680 | 45 | Good for one year
PRICE: Road test with our car | 130 | 90 | With half an hour of practice right before
PRICE: Five-hour class, whole group | 1200 | 300 | For a yeshiva or a company, up to 25 seats
PRICE: Five-hour class, one seat | 60 | 300 | Everybody needs it before the test
EXTRA: Copy of the class certificate | 15
EXTRA: Highway lesson, 90 minutes | 145
QUIET: ten lessons and the test | 810 | 22 | Hi {first}, we have a woman teacher too, in the mornings. Should I put you in? | That's the one thing I wanted to ask, and didn't. Yes, mornings! | They wanted a woman teacher, and didn't ask.
OWES: ten lessons for two brothers | 680 | 24 | Just paid. I wanted to wait until one of them passes, and one did!
CLAIM: a lesson nobody came to | 75 | I overslept, I didn't drive one minute. Why should I pay? | Lessons cancelled less than 24 hours before are paid in full. | Fair, I signed that. My alarm clock should pay half.
CALL: I failed because of the parallel parking. Can I take two lessons before I try again? | Lessons before a test
LIST: Road tests | Test
COLUMN: Next date | date
COLUMN: Weak spot | text
COLUMN: Lessons so far | number
COLUMN: Price | money
STANDS: Waits for a date/Date is set/Ready to go/Took the test/Passed
ROW: First road test | 0 | Brakes too late | 8 | 130 | Date is set
ROW: Second road test | -3 | Parallel parking | 14 | 130 | Waits for a date
ROW: Road test before the chasuna | 5 | Forgets the left mirror | 6 | 130 | Date is set
ROW: Early morning road test | 1 | Three-point turn | 9 | 130 | Ready to go
ROW: Road test for a job | 0 | Drives too slow | 5 | 130 | Took the test
ROW: Third road test | 4 | Only the nerves | 19 | 130 | Date is set
ROW: Road test in the van | 2 | Turns too wide | 10 | 130 | Ready to go
ROW: Road tests for two brothers | 9 | One too fast, one too slow | 10 | 260 | Waits for a date
ROW: Road test in the rain | -6 | Wipers, and everything else | 12 | 130 | Passed
ACT: Waits for a date | We got a date | Date is set | Hi {first}, we have a date for your {what}! One more lesson before, and you're ready. | Already?? Ok. I'm calm. I'm calm
ACT: Date is set | Send what to bring | Ready to go | Hi {first}, for your {what} bring the real permit and the class certificate. A picture doesn't count. | Found it! It was in my other jacket
ACT: Ready to go | Test is done | Took the test | Hi {first}, your {what} is behind you! You see it online tonight. Tell us first. | I stopped for a cat. Is that good?
ACT: Took the test | They passed! | Passed | Hi {first}, you passed! Your {what} is history. Now drive slowly, please. | My mother already sent me for milk
MESS: I only have a picture of my permit on the phone. Is that ok? | 1 | You're in the passenger seat, with your foot on the brake.
PAPER: Lesson agreement | A lesson cancelled less than 24 hours before is paid in full. Ten lessons are good for one year. The real permit comes along every time.
HELLO: Do you have your permit already, or is it about a road test?
ASKS: Hi, I never drove before. How many lessons until I pass?
JOB: a first lesson ever | 75 | 1
JOB: ten lessons, mornings | 680 | 1
JOB: two lessons after a fail | 150 | 1
JOB: ten lessons for a mother | 680 | 2
JOB: a highway lesson | 145 | 2
JOB: a five-hour class, nine boys | 540 | 3
JOB: ten lessons and the test | 810 | 3
JOB: lessons for two sisters | 1360 | 4
JOB: a road test, our car | 130 | 5
JOB: ten lessons, third try | 810 | 6
JOB: five lessons before summer | 375 | 7
VISIT: First lesson ever
VISIT: Lesson, parallel parking
VISIT: Road test, half hour before
VISIT: Highway lesson
VISIT: Lesson, pick up at work
VISIT: Lesson, turns and mirrors
VISIT: Last lesson before the test
CALENDAR: Lessons
CALENDAR: Road tests
CALENDAR: Five-hour class
CHAT: whatsapp | My father says I brake too hard. Is he right? | A little. Next time we drive with a full cup of coffee | In my father's car??
CHAT: sms | How much is only the test with your car? | $130, with half an hour of practice right before | Good, put me in for the next date
CHAT: whatsapp | It's snowing. Is my lesson still on? | Yes, the roads are plowed. You'll never learn it better | I'm ready. My mother isn't
CHAT: email | Nine of our boys need the five-hour class before vacation. Can you do it Sunday? | Yes, $60 each, and all of them get the certificate the same day | Good. I'll send you the names
CHAT: whatsapp | I failed?? I thought I was perfect. What did I do?
CHAT: sms | Can the teacher pick me up at work and drop me off at home?
CHAT: webchat | I drove in Israel for ten years. Do I need lessons here?
TICKET: Twenty minutes late | I stood on the corner for twenty minutes, and then my lesson was only half.
TICKET: Lessons left, two or three? | You wrote that I have two lessons left. I count three, can you look?
TICKET: Wrong name on the certificate | One letter is missing in my name on the class certificate, and my test is next week.
TASK: Book four road tests
TASK: Print nine class certificates
TASK: Oil change for car 2
TASK: Clean the coffee out of car 1
TASK: Who has only one lesson left?
TASK: Find a teacher for Sunday's class
TASK: New student driver sign, it flew away
PROJECT: One more woman teacher | Eleven women wait for a morning lesson.
PROJECT: Car number three | With a second brake, before the summer starts.
REVIEW: 5 | I failed twice somewhere else. Now I passed, and I can park between two vans.
REVIEW: 5 | My teacher never yelled. Once I heard a very deep breath.
REVIEW: 4 | Good teachers. The mornings fill up fast, so book early.
REVIEW: 5 | Three of my children learned here. My car is still in one piece.
REVIEW: 2 | Good lessons, but nobody told me about the certificate, and I lost my test date.
KNOW: How many lessons do I need? | Most take 8 to 12. If you drive with a parent in between, fewer.
KNOW: What do I bring to the road test? | The real permit and the class certificate. It's good for 1 year.
KNOW: What if I have to cancel? | Until 24 hours before it's free. After that the lesson is paid.
KNOW: What if I fail? | You try again. First two lessons, $75 each, only on what went wrong.
KNOW: Do you pick me up? | Yes, at home, at work or at yeshiva, up to 5 miles. It's in the price.
GAP: Can I learn in my own car?
GAP: Do you teach how to drive a truck?
RULE: Test is tomorrow | 1 day before Next date | Hi {first}, tomorrow is the day! The real permit, the class certificate, glasses if you wear them. And go to sleep.
RULE: Lessons are in | moves to Package bought | Hi {first}, your lessons are in. Where should we pick you up, at home or at work?
RULE: First week alone | moves to Passed and paid | Hi {first}, first week alone: no phone, no music battle in the back, and wave to us when you pass by.
TEAM: Office | in
TEAM: Teacher, car 1 | out
TEAM: Teacher, car 2 | out
STATUS: Four passed today. The fifth one stopped for a squirrel, and tries again.
STATUS: Parallel parking on Sunday morning, between two garbage cans. Both cans are fine.
STATUS: Five-hour class on Sunday, six seats left. Bring your permit and something to eat.
FORM: Where are you now? | No permit yet; I have a permit; I failed once; My test is soon; Only the five-hour class
SNIPPET: What to bring | Hi {first}, the real permit, every time. Not a copy and not a picture, or we both stay parked.
SNIPPET: After a fail | Hi {first}, send me a picture of the sheet with the points. Then I know what we practice.
FIRM: Yeshiva | The five-hour class for a group
FIRM: Delivery company | Two lessons for every new driver
NEWS: Before bein hazmanim | Hi {first}, vacation is when everybody wants to learn. Ten lessons, $680. Tell us now which mornings you want, they go first.
NEWS: Snow lesson | Hi {first}, the best hour to learn is right after the plow. A lesson only on stopping in the snow, $75. Who's brave?
CAREFUL: Kleegr doesn't make the state's road test dates and can't say who passes. It keeps the lessons, the papers, the dates, and how many lessons are left.
HEARS: driving school, driving lessons, driving lesson, driving instructor, driving teacher, teach driving, teach people to drive, teach people how to drive, road test, road tests, five hour class, drivers ed | learn to drive, student drivers
`;
