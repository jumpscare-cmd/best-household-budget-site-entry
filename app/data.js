// The example household and its November 2026 figures.
//
// Everything on the site is computed from this one list of transactions, so the
// dashboard, the category charts and the transaction history can never disagree:
// income, spending per category, savings and the money left over are all sums of
// the rows below. Figures are labelled on the site as the example household's.
//
// The Sato family: Kenji (42) and Aya (39), with Yuki (10) and Ren (7), living in
// a rented house in Saitama. Monthly take-home pay ¥505,000.

export const HOUSEHOLD = {
  name: 'Sato Family',
  place: 'Saitama, Japan',
  monthLabel: 'November 2026',
  monthKey: '2026-11',
  members: 'Kenji (42) · Aya (39) · Yuki (10) · Ren (7)',
};

// Spending categories, each with its monthly budget limit and its chart colour.
// "savings" is not a spending category: it is the monthly transfer to savings.
export const CATEGORIES = [
  { id: 'housing', label: 'Housing', budget: 120000, color: '#2e5e4e', note: 'Rent' },
  { id: 'food', label: 'Food & Groceries', budget: 80000, color: '#c2703d', note: 'Supermarket & markets' },
  { id: 'utilities', label: 'Utilities', budget: 28000, color: '#3a6ea5', note: 'Electricity, gas, water' },
  { id: 'transport', label: 'Transport', budget: 20000, color: '#6b5b95', note: 'Train pass, petrol, parking' },
  { id: 'education', label: 'Education', budget: 35000, color: '#b8457c', note: 'Cram school, piano, lunches' },
  { id: 'insurance', label: 'Insurance', budget: 30000, color: '#5b6b7a', note: 'Health, life, car' },
  { id: 'leisure', label: 'Leisure & Eating Out', budget: 25000, color: '#3f8f6b', note: 'Trips, films, books' },
  { id: 'daily', label: 'Daily Goods & Clothing', budget: 18000, color: '#a67c52', note: 'Drugstore, clothes, home' },
  { id: 'comms', label: 'Communications', budget: 13000, color: '#4a7fa5', note: 'Phones & home internet' },
  { id: 'medical', label: 'Medical', budget: 10000, color: '#b0483e', note: 'Dentist & pharmacy' },
];

// Six months of history, shown on the dashboard trend chart. November matches
// the transaction list exactly; earlier months are the same household's records.
export const MONTHS = [
  { key: '2026-06', label: 'Jun', spending: 342000, savings: 88000 },
  { key: '2026-07', label: 'Jul', spending: 361400, savings: 90000 },
  { key: '2026-08', label: 'Aug', spending: 375200, savings: 85000 },
  { key: '2026-09', label: 'Sep', spending: 349800, savings: 90000 },
  { key: '2026-10', label: 'Oct', spending: 366100, savings: 90000 },
  { key: '2026-11', label: 'Nov', spending: 358500, savings: 90000 },
];

export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', detail: 'Six months of living costs, kept in a separate account.', target: 1000000, saved: 640000 },
  { id: 'okinawa', name: 'Okinawa family trip', detail: 'Five days in Okinawa next summer — flights, hotel and meals.', target: 300000, saved: 185000 },
  { id: 'education', name: "Children's education fund", detail: 'University savings for Yuki and Ren, built a little each month.', target: 2000000, saved: 420000 },
  { id: 'car', name: 'Next family car', detail: 'Replacing the ten-year-old car in two years, without a loan.', target: 800000, saved: 150000 },
];

// Every November transaction. Category totals from these rows:
// housing 120,000 · food 78,500 · utilities 24,300 · transport 18,200 ·
// education 32,000 · insurance 28,400 · leisure 21,800 · daily 15,600 ·
// communications 12,900 · medical 6,800 — spending ¥358,500 in all.
// Income ¥505,000 and the ¥90,000 savings transfer leave ¥56,500 unspent.
export function seedTransactions() {
  const rows = [
    // income
    ['2026-11-01', 'Salary — Kenji', 'income', '', 450000],
    ['2026-11-05', 'Part-time pay — Aya', 'income', '', 35000],
    ['2026-11-10', 'Child allowance', 'income', '', 20000],
    // housing
    ['2026-11-01', 'Monthly rent', 'expense', 'housing', 120000],
    // food
    ['2026-11-02', 'Supermarket — weekly shop', 'expense', 'food', 12400],
    ['2026-11-04', 'Supermarket — weekly shop', 'expense', 'food', 9800],
    ['2026-11-08', 'Supermarket — weekly shop', 'expense', 'food', 11200],
    ['2026-11-11', 'Supermarket — weekly shop', 'expense', 'food', 8600],
    ['2026-11-15', 'Supermarket — weekly shop', 'expense', 'food', 10300],
    ['2026-11-18', 'Supermarket — weekly shop', 'expense', 'food', 7900],
    ['2026-11-22', 'Supermarket — weekly shop', 'expense', 'food', 6700],
    ['2026-11-26', 'Supermarket — weekly shop', 'expense', 'food', 11600],
    // utilities
    ['2026-11-06', 'Electricity bill', 'expense', 'utilities', 9800],
    ['2026-11-07', 'Gas bill', 'expense', 'utilities', 6400],
    ['2026-11-09', 'Water bill', 'expense', 'utilities', 4100],
    ['2026-11-14', 'Heating oil', 'expense', 'utilities', 4000],
    // transport
    ['2026-11-01', 'Train commuter pass — Kenji', 'expense', 'transport', 12000],
    ['2026-11-12', 'Petrol', 'expense', 'transport', 4200],
    ['2026-11-20', 'Station car park', 'expense', 'transport', 2000],
    // education
    ['2026-11-03', 'Cram school — Yuki', 'expense', 'education', 18000],
    ['2026-11-05', 'Piano lessons — Ren', 'expense', 'education', 8000],
    ['2026-11-10', 'School lunch fees', 'expense', 'education', 6000],
    // insurance
    ['2026-11-02', 'Health insurance', 'expense', 'insurance', 15200],
    ['2026-11-03', 'Life insurance', 'expense', 'insurance', 9800],
    ['2026-11-16', 'Car insurance', 'expense', 'insurance', 3400],
    // leisure
    ['2026-11-07', 'Cinema — family of four', 'expense', 'leisure', 3800],
    ['2026-11-15', 'Day trip to the mountains', 'expense', 'leisure', 9500],
    ['2026-11-19', 'Bookshop — children’s books', 'expense', 'leisure', 4200],
    ['2026-11-21', 'Video streaming', 'expense', 'leisure', 1500],
    ['2026-11-28', 'Family dinner out', 'expense', 'leisure', 2800],
    // daily goods & clothing
    ['2026-11-09', 'Drugstore', 'expense', 'daily', 5400],
    ['2026-11-17', 'Winter coats — Yuki & Ren', 'expense', 'daily', 6800],
    ['2026-11-24', 'Household goods', 'expense', 'daily', 3400],
    // communications
    ['2026-11-08', 'Mobile phones (2 lines)', 'expense', 'comms', 7800],
    ['2026-11-13', 'Home internet', 'expense', 'comms', 5100],
    // medical
    ['2026-11-18', 'Dentist — Kenji', 'expense', 'medical', 3600],
    ['2026-11-25', 'Pharmacy', 'expense', 'medical', 3200],
    // savings
    ['2026-11-01', 'Transfer to savings account', 'savings', '', 90000],
  ];
  return rows.map(([date, description, type, category, amount], i) => ({
    id: `t${String(i + 1).padStart(2, '0')}`,
    date,
    description,
    type,
    category,
    amount,
  }));
}
