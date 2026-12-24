/** What people in his trade ask first. By the key of the trade (data/industries); they stand under "What's on your mind" and with the templates. */
export const TRADE_ASKS: Record<string, string[]> = {
  staffing: ['Which orders are still open?', 'Who can work Monday with a forklift?', 'Whose card runs out?', 'Which hours aren\'t billed yet?', 'Who didn\'t come this month?'],
  construction: ['Which changes aren\'t signed?', 'What waits for the town?', 'Who works on Monday?', 'What isn\'t paid yet on the houses?', 'Whose insurance paper ends?'],
  'home-services': ['Which boilers are old?', 'Whose warranty ends soon?', 'Who is on a house plan and didn\'t get a visit?', 'Which parts are on the way?', 'What does Yossi do on Sunday?'],
  electricians: ['Which permits are we waiting for?', 'What didn\'t pass?', 'When comes the inspector?', 'Whose panel is full?', 'What\'s done and not paid?'],
  'solo-contractor': ['What did I do and not bill?', 'Where do I go next?', 'Who has my tools?', 'What did I spend on parts this week?', 'Who didn\'t answer on a price?'],
  'property-management': ['What\'s broken right now?', 'Who didn\'t pay rent this month?', 'Which apartments are empty?', 'Which leases end soon?', 'Who moves in and out?'],
  insurance: ['Whose price went up the most?', 'Who has a car with us and no house?', 'Which certificates are open?', 'What renews next month?', 'Who drives and isn\'t on the policy?'],
  accounting: ['Whose papers are missing?', 'Which letters need an answer?', 'Who doesn\'t know yet what he has to pay?', 'What\'s due first?', 'Who has the most returns on the desk?'],
  'medical-dental': ['Who wants to come sooner?', 'Which plans did nobody book?', 'Who is overdue for a checkup?', 'Whose insurance is lost on January 1?', 'What\'s at the lab?'],
  'real-estate': ['Who is looking for a house like 14 Cedar Court?', 'Which house stands the longest?', 'What closes next?', 'Whose bank letter runs out?', 'Who sold the most this year?'],
  retail: ['What came in and nobody told her?', 'What\'s late at the supplier?', 'What do people ask for that we don\'t have?', 'Which returns are open?', 'How much store credit is out there?'],
};
