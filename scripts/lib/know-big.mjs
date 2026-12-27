// How the owners of bigger businesses ask, and the card that has to be among the first five (scripts/check-know.mjs).
export const BIG = [
  // any big one
  ['I have sixty people, what does that come out to', 'big.price'], ['Is this for little shops or can it handle a real company', 'big.size'], ['Nobody gives a discount without my ok', 'big.approve'], ['Anything over ten thousand has to go through me first', 'big.approve'],
  ['My bookkeeper shouldn\'t see the customers and the foreman shouldn\'t see the money', 'big.sees'], ['I own three companies, do I need three of these', 'big.companies'], ['I want one page that shows me the whole company', 'big.boss'], ['How do I move sixty people to this without stopping the business', 'big.start'],
  ['We run on NetSuite', 'big.program'], ['We have QuickBooks Desktop, the enterprise one', 'big.program'], ['Do you do purchase orders to suppliers', 'big.not'], ['So I can throw out all my programs', 'big.not'],
  // construction
  ['I have fourteen projects going, where does everything stand', 'build.projects'], ['She added a window and now she says it was in the price', 'build.change-order'], ['I bill thirty percent when the framing is up', 'build.draws'], ['Can it do a bank draw', 'build.draws'], ['Do you do AIA billing', 'build.draws'],
  ['He holds back ten percent till the end, every job', 'build.retainage'], ['My sub\'s insurance ran out and I didn\'t know', 'build.subs'], ['I need a COI from every sub', 'build.subs'], ['Do my subs need to log in to this', 'build.sub-login'], ['I send a job to five plumbers for a price', 'build.bids'],
  ['I want pictures from the site every day', 'build.daily'], ['The permit ran out in the middle of the job', 'build.permits'], ['The electrician is late, does the whole schedule move', 'build.schedule'], ['Does it have a Gantt chart', 'build.schedule'], ['They built from the old drawings', 'build.plans'],
  ['The bank wants lien waivers', 'build.waiver'], ['Did I make money on the Klein job or not', 'build.cost'], ['What did that project cost me', 'build.cost'], ['The wife calls me every day what\'s happening with the kitchen', 'build.owner-asks'], ['How do I keep the punch list', 'build.punch'],
  // stores
  ['We have four stores, each one has its own manager', 'shops.places'], ['He called the Monsey store and then the Lakewood store', 'shops.places'], ['Each store has its own Google page for the reviews', 'shops.reviews'], ['Can I see if it\'s in the other store', 'shops.stock'], ['She ordered a sofa, it comes in eight weeks', 'shops.special-order'],
  ['The table came scratched and nobody called her back', 'shops.complaints'], ['Every morning they have to check the freezer', 'shops.staff-tasks'], ['I sell wholesale and retail, two different prices', 'shops.two-prices'], ['Every dealer has his own price', 'shops.two-prices'], ['Two trucks deliver for all the stores', 'shops.deliveries'],
  // wholesale
  ['The stores send me voice notes with the order', 'whole.orders'], ['My girl types in orders till midnight', 'whole.orders'], ['They get net thirty and pay in ninety', 'whole.terms'], ['Can it stop an order when he\'s over his limit', 'whole.terms'], ['He wants a statement at the end of the month', 'whole.statement'],
  ['My salesmen are on the road all day, each has his own stores', 'whole.salesmen'], ['How do I see who stopped ordering', 'whole.quiet'], ['We sell to Walmart, do you have EDI', 'whole.edi'],
  // property
  ['I have three hundred apartments', 'prop.units'], ['Who lives in 3B and till when is the lease', 'prop.units'], ['The tenant says no heat and the super says nobody told him', 'prop.repairs'], ['Half of them pay the rent late', 'prop.rent'], ['I forget when a lease is up', 'prop.leases'],
  ['Forty people want the same apartment', 'prop.applicants'], ['The landlords want a report every month', 'prop.owner-report'], ['The water is off tomorrow, I have to tell the whole building', 'prop.everybody'], ['I got a violation from the city', 'prop.city'],
  // staffing
  ['I run a staffing agency', 'staffing.two-sides'], ['A nurse called out at five in the morning', 'staffing.fill'], ['Half my aides have an expired license', 'staffing.papers'], ['I pay two hundred workers by timesheets', 'staffing.hours'], ['Two hundred people apply and eight are good', 'staffing.apply'], ['What\'s my margin on each worker', 'staffing.margin'],
  // offices, making, hauling
  ['Six doctors, two offices', 'office.doctors'], ['They should come back after six months for a cleaning', 'office.recall'], ['Who has the file, that\'s all day long in my law office', 'office.cases'], ['We make kitchens, I don\'t know what\'s in cutting and what\'s in finishing', 'factory.steps'],
  ['The parts didn\'t come and the men are already in the house', 'factory.parts'], ['Only I can make a price, it goes by size', 'factory.price'], ['All day long, where\'s my load', 'haul.loads'],
  // what they ask next
  ['We do commercial insurance, renewals are killing us', 'office.insurance'], ['A client needs a certificate in ten minutes', 'office.certificates'], ['I am a CPA, half of them don\'t send me their papers', 'office.tax'], ['We\'re a law firm, does it do billable hours', 'office.law'],
  ['Two hundred calls a day, they sit on hold', 'office.phones'], ['I have eleven drivers', 'whole.drivers'], ['Every store orders the same thing every week and we call them all', 'whole.standing'], ['We\'re short two cases and he yells at the driver', 'whole.short'],
  ['A year later she calls about the warranty', 'build.warranty'], ['I never know on which site my excavator is', 'build.machines'], ['The school buys on account and pays at the end of the month', 'shops.house-account'], ['We have fifty thousand customers in the old system', 'big.old-data'], ['Every change costs me money by the other company', 'big.changes'],
];
