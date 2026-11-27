// SakuRumah seed data: the Rivera family's November 2026 budget.
// One job: the starting figures the site shows on first load. The family
// edits everything afterwards; the seed is only the first-run demo.

export const HOUSEHOLD = {
  name: 'The Rivera Family',
  members: ['Maya Rivera', 'Daniel Rivera', 'Leo (9)', 'Sofia (6)', 'Biscuit the dog'],
  month: 'November 2026',
  payday: 1,
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#1d4ed8' },
  { id: 'groceries', label: 'Groceries', color: '#15803d' },
  { id: 'utilities', label: 'Utilities', color: '#854d0e' },
  { id: 'transport', label: 'Transport', color: '#3730a3' },
  { id: 'dining', label: 'Dining out', color: '#c2410c' },
  { id: 'fun', label: 'Fun & outings', color: '#9d174d' },
  { id: 'health', label: 'Health', color: '#991b1b' },
  { id: 'kids', label: 'Kids & school', color: '#6d28d9' },
  { id: 'pets', label: 'Pets', color: '#92400e' },
  { id: 'other', label: 'Everything else', color: '#57534e' },
];

export const INCOME_SOURCES = [
  { id: 'salary-maya', label: "Maya's salary" },
  { id: 'salary-daniel', label: "Daniel's salary" },
  { id: 'freelance', label: 'Freelance & side work' },
  { id: 'other-income', label: 'Other income' },
];

// Monthly spending limits per category, in dollars.
export const BUDGET_LIMITS = {
  housing: 2400,
  groceries: 1350,
  utilities: 420,
  transport: 800,
  dining: 360,
  fun: 460,
  health: 600,
  kids: 960,
  pets: 220,
  other: 460,
};

