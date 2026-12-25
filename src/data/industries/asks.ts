/** What customers of a trade ask for, in their own words, before it's a job (Field Services > Requests). In the order of the six requests seed.ts makes: two new ones, one somebody goes to look at, one that waits for us, one that's a job, one that went. */
export const ASKS: Record<string, [service: string, words: string, from: string][]> = {
  construction: [
    ['Small repair', "The basement door doesn't close since it's cold. Can somebody look this week?", 'Website'], ['Come and look', 'We want a bigger kitchen. What would it cost?', 'Google'],
    ['Come and look', 'A room in the basement for my parents. Come and look first, please.', 'Phone'], ['Plans for the town', 'The town wants a drawing of the porch.', 'Website'],
  ],
  electricians: [
    ['No power, today', 'Half the kitchen has no power. The breaker jumps again and again.', 'Website'], ['Outlet or switch', 'Two outlets for the new washer and dryer, please.', 'Google'],
    ['Own line for a machine', 'A line for a second oven. Come and look first, please.', 'Phone'], ['Car charger', 'The car comes in two weeks. Where can the charger go?', 'Website'],
  ],
  'home-services': [
    ['Leak', 'Water under the kitchen sink since last night. I put a bucket there.', 'Website'], ['Boiler service', 'It makes a noise when it starts. Can you come this week?', 'Google'],
    ['Air conditioner service', 'Two of them. Come and look first, please.', 'Phone'], ['Clogged drain', 'The tub is slow for a week now. After 4 is best.', 'Website'],
  ],
  'property-management': [
    ['Look at an apartment', 'Three bedrooms, first floor if you have one. Can we see it this week?', 'Website'], ['Lost key', 'I lost the key to the front door. One for my wife too, please.', 'Phone'],
    ['Application', 'We saw apartment 2B and we want it.', 'Phone'], ['Look at an apartment', 'Only after 4, we both work.', 'Website'],
  ],
  'solo-contractor': [
    ['Faucet, put in', 'The new faucet is here in the box. Can you put it in?', 'Website'], ['TV on the wall', '75 inches, and the wall is brick. The arm is here already.', 'Google'],
    ['Hole in the wall', 'Behind the door, as big as a hand.', 'Phone'], ['Drain cleaning', 'The tub is slow. After 4 is best.', 'Website'],
  ],
};
