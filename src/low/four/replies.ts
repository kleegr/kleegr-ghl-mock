/**
 * Idea 4: "10 people wrote you. nobody answered." Everybody gets the answer to what they wrote, not one line for all (STRATEGY, Dec 25: that's the whole wow of this pile).
 * The customers and their words are DATA's (src/data/industries); here is what an office that knows the business writes back, by trade, found by how his last message begins.
 *   say   goes out in his own talk above. {boss} is the owner's first name, {when} the day and hour that's booked for him (or stands there already), {town} where the business is
 *   big   the same in a few words, his and ours, large under Kleegr: three of them can be read, the rest goes fast
 *   at    a job or a meeting that comes out of it: [day, hour, what]. Then he really stands on the calendar
 *   you   something only the owner can settle: the answer promises his call, and it stands on his list
 *   to    the same for one of his people: [first name, what]
 *   off   he can't come: what stood there is taken off
 *   bill  he wants to pay: [what for, how much], and it's on his phone
 * A message nobody wrote an answer for here (a business made on the spot, a new talk) goes to `plain`: thanks, a time, a picture, a question, something gone wrong. scripts/check-four-button.mjs says which.
 */
export interface Reply { say: string; big?: [string, string]; at?: [day: string, hour: number, what: string]; you?: string; to?: [string, string]; off?: true; bill?: [string, number] }
type Row = [begins: string, say: string, more?: Omit<Reply, 'say'>];

