/** A second email, form, post and board for every trade, so that nobody sees the same one twice in a row. Same lines as big1.ts. */
export const SECOND: Record<string, string> = {
  'home-services': `
E all || That noise in the basement || Hi {first},\\n\\nKnocking is air in the pipes. Whistling is pressure. Dripping is money.\\n\\nWrite me which one you hear, and I tell you if it can wait.
F a clogged drain || Name; Address; Kitchen, bath or outside; Did it happen before; When are you home
P a valve nobody could turn || It was under the stairs, behind three boxes and a suitcase. Do you know where yours is? Look for it tonight, not when it leaks.
B Parts || Ordered; On the way; Here; Customer knows; Put in; Sent back`,
  electricians: `
E all || One extension cord too many || Hi {first},\\n\\nIf there's a cord under a rug at your place, that's where an outlet should be.\\n\\nSend me a picture of the room, and I tell you what it takes.
F something doesn't work || Name; Address; Which room; Since when; What was on at the same time; A picture of the panel
P eleven lamps, one switch || They used to walk around and turn off eleven lamps every night. Now it's one switch next to the bed. Which one do you always forget?
B Small jobs || Wrote us; Day is set; Done; Bill is out; Paid; Went elsewhere`,
  'solo-contractor': `
E all || What fits into one morning || Hi {first},\\n\\nTwo doors, a faucet, a shelf and a lock. That's one morning, and you're rid of the list.\\n\\nWrite me yours.
F an empty apartment || Name; Address; Is it empty already; What has to be done; When does somebody move in
P the door that never closed || Three years they pushed it with a foot. It was one hinge and twenty minutes. Which door do you push?
B Waiting for material || I told him; He looks for it; Ordered; It's there; I can come`,
  construction: `
E quiet for 60 days || Before you say yes to anybody || Hi {first},\\n\\nAsk three things: what isn't in the price, who's there every day, and what a change costs.\\n\\nYou get all three from us in writing, before you sign.
F come and look || Name; Address; Which rooms; Is somebody living there now; When should it be ready
P 6:40 in the morning || The concrete truck was early, and so were we. By nine the floor of a new kitchen was down. What would you build if you had four more feet?
B Changes || He asked; Price is out; Signed; Done; Paid; He left it`,
  'property-management': `
E all || Before it gets cold || Hi {first},\\n\\nPlease look at three things this week: a window that doesn't close, a radiator that stays cold, a door that lets air in.\\n\\nWrite us which one, and we come before the first frost.
F I'm moving out || Name; Building and door; Which day; New address for the deposit; When can we walk through
P the boiler was checked before you asked || Four buildings, four boilers, all looked at in September. Nobody noticed, and that's the idea. When was yours checked?
B Move in, move out || Gave notice; Walked through; Painted; New lock; Keys are out; Deposit went back`,
  'real-estate': `
E quiet for 60 days || The one you didn't take || Hi {first},\\n\\nRemember the house with the small kitchen? It sold for less than they asked.\\n\\nThere's another one like it now. Want to see it before Sunday?
F what's my house worth || Name; Address; How many bedrooms; What did you change in the house; When do you think of moving
P the kitchen sold it || They walked in, and by the kitchen window she stopped talking. That's when you know. Which room sold you your house?
B Open houses || Day is set; Signs are out; People came; I called them all; Somebody wants it; Again next week`,
  mortgage: `
E all || Five papers, one evening || Hi {first},\\n\\nTwo pay stubs, two bank statements, last year's return. Take pictures tonight, and tomorrow you know what you can buy.\\n\\nThat's all I need to start.
F a new loan on my house || Name; What do you owe now; What rate do you have; What's the house worth; What's the money for
P 24 days || From the first talk to the key. The longest wait was one pay stub. What are you waiting for?
B Clear to close || Bank said yes; Day is set; Numbers are out; He checked them; Closed; Moved`,
  insurance: `
E quiet for 90 days || Three pictures that save a claim || Hi {first},\\n\\nWalk through the house once with your phone: every room, the basement, what's in the garage.\\n\\nPut them where you find them. After a fire nobody remembers what stood there.
F something happened || Name; What happened; Which day; Was somebody hurt; Pictures; Did the police come
P the tree fell on the neighbor's car || Whose insurance pays? Most people guess wrong. Guess, and tomorrow we tell you.
B New carriers || We asked them; They sent rates; We tried one; Works; Not for us`,
  'law-firm': `
E quiet for 180 days || Who may sign for you || Hi {first},\\n\\nIf you're away for a month, who can sign at the bank? If you don't know, nobody can.\\n\\nIt's one paper and twenty minutes.
F look over a contract || Name; What kind of contract; By when do you have to sign; What worries you; A picture or the file
P page eleven || The price was on page one. The part where he can't get out was on page eleven. Which page do you read?
B Wills || First talk; I have the names; Draft is out; Changes; Signed; In the safe`,
  accounting: `
E all || The three receipts everybody forgets || Hi {first},\\n\\nThe phone, the car, and the room at home where you work.\\n\\nIf you have a business, look for these three before we meet.
F a letter came || Name; From whom; What's the date on it; By when do they want an answer; A picture of every page
P a return in eleven minutes || He had everything in one folder, with names on it. Eleven minutes, and one question. How long does yours take?
B New clients || Called; We met; Has the list; Papers are here; Works with us; Not now`,
  'medical-dental': `
E quiet for 180 days || Ten minutes in the chair || Hi {first},\\n\\nA small filling is ten minutes. The same tooth a year later isn't.\\n\\nWe have Tuesday and Thursday free this week.
F a new family || Name; How many of you; Ages of the children; Which insurance; Best day for all together
P the smallest patient today was four || He counted his teeth out loud with the doctor, and got to nineteen. How many do you have?
B Crowns || Prepared; At the lab; Back here; Day is set; It's in; Once more`,
  'salon-spa': `
E quiet for 60 days || Before the busy weeks || Hi {first},\\n\\nThe two weeks before a holiday everybody comes at once.\\n\\nBring it this week, and it's ready long before that.
F bring something in || Name; Phone; What is it; Wash, cut or color; By when do you need it; A picture
P one inch || She asked for one inch, and she got one inch. That's harder than it sounds. How much would you take off?
B Waiting for one from abroad || Asked the maker; Ordered; On the way; Here; Fitted; Sent back`,
  gym: `
E quiet for 30 days || You don't have to start over || Hi {first},\\n\\nThree weeks away is nothing. The first time back is the short one, twenty minutes, and nobody counts.\\n\\nTuesday at eight?
F one hour with a coach || Name; Phone; What do you want from it; Did you train before; Which evening
P the oldest member is 71 || He does more push-ups than the coach, and he tells everybody. How many can you do?
B Machines || Works; Makes noise; Man was called; Part is ordered; Fixed; Goes out`,
  coaching: `
E quiet for 60 days || The meeting nobody needs || Hi {first},\\n\\nWhich meeting of the week would nobody miss? Leave it out once, and see who asks.\\n\\nWrite me what happened.
F an evening for my team || Name; Company; How many people; What should be different afterwards; Which week
P he wrote it on a napkin || "Don't answer after eight." Three weeks later the phone is quiet, and nothing burned down. What would you write on yours?
B Evenings || They asked; What it's about; Price is out; Day is set; Was there; Booked again`,
  school: `
E all || What to do when he doesn't want to read || Hi {first},\\n\\nLet him read to somebody smaller, or to the dog. Five minutes, no corrections.\\n\\nThat's what the teachers here do at home.
F he stays home today || Name of the child; Class; Until when; Does he need the homework; Who writes this
P the bridge held 41 books || Second grade built it out of paper and tape. At 42 it fell, and everybody clapped. What did you build in second grade?
B Trips || Where to; Bus is ordered; Papers went out; All signed; We were there`,
  nonprofit: `
E quiet for 180 days || What came back || Hi {first},\\n\\nLast week an envelope lay in our box, with the same amount in it that somebody got from us two years ago.\\n\\nWe pass it on this Thursday. I thought you should know.
F somebody needs help || Your name; Do we know them; What do they need; By when; How do we do it quietly
P 38 boxes and one birthday cake || One of the drivers knew it was somebody's birthday on the route. Who would you bring one to?
B The big evening || Hall is held; Names are written; Asked; Said yes; Came; Thanked`,
  restaurant: `
E quiet for 60 days || The dish that came back || Hi {first},\\n\\nSo many asked for it that it's on the menu again, only in the evening, only this month.\\n\\nWrite how many you are, and there's a table.
F lunch for the office || Company; How many people; Which days; What don't they eat; Where to; Who pays the bill
P 212 plates before one || And one of them went back, because he wanted it hotter. He was right. What did you have for lunch?
B Waiters || Wrote us; Came to talk; Tried one evening; Works here; Not for us`,
  'event-venue': `
E quiet for 60 days || The evening nobody wanted || Hi {first},\\n\\nMonday. Nobody asks for it, and it costs less than any other night. The band is free, too.\\n\\nWant to see the dates?
F come and look || Name; What's the evening; About how many; Which day can you come; Day or evening
P the lights went out at 7:10 || For eleven minutes, and nobody left. Somebody started to sing. What went wrong at yours?
B Fix before the season || Seen; Somebody looked; Price is here; Ordered; Done`,
  'travel-agency': `
E quiet for 180 days || Two hours more to sleep || Hi {first},\\n\\nThe flight at six is cheaper. The one at nine costs forty dollars more, and everybody is a human being when you land.\\n\\nTell me when, and I show you both.
F a group || Name; How many people; Where to; Which days; One room or many; Who collects the money
P the suitcase went to Rome || They went to Miami. By the evening it was back, and the children thought it had more fun. What did you lose once?
B Passports || I looked at them; He has to renew; Form is out; Sent in; New one is here`,
  'auto-repair': `
E quiet for 180 days || What the noise means || Hi {first},\\n\\nSqueaking when you stop: soon. Grinding when you stop: today. Clicking when you turn: this month.\\n\\nWrite me which one, and I tell you what it costs before you come.
F a price for a repair || Name; Car and year; Miles; What did somebody else tell you; A picture
P the squirrel || It lived in the air filter, with nuts for the whole winter. The car ran better afterwards, the squirrel is fine. What did you find under your hood?
B Parts || Asked; Ordered; On the way; Here; Put in; Wrong one, goes back`,
  retail: `
E quiet for 90 days || What you bought last year || Hi {first},\\n\\nWe have it written down: what, which size, and for whom. So this year you don't have to guess.\\n\\nWrite "sizes", and I send you the list.
F it doesn't fit || Name; What did you buy; Which size; Which size do you need; Do you come in, or should we send it
P the last one in blue || Everybody wanted gray this year, and one person came in for blue. It was here. What are you looking for?
B New things || Seen; Ordered; On the way; Here; On the floor; Sells; Goes back`,
  'e-commerce': `
E quiet for 60 days || The one everybody orders twice || Hi {first},\\n\\nSix out of ten who take it come back for it. We didn't expect that, so there's more now.\\n\\nWant one? Write "yes".
F boxes for a company || Company; How many; Which one; Your name on the box; By when; Where to
P the box that came back with a note || "Wrong address, but it smelled so good that I looked you up." She ordered three. Where did you find us?
B Came back || He wrote; On the way back; Here; New one is out; Money is back; Closed`,
  'marketing-agency': `
E quiet for 60 days || Read your own sign || Hi {first},\\n\\nStand across the street from your store and read the sign out loud. If you need more than four seconds, so does everybody else.\\n\\nSend me a picture.
F change something || Name; Which piece; What should be different; Why; By when; A picture of what you mean
P the word we took out || There were nineteen words on the poster. We took one out every day, until it stopped being better. Six are left. How many are on yours?
B Ideas || Somebody said it; Written down; We drew it; He saw it; We make it; Later`,
  staffing: `
E quiet for 60 days || The one who comes back || Hi {first},\\n\\nLast month you had Luis for two days. He's free from Monday, and he asked about you.\\n\\nShould I hold him?
F I'm looking for work || Name; Phone; What did you do until now; Which days; How do you get there; From when
P he was ten minutes early for a year || We asked him how. "I live next to a rooster." Who's always the first at your place?
B Clients we want || Heard about them; I called; I was there; Tried one day; Every week; Not now`,
};
export const SECOND_KIND: Record<string, string> = {
  out: `
E quiet for 90 days || It doesn't fix itself || Hi {first},\\n\\nWe were at your place a while ago, and you said "later". Is it later now?\\n\\nWrite me a day, and I look at it on the way.
F somebody was here before || Name; Address; What did we do last time; What is it now; When are you home
P what we found behind it || Nobody had looked there in thirty years. A newspaper from 1994, and the whole problem. What's behind yours?
B Waits for something || For a part; For his yes; For the weather; For the other man; Goes on`,
  in: `
E quiet for 60 days || The hour nobody knows || Hi {first},\\n\\nTuesday at two it's quiet here. No waiting, and more time for you.\\n\\nShould I write you in?
F come with somebody || Name; How many are you; Which day; What for; Who sent you
P the first one today was here at 6:50 || We open at seven. He brought coffee for everybody. When do you like to come?
B Regulars || Came once; Came again; Every month; Brings others; Gone quiet`,
  shop: `
E quiet for 90 days || We wrote it down || Hi {first},\\n\\nWhat you bought, which one, and when. So you never have to remember it.\\n\\nNeed the same again? Write "same".
F take it back || Name; What is it; When did you buy it; What's wrong with it; Another one or the money
P somebody drove an hour for it || He had called four places. We had one, on the top shelf, with dust on it. What do you look for since a long time?
B New things || Seen; Ordered; On the way; Here; Sells; Goes back`,
  online: `
E quiet for 60 days || Six out of ten come back for it || Hi {first},\\n\\nWe looked who orders twice, and what. It's always the same one.\\n\\nWant to know which? Write "which".
F many at once || Name; Company; How many; Which one; By when; Where to
P a letter in the box || She sent the empty box back, with a thank you in it. It hangs over the table now. Which box do you keep?
B Returns || He wrote; On the way; Here; New one is out; Closed`,
  order: `
E quiet for 180 days || Bring the old one || Hi {first},\\n\\nYou don't have to know what it's called or how big it is. Bring the old one, or a picture of it.\\n\\nWe take it from there.
F change my order || Name; Which one; What should be different; By when do you need it now; A picture
P the one we made twice || The first one was good. We didn't like it, so we made it once more, and that one he got. Would you have noticed?
B In the workshop || Came in; Waits for material; Somebody's on it; Looked over; Ready; Picked up`,
  cases: `
E quiet for 180 days || The drawer || Hi {first},\\n\\nEverybody has a drawer with an envelope that nobody opened. Take it out tonight and send me a picture.\\n\\nMost of the time it's nothing. Sometimes it has a date on it.
F a question || Name; Phone; What is it about; Did somebody help you with it before; Best hour to call
P she had kept every envelope || Eleven years, in order, with a rubber band. It took us twenty minutes. Where are yours?
B First talks || Asked; Hour is set; We talked; Thinks about it; Yes; Not for us`,
  rent: `
E quiet for 180 days || What people forget to ask || Hi {first},\\n\\nDoes it fit through the door? Who carries it up? When does it have to be back?\\n\\nWrite me the day, and I ask you the rest.
F one day longer || Name; What do you have from us; Until when do you need it; Can we pick it up; Phone
P it went to four places in one week || And came back with a thank you note in the box. Where should it go next?
B What gets fixed || Came back broken; Somebody looks; Part is ordered; Fixed; Goes out again; Thrown out`,
  class: `
E quiet for 60 days || The first evening is the hardest || Hi {first},\\n\\nNobody knows where to sit, and everybody thinks the others can do it already. They can't.\\n\\nCome once, and look.
F I can't come || Name; Which group; Which day; Do you want to make it up; Which other day is good
P the one who said "I can't" || That was in the first week. On the last evening he showed the others. What did you think you can't do?
B Teachers || Asked; We talked; Tried one hour; Has a group; Not now`,
  events: `
E quiet for 180 days || One thing people remember || Hi {first},\\n\\nNot the flowers and not the chairs. They remember who said hello at the door.\\n\\nWhen is yours? We take care of everything else.
F change something for my evening || Name; Which day; What should be different; How many are you now; Who should we call
P eleven minutes before the first guest || Something was missing. Nobody ever found out what. What's the thing you're afraid of?
B What we need for Sunday || Asked; Ordered; On the van; There; Back; Broken`,
  broker: `
E quiet for 60 days || The one nobody looks at || Hi {first},\\n\\nThere's one that has been here for five weeks, because the picture is bad. In real life it's the best of them.\\n\\nWant to see it?
F I have something to offer || Name; What is it; Since when do you have it; What do you want for it; Pictures
P he took the first one || He saw nine more afterwards, to be sure. Then he took the first one. How many do you look at?
B Who looks || Wrote me; I know what he wants; Saw one; Has a favorite; Took it; Gave up`,
  shifts: `
E quiet for 60 days || The same face || Hi {first},\\n\\nYou don't have to explain it again to somebody new every week. Tell us who was good, and he comes back.\\n\\nWho was it last time?
F somebody was good || Company; Name of the one who came; What was good; Should he come again; Which days
P he knew every name by the second day || Twenty two people on that floor. How long did it take you?
B Clients || Asked; We talked; Tried one day; Comes back; Every week; Stopped`,
  rides: `
E quiet for 60 days || Ten minutes || Hi {first},\\n\\nThat's how much earlier we stand there, every time. So you never call to ask where he is.\\n\\nWhen's the next one?
F every week the same || Name; From where; To where; Which days; At what hour; How many people
P three airports before breakfast || He was home at 8:15, and his coffee was still warm. Where do you have to be tomorrow?
B Cars || On the road; Has to be washed; Inspection; In the garage; Back again`,
};
