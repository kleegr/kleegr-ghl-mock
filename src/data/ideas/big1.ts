/**
 * What this very trade would have built for itself. Nobody gets a standard one when he says "build me an automation" (Chaim, Dec 27: "This has to be more dynamic. It looks like you have a hard-coded slogan that you are always using").
 * One line, one idea, || between its parts. A rule: name, what starts it, steps, his words that call for it. L list: name, fields, lines. T text: to whom, words. E email: to whom, subject, words. R a question the numbers answer.
 * F form: what for, questions. P post: about, words. B board: name, steps. Y one more field: name, kind. Nothing in here stands in his Kleegr already (scripts/check-ideas-pool.mjs plays every line of it).
 */
export const BIG1: Record<string, string> = {
  'home-services': `
A No heat, second night || a job stands still for 1 day || tell the team: {name} still has no heat. Who goes first in the morning? ; text: Hi {first}, we didn't forget you. You're the first stop tomorrow. || heat, boiler, cold, forgot, waits, back
A The part came in || a deal moves to "Waits for a part" || wait 2 days ; if the part is here [ text: Hi {first}, your part is here. Tomorrow between 9 and 11, is that good? ] else [ text: Hi {first}, the part isn't in yet. We call the store again today. ; make a task: Call about the part for {first} ] || part, parts, waiting, supplier
A A year in the new boiler || 30 days before "Warranty ends" || text: Hi {first}, the warranty on your unit ends in a month. Should we look at it once more while it's still free? ; wait 5 days ; if no answer [ make a task: Call {first}, warranty ends ] || warranty, unit, new
A Tenant opens or not || 1 day before an appointment || text: Hi {first}, we come tomorrow. Is somebody home to let us in? ; wait until he answers, 5 hours ; if no answer [ make a task: Call {first}, who opens the door? ] || nobody home, door, wasted, trip, drive
A Pictures before we drive || somebody writes "leak" || text: Hi {first}, can you send a picture of it? Then we bring the right part. ; wait until he answers, 1 hour ; tell the team: Pictures from {first} are in || picture, wrong part, twice, leak
A Three calls, same boiler || a job is done || if it's the third time this year [ tell me: Third time at {first} this year. Should we offer a new one? ; make a task: Price for a new unit for {first} ] || again, comes back, callback
A Pipes before the first freeze || every November 1 || text: Hi {first}, it freezes soon. Turn off the hose outside, and call us if you want us to check the boiler. || winter, season, slow, busy
L Shutoffs || Address; Who: customer; Where the main valve is; Pictures: yes or no || 14 Maple Street | | Behind the washing machine | yes; 9 Orchard Lane | | Left of the front door, low | no; 40 Union Road | | In the store, back wall | yes; 22 Cedar Lane | | Under the stairs | yes || leak, water, valve, emergency
L What's on the truck || Part; How many; Truck: Truck 1, Truck 2, Truck 3; Fill up: yes or no || Thermostat, simple one | 4 | Truck 1 | no; Gas valve | 1 | Truck 2 | yes; Igniter | 0 | Truck 1 | yes; Trap, kitchen | 6 | Truck 3 | no || part, truck, stock, store
T all || Hi {first}, it goes down to 15 tonight. Leave the kitchen faucet open a little, and call us if the heat stops. || cold, winter
T quiet for 90 days || Hi {first}, this is {business}. We're on your street next week. Anything that drips? || slow, more work
E all || Five minutes before the winter || Hi {first},\\n\\nThree things keep a boiler alive: water in it, a clean filter, and nobody's boxes in front of it.\\n\\nWant us to look? Write a day that's good for you.
R Which units are due for service?
R Whose warranty ends soon?
F no heat || Name; Address; Since when; Gas or oil; A picture of the boiler; Who opens the door
P the oldest boiler we met this year || 41 years, and it still ran this morning. We gave it a nice goodbye and put in a new one before lunch. How old is yours?
B New boilers || We looked; Price is out; Said yes; Unit is ordered; Goes in; Inspection; Finished; Took somebody else
Y Where the key is || words
Y Gas or oil || Gas, Oil, Electric`,
  electricians: `
A Inspector comes tomorrow || 1 day before "Inspector comes" || tell the team: Inspector comes to {name} tomorrow. Covers off, panel labeled ; text: Hi {first}, the inspector comes tomorrow. Somebody has to be home. || inspector, inspection, permit, town, fail
A Walls close on Monday || a deal moves to "Day is set" || text: Hi {first}, before the walls close: any outlet you want more? After that it costs double. ; wait until he answers, 2 days ; if no answer [ make a task: Call {first} before the walls close ] || more, change, extra, outlet, walls
A Permit sleeps at the town || 14 days after "Asked for" || tell the office: The permit for {name} is two weeks at the town ; make a task: Call the town about {name} || permit, town, slow, wait
A Generator before the storm || every October 15 || text: Hi {first}, the storms come soon. Should we test your generator this month? ; wait until he answers, 5 days ; if he says yes [ book an appointment ] || generator, storm, service, season
A Another one wants a car charger || a job is done || if it was a car charger [ wait 7 days ; text: Hi {first}, how does the charger run? If somebody on your street wants one too, I'm around the corner. ] || charger, neighbor, more work
A Smell, or it sparks || somebody writes "sparks" || text: Hi {first}, turn off that breaker now and don't touch it. We call you in a minute. ; ring the team ; make a task: Call {first} first || sparks, burning, emergency, night
L Which breaker is what || House: customer; Breaker number; What's on it; Amps: number || | 7 | Kitchen, left wall | 20; | 12 | Dryer | 30; | 3 | Basement lights | 15; | 18 | Office upstairs | 20 || panel, breaker, which
L Failed at the inspection || Job; What he said; Fixed by: date; Is fixed: yes or no || Basement on Cedar Lane | Cover missing in the closet | 3 | no; Store on Union Road | No label on the panel | 1 | yes; Kitchen on Maple | Outlet too far from the sink | 5 | no; Two family, Route 9 | Ground wire in the garage | 2 | no || inspector, failed, again
T all || Hi {first}, the power company turns off your street Tuesday from 9 to 1. Charge your phones Monday night. || power, off
T quiet for 180 days || Hi {first}, this is {business}. Do your lights flicker when the washer runs? Write me, I know what it is. || slow, more work
E all || That one outlet that doesn't work || Hi {first},\\n\\nEvery house has one outlet nobody uses because it's dead. Usually it's twenty minutes.\\n\\nWrite me where it is, and we do it when we're near you.
R Which jobs wait for the inspector?
R Which price is out the longest?
F a car charger || Name; Address; Which car; How far from the panel to the car; A picture of the panel
P a panel from 1962 || Eight screw in fuses for a whole house. The new one has 40 places and a label on every one. Look at yours tonight, what does it say?
B Permits || We fill it in; At the town; Number is here; Inspector is called; Passed; Failed
Y Amps of the panel || number
Y Town of the permit || words`,
  'solo-contractor': `
A Two jobs on one street || an appointment is booked || if somebody else on that street waits [ tell me: You're on {street} anyway. {first} waits there too ] || drive, far, gas, time, street
A He buys the material himself || 2 days before an appointment || text: Hi {first}, is the material in the house? If not, tell me today, then I bring it. ; wait until he answers, 1 day ; if no answer [ make a task: Call {first}, is the material there? ] || material, wait, faucet, tile
A Receipt from the store || somebody sends a picture || if it's a receipt [ add a note: Receipt ; make a task: Put the receipt on the job of {first} ] || receipts, paper, tax, write down
A Small things, once a month || the first of every month || text: Hi {first}, I have a day for small things this month. A handle, a shelf, a door that doesn't close? Write me the list. || slow, empty day, small
A I'm late, tell the next one || [tag.added late] The tag "late" is put on || text: Hi {first}, the one before you takes longer. I'm there an hour later. Still good? || late, running, behind, next
A Friday noon, who didn't get a bill || every Friday at 11 AM || tell me: These are done and have no bill yet ; make a task: Write the bills before you go home || bills, forget, write, evening
L Promised by the way || What; Who: customer; Where I said it; Did it: yes or no || Fix the gate too | | At the door | no; Bring a sample of the gray | | On the phone | no; Look at the basement window | | On his stairs | yes; Give him the name of my tile man | | In a text | no || forget, promised, head
L My prices || What; My price: money; Hours: number; Last changed: date || Hang a door | 180 | 2 | -40; Change a faucet | 145 | 1 | -12; Patch a wall | 220 | 3 | -90; Put in a fan | 165 | 2 | -30 || price, how much, guess
T quiet for 90 days || Hi {first}, it's {business}. I have a free morning on Tuesday. Is there something you wait to get fixed? || slow, more work
T who owe me || Hi {first}, I'm doing my books tonight. Yours is still open. Can you send it today? || money, owe
E all || Before you call somebody for the winter || Hi {first},\\n\\nA drafty door is a strip for ten dollars and fifteen minutes. A window that sticks is one screw.\\n\\nWrite me what bothers you, I put it on one list and do it all in one visit.
R Who has my tools?
R Who didn't pay me?
F small things to fix || Name; Address; What is it; A picture; Which day is good
P one visit, nine small things || Nine things that bothered them for a year: a handle, two doors, a drip. One morning, one bill. What's on your list?
B Small jobs || He wrote me; I know what it needs; Material is there; On my calendar; Did it; Not for me
Y Where he keeps the key || words
Y Has a dog || yes/no`,
  construction: `
A He says "while you're here" || somebody writes "while you're here" || text: Sure, {first}. You get a price for it today, and we start after you say yes. ; make a task: Write the change for {first} ; tell the office: {first} wants more || changes, extra, more, free, for nothing
A Inspector comes tomorrow || 1 day before "They come" || tell the team: Inspection tomorrow at {name}. Is everything open that has to be open? ; text: Hi {first}, the inspector comes tomorrow. || inspector, inspection, permit, town
A The money for the next part || a deal moves to "Inside the walls" || send the invoice ; wait 3 days ; if it isn't paid [ tell me: The second part from {name} isn't in, and we already work on it ] || money, pay, draw, part, late
A Windows aren't here || 1 day after "Comes" || if it isn't here [ make a task: Call the factory about {name} ; tell the office: {name} waits for a delivery that should be here ] || delivery, supplier, late, material, order
A The sub didn't show up || somebody writes "nobody is here" || text: I'm on it, {first}. You hear from me in ten minutes. ; tell the team: Nobody is at {name}. Who was supposed to be there? || sub, crew, show up, nobody
A Every Friday one picture || every Friday at 11 AM || tell the team: One picture from every house, before you leave ; text: Hi {first}, that's where your house stands this week. || customer calls, where, stands, asks
A Over the budget || [deal.changed] The cost on a house changes || if the cost is over the price [ tell me: {name} went over. Look at it before you order anything else ; make a task: Which change wasn't billed at {name}? ] || budget, over, losing, money, cost
L Punch list || Room; What; Who: Shimon, Luis, the painter, the electrician; Fixed: yes or no || Kitchen | Drawer hits the oven | Luis | no; Hall | Second coat by the stairs | the painter | no; Bath upstairs | Light switch is crooked | the electrician | yes; Porch | One step makes noise | Shimon | no || finish, last, list, end
L Dumpsters || House; Came: date; Goes out: date; Whose: words; Full: yes or no || Cedar Lane | -9 | 1 | Ridgeline | yes; Maple Drive | -3 | 11 | Ridgeline | no; Union Road | -16 | -2 | Tristate | yes; Orchard Hill | -1 | 13 | Tristate | no || dumpster, garbage, town
T all || Hi {first}, the concrete can't go in while it freezes. We move it to Tuesday, everything else goes on. || weather, late
T quiet for 180 days || Hi {first}, this is {business}. You asked about an extension. We start planning the spring now. Still thinking about it? || slow, more work
E all || What a permit really takes || Hi {first},\\n\\nPeople ask why it can't start Monday. The town takes four to six weeks, and most of that is waiting.\\n\\nIf you want to build in the spring, now is when the paper goes in.
R Which job is behind?
R Which changes are not signed?
F somebody wants to build || Name; Address; What do you want to build; Do you have plans; When do you want to start; Roughly how much
P the wall came out at 8, the beam was in by 3 || One wall less, and it's a different house. Steel first, then the wall, never the other way around. Which wall would you take out?
B Permits || Plans are drawn; At the town; They asked something; Number is here; First inspection; Last inspection; Closed; Said no
Y Lot and block || words
Y Alarm code of the house || words`,
  'property-management': `
A The rent isn't here on the 5th || an invoice is 5 days late || text: Hi {first}, it's the 5th and the rent isn't in yet. You can pay right here: {pay} ; wait 3 days ; if it isn't paid [ make a task: Call {first} about the rent ; tell the office: {first} is late again ] || rent, late, pay, owe, money
A The boiler man comes || 14 days before "Boiler inspection" || make a task: Set a day with the boiler man for {name} ; tell the office: Inspection at {name} in two weeks || boiler, inspection, town, fine
A Is it really fixed? || a job is done || wait 2 days ; text: Hi {first}, does it work now? Yes or no is enough. ; wait until he answers, 1 day ; if he says no [ make a task: Go back to {first} ; tell the team: {first} says it isn't fixed ] || fixed, repair, plumber, again, complain
A Who has the key || 1 day after "Out" || make a task: Two sets of keys back from {name} ; tell the team: Change the lock at {name} || key, keys, lock, moves out
A Water off on Tuesday || a tag "water off" is added || text: Hi {first}, no water on Tuesday from 10 to 12. Please fill a pot in the morning. ; tell the team: {first} knows about the water || water, building, tell, everybody
A Owner hears once a week || every Thursday at 4 PM || tell the office: Send every owner his week: who paid, what broke, what's empty ; make a task: Call the owner who has an empty one || owner, asks, report, calls me
A The insurance of a building ends || 30 days before "Insurance ends" || make a task: Three prices for the insurance of {name} ; tell me: The insurance of {name} ends in a month || insurance, building, forgot
L Keys we gave out || Door; Set: Front, Apartment, Mailbox, Laundry; Who: customer; Since: date; Back: yes or no || Linden Court 2B | Apartment | | -4 | no; Highview 4 | Front | | -12 | no; Union Road 3L | Mailbox | | -30 | yes; Elm Street 9 | Laundry | | -2 | no || key, keys, lock, who has
L Parking || Place; Car; Whose: customer; A month: money || 1, by the door | Gray minivan | | 60; 2 | White sedan | | 60; 5, by the fence | Blue van | | 75; 7 | Black pickup | | 60 || parking, car, place
T tenant || Hi {first}, it snows tonight. Please move the car off the lot by 10, so they can plow. || snow, winter
T who owe me || Hi {first}, the rent for this month is still open. If you sent it already, ignore this. || rent, owe
E tenant || When something breaks || Hi {first},\\n\\nWrite us what it is, with a picture. Water, no heat and a lock go first, also at night.\\n\\nYou get an answer when somebody comes, so you don't have to call twice.
R Who didn't pay the rent?
R Which apartment is empty the longest?
F something broke || Name; Building and door; What broke; A picture; May we go in when you're not home
P two bedrooms, first floor || Two bedrooms on Linden Court, first floor, new kitchen, laundry in the building. Free from the 1st. Who do you know that looks?
B Repairs || Came in; Day is set; Waits for a part; Waits for the owner; Fixed; Wasn't us
Y How he pays || Card, Bank, Check, Program
Y Second phone for the door || words`,
  'real-estate': `
A Three showings, no offer || a deal stands still for 7 days || tell the team: {name} saw it a week ago and nothing came ; text: Hi {first}, what was it, the price, the street or the kitchen? One word helps me find the right one. || offer, quiet, showings, buyer
A A price went down || a tag "price down" is added || text: Hi {first}, a house you saw went down this morning. Want to see it again before the weekend? ; make a task: Call {first} about the new price || price, down, reduced
A The inspection is tomorrow || 1 day before "Inspection" || text: Hi {first}, inspection is tomorrow. You should walk along, it takes about two hours. ; tell the team: Bring the lockbox code for {name} || inspection, closing, dates
A What the seller hears || every Thursday at 3 PM || tell the team: Every owner gets his week: who came, what they said ; make a task: Call the owner where nobody came || owner, seller, calls, asks, report
A The sign has to come down || a deal moves to "Closed" || wait 1 day ; make a task: Sign and lockbox back from {name} ; text: Hi {first}, congratulations! If something in the house isn't right this week, write me first. || sign, lockbox, forgot
A He rents until June || 90 days before "Letter until" || text: Hi {first}, your letter from the bank is good for three more months. Do we look this month? ; wait until he answers, 4 days ; if no answer [ make a task: Call {first} ] || later, not now, lease, wait
L Offers || House; Buyer: customer; How much: money; Until: date; Stands at: Sent, They came back, Taken, No || 18 Birch Hill | | 612000 | 2 | They came back; 7 Quarry Road | | 540000 | 1 | Sent; 55 Linden Ave | | 725000 | -3 | No; 9 Fox Run | | 489000 | -1 | Taken || offer, offers, bid
L What sellers have to fix || House; What; Until: date; Is fixed: yes or no || 18 Birch Hill | Rail on the back steps | 4 | no; 7 Quarry Road | Drip under the sink | 2 | yes; 55 Linden Ave | Smoke detector upstairs | 1 | no; 9 Fox Run | Paint by the window | 6 | no || fix, inspection, closing
T quiet for 60 days || Hi {first}, are you still looking? Four new ones came in this week, one with a finished basement. || quiet, buyers
T all || Hi {first}, open house on Sunday from 11 to 1, 18 Birch Hill. Come before everybody else, at 10:30. || open house, people
E all || What your house would sell for || Hi {first},\\n\\nThree houses near you sold in the last two months. I put the prices next to each other.\\n\\nWant to see where yours stands? Write "mine", and I send it tonight.
R Which house was shown the most and got no offer?
R Which agent closed the most this year?
F looking for a house || Name; Which towns; How many bedrooms; Up to how much; Do you have a letter from the bank; When do you have to move
P under contract in four days || Four days, eleven families, one yes. Not luck: the right price on the first day. What do you think yours would sell for?
B Offers || Written; Sent; They came back; We answered; Taken; No
Y Has to sell first || yes/no
Y School district || words`,
  mortgage: `
A Pay stub is too old || 30 days after "Last asked" || text: Hi {first}, the bank wants a new pay stub, the old one is over a month. A picture is fine. ; wait until he answers, 2 days ; if no answer [ make a task: Call {first} about the pay stub ] || papers, pay stub, missing, documents
A The realtor asks where it stands || somebody writes "where are we" || text: Hi {first}, I look at the file now, you have an answer within the hour. ; make a task: Tell {first} where the loan stands || realtor, status, where, calls
A Closing in three days || 3 days before "Closing" || text: Hi {first}, closing is in three days. Bring your license, and don't buy a car until then. ; make a task: Last call with the bank for {name} || closing, days, last minute
A No new credit card now || a deal moves to "With the bank" || text: Hi {first}, your loan is with the bank. Please no new card, no car and no new job until we close. || credit, score, card, falls through
A Appraisal came low || a tag "appraisal low" is added || tell the team: Appraisal for {name} came in low ; make a task: Call {first} and the realtor today ; text: Hi {first}, the appraisal is here. I call you today, there are three ways. || appraisal, low, value
A A year with the loan || a deal is won || wait 365 days ; text: Hi {first}, a year in the house already! Should I look whether a better rate fits you now? || refinance, old clients, again
L Conditions from the bank || Loan: customer; What they want; Until: date; Sent: yes or no || | Letter about the gap in the job | 2 | no; | Two more bank statements | 1 | yes; | Insurance with the bank's name on it | 4 | no; | Gift letter from the father | 3 | no || bank, conditions, underwriter, wants
L Rates I quoted || Who: customer; Program: 30 years, 15 years, FHA, Two family; Rate; On: date || | 30 years | 6.375 | -2; | 15 years | 5.75 | -1; | FHA | 6.125 | -5; | Two family | 6.875 | -3 || rate, rates, quoted
T quiet for 60 days || Hi {first}, your letter for the realtor is old by now. New one takes me ten minutes. Still looking? || quiet, letters
T all || Hi {first}, one thing before the weekend house hunting: ask me first what a house costs a month, not only the price. || buyers
E all || What you really pay a month || Hi {first},\\n\\nPeople look at the price. The bank looks at the month: loan, taxes and insurance together.\\n\\nSend me a house you like, and I send you the month.
R Which loans close this month?
R Which realtor sends me the most?
F first talk about a loan || Name; Do you buy or refinance; Price of the house; How much down; Employee or own business; Did you own a house before
P clear to close || Three words everybody waits for. This one took 24 days, with a new job in the middle. Where are you in yours?
B Conditions || They asked; Client looks for it; Sent; Bank looks at it; Fine now; Can't get it
Y Employee or own business || Employee, Own business, Both
Y First house || yes/no`,
  insurance: `
A He went to somebody cheaper || a deal is lost || wait 300 days ; text: Hi {first}, your policy over there renews soon. Should I look at the price once more? || lost, cheaper, price, went
A The roof is over 20 years || 60 days before "Renews" || if it's a house [ text: Hi {first}, the company asks how old the roof is. Do you know, or do you have the bill? ] ; make a task: Roof year for {name} || roof, home, questions, renewal
A Contractor needs it in an hour || somebody writes "certificate" || text: Got it, {first}. Send me the exact name and address it goes to, and you have it today. ; make a task: Certificate for {first}, today ; wait 2 hours ; if it isn't sent yet [ tell me: {first} still waits for the certificate ] || certificate, urgent, contractor, waits
A The claim got quiet || a ticket is made || wait 5 days ; if nobody wrote [ make a task: Call the adjuster about {name} ; text: Hi {first}, no news from the company yet. I called them again today. ] || claim, adjuster, quiet, calls
A Turned sixteen || 30 days before "License since" || text: Hi {first}, soon there's a new driver in the house. Let's put it on the policy before the first drive, not after. || driver, teenager, auto, forgot
A House, but no umbrella || 30 days before "Renews" || if there's only home and auto [ text: Hi {first}, two million more on top costs about as much as a tank of gas a month. Want a price? ] || sell more, one policy, only auto
L What each company takes || Company; Takes; Doesn't take; Days for a price: number || Hudson Mutual | Homes under 40 years | Flat roofs | 1; Keystone Casualty | Vans, up to 8 | New drivers | 3; Orchard Life | Up to 70 | | 2; Tristate Farm | Stores, bakeries | Roofers | 4 || carrier, company, takes
L Who pays every month || Client: customer; A month: money; Card ends: date; Went through: yes or no || | 214 | 40 | yes; | 388 | 9 | yes; | 129 | -4 | no; | 540 | 160 | yes || payment, card, cancelled, month
T quiet for 180 days || Hi {first}, did something change this year? A new car, a new roof, a business from home? Tell me now, then it's covered. || quiet, changes
T all || Hi {first}, a storm comes tonight. Bring in what flies, and take two pictures of the roof today. || storm
E all || The one line in your policy nobody reads || Hi {first},\\n\\nWater that comes from outside isn't in a normal home policy. Most people find that out in the basement.\\n\\nWrite "water", and I tell you what yours says.
R Which policies renew this month?
R Which clients have only one policy?
F price for a car || Name; Address; Which cars; Who drives; Since when do they have a license; Any accident in three years
P a certificate in nine minutes || He stood at the gate and they didn't let him in. Nine minutes later he was working. How long do you wait for yours?
B Audits || Letter came; Asked the client; Papers are here; Sent; Fine; They want more
Y Year of the roof || number
Y Who called him last || words`,
  'law-firm': `
A Three days, and no word || a deal moves to "Waits for the other side" || wait 7 days ; if nobody wrote [ make a task: Write the other lawyer about {name} ; text: Hi {first}, the other side didn't answer yet. We wrote them again. ] || other side, waits, quiet, client asks
A What's new in my case? || somebody writes "any news" || text: Hi {first}, I look at your file and write you today. ; make a task: Tell {first} where it stands || news, calls, client asks, where
A Two weeks before the last day || 14 days before "The last day" || tell me: {name}, the last day is in two weeks ; make a task: What's still missing for {name}? || deadline, last day, court, forget
A Names first || a form || make a task: Check the names of {name} against the list ; wait 1 day ; if the names are clear [ text: Hi {first}, we can take it. When should we talk? ] else [ tell me: {name} is on the list, look before anybody calls ] || conflict, names, new client
A The retainer runs low || a tag "retainer low" is added || send an invoice ; text: Hi {first}, what you paid at the start is almost used up. The next one is in your text. ; tell the office: Retainer of {name} is low || retainer, hours, money, unpaid
A Bring the license to the closing || 2 days before an appointment || if it's a closing [ text: Hi {first}, for the closing: your license, and the check made out the way I sent it. ] || closing, forgot, bring
L Where the originals are || Paper; Client: customer; Where; Out since: date; Back: yes or no || Will, two witnesses | | Safe, box 4 | -90 | yes; Deed, Orchard Hill | | At the bank | -6 | no; Contract of the store | | On my desk | -1 | no; Health proxy | | Safe, box 2 | -60 | yes || paper, original, where, file
L Hours to write down || Client: customer; What; Minutes: number; On: date; On the bill: yes or no || | Call with the bank | 25 | -1 | no; | Read the lease | 50 | 0 | no; | Letter to the other side | 40 | -2 | yes; | Drove to court | 90 | -3 | no || hours, bill, time, forget
T quiet for 180 days || Hi {first}, this is {business}. Did something change since we wrote your papers: a house, a child, a business? Then we should look at them. || quiet, old clients
T all || Hi {first}, the office closes at 1 on Thursday. If something has a date this week, write us today. || closed
E all || Before you sign that lease || Hi {first},\\n\\nThree lines in a store lease cost people the most: who fixes the roof, how the rent goes up, and how you get out.\\n\\nSend it over before you sign. After that it's much more expensive.
R Which matter is open the longest?
R Which client didn't hear from us?
F a new matter || Name; Who is it against; What is it about; Is there a date already; A picture of the paper; Who sent you
P three words in a lease || "Tenant repairs structure." Three words, and the roof was his. Read it before you sign, or let somebody read it who does that all day.
B Papers from court || Came in; We read it; Client knows; Answer is written; Handed in; Nothing to do
Y Best hour to call || words
Y Who sent him || words`,
  accounting: `
A One paper is missing || 10 days before "Due" || text: Hi {first}, your return is almost done. One paper is missing, a picture of it is fine. ; wait until he answers, 2 days ; if no answer [ make a task: Call {first} for the last paper ] || papers, missing, wait, clients
A The box of receipts || somebody sends a picture || text: Got it, {first}. Next time write one word with it, what it was for. ; make a task: Put the receipt of {first} into the books || receipts, shoebox, pictures
A Books of last month || the 5th of every month || text: Hi {first}, last month can be closed. We only need the bank statement. ; wait until he answers, 3 days ; if no answer [ make a task: Call {first} about the statement ] || monthly, books, statement, bookkeeping
A Bought a truck || somebody writes "bought" || text: Congratulations, {first}. Send me the bill before December ends, it can count this year. ; make a task: Ask {first} what he bought || truck, bought, expense, year end
A Asks for a letter for the bank || somebody writes "letter" || text: Sure, {first}. For which bank, and what should it say? ; make a task: Letter for {first}, bank waits || letter, bank, mortgage, asks
A New worker, new papers || [tag.added new worker] The tag "new worker" is put on || text: Hi {first}, you took somebody on. I need his form and the first day, before the first pay. ; make a task: Set up the new worker at {name} || payroll, worker, hire
L Extensions || Client: customer; Until: date; We wait for; Told him: yes or no || | 60 | K-1 from the partnership | yes; | 60 | Rental numbers | no; | 45 | Letter from the broker | yes; | 60 | Everything | no || extension, late, deadline
L Logins they gave us || Client: customer; For what; Works: yes or no; Tried on: date || | State website | yes | -8; | Payroll | no | -2; | Bank, only to look | yes | -20; | Sales tax | yes | -5 || login, access, password
T quiet for 180 days || Hi {first}, did you start something new this year? A business, a rental, a truck? Tell me now, not in April. || quiet
T who owe me || Hi {first}, the bill for your return is still open. You can pay it from the phone. || money, owe
E all || What to bring, on one page || Hi {first},\\n\\nLast year's return, the papers from work and the bank, what you paid for the children, and the letter with the number on it.\\n\\nPictures are fine. Send what you have, we ask for the rest.
R Which returns wait for papers?
R Which letters have to be answered?
F a new client || Name; Personal or a business; How many workers; Do you have last year's return; What is the date you worry about
P the shoebox || 412 receipts, one shoebox, two hours. Next year he takes a picture and it goes in by itself. Where are yours?
B Letters from the IRS || Came in; We read it; Client was asked; Answer went out; Closed; Has to pay
Y Files as || One person, Together, A company
Y Last year with whom || words`,
  'medical-dental': `
A An hour got free || an appointment is cancelled || ask several: Hi {first}, an hour got free tomorrow. Want it? ; wait 1 hour ; if nobody took it [ make a task: Call the next one on the list ] || cancel, empty, hour, chair
A Crown is back from the lab || the day of "Back on" || make a task: Check the crown of {name} ; text: Hi {first}, your crown is here. When can you come for twenty minutes? || lab, crown, waits
A The insurance year ends || every November 10 || text: Hi {first}, part of your insurance is still open and starts new in January. Should we set a day before? || insurance, year, benefits, december
A How was it afterwards? || a visit is done || wait 1 day ; text: Hi {first}, how is it today? If something bothers you, write right here. ; wait until he answers, 1 day ; if he writes "hurts" [ make a task: Call {first} right away ] || after, care, calls, complain
A Three children, one trip || an appointment is booked || if there are more children in the family [ text: Hi {first}, the other two are due as well. Should we take all three on the same day? ] || family, children, checkup
A Form isn't filled in || 1 day before an appointment || if the form is missing [ text: Hi {first}, two minutes now saves you ten in the chair tomorrow. Here's the form. ] || form, wait, front desk, late
L Rooms and chairs || Room; Doctor: Dr. Stein, Dr. Levy, Hygiene; Free from; What's missing || Room 1 | Dr. Stein | 11:30 | ; Room 2 | Hygiene | 10:45 | Tips; Room 3 | Dr. Levy | 2:00 | Light flickers; Room 4 | Hygiene | 1:15 | || room, chair, full
L Approvals from the insurance || Patient: customer; For what; Asked: date; Answer: Waits, Yes, No, They ask more || | Crown, upper left | -6 | Waits; | Two fillings | -2 | Yes; | Night guard | -11 | They ask more; | Bridge | -15 | Waits || approval, insurance, waits
T quiet for 180 days || Hi {first}, it's half a year already. Tuesday at 4 is free, and Wednesday at 9. Which one? || quiet, checkup
T all || Hi {first}, from January we're open on Monday until 8. Want an evening? || evening, open
E all || Before the year is over || Hi {first},\\n\\nWhat your insurance doesn't use by December 31 is gone. We can look up what's left of yours.\\n\\nWrite "look", and you hear from us today.
R Which plans did nobody say yes to?
R Which treatment plans are open?
F the first visit || Name; Date of birth; Phone; Which insurance; What brings you; A picture of the insurance card
P open until 8 on Monday || For everybody who can't leave work: Monday evenings until 8, starting in January. Which evening would help you?
B Bills to the insurance || Goes out; Sent; They asked something; Answered; Paid; Said no
Y Better in the || Morning, Afternoon, Evening
Y Drives himself || yes/no`,
  'salon-spa': `
A Three weeks before a wedding || 21 days before "Needs it for" || text: Hi {first}, three weeks to go. When do you bring everything in, so nobody runs the last night? ; make a task: Hold the day for {name} || wedding, season, rush, last minute
A It stands here two weeks || 14 days after "Ready since" || text: Hi {first}, your box is ready for two weeks. Should somebody bring it over? ; make a task: Call {first}, box on the shelf || picked up, shelf, ready, waits
A The new one is here || the day of "Should come" || tell the team: Did the one for {name} come in? ; if it came [ text: Hi {first}, yours came in! When do you want to try it on? ] || ordered, came in, waits
A She didn't like the color || somebody writes "too dark" || text: I'm glad you tell me, {first}. Come in tomorrow, we fix it right away. ; make a task: {first} comes about the color ; tell me: {first} isn't happy with the color || color, not happy, complain
A Every five weeks || an appointment is done || wait 35 days ; text: Hi {first}, five weeks already. Same hour as last time? ; wait until she answers, 2 days ; if she says yes [ book an appointment ] || again, regular, forget, book
A Lent out and not back || 1 day after "Back by" || text: Hi {first}, the one we lent you should be back. Can you bring it tomorrow? ; make a task: {name} has one of ours || lent, back, forgot
L Colors we mixed || Customer: customer; What we took; Minutes: number; On: date; Good: yes or no || | 5 and a little 7 | 35 | -12 | yes; | 6, half | 25 | -4 | yes; | 4 with gloss | 40 | -30 | no; | 7 only at the front | 20 | -8 | yes || color, mix, remember
L Running low || Thing; Left: number; From; Ordered: yes or no || Shampoo, the big one | 2 | Lorna Supply | no; Boxes, white | 14 | Tristate Boxes | yes; Pins | 1 | Lorna Supply | no; Net, brown | 6 | Hudson Hair | no || low, order, run out
T quiet for 60 days || Hi {first}, it's two months. Bring it in this week and it's back the same day. || quiet
T all || Hi {first}, the week before the holidays fills up now. Which day should we hold for you? || busy, full
E all || How to make it last || Hi {first},\\n\\nCold water, never rub, and let it dry on the stand and not on the radiator.\\n\\nAnd every five weeks bring it in. That's all there is to it.
R Which boxes are ready and not picked up?
R Who didn't come for three months?
F before the first fitting || Name; Phone; What are you looking for; Which color; When do you need it; A picture you like
P in at nine, back at four || In at nine in the morning, washed, set and back in the box at four. Before the holidays the days go fast. Which one is yours?
B Before a wedding || Asked; Day is held; Paid down; All boxes are here; Ready; Picked up; Didn't work out
Y Likes it || Straight, A little wave, Full
Y Never call before || words`,
};
