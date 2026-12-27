/**
 * For a business that's no big trade: a knife sharpener, a wig box maker, whatever he said. It comes out of his own page (made/pack.ts): {thing} and {two} what he sells, {one} and {many} what his list counts, {date} its day,
 * {to1} {text1} {to2} {text2} where a thing goes and what the customer reads then, {waits} where a price waits, {mess} what always comes at a bad moment. The kind of business only says how it goes there. Same lines as big1.ts.
 */
import type { KindName } from '@/data/industries/made/kinds';

/** For everybody, when nothing of his trade says more: a code, and one page of numbers. */
export const EVERY = `
C MONDAY || 10% || Mondays
C FRIEND || $25 || whoever brings a friend
C SECOND || 15% || the second one
C AGAIN || $20 || whoever wasn't here for a year
C EARLY || 5% || whoever pays the same day
C TWOTOGETHER || 12% || two at once
D Monday morning || late bills, tasks, appointments, calls
D Only the money || money, late bills, estimates
D Who does how much || team, deals won, appointments
D Where they come from || where they come from, new customers, calls
D What stands still || deals, late bills, messages that wait
D For the office || calls, appointments, messages that wait, reviews
R Who owes me the longest?
R What sells the most?
R Who's waiting for an answer?
R Who on my team did the most?
R Who didn't hear from us in two months?
R How much came in this month?
R Where do my customers come from?
R Who is my best customer?
R What's stuck on the board?`;

/** Everybody with a list of his own has these: they're made of nothing but his own words. */
export const OWN = `
A They hear it: {to1} || [list.changed {to1}] {An} stands at "{to1}" || text: {text1} || where, tell, ask, call, when
A They hear it: {to2} || [list.changed {to2}] {An} stands at "{to2}" || text: {text2} ; wait until he answers, 1 day ; if no answer [ make a task: Call {first} ] || ready, tell, forgot, waits
A Tomorrow is the day || 1 day before "{date}" || tell the team: Tomorrow is the day for {name} ; make a task: Is everything there for {name}? || late, forget, day, when, ready
A A day too late || 1 day after "{date}" || tell me: {name} should have been done yesterday ; text: Hi {first}, it takes a day longer. You hear from me tomorrow by noon. || late, behind, stuck, forgot, slow
R What's stuck on the board?`;

