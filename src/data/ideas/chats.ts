/**
 * What a customer of HIS writes, and what goes back: a tenant without heat, a mother who looks for a size, a hall for a Tuesday. Never the same talk for everybody.
 * One line is one talk: customer | we | customer | we... {first} = his first name, {Kitchen} = what that costs with him (a name out of his own price list).
 */
import { madeOf } from '@/data/industries/made/now';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { oneOf } from './index';

const BIG: Record<string, string> = {
  'home-services': `The water heater is leaking, can somebody come today? | Hi {first}! Yes, Motty is nearby and can be there between 2 and 4. Coming to look is {Somebody comes and looks}. Good? | Yes please, hurry | He's on it. Close the valve on top of the tank until he's there.
Do you do the air conditioner before the summer? | Hi {first}! We do, it's {Air conditioner service} and takes an hour. Monday at 9 or Wednesday at 1? | Wednesday | Wednesday at 1. You get a text when he's on the way.
The kitchen sink doesn't go down | Hi {first}! A clogged drain is {Clogged drain}, everything included. I have today at 5 or tomorrow at 8:30. | Tomorrow 8:30 | You're in for 8:30. Leave the sink the way it is.`,
  electricians: `Half the house has no power | Hi {first}! That goes first. Somebody can be there within the hour, {No power, today}. What's the address? | 14 Maple, side door | He's on the way. Please don't touch the panel until he's there.
What does a charger for the car cost, put in? | Hi {first}! {Car charger} with its own line, about five hours. Is the panel in the garage? | Yes, right there | Then it's an easy one. Tuesday at 9 or Thursday at 12? | Thursday | Thursday at 12, you're in.
I need two more outlets in the office | Hi {first}! It's {Outlet or switch} for each. Send me a picture of the wall? | Sending it now | Got it, that's a good spot for both. Monday at 10?`,
  'solo-contractor': `Can you hang a door for me this week? | Hi {first}! Sure, it's {Door, hang}. Do you have the door already? | Yes, it stands in the hallway | Then I need 75 minutes. Tomorrow at 4?
The faucet drips all night | Hi {first}! I can put in a new one, {Faucet, put in} with the faucet. Send me a picture? | Here it is | That one I have in the van. Monday at 9?
There's a hole in the wall from the handle | Hi {first}! That's {Hole in the wall}. I'm on your street Wednesday anyway, after 2. Good? | Perfect | Wednesday, a little after 2. I bring the paint, send me the color.`,
  construction: `We want to make the kitchen bigger, how does this work? | Hi {first}! We come, measure, and you get a price in writing. A kitchen starts around {Kitchen}. When are you home? | Sunday morning | Sunday at 10. Think about where the table should stand.
When does the tile man come? | Hi {first}! He's down for Tuesday at 8. The tile is in our shop already. | Do I have to be there? | Only to open. And look once more at the pattern before he starts, I'm sending you the picture.
Can the basement be ready for the summer? | Hi {first}! Yes, if we get the plans to the town this month. A basement comes to about {Basement}. Should I come and measure? | Yes, any evening | Wednesday at 6. You get the price by Friday morning.`,
  'property-management': `There's no heat since last night, apartment 4B | Hi {first}! Sorry about that. The boiler man is on his way, he should be there by 10. | Thank you, the kids are freezing | I write to you the minute it's back on. It's the whole line, he knows.
Is the two bedroom on the first floor still free? | Hi {first}! It is, {Rent} a month, from the 1st. Want to see it this week? | Yes, after 5 | Wednesday at 5:30. Bring two pay stubs, then it goes faster.
I'll have the rent on the 8th, not the 1st | Hi {first}! Thanks for telling me. I wrote down the 8th, and no reminder goes out before that. | You're the best | One thing: after the 8th there's a late fee of {Late fee}.
The light in the hallway is out again | Hi {first}! Which floor? | Third, by the elevator | Wrote it down for Luis, he's in the building tomorrow morning.`,
  'real-estate': `Is the house on Hillcrest still for sale? | Hi {first}! It is. Four bedrooms, and the yard is bigger than it looks. Want to see it Sunday? | Sunday at 11? | Sunday at 11. I'll send you the floor plan now.
What's my house worth? | Hi {first}! Three houses near you were sold since the summer, I'll put them side by side for you. When can I walk through? | Tuesday evening | Tuesday at 7. Fifteen minutes is enough.
Did they answer our offer? | Hi {first}! They did, an hour ago: they want to close three weeks earlier. The price is fine with them. | We can do that | Then I'm telling them now, and the lawyer gets everything today.`,
  mortgage: `What do you still need from me? | Hi {first}! Two things: the last two pay stubs and the bank statement from November. A picture from your phone is fine. | Sending the stubs now | Got them. Only the bank statement is open.
How much can we borrow? | Hi {first}! With what you sent, I need three more numbers. Do you have ten minutes at 4? | Yes | I'll call you at 4. Have the property tax bill next to you.
Is our rate still locked? | Hi {first}! It is, until the 21st, and the closing is on the 14th. | So we're fine? | You're fine. The bank has everything, I look every morning.`,
  insurance: `I bought a second car today, is it covered? | Hi {first}! Send me a picture of the papers and it's on your policy today. | Here | Got it. The new card is in your messages, print it or keep it on the phone.
I need a certificate for a job, by tomorrow | Hi {first}! Who should stand on it? | Three Oaks Construction | Done, it's in your mail and in theirs.
My policy went up, why? | Hi {first}! I see it. Your company raised it, two others are lower for the same house. Should I send you all three? | Yes please | They're in your mail, side by side. The end date is the 30th, so there's time.`,
  'law-firm': `When is our closing? | Hi {first}! Thursday at 11, at the bank's lawyer. Bring your license and the certified check. | How much is the check? | You get the number tomorrow by 3, as soon as the bank sends it.
Can you look over a lease for me? | Hi {first}! Yes, {Lease, looked over}, and you have it back in two days with everything marked. Send it here? | Sending | Got it, eleven pages. I'll write you by Thursday noon.
Did they sign? | Hi {first}! They signed at 2:10. Yours is still open. | Where do I sign? | It's in your messages, right above this one. Your finger is enough.`,
  accounting: `Do you have everything for my taxes? | Hi {first}! Almost. The property tax bill and the letter from the bank are missing. A picture is fine. | Here's the property tax | Got it. Only the bank's letter now.
I got a letter from the state, what do they want? | Hi {first}! Send me a picture of all pages, don't answer them yet. | Two pages, here | They ask for one number we have. I'll write the answer, {A letter from the IRS or the state}. Good?
Can you do our books every month? | Hi {first}! Yes, {Monthly books}. How many bank accounts are there? | Two and a credit card | Then we can start with December. Should I send you the list of what I need?`,
  'medical-dental': `Can I move my cleaning to the afternoon? | Hi {first}! Sure. Tuesday at 3 or Wednesday at 4:30? | Tuesday | Tuesday at 3. The old time is free again, somebody will be happy.
Do you have something for three kids at once? | Hi {first}! Yes, Sunday morning two chairs are free, so all three are done in an hour. {Child, checkup and cleaning} each. | Take it | Sunday at 10. You'll get one text for all three.
Do you take my insurance? | Hi {first}! Send me a picture of the card, both sides, and I look it up. | Here it is | Yes, we're with them. Cleanings are covered twice a year, and you still have one.`,
  'salon-spa': `Can it be ready the same day? | Hi {first}! If it's here before 10, yes. Wash and set is {Wash and set}, the same day {Same day} more. | I'll bring it at 9 | Great, it's ready at 6. You get a text the minute it's done.
Is mine ready? | Hi {first}! Almost, it's drying. | When can I come? | At 4. It's packed in your box by then.
Can you make the front a little lighter? | Hi {first}! Yes. Color is {Color}. Bring a picture of what you like, that helps the most. | Tomorrow? | Tomorrow at 11. It stays with us two days.`,
  gym: `What does it cost to come twice a week? | Hi {first}! The membership is {Membership, a month}, come as much as you want. Want to try one class first? | Yes, in the evening | Tonight at 7:30 there's a place. Bring water and sneakers, that's all.
I'm away for a month, can I stop it? | Hi {first}! Yes, I can put it on hold until you're back. From when? | From the 3rd | On hold from the 3rd to the 3rd. Nothing gets charged in between.
Is there a class in the morning? | Hi {first}! Yes, 6:15 and 8:30. At 6:15 three places are open tomorrow. | Put me in | You're in. If you can't, write me until 10 tonight, then somebody else gets it.`,
  coaching: `I have too much on my head, how do you start? | Hi {first}! With one hour, {One session}. You talk, I ask, and you leave with three things to do. | When? | Monday at 12 or Wednesday at 9?
Did you see my numbers? | Hi {first}! I did. The sales are fine, the jobs cost too much. That's our topic on Tuesday. | Should I bring anything? | The five last jobs, with hours. That's all.
I didn't do what we said | Hi {first}! Then we know what the next talk is about. Which one was the hardest? | Letting the manager decide | Good. One thing for this week: he decides everything under $500. We'll see on Monday.`,
  school: `Is there still a place in first grade? | Hi {first}! Two. Tuition is {First grade, a part} a part. Would you like to see the class on a morning? | Tuesday? | Tuesday at 9:30. The form is in your messages, three minutes.
My son isn't coming today | Hi {first}! Thank you, the teacher knows. The homework comes to you at 4. | The bus also knows? | Yes, the driver just got it.
When is the bus on short days? | Hi {first}! It leaves at 12:15 and is by you around 12:40. | Thanks | You also get a text when it turns into your street.`,
  nonprofit: `I want to give every month | Hi {first}! Thank you. One home for a whole month is {One home, a whole month}. Should that be it? | Yes | It goes out on the 1st of each month. You get the receipt right away, and one for the whole year in January.
How many seats are left at the dinner? | Hi {first}! Fourteen. A table for ten is {Table for ten at the dinner}. | Then a table | It's yours, table 6, near the front. Send me the names whenever you have them.
Can I help on Thursday? | Hi {first}! We'd love that. Packing is from 6 to 8, and we still need two drivers. | I can drive | You get your eight stops Thursday at 5, on your phone.`,
  restaurant: `Can we come 24 people on Tuesday night? | Hi {first}! Yes, the front room is free. Family style is {Family style} a person. 7:00? | 7:30 is better | 7:30 it is. Tell me by Sunday if somebody can't eat something.
Do you have kugel for the weekend? | Hi {first}! Yes, a pan is {Potato kugel, a pan}. How many, and when do you come? | Two, Friday at 10 | Two pans, Friday at 10. They're paid in one press, right here.
What's the lunch today? | Hi {first}! Chicken with rice, or the soup and a sandwich. The buffet is {Lunch buffet}. | Three of the chicken, to the office | On the way at 12:30.`,
  'event-venue': `Is the main hall free on a Tuesday in March? | Hi {first}! Two are: the 9th and the 23rd. {Main hall, the evening} for the evening. Should I hold one? | Hold the 23rd | It's yours until Thursday. After that somebody else may have it.
We're 40 more than we said | Hi {first}! No problem, the hall takes it. Should the kitchen know today? | Yes | They do. The new price is in your messages, you see every line.
Can we come and look at the tables? | Hi {first}! Yes, Sunday between 2 and 4 the hall stands ready. | Sunday 3 | Sunday at 3. Bring the color of the flowers, then we lay one table for you.`,
  'travel-agency': `We need two tickets to London in January | Hi {first}! I have one that leaves Sunday night, no stops. How long do you want to stay? | A week | Then back on the 25th. I hold it for you until 6 tonight. Whose names go on it?
My flight is moved, what now? | Hi {first}! I saw it, two hours later. Your connection still works, and the driver over there knows. | Really? Thank you | You don't have to do anything. The new times are in your messages.
What's still open for the family trip? | Hi {first}! One passport, Rachel's runs out in March. And the last payment on the 10th. | We'll do the passport this week | Good. Bring two pictures, we help with the papers.`,
  'auto-repair': `Is my car ready? | Hi {first}! Almost. The brakes are in, he's driving it once around the block. | What will it be? | {Front brakes}, like we said. Pay here if you want, then you just take the key.
It makes a noise when I turn left | Hi {first}! Better we look before you drive far. {Find out what it is}, and it comes off the price if we fix it. Tomorrow at 8? | OK | Tomorrow at 8. It takes an hour, we have coffee.
When was my last oil change? | Hi {first}! In August, at 61,200 miles. You're due. {Oil change}, thirty minutes. | Today? | Today at 4:30. Stay in the car if you like.`,
  retail: `Do you have the pleated dress in size 8? | Hi {first}! One is left, {Pleated dress}. Should I put it on the side? | Yes, until tonight | It's behind the counter with your name on it, until 7.
My son's suit is too short already | Hi {first}! That happens. The next size is here, {Boy's suit}, and hemming is {Hemming}. | Can you do it by Wednesday? | Bring him Monday, it's ready Tuesday at 5.
Are you open tonight? | Hi {first}! Until 8. And the winter coats came in this morning. | In navy also? | Navy and grey, sizes 4 to 14.`,
  'e-commerce': `Where is my order? | Hi {first}! It left yesterday at 4 and comes tomorrow. It's the box with the three soaps. | Perfect | You get a text when it stands at the door.
Can you put a name on it? | Hi {first}! Yes, {Your name on the box}. What should it say? | The Klein family | Done. It goes out tomorrow with the name on it.
One jar came broken | Hi {first}! Sorry about that. A new one goes out today, keep the rest. | You don't need it back? | No. A picture is enough, and I have it.`,
  'marketing-agency': `Is the poster ready? | Hi {first}! It's in your messages, with two ways for the top. Which one? | The first, but the phone number bigger | Done, look again. When you press yes, it goes to the printer at 5.
What would a website cost us? | Hi {first}! Five pages are {Website, five pages}. What should somebody do on it: call, order or book? | Call | Then the number stands on top of every page. Should I send you three we made?
We need it by Monday | Hi {first}! Possible, if the pictures are here today. | They're with my partner | I just asked your partner for them, with a place to put them in.`,
  staffing: `I need six people tomorrow at 7 | Hi {first}! For what, and where? | Packing, same place as last week | Six are asked, four said yes already. You get the names by 5 tonight.
One didn't show up today | Hi {first}! Sorry. Somebody else is on the way, there in 40 minutes. | Thank you, fast | And you only pay the hours that were worked.
Do you have something for me next week? | Hi {first}! Monday to Thursday, 7 to 3, warehouse. Do you have a ride? | No | The van stops at the corner of Main at 6:20. You're in.`,
};
/** The same for a business that was made just for him: {thing} and {price} are the first thing he sells. */
const KIND: Record<string, string> = {
  out: `Can somebody come this week? | Hi {first}! Monday at 9 or Tuesday at 1. What should we do for you? | {Thing} | That's {price}. Tuesday at 1, and you get a text when we're on the way.
What do you take for {thing}? | Hi {first}! {price}. Send me a picture, then I know what to bring. | Here | Got it. Tomorrow at 11?
When are you coming today? | Hi {first}! Two stops before you, so about 2:15. | Good, the door is open | You see the car on your phone when he leaves.`,
  in: `Do you have time today? | Hi {first}! At 4:30 one place opened. | What is {thing}? | {price}. Should I put you in for 4:30?
I can't make it tomorrow | Hi {first}! Thanks for telling me. Tuesday at the same time? | Good | Moved. Somebody from the waiting list gets your old time.`,
  shop: `Do you have it in stock? {Thing} | Hi {first}! Yes, {price}. Should I put one on the side? | Until tomorrow | It's here with your name on it, until tomorrow at 6.
Did mine come in? | Hi {first}! This morning. It's behind the counter. | I'm coming at 5 | Good, it's paid already, just take it.`,
  online: `Where is my order? | Hi {first}! It left this morning, it comes tomorrow. | Thanks | You get a text when it stands at the door.
Can I still add something? | Hi {first}! Until 3 today. What is it? | {Thing} | That's {price} more. It goes in the same box.`,
  order: `Can you make one for me? {Thing} | Hi {first}! Yes, {price}. When do you need it? | In two weeks | Then we need your yes by Tuesday. The price in writing comes right now.
Is mine ready? | Hi {first}! It's being packed. | When can I pick it up? | Tomorrow from 10. You get a text when it stands at the door.`,
  cases: `What do you still need from me? | Hi {first}! One paper, with your name on it. A picture is fine. | Here it is | Got it, now it's complete. I'll write you when there's news.
How long will it take? | Hi {first}! It's sent in, they usually answer in three weeks. | Can you tell me when it moves? | You hear from me the same day.`,
  rent: `Is one free next week? {Thing} | Hi {first}! From Tuesday. It's {price}. Should I hold it? | From Tuesday to Thursday | Held. You sign on the phone, and it stands ready at 8.
Can I keep it one more day? | Hi {first}! Yes, nobody has it tomorrow. | Great | Written down. Back by 5 tomorrow.`,
  class: `Is there still a place? | Hi {first}! Three. {Thing} is {price}. For whom is it? | My son, he's nine | Then the Tuesday group fits. Come once and look?
He can't come today | Hi {first}! Thanks. He can make it up on Thursday at 5. | Good | Written down.`,
  events: `Are you free on the 23rd? | Hi {first}! Yes. {Thing} is {price}. Should I hold the day? | Hold it | It's yours until Thursday.
It's 30 people more | Hi {first}! Fine. The new price comes right now. | Thank you | And the team knows it too.`,
  broker: `Did they answer? | Hi {first}! An hour ago. They said yes, with one change. | What change? | They want it a week earlier. Is that possible for you?
Do you have something for me? | Hi {first}! Two that fit. I'm sending both. | The first one | I'm asking them right now.`,
  shifts: `I need somebody for tomorrow | Hi {first}! From when to when? | 8 to 4 | Three are free, I'm asking them now. You have a name by 5.
Who comes today? | Hi {first}! The same one as Monday, there at 8. | Good | You see the hours when the day is over.`,
  rides: `Can you take somebody at 2? | Hi {first}! Yes. From where to where? | From the train to 14 Maple | {price}. The driver will be there at 1:55.
Where is he? | Hi {first}! Six minutes away. | Thanks | You see him on your phone, too.`,
};
/** One talk, his, and another one than the last time: the lines the way message.talk wants them, with the first question and the first answer apart. */
export function chatNow(first: string): { ask: string; reply: string; talk: string; key: string } {
  const s = useStore.getState(), k = nowIndustry()?.key ?? 'home-services', made = madeOf(k)?.pack, l = (BIG[k] ?? KIND[made?.kind ?? ''] ?? KIND.out).split('\n').filter(Boolean), paid = s.products.filter((p) => p.price > 0), thing = paid.find((p) => !p.name.includes(',') && p.name.length < 32) ?? paid[0], usd = (n: number) => `$${n.toLocaleString('en-US')}`, low = thing ? thing.name.replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase()) : 'a visit';
  const fit = l.filter((x) => [...x.matchAll(/\{([^}]+)\}/g)].every(([, w]) => /^(?:first|[Tt]hing|price)$/.test(w) || paid.some((p) => p.name === w))), key = oneOf('chat', fit.map((x) => x.split(' | ')[0])), said = fit.find((x) => x.startsWith(key)) ?? l[0], line = said.replace(/\{([^}]+)\}/g, (_, w: string) => (w === 'first' ? first : w === 'thing' ? low : w === 'Thing' ? thing?.name ?? 'A visit' : w === 'price' ? usd(thing?.price ?? 150) : usd(paid.find((p) => p.name === w)?.price ?? 0))), parts = line.split(' | ');
  return { ask: parts[0], reply: parts[1], talk: parts.map((x, i) => (i % 2 ? x : `> ${x}`)).join(' | '), key };
}
export const TALKS = { BIG, KIND };