const HOME: Row[] = [
  ['Thank you!! There', "Sure, Malky. The drip goes on the same visit, you don't have to be home twice.", { big: ['can he look at the drip too?', "yes. it's on the same visit."] }],
  ['Thanks for being so quick', 'With pleasure, Chany! The money is back on your card in a day or two.'],
  ['Tuesday 2', "You have it: {when}. You get a text when somebody is on the way.", { at: ['Tuesday', 14, 'AC tune-up'], big: ['Tuesday 2', 'booked. you get a text before.'] }],
  ['Looks good. My husband', 'Yes, before the 15th works. Say yes on the estimate and the day is held for you.', { big: ['can you do it before the 15th?', 'yes. I hold a day for you.'] }],
  ['Perfect', 'Good, 12:30 with Yossi. Have a good trip back!'],
  ["Ok, I'll call next week", 'Good! Or write right here, any time.'],
  ['9 is good', '{when} it is, both bathrooms. You get a text before.', { at: ['tomorrow', 9, 'Two bathrooms drain slowly'] }],
  ['Sending tonight', 'Good. With the picture I can tell you what it takes.'],
  ['Gone! You', 'So glad! If E4 ever comes back, write me, then somebody looks at it.'],
  ['Found it. Thank you', "Good, the worst is over. Luis is on the way. Don't touch the light switch in that room."],
  ['Please send the paper', "It's in your mail, all three houses on one paper, $75 a month."],
];
const REPLIES: Record<string, Row[]> = {
  construction: [
    ['Why is the last bill', "It's the heated floor, Kevin, you signed it on your phone for $1,150. I send you that paper again, and {boss} calls you today.", { you: 'Call Kevin: the heated floor on his bill', big: ['I never said yes to a heated floor!', "you signed it. here's the paper."] }],
    ['So exciting', 'It is! You get a picture when the walls are closed.'],
    ['I have to ask my partner', 'Of course. Only before the wall is closed, after that it costs more.', { big: ['I have to ask my partner', 'sure. before the wall is closed.'] }],
    ['dont close anything', "Nothing gets closed before they were there. It stands on the job, so everybody sees it."],
    ['Thank you, that calms me', 'With pleasure, Leah.'],
    ['Upper left', "Written down: upper left, by the window. The rest goes up on Tuesday."],
    ['ok 2 days', 'Two days, good. The room is yours, nobody else works there.'],
    ['9 please', '{when}, the door that doesn\'t close. You get a text before.', { at: ['tomorrow', 9, "A door that doesn't close"], big: ['9 please', "{when}. it's on the calendar."] }],
    ['Thank you, any morning', 'Then {when}, ten minutes.', { at: ['tomorrow', 10, 'Deck, a board makes a noise'] }],
    ['I ask my agent', 'Thanks. When the new paper is here you get the next job.'],
    ["That's what I wanted to hear", "Take your time. If a line isn't clear, ask me right here."],
    ['ok do it, I signed', 'Got it, signed. The heat for the floor is ordered today, before the tile.'],
  ],
  'home-services': [
    ['Yes, it runs now', "Twice in a month isn't normal. Somebody looks at it {when}, before it goes off again.", { at: ['tomorrow', 8, 'Boiler shuts itself off'], big: ['it runs now. but for how long?', "not normal. we come {when}."] }],
    ['Older than my marriage', "Then it's time! $2,450 with everything, and I can hold a day for you this week.", { big: ['how old? older than my marriage', "then it's time. I hold a day for you."] }],
    ['Since your man was here', "That shouldn't be, Tom. If it's from our work it costs you nothing. {boss} calls you today.", { you: 'Call Tom: the heat goes off at night since we were there', big: ['the heat goes off every night!', "I'm sorry. {boss} calls you today."] }],
    ['Closed it. Thank you', "Good, that stops it. Luis is with you in a few minutes."],
    ['10', "{when}, your yearly service. Nothing to pay, it's in your plan.", { at: ['Wednesday', 10, 'Yearly service, house plan'] }],
    ['You saved us', 'Gladly. With 60 children you go first.'],
    ['Price', 'You have it in writing today: the same size, put in, and the old one goes with us.'],
    ['If you send me the claim', "Then it goes out today.", { to: ['Shaindy', 'Send George the claim for the gas valve, before the warranty ends'] }],
    ['9 please', '{when}. You get a text when somebody is on the way.', { at: ['tomorrow', 9, 'Look at the boiler'] }],
    ['Good man', 'He tells you what he found before he leaves. Good baking!'],
  ],
  electricians: [
    ['And when does he come back', "As soon as the wire is in I ask for a day, and you have it the same minute.", { to: ['Rivky', 'Ask for a new day with the inspector for Yitzy'], big: ['when does the inspector come back?', "I ask today, and tell you the day."] }],
    ['Ok. I tell her to cook', 'Good plan! And keep the fridge closed until 2, then nothing happens to it.', { big: ['ok, she cooks on Sunday', 'good. and keep the fridge closed.'] }],
    ['That I can live with', "Good. 12 to 5 stands on the job, and by 5 both ovens run."],
    ['Nobody told me the power', "I'm sorry about the meat, Kevin. I did write it the day before, it's right above. {boss} calls you today.", { you: 'Call Kevin: $400 of meat, he was told about the power', big: ['nobody told me! I had meat in there', "I'm sorry, Kevin. {boss} calls you today."] }],
    ['It will be. Mazel tov', 'Enjoy the car! Luis brings everything, only the garage has to be free.'],
    ['ok', "Good, both are on the job, $170. It's on your phone to sign."],
    ['That was it!!', 'Nothing, Avrumy, that one took a minute. If it jumps again, write me, then somebody looks at it.', { big: ['that was it!! what do I owe you?', 'nothing. if it jumps again, write.'] }],
    ['Here', 'Thank you, I have it. I show it to Luis, and you hear today if you need a bigger one.', { to: ['Luis', "Look at Malky's picture of the panel: is 100 amps enough?"] }],
  ],
  staffing: [
    ['Hi, the bill says five', "Thank you for checking, Linda. {boss} looks at the hours of that Monday, and the bill is right by tonight.", { you: "Linda's bill for Monday: four people or five?", big: ['the bill says five. we had four.', 'I check the hours of that day.'] }],
    ['thanks', 'Gladly. When his form is here he hears from us the same day.'],
    ['And white shirts', 'White shirts, all six. It stands in the text they get.', { big: ['and white shirts!!', "all six know it. it's in their text."] }],
    ['2', '{when}. Bring your ID, it takes ten minutes.', { at: ['tomorrow', 14, 'Comes in, has a car'] }],
    ['Yes, any day', "Good, you're on the list for this week. The first one comes by text."],
    ['Thank you!', 'With pleasure, Teresa.'],
    ['Do they bring shoes', 'Yes, work shoes and gloves. All three, 7 AM on Hickory Lane.', { big: ['do they bring shoes?', 'yes, and gloves. Thursday at 7.'] }],
    ['yes until next year', 'Good, that goes on your name. A picture of the card is enough.'],
    ['So happy to hear', 'So are they! Every Wednesday, 8 to 1.'],
  ],
  'property-management': [
    ['I think yes, let me talk', "Of course. The paper is with you this week, and you sign when you're ready."],
    ['Yes, the neighbor has', "Good, Yossi rings there first. He's with you in half an hour.", { big: ['the neighbor has a key', 'good. Yossi rings there first.'] }],
    ['ok good. There', "Thanks for telling me. Yossi looks at it when you walk through, a small mark is nothing."],
    ["And it's painted", "I send you a picture before Friday, so you see it.", { to: ['Yossi', "Picture of the painted walls in 2B for Dina"], big: ["and it's painted, right?", 'you get a picture before Friday.'] }],
    ['Nobody ever told me', "I wrote you both months, Kevin, it's right above. Let's find a way: {boss} calls you today.", { you: 'Call Kevin: two months of rent, find a way', big: ['nobody told me that I owe!', "we find a way. {boss} calls you today."] }],
    ["Who's behind", "One apartment, two months. The whole list is in your mail today.", { to: ['Rivky', 'Send Benzion the list for Linden Court'] }],
    ['👍', "Thank you, Hershy. I write you on the 15th, so you don't have to think of it."],
    ['tomorrow 9 to 11', 'Good. The tenant knows that you come then.', { at: ['tomorrow', 9, 'Ceiling, Highview 1'] }],
    ['Sending', 'Thank you. It goes to the owner the minute it\'s here.'],
    ['Yes please, from March', "It's on your name: two bedrooms, up to $2,200, from March. You hear it first."],
    ["That's fine", 'Thank you, Linda. All the best near your daughter.'],
  ],
  insurance: [
    ["Closed. I'm sending", 'Good. Your claim is opened today, and the adjuster calls you.', { big: ["closed. I'm sending pictures", 'good. your claim is open today.'], to: ['Shaindy', "Open Leah's claim: a pipe in the basement"] }],
    ['Clover Lane Preschool', "Clover Lane Preschool, 2 million. You have it today.", { to: ['Ari', 'Certificate for Carlos: Clover Lane Preschool, 2 million'], big: ['they want it before Monday', 'you have it today.'] }],
    ['I told your office', "I'm sorry, Avrumy. I look up what you told us in the summer, and {boss} calls you today.", { you: 'Call Avrumy: his son drives, what did he tell us in the summer?', big: ['I told you in the summer!', 'I look it up. {boss} calls you today.'] }],
    ['Good. I count on it', 'You can. Both prices are with you before it renews.'],
    ['Ok thanks for telling', 'With pleasure. You hear from me when the two others answer.'],
    ['My bookkeeper sends it', 'Perfect. When it\'s here, both are on the policy.'],
    ['That was fast', 'With pleasure, Angela!'],
    ['Sent', "I have it. It's on your policy from today, and the card is on your phone."],
    ['April I think', 'Good. I write you in March with a price for both together.'],
    ['ok', '{when}, ten minutes on the phone.', { at: ['tomorrow', 11, 'Life insurance, a call'] }],
  ],
  accounting: [
    ["Good. I don't understand", "You don't have to! Yossi writes to them, and you get a copy.", { big: ["I don't understand a word of it", "you don't have to. Yossi answers."] }],
    ['I call you at 3', "Good, 3 o'clock is yours. Don't sign before.", { at: ['today', 15, 'Carlos calls about the truck'], big: ['I call you at 3 about the truck', "3 is yours. don't sign before."] }],
    ['I think my wife has them', 'Thank you. All pages please, the boring ones too.'],
    ['I got a penalty', "I'm sorry, Avrumy. We ask them to take it back, and {boss} calls you today.", { you: 'Call Avrumy: the $118 penalty, ask them to take it back', big: ['a penalty! nobody ever told me', 'we ask them to take it back.'] }],
    ['thanks', 'With pleasure, Leah. You hear from me today.'],
    ['Live here, work in', "Then it's two states. You have the exact price today, before we begin.", { to: ['Rivky', 'Price for Kevin: one W-2, two states'] }],
    ['The mixer counts', 'It does! The part of your phone you use for it counts too.'],
    ["That's the first time", "That's how it should be. What's missing is in your mail today."],
    ['My volunteer makes it', 'Perfect. Name, address and how much, that\'s all.'],
    ['Perfect', 'Good. Send me her W-2 when it comes.'],
  ],
  'medical-dental': [
    ['My little one has a fever', "Feel better soon! It's taken off. Write me when you want a new time.", { off: true, big: ['my little one has a fever', "feel better. it's taken off."] }],
    ['Any day after one', 'Something just opened: {when}. It\'s yours.', { at: ['Sunday', 14, 'Comes in earlier, from the list'], big: ['is there anything earlier?', 'yes. that hour just opened.'] }],
    ['I got a bill for $650', "That's your part, Duvid: it's $1,350, and the insurance pays about $700. {boss} goes over it with you today.", { you: 'Call Duvid: what the insurance pays, and his part', big: ['you said the insurance pays it!', '$700 of it. {boss} calls you today.'] }],
    ['thank you!!', 'Feel better, Isaac. See you Sunday at 4.'],
    ['ok when I find it', 'No rush. A picture from your phone is enough.'],
    ['You saved my morning', 'Gladly! See you and the boys.'],
    ['here it is', 'Thank you, I have both sides. We look it up and write you what it pays.'],
    ['That helps. I talk', 'Of course. The price stays as it is.'],
    ['Perfect', 'See you soon, Angela.'],
  ],
  'real-estate': [
    ['Today at 5. How old', "Good, 5 o'clock. The boiler: I ask the owner right now, you have it before 5.", { to: ['Gedalya', 'Ask the owner of 22 Ridge Road how old the boiler is, before 5'], big: ['how old is the boiler?', 'I ask the owner. you have it by 5.'] }],
    ['Great, my wife comes', 'Perfect, see you both at 5:30.'],
    ['I drove by, and the lamp', "The lamp goes with the owner, Naftuli. It's on page 3, the one you signed. {boss} calls you today.", { you: 'Call Naftuli: the lamp in the dining room, page 3', big: ['the lamp is gone!!', "it's on page 3. {boss} calls you."] }],
    ["Ok. I'm curious", 'You hear it the same minute I do.'],
    ['How much over', 'I ask both families for a number today, and you get it as they say it.', { to: ['Donna', 'Ask both families: how much is Fairway over for them?'], big: ['how much over?', 'I ask both of them today.'] }],
    ['Yes!! Sunday', '{when}, 8 Willow Lane. Bring the tape!', { at: ['Sunday', 11, '8 Willow Lane, to measure'] }],
    ['So nervous. Thank you', "That's normal. I write you the minute he's out."],
    ['Thank you, then I wait', 'Good. You hear it from me first.'],
    ['Sold cars, nine years', 'Then you know people! {when}, coffee is on us.', { at: ['Sunday', 10, 'Coffee, wants to work with us'] }],
    ['Good. We have the letter', "Perfect, then you can say yes the same day. Monroe, four bedrooms, a basement, up to 820: it's on your name."],
  ],
  mortgage: [
    ["I can't sleep already", 'I believe you! The minute they say yes I write you, at night too.', { big: ["I can't sleep already", 'I write you the minute they say yes.'] }],
    ['Everything else stays', 'Yes, everything. Only the day moved, and the bank knows.', { big: ['everything else stays the same?', 'yes. only the day moved.'] }],
    ['4 is better', '{when} with Dovid, half an hour.', { at: ['tomorrow', 16, 'First talk, first house'] }],
    ['My brother in law closed', "I understand, Avrumy. {boss} goes over your rate with you today, line by line.", { you: 'Call Avrumy: why the rate went up while it waited', big: ['nobody told me it can go up!', "I'm sorry. {boss} calls you today."] }],
    ['You have it tonight', 'Thank you, George. They hear from us tomorrow.'],
    ["I'll look", 'The newest one is enough, a picture from your phone.'],
    ['Ok tell him to call me', "He knows. It's on his list for today.", { to: ['Dovid', 'Call Hershy: what it means to lock'] }],
    ['Why the empty ones', 'Because the bank counts the pages. If one is missing they stop, also when it\'s empty.', { big: ['why the empty pages too??', 'the bank counts them. one missing, it stops.'] }],
  ],
  'law-firm': [
    ["They're playing games", "As soon as the names are checked, Wolf. You hear today where it stands.", { to: ['Nechama', 'Names in the Summit Paper case: check today, Wolf waits'], big: ['when do we start?', 'you hear today where it stands.'] }],
    ['You have it today', "Thank you. The title is ordered the minute it's in."],
    ['$1,850 for one contract', '{boss} goes over it with you today, line by line.', { you: 'Call Avrumy: the bill for the contract, line by line', big: ['nobody told me you count calls!', '{boss} goes over it with you today.'] }],
    ['Yes both', "Good. A picture of both is enough for now. And don't sign anything they send you.", { big: ['a doctor and a police report? both', "good. don't sign what they send you."] }],
    ["I'll get it from my agent", 'Thank you. The survey comes from us.'],
    ["I'll read it tonight", "Take your time. What isn't clear, just ask here."],
    ['gracias', 'De nada! I write you when they\'re here.'],
    ['ok', 'You hear from us the day they answer.'],
    ['Thank you', 'With pleasure, Miriam.'],
  ],
  'auto-repair': [
    ['Please!', 'It goes on the lift the minute the part is here. You get a text.'],
    ['I need it at 5', "It stands on the car: 5 o'clock, carpool. Ramon knows.", { to: ['Ramon', "Esty's car has to be done by 5, carpool"], big: ['I need it at 5, I have the carpool', 'it stands on the car. Ramon knows.'] }],
    ["There's a scratch", "I'm sorry, Avrumy. {boss} looks at the door and calls you today.", { you: "Look at Avrumy's door, a scratch, and call him", big: ["there's a scratch on my door!", "I'm sorry. {boss} calls you today."] }],
    ['Go', 'Started! $940, ready tomorrow.', { big: ['go', "it's started. $940, ready tomorrow."] }],
    ['good', '{when}. It takes half an hour, you can wait here.', { at: ['Monday', 9, 'Odyssey, oil change'] }],
    ['Tomorrow morning', 'Good, the four tires are put aside for you.', { at: ['tomorrow', 9, 'Four new tires'] }],
    ['Ok. I think mine is soon', 'Look at the sticker in the window and write me the month. I remind you.'],
    ['After the holidays', 'Fine, I write you then. Slow over the bumps!'],
    ['Best money ever', 'Ha! Bring it any day before you pay.'],
  ],
  'e-commerce': [
    ['The birthday is on', "A new one goes out today, so it's there for the birthday. If the other one comes too, it's yours.", { to: ['Yehuda', "A new gift box for Toby, out today, birthday on Monday"], big: ['the birthday is on Monday!!', 'a new one goes out today.'] }],
    ['Order 1166 never came', "1166 is the lavender, Avrumy, you wrote me that the whole kitchen smells of it! {boss} calls you today, maybe it's another one.", { you: 'Call Avrumy: 1166 came, does he mean another order?', big: ['order 1166 never came!', 'I check it now. {boss} calls you.'] }],
    ['When does my order', "It's on the way, Rachel. It was in Monroe this morning, so today or tomorrow.", { big: ['when does my order come?', "it's in Monroe. today or tomorrow."] }],
    ['Great', '80 bars, Sunday. You get the number when they leave.'],
    ['I want two', "Two are put aside for you. I write you when they're here."],
    ['ok thanks', 'With pleasure, Dina!'],
    ["You're so nice", 'Enjoy both, Bracha!'],
    ['Perfect, I take that', 'Good choice! It goes out the day you order.'],
    ['nice', "Cut the wick a little each time, then it's even longer."],
    ['14 Lake Street', 'Changed: 14 Lake Street, Nyack. It goes out today.'],
  ],
  retail: [
    ['ok but I need them', "I called them again, Hindy. You hear today if they're here in time, and if not we find you others.", { to: ['Mindy', "Hindy's white shirts: call Beacon, needed for the weekend"], big: ['I need them for the weekend', 'you hear today, one way or another.'] }],
    ['Thank you! I come', "They're behind the counter, size 31."],
    ['I want my money back', "It's 14 days with the tag on, Avrumy, I wrote it with your receipt. {boss} calls you today, we find something.", { you: 'Call Avrumy: the coat came back after 14 days', big: ['nobody told me about 14 days!', "it's with your receipt. {boss} calls you."] }],
    ['Great, I run', "Somebody is here. Don't run!"],
    ['done, I paid', 'Got it, thank you. Size 10 goes on the order today.', { to: ['Shaya', 'Pleated dress, size 10, for Blimy: on the next order'], big: ['done, I paid', 'got it. size 10 is ordered today.'] }],
    ["You're an angel", 'With pleasure, Gitty.'],
  ],
  restaurant: [
    ['in the evening, if it', 'The upstairs room is free that evening, it holds all 70. I keep it for you, and the sheet is in your mail.', { to: ['Goldie', 'Send Rachel the sheet: engagement, 70 people, upstairs'], big: ['a room for 70 people?', 'upstairs is free. I hold it for you.'] }],
    ['One more thing, we', '90 it is, Miriam! The room holds it, and the kitchen knows.', { to: ['Lazer', "Miriam's engagement is 90 people now"], big: ["one more thing, we're 90 now", '90 it is. the kitchen knows.'] }],
    ['$900 for a dessert', "I'm sorry, Avrumy. {boss} goes over the sheet with you today.", { you: 'Call Avrumy: the $900 for the dessert table', big: ['nobody told me dessert is extra!', "I'm sorry. {boss} calls you today."] }],
    ['Thanks!', 'See you at 7, Steven.'],
    ['Sounds good, can you', "It's in your mail: lunch buffet for 30, with coffee, $1,020."],
    ['Great.', 'Come twenty minutes earlier, then you try the cable.'],
    ['perfect', 'With pleasure. See you tomorrow, Joel.'],
    ['Great, thanks', 'See you at 5, Hershy.'],
    ['You think of everything', "That's the job! See you, Shmuel."],
    ['We come back on Sunday', 'Your table is waiting, Wolf. Write me the hour and how many you are.'],
  ],
  'salon-spa': [
    ['Please please, I leave', "Tzivia does it right now, you have it at 4. And mazel tov!", { to: ['Tzivia', "Box 2 first: Esty leaves at 5, a wedding tonight"], big: ['I leave at 5!! the wedding is tonight', 'Tzivia does it now. ready at 4.'] }],
    ["I'm there at 6", 'Both boxes are at the front, on your name.'],
    ["We picked it up and it's", "You wrote me two inches and layers, Avrumy, it's right above. Bring it in, {boss} looks at what can be done.", { you: 'Avrumy brings in the box, it came out too short', big: ['she never said two inches!', "bring it in. we see what we can do."] }],
    ['Then tomorrow is fine', "Good, we're here until 7. Tomorrow it's ready."],
    ["I can't wait!", '{when}. Bring somebody who tells you the truth!', { at: ['tomorrow', 11, 'Fitting, the new one'] }],
    ['I took off from work', "It's yours, Monday at 1. Ruchy keeps the hour free."],
    ['Take your time', "Thank you, Gitty. You get a text when it's right."],
    ['Send me something I can', "It's on your phone: $900, one press, and I order it today.", { bill: ['Deposit, a new one in dark blond', 900], big: ['send me something I can pay', "it's on your phone. one press."] }],
    ["I'll talk to my sister", 'Bring her along! To try on costs nothing.'],
    ['thanks, sometime this', 'It waits for you here, Perl.'],
    ['Super, I come by', 'See you, Nancy!'],
  ],
};

