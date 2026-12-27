export default `
KIND: class
TRADE: Music lessons | Teaches piano, guitar, violin and drums, one student at a time
NAME: Middle C Music
WORK: Student | Students
STEP: Asked; Trial lesson; Price is out; Hour is set; Playing; Season is paid; Has no patience
WAITS: Price is out | Hour is set
PRICE: Half an hour | 48 | 30 | One student, one teacher
PRICE: Ten lessons, half an hour | 450 | 30 | Same day and hour every week
PRICE: A whole hour | 88 | 60 | For who really practices
PRICE: A school class, a month | 640 | 45 | Up to twelve children, keyboards included
PRICE: Trial lesson | 25 | 30 | Comes off the first ten
EXTRA: Book and notebook | 18
EXTRA: Small violin, a month | 28
QUIET: piano lessons for two kids | 900 | 23 | Hi {first}, two half hours, one after the other, are free. Should I hold them? | First we had to get a piano up the stairs! Yes, both kids. | They were waiting for a piano to arrive.
OWES: ten drum lessons | 480 | 16 | Just paid it. With drums in the house I didn't hear the phone!
CLAIM: a lesson nobody came to | 48 | We weren't even there. Why do I pay for a lesson? | A lesson canceled on the same day is paid, the teacher is already here. | Right, I signed that. Next time I write the night before.
CALL: Hi, my son bangs on every table in the house. Do you teach drums? | Drum lessons
LIST: Lessons this week | Lesson
COLUMN: Next lesson | date
COLUMN: Works on | text
COLUMN: Room | choice | Big piano/Small room/Basement
COLUMN: Lessons left | number
STANDS: New/Wants to skip/Needs another hour/Comes/Played
ROW: 4 o'clock piano lesson | 0 | First page, both hands together | Big piano | 6 | Wants to skip
ROW: Guitar make-up lesson | -3 | The hard chord, F | Small room | 1 | Needs another hour
ROW: 5:30 drum lesson | 0 | Slow, then a little faster | Basement | 4 | Comes
ROW: 3:30 violin lesson | 1 | Holding the bow without squeezing | Small room | 9 | Wants to skip
ROW: First piano lesson | 2 | Finding middle C | Big piano | 10 | New
ROW: 7 o'clock keyboard lesson | 3 | Three songs for a family party | Big piano | 2 | Needs another hour
ROW: 6:15 clarinet lesson | 4 | Long notes that don't squeak | Small room | 7 | Comes
ROW: First guitar lesson | 5 | Tuning it alone | Small room | 10 | New
ROW: 2:45 flute lesson | -1 | Page twelve, by heart | Small room | 5 | Played
ACT: New | Say what to bring | Comes | Hi {first}, for the {what} bring only clean hands and short nails. Books are here. | Short nails, that will be a fight
ACT: Wants to skip | Come anyway | Comes | Hi {first}, come anyway! Half my students didn't practice. That's what the {what} is for. | Ok! That's the best news of the day
ACT: Needs another hour | Offer another hour | Comes | Hi {first}, the {what} can move to 6:45, that hour just opened. Should I write it in? | 6:45 is perfect, after supper
ACT: Comes | How it went | Played | Hi {first}, the {what} went well! At home: only the first line, slowly, five minutes a day. | Five minutes we can do. Maybe four
MESS: Can we skip today? Nobody touched the piano all week | 1 | You're counting one, two, three, four, and the phone counts too.
PAPER: Lesson agreement | Ten lessons are $450, paid by the second one. Tell us a day before, and you get another hour that week.
HELLO: Which instrument is it, and how old is the student?
ASKS: Hi, my daughter is six. Is that too young for the violin?
JOB: piano for a beginner | 450 | 1
JOB: drums and a practice pad | 480 | 1
JOB: a clarinet that only squeaks | 450 | 1
JOB: guitar, father and son | 880 | 2
JOB: violin, a very small one | 478 | 2
JOB: keyboards for a school class | 640 | 3
JOB: an hour a week, piano | 880 | 3
JOB: flute, ten lessons | 450 | 4
JOB: one song for a wedding | 176 | 5
JOB: piano for a grandfather | 450 | 6
JOB: drums, after one lesson | 25 | 7
VISIT: Trial lesson, piano
VISIT: Drums, half an hour
VISIT: Two sisters, one piano
VISIT: Pick a violin that fits
VISIT: Play the concert piece through
VISIT: School class, keyboards
VISIT: Make-up lesson, guitar
CALENDAR: Lessons
CALENDAR: Trial lessons
CALENDAR: Concert practice
CHAT: whatsapp | How long until we hear a real song? | Four or five weeks. Before that it's mostly the neighbors who suffer | I'll warn them
CHAT: sms | We're here, but the door is locked | Coming! We're playing so loud I didn't hear you | We heard you from the street
CHAT: whatsapp | Do we need a real piano or is a keyboard ok? | A keyboard with 88 heavy keys is fine for two years | Then please send me which kind
CHAT: email | Do you give keyboard lessons in a school? Twelve girls, once a week | Yes, $640 a month, and we bring the keyboards | Good, I'll show it to the principal
CHAT: webchat | Do you have a woman who teaches piano for girls?
CHAT: whatsapp | One string is hanging off the violin. Is that bad?
CHAT: instagram | How long did that boy learn to play like this?
TICKET: Wants another teacher | Very good, but very strict. My son needs somebody who laughs sometimes.
TICKET: Lost the notebook | The notebook with everything in it is gone. Can you write down again what to practice?
TICKET: A lesson counted twice | It says two lessons left. By my count it's three.
TASK: Tune the big piano before the concert
TASK: Find another hour for the guitar
TASK: Order six beginner books
TASK: New strings for the small violin
TASK: Write to who has one lesson left
TASK: Ask the hall for a date
TASK: Throw out broken drumsticks
PROJECT: The winter concert | Twenty-two students, one piece each, and nobody plays longer than three minutes.
PROJECT: A quieter basement | Foam on the walls, so piano and drums can be at the same hour.
REVIEW: 5 | My son practices without being asked. I didn't think I'd ever write that.
REVIEW: 5 | They told me honestly that six months is not enough for that song. It took eight.
REVIEW: 4 | Great teacher. The waiting chair stands right over the drums.
REVIEW: 5 | At my daughter's wedding my grandson played. Two years ago it was only noise.
REVIEW: 2 | Good lessons, but the hour got moved three times, and once I heard it at the door.
KNOW: What does a lesson cost? | Half an hour is $48. Ten together are $450.
KNOW: What if we can't come? | Tell us a day before, and you get another hour that week. The same day, it's paid.
KNOW: From what age? | Piano from five, violin from six, drums from seven.
KNOW: How much do we have to practice? | Ten minutes a day is better than an hour before the lesson.
KNOW: Do you rent out instruments? | Small violins, $28 a month. Everything else you buy.
GAP: Can two brothers share one lesson?
GAP: Do you come to the house?
RULE: Tomorrow is the lesson | 1 day before Next lesson | Hi {first}, tomorrow is the lesson. Ten minutes today still helps. Bring the notebook!
RULE: Your hour is set | moves to Hour is set | Hi {first}, the hour is yours for the whole season. Bring the book, we have the rest.
RULE: Next season | moves to Season is paid | Hi {first}, thank you! Your hour stays yours next season too. Write if you want another day.
TEAM: Office | in
TEAM: Piano and violin | in
TEAM: Guitar and drums | in
STATUS: Today at 5: somebody played the whole page without stopping. The whole hallway clapped.
STATUS: One free half hour, right after school. It never stays free. Write "me".
STATUS: Forgotten this week: two bows, one glove, a sandwich.
FORM: Which instrument? | Piano; Guitar; Violin; Drums; We don't know yet
SNIPPET: What to practice | Hi {first}, only the first line, slowly, five times a day. No new pages without me.
SNIPPET: Can't come | Tell us the day before, and you get another hour that week. On the same day the lesson is paid.
FIRM: School | Keyboards for two classes, every week
FIRM: Senior center | A music hour, every second week
NEWS: The concert | Hi {first}, the concert has a date! Write us which piece, and practice it from the end, that's where everybody gets stuck.
NEWS: The new season | Hi {first}, your hour is still yours until the end of the week. After that the waiting list gets it.
CAREFUL: Kleegr doesn't listen to anybody play and can't say how good somebody is. It keeps the hours, the lessons that are left and who asked to move.
HEARS: music lessons, piano lessons, guitar lessons, violin lessons, drum lessons, music teacher, piano teacher, guitar teacher, music school, teach piano, teach guitar, teach drums, teach violin, teach music | play an instrument, keyboard lessons
`;
