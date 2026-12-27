export default `
KIND: order
TRADE: Phone and computer repair | Fixes phones, tablets and laptops, for people and for small offices
NAME: Full Battery
WORK: Repair | Repairs
STEP: Handed in; Opened and tested; Has the price; Part is coming; Works again; Picked up; Bought a new one
WAITS: Has the price | Part is coming
PRICE: New screen for a phone | 129 | 45 | Same day, if the glass is here
PRICE: New battery | 69 | 30
PRICE: Laptop, new screen | 189 | 60
PRICE: Office visit, an hour | 120 | 60 | Computers, printers, new phones
PRICE: Clean the charging hole | 20 | 10 | Mostly it's lint from the pocket
EXTRA: Glass on top of the glass | 15
EXTRA: Case that survives a staircase | 25
QUIET: a new screen for a laptop | 189 | 12 | Hi {first}, the new screen for your laptop: should I order it? Your files stay. | The files stay? That's all I was worried about! Yes, order it. | They were afraid the files would be gone.
OWES: setting up eight office phones | 480 | 17 | Just paid it, from phone number eight. They all work!
CLAIM: cleaning a phone that got wet | 65 | It worked for three days and stopped. And for that I should pay? | A phone that was in water can stop again, also after cleaning. | Fair enough. And it wasn't water, it was chicken soup.
CALL: My phone fell down the stairs. The glass is gone, but it rings. Can you do it today? | A broken screen
LIST: Phones and laptops | Phone
COLUMN: Promised for | date
COLUMN: What's wrong | text
COLUMN: Bag | number
COLUMN: Price | money
STANDS: Not opened yet/Part is coming/On the table/Works again/Picked up
ROW: Black phone, cracked corner | 0 | Glass is in pieces | 14 | 129 | On the table
ROW: Silver laptop with stickers | -2 | Screen, no picture | 6 | 189 | Part is coming
ROW: Flip phone, gray | 0 | Hinge is loose | 21 | 45 | Not opened yet
ROW: Tablet from a class | 1 | Doesn't charge | 9 | 79 | On the table
ROW: Office computer, the tall one | 3 | So slow you can make coffee | 2 | 95 | Not opened yet
ROW: Blue phone, flowered case | 0 | New battery | 17 | 69 | Works again
ROW: Laptop without the letter E | 4 | New keyboard | 11 | 140 | Part is coming
ROW: White phone from the soup | 1 | Dry it, clean it, hope | 30 | 65 | Not opened yet
ROW: Phone without a case | -1 | Second screen this year | 25 | 129 | Picked up
ACT: Not opened yet | Opened, found it | Part is coming | Hi {first}, I opened your {what} and found it. {price}, and it's done tomorrow. Ok? | Yes! I'm jumpy without it
ACT: Part is coming | The part is here | On the table | Hi {first}, the part came in for your {what}. It's open on my table right now. | Please don't look at my pictures
ACT: On the table | It works again | Works again | Hi {first}, it works again: your {what}. Everything on it is still there, {price}. | My neighbor says thank you too!
ACT: Works again | Picked up | Picked up | Hi {first}, all yours again! The part is good for 90 days, so write me if something isn't right. | Case is on it. Lesson learned
MESS: I'm writing from my neighbor's phone. When do I get mine back? | 1 | You have a screw on your finger, smaller than a crumb.
PAPER: Repair ticket | Looking at it is free, and a part is good for 90 days. Save your pictures first. What was in water can stop again, also after cleaning.
HELLO: Is it a phone or a computer, and is it here already?
ASKS: Hi, my phone only charges when I hold the cable up. Is that expensive?
JOB: a phone a car drove over | 129 | 1
JOB: a laptop that's too slow | 95 | 1
JOB: ten tablets for a school | 790 | 1
JOB: pictures from an old phone | 60 | 2
JOB: a keyboard full of coffee | 140 | 2
JOB: a screen for a big laptop | 239 | 3
JOB: new phones for an office | 480 | 3
JOB: a button that's stuck | 55 | 4
JOB: a battery that lasts an hour | 69 | 5
JOB: a filter on two phones | 40 | 6
JOB: a phone from ten years ago | 85 | 7
VISIT: Bring in a cracked phone
VISIT: Pick up the silver laptop
VISIT: Move everything to a new phone
VISIT: Office, printer and two computers
VISIT: Wait for a battery
VISIT: Bring ten tablets
VISIT: Put a filter on
CALENDAR: Bring it in
CALENDAR: Wait for it
CALENDAR: Offices
CHAT: whatsapp | It fell on its face. How much? | $129, one hour. Is it only the glass, or do you see lines too? | Lines, and a kind of rainbow
CHAT: sms | Do you need my code to fix it? | Only to test it. You can type it in yourself when you pick it up | Good, my kids are the only ones who know it
CHAT: whatsapp | Is it worth fixing? It's four years old | A new one is $700, a screen is $129. You have two more years in it | Then fix it
CHAT: email | Four computers in our office are slow. Can somebody come and look? | $120 an hour, and I see all four in two hours. Tuesday morning? | Tuesday at 10 is good
CHAT: webchat | Do you sell used phones, only for calls?
CHAT: whatsapp | I put it in rice for two days. Now what?
CHAT: facebook | My laptop makes a noise like an airplane. Is that you?
TICKET: Doesn't ring any more | You changed the screen, and now it's beautiful and quiet. I missed eleven calls.
TICKET: Got the wrong charger | This charger isn't mine. Mine has a piece of blue tape on it.
TICKET: Battery is low again | It's a new battery, and at four o'clock it's at ten. Is that right?
TASK: Order glass, we have one left
TASK: Test the silver laptop overnight
TASK: Call who's over 30 days
TASK: Blue tape charger, whose is it?
TASK: Price for ten school tablets
TASK: Sort the small screws
TASK: Empty the old batteries box
PROJECT: Parts by drawer | Every screen and battery in a drawer with a number, so nobody orders twice.
PROJECT: Offices every month | Twelve small offices, one visit a month, one price.
REVIEW: 5 | I walked in crying with a black screen, and walked out with all my pictures.
REVIEW: 5 | I thought I need a new battery. It was lint. Twenty dollars.
REVIEW: 4 | Fixed in an hour. The hour started a little late.
REVIEW: 5 | They told me not to fix it and which one to buy. Honest people.
REVIEW: 2 | Works fine, but I called four times to hear if it's ready. From a borrowed phone.
KNOW: How much is a new screen? | $129 for most phones, $189 for a laptop. The same day if we have the glass.
KNOW: Will my pictures still be there? | With a new screen or battery, yes. With water, save what you can first.
KNOW: How much is it to look at it? | Nothing. If you don't want to fix it, you take it home.
KNOW: It fell in water. What do I do? | Turn it off, don't charge it, no rice. Cleaning is $65, the sooner the better.
KNOW: How long is it good for? | 90 days on the part. Not if it falls again.
GAP: Can you get back a message I erased last year?
GAP: Do you buy broken phones?
RULE: It's lying here | moves to Works again | Hi {first}, it works again and lies here in a bag with your name on it. When do you come?
RULE: The part is ordered | moves to Part is coming | Hi {first}, the part is ordered, it mostly comes the next day. No phone till then? Give me another number to write to.
RULE: Save your pictures | moves to Picked up | Hi {first}, today is a good day to save your pictures somewhere else. It takes ten minutes. Should I show you how?
TEAM: Counter | in
TEAM: Phone table | in
TEAM: Computers | in
STATUS: This came out of one charging hole today. Yes, it's a whole sweater.
STATUS: Third soup phone this week. It must be the weather.
STATUS: No, rice doesn't help. Rice is for supper. Turn it off and bring it.
FORM: What's wrong with it? | The glass; Doesn't charge; It got wet; Too slow; Something for an office
SNIPPET: Before you bring it | Hi {first}, save your pictures if it still turns on, and bring your charger. Half of the time it's the charger.
SNIPPET: Fix it or a new one | If fixing costs more than half of a new one, I tell you. A battery nearly always pays.
FIRM: Small office | Computers, printers and phones, one visit a month
FIRM: School | Tablets and laptops, by the box
NEWS: Before you buy a new one | Hi {first}, is your phone slow, or empty by noon? Mostly it's the battery. $69, half an hour, and it's like last year.
NEWS: Everybody's away | Hi {first}, going away? Bring the cracked one now, before it's the only camera you have. One hour, $129.
CAREFUL: Kleegr doesn't look into anybody's phone or computer and can't say what's broken. It keeps whose it is, in which bag it lies, and who heard that it's ready.
HEARS: phone repair, computer repair, fix phones, fix computers, cell phone repair, fix cell phones, repair phones, cracked screens | phones, computers, tablets, screens
`;