export const SEED_TRANSACTIONS = [
  // Income
  { id: 't01', type: 'income', source: 'salary-maya', date: '2026-11-01', description: "Maya's salary — City Library", amount: 4850 },
  { id: 't02', type: 'income', source: 'salary-daniel', date: '2026-11-01', description: "Daniel's salary — Northside Clinic", amount: 4200 },
  { id: 't03', type: 'income', source: 'freelance', date: '2026-11-07', description: 'Weekend design work — Maya', amount: 640 },
  { id: 't04', type: 'income', source: 'other-income', date: '2026-11-14', description: 'Sold Leo’s old bike', amount: 120 },
  // Housing
  { id: 't05', type: 'expense', category: 'housing', date: '2026-11-01', description: 'Mortgage payment', amount: 1680 },
  { id: 't06', type: 'expense', category: 'housing', date: '2026-11-03', description: 'Home insurance (monthly)', amount: 132 },
  // Groceries
  { id: 't07', type: 'expense', category: 'groceries', date: '2026-11-02', description: 'Weekly shop — GreenMart', amount: 214.60 },
  { id: 't08', type: 'expense', category: 'groceries', date: '2026-11-09', description: 'Weekly shop — GreenMart', amount: 198.40 },
  { id: 't09', type: 'expense', category: 'groceries', date: '2026-11-16', description: 'Weekly shop — GreenMart', amount: 226.15 },
  { id: 't10', type: 'expense', category: 'groceries', date: '2026-11-21', description: 'Thanksgiving groceries', amount: 187.90 },
  { id: 't11', type: 'expense', category: 'groceries', date: '2026-11-23', description: 'Bakery & farmers market', amount: 42.30 },
  // Utilities
  { id: 't12', type: 'expense', category: 'utilities', date: '2026-11-05', description: 'Electric bill', amount: 118.40 },
  { id: 't13', type: 'expense', category: 'utilities', date: '2026-11-06', description: 'Internet & phone', amount: 129.00 },
  { id: 't14', type: 'expense', category: 'utilities', date: '2026-11-12', description: 'Water bill', amount: 54.20 },
  // Transport
  { id: 't15', type: 'expense', category: 'transport', date: '2026-11-04', description: 'Gas — Daniel’s car', amount: 52.00 },
  { id: 't16', type: 'expense', category: 'transport', date: '2026-11-11', description: 'Gas — family car', amount: 48.50 },
  { id: 't17', type: 'expense', category: 'transport', date: '2026-11-15', description: 'Bus passes — kids', amount: 60.00 },
  { id: 't18', type: 'expense', category: 'transport', date: '2026-11-18', description: 'Oil change & inspection', amount: 89.00 },
  { id: 't19', type: 'expense', category: 'transport', date: '2026-11-22', description: 'Gas — family car', amount: 46.75 },
  // Dining out
  { id: 't20', type: 'expense', category: 'dining', date: '2026-11-06', description: 'Pizza night', amount: 38.50 },
  { id: 't21', type: 'expense', category: 'dining', date: '2026-11-13', description: 'Lunch with friends — Maya', amount: 24.00 },
  { id: 't22', type: 'expense', category: 'dining', date: '2026-11-20', description: 'Family dinner — Taco Barn', amount: 61.25 },
  { id: 't23', type: 'expense', category: 'dining', date: '2026-11-24', description: 'Coffee & pastries', amount: 18.40 },
  // Fun & outings
  { id: 't24', type: 'expense', category: 'fun', date: '2026-11-08', description: 'Movie night — 4 tickets', amount: 52.00 },
  { id: 't25', type: 'expense', category: 'fun', date: '2026-11-14', description: 'Streaming subscriptions', amount: 28.97 },
  { id: 't26', type: 'expense', category: 'fun', date: '2026-11-21', description: 'Zoo tickets — Saturday', amount: 64.00 },
  // Health
  { id: 't27', type: 'expense', category: 'health', date: '2026-11-10', description: 'Pharmacy — Sofia’s inhaler', amount: 22.50 },
  { id: 't28', type: 'expense', category: 'health', date: '2026-11-17', description: 'Dentist check-up — Leo', amount: 85.00 },
  // Kids & school
  { id: 't29', type: 'expense', category: 'kids', date: '2026-11-05', description: 'School lunch — November', amount: 96.00 },
  { id: 't30', type: 'expense', category: 'kids', date: '2026-11-12', description: 'Leo’s soccer fees', amount: 75.00 },
  { id: 't31', type: 'expense', category: 'kids', date: '2026-11-19', description: 'Sofia’s art supplies', amount: 31.40 },
  // Pets
  { id: 't32', type: 'expense', category: 'pets', date: '2026-11-09', description: 'Dog food — Biscuit', amount: 48.90 },
  { id: 't33', type: 'expense', category: 'pets', date: '2026-11-16', description: 'Vet check-up — Biscuit', amount: 65.00 },
  // Everything else
  { id: 't34', type: 'expense', category: 'other', date: '2026-11-07', description: 'Birthday gift — Grandma', amount: 45.00 },
  { id: 't35', type: 'expense', category: 'other', date: '2026-11-25', description: 'New winter boots — Daniel', amount: 79.99 },
  // Second half of the month: the bigger bills land
  { id: 't36', type: 'expense', category: 'housing', date: '2026-11-10', description: 'HOA dues — November', amount: 85.00 },
  { id: 't37', type: 'expense', category: 'housing', date: '2026-11-15', description: 'Property tax — installment', amount: 420.00 },
  { id: 't38', type: 'expense', category: 'groceries', date: '2026-11-24', description: 'Bulk shop — Costco', amount: 265.40 },
  { id: 't39', type: 'expense', category: 'groceries', date: '2026-11-26', description: 'Weekly shop — GreenMart', amount: 188.75 },
  { id: 't40', type: 'expense', category: 'utilities', date: '2026-11-20', description: 'Heating — first cold snap', amount: 68.00 },
  { id: 't41', type: 'expense', category: 'transport', date: '2026-11-19', description: 'Car loan payment', amount: 385.00 },
  { id: 't42', type: 'expense', category: 'transport', date: '2026-11-24', description: 'Gas — Thanksgiving drive', amount: 64.00 },
  { id: 't43', type: 'expense', category: 'dining', date: '2026-11-14', description: 'Date night — Maya & Daniel', amount: 58.60 },
  { id: 't44', type: 'expense', category: 'dining', date: '2026-11-22', description: 'Takeout — busy Tuesday', amount: 41.20 },
  { id: 't45', type: 'expense', category: 'dining', date: '2026-11-26', description: 'Thanksgiving dinner out', amount: 86.40 },
  { id: 't46', type: 'expense', category: 'fun', date: '2026-11-15', description: 'Family concert tickets', amount: 120.00 },
  { id: 't47', type: 'expense', category: 'fun', date: '2026-11-23', description: 'Leo’s birthday party', amount: 156.00 },
  { id: 't48', type: 'expense', category: 'health', date: '2026-11-11', description: 'Health insurance premium', amount: 310.00 },
  { id: 't49', type: 'expense', category: 'health', date: '2026-11-24', description: 'Dentist — Daniel', amount: 145.00 },
  { id: 't50', type: 'expense', category: 'kids', date: '2026-11-02', description: 'After-school care — November', amount: 480.00 },
  { id: 't51', type: 'expense', category: 'kids', date: '2026-11-13', description: 'School trip — Leo', amount: 118.00 },
  { id: 't52', type: 'expense', category: 'kids', date: '2026-11-21', description: 'Winter coats — both kids', amount: 134.00 },
  { id: 't53', type: 'expense', category: 'pets', date: '2026-11-18', description: 'Pet insurance — Biscuit', amount: 38.00 },
  { id: 't54', type: 'expense', category: 'pets', date: '2026-11-25', description: 'Grooming — Biscuit', amount: 45.00 },
  { id: 't55', type: 'expense', category: 'other', date: '2026-11-16', description: 'Home repair — leaky faucet', amount: 189.00 },
  { id: 't56', type: 'expense', category: 'other', date: '2026-11-20', description: 'Car wash & gifts', amount: 91.50 },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 12000, saved: 8400, note: 'Six months of must-pay bills, for the unexpected.' },
  { id: 'g2', name: 'Family vacation — the coast', target: 3000, saved: 1250, note: 'A week at the beach next summer. Train tickets included.' },
  { id: 'g3', name: 'Replace the old car', target: 9000, saved: 4100, note: 'The 2012 sedan is on its last legs. Saving before it quits.' },
  { id: 'g4', name: 'Kids’ college starter', target: 15000, saved: 2300, note: 'A little each month now, so the future is lighter.' },
];

