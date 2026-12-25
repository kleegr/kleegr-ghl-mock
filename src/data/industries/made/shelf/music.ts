export default `
KIND: events
TRADE: Music for weddings | Plays at weddings, bar mitzvahs and dinners, from one man to a full band
NAME: One More Song
WORK: Job | Jobs
STEP: Wants a date; Heard us; Price is out; Date is taken; Songs are set; Played and paid; Took a playlist
WAITS: Price is out | Date is taken
PRICE: One-man band | 1400 | 300 | Keyboard, voice and sound, for a bar mitzvah or a vort
PRICE: Band of five, chasuna | 5800 | 360 | Chuppah and both dances, until 11:30
PRICE: Only the chuppah | 750 | 60 | Keyboard and violin
PRICE: Dinner with speeches | 1900 | 240 | For a school or a company, soft music, two microphones
PRICE: Come and listen | 0 | 20 | Five minutes, at the back of a hall
EXTRA: Violin for the chuppah | 350
EXTRA: One more microphone | 75
QUIET: a band for a chasuna | 5800 | 20 | Hi {first}, we play near you this week. Want to stand in the back and listen? | No need, we stood in the back last night and danced. So yes! | They wanted to hear you live first.
OWES: a one-man band for a vort | 900 | 22 | Just paid! My kids still sing that last song in the car.
CLAIM: one more hour of dancing | 450 | We danced a little longer. Since when does dancing cost $450? | After 11:30 every started hour is $450 for the whole band. | I signed that. And it was the best hour. Paying!
CALL: Are you free on a Sunday in March? It's a chasuna, and my daughter loves the violin. | Band for a chasuna
LIST: Jobs coming up | Job
COLUMN: Has to be set by | date
COLUMN: Who plays | choice | One man/Band of five/Full orchestra
COLUMN: Good to know | text
COLUMN: Price | money
STANDS: Who sings?/Songs are open/All set/Sound is up/Played
ROW: Chasuna with five men | 0 | Band of five | Hall closes at midnight | 5800 | Songs are open
ROW: Chasuna in the big hall | -2 | Full orchestra | 600 people, two stages | 14500 | Who sings?
ROW: Bar mitzvah upstairs | 1 | One man | Low ceiling, no drums | 1400 | All set
ROW: Vort in a living room | 0 | One man | Neighbors upstairs | 900 | Sound is up
ROW: School dinner with speeches | 3 | One man | Six speeches | 1900 | All set
ROW: Chuppah outside | 5 | One man | Bring the long cable | 750 | Songs are open
ROW: Yeshiva dinner with dancing | 9 | Band of five | 400 boys on the tables | 3900 | Who sings?
ROW: Sheva brochos with a keyboard | 2 | One man | Grandfather sings too | 650 | Songs are open
ROW: Siyum with dancing | -6 | One man | Went an hour longer | 1650 | Played
ACT: Who sings? | He said yes | Songs are open | Hi {first}, the one you asked for is singing at your {what}! Now send me your songs. | My daughter is jumping around the kitchen
ACT: Songs are open | New song is in | All set | Hi {first}, I have the new song for your {what}, and we know it by heart. | Don't tell the grandparents, it's a surprise!
ACT: All set | We're set up | Sound is up | Hi {first}, the sound for your {what} is up and tried out. Speech microphone is on the left. | Hide it, my uncle wants to sing
ACT: Sound is up | We played | Played | Hi {first}, your {what} was something! We're packed. Somebody left a hat on the speaker. | That's my father's, he's looking everywhere
MESS: We changed the chuppah song! Can you learn a new one by tonight? | 1 | You're playing with both hands, and the phone keeps buzzing.
PAPER: Music agreement | $500 holds the date. We play until 11:30, and every started hour after that is $450. Your song list comes a week before.
HELLO: Which date is it, and is it one man or a band?
ASKS: Hi, how much is a one-man band for three hours? It's a small hall
JOB: a one-man band, bar mitzvah | 1400 | 1
JOB: a band for a chasuna | 5800 | 1
JOB: music for a store opening | 850 | 1
JOB: keyboard at a sheva brochos | 650 | 2
JOB: a school dinner, six speeches | 1900 | 2
JOB: a full orchestra | 14500 | 3
JOB: only the chuppah | 750 | 3
JOB: a band for Purim | 3900 | 4
JOB: a vort at home | 900 | 5
JOB: a siyum with dancing | 1650 | 6
JOB: a bar mitzvah, small hall | 1200 | 7
VISIT: Choose the songs
VISIT: Sound check in the hall
VISIT: Come and listen
VISIT: Set up for a vort
VISIT: Practice the new song
VISIT: Look at the stage
VISIT: Meet the parents
CALENDAR: Jobs
CALENDAR: Choose songs
CALENDAR: Practice
CHAT: whatsapp | The hall says the music stops at 11. Did you know that? | Yes, so the second dance starts at 10 | Then I'll tell the caterer to hurry with the soup
CHAT: sms | My grandmother sits right next to the speaker | We'll turn that one away. Her table is safe | She said she'll dance anyway
CHAT: whatsapp | People from my office are coming. Will they know what to do? | Hold hands, go to the left. By the third song they're in the middle | Ha, I'll tell my boss
CHAT: email | Our dinner is for 250 people. We need soft music and two microphones. How much? | $1,900. We're there two hours before, and stay until the last speech | That can be long. Please hold the date
CHAT: whatsapp | I sang the song into my phone. You also hear the dishwasher. Is it enough?
CHAT: sms | How many plugs do you need by the stage?
CHAT: instagram | What was that fast song in the second dance? My kids don't stop
TICKET: Too loud at table six | We sat next to the speaker and wrote each other notes the whole evening.
TICKET: Two hours on the bill | The bill says two extra hours. We danced until 12:15, isn't that one?
TICKET: Wrong song for walking in | We asked for the slow one when the grandparents walk in, and it was the fast one.
TASK: Learn the new chuppah song
TASK: New batteries in all microphones
TASK: Ask the drummer about Sunday
TASK: Fix the cable that crackles
TASK: Get the stage plan from the hall
TASK: Pay the violin player
TASK: Write the song list big, for everybody
PROJECT: A list of songs to tick | People choose from 80 songs we know, and don't send recordings from the kitchen.
PROJECT: Second set of speakers | Two vorts on one night, and one set of speakers.
REVIEW: 5 | Nobody sat down. Even my accountant danced.
REVIEW: 5 | They learned my grandfather's song from an old tape, with the coughing on it.
REVIEW: 4 | Great band. A little loud by table six, but they fixed it in a minute.
REVIEW: 5 | The hall turned the lights on, and people still asked for one more song.
REVIEW: 2 | Beautiful music, but until the last day I didn't know who's coming to sing.
KNOW: How long do you play? | Until 11:30. Every started hour after that is $450 for the band.
KNOW: Can you learn a song we like? | Yes, 7 days before. Send a recording, or hum it, we've had worse.
KNOW: Do you bring your own sound? | Yes, it's in the price for up to 500 people. Bigger halls are $800 more.
KNOW: How early do you come? | Two hours before. The hall has to let us in and show us four plugs.
KNOW: Can we hear you first? | Yes, for free. We tell you where we play, and you stand in the back for 5 minutes.
GAP: Can my uncle sing one song with you?
GAP: Do you record the whole evening?
RULE: Songs are due | 3 days before Has to be set by | Hi {first}, I need your songs: walking in, the chuppah, first dance. And the one you can't hear any more.
RULE: Date is taken | moves to Date is taken | Hi {first}, mazel tov, the date is yours! We keep it, whoever else calls.
RULE: One last thing | moves to Played and paid | Hi {first}, our feet hurt too! If somebody asks who played, you know what to say.
TEAM: Office | in
TEAM: Keyboard | out
TEAM: Sound and van | out
STATUS: Tonight: five men, 400 people, and one song three times because nobody let us stop.
STATUS: March still has two free Sundays and a Tuesday. Who's dancing?
STATUS: Learned a song from a tape of 1978 today. You'll hear it on Sunday.
FORM: What do you need? | One man; A band; Only the chuppah; Music for a dinner; I want to hear you first
SNIPPET: Your songs | Hi {first}, send me three songs: for the chuppah, for the first dance, and one we should never play.
SNIPPET: What the hall needs to know | Four plugs by the stage, a door wide enough for speakers, and somebody who lets us in at 4.
FIRM: School | Music and microphones, yearly dinner
FIRM: Wedding hall | Sends us to its customers
NEWS: Purim night | Hi {first}, Purim is filling up. One man and a keyboard, two hours in your house, $900. We can't be in two dining rooms at once.
NEWS: Sundays in June | Hi {first}, June has two free Sundays left. If somebody in the family got engaged, tell them before their neighbor calls.
CAREFUL: Kleegr doesn't know songs and doesn't run the sound. It keeps the dates, who plays, which songs were agreed, and the money.
HEARS: wedding band, one man band, one-man band, wedding singer, singer, band for weddings, music for weddings, music at weddings, play at weddings, sing at weddings, i have a band, my band, wedding music, i play weddings, dj, disc jockey, orchestra for weddings | band, music, keyboard, sing
`;
