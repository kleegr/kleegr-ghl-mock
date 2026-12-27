/** Made-up people. Every family name once, so "Mrs. Stern" is always one person. */
export const PEOPLE: [string, string][] = [
  ['Malky', 'Stern'], ['Joel', 'Klein'], ['Angela', 'Russo'], ['Shmuel', 'Weiss'], ['Chany', 'Moskowitz'], ['Tom', 'Bennett'], ['Avrumy', 'Green'], ['Esty', 'Lefkowitz'], ['Carlos', 'Rivera'], ['Leah', 'Goldberger'],
  ['Hershy', 'Braun'], ['Linda', 'Murphy'], ['Moshe', 'Katz'], ['Gitty', 'Rosenberg'], ['Kevin', 'Howard'], ['Yitzy', 'Friedman'], ['Faigy', 'Schwartz'], ['Maria', 'Novak'], ['Lipa', 'Grunwald'], ['Sarah', 'Hirsch'],
  ['James', 'Sullivan'], ['Shloime', 'Brach'], ['Miriam', 'Spitzer'], ['Duvid', 'Perlman'], ['Nancy', 'Ferraro'], ['Pinchas', 'Berger'], ['Rachel', 'Neuman'], ['Usher', 'Reich'], ['Diane', 'Coleman'], ['Burich', 'Ackerman'],
  ['Toby', 'Feldman'], ['Robert', 'Hayes'], ['Yanky', 'Zimmerman'], ['Hindy', 'Lowy'], ['Sam', 'Delgado'], ['Naftuli', 'Einhorn'], ['Blimy', 'Kaplan'], ['George', 'Pappas'], ['Simcha', 'Gluck'], ['Dina', 'Horowitz'],
  ['Eli', 'Mandel'], ['Patricia', 'Doyle'], ['Benzion', 'Tauber'], ['Raizy', 'Engel'], ['Frank', 'Castello'], ['Wolf', 'Silber'], ['Perl', 'Jacobs'], ['Steven', 'Walsh'], ['Zalmen', 'Fischer'], ['Bracha', 'Seidel'], ['Teresa', 'Lopez'], ['Isaac', 'Blum'],
];
/** And the ones only a big business has besides them: its accounts, owners, companies it works with. */
export const MORE_PEOPLE: [string, string][] = [
  ['Chaskel', 'Lieber'], ['Yumi', 'Stauber'], ['Nathan', 'Fogelman'], ['Shimmy', 'Ostrov'], ['Berl', 'Kahane'], ['Mutty', 'Halpert'], ['Yonah', 'Markus'], ['Volvi', 'Tessler'], ['Aron', 'Lipsky'], ['Henoch', 'Wachter'],
  ['Itzik', 'Reiner'], ['Bentzi', 'Ungar'], ['Leibish', 'Karp'], ['Meilech', 'Zinger'], ['Fishel', 'Drexler'], ['Getzy', 'Frisch'], ['Hillel', 'Baum'], ['Oscar', 'Vargas'], ['Miguel', 'Santos'], ['Andrew', 'Kellerman'],
  ['Brian', 'Foster'], ['Peter', 'Olsen'], ['Victor', 'Moreno'], ['Dennis', 'Quinn'], ['Raymond', 'Cruz'], ['Gary', 'Hudson'], ['Paul', 'Becker'], ['Alan', 'Whitman'], ['Stuart', 'Webb'], ['Philip', 'Grant'],
  ['Ralph', 'Marino'], ['Vincent', 'Romano'], ['Marcus', 'Reed'], ['Derek', 'Shaw'], ['Helen', 'Park'], ['Monica', 'Silva'], ['Janet', 'Cole'], ['Susan', 'Pryor'], ['Brenda', 'Wells'], ['Carol', 'Dunn'],
  ['Rosa', 'Mendez'], ['Elena', 'Petrov'], ['Olga', 'Kozak'], ['Judy', 'Barnes'], ['Shaindel', 'Wasser'], ['Frady', 'Binder'], ['Chumi', 'Lobel'], ['Yides', 'Korn'], ['Brany', 'Holtz'], ['Mirel', 'Ringel'],
  ['Suri', 'Pilchik'], ['Etty', 'Basch'], ['Ruchel', 'Gellis'], ['Devory', 'Haber'], ['Sheva', 'Krauthamer'], ['Tzipora', 'Lax'], ['Nechy', 'Mehl'], ['Golda', 'Sperber'], ['Yitty', 'Wagner'], ['Dassy', 'Traub'],
];
export const ALL_PEOPLE = [...PEOPLE, ...MORE_PEOPLE];
export const COMPANIES: [string, string][] = [
  ['Hillcrest Realty', 'Real estate'], ['Lakeside Catering', 'Food and events'], ['Green Valley Nursery', 'Garden and home'], ['Ridgeview Apartments', 'Property management'], ['Stonebrook Builders', 'Construction'],
  ['Parkway Dental', 'Health'], ['Union Road Bakery', 'Food and events'], ['Eastgate Insurance', 'Insurance'], ['Clover Lane Preschool', 'Education'], ['Summit Paper Goods', 'Wholesale'],
];
export const STREETS = ['Maple Lane', 'Cedar Court', 'Ridge Road', 'Orchard Street', 'Lakeview Drive', 'Union Road', 'Hickory Lane', 'Parker Boulevard', 'Willow Tree Road', 'Highview Road', 'Fairway Oval', 'Elm Street'];
/** Town, ZIP and where it lies on the demo's own drawn map. */
export const TOWNS: [string, string, number, number][] = [
  ['Spring Valley', '10977', 52, 50], ['Monsey', '10952', 40, 46], ['Airmont', '10952', 30, 55], ['Suffern', '10901', 16, 60], ['Pomona', '10970', 44, 22], ['New City', '10956', 72, 30], ['Nanuet', '10954', 68, 58], ['Chestnut Ridge', '10977', 50, 72], ['Montebello', '10901', 22, 42], ['Wesley Hills', '10952', 33, 30],
];
/** Towns he names that aren't on the little map: their ZIP. */
export const AROUND: [string, string][] = [['Brooklyn', '11219'], ['Williamsburg', '11211'], ['Boro Park', '11219'], ['Borough Park', '11219'], ['Flatbush', '11230'], ['Crown Heights', '11213'], ['Queens', '11367'], ['Kew Gardens', '11415'], ['Far Rockaway', '11691'], ['Five Towns', '11559'], ['Lawrence', '11559'], ['Staten Island', '10314'], ['Manhattan', '10001'], ['Bronx', '10463'], ['Riverdale', '10471'], ['Yonkers', '10701'], ['White Plains', '10601'], ['Lakewood', '08701'], ['Jackson', '08527'], ['Toms River', '08753'], ['Passaic', '07055'], ['Clifton', '07011'], ['Teaneck', '07666'], ['Mahwah', '07430'], ['Linden', '07036'], ['Elizabeth', '07208'], ['Newark', '07102'], ['Monroe', '10950'], ['Kiryas Joel', '10950'], ['Middletown', '10940'], ['Newburgh', '12550'], ['Bloomingburg', '12721'], ['Monticello', '12701'], ['Tuxedo', '10987'], ['Nyack', '10960'], ['Haverstraw', '10927'], ['Stony Point', '10980'], ['Hillcrest', '10977'], ['New Square', '10977'], ['Kaser', '10952'], ['Viola', '10952']];
export const SOURCES = ['Google', 'Referral', 'Website', 'Facebook', 'Walk-in', 'Instagram', 'Phone book'];
export const COLORS = ['#166cbf', '#8396c3', '#6e54a4', '#0e9384', '#c4320a', '#4e5ba6', '#dd2590', '#3b7c0f'];