/** What customers write in a business that was made on the spot (data/industries/made). */
const MADE: Row[] = [
  ['Saw your pictures', "Thank you! In {town}. Come by any day, or write me what you need.", { big: ['where are you located?', 'in {town}. come by any day.'] }],
  ['Looks good. When can', 'You pick the day, and I put it on the calendar.', { big: ['looks good. when can we start?', 'pick a day. I put it in.'] }],
  ['3 is good', '{when}. You get a text before.', { at: ['tomorrow', 15, 'First visit'], big: ['3 is good', "{when}. it's on the calendar."] }],
  ["Thanks, I'll look", 'Take your time. The price stays as it is.'],
  ['I have to ask at home', 'Of course. Write me when you know, day or night.'],
  ['Signed, thanks', 'I have it, thank you! The paper is in your mail too.'],
  ['Good to know', 'Any time!'],
];
const low = (x: string) => x.trim().toLowerCase(), short = (x: string) => { const t = x.replace(/\s+/g, ' ').trim(); return t.length <= 34 ? t : `${t.slice(0, 32).replace(/\s\S*$/, '')}...`; };
const DAY = /\b(sunday|monday|tuesday|wednesday|thursday|friday|today|tomorrow)\b/i;
/** Any other message: what kind it is, and an answer that is true for that kind. A question that nobody can know goes to the owner's list, and that's what it says. */
function plain(words: string, first: string): Reply {
  const w = low(words), h = words.match(/\b(\d{1,2})(?::(\d\d))?\s*(am|pm)?\b/i), day = words.match(DAY)?.[1], about = short(words).replace(/[?!.]+$/, '');
  if (/\b(does ?n['’]?t (?:work|open|close|go)|not from inside|leaks?|leaking|broke|broken|stopped working)\b/.test(w)) return { say: `That shouldn't be, ${first}. Somebody looks at it {when}.`, at: ['tomorrow', 10, `Look at it again: ${about}`], big: [short(low(words)), 'we come and look, {when}.'] };
  if (/\b(refund|money back|nobody (?:ever )?(?:told|called|came|said)|never (?:came|got|told|said|promised)|half of it|i pay half|wrong|complain|angry|terrible|too (?:short|much|late))\b/.test(w)) return { say: `I'm sorry, ${first}. That shouldn't be. {boss} calls you today.`, you: `Call ${first}: "${about}"`, big: [short(low(words)), "I'm sorry. {boss} calls you today."] };
  if (/^(ok|okay|good|perfect|great|yes|fine|👍)?[\s,.!]*(thank|thanks|thx)|^(perfect|great|super|wonderful|👍|you'?re an? |so nice)/.test(w)) return { say: `With pleasure, ${first}!` };
  if (h && Number(h[1]) <= 12 && words.length < 40 && !/[$?]|ready|bring|inch/i.test(words)) { const n = Number(h[1]), hour = h[3] ? (n % 12) + (/pm/i.test(h[3]) ? 12 : 0) : n < 7 ? n + 12 : n; return { say: '{when} it is. You get a text before.', at: [day ?? 'tomorrow', hour, 'Said yes to this hour'], big: [short(low(words)), "booked. it's on the calendar."] }; }
  if (/^(here|sent|sending|attached|done|signed)\b/.test(w)) return { say: `Got it, thank you, ${first}.` };
  if (/\?/.test(words)) return { say: `Good question, ${first}. {boss} looks at it, and you have the answer today.`, you: `${first} asks: "${about}"` };
  return { say: `Got it, ${first}, thank you.` };
}
/** What he gets back, by the trade that stands there and his last words. `own`: written for exactly this message. */
export function replyTo(kit: string, words: string, first: string): Reply & { own: boolean } {
  const w = low(words).replace(/^(?:sun|mon|tues|wednes|thurs|fri|satur)day, [a-z]+ \d+, /, '') /* the day moves on with the calendar */, row = (kit === 'home' ? HOME : REPLIES[kit] ?? MADE).filter(([b]) => (b.length < 7 ? w.replace(/[.!?\s]+$/, '') === low(b).replace(/[.!?\s]+$/, '') : w.startsWith(low(b)))).sort((a, b) => b[0].length - a[0].length)[0];
  return row ? { say: row[1], ...row[2], own: true } : { ...plain(words, first), own: false };
}