// Monthly totals for the trend charts (June – November 2026).
export const MONTH_HISTORY = [
  { month: 'Jun 2026', income: 9210, spending: 6480 },
  { month: 'Jul 2026', income: 9340, spending: 7020 },
  { month: 'Aug 2026', income: 9180, spending: 7310 },
  { month: 'Sep 2026', income: 9490, spending: 6640 },
  { month: 'Oct 2026', income: 9570, spending: 6890 },
  { month: 'Nov 2026', income: 9810, spending: 0 }, // November spending is computed live
];

export const TIPS = [
  { icon: '&#127869;', title: 'Plan meals, shop once', text: 'A weekly meal plan cuts impulse buys and food waste. Families that plan save about $120 a month on groceries.', save: 120 },
  { icon: '&#128161;', title: 'Audit the subscriptions', text: 'List every subscription and cancel the ones nobody used in the last month. The average household finds two to drop.', save: 34 },
  { icon: '&#128663;', title: 'One car-free day a week', text: 'Walk, bike or bus one day a week. Less gas, less wear, and the kids get an adventure out of it.', save: 48 },
  { icon: '&#127873;', title: 'The 24-hour rule', text: 'Wait a day before any non-essential purchase over $50. Most of the time the urge is gone by morning.', save: 65 },
  { icon: '&#128179;', title: 'Pay yourself first', text: 'Move savings out on payday, before spending starts. Even $150 a month becomes $1,800 in a year.', save: 150 },
  { icon: '&#127968;', title: 'Lower the thermostat 2°', text: 'Two degrees cooler in winter (and warmer in summer) trims the energy bill without anyone noticing.', save: 22 },
  { icon: '&#127890;', title: 'Library first', text: 'Books, films, kids’ activities — the library lends them free. Borrow before you buy, every time.', save: 28 },
  { icon: '&#129534;', title: 'Cook the freezer', text: 'One “use what we have” week a month clears the freezer and skips a full grocery shop.', save: 85 },
];

export function seedState() {
  return {
    version: 1,
    household: { ...HOUSEHOLD },
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...BUDGET_LIMITS },
    goals: SEED_GOALS.map((g) => ({ ...g })),
    history: MONTH_HISTORY.map((m) => ({ ...m })),
  };
}
