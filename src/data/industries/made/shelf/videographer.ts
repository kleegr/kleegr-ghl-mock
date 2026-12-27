export default `
KIND: events
TRADE: Wedding and event video | Films weddings, bar mitzvahs and dinners, and cuts the film
NAME: Second Dance Films
WORK: Film | Films
STEP: New date; Saw a sample; Price is out; Date is held; Being cut; Delivered and paid; Uncle films it
WAITS: Price is out | Date is held
PRICE: Chasuna, two cameras | 3800 | 540 | The long film, and a short one to share
PRICE: Bar mitzvah film | 1900 | 300 | With the old photos in it
PRICE: Live video for family far away | 650 | 240 | One link, also for a phone
PRICE: Dinner video, six minutes | 2600 | 240 | For a school or a company, written, filmed and cut
PRICE: Old tapes, each | 35 | 15 | Any size, onto one small drive
EXTRA: Two-minute film to share | 280
EXTRA: Small drive in a box | 45
QUIET: the film of a chasuna | 3800 | 28 | Hi {first}, we film with small soft lights, nobody gets blinded. Should I keep your date? | That was it! My mother can't stand the big lights. Yes, keep it! | They were afraid of the big lights.
OWES: a dinner video for a yeshiva | 2600 | 34 | Just paid it. The board had to watch it one more time first.
CLAIM: two more rounds of changes | 240 | Since when do changes cost money? It's one little song! | Two rounds of changes are included. Every round after that is $120. | Ok, it was round four. But the song stays!
CALL: I found a box of old tapes from my parents' chasuna. Can you still save them? | Old tapes
LIST: Films in work | Film
COLUMN: Has to be ready | date
COLUMN: Still missing | choice | Old photos/Songs/Names/Nothing
COLUMN: Minutes | number
COLUMN: Price | money
STANDS: Waits for photos/Being cut/First version out/File is sent/Shown
ROW: Long chasuna film | -5 | Songs | 95 | 3800 | Being cut
ROW: Yeshiva dinner video | 0 | Nothing | 6 | 2600 | File is sent
ROW: Bar mitzvah slide show | 1 | Old photos | 9 | 480 | Waits for photos
ROW: Short chasuna film | 2 | Nothing | 2 | 280 | First version out
ROW: Store opening video | 4 | Names | 3 | 950 | First version out
ROW: Camp video for parents | 8 | Songs | 14 | 1200 | Being cut
ROW: Film about a new building | 6 | Old photos | 5 | 3200 | Waits for photos
ROW: Film for fifty years married | 0 | Nothing | 12 | 1100 | File is sent
ROW: Ten-minute vort film | -7 | Nothing | 10 | 750 | Shown
ACT: Waits for photos | Photos are here | Being cut | Hi {first}, all the photos for your {what} are here, also the blurry one. We're cutting. | Please don't use the blurry one!
ACT: Being cut | Send first version | First version out | Hi {first}, the {what} is in your email, first version. Please write all changes in one message. | We're watching with my mother. Get ready
ACT: First version out | Changes are in | File is sent | Hi {first}, your changes are in the {what}. You get two files, please try them today. | Perfect. Now don't touch it any more!
ACT: File is sent | Take the second file | Shown | Hi {first}, take the second file of your {what}. Same email, and it plays on every screen. | It plays! You saved the whole evening
MESS: The dinner starts in an hour, and the hall can't open the file! | 2 | You're filming a chuppah, and you can't even whisper.
PAPER: Film agreement | A third of the price holds the date. The film is ready in 8 weeks, and two rounds of changes are included. Every round after that is $120.
HELLO: Which date is it, and where is it?
ASKS: Hi, can my grandmother in Israel watch the chuppah live? How much is that?
JOB: a chasuna in March | 3800 | 1
JOB: a shoe box of tapes | 600 | 1
JOB: a school dinner video | 2600 | 1
JOB: a bar mitzvah film | 1900 | 2
JOB: live video to Israel | 650 | 2
JOB: a film, new school building | 3200 | 3
JOB: a chasuna, only until dessert | 2900 | 3
JOB: a slide show, 60 photos | 480 | 4
JOB: a camp video, 14 minutes | 1200 | 5
JOB: a vort, ten minutes | 750 | 6
JOB: an upsherin film | 550 | 7
VISIT: Look at a sample film
VISIT: Film at the school
VISIT: Choose the songs together
VISIT: Test the hall's screen
VISIT: Bring in old tapes
VISIT: Film the new store
VISIT: Watch the first version
CALENDAR: Filming
CALENDAR: Watch together
CALENDAR: Cutting
CHAT: whatsapp | Can you put my father's old song under the dancing? | If you have a recording, yes. Even from an old tape | It's on a tape in the attic!
CHAT: sms | How many photos do you need for the slide show? | Forty to sixty. With 200 everybody goes to get dessert | My wife has 340. I'll try
CHAT: whatsapp | How long does the film take? It's five weeks already | Eight weeks. Yours is in the third week of cutting | Ok, then I'll tell my mother in law
CHAT: email | Our dinner is in six weeks. We need a short video about the new building. | $2,600 with filming in the building. We need the names two weeks before | We'll fight about the names and write you
CHAT: whatsapp | In minute 14 you see my uncle sleeping. Can he go out?
CHAT: sms | Does the live video work if the hall is in a basement?
CHAT: webchat | Do you still have our chasuna from 2009?
TICKET: Name is spelled wrong | In the dinner video the name of the main donor has one letter too many. It's urgent.
TICKET: No sound in the speech | My father in law's speech is very quiet in the film. Can you make it louder?
TICKET: Where is the second dance? | We see the first dance and then the soup. Where did the second dance go?
TASK: Copy the cards before anything else
TASK: Ask the family for the songs
TASK: Check the names in the dinner video
TASK: Buy two big drives
TASK: Try the file on the hall's screen
TASK: Clean the old tape player
TASK: Cut out the sleeping uncle
PROJECT: Old tapes month | A small ad for everybody with a shoe box full of tapes.
PROJECT: One list for the names | The school fills it in once, and nobody types a donor's name by hand.
REVIEW: 5 | I didn't see them the whole evening, and they saw everything.
REVIEW: 5 | They saved a tape from 1984. We heard my grandfather sing again.
REVIEW: 4 | Great film. The long one is very long, but the short one we watch every week.
REVIEW: 5 | Our dinner video was ready two days before. That never happened in this school.
REVIEW: 2 | Nice film, but we waited eleven weeks, and I had to ask each time.
KNOW: When is the film ready? | 8 weeks for a chasuna, 4 for a bar mitzvah, and a dinner video when the dinner is.
KNOW: How many changes can I make? | Two rounds are included. Every round after that is $120.
KNOW: Can family far away watch live? | Yes, $650. They get one link, and it stays up for 30 days.
KNOW: What does it cost to save old tapes? | $35 a tape. From twenty tapes it's $30.
KNOW: How long do you keep our film? | One year. Please put your copy in two places.
GAP: Can you film from the air with a drone?
GAP: Do you have a man and a woman who film?
RULE: Try the file | 1 day before Has to be ready | Hi {first}, please play the file today on the screen where you'll show it. Not on your phone.
RULE: Send me the photos | moves to Date is held | Hi {first}, your date is held. Start looking for old photos now, everybody finds them the last night.
RULE: Make a copy | moves to Delivered and paid | Hi {first}, enjoy the film! Please put a copy in a second place today, we keep ours one year.
TEAM: Office | in
TEAM: Camera | out
TEAM: Cutting | in
STATUS: 11 hours of filming, 95 minutes of film. One guest asked to be cut out.
STATUS: A tape from 1984, and it still plays. Look in your attic.
STATUS: Tonight we're live to Israel, London and one kitchen in the Bronx.
FORM: What should we film? | Chasuna; Bar mitzvah; Dinner video; Live video; Old tapes
SNIPPET: Before you show it | Hi {first}, play the whole file once in the hall, with the sound on. The second file is for old computers.
SNIPPET: Changes | Please write all changes in one message, with the minute. Like: 14:20, take out my uncle.
FIRM: Yeshiva | A video for the dinner
FIRM: Company | A short film for the website
NEWS: Dinner season | Hi {first}, the dinners are coming. A video of six minutes takes four weeks. Who starts now doesn't sit up with us the last night.
NEWS: The shoe box | Hi {first}, old tapes get weaker every year. Bring your shoe box, $35 a tape, and it's on a drive in two weeks.
CAREFUL: Kleegr doesn't cut or store films. It keeps the dates, what's still missing for each film, which round of changes it is, and the money.
HEARS: videographer, videography, wedding video, wedding videos, event video, film weddings, make videos, making videos, dinner video, video for weddings, old tapes | video, videos, filming
`;
