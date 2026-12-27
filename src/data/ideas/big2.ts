/** The other half of big1.ts, and what a business has on top when it's a big one: stores, wholesale, a factory. */
export const BIG2: Record<string, string> = {
  gym: `
A He pays and doesn't come || 20 days after "Last visit" || text: Hi {first}, you pay and you don't come. Should I put it on hold for a month, or is there an hour that fits better? ; wait until he answers, 3 days ; if no answer [ make a task: The coach calls {first} ] || quit, quiet, stop, cancel, leave
A A place in the full class || somebody cancels a class || ask several: Hi {first}, a place just got free tonight at 8. Do you take it? ; wait 1 hour ; if nobody took it [ make a task: Fill the place for tonight ] || full, waiting, class, places
A Card on file is old || a payment doesn't go through || text: Hi {first}, your card didn't work this month. Two taps and it's fixed: {pay} ; wait 3 days ; if it isn't paid [ tell the team: {first} still has to pay when he comes in ] || payment, card, month, pay
A Fifty visits || [tag.added 50 visits] The tag "50 visits" is put on || text: Hi {first}, fifty times! The next protein shake is on us. ; tell the team: {first} gets a shake || loyal, regular, thank you
A The coach can't come || somebody writes "can't make it" || tell the team: Who takes the 7 PM class? ; wait 1 hour ; if nobody took it [ make a task: Tell the 7 PM class that it moves to 8 ] || coach, sick, class, cancel
A A machine needs service || 7 days before "Next service" || make a task: Service for {name}, put a sign on it ; tell the team: One machine is out on Monday || machine, broken, service
L Lockers || Number; Whose: customer; Until: date; Key is here: yes or no || 12 | | 40 | yes; 18 | | -3 | no; 27 | | 12 | yes; 31 | | 90 | yes || locker, key
L Goals of the members || Member: customer; Wants; Until: date; Coach: Ari, Dovid, Lou || | Run three miles | 60 | Ari; | Lift his own weight | 90 | Lou; | Sleep better | 30 | Dovid; | No more back pain | 45 | Ari || goal, coach, results
T quiet for 30 days || Hi {first}, your shoes miss us. Tuesday at 8 there's room, should I hold you a place? || quiet
T all || Hi {first}, the showers are fixed and the new bikes are here. Come and try one this week. || new
E all || Fifteen minutes is enough || Hi {first},\\n\\nMost people quit because they think it has to be an hour. It doesn't.\\n\\nThree times a week, fifteen minutes. We show you which ones.
R Who didn't come for two weeks?
R Which classes are full?
F try a week || Name; Phone; What do you want to change; Mornings or evenings; Did you train before
P the 6 AM class || Seven people, and the coffee afterwards takes longer than the class. Could you get up for it?
B Challenge, 30 days || Signed up; First week; Second week; Third week; Finished; Dropped out
Y Trains best || Early, Noon, Evening
Y Old injuries || words`,
  coaching: `
A He said Tuesday || 1 day after "By" || text: Hi {first}, yesterday was the day for it. Done, or what stood in the way? ; wait until he answers, 1 day ; if no answer [ make a task: Bring it up with {first} ] || homework, do it, forget, between sessions
A The notes from today || an appointment is done || text: Hi {first}, one thing from today, in your own words: what do you do until Thursday? ; add a note: What he wants to do || notes, session, remember
A Two sessions left || a tag "two left" is added || tell the team: {name} has two sessions left ; text: Hi {first}, two more and we're through. What should still change by then? || renew, end, package, again
A Moved it three times || somebody cancels an appointment || if it's the third time [ make a task: Call {first}, no text. Something is going on ] else [ text: Hi {first}, no problem. Tuesday at 10 or Wednesday at 3? ] || cancel, moved, reschedule
A Asked about the price || somebody writes "how much" || text: Hi {first}, it depends on what has to change. Ten minutes on the phone, and you have a number. ; make a task: Call {first} today || price, leads, expensive
A His worker writes me || somebody new writes || if he works for a client [ tell the team: Somebody from the team of a client wrote ; make a task: Ask the client first ] || team, workers, private
L What they want to change || Client: customer; On the first day: words; Now; Measured by || | 70 hours a week | 52 | His calendar; | Nobody answers without him | Two do | Calls he takes; | Yells on Mondays | Twice a month | His manager; | No vacation in 4 years | Booked | A ticket || goal, result, change
L Said yes to a talk || Where; About; On: date; People: number; They pay: money || Builders' breakfast | Who runs it when you're out | 21 | 60 | 900; Office of 14 | Mondays | 12 | 14 | 1800; Evening in Monsey | Saying no | 35 | 40 | 600; Store owners | First worker | 50 | 25 | 750 || speak, workshop, evening
T quiet for 60 days || Hi {first}, two months ago you wanted your evenings back. Did it hold? || quiet, after
T all || Hi {first}, one question for this week: what did you do yesterday that somebody else could have done? || question
E all || The list nobody should have || Hi {first},\\n\\nWrite down everything you did on Monday. Now mark what only you can do.\\n\\nIt's usually three lines. The rest is where we start.
R Which client had no session this month?
R Which offer is out the longest?
F before we talk || Name; Your business; How many people; What takes your evenings; What did you try already
P 70 hours, now 52 || Same business, same people. He stopped answering one question: "Is this okay?" Which question do you answer all day?
B After the program || Finished; I asked after a month; Still holds; Slipped; Comes again; Sent somebody
Y What he wants to change || words
Y Best way to reach him || Call, Text, Email`,
  school: `
A The paper isn't signed || 3 days before "Needed by" || text: Hi {first}, the trip is Thursday and the paper isn't signed yet. One tap, right here. ; wait until he answers, 1 day ; if it isn't signed [ make a task: Call {first} about the paper ] || paper, signed, trip, permission, parents
A The bus runs late || [tag.added bus late] The tag "bus late" is put on || text: Hi {first}, the bus is 15 minutes late today. The driver is on his way. ; tell the office: Parents on that route know || bus, late, parents call
A Teacher is out tomorrow || somebody writes "can't come tomorrow" || tell the office: Who takes the class of {name} at 8? ; wait 2 hours ; if there's no teacher yet [ tell me: No teacher yet for tomorrow ] || teacher, substitute, sick, out
A Picked up late || [tag.added picked up late] The tag "picked up late" is put on || if it's the third time this month [ text: Hi {first}, after 4:15 there's nobody at the door. Should we set up the hour after school? ] || late, pick up, after school
A Two in one family || a new family signs up || if there's a brother in the school [ make a task: Same bus, one bill for {name} ; text: Hi {first}, welcome again! Both on one bill. ] || family, siblings, bill
A Report cards are out || a tag "report card" is added || text: Hi {first}, the report card is up. Want ten minutes with the teacher? Pick an hour here. ; wait until he answers, 4 days ; if no answer [ make a task: The teacher calls {first} ] || report card, teacher, meeting
L Allowed to pick up || Child; Who: customer; Is his; Until: date || Moshe, first grade | | Uncle | 200; Eli, kindergarten | | Neighbor | 14; Chaya, second grade | | Grandfather | 200; Dov, first grade | | Driver | 30 || pick up, who, safe
L Lost and found || What; Found where; On: date; Picked up: yes or no || Blue lunch box | Bus 2 | -1 | no; One glove, gray | Yard | -3 | no; Math book | Room 4 | -2 | yes; Rain coat, size 6 | Hall | -6 | no || lost, found, coat
T all || Hi {first}, it snows. We start at 10 tomorrow, the buses come two hours later. || snow, closed, late
T who owe me || Hi {first}, tuition for this month is still open. Two payments are fine too, just write "two". || tuition, owe
E all || What's happening in January || Hi {first},\\n\\nWe start again on Monday the 4th. Report cards come out on the 14th, and on the 20th there's no afternoon.\\n\\nPut it on the fridge, or just keep this.
R Who didn't pay tuition?
R Which class has free places?
F the trip on Thursday || Name of the child; Class; May he go; Who picks him up; Something we should know
P room 4 grew beans || Twelve cups, twelve beans, and one that didn't want to. It has its own name now. What did you grow in first grade?
B Teachers we look for || Wrote us; We talked; Taught one hour; Papers are here; Starts; Not now
Y Bus stop || words
Y May be in pictures || yes/no`,
  nonprofit: `
A Same man every winter || every December 1 || text: Hi {first}, last winter you helped us fill 40 boxes. Are you with us again? ; wait until he answers, 7 days ; if no answer [ make a task: Call {first} ] || december, donors, again, last year
A Nobody took the route || 1 day before "Day" || ask several: Hi {first}, one route is open tomorrow at 5. Do you take it? ; wait 3 hours ; if nobody took it [ make a task: Find a driver for tomorrow ] || driver, route, volunteer, nobody
A The letter for his taxes || an invoice is paid || email: Hi {first}, thank you for {amount}. Here's the letter for your taxes. ; add a note: Letter went out || letter, tax, receipt, january
A Promised, and forgot || 14 days after "By" || text: Hi {first}, a small reminder about what you promised. Card, check or in parts, however it's easy. ; wait until he answers, 7 days ; if no answer [ make a task: The one who knows {first} calls ] || pledge, promised, late, forgot
A The first time he helped || a visit is done || wait 1 day ; text: Hi {first}, the family on Maple said thank you. Do you want the same route next week? || volunteer, thank, come back
A The storage room gets empty || [list.changed Storage room] Something in the storage room changes || if it's almost empty [ tell the office: Something in the storage room is almost gone ; make a task: Order what's missing ] || storage, run out, food, boxes
L Who knows whom || Donor: customer; Who can call; Gave last: money; Says no to || | Wolf | 1800 | Dinners; | Mendel | 5000 | Texts; | The baker | 360 | Nothing; | Yossi | 750 | Calls at work || donor, knows, call
L Things we lend || Thing; Who has it: customer; Since: date; Back: yes or no || Folding tables, 6 | | -3 | no; Car seat | | -20 | no; Heater | | -8 | yes; Crib | | -45 | no || lend, borrow, back
T all || Hi {first}, 40 boxes go out on Thursday, and we miss two drivers. One hour. Are you in? || drivers, help
T quiet for 180 days || Hi {first}, one family you helped in the spring is on its own again. I thought you'd want to know. || donors, quiet
E all || What $180 did last month || Hi {first},\\n\\nOne box, every week, for one house. Milk, bread, and something for the children.\\n\\nThat's what a month costs. Thank you to everybody who carried one.
R Which pledge didn't come in?
R Who gave last year and not this year?
F I want to help || Name; Phone; Which days; Do you drive; How many hours; Who sent you
P 5:10 in the morning || Three cars, forty boxes, and somebody brought coffee. By seven everything was at the doors. One place is free next Thursday.
B Asked for something big || We looked them up; Somebody knows him; We met; He thinks about it; Said yes; Said no
Y Wants to stay unnamed || yes/no
Y Who knows him || words`,
  restaurant: `
A The number is final || 5 days before "Day" || text: Hi {first}, how many are you now? By Tuesday I need the last number for the kitchen. ; wait until he answers, 1 day ; if no answer [ make a task: Call {first} for the number ] || number, how many, party, last minute
A The office that orders on Mondays || every Monday at 10:30 AM || if there's no order yet [ text: Hi {first}, lunch like last Monday? Write "same" and it's there at 12:30. ] || office, lunch, orders, regular
A The allergy goes to the kitchen || somebody writes "allergic" || tell the team: {first} wrote about an allergy, read it before you start ; text: Thank you, {first}. The kitchen knows. || allergy, kitchen, mistake
A Waiter can't come || somebody writes "can't come" || ask several: Hi {first}, tonight from 5 to 11 somebody is missing. Can you come? ; wait 1 hour ; if nobody took it [ make a task: Who works tonight? ] || waiter, staff, short, tonight
A Table for ten, no deposit || an appointment is booked || if it's a big table [ send an invoice ; text: Hi {first}, it's yours as soon as the deposit is in. ] || deposit, no show, big table
A Somebody sent it back || a bad review comes in || tell the team: Read this before tonight ; text: Hi {first}, that shouldn't happen here. The next lunch is on me. Can I call you? || complain, review, cold, sent back
L Out today || Dish; Back on: date; Instead; Waiters know: yes or no || Lamb shank | 1 | Short ribs | yes; Fig salad | 2 | Beet salad | yes; Sea bass | 1 | Salmon | no; Onion soup | 0 | Vegetable | yes || out, menu, kitchen
L What broke || Thing; Who fixes it; Called: date; Works again: yes or no || Big mixer | Tony | -2 | no; Fridge 2, door | Cold Line | -5 | yes; Dishwasher | Tony | 0 | no; Light over table 9 | Us | -8 | yes || broke, fridge, repair
T all || Hi {first}, tomorrow it's short ribs, and there are 30. Should I put one away for you? || slow, special
T quiet for 60 days || Hi {first}, your table by the window misses you. Wednesday evening? || quiet
E all || Lunch for the office || Hi {first},\\n\\nTwelve people, two kinds of sandwiches, one salad, and it's there at 12:30.\\n\\nWrite how many you are, and I send you the price for a week.
R Which parties have no last number?
R Who is my best customer?
F a party || Name; Which day; How many people; Which room; What do you want to eat; Any allergies
P 11 hours in the oven || It went in at midnight and comes out at eleven. There are 30 portions, and yesterday they were gone by one. Which side goes with it?
B Lunch for offices || Asked; Tasted it; First week; Every week; Stopped
Y Likes to sit || words
Y Never || words`,
  'event-venue': `
A Two families want the same night || somebody asks for a date || if the date is held [ text: Hi {first}, that evening is held until Thursday. Should I write you down as the next one? ; make a task: Call the first one, is it yes or no? ] || date, same, held, double
A The band has no insurance paper || 14 days before "Insured until" || text: Hi {first}, without the insurance paper I can't let you in the door. Can you send it this week? ; make a task: Paper from {name} || insurance, band, paper, vendor
A Table plan is late || 7 days before "Needed by" || text: Hi {first}, the kitchen waits for the table plan. A picture of the paper is enough. ; wait until he answers, 2 days ; if no answer [ make a task: Call {first} for the plan ] || table plan, tables, late, waits
A The morning after || the day after "Day" || make a task: Walk through the hall, what broke, what stayed ; text: Hi {first}, what an evening. Two coats and a camera stayed here. Yours? || lost, broke, after, clean
A The rest of the money || 14 days before "Day" || send the invoice ; wait 5 days ; if it isn't paid [ tell me: The evening of {name} is in nine days and the rest is open ] || money, rest, deposit, balance
A A Sunday stands empty || 45 days before "Day" || if the evening isn't taken [ tell the team: One Sunday in six weeks is empty ; make a task: Call the three who wait for a date ] || empty, free, slow, sunday
L Who comes when || Evening; What: Flowers, Band, Pictures, Candy table; Comes at; Which door || Klein | Flowers | 2:00 | Back; Klein | Band | 5:30 | Side; Roth | Pictures | 4:15 | Front; Roth | Candy table | 3:00 | Back || band, flowers, vendors, when
L Broke this month || What; Which evening; Costs: money; Who pays: Them, Us, Insurance || Six glasses | Klein | 48 | Us; Mirror in the hall | Roth | 380 | Them; Chair, two legs | Office dinner | 95 | Us; Door handle | Garden evening | 40 | Us || broke, damage, pays
T all || Hi {first}, the new lights are in. Come by on Tuesday between 5 and 8 and see the hall in the evening. || look, new
T quiet for 60 days || Hi {first}, you looked at the hall in the fall. Is the date set, or should I hold one for you? || quiet
E all || What people forget at a hall || Hi {first},\\n\\nWho takes the presents home. Where the band parks. Who turns off the music.\\n\\nThere's a list. Write "list", and it's yours, also when you make it somewhere else.
R Which evenings are still open this month?
R Which contract is out the longest?
F ask for a date || Name; Which evening; How many guests; Which hall; Music; Did you look at it already
P 40 tables in 90 minutes || Empty at four. At half past five the candles were on. The last chair came in at 5:28. How many people is your next evening?
B The evening itself || Everybody is told; Tables stand; Band is in; Dinner is out; Cleaned; Counted
Y Who decides || words
Y Color of the evening || words`,
  'travel-agency': `
A The passport isn't good enough || 180 days before "Passport until" || text: Hi {first}, your passport ends within half a year of the trip. Some places don't let you in. Should I send you the form? ; make a task: Passport of {first} || passport, expired, border, forgot
A They land at 6 in the morning || 1 day before "Leaves" || text: Hi {first}, tomorrow you land at 6 and the room is free at 3. The driver takes you to the lounge first. ; make a task: Tell the driver the flight || driver, land, airport, wait
A Free until Friday || 3 days before "Cancel free until" || tell the office: {name} can still get out for free until Friday ; text: Hi {first}, until Friday you can still cancel for free. After that it's yours. All good? || cancel, hotel, free, money
A One name is missing || a deal moves to "Names come in" || wait 3 days ; if a name is missing [ text: Hi {first}, for the tickets I need every name the way it stands in the passport. A picture is best. ] || names, tickets, group, spelled
A The airline still owes us || 30 days after "Since" || make a task: Write the airline again about {name} ; tell me: The money for {name} is out for a month || refund, airline, owes, credit
A The day they come home || the day of "Back" || wait 1 day ; text: Hi {first}, welcome home! What was the best hour? ; if he writes "thank" [ ask for a review ] || review, back, thank
L What they like || Family: customer; Sits; Floor; Always wants || | Aisle | Low | Two rooms with a door between; | Window | High | Breakfast early; | Front | Any | A kitchen; | Aisle | Low | Quiet side || likes, remember, room
L Who to call there || Place; Who; For; Answers: Day, Night, Always || Rome | Paolo | Driver, up to 8 | Always; Miami | Dina | Houses by the water | Day; London | Mr. Hart | Rooms for groups | Day; Vienna | Anna | Kitchen in the hotel | Night || driver, abroad, contact
T all || Hi {first}, winter vacation is three weeks away, and the houses go one by one. Do you have a place already? || vacation, winter
T quiet for 180 days || Hi {first}, same week as last year? I can still get the house with the porch. || quiet, last year
E all || The five minutes before you leave || Hi {first},\\n\\nTake a picture of every passport. Write the hotel's number on paper. Turn off the water.\\n\\nAnd save my number. I'm awake when you land.
R Which trips aren't paid yet?
R Which trips leave this month?
F where to || Who goes, how many; Where to; Which week; Flight too, or only a place; About how much; What was good last time
P row 14, all six of them || Six seats together on a full plane. It took eleven tries, and at 1 AM they were there. Who sits next to you when you fly?
B It went wrong || They called; I'm on it; Other flight; They know; They're home; Money comes back
Y Seat || Aisle, Window, Doesn't matter
Y Card of the airline || words`,
  'auto-repair': `
A He said "next time" || 60 days after "Seen on" || text: Hi {first}, last time we saw your back brakes, about two months to go. That's now. Tuesday? ; wait until he answers, 5 days ; if no answer [ make a task: Call {first}, brakes ] || brakes, later, next time, said no
A Your car stands here three days || 3 days after "Dropped off" || tell the team: The car of {name} is here three days, what does he know? ; text: Hi {first}, we wait for one part. It's here tomorrow before noon. || waits, calls, asks, where, ready
A The loaner isn't back || 1 day after "Back by" || text: Hi {first}, your car is ready and we need the gray one back. When are you here? ; make a task: Call {first}, loaner || loaner, back, car
A The sticker ends this month || 20 days before "Sticker until" || text: Hi {first}, your inspection sticker ends in three weeks. Twenty minutes, bring it in the morning. ; wait until he answers, 5 days ; if no answer [ text: Hi {first}, two weeks left. Thursday at 8? ] || sticker, inspection, state
A Yes or no, before it goes up || an estimate goes out || wait until he answers, 2 hours ; if no answer [ text: Hi {first}, the car stands on the lift and I need a yes or a no. Here's the picture. ; make a task: Call {first} now ] || yes, approve, wait, lift, price
A The fleet of the baker || the first of every month || if a van has over 5,000 miles since the last time [ text: Hi {first}, van 3 is due for oil. Leave it with us overnight. ] || fleet, vans, company
L Where the keys hang || Car; Hook: number; Whose: customer; Can be moved: yes or no || Gray minivan | 4 | | yes; White van | 7 | | no; Black sedan | 9 | | yes; Red pickup | 12 | | yes || key, keys, where
L Came back again || Car; For what; First time: date; Who worked on it: Luis, Ari, Sam || Gray minivan | Noise in the front | -14 | Luis; Blue sedan | Light is on again | -30 | Ari; White van | Drips oil | -6 | Sam; Black SUV | Pulls to the left | -21 | Luis || again, back, noise
T quiet for 180 days || Hi {first}, half a year since your oil. What do the miles say? || quiet, oil
T all || Hi {first}, it goes under 20 tonight. If your car starts slowly in the morning, that's the battery. We test it for free. || cold, battery
E all || The light in the dashboard || Hi {first},\\n\\nYellow means come this week. Red means stop now. Blinking means turn it off and call me.\\n\\nPut this in the glove box.
R Which cars wait for a part?
R Which repairs wait for a yes?
F bring it in || Name; Which car and year; What does it do; Since when; Can you leave it here; Do you need a loaner
P 241,000 miles || Same owner, first engine, and he never missed an oil change. We put in the third set of brakes today. What does yours say?
B Loaners || Free; Out; Comes back today; Has to be cleaned; In repair
Y How many miles a year || number
Y Whose car it is || His, Company, Lease`,
  retail: `
A Ordered and never picked up || 7 days after "Came in" || text: Hi {first}, what you ordered is here for a week. Until Thursday I keep it, then it goes on the floor. ; wait until he answers, 3 days ; if no answer [ make a task: Call {first}, or put it out ] || picked up, order, shelf, waits
A Asked for it three times || [list.changed Asked for, not here] Something on "Asked for, not here" changes || if three people asked for it [ make a task: Order it, three people asked ; tell me: The third one asked for it this month ] || don't have, asked, order, size
A The day before he needs it || 3 days before "Needs it by" || if it isn't here [ make a task: Call the supplier, {name} needs it in three days ; text: Hi {first}, I'm on it. You hear from me today. ] || needs it, late, supplier, wedding
A Store credit nobody uses || 30 days before "Until" || text: Hi {first}, you still have store credit here, until the end of next month. Come in, the new things just came. || credit, money, forgot
A Schools order in July || every July 1 || text: Hi {first}, last year you ordered 60 white shirts. Same again? Then they're here before everybody else calls. || schools, big order, last year, summer
A Brought back twice || a tag "brought back" is added || if it's the second one of the same thing [ tell me: The second one came back this month, what's wrong with it? ; make a task: Write the supplier ] || returns, back, broken, quality
L Windows and tables || Where; What's on it; Since: date; Sells: A lot, Some, Nothing || Front window | Winter coats | -12 | A lot; Table by the door | White shirts | -20 | Some; Back wall | Rain boots | -34 | Nothing; Counter | Socks, 3 for 10 | -6 | A lot || window, display, sells
L Counted wrong || Thing; Should be: number; Are here: number; Counted: date || Boy's suit, 10 | 6 | 4 | -1; White shirt, 14 | 22 | 22 | -1; Patent shoes, 31 | 5 | 2 | -2; Winter coat, 8 | 3 | 3 | -2 || stock, count, missing, stolen
T all || Hi {first}, the new coats came in this morning, and there are only two of each size. Want me to put one away? || new, slow
T quiet for 90 days || Hi {first}, they grew, didn't they? Bring them in, we measure and write it down. || quiet
E all || The return line, without the line || Hi {first},\\n\\nBring it back within 30 days, with or without the paper. Your order stands here under your name.\\n\\nThat's it. No form.
R Which orders came in and weren't picked up?
R What do people ask for that we don't have?
F order it for me || Name; Phone; What; Size; Color; When do you need it
P two of each size || They came in at nine this morning, two of each size, and no more until the fall. Which color would you take?
B Schools || We wrote them; They asked for a price; Samples are there; Said yes; Measured; Delivered; Went elsewhere
Y Pays with || Card, Cash, Store account
Y Shops for || words`,
  'e-commerce': `
A It says delivered, and it isn't || somebody writes "didn't come" || text: Hi {first}, I see it says delivered on Monday. Look by the side door, and I write the carrier now. ; make a task: Ask the carrier about {first} ; wait 2 days ; if it isn't found [ make a task: Send {first} a new one ] || lost, delivered, carrier, where
A Ordered twice in one hour || an order comes in || if there's a second one from the same person [ text: Hi {first}, two orders in one hour. Did you want both? ; make a task: Hold the second box ] || double, twice, mistake
A Almost gone || [list.changed On the shelf] Something on the shelf changes || if it's almost gone [ tell the office: One thing on the shelf is almost gone ; make a task: Order it, and take it off the front page ] || stock, sold out, run out
A The store that stopped || a store didn't order for 45 days || make a task: Call {first}, no order for six weeks ; text: Hi {first}, are the shelves still full? I can send the usual on Monday. || wholesale, stores, stopped, quiet
A Broken on the way || somebody sends a picture || text: Oh no, {first}. A new one goes out today, keep the old one. ; make a task: New box for {first} ; make a task: Money back from the carrier || broken, carrier, refund
A Big box, small price || an order comes in || if it's over $250 [ tell me: {first} ordered for more than $250 ; add a note: Put in a card by hand ] || big, thank, card
L Where the boxes come from || Thing; From; Days it takes: number; Last price: money || Boxes, small | Tristate Boxes | 6 | 0.42; Lavender oil | A farm in Vermont | 14 | 31; Labels | Print on 59 | 4 | 0.08; Ribbon | Hudson Trim | 9 | 0.11 || supplier, boxes, price
L Said they'd come back || Who: customer; What was wrong; We gave; Ordered again: yes or no || | Came late | Free shipping | yes; | Leaked | New one | yes; | Wrong scent | Kept both | no; | Box was open | Money back | no || complain, again, returns
T quiet for 60 days || Hi {first}, it must be empty by now. Same again? Write "yes", and it goes out today. || quiet, again
T all || Hi {first}, orders until Tuesday noon still make it before the weekend. || deadline, ship
E all || What's in it, and what isn't || Hi {first},\\n\\nFour things, and you can say all of them out loud.\\n\\nThis month the lavender comes from a farm that had too much. That's why it's cheaper.
R Which orders didn't arrive yet?
R What sells the most this month?
F something's wrong with my order || Name; Order number; What happened; A picture; New one or money back
P 312 boxes, one table || That's how the kitchen looked on Tuesday night. By Wednesday noon the floor was back. What did you order last that made you happy?
B New products || An idea; First batch; Friends tried it; Label is done; On the shelf; Dropped
Y Came from || words
Y Favorite || words`,
  'marketing-agency': `
A With the client for five days || 5 days after "With them since" || text: Hi {first}, the poster waits for your yes. If it doesn't go today, it isn't up on Sunday. ; wait until he answers, 1 day ; if no answer [ make a task: Call {first}, yes or no ] || approve, waits, client, yes
A The third round || a client asks for another change || if it's more than two rounds [ tell me: {name} is on round three ; text: Hi {first}, sure. That one is over the two in the price, about an hour. Go ahead? ] || changes, rounds, free, hours
A His ad money runs out || 3 days before "Lasts until" || text: Hi {first}, your ads run until Thursday. Should they go on? ; wait until he answers, 1 day ; if no answer [ make a task: Call {first} about the ads ] || ads, money, budget, stop
A Hours are used up || [list.changed Months] Something on "Months" changes || if all hours are used [ tell the team: No more hours for {name} this month ; make a task: Talk to {first} about the next plan ] || hours, over, plan, price
A The report nobody asked for || the first of every month || email: Hi {first}, three numbers for last month: how many saw it, how many called, and what one call cost. ; make a task: Look over the numbers of {name} || report, results, numbers, client asks
A It goes to the printer || a deal moves to "Approved" || make a task: Read it once more, out loud ; make a task: Send it to the printer ; text: Hi {first}, it's at the printer. You have it on Tuesday. || printer, mistake, spelling
L Logins of the clients || Client: customer; For what; Whose name; Works: yes or no || | Website | Ours | yes; | Google page | His | yes; | Instagram | His nephew's | no; | Ads | Ours | yes || login, password, access
L Ideas we didn't use || Idea; For whom: customer; Why not; Try again: date || Truck with a bow on it | | Too expensive | 90; "Ask Moshe" | | Moshe said no | 60; One word on a wall | | Too early | 30; Letters from children | | No time | 120 || idea, ideas, creative
T quiet for 60 days || Hi {first}, I walked past your store. The sign in the window is from the summer. Should I send you two ideas? || quiet
T all || Hi {first}, for a campaign in January we start now. What do you want to sell more of? || january, plan
E all || One question before you spend a dollar || Hi {first},\\n\\nWho's the last person who bought from you, and why did he pick you?\\n\\nWrite me his words. That's usually the ad.
R Which pieces wait for a yes?
R Which client used the most hours?
F a new project || Name; Business; What do you want to sell more of; Who buys it; When does it have to be out; Something you like
P round one, round two, round nine || The first one was red. The ninth one is red again. We keep them all on one wall now. Which one would you have taken?
B Printing || File is ready; Read out loud; At the printer; We saw one; Picked up; Printed again
Y Who says yes || words
Y Never use || words`,
  staffing: `
A Two are missing at 6 AM || somebody writes "can't come" || ask several: Hi {first}, tomorrow at six in Monsey, eight hours. Do you take it? ; wait 30 minutes ; if nobody took it [ make a task: Call three more for tomorrow at six ] || missing, short, no show, morning, somebody
A First day, first hour || the day of "Works on" || text: Hi {first}, are you there? Ask for Yossi at gate 2. ; wait until he answers, 1 hour ; if no answer [ make a task: Call {first} and the client ] || first day, late, there
A The client can't say who was good || a deal moves to "Filled" || wait 5 days ; text: Hi {first}, who of the four should come back on Monday? ; add a note: Wants him again || good, again, ask, client
A Hours aren't signed || every Monday at 10 AM || text: Hi {first}, the hours of last week need your signature. One tap, and everybody gets paid on time. ; wait until he answers, 5 hours ; if no answer [ make a task: Call {first}, hours ] || hours, signed, timesheet, payroll
A Card runs out || 30 days before "Ends" || text: Hi {first}, your forklift card ends in a month. Without it I can't send you. Should I sign you up for Sunday? ; make a task: Card of {first} || card, license, forklift, expired
A Worked 38 hours by Thursday || [list.changed Timesheets] Something on "Timesheets" changes || if it's over 38 hours [ tell the office: {name} is at 38 hours, who takes Friday morning? ] || overtime, hours, money
L Who gets along where || Client: customer; Worker; Said; Send again: yes or no || | Luis | Fast, on time | yes; | Shia | Left early twice | no; | Marco | Knows the machines | yes; | Dovid | Needs the first hour | yes || worker, client, again
L Rides || Van; Drives; Picks up at; Seats: number; Taken: number || Van 1 | Luis | Main Street, 5:15 | 7 | 6; Van 2 | Marco | Route 59, 5:20 | 7 | 7; Lou's car | Lou | Maple, 5:30 | 4 | 2; Van 3 | Dovid | Spring Valley, 5:10 | 12 | 8 || ride, car, get there
T all || Hi {first}, next week we need 11 people in the warehouse, Monday to Thursday. Are you free? || busy, need
T quiet for 60 days || Hi {first}, are you working, or are you free? I have something five minutes from you. || quiet
E all || Your week, before it starts || Hi {first},\\n\\nTell us by Thursday noon how many you need on Monday, and you get the same people as last time.\\n\\nAfter that you get good people, too. Just not always the same.
R Which orders still miss people?
R Which hours are not signed?
F I need people || Company; How many; For what; Which days; From when until when; What do they need to know
P 5:15 on Main Street || Two vans, thirteen people, one box of coffee. By six they were all on the floor. Who's missing in your place on Monday?
B Papers of a new worker || Sent the form; We talked; Papers are here; Checked; Ready to work; Didn't fit
Y Has a car || yes/no
Y Speaks || words`,
};

