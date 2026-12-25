export default `
KIND: events
TRADE: Photography and albums | Takes the pictures at weddings, bar mitzvahs and offices, and makes the albums
NAME: Everybody Look Here
WORK: Shoot | Shoots
STEP: Are you free?; Looked at albums; Price is out; Date is held; Shoot is done; Album picked up; Cousin takes pictures
WAITS: Price is out | Date is held
PRICE: Bar mitzvah, shul and hall | 2400 | 300 | Family pictures, dancing, an album of 40 pages
PRICE: Chasuna, start to end | 5200 | 540 | Two photographers, from the badeken to the last dance
PRICE: Family pictures outside | 450 | 60 | 40 edited pictures
PRICE: Office team, ten people | 950 | 120 | At your office, same light for everybody
PRICE: Vort or upsherin | 650 | 120
EXTRA: Second album for the parents | 380
EXTRA: Everything in three days | 250
QUIET: a bar mitzvah with an album | 2400 | 14 | Hi {first}, the album is already in that price. Should I hold your date? | In the price?! We thought it's another thousand. Then yes, hold it! | They thought the album was extra.
OWES: family pictures before yom tov | 450 | 27 | Just paid. We only now agreed which one goes over the couch.
CLAIM: an album, picked very late | 200 | Two hundred more? I only needed a little time to pick the pictures! | Pictures for the album are picked in 6 months. Later it's $200 more. | Ok, a year and a half isn't a little. Paying now.
CALL: How much do you take for a bar mitzvah? Only the family pictures and the dancing. | Bar mitzvah pictures
LIST: Shoots to finish | Shoot
COLUMN: Promised for | date
COLUMN: Pictures | number
COLUMN: Waits for | choice | Us/The family/The printer
COLUMN: Price | money
STANDS: Cards are copied/Being edited/Family chooses/At the printer/Picked up
ROW: Bar mitzvah with an album | -3 | 640 | Us | 2400 | Being edited
ROW: Chasuna with two cameras | 0 | 2100 | Us | 5200 | Cards are copied
ROW: Family day in the leaves | 2 | 40 | The family | 450 | Family chooses
ROW: Upsherin at home | 4 | 120 | Us | 650 | Being edited
ROW: Vort with both families | 1 | 240 | Us | 650 | Cards are copied
ROW: Album for the grandparents | -1 | 60 | The printer | 380 | At the printer
ROW: Office team of ten | 0 | 10 | Us | 950 | Being edited
ROW: Chasuna from last winter | 9 | 80 | The family | 1400 | Family chooses
ROW: Day with two classes | -6 | 54 | The printer | 780 | Picked up
ACT: Cards are copied | Ten come tonight | Being edited | Hi {first}, all pictures of your {what} are safe. Ten come tonight, the rest in three weeks. | Ten is enough for my mother. For now
ACT: Being edited | Gallery is ready | Family chooses | Hi {first}, the pictures of your {what} are in your email. Put a heart on your favorites. | How did you get them all to smile?
ACT: Family chooses | They chose | At the printer | Hi {first}, I have all your hearts for the {what}. It's at the printer now, two weeks. | It only took us five months. Sorry!
ACT: At the printer | They have it | Picked up | Hi {first}, enjoy the {what}! Keep it out of the sun, and show your mother first. | She cried, and then she ordered one too
MESS: The chasuna was last night. Are the pictures ready? The whole family is asking | 2 | You stop at picture 412 of 640 and type an answer.
PAPER: Booking paper | $500 holds the date and comes off the price. All edited pictures come in three weeks. Pictures for the album are picked in 6 months, later it's $200 more.
HELLO: Which date is it, and where do you want the family pictures?
ASKS: Hi, are you free the first Sunday in June? It's a bar mitzvah
JOB: a bar mitzvah in June | 2400 | 1
JOB: a family of 34, outside | 600 | 1
JOB: new pictures for an office | 950 | 1
JOB: a chasuna in the spring | 5200 | 2
JOB: a vort next week | 650 | 2
JOB: a bas mitzvah, hall only | 1800 | 3
JOB: class pictures, eleven classes | 3300 | 3
JOB: an upsherin with cousins | 650 | 4
JOB: a chasuna, 2,100 pictures | 5200 | 5
JOB: a second album, for grandparents | 380 | 6
JOB: a siyum, one hour | 350 | 7
VISIT: Family pictures by the lake
VISIT: Choose the album pictures
VISIT: Office team, ten people
VISIT: Upsherin at home
VISIT: Plan the family pictures
VISIT: Look at albums
VISIT: Pick up the album
CALENDAR: Shoots
CALENDAR: Choose pictures
CALENDAR: Editing
CHAT: whatsapp | My son wears glasses. Will they shine in every picture? | No. I turn him a little to the window, and you see his eyes | You're the first one who knows that
CHAT: sms | It says rain on Sunday. What about our family pictures? | We look at 8 in the morning. If it rains, we take the next Sunday | Good, I'll iron the shirts anyway
CHAT: whatsapp | How many pictures can go into the album? | About 80 on 40 pages. More than that, and nobody sees anything | I have 214 hearts. Help me
CHAT: email | We need pictures of our team for the website. We're ten people, one works from home. | $950 at your office. The one at home comes ten minutes before the others | Then please send dates
CHAT: instagram | Where is that place with the red leaves and the stone wall?
CHAT: whatsapp | Can you take my sister out of picture 31 and put in number 34?
CHAT: sms | What should seven children wear so it matches?
TICKET: An uncle is missing | My uncle from London isn't in one family picture. Maybe you have him at the tables?
TICKET: Eyes closed in number 88 | In picture 88 my father's eyes are closed. Is there another one from the same minute?
TICKET: Wrong color of the album | We asked for navy, and this one is black. Can it still be changed?
TASK: Copy the cards from last night
TASK: Charge eleven batteries
TASK: Send ten pictures to the chasuna
TASK: Ask three families for their hearts
TASK: Clean the lens with the fingerprint
TASK: Order the album in navy
TASK: Write the family list for Sunday
PROJECT: Albums that wait | Fourteen families never picked their pictures. One text to each, every month.
PROJECT: A studio corner | A white wall and two lights for rainy Sundays.
REVIEW: 5 | They got nine grandchildren to look at one camera. I still don't know how.
REVIEW: 5 | Ten pictures were on my phone the same night. My mother sent them to four countries.
REVIEW: 4 | Beautiful album. One aunt says she's missing, but she was at the smorgasbord.
REVIEW: 5 | In our office nobody likes to be photographed. Now everybody changed their picture.
REVIEW: 2 | The pictures are good, but nobody told me I have to choose them myself.
KNOW: When do I get my pictures? | Ten the same night, all the others in three weeks.
KNOW: How many pictures do we get? | About 2,000 from a chasuna, 600 from a bar mitzvah, 40 from a family session.
KNOW: What should we wear? | Two or three colors and no thin stripes. And bring a comb and 10 minutes.
KNOW: What if the dancing goes on longer? | We stay until 11:30. Every started hour after that is $250.
KNOW: Do we get the ones that aren't edited? | No. You get every good one, edited. Closed eyes stay with us.
GAP: Can you fix an old torn picture of my grandfather?
GAP: Do you also teach how to take pictures?
RULE: Who has to be in it | moves to Date is held | Hi {first}, please write me who has to be in the family pictures, and which cousin always disappears.
RULE: Your hearts are missing | 14 days after Promised for | Hi {first}, your album still waits for your hearts. Pick 80, even if your sister picks others.
RULE: A year later | moves to Album picked up | Hi {first}, thank you! If somebody asks who took the pictures, our number is on the last page.
TEAM: Office | in
TEAM: Photographer | out
TEAM: Editing | in
STATUS: 34 people, one picture, everybody looks at the camera. It took 41 tries and a bag of cookies.
STATUS: The leaves are red for ten more days. Two Sundays are still free.
STATUS: This album was picked up today. The chasuna was in 2024.
FORM: What is it for? | Bar mitzvah; Chasuna; Vort or upsherin; Family; Office
SNIPPET: The family list | Hi {first}, write me a list: who with whom. Grandparents first, then they can sit down.
SNIPPET: Choosing for the album | First take out what you don't like, then put the hearts. It goes much faster this way.
FIRM: Office | New pictures of the team
FIRM: School | Class pictures, once a year
NEWS: Pictures in the leaves | Hi {first}, the leaves are turning. Family pictures outside, 40 pictures, $450. Three Sundays, and then they're on the ground.
NEWS: Your album | Hi {first}, your pictures are still waiting to be an album. Send me your hearts this month, and it's here before Pesach.
CAREFUL: Kleegr doesn't edit pictures and doesn't store the big files. It keeps the dates, who has to choose, what's at the printer, and the money.
HEARS: photographer, photography, photo shoots, take pictures, taking pictures, wedding pictures, family pictures, wedding photos, bar mitzvah pictures, I shoot weddings | photos, pictures, albums
`;
