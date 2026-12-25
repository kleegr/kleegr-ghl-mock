export default `
KIND: order
TRADE: Sofer, tefillin and mezuzos | Writes, checks and fixes mezuzos, tefillin, megillos and sifrei Torah
NAME: Quill & Klaf
WORK: Order | Orders
STEP: Asked; Picked the ksav; Price is out; Being written; Ready; Picked up; Bought in Eretz Yisroel
WAITS: Price is out | Being written
PRICE: Mezuzah, 12 centimeters | 95 | 10 | Only the klaf, the case is extra
PRICE: Tefillin for a bar mitzvah | 1650 | 45 | With the bag, ordered half a year before
PRICE: Checking a pair of tefillin | 75 | 20 | Opened, gone over, sewn closed again
PRICE: Mezuzos for a building | 2850 | 60 | Thirty doors, all in one box
PRICE: Computer check, sefer Torah | 450 | 60 | Every column, you get it on paper
EXTRA: Mezuzah case | 18
EXTRA: Tefillin bag with a name | 45
QUIET: fourteen mezuzos for a new house | 1330 | 18 | Hi {first}, your fourteen mezuzos are lying here for you. Should I get them ready? | I went around again and it's sixteen doors, not fourteen! Yes, all of them. | They were still counting the doors.
OWES: fixing a sefer Torah for a shul | 720 | 31 | Just paid it. The gabbai thought the treasurer paid, and the treasurer thought the gabbai!
CLAIM: a computer check on a megillah | 60 | Sixty dollars for a computer? I ordered a megillah from a sofer! | After the writing a computer goes over every letter. That's $60 on top. | Ok, I see it. Four eyes are better than two.
CALL: We're moving next week and need mezuzos for the whole house. Do you have them here? | Mezuzos for a house
LIST: Orders on the table | Order
COLUMN: Needed by | date
COLUMN: What it is | text
COLUMN: Ksav | choice | Arizal/Beis Yosef/Sefardi/No writing
COLUMN: Price | money
STANDS: Waits its turn/On the table/Being checked/Ready/Picked up
ROW: Bar mitzvah tefillin | 0 | Batim are closed, straps are in | Arizal | 1650 | Being checked
ROW: Mezuzos for sixteen doors | 2 | 12 centimeters, wood cases | Beis Yosef | 1808 | On the table
ROW: Zaide's tefillin | -2 | New stitching, new straps | Arizal | 145 | On the table
ROW: Two sifrei Torah | 9 | Pale letters, two open seams | Arizal | 1400 | On the table
ROW: Megillos for a cheder | 12 | Two, 28 lines | Beis Yosef | 2400 | Waits its turn
ROW: Tefillin of Rabbeinu Tam | 5 | Batim are here, the ksav isn't | Arizal | 1450 | Waits its turn
ROW: Tefillin straps | 0 | The long ones | No writing | 55 | Ready
ROW: Office mezuzos | 1 | Eight, 10 centimeters, clear cases | Beis Yosef | 664 | Being checked
ROW: Bungalow mezuzos | -5 | Four, cases for the rain | Arizal | 492 | Picked up
ACT: Waits its turn | I'm starting it | On the table | Hi {first}, your {what} are on my table now. Good writing takes its time. | Take your time, but not too much!
ACT: On the table | My part is done | Being checked | Hi {first}, my part on your {what} is done. Now somebody else goes over every letter. | Good, I'll put away the money
ACT: Being checked | They're ready | Ready | Hi {first}, your {what} are ready, {price}. They're here in a bag with your name on it. | Somebody is at your door in five minutes!
ACT: Ready | Picked up | Picked up | Hi {first}, use your {what} in good health! And please, never leave them in a hot car. | Amen! They go straight into the house
MESS: Are the tefillin ready? The bar mitzvah boy asks me every half hour | 1 | You lift the quill in the middle of a line.
PAPER: Order slip | A third when you order, the rest when you pick up. After the writing a computer goes over every letter, $60 on top. Tefillin need five months.
HELLO: Is it something new, or is something of yours here already?
ASKS: Hi, we bought a house. How much are mezuzos for the whole thing?
JOB: mezuzos for two new floors | 1140 | 1
JOB: tefillin for twins | 3300 | 1
JOB: a sefer Torah, first look | 450 | 1
JOB: a megillah with a silver case | 2600 | 2
JOB: mezuzos for forty apartments | 11400 | 2
JOB: new batim for tefillin | 620 | 3
JOB: a sefer Torah for a shul | 46000 | 3
JOB: tefillin for a summer bar mitzvah | 1650 | 4
JOB: twenty mezuzos, checked | 200 | 5
JOB: tefillin, sewn closed again | 75 | 6
JOB: a mezuzah for a store | 95 | 7
VISIT: Pick a ksav for tefillin
VISIT: Drop off twenty mezuzos
VISIT: Fit the tefillin straps
VISIT: Look at a sefer Torah
VISIT: Go over the megillah price
VISIT: Pick up tefillin
VISIT: Put up mezuzos, new house
CALENDAR: Drop off
CALENDAR: Choose a ksav
CALENDAR: Shuls
CHAT: whatsapp | My door frame is narrow. How wide is a mezuzah case? | The thin one is less than an inch, for a 10 centimeter klaf | Good, I need three like that
CHAT: sms | How long are my tefillin by you if I bring them tomorrow? | Three days, and I lend you a pair meanwhile | Then I'm bringing them in the morning
CHAT: email | We're finishing two buildings and need mezuzos for every apartment. What's the price? | $2,850 for thirty doors. Please send how many rooms each one has | The plans are attached
CHAT: whatsapp | The bar mitzvah is in four months. Is it too late for tefillin? | It's tight, but it works. Come this week and pick the ksav | We're coming tomorrow with the boy
CHAT: webchat | Do you have a small sefer Torah to rent for the summer?
CHAT: sms | Can I bring all twenty mezuzos at once?
CHAT: whatsapp | Is the megillah from your Status still here?
TICKET: Strap is too short | I got the tefillin back and one strap is shorter than before. Can I come in today?
TICKET: Case fell off | The painters took down a mezuzah case and now it's broken. Do you have the same one?
TICKET: Somebody else's bag | The tefillin are mine, but the bag has another name on it.
TASK: Order klaf, the good one
TASK: Close the batim for tomorrow
TASK: Two megillos to the computer check
TASK: Rain cases, ten more
TASK: Sefer Torah price to the gabbai
TASK: Order ink and quills
TASK: Ask who has the tefillin we lent
PROJECT: Megillos before Purim | Nine are ordered, and one takes two months.
PROJECT: More tefillin to lend | Two more pairs, so nobody waits for his own.
REVIEW: 5 | I came with a bag of mezuzos from the whole house. In two days they were back.
REVIEW: 5 | The tefillin were here a week before the bar mitzvah. My son slept next to the bag.
REVIEW: 4 | A beautiful ksav. The megillah took longer than they said, but they said so in time.
REVIEW: 5 | Our gabbai didn't have to call one time about the sefer Torah. That's new.
REVIEW: 2 | I love the mezuzos, but for two days nobody picked up the phone.
KNOW: How much is a mezuzah? | 10 centimeters is $65, 12 is $95. The case starts at $18.
KNOW: When do I order bar mitzvah tefillin? | Half a year before. The writing alone takes about two months.
KNOW: How long does checking take? | Mezuzos two days, tefillin three. In Elul about two weeks, then everybody comes.
KNOW: What do I wear meanwhile? | You get a pair to borrow. $100 deposit, and you get it back.
KNOW: Do you put them up? | Yes, $120 for up to ten doors, and we bring the cases and the screws.
GAP: Can my son come and watch you write a mezuzah?
GAP: Do you send a megillah to another country?
RULE: Come yourself | 3 days before Needed by | Hi {first}, your order is ready in three days. If we have to fit a strap, come yourself, it takes ten minutes.
RULE: The quill is in the ink | moves to Being written | Hi {first}, thank you! The writing starts now. In the middle you get a picture of it.
RULE: Before Elul | moves to Picked up | Hi {first}, when you want them looked over again, come in the winter. It takes two days, in Elul it takes two weeks.
TEAM: Counter and phone | in
TEAM: Sofer | in
TEAM: Checks and sews | in
STATUS: Winter is quiet here. Mezuzos in two days. In Elul, please don't ask me.
STATUS: People ask how long a sefer Torah takes. About a year, one letter after the other.
STATUS: A bar mitzvah in the summer? The writing starts now.
FORM: What is it about? | Mezuzos; Tefillin; A megillah; A sefer Torah; Something to check
SNIPPET: How many do you need | Hi {first}, go through the house once, count, and send me the number with a picture of one door frame.
SNIPPET: Is it done already? | A line that's written fast gets written twice. You hear from me the minute it's ready.
FIRM: Property manager | Mezuzos for every new apartment
FIRM: Nursing home | Mezuzos for sixty rooms
NEWS: Quiet weeks | Hi {first}, it's quiet here now. Bring your mezuzos this week, and they're ready in two days.
NEWS: A megillah for Purim | Hi {first}, Purim comes faster than it looks, and a megillah takes two months. Whoever wants one, write now.
CAREFUL: Kleegr never says if something is kosher and never answers what belongs to a rav. It keeps the orders, the sizes, the prices and when it's ready.
HEARS: sofer, sofer stam, stam, safrus, mezuzos, mezuzah, mezuzahs, mezuzot, tefillin, sefer torah, sifrei torah, megillos, megillah, torah scribe, scribe | torah, parchment
`;