export const BY_KIND: Record<KindName, string> = {
  out: `
A Still thinking about the price || a deal moves to "{waits}" || wait until he answers, 3 days ; if no answer [ text: Hi {first}, about the {thing}: is it the price or the day? One word is enough. ; wait 4 days ; make a task: Call {first} once, then let it go ] || price, quote, answer, quiet, wait
A Nobody home || 1 day before an appointment || text: Hi {first}, tomorrow we come. Is somebody there to open? ; wait until he answers, 5 hours ; if no answer [ make a task: Call {first} before somebody drives ] || home, door, drive, wasted
A Two on one street || an appointment is booked || tell the team: {name} is on the list, who else is near there that day? || drive, far, gas, street
A He's happy, his neighbor isn't yet || an invoice is paid || wait 3 days ; text: Hi {first}, all good? If somebody on your street needs it, give him my number. || more work, neighbor, customers
A Friday at noon, what has no bill || every Friday at 11 AM || tell the office: These are done and nobody wrote the bill ; make a task: Write the bills before the weekend || bill, money, forget, owe
L Keys and codes || Whose: customer; What; Where it hangs; Back: yes or no || | Front door | Hook 3 | no; | Gate code 4417 | In the phone | yes; | Side door | Hook 7 | no; | Alarm, his birthday | On paper | yes || key, code, door
T quiet for 90 days || Hi {first}, this is {business}. We're near you on Tuesday. Is there something we should look at? || quiet, slow
T all || Hi {first}, next week two mornings are free. Should I hold one for you? || slow, empty
E all || Two mornings before it fills up || Hi {first},\\n\\nNext month everybody calls at once. This month there's room.\\n\\nWrite a day that's good for you, and you have it.
R Who owes us money?
R Who is my best customer?
F somebody wants a price || Name; Address; What is it; A picture; When is it good for you
P {thing}, done before lunch || In at eight, done before lunch, and the floor was cleaner than before. Which one waits at your place?
B {Two} || Asked; We looked; Price is out; Day is set; Done; Paid; Went elsewhere
Y Where to park || words
Y Comes back every || Month, Season, Year, Never`,
  in: `
A An hour got free || an appointment is cancelled || ask several: Hi {first}, tomorrow an hour got free. Do you want it? ; wait 1 hour ; if nobody took it [ make a task: Call the next one ] || cancel, empty, hour, free
A Didn't come the second time || [appointment.noshow] Somebody doesn't show up || if it's the second time [ make a task: Call {first}, next time with a deposit ] else [ text: Hi {first}, we had the hour ready for you. Thursday at the same time? ] || come, show up, forgot, empty
A Same day again || an appointment is done || wait 28 days ; text: Hi {first}, four weeks already. Same day, same hour? ; wait until he answers, 2 days ; if he says yes [ book an appointment ] || again, regular, back, forget
A Something wasn't good || somebody writes "not happy" || text: I'm sorry, {first}. Come in tomorrow and I look at it myself. ; tell me: {first} isn't happy ; make a task: See {first} tomorrow || complain, not good, angry
A Brought somebody along || a new customer || if somebody sent him [ text: Hi {first}, the next one is on us, because you sent somebody. ] || friends, sent, word of mouth
L Waiting for an hour || Who: customer; Which day; Mornings or evenings: Mornings, Evenings, Any; Can come in an hour: yes or no || | Sunday | Evenings | yes; | Monday | Mornings | no; | Any day | Any | yes; | Thursday | Evenings | no || wait, full, hour
T quiet for 60 days || Hi {first}, it's two months. Wednesday at 4 is free, should I write you in? || quiet
T all || Hi {first}, from next week we're open until 9 on Monday. Should I hold an hour for you? || evening, open
E all || Monday evenings || Hi {first},\\n\\nYou asked for evenings, so we open them: Monday until nine.\\n\\nWrite "Monday", and you have an hour.
R What's free tomorrow?
R Who is my best customer?
F the first time here || Name; Phone; What for; Which day; Who sent you
P Monday until nine || For everybody who can't leave work. Monday evening, coffee is on us. Which hour would you take?
B First timers || Asked; Has an hour; Was here; Comes again; Didn't come back
Y Likes to sit || By the window, In the back, Doesn't matter
Y Remember || words`,
  shop: `
A Put aside, and forgotten || 1 day after "{date}" || text: Hi {first}, what I put aside for you is still here. Until Thursday I keep it. ; wait until he answers, 2 days ; if no answer [ make a task: Put it back on the shelf ] || aside, picked up, forgot, hold
A It came in || a tag "came in" is added || text: Hi {first}, what you asked for came in this morning. Should I keep one behind the counter? ; wait until he answers, 1 day ; if no answer [ make a task: Call {first} ] || came in, ask, order, tell
A Asked for, and we don't have it || somebody asks for something || if it isn't here [ make a task: Third one who asks, order it ; text: Hi {first}, not here today. I write you the minute it comes. ] || don't have, asked, out
A The day it gets quiet || every Tuesday at 2 PM || tell the team: Look who's waiting for something that came in, and call three of them || slow, quiet, empty, tuesday
A Brought it back || a refund || wait 1 day ; text: Hi {first}, what was wrong with it? I want to know before the next one buys it. || return, back, broken, wrong
L Asked for, not here || Thing; How often: number; Last time: date; Ordered: yes or no || The big one | 4 | -1 | no; The same in blue | 2 | -3 | yes; Half the size | 3 | -2 | no; For a left hand | 1 | -8 | no || ask, don't have, order
T all || Hi {first}, new ones came in this morning. Want me to put one away for you? || new
T quiet for 90 days || Hi {first}, last time you took the {thing}. Do you need it again? || quiet, again
E all || What came in this week || Hi {first},\\n\\nThree new things, and one that's back after a long time.\\n\\nWrite what you need, and I tell you if it's here before you drive.
R Who bought the most?
R Where do my customers come from?
F look for something for me || Name; Phone; What; Which size or color; When do you need it
P the last three || It came on Sunday, and there are three left. Tell me your name, and one of them is yours until Thursday.
B Orders for somebody || Asked for it; Ordered; Came in; Was told; Picked up; Doesn't want it
Y Buys for || words
Y Size || words`,
  online: `
A Delivered, and it isn't there || somebody writes "didn't come" || text: Hi {first}, I look right now. You have an answer in ten minutes. ; make a task: Where's the box of {first}? ; wait 2 days ; make a task: If it isn't there, send a new one || lost, where, didn't come, carrier
A Left it in the cart || a cart is left behind || wait 3 hours ; text: Hi {first}, your {thing} is still in the cart. A question about it? || cart, forgot, didn't finish
A Broken when it came || somebody sends a picture || text: Oh no, {first}. A new one goes out today, keep the old one. ; make a task: New one for {first} || broken, refund, return
A Must be empty by now || an order is paid || wait 40 days ; text: Hi {first}, it must be empty by now. The same again? Write "yes". ; wait until he answers, 3 days ; if he says yes [ send an invoice ] || again, once, repeat, come back
A The first big one || an order comes in || if it's over $300 [ tell me: Somebody ordered for more than $300 ; make a task: Put a card in, written by hand ] || big, first, thank you
L Coming back || Who: customer; What; Why: Broken, Wrong one, Too late, Changed his mind; Is here: yes or no || | {Thing} | Broken | no; | {Two} | Wrong one | yes; | {Thing} | Too late | no; | {Two} | Changed his mind | yes || return, back, broken
T quiet for 60 days || Hi {first}, the same again? Write "yes", and it goes out today. || quiet, again
T all || Hi {first}, what's ordered until Tuesday noon still comes this week. || deadline, late
E all || Back again || Hi {first},\\n\\nLast time it was gone in four days. Now it's back, and I kept some for the ones who asked.\\n\\nWrite how many.
R Where do my customers come from?
R Who bought the most?
F something is wrong || Name; Order number; What happened; A picture; New one or money back
P {thing}, 200 boxes later || That's how the table looked at midnight. At noon it was empty. Which one was yours?
B Stores that sell us || Wrote them; Sample is there; First order; Orders again; Stopped
Y Found us through || words
Y Orders for || Himself, A present, A store`,
  order: `
A He wants to know when || 2 days before "{date}" || text: Hi {first}, two more days. Thursday it's ready, you don't have to call. || when, ready, calls, asks
A Waits for his yes || a deal moves to "{waits}" || wait until he answers, 2 days ; if no answer [ text: Hi {first}, I can start tomorrow if you say yes today. ; make a task: Call {first} ] || yes, approve, waits, picture, price
A Material isn't here || The day of "{date}" || if the material isn't here [ make a task: Call the supplier ; text: Hi {first}, one piece comes late. It's Tuesday, not Sunday. ] || material, supplier, late, order
A Ready, and nobody comes || [list.changed {to2}] {An} stands at "{to2}" || wait 7 days ; if it's still here [ text: Hi {first}, yours is ready for a week. Should somebody bring it over? ] || picked up, ready, shelf, waits
A He changed his mind || somebody writes "change" || text: Hi {first}, I stop right here. Send me what should be different, and you hear the price first. ; tell the team: Stop the one for {first} || change, again, mistake, wrong
L Broken again || What; What's wrong; Since: date; Runs: yes or no || The big one | Makes noise on the left | -2 | yes; The old one | Stops after an hour | -9 | no; By the window | Needs a new belt | -1 | no; In the back | Loses oil, a little | -14 | yes || machine, broken, service
T all || Hi {first}, for next month the days fill up now. Is there something you need by a date? || busy, date
T quiet for 180 days || Hi {first}, last year we made you the {thing}. Again this year? || quiet, last year
E all || When you should bring it || Hi {first},\\n\\nBefore a big day everybody comes in the same week. Bring it three weeks earlier, and nobody runs.\\n\\nWrite the date, and I tell you by when I need it.
R Who owes us money?
R Where do my customers come from?
F an order || Name; What; How many or how big; By when; A picture
P {thing}, from start to finish || It came in as an idea on a napkin. Eleven days later it stood on his table. What's on your napkin?
B Samples || Asked for one; We make it; He has it; Said yes; Said no
Y Needs it for || words
Y Last size || words`,
  cases: `
A Quiet from the other side || a deal stands still for 7 days || make a task: Write them again about {name} ; text: Hi {first}, no answer yet from them. I wrote again today. || quiet, waits, answer, slow
A One page is missing || 5 days before "{date}" || text: Hi {first}, one page is missing, a picture is enough. Without it I can't send it. ; wait until he answers, 1 day ; if no answer [ make a task: Call {first} for the page ] || paper, missing, page, send
A Any news? || somebody writes "any news" || text: Hi {first}, I look at yours today and write you by five. ; make a task: Tell {first} where it stands || news, calls, asks, where
A A year later || a deal is won || wait 365 days ; text: Hi {first}, a year since we finished. Did something change? || again, old, year
A The first ten minutes || an appointment is booked || text: Hi {first}, before we talk: one sentence, what should be different afterwards? ; add a note: What he wants || first talk, prepare, leads
L Dates nobody may miss || What; Client: customer; When: date; Is done: yes or no || Answer to the letter | | 3 | no; Hand in the form | | 6 | no; Call the office | | 1 | yes; Pay the fee | | 12 | no || date, deadline, forget
T quiet for 180 days || Hi {first}, half a year since we talked. Is everything the way it should be? || quiet
T who owe me || Hi {first}, the bill for the {thing} is still open. In two parts is fine too. || owe, money
E all || One thing changes in January || Hi {first},\\n\\nOne rule changes on January 1, and it's maybe about you.\\n\\nWrite "mine", and I tell you in two sentences.
R Who's waiting for an answer?
R Who owes us money?
F a new one || Name; Phone; What is it about; Is there a date; A picture of the paper
P one page was missing || Four months it lay there, because of one page. We found it in his glove box. What's been lying around at your place?
B Papers || Asked; Here; Read; Sent; Answer came; Closed
Y Reach him best || Call, Text, Email
Y Who else may ask || words`,
  rent: `
A Comes back tomorrow || 1 day before "{date}" || text: Hi {first}, tomorrow it comes back to us. Need it one day longer? Write "longer". ; wait until he answers, 1 day ; if he writes "longer" [ make a task: Is it free one more day? ] || back, return, longer, late
A It isn't back || 1 day after "{date}" || text: Hi {first}, it should be back since yesterday, and the next one waits. When do you bring it? ; make a task: Call {first} || late, back, next, missing
A Came back broken || a tag "broken" is added || make a task: Take a picture, and hold the deposit of {name} ; text: Hi {first}, something came back broken. Here's the picture, we talk before we keep anything. || broken, deposit, damage
A Two want the same one || an appointment is booked || if it's out that day [ text: Hi {first}, that one is out on the day. The bigger one is free, same price? ; tell the office: Two want the same one ] || double, same day, taken
A The deposit goes back || [list.changed {to2}] {An} stands at "{to2}" || wait 1 day ; make a task: Deposit back to {name} ; text: Hi {first}, everything was there. Your deposit is on its way. || deposit, money back, asks
L What has to be fixed || Thing; What's wrong; Since: date; Can go out: yes or no || {Thing} | One wheel | -3 | no; {Two} | A tear, small | -8 | yes; Cover | Zipper | -1 | no; Box 4 | Handle | -12 | yes || fix, broken, repair
T all || Hi {first}, for next month half is taken. Which day do you need? || busy
T quiet for 180 days || Hi {first}, last year you had the {thing} in this week. Again? || quiet, last year
E all || Hold your day with one word || Hi {first},\\n\\nYou don't have to decide today. Write the day, and I hold it until Thursday.\\n\\nThen you say yes or you don't.
R Who owes us money?
R Who is my best customer?
F is it free? || Name; What; From when; Until when; Do we bring it; Address
P back at noon, out at two || Cleaned, counted, and on the truck again. That's a normal Sunday. Which day do you need it?
B Deposits || Came in; It's out; It's back; Looked over; Went back; We kept a part
Y Truck or picks it up || We bring it, Picks it up
Y Last time it came back || words`,
  class: `
A Missed two times || [appointment.noshow] Somebody doesn't show up || if it's the second time [ make a task: The teacher calls {first} ] else [ text: Hi {first}, we missed you. Here's what we did, five minutes. ] || missed, come, quit, stop
A The group is full || a form || if the group is full [ text: Hi {first}, that one is full. Tuesday has two places, or I write you down as the first. ] || full, place, waiting
A The month isn't paid || an invoice is 5 days late || text: Hi {first}, this month is still open. One tap: {pay} ; wait 4 days ; if it isn't paid [ tell the office: {first} is in class and the month is open ] || pay, month, late, owe
A First time tomorrow || 1 day before an appointment || text: Hi {first}, tomorrow is the first time. Come ten minutes earlier, the door is on the side. || first, new, nervous
A Three lessons left || a tag "three left" is added || text: Hi {first}, three more and we're through. Should I hold the same hour for after that? || end, again, renew
L Who brings what || Who: customer; Brings; For which day: date; Has it: yes or no || | Ten chairs | 3 | no; | The speaker | 3 | yes; | Paint, four colors | 6 | no; | Cups | 3 | yes || bring, materials, list
T all || Hi {first}, no class on Monday. Tuesday at the same hour instead, are you coming? || moved, cancel
T quiet for 60 days || Hi {first}, your chair is still here. Want to come by this week? || quiet
E all || What we did this month || Hi {first},\\n\\nThey can do three things now that they couldn't in the first week.\\n\\nCome on the last evening and see it.
R What's free tomorrow?
R Who owes us money?
F one lesson to try || Name; How old; Which day; Did it before; Phone
P the last ten minutes || Nobody wanted to go home. That's the only grade we give. Which evening are you free?
B New ones || Asked; Came to try; Said yes; Is in a group; Not now
Y Learned before || words
Y Who picks up || words`,
  events: `
A The last number || 7 days before an appointment || text: Hi {first}, how many are you now? On Tuesday I order. ; wait until he answers, 1 day ; if no answer [ make a task: Call {first} for the number ] || number, how many, last minute
A Is the date still free? || somebody asks for a date || text: Hi {first}, I look right now. ; make a task: Hold the date for {first} until Thursday || date, free, held, same
A The rest is open || an invoice is 3 days late || text: Hi {first}, before the evening the rest should be in: {pay} ; wait 2 days ; if it isn't paid [ tell me: The evening of {name} isn't paid ] || pay, rest, deposit, owe
A The day after || an appointment is done || wait 1 day ; text: Hi {first}, what did your guests say? ; make a task: What came back, what's missing? || after, missing, thank, review
A A helper can't come || somebody writes "can't come" || ask several: Hi {first}, on Sunday somebody is missing, from five to eleven. Can you? ; wait 2 hours ; if nobody took it [ make a task: Who comes on Sunday? ] || helper, missing, short, staff
L What went wrong last time || Whose: customer; What; Next time; Is fixed: yes or no || | One table too few | Take 11 | yes; | No long cord | Two in the van | no; | Came at the back door | Ask first | yes; | Ice was gone at nine | Double | no || wrong, forget, last time
T all || Hi {first}, two evenings are free next month. Do you know somebody who needs one? || empty, slow
T quiet for 180 days || Hi {first}, a year since your evening. Is there something this year? || quiet, last year
E all || The list for the last week || Hi {first},\\n\\nSeven days before: the number. Three days before: who opens the door. The day itself: nothing, that's us.\\n\\nWrite "list", and you get it.
R What's free next week?
R Who owes us money?
F ask for a date || Name; Which day; Where; How many people; What do you have in mind
P set up in 70 minutes || At four there was nothing. At ten past five the lights went on. For whom should it be next?
B The evening || Asked; Date is held; Paid down; Number is final; Done; Went elsewhere
Y Where to unload || words
Y Color || words`,
  broker: `
A Showed three, heard nothing || a deal stands still for 5 days || text: Hi {first}, which one was the closest? One word, and I look in that direction. ; wait until he answers, 2 days ; if no answer [ make a task: Call {first} ] || quiet, answer, looking
A A new one came in || a tag "new one" is added || text: Hi {first}, one came in this morning that looks like yours. Do you want it before the others? || new, first, fits
A Held until Thursday || 1 day before "{date}" || text: Hi {first}, I hold it for you until tomorrow. Yes or no, both are fine. ; make a task: {name}, yes or no? || hold, wait, yes, decide
A Both sides said yes || a deal is won || text: Hi {first}, done! The paper is on its way to you. ; make a task: Paper for both ; send the invoice || close, paper, pay
A Didn't pay the fee || an invoice is 7 days late || text: Hi {first}, all is settled, only our part is open: {pay} ; wait 5 days ; if it isn't paid [ make a task: Call {first} about the fee ] || fee, pay, owe
L Who looks for what || Who: customer; Wants; Up to: money; Not before: date || | Close by, quiet | 2400 | 20; | The biggest one | 5200 | 45; | Whatever is cheap | 1100 | 5; | Two at once | 3800 | 60 || wants, looking, match
T quiet for 60 days || Hi {first}, are you still looking? Two new ones came in that could be yours. || quiet
T all || Hi {first}, right now a lot is moving. If you want one this month, write me what matters most. || busy
E all || Three questions before you decide || Hi {first},\\n\\nWhat must it have? What would be nice? What would make you say no?\\n\\nSend me the three answers, and I show you two, not twenty.
R Who's waiting for an answer?
R Where do my customers come from?
F what are you looking for || Name; What; Up to how much; By when; What did you see already
P eleven saw it, one took it || Eleven people stood in the door. The twelfth didn't sit down, he said yes standing. What are you looking for?
B Offers || Asked; Shown; Thinks about it; Offer; Both said yes; Fell through
Y Has to have || words
Y Never show him || words`,
  shifts: `
A Somebody is missing tomorrow || somebody writes "can't come" || ask several: Hi {first}, tomorrow at seven, eight hours. Do you take it? ; wait 30 minutes ; if nobody took it [ make a task: Call three more for tomorrow ] || missing, short, can't come, morning
A On the way? || 1 hour before an appointment || text: Hi {first}, are you on the way? ; wait until he answers, 20 minutes ; if no answer [ make a task: Call {first} and the client ] || late, there, first
A The hours of the week || every Thursday at 4 PM || text: Hi {first}, send me your hours, a picture is fine. ; wait until he answers, 1 day ; if no answer [ make a task: Call {first} for the hours ] || hours, sheet, pay
A The paper runs out || 30 days before "{date}" || text: Hi {first}, your paper ends in a month. Without it I can't send you. ; make a task: New paper for {first} || paper, license, card, expired
A Was he good? || a visit is done || wait 1 day ; text: Hi {first}, should the same one come again? Yes or no. ; add a note: Wants the same one || good, same, again, client
L Who can't work where || Who; Not at: customer; Why; Since: date || Luis | | Too far | -30; Shia | | Allergic to the cat | -12; Dora | | They asked for somebody else | -5; Marco | | His brother works there | -60 || not, where, why
T all || Hi {first}, next week three days are still open. Which ones do you want? || open, free
T quiet for 60 days || Hi {first}, a slow month? I keep the same people for you, just write when. || quiet
E all || Next week, in one look || Hi {first},\\n\\nTell us by Thursday noon how many you need on Monday, and the same people come.\\n\\nAfter that we find somebody, too. Just maybe somebody new.
R Who's waiting for an answer?
R Who is my best customer?
F I want to work || Name; Phone; Which days; Since when do you do it; Do you have a car; A picture of your paper
P five in the morning || Somebody has to be there first. Today it was five of them, and one brought coffee for all. Who's the first at your place?
B New people || Sent the form; We talked; Papers are here; Tried one day; Works; Not now
Y Has a car || yes/no
Y Speaks || words`,
  rides: `
A He lands early || 3 hours before an appointment || tell the team: Look at the flight of {name} before you leave ; text: Hi {first}, your driver watches the flight. He's there when you come out. || flight, early, late, airport
A The driver is outside || a visit starts || text: Hi {first}, the gray minivan is at your door. ; wait 5 minutes ; if no answer [ make a task: Call {first}, the driver waits ] || waits, outside, where
A A driver can't come || somebody writes "can't come" || ask several: Hi {first}, a ride tomorrow at seven is open. Do you take it? ; wait 1 hour ; if nobody took it [ make a task: Who drives tomorrow at seven? ] || driver, sick, missing
A Every morning the same || an invoice is paid || wait 7 days ; if it's the third ride [ text: Hi {first}, third time this month. Should I put you in for every week? ] || again, every week, regular
A The inspection of a car || 20 days before "{date}" || make a task: Inspection for {name}, and a car instead ; tell the office: One car is out that day || inspection, car, garage
L Left in the car || What; Which car; On: date; Picked up: yes or no || Black hat box | Minivan 2 | -1 | no; Phone, blue cover | Sedan | 0 | yes; Child's shoe | Van | -4 | no; Folder with papers | Minivan 1 | -2 | no || forgot, lost, left
T all || Hi {first}, it snows tomorrow. If you ride before nine, we come fifteen minutes earlier. || snow, late
T quiet for 60 days || Hi {first}, do you fly this month? Send me the flight, and somebody stands there. || quiet
E all || Send the flight, not the hour || Hi {first},\\n\\nWe look when it lands, so you don't have to call from the plane.\\n\\nOnly the number of the flight. That's all we need.
R What's on my calendar tomorrow?
R Who is my best customer?
F a ride || Name; From where; To where; Which day and hour; How many people; Flight number
P 4:10 in the morning || One man, two suitcases, and nobody else on the road. We like that hour. When do you fly?
B Every week || Asked; Tried it; Every week; Paused; Stopped
Y Needs a child seat || yes/no
Y Which door || words`,
};