/** On top of his trade, when he's a big one. `stores`: more than one place. `wholesale`: he sells to stores. `makes`: a factory. `jobs`: many sites at once. */
export const MORE: Record<string, string> = {
  stores: `
A Out in one store, twelve in the other || [list.changed Between the stores] Something between the stores changes || if one store is out of it [ tell the team: Send two over from the store that has them ; make a task: Bring them over with the noon van ] || out, store, dress, other store
A The register was short || every evening at 9 PM || if a store is off by more than $20 [ tell me: One store is short tonight ; make a task: Ask the one who closed ] || register, short, cash, store
A Who opened late || every morning at 10 AM || if a store has no sale yet [ tell me: One store has no sale yet, is it open? ] || open, late, manager, store
R Which store sold the least this month?
R Which store runs out the most?`,
  wholesale: `
A He always orders on Monday || every Tuesday at 9 AM || if there's no order from him since Monday [ text: Hi {first}, no order this week? The truck to you leaves tomorrow. Write "same", and it's on it. ; make a task: Call {first} before the truck leaves ] || order, monday, regular, forgot, stopped
A The truck leaves at six || every evening at 4 PM || tell the team: What isn't packed by six doesn't go tomorrow ; wait 2 hours ; if an order isn't packed [ text: Hi {first}, one case comes on Thursday, the rest is on the truck. ] || truck, packed, short, late
A Over his limit || an order comes in || if he still owes from before [ tell me: {first} ordered again and still owes from two months ago ; make a task: Call {first} before it's packed ] || credit, limit, owes, pays late
A The price went up || a tag "new price" is added || email: Hi {first}, from the first of the month eggs are 6% more. Orders until Thursday go at the old price. || price, supplier, more expensive
L Short on the last truck || Store: customer; What; Cases: number; Goes out: date || | Tuna, 48 | 2 | 1; | Paper plates | 6 | 1; | Oil, 5 gallons | 1 | 3; | Napkins | 4 | 1 || short, missing, case, truck
T quiet for 14 days || Hi {first}, two weeks without an order. Did somebody forget, or did I do something? || stopped, quiet
R Which customers stopped ordering?
R Who's over 60 days?`,
  makes: `
A The machine stands || a tag "machine stopped" is added || tell the team: Machine down, who's on it? ; wait 1 hour ; if it isn't running yet [ tell me: It still stands ; make a task: Which orders come late now? ] || machine, down, stopped, late
A Material for Thursday || 3 days before "Comes" || make a task: Call and ask if it's on the truck ; wait 1 day ; if it's late [ tell the team: Change the order of the week ] || material, supplier, late
A Ready before he asks || 2 days before an appointment || if the order is ready [ text: Hi {first}, your order is ready two days early. Should we send it or do you come? ] || ready, asks, order, when
R Which orders are late?
R Which order made the least?`,
};
